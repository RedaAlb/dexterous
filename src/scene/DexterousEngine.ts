import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createStudioEnvironment } from './studioEnv';
import { createEndoscopeHandle, EndoscopeHandleAPI } from './handleModel';
import { createShaftSystem, ShaftSystemAPI } from './shaftSystem';
import { evaluateCinemaFrame } from './director';
import {
  CalloutTag,
  CameraPreset,
  FrameOverlayPayload,
  HudSnapshot,
  InteractiveState,
  STORY_BEATS,
  TOTAL_DURATION,
} from './types';

export interface DexterousEngineCallbacks {
  /** Fires ONLY when discrete state changes (beat, badgeState, toolLabel, mode, rigidBounceHint) */
  onHudUpdate?: (hud: HudSnapshot) => void;
  /** Fires every rendered frame for direct zero-React DOM callout & atmosphere ref updates */
  onFrameOverlay?: (overlay: FrameOverlayPayload) => void;
  /** Syncs direct 3D clicks/drags (trigger click, knob drag) back into React state */
  onInteractiveSync?: (partial: Partial<InteractiveState>) => void;
}

/**
 * Locked 60–120 FPS Frameless 3D WebGL Engine for the Variable Stiffness Endoscope.
 * - Direct hardware-MSAA transparent rendering (alpha: true, zero multi-pass bloom/shadow overhead)
 * - Zero per-frame GC allocations & zero per-frame React re-renders
 * - Automatic IntersectionObserver + document.visibilitychange pausing when off-screen
 * - Smooth animateToTime() step transitions + hands-on 3D Sandbox + 1080p video export
 */
export class DexterousEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  private envTex: THREE.Texture;
  private deviceRoot: THREE.Group;
  private handle: EndoscopeHandleAPI;
  private shaft: ShaftSystemAPI;

  private callbacks: DexterousEngineCallbacks;
  private rafId: number | null = null;
  private lastNow = 0;
  private elapsedReal = 0;
  private isExporting = false;
  private isDisposed = false;
  private isInViewport = true;
  private isTabVisible = true;
  private observer: IntersectionObserver | null = null;
  private onVisibilityChange: (() => void) | null = null;

  // Pointer cleanup references
  private pointerCleanup: (() => void) | null = null;

  private currentTime = 0;
  private transitionFromTime = 0;
  private transitionToTime = 0;
  private transitionElapsed = 0;
  private transitionDuration = 0;

  private state: InteractiveState = {
    mode: 'cinema',
    isPlaying: true,
    sandboxRigid: false,
    sandboxTool: 'none',
    sandboxTipSteer: 0,
    cameraPreset: 'auto',
  };

  // Sandbox physical spline state (5 body control points in device-local space)
  private sandboxBodyPoints: THREE.Vector3[];
  private sandboxBodyTargets: THREE.Vector3[];
  private sandboxTipAngle = 0;
  private sandboxTrigger = 0;
  private sandboxLockWave = -0.35;
  private sandboxLockTimer = -1;
  private sandboxIsUnlocking = false;
  private sandboxRigidBase = 0;
  private sandboxToolExtend = 0;
  private sandboxTargetVis = 0;
  private sandboxRigidBounce = 0;
  private sandboxPresetTargetPos: THREE.Vector3 | null = null;
  private sandboxPresetTargetLook: THREE.Vector3 | null = null;

  // Direct 3D pointer interaction in Sandbox Mode
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private dragMode: 'none' | 'shaft' | 'knob' = 'none';
  private dragShaftT = 0.5;
  private dragPlane = new THREE.Plane();
  private dragKnobStartX = 0;
  private dragKnobStartSteer = 0;

  // Discrete HUD change detection (eliminates per-frame React state churn)
  private lastEmittedBeatId: string = '';
  private lastEmittedBadgeState: string = '';
  private lastEmittedToolLabel: string | null = null;
  private lastEmittedMode: string = '';
  private lastEmittedBounce = false;
  private currentHud: HudSnapshot;

  // Pre-allocated callout pool & per-frame overlay payload (ZERO GC)
  private overlayCallouts: CalloutTag[] = [
    { id: 'flexBody', label: 'Flexible body', x: 0.5, y: 0.5, tone: 'soft', opacity: 0 },
    { id: 'knob', label: 'Knob', x: 0.5, y: 0.5, tone: 'knob', opacity: 0 },
    { id: 'bendTip', label: 'Bendable tip', x: 0.5, y: 0.5, tone: 'soft', opacity: 0 },
    { id: 'trigger', label: 'Trigger', x: 0.5, y: 0.5, tone: 'rigid', opacity: 0 },
    { id: 'frozen', label: 'Locked rigid', x: 0.5, y: 0.5, tone: 'rigid', opacity: 0 },
    { id: 'treat', label: 'Treatment', x: 0.5, y: 0.5, tone: 'treat', opacity: 0 },
  ];
  private overlayPayload: FrameOverlayPayload = {
    time: 0,
    captionOpacity: 1,
    badgeProgress: 0,
    callouts: this.overlayCallouts,
  };

  // Pre-allocated scratch vectors (ZERO per-frame GC)
  private tmpCamPos = new THREE.Vector3();
  private tmpCamTgt = new THREE.Vector3();
  private tmpTreatPos = new THREE.Vector3();
  private tmpTreatTgt = new THREE.Vector3();
  private tmpVec = new THREE.Vector3();
  private tmpVec2 = new THREE.Vector3();
  private tmpProj = new THREE.Vector3();
  private tmpIntersect = new THREE.Vector3();
  private tmpCamDir = new THREE.Vector3();
  private tmpDragTarget = new THREE.Vector3();

  constructor(container: HTMLElement, callbacks: DexterousEngineCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    this.renderer.setSize(width, height, false);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = false;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    container.appendChild(this.renderer.domElement);

    // Camera & Crisp Studio Environment (Frameless Transparent Canvas)
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 80);
    this.camera.position.set(0.06, 0.0, 8.35);

    this.envTex = createStudioEnvironment(this.renderer);
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.78;

    // Balanced zero-shadow studio lighting rig
    const hemiLight = new THREE.HemisphereLight('#fffdf8', '#b8d2f0', 0.72);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff8f0', 1.3);
    keyLight.position.set(-4.5, 7.0, 7.5);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#b9dcff', 0.92);
    rimLight.position.set(6.5, 3.0, -4.5);
    this.scene.add(rimLight);

    const frontFill = new THREE.DirectionalLight('#f4f8ff', 0.38);
    frontFill.position.set(1.5, -2.0, 7.5);
    this.scene.add(frontFill);

    // Diagonal Device Root (Handle Upper-Left -> Shaft & Tip Lower-Right)
    this.deviceRoot = new THREE.Group();
    this.deviceRoot.position.set(-0.32, 0.44, 0.0);
    this.deviceRoot.rotation.set(0.04, 0.08, 0.52);
    this.scene.add(this.deviceRoot);

    this.handle = createEndoscopeHandle();
    this.deviceRoot.add(this.handle.group);

    this.shaft = createShaftSystem();
    this.deviceRoot.add(this.shaft.group);

    // OrbitControls (Sandbox only)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 13.5;
    this.controls.enabled = false;
    this.controls.target.set(0.04, -0.02, 0.0);

    this.sandboxBodyPoints = this.createDefaultSoftPoints();
    this.sandboxBodyTargets = this.createDefaultSoftPoints();

    const initialFrame = evaluateCinemaFrame(0);
    this.currentHud = { ...initialFrame.hud, callouts: [] };

    this.bindPointerEvents();
    this.bindLifecycleObservers();
    this.applyCinemaAt(0);
    this.renderer.render(this.scene, this.camera);
    this.emitHudIfChanged(true);
    this.emitFrameOverlay();
    this.ensureLoopRunning();
  }

  private createDefaultSoftPoints(): THREE.Vector3[] {
    return [
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.04, -0.46, 0.0),
      new THREE.Vector3(0.36, -0.88, 0.03),
      new THREE.Vector3(0.50, -1.35, 0.04),
      new THREE.Vector3(0.20, -1.80, 0.02),
    ];
  }

  private bindLifecycleObservers() {
    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          const visible = entry ? entry.isIntersecting : true;
          if (visible !== this.isInViewport) {
            this.isInViewport = visible;
            if (visible) {
              this.lastNow = performance.now();
              this.ensureLoopRunning();
            } else {
              this.pauseLoop();
            }
          }
        },
        { rootMargin: '120px 0px', threshold: 0.01 }
      );
      this.observer.observe(this.container);
    }

    if (typeof document !== 'undefined') {
      this.isTabVisible = document.visibilityState !== 'hidden';
      this.onVisibilityChange = () => {
        const visible = document.visibilityState !== 'hidden';
        if (visible !== this.isTabVisible) {
          this.isTabVisible = visible;
          if (visible) {
            this.lastNow = performance.now();
            this.ensureLoopRunning();
          } else {
            this.pauseLoop();
          }
        }
      };
      document.addEventListener('visibilitychange', this.onVisibilityChange);
    }
  }

  private bindPointerEvents() {
    const dom = this.renderer.domElement;

    const getPointerNDC = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (this.state.mode !== 'sandbox') return;
      getPointerNDC(e);
      this.raycaster.setFromCamera(this.pointer, this.camera);

      // 1. Clicking the 3D Trigger directly toggles Freeze Rigid / Soft
      const trigHits = this.raycaster.intersectObject(this.handle.triggerHitMesh, false);
      if (trigHits.length > 0) {
        const nextRigid = !this.state.sandboxRigid;
        this.setInteractiveState({ sandboxRigid: nextRigid });
        this.callbacks.onInteractiveSync?.({ sandboxRigid: nextRigid });
        return;
      }

      // 2. Dragging the 3D Front Knob steers the bendable tip (when soft)
      const knobHits = this.raycaster.intersectObject(this.handle.knobHitMesh, false);
      if (knobHits.length > 0) {
        if (this.state.sandboxRigid) {
          this.sandboxRigidBounce = 0.55;
          return;
        }
        this.dragMode = 'knob';
        this.dragKnobStartX = e.clientX;
        this.dragKnobStartSteer = this.state.sandboxTipSteer;
        this.controls.enabled = false;
        dom.style.cursor = 'ew-resize';
        dom.setPointerCapture(e.pointerId);
        return;
      }

      // 3. Dragging the 3D Shaft reshapes it when soft, or gives tactile bounce when rigid
      const shaftHit = this.shaft.getShaftHitPoint(this.raycaster);
      if (shaftHit && shaftHit.t > 0.12) {
        if (this.state.sandboxRigid) {
          this.sandboxRigidBounce = 0.65;
          return;
        }
        this.dragMode = 'shaft';
        this.dragShaftT = shaftHit.t;
        this.controls.enabled = false;
        this.camera.getWorldDirection(this.tmpCamDir);
        this.dragPlane.setFromNormalAndCoplanarPoint(this.tmpCamDir.negate(), shaftHit.point);
        dom.style.cursor = 'grabbing';
        dom.setPointerCapture(e.pointerId);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (this.state.mode !== 'sandbox') {
        dom.style.cursor = 'default';
        return;
      }
      getPointerNDC(e);
      this.raycaster.setFromCamera(this.pointer, this.camera);

      if (this.dragMode === 'knob' && !this.state.sandboxRigid) {
        const dx = e.clientX - this.dragKnobStartX;
        const nextSteer = THREE.MathUtils.clamp(this.dragKnobStartSteer + dx / 95, -1, 1);
        this.state.sandboxTipSteer = nextSteer;
        this.callbacks.onInteractiveSync?.({ sandboxTipSteer: nextSteer });
        return;
      }

      if (this.dragMode === 'shaft' && !this.state.sandboxRigid) {
        if (this.raycaster.ray.intersectPlane(this.dragPlane, this.tmpIntersect)) {
          const localDrag = this.deviceRoot.worldToLocal(this.tmpIntersect);
          const maxReach = 1.95;
          const dist = localDrag.length();
          if (dist > maxReach) localDrag.multiplyScalar(maxReach / dist);
          localDrag.y = Math.min(-0.32, localDrag.y);

          const bodyT = Math.min(1, this.dragShaftT / 0.72);
          const centerIdx = 1 + bodyT * 3;
          for (let i = 2; i <= 4; i++) {
            const w = Math.exp(-Math.pow((i - centerIdx) / 1.25, 2));
            this.tmpDragTarget.set(
              localDrag.x * (0.55 + 0.45 * (i / 4)),
              THREE.MathUtils.lerp(this.sandboxBodyTargets[i].y, localDrag.y, 0.45),
              THREE.MathUtils.clamp(localDrag.z * 0.35, -0.35, 0.35)
            );
            this.sandboxBodyTargets[i].lerp(this.tmpDragTarget, w * 0.72);
          }
          this.constrainBodyLengths(this.sandboxBodyTargets);
        }
        return;
      }

      if (this.raycaster.intersectObject(this.handle.triggerHitMesh, false).length > 0) {
        dom.style.cursor = 'pointer';
      } else if (this.raycaster.intersectObject(this.handle.knobHitMesh, false).length > 0) {
        dom.style.cursor = this.state.sandboxRigid ? 'not-allowed' : 'ew-resize';
      } else {
        const hit = this.shaft.getShaftHitPoint(this.raycaster);
        if (hit && hit.t > 0.12) {
          dom.style.cursor = this.state.sandboxRigid ? 'not-allowed' : 'grab';
        } else {
          dom.style.cursor = 'default';
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (this.dragMode !== 'none') {
        this.dragMode = 'none';
        this.controls.enabled = this.state.mode === 'sandbox';
        dom.style.cursor = 'default';
        try {
          dom.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);

    this.pointerCleanup = () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
    };
  }

  private constrainBodyLengths(pts: THREE.Vector3[]) {
    const segLen = 0.48;
    pts[0].set(0, 0, 0);
    pts[1].set(pts[1].x * 0.25, -0.46, 0);
    for (let iter = 0; iter < 4; iter++) {
      for (let i = 2; i < pts.length; i++) {
        const diff = this.tmpVec.subVectors(pts[i], pts[i - 1]);
        const len = diff.length();
        if (len > 1e-4) {
          diff.multiplyScalar(segLen / len);
          pts[i].copy(pts[i - 1]).add(diff);
        }
      }
    }
  }

  public resize(width: number, height: number) {
    if (this.isDisposed) return;
    const w = Math.max(100, Math.floor(width));
    const h = Math.max(100, Math.floor(height));
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    if (!this.isExporting) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  public setInteractiveState(partial: Partial<InteractiveState>) {
    const prevMode = this.state.mode;
    const prevRigid = this.state.sandboxRigid;
    const prevPreset = this.state.cameraPreset;

    this.state = { ...this.state, ...partial };

    if (prevMode !== this.state.mode) {
      this.controls.enabled = this.state.mode === 'sandbox';
      this.transitionDuration = 0;
      if (this.state.mode === 'sandbox') {
        const snap = evaluateCinemaFrame(this.currentTime);
        for (let i = 0; i < 5; i++) {
          this.sandboxBodyPoints[i].copy(snap.bodyControlPoints[i]);
          this.sandboxBodyTargets[i].copy(snap.bodyControlPoints[i]);
        }
        this.sandboxTipAngle = snap.tipBendAngle;
        this.state.sandboxTipSteer = THREE.MathUtils.clamp(snap.tipBendAngle / 1.16, -1, 1);
        this.sandboxRigidBase = this.state.sandboxRigid ? 1 : 0;
        this.sandboxTrigger = this.state.sandboxRigid ? 1 : 0;
        this.sandboxLockWave = this.state.sandboxRigid ? 1.4 : -0.35;
        this.sandboxLockTimer = -1;
        this.deviceRoot.position.set(-0.32, 0.44, 0.0);
        this.deviceRoot.rotation.set(0.04, 0.08, 0.52);
        this.controls.target.set(0.04, -0.02, 0.0);
        this.applyCameraPreset(this.state.cameraPreset === 'auto' ? 'full' : this.state.cameraPreset);
      }
      this.ensureLoopRunning();
    }

    if (this.state.mode === 'sandbox' && prevRigid !== this.state.sandboxRigid) {
      this.sandboxLockTimer = 0;
      this.sandboxIsUnlocking = !this.state.sandboxRigid;
      this.sandboxRigidBounce = 0;
    }

    if (this.state.mode === 'sandbox' && partial.cameraPreset && partial.cameraPreset !== prevPreset) {
      this.applyCameraPreset(partial.cameraPreset);
    }

    if (partial.isPlaying) {
      this.lastNow = performance.now();
      this.ensureLoopRunning();
    }
  }

  public applyCameraPreset(preset: CameraPreset) {
    this.state.cameraPreset = preset;
    if (preset === 'full' || preset === 'auto') {
      this.sandboxPresetTargetPos = new THREE.Vector3(0.06, 0.0, 8.35);
      this.sandboxPresetTargetLook = new THREE.Vector3(0.04, -0.02, 0.0);
    } else if (preset === 'controls') {
      this.sandboxPresetTargetPos = new THREE.Vector3(-0.35, 1.18, 4.35);
      this.sandboxPresetTargetLook = new THREE.Vector3(-0.68, 1.12, 0.08);
    } else if (preset === 'tip') {
      this.deviceRoot.updateMatrixWorld(true);
      this.shaft.updateShaftGeometry(this.sandboxBodyPoints, this.sandboxTipAngle);
      const look = this.shaft.tipWorldPosition
        .clone()
        .multiplyScalar(0.45)
        .addScaledVector(this.shaft.targetWorldPosition, 0.35)
        .addScaledVector(this.shaft.jointWorldPosition, 0.20)
        .add(new THREE.Vector3(0, 0.06, 0));
      this.sandboxPresetTargetLook = look;
      this.sandboxPresetTargetPos = look.clone().add(new THREE.Vector3(0.14, 0.10, 3.85));
    }
  }

  public seekTo(timeSec: number) {
    this.transitionDuration = 0;
    this.currentTime = ((timeSec % TOTAL_DURATION) + TOTAL_DURATION) % TOTAL_DURATION;
    if (this.state.mode === 'cinema') {
      this.applyCinemaAt(this.currentTime);
      this.renderer.render(this.scene, this.camera);
      this.emitHudIfChanged(true);
      this.emitFrameOverlay();
    }
  }

  /**
   * Smoothly interpolates the timeline to targetSec over durationSec (cubic-out)
   * so clicking workflow steps glides physically instead of abruptly jumping.
   */
  public animateToTime(targetSec: number, durationSec = 0.48) {
    const wrappedTarget = ((targetSec % TOTAL_DURATION) + TOTAL_DURATION) % TOTAL_DURATION;
    if (this.state.mode !== 'cinema') {
      this.currentTime = wrappedTarget;
      return;
    }
    this.transitionFromTime = this.currentTime;
    this.transitionToTime = wrappedTarget;
    this.transitionElapsed = 0;
    this.transitionDuration = Math.max(0.08, durationSec);
    this.lastNow = performance.now();
    this.ensureLoopRunning();
  }

  public resetSandboxShape() {
    const defaults = this.createDefaultSoftPoints();
    for (let i = 0; i < 5; i++) {
      this.sandboxBodyTargets[i].copy(defaults[i]);
    }
    this.state.sandboxTipSteer = 0;
    this.state.sandboxTool = 'none';
    this.callbacks.onInteractiveSync?.({ sandboxTipSteer: 0, sandboxTool: 'none' });
  }

  public getCurrentTime(): number {
    return this.currentTime;
  }

  public getCanvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  private projectWorldIntoCallout(worldPos: THREE.Vector3, target: CalloutTag, opacity: number) {
    this.tmpProj.copy(worldPos).project(this.camera);
    target.x = THREE.MathUtils.clamp(this.tmpProj.x * 0.5 + 0.5, 0.14, 0.86);
    target.y = THREE.MathUtils.clamp(-this.tmpProj.y * 0.5 + 0.5, 0.14, 0.84);
    target.opacity = opacity;
  }

  public applyCinemaAt(timeSec: number) {
    const f = evaluateCinemaFrame(timeSec);

    // 1. Update device transform & conceptual handle controls
    this.deviceRoot.position.copy(f.devicePos);
    this.deviceRoot.rotation.copy(f.deviceRot);
    this.handle.setTriggerPull(f.triggerPull);
    this.handle.setDialAngle(f.dialAngle);
    this.handle.setStatusColor(f.statusRigidMix, f.statusPulse);
    this.handle.setKnobCue(f.knobCue, timeSec);
    this.handle.setTriggerCue(f.triggerCue, timeSec);

    // 2. Update two-zone shaft, shader wave, tip cues & treatment tool
    this.shaft.setShaderState({
      lockWave: f.lockWave,
      rigidState: f.rigidBase,
      isUnlocking: f.isUnlocking,
      tipHighlight: f.tipHighlight,
      time: timeSec,
    });
    this.shaft.updateShaftGeometry(f.bodyControlPoints, f.tipBendAngle);
    this.shaft.setActiveTool(
      f.activeTool,
      f.toolExtend,
      f.jawOpen,
      f.targetVisible,
      f.targetPinch
    );
    this.shaft.setFlexCue(f.flexCue, timeSec);
    this.shaft.setTipArcCue(f.tipArcCue, timeSec);
    this.shaft.setRigidProofCue(f.rigidProofCue, f.rigidNudgePhase);

    // 3. Camera framing (zero allocations)
    this.tmpCamPos.copy(f.cameraPos);
    this.tmpCamTgt.copy(f.cameraTarget);

    if (f.treatCameraBlend > 0.001) {
      this.tmpTreatTgt
        .copy(this.shaft.tipWorldPosition)
        .multiplyScalar(0.42)
        .addScaledVector(this.shaft.targetWorldPosition, 0.38)
        .addScaledVector(this.shaft.jointWorldPosition, 0.20);
      this.tmpTreatTgt.y += 0.08;
      this.tmpTreatPos.copy(this.tmpTreatTgt);
      this.tmpTreatPos.x += 0.14;
      this.tmpTreatPos.y += 0.12;
      this.tmpTreatPos.z += 3.95;

      this.tmpCamPos.lerp(this.tmpTreatPos, f.treatCameraBlend);
      this.tmpCamTgt.lerp(this.tmpTreatTgt, f.treatCameraBlend);
    }

    this.camera.position.copy(this.tmpCamPos);
    this.camera.lookAt(this.tmpCamTgt);
    this.camera.updateMatrixWorld();

    // 4. Project active on-device callouts into pre-allocated pool (ZERO GC)
    const cw = f.calloutWeights;
    const c = this.overlayCallouts;

    if (cw.flexBody > 0.02) {
      this.tmpVec.copy(this.shaft.midWorldPosition);
      this.tmpVec.x -= 0.54;
      this.tmpVec.y -= 0.06;
      this.projectWorldIntoCallout(this.tmpVec, c[0], cw.flexBody);
    } else {
      c[0].opacity = 0;
    }

    if (cw.knob > 0.02) {
      this.tmpVec.copy(this.handle.knobAnchorLocal).applyMatrix4(this.deviceRoot.matrixWorld);
      this.tmpVec.x -= 0.24;
      this.tmpVec.y += 0.22;
      this.projectWorldIntoCallout(this.tmpVec, c[1], cw.knob);
    } else {
      c[1].opacity = 0;
    }

    if (cw.bendTip > 0.02) {
      this.tmpVec.copy(this.shaft.tipWorldPosition);
      this.tmpVec.x += 0.62;
      this.tmpVec.y += 0.08;
      this.projectWorldIntoCallout(this.tmpVec, c[2], cw.bendTip);
    } else {
      c[2].opacity = 0;
    }

    if (cw.trigger > 0.02) {
      this.tmpVec.copy(this.handle.triggerAnchorLocal).applyMatrix4(this.deviceRoot.matrixWorld);
      this.tmpVec.x += 0.42;
      this.tmpVec.y += 0.18;
      this.projectWorldIntoCallout(this.tmpVec, c[3], cw.trigger);
    } else {
      c[3].opacity = 0;
    }

    if (cw.frozen > 0.02) {
      this.tmpVec.copy(this.shaft.midWorldPosition);
      this.tmpVec.x -= 0.56;
      this.tmpVec.y -= 0.10;
      this.projectWorldIntoCallout(this.tmpVec, c[4], cw.frozen);
    } else {
      c[4].opacity = 0;
    }

    if (cw.treat > 0.02) {
      this.tmpVec.copy(this.shaft.targetWorldPosition);
      this.tmpVec.x += 0.05;
      this.tmpVec.y -= 0.30;
      this.projectWorldIntoCallout(this.tmpVec, c[5], cw.treat);
    } else {
      c[5].opacity = 0;
    }

    this.overlayPayload.time = f.hud.time;
    this.overlayPayload.captionOpacity = f.hud.captionOpacity;
    this.overlayPayload.badgeProgress = f.hud.badgeProgress;

    this.currentHud = {
      ...f.hud,
      callouts: this.overlayCallouts,
    };
  }

  private stepSandbox(dt: number) {
    this.elapsedReal += dt;

    let rigidBounceHint = false;
    if (this.sandboxRigidBounce > 0) {
      this.sandboxRigidBounce = Math.max(0, this.sandboxRigidBounce - dt);
      rigidBounceHint = true;
      const vib = Math.sin(this.elapsedReal * 58) * 0.018 * (this.sandboxRigidBounce / 0.65);
      this.deviceRoot.position.set(-0.32 + vib, 0.44, 0.0);
    } else {
      this.deviceRoot.position.set(-0.32, 0.44, 0.0);
    }

    const targetTrig = this.state.sandboxRigid ? 1 : 0;
    this.sandboxTrigger = THREE.MathUtils.lerp(this.sandboxTrigger, targetTrig, 1 - Math.exp(-dt * 15));
    this.handle.setTriggerPull(this.sandboxTrigger);

    let pulse = 0;
    if (this.sandboxLockTimer >= 0) {
      this.sandboxLockTimer += dt;
      const dur = 0.68;
      const w = Math.min(1, this.sandboxLockTimer / dur);
      this.sandboxLockWave = THREE.MathUtils.lerp(-0.14, 1.24, w);
      this.sandboxRigidBase = this.sandboxIsUnlocking ? (w > 0.5 ? 0 : 1) : (w > 0.5 ? 1 : 0);
      pulse = Math.sin(w * Math.PI);
      if (w >= 1) {
        this.sandboxLockTimer = -1;
        this.sandboxLockWave = this.state.sandboxRigid ? 1.4 : -0.35;
        this.sandboxRigidBase = this.state.sandboxRigid ? 1 : 0;
      }
    }

    if (!this.state.sandboxRigid) {
      const targetTip = this.state.sandboxTipSteer * 1.16;
      this.sandboxTipAngle = THREE.MathUtils.lerp(this.sandboxTipAngle, targetTip, 1 - Math.exp(-dt * 12));
    }
    this.handle.setDialAngle((this.sandboxTipAngle / 1.16) * 1.05);
    this.handle.setKnobCue(this.dragMode === 'knob' ? 0.9 : 0, this.elapsedReal);
    this.handle.setTriggerCue(0, this.elapsedReal);

    const softSway = this.state.sandboxRigid ? 0 : Math.sin(this.elapsedReal * 2.2) * 0.026;
    const rate = this.state.sandboxRigid ? 18 : 11;
    const blend = 1 - Math.exp(-dt * rate);
    for (let i = 0; i < this.sandboxBodyPoints.length; i++) {
      this.tmpVec2.copy(this.sandboxBodyTargets[i]);
      if (i >= 2 && !this.state.sandboxRigid) {
        this.tmpVec2.x += softSway * (i / 4);
      }
      this.sandboxBodyPoints[i].lerp(this.tmpVec2, blend);
    }

    const treatOn = this.state.sandboxTool === 'grasper';
    this.sandboxToolExtend = THREE.MathUtils.lerp(
      this.sandboxToolExtend,
      treatOn ? 1 : 0,
      1 - Math.exp(-dt * 10)
    );
    this.sandboxTargetVis = THREE.MathUtils.lerp(
      this.sandboxTargetVis,
      treatOn ? 1 : 0,
      1 - Math.exp(-dt * 9)
    );

    const biteCycle = 0.5 + 0.5 * Math.sin(this.elapsedReal * 3.0);
    const jawOpen = treatOn ? THREE.MathUtils.lerp(0.18, 0.95, biteCycle) : 0;
    const targetPinch = treatOn ? Math.max(0, 1 - biteCycle * 1.7) : 0;

    this.handle.setStatusColor(this.sandboxTrigger, pulse);
    this.shaft.setShaderState({
      lockWave: this.sandboxLockWave,
      rigidState: this.sandboxRigidBase,
      isUnlocking: this.sandboxIsUnlocking,
      tipHighlight: this.dragMode === 'knob' ? 0.85 : 0,
      time: this.elapsedReal,
    });
    this.shaft.updateShaftGeometry(this.sandboxBodyPoints, this.sandboxTipAngle);
    this.shaft.setActiveTool(
      this.sandboxToolExtend > 0.02 ? 'grasper' : 'none',
      this.sandboxToolExtend,
      jawOpen,
      this.sandboxTargetVis,
      targetPinch
    );
    this.shaft.setFlexCue(!this.state.sandboxRigid && this.dragMode !== 'shaft' ? 0.65 : 0, this.elapsedReal);
    this.shaft.setTipArcCue(this.dragMode === 'knob' ? 0.85 : 0, this.elapsedReal);
    this.shaft.setRigidProofCue(
      this.state.sandboxRigid && !treatOn ? (rigidBounceHint ? 1.0 : 0.45) : 0,
      rigidBounceHint ? 0.5 : 0
    );

    if (this.sandboxPresetTargetPos && this.sandboxPresetTargetLook) {
      const k = 1 - Math.exp(-dt * 8);
      this.camera.position.lerp(this.sandboxPresetTargetPos, k);
      this.controls.target.lerp(this.sandboxPresetTargetLook, k);
      if (this.camera.position.distanceTo(this.sandboxPresetTargetPos) < 0.015) {
        this.sandboxPresetTargetPos = null;
        this.sandboxPresetTargetLook = null;
      }
    }
    this.controls.update();

    for (let i = 0; i < this.overlayCallouts.length; i++) {
      this.overlayCallouts[i].opacity = 0;
    }
    this.overlayPayload.time = this.elapsedReal;
    this.overlayPayload.captionOpacity = 1;
    this.overlayPayload.badgeProgress = this.sandboxTrigger;

    this.currentHud = {
      time: this.elapsedReal,
      beat: STORY_BEATS[this.state.sandboxRigid ? (treatOn ? 3 : 2) : 0],
      badgeState: this.state.sandboxRigid ? 'rigid' : 'soft',
      badgeProgress: this.sandboxTrigger,
      captionOpacity: 1,
      toolLabel: treatOn ? 'Micro-Grasper Treatment' : null,
      mode: 'sandbox',
      callouts: this.overlayCallouts,
      rigidBounceHint,
    };
  }

  private emitHudIfChanged(force = false) {
    if (!this.callbacks.onHudUpdate) return;
    const h = this.currentHud;
    const changed =
      force ||
      h.beat.id !== this.lastEmittedBeatId ||
      h.badgeState !== this.lastEmittedBadgeState ||
      h.toolLabel !== this.lastEmittedToolLabel ||
      h.mode !== this.lastEmittedMode ||
      h.rigidBounceHint !== this.lastEmittedBounce;

    if (changed) {
      this.lastEmittedBeatId = h.beat.id;
      this.lastEmittedBadgeState = h.badgeState;
      this.lastEmittedToolLabel = h.toolLabel;
      this.lastEmittedMode = h.mode;
      this.lastEmittedBounce = h.rigidBounceHint;
      this.callbacks.onHudUpdate({ ...h });
    }
  }

  private emitFrameOverlay() {
    this.callbacks.onFrameOverlay?.(this.overlayPayload);
  }

  private pauseLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private ensureLoopRunning() {
    if (this.isDisposed || this.rafId !== null || !this.isInViewport || !this.isTabVisible) {
      return;
    }
    this.lastNow = performance.now();
    const tick = (now: number) => {
      if (this.isDisposed || !this.isInViewport || !this.isTabVisible) {
        this.rafId = null;
        return;
      }
      this.rafId = requestAnimationFrame(tick);
      if (this.isExporting) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastNow) / 1000));
      this.lastNow = now;

      if (this.state.mode === 'cinema') {
        if (this.transitionDuration > 0) {
          this.transitionElapsed += dt;
          const u = Math.min(1, this.transitionElapsed / this.transitionDuration);
          const eased = 1 - Math.pow(1 - u, 3);
          this.currentTime = THREE.MathUtils.lerp(
            this.transitionFromTime,
            this.transitionToTime,
            eased
          );
          if (u >= 1) {
            this.currentTime = this.transitionToTime;
            this.transitionDuration = 0;
          }
          this.applyCinemaAt(this.currentTime);
        } else if (this.state.isPlaying) {
          this.currentTime = (this.currentTime + dt) % TOTAL_DURATION;
          this.applyCinemaAt(this.currentTime);
        } else {
          // Static paused cinema frame: no need to keep spinning GPU
          this.pauseLoop();
          return;
        }
      } else {
        this.stepSandbox(dt);
      }

      this.renderer.render(this.scene, this.camera);
      this.emitHudIfChanged(false);
      this.emitFrameOverlay();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  /**
   * Exports a crisp 12.8-second seamless 1080p video loop (1:1 hero or 16:9 pitch deck)
   * with studio gradient, Swiss typography, on-device callout pills, and Soft/Rigid state badge.
   */
  public async exportVideo(options: {
    aspect: '1:1' | '16:9';
    fps?: number;
    includeCaptions?: boolean;
    onProgress?: (pct: number) => void;
  }): Promise<{ blob: Blob; filename: string; mimeType: string }> {
    const fps = options.fps ?? 30;
    const includeCaptions = options.includeCaptions ?? true;
    const outW = options.aspect === '1:1' ? 1080 : 1920;
    const outH = 1080;

    const candidates = [
      { mime: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' },
      { mime: 'video/mp4', ext: 'mp4' },
      { mime: 'video/webm;codecs=vp9', ext: 'webm' },
      { mime: 'video/webm;codecs=vp8', ext: 'webm' },
      { mime: 'video/webm', ext: 'webm' },
    ];
    const picked =
      candidates.find((c) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mime)) ??
      candidates[candidates.length - 1];

    const prevW = this.container.clientWidth;
    const prevH = this.container.clientHeight;
    const prevPR = this.renderer.getPixelRatio();
    const prevMode = this.state.mode;
    const prevPlaying = this.state.isPlaying;
    const prevTime = this.currentTime;

    this.isExporting = true;
    this.renderer.setPixelRatio(1);
    this.camera.aspect = outW / outH;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(outW, outH, false);

    const compCanvas = document.createElement('canvas');
    compCanvas.width = outW;
    compCanvas.height = outH;
    const ctx = compCanvas.getContext('2d')!;

    const stream = compCanvas.captureStream(fps);
    const recorder = new MediaRecorder(stream, {
      mimeType: picked.mime,
      videoBitsPerSecond: options.aspect === '1:1' ? 14_000_000 : 20_000_000,
    });

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const donePromise = new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: picked.mime }));
    });

    recorder.start();

    const totalFrames = Math.round(TOTAL_DURATION * fps);
    const frameIntervalMs = 1000 / fps;

    try {
      for (let i = 0; i < totalFrames; i++) {
        const frameStart = performance.now();
        const t = (i / totalFrames) * TOTAL_DURATION;

        this.applyCinemaAt(t);
        this.drawExportBackdrop(ctx, outW, outH, this.overlayPayload.badgeProgress);

        // Synchronous render immediately before drawImage guarantees intact pixels with preserveDrawingBuffer: false
        this.renderer.render(this.scene, this.camera);
        ctx.drawImage(this.renderer.domElement, 0, 0, outW, outH);

        if (includeCaptions) {
          this.drawExportHud(ctx, outW, outH, this.currentHud);
        }

        options.onProgress?.(Math.round(((i + 1) / totalFrames) * 100));

        const elapsed = performance.now() - frameStart;
        const waitMs = Math.max(4, frameIntervalMs - elapsed);
        await new Promise((r) => setTimeout(r, waitMs));
      }
    } finally {
      recorder.stop();
    }

    const blob = await donePromise;

    this.renderer.setPixelRatio(prevPR);
    this.isExporting = false;
    this.resize(prevW, prevH);
    this.state.mode = prevMode;
    this.state.isPlaying = prevPlaying;
    this.currentTime = prevTime;
    this.applyCinemaAt(this.currentTime);
    this.renderer.render(this.scene, this.camera);
    this.lastNow = performance.now();
    this.ensureLoopRunning();

    const suffix = options.aspect === '1:1' ? 'hero-1x1' : 'pitch-16x9';
    return {
      blob,
      filename: `dexterous-scope-4step-${suffix}.${picked.ext}`,
      mimeType: picked.mime,
    };
  }

  private drawExportBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, rigidMix: number) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.55, '#f4f6fa');
    grad.addColorStop(1, rigidMix > 0.5 ? '#e4edf9' : '#f7ece9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.52;
    const cy = h * 0.48;
    const rad = Math.max(w, h) * 0.52;
    const aura = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    const r = Math.round(THREE.MathUtils.lerp(224, 30, rigidMix));
    const g = Math.round(THREE.MathUtils.lerp(78, 84, rigidMix));
    const b = Math.round(THREE.MathUtils.lerp(62, 200, rigidMix));
    aura.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.13)`);
    aura.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);
  }

  private drawExportHud(ctx: CanvasRenderingContext2D, w: number, h: number, hud: HudSnapshot) {
    const scale = h / 1080;
    const pad = 54 * scale;

    ctx.save();

    ctx.globalAlpha = hud.captionOpacity;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';

    ctx.font = `600 ${Math.round(32 * scale)}px "Satoshi", "Inter", system-ui, sans-serif`;
    ctx.fillStyle = '#0a1324';
    ctx.fillText(hud.beat.headline, w - pad, pad);

    ctx.font = `400 ${Math.round(20 * scale)}px "Inter", system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(10, 19, 36, 0.62)';
    ctx.fillText(hud.beat.subline, w - pad, pad + 42 * scale);

    for (const c of hud.callouts) {
      if (c.opacity < 0.05) continue;
      ctx.save();
      ctx.globalAlpha = c.opacity;
      ctx.font = `600 ${Math.round(18 * scale)}px "Inter", system-ui, sans-serif`;
      const tw = ctx.measureText(c.label).width + 44 * scale;
      const th = 38 * scale;
      const cx = c.x * w - tw / 2;
      const cy = c.y * h - th / 2;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
      this.roundRect(ctx, cx, cy, tw, th, 999);
      ctx.fill();
      ctx.strokeStyle = 'rgba(10, 19, 36, 0.12)';
      ctx.lineWidth = 1.5 * scale;
      ctx.stroke();

      const dotCol =
        c.tone === 'rigid' ? '#1e54c8' : c.tone === 'treat' ? '#129870' : '#e04e3e';
      ctx.beginPath();
      ctx.arc(cx + 18 * scale, cy + th / 2, 5 * scale, 0, Math.PI * 2);
      ctx.fillStyle = dotCol;
      ctx.fill();

      ctx.fillStyle = '#0a1324';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.label, cx + 30 * scale, cy + th / 2 + 1 * scale);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    const isRigid = hud.badgeState === 'rigid';
    const label = isRigid ? 'Rigid' : 'Flexible';
    const pillW = 166 * scale;
    const pillH = 50 * scale;
    const px = w - pad - pillW;
    const py = h - pad - pillH;

    ctx.fillStyle = isRigid ? 'rgba(226, 236, 252, 0.94)' : 'rgba(253, 236, 233, 0.94)';
    this.roundRect(ctx, px, py, pillW, pillH, 999);
    ctx.fill();
    ctx.strokeStyle = isRigid ? 'rgba(30, 84, 200, 0.25)' : 'rgba(224, 78, 62, 0.26)';
    ctx.lineWidth = 1.5 * scale;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px + 26 * scale, py + pillH / 2, 6 * scale, 0, Math.PI * 2);
    ctx.fillStyle = isRigid ? '#1e54c8' : '#e04e3e';
    ctx.fill();

    ctx.font = `600 ${Math.round(21 * scale)}px "Inter", system-ui, sans-serif`;
    ctx.fillStyle = isRigid ? '#163c91' : '#b73628';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + 44 * scale, py + pillH / 2 + 1 * scale);

    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  public dispose() {
    this.isDisposed = true;
    this.pauseLoop();
    this.observer?.disconnect();
    this.observer = null;
    if (this.onVisibilityChange && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
      this.onVisibilityChange = null;
    }
    this.pointerCleanup?.();
    this.pointerCleanup = null;
    this.controls.dispose();
    this.handle.dispose();
    this.shaft.dispose();
    this.envTex.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
