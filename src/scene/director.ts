import * as THREE from 'three';
import { ActiveTool, getBeatAtTime, HudSnapshot, TOTAL_DURATION } from './types';

export interface DirectedFrame {
  devicePos: THREE.Vector3;
  deviceRot: THREE.Euler;
  triggerPull: number;
  dialAngle: number;
  statusRigidMix: number;
  statusPulse: number;
  shaftControlPoints: THREE.Vector3[];
  lockWave: number;
  rigidBase: number;
  isUnlocking: boolean;
  xray: number;
  toolInsertProgress: number;
  ledIntensity: number;
  activeTool: ActiveTool;
  toolExtend: number;
  toolAction: number;
  probeVisible: number;
  probeLocalPos: THREE.Vector3;
  probePushDir: THREE.Vector3;
  stabilityHalo: number;
  backdropRigidMix: number;
  macroDarken: number;
  cameraMode: 'world' | 'macroTip';
  cameraPos: THREE.Vector3;
  cameraTarget: THREE.Vector3;
  macroBlend: number;
  macroSideAngle: number;
  macroDist: number;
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

function easeInOutQuint(x: number): number {
  const t = clamp01(x);
  return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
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

/**
 * Computes a deterministic, frame-exact state for any time t in [0, TOTAL_DURATION).
 * Asymmetrical Swiss editorial framing places the ENTscope hero cleanly in the left/center
 * third so top-right typography ALWAYS sits over pristine negative space with ZERO collision.
 */
export function evaluateCinemaFrame(rawTime: number): DirectedFrame {
  const t = ((rawTime % TOTAL_DURATION) + TOTAL_DURATION) % TOTAL_DURATION;

  // --- 1. Handle Pose & Motion (Shifted left-of-center for clean Swiss editorial framing!) ---
  const heroPos = new THREE.Vector3(-0.78, 0.28, 0.0);
  const heroRot = new THREE.Euler(0.05, -0.22, -0.14);

  const devicePos = heroPos.clone();
  const deviceRot = heroRot.clone();

  const loopPhase = (t / TOTAL_DURATION) * Math.PI * 2;
  devicePos.y += Math.sin(loopPhase * 2) * 0.035;
  deviceRot.x += Math.sin(loopPhase * 2) * 0.018;

  // Beat 0 (0.0 - 4.4): Subtle compliant sway showcase
  const swayWindow = bell(t, 0.1, 0.6, 2.2, 3.2);
  deviceRot.z += Math.sin(t * 2.4) * 0.07 * swayWindow;

  // Beat 3 (10.6 - 13.4): Deliberate 3D rigid showcase rotation!
  const showcaseWindow = bell(t, 10.6, 11.2, 12.8, 13.5);
  const showcaseAngle = Math.sin(((t - 10.6) / 2.8) * Math.PI * 2) * showcaseWindow;
  deviceRot.z += showcaseAngle * 0.22;
  deviceRot.y += Math.sin(((t - 10.6) / 2.8) * Math.PI) * 0.42 * showcaseWindow;
  devicePos.x += showcaseAngle * 0.18;

  // --- 2. Trigger Actuation & Stiffness Wave ---
  const triggerLockIn = easeOutQuint((t - 8.25) / 0.6);
  const triggerReleaseOut = easeInOutCubic((t - 23.95) / 0.48);
  const triggerPull = clamp01(triggerLockIn - triggerReleaseOut);

  // Dramatic 1.55-second traveling stiffness-lock wave (8.80 -> 10.35)!
  // At t = 9.5s, the wave is dead-center on the shaft: rigid dark navy above,
  // electric sapphire ring in the middle, warm flexible coral below!
  let lockWave = -0.35;
  let rigidBase = 0.0;
  let isUnlocking = false;
  let statusPulse = 0.0;

  if (t >= 8.80 && t <= 10.35) {
    const w = (t - 8.80) / 1.55;
    lockWave = THREE.MathUtils.lerp(-0.12, 1.18, easeInOutCubic(w));
    rigidBase = w > 0.5 ? 1.0 : 0.0;
    isUnlocking = false;
    statusPulse = Math.sin(clamp01(w) * Math.PI);
  } else if (t > 10.35 && t < 24.05) {
    lockWave = 1.4;
    rigidBase = 1.0;
    isUnlocking = false;
  } else if (t >= 24.05 && t <= 25.25) {
    const w = (t - 24.05) / 1.2;
    lockWave = THREE.MathUtils.lerp(-0.12, 1.18, easeInOutCubic(w));
    rigidBase = w > 0.5 ? 0.0 : 1.0;
    isUnlocking = true;
    statusPulse = Math.sin(clamp01(w) * Math.PI) * 0.85;
  } else {
    lockWave = -0.35;
    rigidBase = 0.0;
    isUnlocking = false;
  }

  const badgeProgress = clamp01(ramp(t, 8.95, 9.55) - ramp(t, 24.05, 24.55));

  // --- 3. Steering Dial Angle (rotates during Beat 1) ---
  const steerEngage = ramp(t, 4.45, 5.45);
  const steerWiggle = bell(t, 4.6, 5.1, 6.7, 7.3) * Math.sin((t - 4.6) * 3.1) * 0.32;
  const steerReset = ramp(t, 24.15, 25.35);
  const dialAngle = (steerEngage * 1.45 + steerWiggle) * (1 - steerReset);

  // --- 4. Parametric 3D Shaft Control Points (Local Space) ---
  const relaxSway =
    Math.sin(loopPhase * 3.0) * 0.07 * (1 - badgeProgress) +
    Math.sin(t * 2.4 - 0.9) * 0.16 * swayWindow;

  const bendIn = ramp(t, 1.55, 3.65);
  const unlockDrop = ramp(t, 24.25, 25.6);
  const dropBounce =
    t >= 24.25 && t <= 25.9
      ? Math.sin((t - 24.25) * 6.5) * Math.exp(-(t - 24.25) * 2.3) * 0.18
      : 0;
  const bendAmount = clamp01(bendIn - unlockDrop);

  const tipSteerAmt = clamp01(ramp(t, 4.55, 6.35) - unlockDrop);
  const tipExplore = bell(t, 4.7, 5.2, 6.8, 7.35) * Math.sin((t - 4.7) * 2.6) * 0.14;

  const p0 = new THREE.Vector3(0.0, 0.0, 0.0);
  const p1 = new THREE.Vector3(0.015 * bendAmount, -0.35, 0.0);

  const p2 = new THREE.Vector3(
    THREE.MathUtils.lerp(relaxSway * 0.3, 0.36, bendAmount) + dropBounce * 0.4,
    THREE.MathUtils.lerp(-0.82, -0.78, bendAmount),
    THREE.MathUtils.lerp(0.0, 0.14, bendAmount)
  );

  const p3 = new THREE.Vector3(
    THREE.MathUtils.lerp(relaxSway * 0.75, 0.88, bendAmount) + dropBounce * 0.75,
    THREE.MathUtils.lerp(-1.36, -1.24, bendAmount),
    THREE.MathUtils.lerp(0.02, 0.26, bendAmount)
  );

  const p4 = new THREE.Vector3(
    THREE.MathUtils.lerp(relaxSway * 1.1, 0.84, bendAmount) + dropBounce * 0.9,
    THREE.MathUtils.lerp(-1.94, -1.78, bendAmount),
    THREE.MathUtils.lerp(0.03, 0.15, bendAmount)
  );

  const p5 = new THREE.Vector3(
    THREE.MathUtils.lerp(relaxSway * 1.35, 0.32, bendAmount) -
      tipSteerAmt * 0.2 +
      tipExplore +
      dropBounce,
    THREE.MathUtils.lerp(-2.44, -2.20, bendAmount) - tipSteerAmt * 0.06,
    THREE.MathUtils.lerp(0.02, -0.09, bendAmount) + tipSteerAmt * 0.22
  );

  const p6 = new THREE.Vector3(
    THREE.MathUtils.lerp(relaxSway * 1.5, 0.10, bendAmount) -
      tipSteerAmt * 0.1 +
      tipExplore * 1.5 +
      dropBounce * 1.1,
    THREE.MathUtils.lerp(-2.88, -2.50, bendAmount) + tipSteerAmt * 0.18,
    THREE.MathUtils.lerp(0.0, -0.12, bendAmount) + tipSteerAmt * 0.5
  );

  const shaftControlPoints = [p0, p1, p2, p3, p4, p5, p6];

  const probeVisible = bell(t, 1.25, 1.65, 3.55, 4.1);
  const probeLocalPos = p3.clone().add(new THREE.Vector3(-0.14, 0.02, 0.04));
  const probePushDir = new THREE.Vector3(0.95, 0.15, 0.25).normalize();

  const stabilityHalo = bell(t, 10.85, 11.35, 12.85, 13.35);

  // --- 5. Working Channel & X-Ray Cutaway (Beat 4: 13.4 -> 16.8) ---
  const xray = bell(t, 13.45, 14.05, 16.25, 16.95);
  const insertIn = easeInOutQuint((t - 13.8) / 2.2);
  const insertOut = easeInOutCubic((t - 23.65) / 0.65);
  const toolInsertProgress = clamp01(insertIn - insertOut);

  // --- 6. Macro Optics, Dual LEDs & Surgical Tools (Beats 5 & 6: 16.8 -> 23.8) ---
  const macroBlend = bell(t, 16.75, 17.65, 23.55, 24.45);
  const macroDarken = bell(t, 16.85, 17.55, 23.5, 24.35);

  // Full crisp LED showcase during Beat 5 (17.55 - 19.7), subtle low glow during Beat 6 tools
  // so the serrated forceps and crimson laser beam stay 100% high-contrast & razor-sharp!
  const ledIntensity =
    bell(t, 17.55, 18.25, 19.6, 20.0) * 1.0 +
    bell(t, 19.65, 20.0, 23.45, 23.85) * 0.14;

  let activeTool: ActiveTool = 'none';
  let toolExtend = 0;
  let toolAction = 0;
  let toolLabel: string | null = null;

  if (t >= 19.85 && t < 21.82) {
    activeTool = 'grasper';
    toolLabel = 'Micro-Grasper Forceps';
    toolExtend = bell(t, 19.85, 20.25, 21.48, 21.8);
    // Opens wide cleanly (20.25 -> 20.7), snaps shut briefly (20.95), opens wide again (21.15 -> 21.45)
    if (t >= 20.2 && t <= 21.55) {
      const p = (t - 20.2) / 1.35;
      // Smooth wide-open V-profile with one crisp surgical bite in the middle
      const wave = 0.62 + 0.38 * Math.cos((p - 0.5) * Math.PI * 3.2);
      toolAction = clamp01(wave * bell(t, 20.2, 20.42, 21.35, 21.55));
    }
  } else if (t >= 21.82 && t <= 23.72) {
    activeTool = 'laser';
    toolLabel = 'Surgical Laser Fiber';
    toolExtend = bell(t, 21.84, 22.2, 23.4, 23.7);
    toolAction = bell(t, 22.22, 22.42, 23.22, 23.44);
  }

  // --- 7. Cinematic World Camera Track (Generous Swiss Breathing Room & Zero Text Collisions) ---
  // Look slightly rightward (+X) relative to heroPos (-0.78) so device sits cleanly in left/center!
  const heroCamPos = new THREE.Vector3(0.28, 0.02, 12.2);
  const heroCamTgt = new THREE.Vector3(0.05, -0.08, 0.0);

  const basePos = heroCamPos.clone();
  basePos.x += Math.sin(loopPhase * 2) * 0.3;
  basePos.y += Math.cos(loopPhase * 2) * 0.12;
  const baseTgt = heroCamTgt.clone();

  // Beat 1: Glide closer to active controllable distal tip
  const steerCamW = bell(t, 4.35, 5.1, 6.8, 7.5);
  const steerCamPos = new THREE.Vector3(0.95, -0.95, 8.9);
  const steerCamTgt = new THREE.Vector3(-0.08, -1.25, 0.12);

  // Beat 2A: Dramatic close-up on handle & CNC D-loop trigger (shifted left so caption sits clear!)
  const trigCamW = bell(t, 7.35, 8.05, 8.82, 9.35);
  const trigCamPos = new THREE.Vector3(0.85, 1.92, 4.85);
  const trigCamTgt = new THREE.Vector3(-0.22, 1.92, 0.0);

  // Beat 2B: Clean full-shaft framing during Stiffness Lock Wave (9.0 -> 10.45) — zero bottom clipping!
  const waveCamW = bell(t, 8.95, 9.35, 10.35, 10.9);
  const waveCamPos = new THREE.Vector3(0.45, -0.18, 12.6);
  const waveCamTgt = new THREE.Vector3(0.05, -0.22, 0.0);

  // Beat 4: Clean hero-mid framing for X-Ray Working Channel (extra right margin for caption!)
  const channelCamW = bell(t, 13.3, 14.05, 16.25, 17.0);
  const channelCamPos = new THREE.Vector3(0.75, -0.15, 12.2);
  const channelCamTgt = new THREE.Vector3(0.28, -0.25, 0.04);

  const cameraPos = basePos.clone();
  const cameraTarget = baseTgt.clone();

  cameraPos.lerp(steerCamPos, steerCamW);
  cameraTarget.lerp(steerCamTgt, steerCamW);

  cameraPos.lerp(trigCamPos, trigCamW);
  cameraTarget.lerp(trigCamTgt, trigCamW);

  cameraPos.lerp(waveCamPos, waveCamW);
  cameraTarget.lerp(waveCamTgt, waveCamW);

  cameraPos.lerp(channelCamPos, channelCamW);
  cameraTarget.lerp(channelCamTgt, channelCamW);

  // Macro camera side angle: Beat 5 front-3/4 (see lens + 2 LEDs + bore), Beat 6 side-3/4 (see wide V-jaws & full laser!)
  const toolCamAngleMix = ramp(t, 19.65, 20.45);
  const macroSideAngle = THREE.MathUtils.lerp(0.38, 1.24, toolCamAngleMix);
  const macroDist = THREE.MathUtils.lerp(0.68, 0.92, toolCamAngleMix);

  // --- 8. HUD Caption Opacity ---
  const beat = getBeatAtTime(t);
  const beatDur = beat.end - beat.start;
  const localT = t - beat.start;
  const captionOpacity =
    clamp01(localT / 0.35) * clamp01((beatDur - localT) / 0.3);

  const hud: HudSnapshot = {
    time: t,
    beat,
    badgeState: badgeProgress >= 0.5 ? 'rigid' : 'soft',
    badgeProgress,
    captionOpacity,
    toolLabel,
    mode: 'cinema',
  };

  return {
    devicePos,
    deviceRot,
    triggerPull,
    dialAngle,
    statusRigidMix: badgeProgress,
    statusPulse,
    shaftControlPoints,
    lockWave,
    rigidBase,
    isUnlocking,
    xray,
    toolInsertProgress,
    ledIntensity,
    activeTool,
    toolExtend,
    toolAction,
    probeVisible,
    probeLocalPos,
    probePushDir,
    stabilityHalo,
    backdropRigidMix: badgeProgress,
    macroDarken,
    cameraMode: macroBlend > 0.01 ? 'macroTip' : 'world',
    cameraPos,
    cameraTarget,
    macroBlend,
    macroSideAngle,
    macroDist,
    hud,
  };
}
