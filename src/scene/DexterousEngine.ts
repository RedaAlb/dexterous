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
  CameraPreset,
  HudSnapshot,
  InteractiveState,
  STORY_BEATS,
  TOTAL_DURATION,
} from './types';

export interface DexterousEngineCallbacks {
  onHudUpdate?: (hud: HudSnapshot, macroDarken: number) => void;
}

/**
 * Complete self-contained 3D WebGL Engine for the Dexterous Endoscopes Hero.
 * Supports:
 * - Seamless 26-second 7-beat Cinema Loop with deterministic `renderAtTime(t)`
 * - Interactive Sandbox Mode (drag the soft shaft directly in 3D, trigger stiffness lock,
 *   orbit freely, toggle X-Ray lumen, LEDs, Micro-Grasper & Surgical Laser!)
 * - Clean selective UnrealBloom post-processing & studio softbox HDRI lighting
 * - Built-in deterministic 60fps Video Exporter (compositing 3D + Swiss HUD captions)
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

  // Publicly synchronized state (playback currentTime lives inside engine, never overwritten by UI)
  private currentTime = 0;
  private state: InteractiveState = {
    mode: 'cinema',
    isPlaying: true,
    sandboxRigid: false,
    sandboxXray: false,
    sandboxLed: false,
    sandboxTool: 'none',
    sandboxTipSteer: 0,
    cameraPreset: 'auto',
  };

  // Sandbox physical spline state (7 control points in device-local space)
  private sandboxPoints: THREE.Vector3[];
  private sandboxTargetPoints: THREE.Vector3[];
  private sandboxTrigger = 0;
  private sandboxLockWave = -0.35;
  private sandboxLockTimer = -1; // >=0 while transition wave plays
  private sandboxIsUnlocking = false;
  private sandboxRigidBase = 0;
  private sandboxXrayVal = 0;
  private sandboxToolInsert = 0;
  private sandboxLedVal = 0;
  private sandboxToolExtend = 0;
  private sandboxMacroDarken = 0;
  private sandboxPresetTargetPos: THREE.Vector3 | null = null;
  private sandboxPresetTargetLook: THREE.Vector3 | null = null;

  // Direct 3D shaft drag interaction in Sandbox Mode
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private isDraggingShaft = false;
  private dragShaftT = 0.5;
  private dragPlane = new THREE.Plane();
  private dragOffset = new THREE.Vector3();

  // HUD throttling & current snapshot for video compositor
  private lastHudEmit = 0;
  private currentHud: HudSnapshot;
  private currentMacroDarken = 0;

  // Scratch vectors
  private tmpCamPos = new THREE.Vector3();
  private tmpCamTgt = new THREE.Vector3();
  private tmpMacroPos = new THREE.Vector3();
  private tmpMacroTgt = new THREE.Vector3();
  private tmpVec = new THREE.Vector3();
  private tmpIntersect = new THREE.Vector3();

  constructor(container: HTMLElement, callbacks: DexterousEngineCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    // 1. WebGLRenderer with ACESFilmic tone mapping & preserveDrawingBuffer for clean snapshots
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // 2. Scene, Camera & Photographic Studio Environment
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, width / height, 0.04, 80);
    this.camera.position.set(0.28, 0.02, 12.2);

    this.envTex = createStudioEnvironment(this.renderer);
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.68;

    // 3. Seamless Swiss Brand Gradient Backdrop
    this.backdrop = createStudioBackdrop();
    this.scene.add(this.backdrop.mesh);

    // 4. Balanced Key, Fill & Rim Studio Lighting (sculptural contrast, zero white blowout!)
    const hemiLight = new THREE.HemisphereLight('#fffaf2', '#b9d4f0', 0.58);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff6eb', 1.25);
    keyLight.position.set(-4.5, 7.5, 6.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#b5dbff', 0.95);
    rimLight.position.set(6.5, 3.0, -4.5);
    this.scene.add(rimLight);

    const frontFill = new THREE.DirectionalLight('#f4f8ff', 0.34);
    frontFill.position.set(1.5, -2.5, 7.0);
    this.scene.add(frontFill);

    // 5. Device Root containing Handle + Braided Shaft + Tip + Tools
    this.deviceRoot = new THREE.Group();
    this.deviceRoot.position.set(-0.78, 0.28, 0.0);
    this.deviceRoot.rotation.set(0.05, -0.22, -0.14);
    this.scene.add(this.deviceRoot);

    this.handle = createEndoscopeHandle();
    this.deviceRoot.add(this.handle.group);

    this.shaft = createShaftSystem();
    this.deviceRoot.add(this.shaft.group);

    // 6. Selective Optical Bloom Post-Processing (high threshold 1.48 so ONLY LEDs, laser & wave pulse bloom!)
    this.composer = new EffectComposer(this.renderer);
    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.24, // refined optical glow
      0.38, // tight crisp radius
      1.48  // threshold > 1.45 ensures metallic highlights NEVER blow out!
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // 7. OrbitControls (active only in Sandbox mode)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 0.45;
    this.controls.maxDistance = 16.5;
    this.controls.enabled = false;
    this.controls.target.set(0.18, -0.22, 0.0);

    // 8. Initialize Sandbox default gentle S-curve points
    this.sandboxPoints = this.createDefaultSoftPoints();
    this.sandboxTargetPoints = this.createDefaultSoftPoints();

    const initialFrame = evaluateCinemaFrame(0);
    this.currentHud = initialFrame.hud;

    // Bind pointer listeners for interactive shaft bending in Sandbox Mode
    this.bindPointerEvents();
    this.applyCinemaAt(0);
    this.startLoop();
  }

  private createDefaultSoftPoints(): THREE.Vector3[] {
    return [
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.0, -0.36, 0.0),
      new THREE.Vector3(0.18, -0.86, 0.06),
      new THREE.Vector3(0.45, -1.38, 0.14),
      new THREE.Vector3(0.42, -1.94, 0.08),
      new THREE.Vector3(0.18, -2.44, 0.04),
      new THREE.Vector3(0.08, -2.86, 0.16),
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
      if (this.state.mode !== 'sandbox' || this.state.sandboxRigid) return;
      getPointerNDC(e);
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hit = this.shaft.getShaftHitPoint(this.raycaster);
      if (hit && hit.t > 0.12) {
        this.isDraggingShaft = true;
        this.dragShaftT = hit.t;
        this.controls.enabled = false;
        const camDir = new THREE.Vector3();
        this.camera.getWorldDirection(camDir);
        this.dragPlane.setFromNormalAndCoplanarPoint(camDir.negate(), hit.point);
        this.dragOffset.copy(hit.point);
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

      if (this.isDraggingShaft && !this.state.sandboxRigid) {
        if (this.raycaster.ray.intersectPlane(this.dragPlane, this.tmpIntersect)) {
          // Convert world drag point into deviceRoot local space
          const localDrag = this.deviceRoot.worldToLocal(this.tmpIntersect.clone());
          // Clamp displacement within realistic shaft reach
          const maxReach = 2.4;
          const dist = localDrag.length();
          if (dist > maxReach) localDrag.multiplyScalar(maxReach / dist);
          localDrag.y = Math.min(-0.28, localDrag.y);

          // Gaussian influence across control points P2..P6 centered near dragShaftT
          const centerIdx = 1 + this.dragShaftT * 5;
          for (let i = 2; i <= 6; i++) {
            const w = Math.exp(-Math.pow((i - centerIdx) / 1.55, 2));
            this.sandboxTargetPoints[i].lerp(
              new THREE.Vector3(
                localDrag.x * (0.45 + 0.55 * (i / 6)),
                THREE.MathUtils.lerp(this.sandboxTargetPoints[i].y, localDrag.y, 0.45),
                localDrag.z * (0.45 + 0.55 * (i / 6))
              ),
              w * 0.72
            );
          }
          // Enforce approximate constant segment length so shaft never stretches weirdly
          this.constrainShaftLengths(this.sandboxTargetPoints);
        }
        return;
      }

      if (!this.state.sandboxRigid) {
        const hit = this.shaft.getShaftHitPoint(this.raycaster);
        dom.style.cursor = hit && hit.t > 0.12 ? 'grab' : 'default';
      } else {
        dom.style.cursor = 'default';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (this.isDraggingShaft) {
        this.isDraggingShaft = false;
        this.controls.enabled = this.state.mode === 'sandbox';
        dom.style.cursor = 'default';
        try {
          dom.releasePointerCapture(e.pointerId);
        } catch {
          // ignore if capture lost
        }
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
  }

  private constrainShaftLengths(pts: THREE.Vector3[]) {
    const segLen = 0.50;
    pts[0].set(0, 0, 0);
    pts[1].set(0, -0.36, 0);
    for (let iter = 0; iter < 3; iter++) {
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

    // Handle transition between Cinema <-> Sandbox
    if (prevMode !== this.state.mode) {
      this.controls.enabled = this.state.mode === 'sandbox';
      if (this.state.mode === 'sandbox') {
        const snap = evaluateCinemaFrame(this.currentTime);
        this.sandboxPoints = snap.shaftControlPoints.map((p) => p.clone());
        this.sandboxTargetPoints = snap.shaftControlPoints.map((p) => p.clone());
        this.sandboxRigidBase = this.state.sandboxRigid ? 1 : 0;
        this.sandboxTrigger = this.state.sandboxRigid ? 1 : 0;
        this.sandboxLockWave = this.state.sandboxRigid ? 1.4 : -0.35;
        this.sandboxLockTimer = -1;
        this.deviceRoot.position.set(-0.78, 0.28, 0.0);
        this.deviceRoot.rotation.set(0.05, -0.22, -0.14);
        this.controls.target.set(0.05, -0.08, 0.0);
        this.applyCameraPreset(this.state.cameraPreset === 'auto' ? 'hero' : this.state.cameraPreset);
      }
    }

    // Trigger stiffness lock / unlock wave when toggled in Sandbox mode
    if (this.state.mode === 'sandbox' && prevRigid !== this.state.sandboxRigid) {
      this.sandboxLockTimer = 0;
      this.sandboxIsUnlocking = !this.state.sandboxRigid;
      if (!this.state.sandboxRigid) {
        this.sandboxTargetPoints = this.createDefaultSoftPoints();
      }
    }

    // Handle camera presets in Sandbox mode
    if (this.state.mode === 'sandbox' && partial.cameraPreset && partial.cameraPreset !== prevPreset) {
      this.applyCameraPreset(partial.cameraPreset);
    }
  }

  public applyCameraPreset(preset: CameraPreset) {
    this.state.cameraPreset = preset;
    if (preset === 'hero' || preset === 'auto') {
      this.sandboxPresetTargetPos = new THREE.Vector3(0.28, 0.02, 12.2);
      this.sandboxPresetTargetLook = new THREE.Vector3(0.05, -0.08, 0.0);
    } else if (preset === 'trigger') {
      this.sandboxPresetTargetPos = new THREE.Vector3(0.85, 1.92, 4.85);
      this.sandboxPresetTargetLook = new THREE.Vector3(-0.22, 1.92, 0.0);
    } else if (preset === 'side') {
      this.sandboxPresetTargetPos = new THREE.Vector3(8.6, -0.2, 5.2);
      this.sandboxPresetTargetLook = new THREE.Vector3(-0.2, -0.4, 0.0);
    } else if (preset === 'tip') {
      // Ensure world matrices & tip frame are fresh before computing macro camera!
      this.deviceRoot.updateMatrixWorld(true);
      this.shaft.updateShaftGeometry(
        this.sandboxPoints,
        this.handle.portMouthLocal,
        this.handle.portDirLocal,
        this.handle.portJunctionLocal,
        this.sandboxToolInsert
      );
      const tipP = this.shaft.tipWorldPosition;
      const tipT = this.shaft.tipWorldTangent;
      const tipN = this.shaft.tipWorldNormal;
      const tipB = this.shaft.tipWorldBinormal;
      const look = tipP.clone().addScaledVector(tipT, 0.14);
      const pos = look
        .clone()
        .addScaledVector(tipT, 0.34)
        .addScaledVector(tipB, 0.72)
        .addScaledVector(tipN, 0.14);
      this.sandboxPresetTargetPos = pos;
      this.sandboxPresetTargetLook = look;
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
    this.sandboxTargetPoints = this.createDefaultSoftPoints();
    this.state.sandboxTipSteer = 0;
  }

  public getCurrentTime(): number {
    return this.currentTime;
  }

  public getCanvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  public applyCinemaAt(timeSec: number) {
    const f = evaluateCinemaFrame(timeSec);
    this.currentHud = f.hud;
    this.currentMacroDarken = f.macroDarken;

    // 1. Update device transform & handle controls
    this.deviceRoot.position.copy(f.devicePos);
    this.deviceRoot.rotation.copy(f.deviceRot);
    this.handle.setTriggerPull(f.triggerPull);
    this.handle.setDialAngle(f.dialAngle);
    this.handle.setStatusColor(f.statusRigidMix, f.statusPulse);
    this.handle.setXray(f.xray);

    // 2. Update shaft geometry, shader wave, working channel & distal tip
    this.shaft.updateShaftGeometry(
      f.shaftControlPoints,
      this.handle.portMouthLocal,
      this.handle.portDirLocal,
      this.handle.portJunctionLocal,
      f.toolInsertProgress
    );
    this.shaft.setShaderState({
      lockWave: f.lockWave,
      rigidState: f.rigidBase,
      isUnlocking: f.isUnlocking,
      xray: f.xray,
      time: timeSec,
    });
    this.shaft.setTipOptics(f.ledIntensity);
    this.shaft.setActiveTool(f.activeTool, f.toolExtend, f.toolAction);
    this.shaft.setComplianceProbe(f.probeVisible, f.probeLocalPos, f.probePushDir);
    this.shaft.setStabilityHalo(f.stabilityHalo);

    // 3. Backdrop state reactivity
    this.backdrop.uniforms.uRigidMix.value = f.backdropRigidMix;
    this.backdrop.uniforms.uMacroDarken.value = f.macroDarken;
    this.backdrop.uniforms.uTime.value = timeSec;

    // 4. Camera Framing (Seamless World <-> Macro Distal Tip Swoop!)
    this.tmpCamPos.copy(f.cameraPos);
    this.tmpCamTgt.copy(f.cameraTarget);

    if (f.macroBlend > 0.001) {
      const tipP = this.shaft.tipWorldPosition;
      const tipT = this.shaft.tipWorldTangent;
      const tipN = this.shaft.tipWorldNormal;
      const tipB = this.shaft.tipWorldBinormal;

      const angle = f.macroSideAngle;
      const dist = f.macroDist;
      const forwardBias = f.activeTool === 'laser' ? 0.24 : f.activeTool === 'grasper' ? 0.17 : 0.06;

      // Offset target slightly upward in world Y so tip & tools sit cleanly in the LOWER-CENTER
      // of the card, leaving the top-right caption area 100% crisp and unobstructed!
      this.tmpMacroTgt
        .copy(tipP)
        .addScaledVector(tipT, forwardBias)
        .add(new THREE.Vector3(0.02, 0.06, 0.0));
      this.tmpMacroPos
        .copy(this.tmpMacroTgt)
        .addScaledVector(tipT, Math.cos(angle) * dist)
        .addScaledVector(tipB, Math.sin(angle) * dist)
        .addScaledVector(tipN, 0.08);

      this.tmpCamPos.lerp(this.tmpMacroPos, f.macroBlend);
      this.tmpCamTgt.lerp(this.tmpMacroTgt, f.macroBlend);
    }

    this.camera.position.copy(this.tmpCamPos);
    this.camera.lookAt(this.tmpCamTgt);
  }

  private stepSandbox(dt: number) {
    this.elapsedReal += dt;

    // Smooth trigger pull
    const targetTrig = this.state.sandboxRigid ? 1 : 0;
    this.sandboxTrigger = THREE.MathUtils.lerp(this.sandboxTrigger, targetTrig, 1 - Math.exp(-dt * 12));
    this.handle.setTriggerPull(this.sandboxTrigger);

    // Stiffness transition wave animation
    let pulse = 0;
    if (this.sandboxLockTimer >= 0) {
      this.sandboxLockTimer += dt;
      const dur = 0.85;
      const w = Math.min(1, this.sandboxLockTimer / dur);
      this.sandboxLockWave = THREE.MathUtils.lerp(-0.18, 1.28, w);
      this.sandboxRigidBase = this.sandboxIsUnlocking ? (w > 0.5 ? 0 : 1) : (w > 0.5 ? 1 : 0);
      pulse = Math.sin(w * Math.PI);
      if (w >= 1) {
        this.sandboxLockTimer = -1;
        this.sandboxLockWave = this.state.sandboxRigid ? 1.4 : -0.35;
        this.sandboxRigidBase = this.state.sandboxRigid ? 1 : 0;
      }
    }

    // Steering dial & active distal tip offset
    const steer = this.state.sandboxTipSteer;
    this.handle.setDialAngle(steer * 1.6);

    // Smoothly interpolate shaft points (plus gentle breath when soft)
    const softSway = this.state.sandboxRigid ? 0 : Math.sin(this.elapsedReal * 1.8) * 0.04;
    for (let i = 0; i < this.sandboxPoints.length; i++) {
      const target = this.sandboxTargetPoints[i].clone();
      if (i >= 2 && !this.state.sandboxRigid) {
        target.x += softSway * (i / 6);
      }
      if (i === 5) {
        target.x += steer * 0.22;
        target.z += Math.abs(steer) * 0.16;
      } else if (i === 6) {
        target.x += steer * 0.52;
        target.y += Math.abs(steer) * 0.24;
        target.z += Math.abs(steer) * 0.32;
      }
      const rate = this.state.sandboxRigid ? 14 : 9;
      this.sandboxPoints[i].lerp(target, 1 - Math.exp(-dt * rate));
    }

    // X-ray, working channel, LEDs & surgical tools
    const xrayTarget = this.state.sandboxXray ? 0.92 : 0;
    this.sandboxXrayVal = THREE.MathUtils.lerp(this.sandboxXrayVal, xrayTarget, 1 - Math.exp(-dt * 8));
    this.handle.setXray(this.sandboxXrayVal);

    const chTarget = this.state.sandboxXray || this.state.sandboxTool !== 'none' ? 1 : 0;
    this.sandboxToolInsert = THREE.MathUtils.lerp(this.sandboxToolInsert, chTarget, 1 - Math.exp(-dt * 5));

    const ledTarget = this.state.sandboxLed ? 1 : 0;
    this.sandboxLedVal = THREE.MathUtils.lerp(this.sandboxLedVal, ledTarget, 1 - Math.exp(-dt * 8));

    const extTarget = this.state.sandboxTool !== 'none' ? 1 : 0;
    this.sandboxToolExtend = THREE.MathUtils.lerp(this.sandboxToolExtend, extTarget, 1 - Math.exp(-dt * 8));

    // Animated action for sandbox tools (grasper bites smoothly; laser fires steadily)
    const toolAction =
      this.state.sandboxTool === 'grasper'
        ? 0.5 + 0.5 * Math.sin(this.elapsedReal * 3.8)
        : this.state.sandboxTool === 'laser'
          ? 1.0
          : 0.0;

    // Darken macro backdrop slightly if user zooms right into tip with LED/laser on!
    const distToTip = this.camera.position.distanceTo(this.shaft.tipWorldPosition);
    const wantsMacroBg =
      distToTip < 1.9 && (this.state.sandboxLed || this.state.sandboxTool !== 'none') ? 1 : 0;
    this.sandboxMacroDarken = THREE.MathUtils.lerp(
      this.sandboxMacroDarken,
      wantsMacroBg,
      1 - Math.exp(-dt * 5)
    );
    this.currentMacroDarken = this.sandboxMacroDarken;

    this.handle.setStatusColor(this.sandboxTrigger, pulse);
    this.shaft.updateShaftGeometry(
      this.sandboxPoints,
      this.handle.portMouthLocal,
      this.handle.portDirLocal,
      this.handle.portJunctionLocal,
      this.sandboxToolInsert
    );
    this.shaft.setShaderState({
      lockWave: this.sandboxLockWave,
      rigidState: this.sandboxRigidBase,
      isUnlocking: this.sandboxIsUnlocking,
      xray: this.sandboxXrayVal,
      time: this.elapsedReal,
    });
    this.shaft.setTipOptics(this.sandboxLedVal);
    this.shaft.setActiveTool(this.state.sandboxTool, this.sandboxToolExtend, toolAction);
    this.shaft.setComplianceProbe(0, new THREE.Vector3(), new THREE.Vector3(1, 0, 0));
    this.shaft.setStabilityHalo(this.state.sandboxRigid ? 0.5 : 0);

    this.backdrop.uniforms.uRigidMix.value = this.sandboxTrigger;
    this.backdrop.uniforms.uMacroDarken.value = this.sandboxMacroDarken;
    this.backdrop.uniforms.uTime.value = this.elapsedReal;

    // Smoothly glide camera if a preset button was clicked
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
      beat: STORY_BEATS[this.state.sandboxRigid ? 3 : 0],
      badgeState: this.state.sandboxRigid ? 'rigid' : 'soft',
      badgeProgress: this.sandboxTrigger,
      captionOpacity: 1,
      toolLabel:
        this.state.sandboxTool === 'grasper'
          ? 'Micro-Grasper Forceps'
          : this.state.sandboxTool === 'laser'
            ? 'Surgical Laser Fiber'
            : null,
      mode: 'sandbox',
    };
  }

  private emitHud(force = false) {
    if (!this.callbacks.onHudUpdate) return;
    const now = performance.now();
    if (force || now - this.lastHudEmit > 40) {
      this.lastHudEmit = now;
      this.callbacks.onHudUpdate(this.currentHud, this.currentMacroDarken);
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
   * Exports a crisp full-loop video (1:1 1080x1080 hero card OR 16:9 1920x1080 pitch deck)
   * with the 3D render AND Swiss-medtech typography + Soft/Rigid state badge composited cleanly!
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

    // Pick best supported browser video codec (MP4 H.264 first, then WebM VP9/VP8)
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

    // Save current renderer dimensions & mode
    const prevW = this.container.clientWidth;
    const prevH = this.container.clientHeight;
    const prevPR = this.renderer.getPixelRatio();
    const prevMode = this.state.mode;
    const prevPlaying = this.state.isPlaying;
    const prevTime = this.currentTime;

    this.isExporting = true;
    this.renderer.setPixelRatio(1);
    this.resize(outW, outH);

    // Offscreen 2D composite canvas (WebGL render + crisp typography HUD)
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
          this.drawExportHud(ctx, outW, outH, this.currentHud, this.currentMacroDarken);
        }

        options.onProgress?.(Math.round(((i + 1) / totalFrames) * 100));

        // Pace in real time so MediaRecorder timestamps match exact 26s duration smoothly
        const elapsed = performance.now() - frameStart;
        const waitMs = Math.max(4, frameIntervalMs - elapsed);
        await new Promise((r) => setTimeout(r, waitMs));
      }
    } finally {
      recorder.stop();
    }

    const blob = await donePromise;

    // Restore live viewport state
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
      filename: `dexterous-ent-scope-${suffix}.${picked.ext}`,
      mimeType: picked.mime,
    };
  }

  private drawExportHud(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    hud: HudSnapshot,
    macroDarken: number
  ) {
    const scale = h / 1080;
    const pad = 54 * scale;
    const isDark = macroDarken > 0.42;

    ctx.save();

    // 1. Top-Right Kinetic Swiss Caption (Zero collision with device!)
    ctx.globalAlpha = hud.captionOpacity;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';

    ctx.font = `600 ${Math.round(32 * scale)}px "Plus Jakarta Sans", "Inter", system-ui, sans-serif`;
    ctx.fillStyle = isDark ? 'rgba(248, 251, 255, 0.96)' : '#16243E';
    ctx.fillText(hud.beat.headline, w - pad, pad);

    ctx.font = `400 ${Math.round(20 * scale)}px "Inter", system-ui, sans-serif`;
    ctx.fillStyle = isDark ? 'rgba(205, 224, 248, 0.82)' : 'rgba(22, 36, 62, 0.65)';
    ctx.fillText(hud.beat.subline, w - pad, pad + 42 * scale);

    // Optional tool badge in Beat 6
    if (hud.toolLabel) {
      ctx.font = `600 ${Math.round(18 * scale)}px "Inter", system-ui, sans-serif`;
      const tw = ctx.measureText(hud.toolLabel).width + 36 * scale;
      const th = 36 * scale;
      const tx = w - pad - tw;
      const ty = pad + 82 * scale;
      ctx.fillStyle = 'rgba(20, 216, 162, 0.16)';
      this.roundRect(ctx, tx, ty, tw, th, 999);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20, 216, 162, 0.55)';
      ctx.lineWidth = 1.5 * scale;
      ctx.stroke();
      ctx.fillStyle = '#5cf0c5';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hud.toolLabel, tx + tw / 2, ty + th / 2 + 1 * scale);
    }

    // 2. Bottom-Right Glassmorphic State Pill ("Soft state" <-> "Rigid state")
    ctx.globalAlpha = 1;
    const pillW = 212 * scale;
    const pillH = 54 * scale;
    const px = w - pad - pillW;
    const py = h - pad - pillH;

    const isRigid = hud.badgeState === 'rigid';
    ctx.fillStyle = isRigid
      ? isDark
        ? 'rgba(59, 122, 255, 0.24)'
        : 'rgba(213, 224, 246, 0.92)'
      : 'rgba(253, 225, 221, 0.94)';
    this.roundRect(ctx, px, py, pillW, pillH, 14 * scale);
    ctx.fill();

    ctx.strokeStyle = isRigid
      ? isDark
        ? 'rgba(116, 175, 255, 0.5)'
        : 'rgba(59, 122, 255, 0.25)'
      : 'rgba(239, 84, 70, 0.28)';
    ctx.lineWidth = 1.5 * scale;
    ctx.stroke();

    // Status indicator dot
    ctx.beginPath();
    ctx.arc(px + 26 * scale, py + pillH / 2, 6 * scale, 0, Math.PI * 2);
    ctx.fillStyle = isRigid ? (isDark ? '#70aaff' : '#3558b8') : '#eb5244';
    ctx.fill();

    ctx.font = `600 ${Math.round(21 * scale)}px "Inter", system-ui, sans-serif`;
    ctx.fillStyle = isRigid ? (isDark ? '#e6f0ff' : '#233b7a') : '#c93e31';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(isRigid ? 'Rigid state' : 'Soft state', px + 44 * scale, py + pillH / 2 + 1 * scale);

    // 3. Subtle Bottom-Left Minimal Progress Hairline
    const barW = 140 * scale;
    const barH = 4 * scale;
    const bx = pad;
    const by = h - pad - 12 * scale;
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(22,36,62,0.12)';
    this.roundRect(ctx, bx, by, barW, barH, 999);
    ctx.fill();
    ctx.fillStyle = isRigid ? (isDark ? '#70aaff' : '#1b2b4b') : '#ef5446';
    this.roundRect(ctx, bx, by, barW * (hud.time / TOTAL_DURATION), barH, 999);
    ctx.fill();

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
