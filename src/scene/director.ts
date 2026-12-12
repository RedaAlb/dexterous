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
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

// Snappy Swiss mechanical easing — brisk decisive start, silky controlled settle
function easeSnappy(x: number): number {
  const t = clamp01(x);
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function easeOutExpo(x: number): number {
  const t = clamp01(x);
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function ramp(t: number, t0: number, t1: number): number {
  if (t1 <= t0) return t >= t1 ? 1 : 0;
  return easeSnappy((t - t0) / (t1 - t0));
}

function bell(t: number, start: number, peakIn: number, peakOut: number, end: number): number {
  if (t <= start || t >= end) return 0;
  if (t < peakIn) return easeSnappy((t - start) / (peakIn - start));
  if (t > peakOut) return 1 - easeSnappy((t - peakOut) / (end - peakOut));
  return 1;
}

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

// Pre-allocated zero-GC output pools reused on every animation frame
const outDevicePos = new THREE.Vector3();
const outDeviceRot = new THREE.Euler();
const outBodyPts = Array.from({ length: 5 }, () => new THREE.Vector3());
const outCamPos = new THREE.Vector3();
const outCamTgt = new THREE.Vector3();
const baseCamPos = new THREE.Vector3(0.06, 0.0, 8.35);
const midCamPos = new THREE.Vector3(0.08, -0.02, 7.95);
const baseCamTgt = new THREE.Vector3(0.04, -0.02, 0.0);
const midCamTgt = new THREE.Vector3(0.05, -0.02, 0.0);

const outFrame: DirectedFrame = {
  devicePos: outDevicePos,
  deviceRot: outDeviceRot,
  triggerPull: 0,
  dialAngle: 0,
  statusRigidMix: 0,
  statusPulse: 0,
  knobCue: 0,
  triggerCue: 0,
  bodyControlPoints: outBodyPts,
  tipBendAngle: 0,
  tipHighlight: 0,
  flexCue: 0,
  tipArcCue: 0,
  rigidProofCue: 0,
  rigidNudgePhase: 0,
  lockWave: -0.35,
  rigidBase: 0,
  isUnlocking: false,
  activeTool: 'none',
  toolExtend: 0,
  jawOpen: 0,
  targetVisible: 0,
  targetPinch: 0,
  backdropRigidMix: 0,
  cameraPos: outCamPos,
  cameraTarget: outCamTgt,
  treatCameraBlend: 0,
  calloutWeights: {
    flexBody: 0,
    knob: 0,
    bendTip: 0,
    trigger: 0,
    frozen: 0,
    treat: 0,
  },
  hud: {
    time: 0,
    beat: getBeatAtTime(0),
    badgeState: 'soft',
    badgeProgress: 0,
    captionOpacity: 1,
    toolLabel: null,
    mode: 'cinema',
    callouts: [],
    rigidBounceHint: false,
  },
};

/**
 * Zero-allocation, snappy 12.8-second 4-step choreography:
 *   1. Flexible body changes shape (0.0 - 3.0s)
 *   2. Knob bends the tip — knob & tip framed together (3.0 - 6.0s)
 *   3. Trigger freezes it rigid — trigger & full shaft framed together (6.0 - 8.7s)
 *   4. Steady treatment on target + brisk seamless release (8.7 - 12.8s)
 */
export function evaluateCinemaFrame(rawTime: number): DirectedFrame {
  const t = ((rawTime % TOTAL_DURATION) + TOTAL_DURATION) % TOTAL_DURATION;
  const loopPhase = (t / TOTAL_DURATION) * Math.PI * 2;

  // 1. Diagonal Swiss Hero Framing (Handle Upper-Left -> Shaft & Tip Lower-Right)
  const rigidMask = clamp01(ramp(t, 6.5, 7.15) - ramp(t, 11.6, 12.1));
  const softBreath = 1 - rigidMask;

  outDevicePos.set(-0.32, 0.44 + Math.sin(loopPhase * 2) * 0.022 * softBreath, 0.0);
  outDeviceRot.set(0.04, 0.08, 0.52 + Math.sin(loopPhase * 2) * 0.011 * softBreath);

  // 2. Step 1: Snappy Flexible Body Reshaping (0.0 -> 3.0s, relaxing 11.75 -> 12.7s)
  const toLeft = ramp(t, 0.15, 1.15);
  const toCurve = ramp(t, 1.4, 2.65);
  const relaxBack = ramp(t, 11.75, 12.68);

  const softSway = Math.sin(t * 3.1) * 0.03 * softBreath * (1 - bell(t, 3.0, 3.3, 5.8, 6.0));

  for (let idx = 0; idx < 5; idx++) {
    const p = outBodyPts[idx];
    p.copy(POSE_RELAXED[idx]);
    p.lerp(POSE_LEFT_ARC[idx], toLeft);
    p.lerp(POSE_TREAT_CURVE[idx], toCurve);
    p.lerp(POSE_RELAXED[idx], relaxBack);
    if (idx >= 2) {
      p.x += softSway * (idx / 4);
    }
  }

  const flexCue = bell(t, 0.15, 0.45, 2.45, 2.88);

  // 3. Step 2: Front-Facing Knob Bends Distal Tip (3.0 -> 6.0s)
  const bendLeft = ramp(t, 3.15, 4.05);
  const bendRight = ramp(t, 4.25, 5.45);
  const tipReset = ramp(t, 11.8, 12.65);

  const rawSteer = (-0.88 * bendLeft + 1.80 * bendRight) * (1 - tipReset);
  const dialAngle = rawSteer * 1.08;
  const tipBendAngle = rawSteer * 1.18;

  const knobCue = bell(t, 3.05, 3.35, 5.55, 5.92);
  const tipArcCue = bell(t, 3.08, 3.38, 5.55, 5.92);
  const tipHighlight = bell(t, 3.08, 3.4, 5.6, 5.95);

  // 4. Step 3: Brisk Trigger Snap & Electric Freeze Wave (6.0 -> 8.7s)
  const triggerCue = bell(t, 6.0, 6.25, 6.55, 6.82);
  const triggerLockIn = easeOutExpo((t - 6.32) / 0.34);
  const triggerReleaseOut = easeSnappy((t - 11.55) / 0.32);
  const triggerPull = clamp01(triggerLockIn - triggerReleaseOut);

  let lockWave = -0.35;
  let rigidBase = 0.0;
  let isUnlocking = false;
  let statusPulse = 0.0;

  if (t >= 6.52 && t <= 7.26) {
    const w = (t - 6.52) / 0.74;
    lockWave = THREE.MathUtils.lerp(-0.12, 1.18, easeSnappy(w));
    rigidBase = w > 0.5 ? 1.0 : 0.0;
    isUnlocking = false;
    statusPulse = Math.sin(clamp01(w) * Math.PI);
  } else if (t > 7.26 && t < 11.62) {
    lockWave = 1.4;
    rigidBase = 1.0;
    isUnlocking = false;
  } else if (t >= 11.62 && t <= 12.32) {
    const w = (t - 11.62) / 0.70;
    lockWave = THREE.MathUtils.lerp(-0.12, 1.18, easeSnappy(w));
    rigidBase = w > 0.5 ? 0.0 : 1.0;
    isUnlocking = true;
    statusPulse = Math.sin(clamp01(w) * Math.PI) * 0.8;
  }

  const badgeProgress = clamp01(ramp(t, 6.58, 7.05) - ramp(t, 11.66, 12.02));

  // Crisp rigidity resistance proof nudge right after locking (7.3 -> 8.55s)
  const rigidProofCue = bell(t, 7.28, 7.52, 8.32, 8.65);
  const rigidNudgePhase = t >= 7.5 && t <= 8.35 ? clamp01((t - 7.5) / 0.85) : 0;

  // 5. Step 4: Steady Treatment on Target (8.7 -> 11.5s) + Release (11.5 -> 12.8s)
  const treatCameraBlend = bell(t, 8.65, 9.3, 11.15, 11.85);
  const targetVisible = bell(t, 8.75, 9.2, 11.05, 11.45);
  const toolExtend = bell(t, 9.05, 9.5, 10.9, 11.3);

  const openWide = ramp(t, 9.2, 9.6);
  const closeToGrasp = ramp(t, 9.75, 10.08);
  const reopen = ramp(t, 10.58, 10.88);
  const jawOpen = clamp01(0.18 + openWide * 0.82 - closeToGrasp * 0.78 + reopen * 0.52);
  const targetPinch = bell(t, 9.85, 10.12, 10.52, 10.78);

  const activeTool: ActiveTool = toolExtend > 0.01 ? 'grasper' : 'none';
  const toolLabel = toolExtend > 0.15 ? 'Micro-Grasper Treatment' : null;

  // 6. Continuous Camera Track (zero allocations)
  const midFocusW = bell(t, 3.0, 3.45, 8.35, 8.75);
  outCamPos.copy(baseCamPos).lerp(midCamPos, midFocusW);
  outCamTgt.copy(baseCamTgt).lerp(midCamTgt, midFocusW);

  // 7. On-device 3D Callout Weights
  const cw = outFrame.calloutWeights;
  cw.flexBody = bell(t, 0.22, 0.5, 2.55, 2.88);
  cw.knob = bell(t, 3.1, 3.38, 5.6, 5.92);
  cw.bendTip = bell(t, 3.22, 3.5, 5.6, 5.92);
  cw.trigger = bell(t, 6.05, 6.32, 7.15, 7.45);
  cw.frozen = bell(t, 7.0, 7.32, 8.32, 8.62);
  cw.treat = bell(t, 9.0, 9.32, 10.95, 11.28);

  // 8. HUD Snapshot
  const beat = getBeatAtTime(t);
  const beatDur = beat.end - beat.start;
  const localT = t - beat.start;
  const captionOpacity = clamp01(localT / 0.22) * clamp01((beatDur - localT) / 0.22);

  outFrame.triggerPull = triggerPull;
  outFrame.dialAngle = dialAngle;
  outFrame.statusRigidMix = badgeProgress;
  outFrame.statusPulse = statusPulse;
  outFrame.knobCue = knobCue;
  outFrame.triggerCue = triggerCue;
  outFrame.tipBendAngle = tipBendAngle;
  outFrame.tipHighlight = tipHighlight;
  outFrame.flexCue = flexCue;
  outFrame.tipArcCue = tipArcCue;
  outFrame.rigidProofCue = rigidProofCue;
  outFrame.rigidNudgePhase = rigidNudgePhase;
  outFrame.lockWave = lockWave;
  outFrame.rigidBase = rigidBase;
  outFrame.isUnlocking = isUnlocking;
  outFrame.activeTool = activeTool;
  outFrame.toolExtend = toolExtend;
  outFrame.jawOpen = jawOpen;
  outFrame.targetVisible = targetVisible;
  outFrame.targetPinch = targetPinch;
  outFrame.backdropRigidMix = badgeProgress;
  outFrame.treatCameraBlend = treatCameraBlend;

  outFrame.hud.time = t;
  outFrame.hud.beat = beat;
  outFrame.hud.badgeState = badgeProgress >= 0.5 ? 'rigid' : 'soft';
  outFrame.hud.badgeProgress = badgeProgress;
  outFrame.hud.captionOpacity = captionOpacity;
  outFrame.hud.toolLabel = toolLabel;
  outFrame.hud.mode = 'cinema';
  outFrame.hud.rigidBounceHint = false;

  return outFrame;
}
