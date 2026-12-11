import * as THREE from 'three';
import { ActiveTool, getBeatAtTime, HudSnapshot, TOTAL_DURATION } from './types';

export interface DirectedFrame {
  devicePos: THREE.Vector3;
  deviceRot: THREE.Euler;
  triggerPull: number;
  dialAngle: number;
  statusRigidMix: number;
  statusPulse: number;
  knobCue: number;
  triggerCue: number;
  bodyControlPoints: THREE.Vector3[];
  tipBendAngle: number;
  tipHighlight: number;
  flexCue: number;
  tipArcCue: number;
  rigidProofCue: number;
  rigidNudgePhase: number;
  lockWave: number;
  rigidBase: number;
  isUnlocking: boolean;
  activeTool: ActiveTool;
  toolExtend: number;
  jawOpen: number;
  targetVisible: number;
  targetPinch: number;
  backdropRigidMix: number;
  cameraPos: THREE.Vector3;
  cameraTarget: THREE.Vector3;
  treatCameraBlend: number;
  // Active callout visibilities (projected to 2D inside DexterousEngine)
  calloutWeights: {
    flexBody: number;
    knob: number;
    bendTip: number;
    trigger: number;
    frozen: number;
    treat: number;
  };
  hud: HudSnapshot;
}

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function easeInOutCubic(x: number): number {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuint(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 5);
}

function ramp(t: number, t0: number, t1: number): number {
  if (t1 <= t0) return t >= t1 ? 1 : 0;
  return easeInOutCubic((t - t0) / (t1 - t0));
}

function bell(t: number, start: number, peakIn: number, peakOut: number, end: number): number {
  if (t <= start || t >= end) return 0;
  if (t < peakIn) return easeInOutCubic((t - start) / (peakIn - start));
  if (t > peakOut) return 1 - easeInOutCubic((t - peakOut) / (end - peakOut));
  return 1;
}

// Three distinct conceptual body shapes (5 control points, constant ~1.92 arc length)
const POSE_RELAXED = [
  new THREE.Vector3(0.0, 0.0, 0.0),
  new THREE.Vector3(0.0, -0.46, 0.0),
  new THREE.Vector3(-0.04, -0.94, 0.01),
  new THREE.Vector3(-0.02, -1.43, 0.02),
  new THREE.Vector3(0.04, -1.91, 0.01),
];

const POSE_LEFT_ARC = [
  new THREE.Vector3(0.0, 0.0, 0.0),
  new THREE.Vector3(-0.05, -0.46, 0.0),
  new THREE.Vector3(-0.42, -0.86, 0.03),
  new THREE.Vector3(-0.62, -1.32, 0.05),
  new THREE.Vector3(-0.34, -1.78, 0.03),
];

const POSE_TREAT_CURVE = [
  new THREE.Vector3(0.0, 0.0, 0.0),
  new THREE.Vector3(0.05, -0.46, 0.0),
  new THREE.Vector3(0.42, -0.86, 0.03),
  new THREE.Vector3(0.58, -1.33, 0.04),
  new THREE.Vector3(0.24, -1.77, 0.02),
];

/**
 * Deterministic 16-second 4-step choreography that communicates the full core story
 * with zero camera crops breaking cause-and-effect:
 *   1. Flexible body changes shape (0.0 - 3.8s)
 *   2. Knob bends the tip — both knob & tip visible together (3.8 - 7.4s)
 *   3. Trigger freezes it rigid — both trigger & full shaft visible together (7.4 - 10.8s)
 *   4. Perform steady treatment on target + smooth release to soft (10.8 - 16.0s)
 */
export function evaluateCinemaFrame(rawTime: number): DirectedFrame {
  const t = ((rawTime % TOTAL_DURATION) + TOTAL_DURATION) % TOTAL_DURATION;
  const loopPhase = (t / TOTAL_DURATION) * Math.PI * 2;

  // --- 1. Diagonal Swiss Hero Framing (Handle Upper-Left -> Shaft/Tip Lower-Right) ---
  // Rotating +0.52 rad (~30°) CCW around Z allows the camera to sit ~40% closer while
  // keeping knob, trigger, full curved shaft, and bendable tip ALL simultaneously in frame!
  const devicePos = new THREE.Vector3(-0.32, 0.44, 0.0);
  const deviceRot = new THREE.Euler(0.04, 0.08, 0.52);

  // Subtle living breath only while soft; rock-solid stillness once frozen rigid!
  const rigidMask = clamp01(ramp(t, 8.2, 9.1) - ramp(t, 14.55, 15.2));
  const softBreath = 1 - rigidMask;
  devicePos.y += Math.sin(loopPhase * 2) * 0.024 * softBreath;
  deviceRot.z += Math.sin(loopPhase * 2) * 0.012 * softBreath;

  // --- 2. Step 1: Flexible Body Reshaping (0.0 -> 3.8s, relaxing at 14.8 -> 16.0s) ---
  const toLeft = ramp(t, 0.25, 1.55);
  const toCurve = ramp(t, 1.85, 3.45);
  const relaxBack = ramp(t, 14.8, 15.9);

  // Gentle organic compliance sway ONLY in soft state
  const softSway = Math.sin(t * 2.8) * 0.032 * softBreath * (1 - bell(t, 3.8, 4.2, 7.2, 7.5));

  const bodyControlPoints = POSE_RELAXED.map((pRelax, idx) => {
    const p = pRelax.clone();
    p.lerp(POSE_LEFT_ARC[idx], toLeft);
    p.lerp(POSE_TREAT_CURVE[idx], toCurve);
    p.lerp(POSE_RELAXED[idx], relaxBack);
    if (idx >= 2) {
      p.x += softSway * (idx / 4);
    }
    return p;
  });

  const flexCue = bell(t, 0.25, 0.7, 3.1, 3.65);

  // --- 3. Step 2: Front-Facing Knob Bends Distal Tip (3.8 -> 7.4s) ---
  // Main body holds completely still in POSE_TREAT_CURVE while ONLY knob & tip move in 1:1 lockstep!
  const bendLeft = ramp(t, 4.05, 5.15);
  const bendRight = ramp(t, 5.35, 6.85);
  const tipReset = ramp(t, 14.85, 15.85);

  const rawSteer = (-0.88 * bendLeft + 1.80 * bendRight) * (1 - tipReset); // sweeps -0.88 -> +0.92
  const dialAngle = rawSteer * 1.05;     // unmistakable ±55° front-facing knob rotation
  const tipBendAngle = rawSteer * 1.16;  // unmistakable ±62° screen-plane tip bend

  const knobCue = bell(t, 3.85, 4.25, 6.85, 7.3);
  const tipArcCue = bell(t, 3.9, 4.3, 6.85, 7.3);
  const tipHighlight = bell(t, 3.9, 4.35, 6.9, 7.35);

  // --- 4. Step 3: Trigger Pull & Stiffness Freeze Wave (7.4 -> 10.8s) ---
  const triggerCue = bell(t, 7.4, 7.75, 8.2, 8.55);
  const triggerLockIn = easeOutQuint((t - 7.9) / 0.55);
  const triggerReleaseOut = easeInOutCubic((t - 14.5) / 0.45);
  const triggerPull = clamp01(triggerLockIn - triggerReleaseOut);

  let lockWave = -0.35;
  let rigidBase = 0.0;
  let isUnlocking = false;
  let statusPulse = 0.0;

  if (t >= 8.25 && t <= 9.35) {
    // Crisp 1.1s luminous freeze wave sweeping cleanly down the entire curved shaft & tip
    const w = (t - 8.25) / 1.1;
    lockWave = THREE.MathUtils.lerp(-0.12, 1.18, easeInOutCubic(w));
    rigidBase = w > 0.5 ? 1.0 : 0.0;
    isUnlocking = false;
    statusPulse = Math.sin(clamp01(w) * Math.PI);
  } else if (t > 9.35 && t < 14.6) {
    lockWave = 1.4;
    rigidBase = 1.0;
    isUnlocking = false;
  } else if (t >= 14.6 && t <= 15.5) {
    const w = (t - 14.6) / 0.9;
    lockWave = THREE.MathUtils.lerp(-0.12, 1.18, easeInOutCubic(w));
    rigidBase = w > 0.5 ? 0.0 : 1.0;
    isUnlocking = true;
    statusPulse = Math.sin(clamp01(w) * Math.PI) * 0.8;
  }

  const badgeProgress = clamp01(ramp(t, 8.35, 8.95) - ramp(t, 14.65, 15.1));

  // Brief visual proof of rigidity right after wave completes (9.45 -> 10.65s):
  // Subtle cobalt shield + side force arrow nudges locked tip with zero deflection!
  const rigidProofCue = bell(t, 9.35, 9.65, 10.45, 10.8);
  const rigidNudgePhase = t >= 9.6 && t <= 10.5 ? clamp01((t - 9.6) / 0.9) : 0;

  // --- 5. Step 4: Steady Treatment at Locked Tip (Single Tool: Micro-Grasper + Target) ---
  const treatCameraBlend = bell(t, 10.8, 11.65, 14.1, 14.95);
  const targetVisible = bell(t, 10.95, 11.55, 13.95, 14.45);
  const toolExtend = bell(t, 11.4, 12.0, 13.75, 14.2);

  // Grasper opens wide around target (11.7->12.2), pinches cleanly onto target (12.35->13.25), releases (13.3->13.7)
  const openWide = ramp(t, 11.65, 12.15);
  const closeToGrasp = ramp(t, 12.3, 12.68);
  const reopen = ramp(t, 13.3, 13.68);
  const jawOpen = clamp01(0.18 + openWide * 0.82 - closeToGrasp * 0.78 + reopen * 0.52);
  const targetPinch = bell(t, 12.42, 12.72, 13.22, 13.52);

  const activeTool: ActiveTool = toolExtend > 0.01 ? 'grasper' : 'none';
  const toolLabel = toolExtend > 0.15 ? 'Micro-Grasper Treatment' : null;

  // --- 6. Calm Continuous Studio Camera (Never crops knob or trigger during Steps 1-3!) ---
  const baseCamPos = new THREE.Vector3(0.08, -0.02, 8.55);
  const baseCamTgt = new THREE.Vector3(0.04, -0.06, 0.0);

  // Subtle slight push-in during Step 2 & Step 3 while keeping 100% of device comfortably framed
  const midFocusW = bell(t, 3.8, 4.4, 10.4, 10.9);
  const cameraPos = baseCamPos.clone().lerp(new THREE.Vector3(0.10, -0.04, 8.15), midFocusW);
  const cameraTarget = baseCamTgt.clone().lerp(new THREE.Vector3(0.05, -0.06, 0.0), midFocusW);

  // --- 7. On-Device 3D Callout Opacity Weights (Super clean: max 2 short labels per beat) ---
  const calloutWeights = {
    flexBody: bell(t, 0.3, 0.65, 3.25, 3.65),
    knob: bell(t, 3.9, 4.25, 6.95, 7.3),
    bendTip: bell(t, 4.05, 4.4, 6.95, 7.35),
    trigger: bell(t, 7.45, 7.8, 9.1, 9.5),
    frozen: bell(t, 8.65, 9.05, 10.35, 10.7),
    treat: bell(t, 11.15, 11.55, 13.85, 14.25),
  };

  // --- 8. HUD Snapshot ---
  const beat = getBeatAtTime(t);
  const beatDur = beat.end - beat.start;
  const localT = t - beat.start;
  const captionOpacity = clamp01(localT / 0.3) * clamp01((beatDur - localT) / 0.28);

  const hud: HudSnapshot = {
    time: t,
    beat,
    badgeState: badgeProgress >= 0.5 ? 'rigid' : 'soft',
    badgeProgress,
    captionOpacity,
    toolLabel,
    mode: 'cinema',
    callouts: [],
    rigidBounceHint: false,
  };

  return {
    devicePos,
    deviceRot,
    triggerPull,
    dialAngle,
    statusRigidMix: badgeProgress,
    statusPulse,
    knobCue,
    triggerCue,
    bodyControlPoints,
    tipBendAngle,
    tipHighlight,
    flexCue,
    tipArcCue,
    rigidProofCue,
    rigidNudgePhase,
    lockWave,
    rigidBase,
    isUnlocking,
    activeTool,
    toolExtend,
    jawOpen,
    targetVisible,
    targetPinch,
    backdropRigidMix: badgeProgress,
    cameraPos,
    cameraTarget,
    treatCameraBlend,
    calloutWeights,
    hud,
  };
}
