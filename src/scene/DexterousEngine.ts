import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createStudioBackdrop, createStudioEnvironment } from './studioEnv';
import { createEndoscopeHandle, EndoscopeHandleAPI } from './handleModel';
import { createShaftSystem, ShaftSystemAPI } from './shaftSystem';
import { evaluateCinemaFrame } from './director';
import {
  CalloutTag,
  CameraPreset,
  HudSnapshot,
  InteractiveState,
  STORY_BEATS,
  TOTAL_DURATION,
} from './types';

export interface DexterousEngineCallbacks {
  onHudUpdate?: (hud: HudSnapshot) => void;
  onInteractiveSync?: (partial: Partial<InteractiveState>) => void;
}

/**
 * Self-contained 3D WebGL Engine for the simplified 4-step Variable Stiffness Endoscope.
 * - 16s deterministic 4-step Cinema Loop (Flexible Shape -> Knob Bends Tip -> Trigger Freezes Rigid -> Steady Treatment)
 * - Hands-on 3D Sandbox (drag soft shaft to reshape, drag 3D knob to bend tip, click 3D trigger to freeze rigid,
 *   feel rigid resistance bounce if trying to bend while locked, and actuate micro-grasper treatment on target)
 * - 3D-projected minimal on-device callout anchors & 1080p seamless video export
 */
export class DexterousEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private controls: OrbitControls;

  private envTex: THREE.Texture;
  private backdrop: ReturnType<typeof createStudioBackdrop>;
  private deviceRoot: THREE.Group;
  private handle: EndoscopeHandleAPI;
  private shaft: ShaftSystemAPI;

  private callbacks: DexterousEngineCallbacks;
  private rafId: number | null = null;
  private lastNow = 0;
  private elapsedReal = 0;
  private isExporting = false;
  private isDisposed = false;

  private currentTime = 0;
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
  private sandboxRigidBounce = 0; // >0 briefly when user tries dragging a locked rigid shaft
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

  // HUD throttling & current snapshot
  private lastHudEmit = 0;
  private currentHud: HudSnapshot;

  // Scratch vectors
  private tmpCamPos = new THREE.Vector3();
  private tmpCamTgt = new THREE.Vector3();
  private tmpTreatPos = new THREE.Vector3();
  private tmpTreatTgt = new THREE.Vector3();
  private tmpVec = new THREE.Vector3();
  private tmpProj = new THREE.Vector3();
  private tmpIntersect = new THREE.Vector3();

  constructor(container: HTMLElement, callbacks: DexterousEngineCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // Camera & Bright Minimal Studio Environment
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 80);
    this.camera.position.set(0.08, -0.02, 8.55);

    this.envTex = createStudioEnvironment(this.renderer);
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.72;

    this.backdrop = createStudioBackdrop();
    this.scene.add(this.backdrop.mesh);

    // Clean balanced studio lights
    const hemiLight = new THREE.HemisphereLight('#fffcf7', '#bfd6f0', 0.68);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff8ef', 1.25);
    keyLight.position.set(-4.5, 7.0, 7.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#bddfff', 0.85);
    rimLight.position.set(6.5, 3.0, -4.5);
    this.scene.add(rimLight);

    const frontFill = new THREE.DirectionalLight('#f6f9ff', 0.36);
    frontFill.position.set(1.5, -2.0, 7.5);
    this.scene.add(frontFill);

    // Diagonal Device Root (Handle Upper-Left -> Shaft & Tip Lower-Right)
    this.deviceRoot = new THREE.Group();
    this.deviceRoot.position.set(-0.32, 0.34, 0.0);
    this.deviceRoot.rotation.set(0.04, 0.08, 0.52);
    this.scene.add(this.deviceRoot);

    this.handle = createEndoscopeHandle();
    this.deviceRoot.add(this.handle.group);

    this.shaft = createShaftSystem();
    this.deviceRoot.add(this.shaft.group);

    // Subtle selective bloom (high threshold so ONLY freeze-wave & LED ring gently glow)
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.20,
      0.34,
      1.52
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // OrbitControls (Sandbox only)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 13.5;
    this.controls.enabled = false;
    this.controls.target.set(0.04, -0.06, 0.0);

    this.sandboxBodyPoints = this.createDefaultSoftPoints();
    this.sandboxBodyTargets = this.createDefaultSoftPoints();

    const initialFrame = evaluateCinemaFrame(0);
    this.currentHud = initialFrame.hud;

    this.bindPointerEvents();
    this.applyCinemaAt(0);
    this.startLoop();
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

      // 1. Clicking the 3D Trigger directly toggles Freeze Rigid / Soft!
      const trigHits = this.raycaster.intersectObject(this.handle.triggerHitMesh, false);
      if (trigHits.length > 0) {
        const nextRigid = !this.state.sandboxRigid;
        this.setInteractiveState({ sandboxRigid: nextRigid });
        this.callbacks.onInteractiveSync?.({ sandboxRigid: nextRigid });
        return;
      }

      // 2. Dragging the 3D Front Knob directly steers the bendable tip (when soft)!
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

      // 3. Dragging the 3D Shaft reshapes it when soft, or gives tactile rigid resistance bounce when frozen!
      const shaftHit = this.shaft.getShaftHitPoint(this.raycaster);
      if (shaftHit && shaftHit.t > 0.12) {
        if (this.state.sandboxRigid) {
          this.sandboxRigidBounce = 0.65;
          return;
        }
        this.dragMode = 'shaft';
        this.dragShaftT = shaftHit.t;
        this.controls.enabled = false;
        const camDir = new THREE.Vector3();
        this.camera.getWorldDirection(camDir);
        this.dragPlane.setFromNormalAndCoplanarPoint(camDir.negate(), shaftHit.point);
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
          const localDrag = this.deviceRoot.worldToLocal(this.tmpIntersect.clone());
          const maxReach = 1.95;
          const dist = localDrag.length();
          if (dist > maxReach) localDrag.multiplyScalar(maxReach / dist);
          localDrag.y = Math.min(-0.32, localDrag.y);

          // Gaussian influence across body control points B2..B4
          const bodyT = Math.min(1, this.dragShaftT / 0.72);
          const centerIdx = 1 + bodyT * 3;
          for (let i = 2; i <= 4; i++) {
            const w = Math.exp(-Math.pow((i - centerIdx) / 1.25, 2));
            this.sandboxBodyTargets[i].lerp(
              new THREE.Vector3(
                localDrag.x * (0.55 + 0.45 * (i / 4)),
                THREE.MathUtils.lerp(this.sandboxBodyTargets[i].y, localDrag.y, 0.45),
                THREE.MathUtils.clamp(localDrag.z * 0.35, -0.35, 0.35)
              ),
              w * 0.72
            );
          }
          this.constrainBodyLengths(this.sandboxBodyTargets);
        }
        return;
      }

      // Hover cursor affordances in Sandbox mode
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
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.resolution.set(w, h);
  }

  public setInteractiveState(partial: Partial<InteractiveState>) {
    const prevMode = this.state.mode;
    const prevRigid = this.state.sandboxRigid;
    const prevPreset = this.state.cameraPreset;

    this.state = { ...this.state, ...partial };

    if (prevMode !== this.state.mode) {
      this.controls.enabled = this.state.mode === 'sandbox';
      if (this.state.mode === 'sandbox') {
        const snap = evaluateCinemaFrame(this.currentTime);
        this.sandboxBodyPoints = snap.bodyControlPoints.map((p) => p.clone());
        this.sandboxBodyTargets = snap.bodyControlPoints.map((p) => p.clone());
        this.sandboxTipAngle = snap.tipBendAngle;
        this.state.sandboxTipSteer = THREE.MathUtils.clamp(snap.tipBendAngle / 1.16, -1, 1);
        this.sandboxRigidBase = this.state.sandboxRigid ? 1 : 0;
        this.sandboxTrigger = this.state.sandboxRigid ? 1 : 0;
        this.sandboxLockWave = this.state.sandboxRigid ? 1.4 : -0.35;
        this.sandboxLockTimer = -1;
        this.deviceRoot.position.set(-0.32, 0.34, 0.0);
        this.deviceRoot.rotation.set(0.04, 0.08, 0.52);
        this.controls.target.set(0.04, -0.06, 0.0);
        this.applyCameraPreset(this.state.cameraPreset === 'auto' ? 'full' : this.state.cameraPreset);
      }
    }

    if (this.state.mode === 'sandbox' && prevRigid !== this.state.sandboxRigid) {
      this.sandboxLockTimer = 0;
      this.sandboxIsUnlocking = !this.state.sandboxRigid;
      this.sandboxRigidBounce = 0;
    }

    if (this.state.mode === 'sandbox' && partial.cameraPreset && partial.cameraPreset !== prevPreset) {
      this.applyCameraPreset(partial.cameraPreset);
    }
  }

  public applyCameraPreset(preset: CameraPreset) {
    this.state.cameraPreset = preset;
    if (preset === 'full' || preset === 'auto') {
      this.sandboxPresetTargetPos = new THREE.Vector3(0.08, -0.02, 8.55);
      this.sandboxPresetTargetLook = new THREE.Vector3(0.04, -0.06, 0.0);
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
    this.currentTime = ((timeSec % TOTAL_DURATION) + TOTAL_DURATION) % TOTAL_DURATION;
    if (this.state.mode === 'cinema') {
      this.applyCinemaAt(this.currentTime);
      this.composer.render();
      this.emitHud(true);
    }
  }

  public resetSandboxShape() {
    this.sandboxBodyTargets = this.createDefaultSoftPoints();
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

  private projectWorldToScreen(worldPos: THREE.Vector3): { x: number; y: number } {
    this.tmpProj.copy(worldPos).project(this.camera);
    const x = THREE.MathUtils.clamp(this.tmpProj.x * 0.5 + 0.5, 0.14, 0.86);
    const y = THREE.MathUtils.clamp(-this.tmpProj.y * 0.5 + 0.5, 0.16, 0.80);
    return { x, y };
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

    // 2. Update two-zone shaft, shader wave, tip cues & single treatment tool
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

    // 3. Serene continuous studio backdrop
    this.backdrop.uniforms.uRigidMix.value = f.backdropRigidMix;
    this.backdrop.uniforms.uTime.value = timeSec;

    // 4. Camera framing (full uncropped view in Steps 1-3, gentle connected push-in for Step 4)
    this.tmpCamPos.copy(f.cameraPos);
    this.tmpCamTgt.copy(f.cameraTarget);

    if (f.treatCameraBlend > 0.001) {
      // Keeps locked curved shaft visible entering from upper-left while showing grasper + target clearly!
      this.tmpTreatTgt
        .copy(this.shaft.tipWorldPosition)
        .multiplyScalar(0.42)
        .addScaledVector(this.shaft.targetWorldPosition, 0.38)
        .addScaledVector(this.shaft.jointWorldPosition, 0.20)
        .add(new THREE.Vector3(0.0, 0.08, 0.0));
      this.tmpTreatPos.copy(this.tmpTreatTgt).add(new THREE.Vector3(0.14, 0.12, 3.95));

      this.tmpCamPos.lerp(this.tmpTreatPos, f.treatCameraBlend);
      this.tmpCamTgt.lerp(this.tmpTreatTgt, f.treatCameraBlend);
    }

    this.camera.position.copy(this.tmpCamPos);
    this.camera.lookAt(this.tmpCamTgt);
    this.camera.updateMatrixWorld();

    // 5. Project active minimal on-device callouts cleanly to 2D canvas space
    const callouts: CalloutTag[] = [];
    const cw = f.calloutWeights;

    if (cw.flexBody > 0.04) {
      const p = this.projectWorldToScreen(
        this.tmpVec.copy(this.shaft.midWorldPosition).add(new THREE.Vector3(-0.54, -0.06, 0))
      );
      callouts.push({ id: 'flexBody', label: 'Flexible body', x: p.x, y: p.y, tone: 'soft', opacity: cw.flexBody });
    }
    if (cw.knob > 0.04) {
      const knobWorld = this.handle.knobAnchorLocal.clone().applyMatrix4(this.deviceRoot.matrixWorld);
      const p = this.projectWorldToScreen(knobWorld.add(new THREE.Vector3(-0.24, 0.22, 0)));
      callouts.push({ id: 'knob', label: 'Knob', x: p.x, y: p.y, tone: 'knob', opacity: cw.knob });
    }
    if (cw.bendTip > 0.04) {
      const p = this.projectWorldToScreen(
        this.tmpVec.copy(this.shaft.tipWorldPosition).add(new THREE.Vector3(0.62, 0.08, 0))
      );
      callouts.push({ id: 'bendTip', label: 'Bendable tip', x: p.x, y: p.y, tone: 'soft', opacity: cw.bendTip });
    }
    if (cw.trigger > 0.04) {
      const trigWorld = this.handle.triggerAnchorLocal.clone().applyMatrix4(this.deviceRoot.matrixWorld);
      const p = this.projectWorldToScreen(trigWorld.add(new THREE.Vector3(0.42, 0.18, 0)));
      callouts.push({ id: 'trigger', label: 'Trigger', x: p.x, y: p.y, tone: 'rigid', opacity: cw.trigger });
    }
    if (cw.frozen > 0.04) {
      const p = this.projectWorldToScreen(
        this.tmpVec.copy(this.shaft.midWorldPosition).add(new THREE.Vector3(-0.56, -0.10, 0))
      );
      callouts.push({ id: 'frozen', label: 'Locked rigid', x: p.x, y: p.y, tone: 'rigid', opacity: cw.frozen });
    }
    if (cw.treat > 0.04) {
      const p = this.projectWorldToScreen(
        this.tmpVec.copy(this.shaft.targetWorldPosition).add(new THREE.Vector3(0.05, -0.30, 0))
      );
      callouts.push({ id: 'treat', label: 'Treatment', x: p.x, y: p.y, tone: 'treat', opacity: cw.treat });
    }

    this.currentHud = {
      ...f.hud,
      callouts,
    };
  }

  private stepSandbox(dt: number) {
    this.elapsedReal += dt;

    // Tactile rigid-resistance micro-shake if user tries bending while frozen rigid!
    let rigidBounceHint = false;
    if (this.sandboxRigidBounce > 0) {
      this.sandboxRigidBounce = Math.max(0, this.sandboxRigidBounce - dt);
      rigidBounceHint = true;
      const vib = Math.sin(this.elapsedReal * 55) * 0.018 * (this.sandboxRigidBounce / 0.65);
      this.deviceRoot.position.set(-0.32 + vib, 0.44, 0.0);
    } else {
      this.deviceRoot.position.set(-0.32, 0.44, 0.0);
    }

    // Smooth trigger squeeze
    const targetTrig = this.state.sandboxRigid ? 1 : 0;
    this.sandboxTrigger = THREE.MathUtils.lerp(this.sandboxTrigger, targetTrig, 1 - Math.exp(-dt * 12));
    this.handle.setTriggerPull(this.sandboxTrigger);

    // Traveling stiffness wave on toggle
    let pulse = 0;
    if (this.sandboxLockTimer >= 0) {
      this.sandboxLockTimer += dt;
      const dur = 0.85;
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

    // Steering knob & tip bend (frozen solid when rigid!)
    if (!this.state.sandboxRigid) {
      const targetTip = this.state.sandboxTipSteer * 1.16;
      this.sandboxTipAngle = THREE.MathUtils.lerp(this.sandboxTipAngle, targetTip, 1 - Math.exp(-dt * 10));
    }
    this.handle.setDialAngle((this.sandboxTipAngle / 1.16) * 1.05);
    this.handle.setKnobCue(this.dragMode === 'knob' ? 0.9 : 0, this.elapsedReal);
    this.handle.setTriggerCue(0, this.elapsedReal);

    // Smooth body spline interpolation (gentle sway only when soft; frozen dead still when rigid!)
    const softSway = this.state.sandboxRigid ? 0 : Math.sin(this.elapsedReal * 2.1) * 0.028;
    for (let i = 0; i < this.sandboxBodyPoints.length; i++) {
      const target = this.sandboxBodyTargets[i].clone();
      if (i >= 2 && !this.state.sandboxRigid) {
        target.x += softSway * (i / 4);
      }
      const rate = this.state.sandboxRigid ? 16 : 9;
      this.sandboxBodyPoints[i].lerp(target, 1 - Math.exp(-dt * rate));
    }

    // Treatment tool & translucent target node
    const treatOn = this.state.sandboxTool === 'grasper';
    this.sandboxToolExtend = THREE.MathUtils.lerp(
      this.sandboxToolExtend,
      treatOn ? 1 : 0,
      1 - Math.exp(-dt * 8)
    );
    this.sandboxTargetVis = THREE.MathUtils.lerp(
      this.sandboxTargetVis,
      treatOn ? 1 : 0,
      1 - Math.exp(-dt * 7)
    );

    const biteCycle = 0.5 + 0.5 * Math.sin(this.elapsedReal * 2.8);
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
    // Subtle pulsing drag cue on soft mid-shaft inviting direct bending!
    this.shaft.setFlexCue(!this.state.sandboxRigid && this.dragMode !== 'shaft' ? 0.65 : 0, this.elapsedReal);
    this.shaft.setTipArcCue(this.dragMode === 'knob' ? 0.85 : 0, this.elapsedReal);
    this.shaft.setRigidProofCue(
      this.state.sandboxRigid && !treatOn ? (rigidBounceHint ? 1.0 : 0.45) : 0,
      rigidBounceHint ? 0.5 : 0
    );

    this.backdrop.uniforms.uRigidMix.value = this.sandboxTrigger;
    this.backdrop.uniforms.uTime.value = this.elapsedReal;

    if (this.sandboxPresetTargetPos && this.sandboxPresetTargetLook) {
      const k = 1 - Math.exp(-dt * 7);
      this.camera.position.lerp(this.sandboxPresetTargetPos, k);
      this.controls.target.lerp(this.sandboxPresetTargetLook, k);
      if (this.camera.position.distanceTo(this.sandboxPresetTargetPos) < 0.015) {
        this.sandboxPresetTargetPos = null;
        this.sandboxPresetTargetLook = null;
      }
    }
    this.controls.update();

    this.currentHud = {
      time: this.elapsedReal,
      beat: STORY_BEATS[this.state.sandboxRigid ? (treatOn ? 3 : 2) : 0],
      badgeState: this.state.sandboxRigid ? 'rigid' : 'soft',
      badgeProgress: this.sandboxTrigger,
      captionOpacity: 1,
      toolLabel: treatOn ? 'Micro-Grasper Treatment' : null,
      mode: 'sandbox',
      callouts: [],
      rigidBounceHint,
    };
  }

  private emitHud(force = false) {
    if (!this.callbacks.onHudUpdate) return;
    const now = performance.now();
    if (force || now - this.lastHudEmit > 36) {
      this.lastHudEmit = now;
      this.callbacks.onHudUpdate(this.currentHud);
    }
  }

  private startLoop() {
    this.lastNow = performance.now();
    const tick = (now: number) => {
      if (this.isDisposed) return;
      this.rafId = requestAnimationFrame(tick);
      if (this.isExporting) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastNow) / 1000));
      this.lastNow = now;

      if (this.state.mode === 'cinema') {
        if (this.state.isPlaying) {
          this.currentTime = (this.currentTime + dt) % TOTAL_DURATION;
        }
        this.applyCinemaAt(this.currentTime);
      } else {
        this.stepSandbox(dt);
      }

      this.composer.render();
      this.emitHud();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  /**
   * Exports a crisp 16-second seamless 1080p video loop (1:1 hero or 16:9 pitch deck)
   * with Swiss typography, on-device callout pills, and Soft/Rigid state badge composited!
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
    this.resize(outW, outH);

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
        this.composer.render();

        ctx.clearRect(0, 0, outW, outH);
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
    this.resize(prevW, prevH);
    this.state.mode = prevMode;
    this.state.isPlaying = prevPlaying;
    this.currentTime = prevTime;
    this.isExporting = false;
    this.lastNow = performance.now();

    const suffix = options.aspect === '1:1' ? 'hero-1x1' : 'pitch-16x9';
    return {
      blob,
      filename: `dexterous-scope-4step-${suffix}.${picked.ext}`,
      mimeType: picked.mime,
    };
  }

  private drawExportHud(ctx: CanvasRenderingContext2D, w: number, h: number, hud: HudSnapshot) {
    const scale = h / 1080;
    const pad = 54 * scale;

    ctx.save();

    // 1. Top-Right Minimal Step Headline
    ctx.globalAlpha = hud.captionOpacity;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';

    ctx.font = `600 ${Math.round(32 * scale)}px "Satoshi", "Plus Jakarta Sans", "Inter", system-ui, sans-serif`;
    ctx.fillStyle = '#141f35';
    ctx.fillText(hud.beat.headline, w - pad, pad);

    ctx.font = `400 ${Math.round(20 * scale)}px "Inter", system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(20, 31, 53, 0.62)';
    ctx.fillText(hud.beat.subline, w - pad, pad + 42 * scale);

    // 2. On-Device 3D-Projected Minimal Callout Pills
    for (const c of hud.callouts) {
      if (c.opacity < 0.05) continue;
      ctx.save();
      ctx.globalAlpha = c.opacity;
      ctx.font = `600 ${Math.round(18 * scale)}px "Inter", system-ui, sans-serif`;
      const tw = ctx.measureText(c.label).width + 44 * scale;
      const th = 38 * scale;
      const cx = c.x * w - tw / 2;
      const cy = c.y * h - th / 2;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      this.roundRect(ctx, cx, cy, tw, th, 999);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20, 31, 53, 0.14)';
      ctx.lineWidth = 1.5 * scale;
      ctx.stroke();

      const dotCol =
        c.tone === 'rigid' ? '#2850a7' : c.tone === 'treat' ? '#129870' : '#dc4c3e';
      ctx.beginPath();
      ctx.arc(cx + 18 * scale, cy + th / 2, 5 * scale, 0, Math.PI * 2);
      ctx.fillStyle = dotCol;
      ctx.fill();

      ctx.fillStyle = '#141f35';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.label, cx + 30 * scale, cy + th / 2 + 1 * scale);
      ctx.restore();
    }

    // 3. Bottom-Right State Badge (Flexible <-> Rigid)
    ctx.globalAlpha = 1;
    const isRigid = hud.badgeState === 'rigid';
    const label = isRigid ? 'Rigid' : 'Flexible';
    const pillW = 166 * scale;
    const pillH = 50 * scale;
    const px = w - pad - pillW;
    const py = h - pad - pillH;

    ctx.fillStyle = isRigid ? 'rgba(226, 235, 250, 0.94)' : 'rgba(253, 236, 233, 0.94)';
    this.roundRect(ctx, px, py, pillW, pillH, 999);
    ctx.fill();
    ctx.strokeStyle = isRigid ? 'rgba(40, 80, 167, 0.25)' : 'rgba(220, 76, 62, 0.26)';
    ctx.lineWidth = 1.5 * scale;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px + 26 * scale, py + pillH / 2, 6 * scale, 0, Math.PI * 2);
    ctx.fillStyle = isRigid ? '#2850a7' : '#dc4c3e';
    ctx.fill();

    ctx.font = `600 ${Math.round(21 * scale)}px "Inter", system-ui, sans-serif`;
    ctx.fillStyle = isRigid ? '#1f3d7c' : '#b7382c';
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
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.controls.dispose();
    this.handle.dispose();
    this.shaft.dispose();
    this.envTex.dispose();
    this.backdrop.mesh.geometry.dispose();
    (this.backdrop.mesh.material as THREE.Material).dispose();
    this.composer.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
