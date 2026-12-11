import * as THREE from 'three';
import { createShaftSurfaceMaps } from './studioEnv';
import { ActiveTool } from './types';

export interface ShaftSystemAPI {
  group: THREE.Group;
  shaftMesh: THREE.Mesh;
  tipWorldPosition: THREE.Vector3;
  tipWorldTangent: THREE.Vector3;
  tipWorldNormal: THREE.Vector3;
  tipWorldBinormal: THREE.Vector3;
  midWorldPosition: THREE.Vector3;
  jointWorldPosition: THREE.Vector3;
  targetWorldPosition: THREE.Vector3;
  updateShaftGeometry: (
    bodyControlPointsLocal: THREE.Vector3[],
    tipBendAngle: number
  ) => void;
  setShaderState: (params: {
    lockWave: number;
    rigidState: number;
    isUnlocking: boolean;
    tipHighlight: number;
    time: number;
  }) => void;
  setActiveTool: (
    tool: ActiveTool,
    extendProgress: number,
    jawOpen: number,
    targetVisible: number,
    targetPinch: number
  ) => void;
  setFlexCue: (intensity: number, time: number) => void;
  setTipArcCue: (intensity: number, time: number) => void;
  setRigidProofCue: (intensity: number, nudgePhase: number) => void;
  getShaftHitPoint: (raycaster: THREE.Raycaster) => { t: number; point: THREE.Vector3 } | null;
  dispose: () => void;
}

const BODY_SEGMENTS = 56;
const TIP_SEGMENTS = 24;
const AXIAL_SEGMENTS = BODY_SEGMENTS + TIP_SEGMENTS; // 80
const RADIAL_SEGMENTS = 28;
const SHAFT_RADIUS = 0.064;
const TIP_START_T = BODY_SEGMENTS / AXIAL_SEGMENTS; // 0.70
const TIP_LENGTH = 0.72;

export function createShaftSystem(): ShaftSystemAPI {
  const group = new THREE.Group();
  group.name = 'ConceptualShaftSystem';

  const { bumpMap: shaftBump, roughnessMap: shaftRough } = createShaftSurfaceMaps();

  // =========================================================================
  // 1. TWO-ZONE CONCEPTUAL VARIABLE-STIFFNESS SHAFT (Body 0..0.70 | Tip 0.70..1.0)
  // =========================================================================
  const vertCount = (AXIAL_SEGMENTS + 1) * (RADIAL_SEGMENTS + 1);
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  for (let i = 0; i <= AXIAL_SEGMENTS; i++) {
    const v = i / AXIAL_SEGMENTS;
    for (let j = 0; j <= RADIAL_SEGMENTS; j++) {
      const u = j / RADIAL_SEGMENTS;
      const idx = i * (RADIAL_SEGMENTS + 1) + j;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let i = 0; i < AXIAL_SEGMENTS; i++) {
    for (let j = 0; j < RADIAL_SEGMENTS; j++) {
      const a = i * (RADIAL_SEGMENTS + 1) + j;
      const b = (i + 1) * (RADIAL_SEGMENTS + 1) + j;
      const c = (i + 1) * (RADIAL_SEGMENTS + 1) + (j + 1);
      const d = i * (RADIAL_SEGMENTS + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const shaftGeo = new THREE.BufferGeometry();
  shaftGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  shaftGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  shaftGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  shaftGeo.setIndex(indices);

  const shaftUniforms = {
    uLockWave: { value: -0.35 },
    uRigidBase: { value: 0.0 },
    uIsUnlocking: { value: 0.0 },
    uTipHighlight: { value: 0.0 },
    uTime: { value: 0.0 },
    uSoftColor: { value: new THREE.Color('#ef5b4a') }, // Clean vivid Swiss coral (flexible)
    uSoftTipColor: { value: new THREE.Color('#ff7a66') }, // Slightly brighter tip accent
    uRigidColor: { value: new THREE.Color('#19315e') }, // Authoritative cold surgical navy-steel
    uRigidTipColor: { value: new THREE.Color('#24437a') },
    uLockPulseColor: { value: new THREE.Color('#47b8ff') }, // Luminous electric freeze wave
    uUnlockPulseColor: { value: new THREE.Color('#ff846e') },
  };

  const shaftMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    metalness: 0.12,
    roughness: 0.44,
    bumpMap: shaftBump,
    bumpScale: 0.0045,
    roughnessMap: shaftRough,
    clearcoat: 0.30,
    clearcoatRoughness: 0.26,
    side: THREE.FrontSide,
  });

  shaftMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shaftUniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uLockWave;
        uniform float uRigidBase;
        uniform float uIsUnlocking;
        varying float vShaftT;
        varying float vWavePulse;
        varying float vLocalRigid;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vShaftT = uv.y;
        float wavePassed = smoothstep(uLockWave + 0.075, uLockWave - 0.075, vShaftT);
        vLocalRigid = mix(wavePassed, 1.0 - wavePassed, uIsUnlocking);
        float waveActive = smoothstep(-0.24, -0.04, uLockWave) * (1.0 - smoothstep(1.06, 1.28, uLockWave));
        vLocalRigid = mix(uRigidBase, vLocalRigid, waveActive);

        // Crisp radial cinch right as freeze wave passes
        float distToWave = abs(vShaftT - uLockWave);
        vWavePulse = exp(-pow(distToWave / 0.075, 2.0)) * waveActive;
        float cinch = -0.006 * vWavePulse * (1.0 - uIsUnlocking * 0.55);

        // Subtle tactile articulation grooves along the distal bendable tip segment (t > 0.72)
        float tipMask = smoothstep(0.715, 0.735, vShaftT) * (1.0 - smoothstep(0.95, 0.98, vShaftT));
        float tipSegmentPhase = fract((vShaftT - 0.72) * 20.0);
        float groove = exp(-pow((tipSegmentPhase - 0.5) / 0.14, 2.0)) * tipMask;
        transformed += normal * (cinch - groove * 0.0028);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uSoftColor;
        uniform vec3 uSoftTipColor;
        uniform vec3 uRigidColor;
        uniform vec3 uRigidTipColor;
        uniform vec3 uLockPulseColor;
        uniform vec3 uUnlockPulseColor;
        uniform float uIsUnlocking;
        uniform float uTipHighlight;
        varying float vShaftT;
        varying float vWavePulse;
        varying float vLocalRigid;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float isTip = smoothstep(0.695, 0.715, vShaftT);
        vec3 softCol = mix(uSoftColor, uSoftTipColor, isTip);
        vec3 rigidCol = mix(uRigidColor, uRigidTipColor, isTip);
        vec3 baseCol = mix(softCol, rigidCol, vLocalRigid);

        // Subtle fine articulation bands on the bendable tip section
        float tipMask = smoothstep(0.715, 0.735, vShaftT) * (1.0 - smoothstep(0.95, 0.98, vShaftT));
        float tipPhase = fract((vShaftT - 0.72) * 20.0);
        float grooveShade = exp(-pow((tipPhase - 0.5) / 0.13, 2.0)) * tipMask;
        baseCol *= (1.0 - grooveShade * 0.16);

        diffuseColor.rgb *= baseCol;`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        // Supple matte elastomer when soft -> taut crisp metallic sheen when rigid
        roughnessFactor = mix(0.56, 0.22, vLocalRigid);`
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
        metalnessFactor = mix(0.04, 0.44, vLocalRigid);`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec3 pulseTint = mix(uLockPulseColor, uUnlockPulseColor, uIsUnlocking);
        float fresnel = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.4);
        float isTipEmissive = smoothstep(0.695, 0.715, vShaftT);

        // Unmistakable freeze wave pulse racing down shaft
        totalEmissiveRadiance += pulseTint * vWavePulse * 3.0;
        // Subtle icy structural sheen on rigid rim
        totalEmissiveRadiance += vec3(0.20, 0.48, 0.95) * fresnel * vLocalRigid * 0.28;
        // Subtle warm highlight on bendable tip during Step 2 (Knob bends tip)
        totalEmissiveRadiance += vec3(0.95, 0.36, 0.25) * fresnel * isTipEmissive * uTipHighlight * 0.65;`
      );
  };

  const shaftMesh = new THREE.Mesh(shaftGeo, shaftMat);
  shaftMesh.castShadow = true;
  shaftMesh.receiveShadow = true;
  group.add(shaftMesh);

  // =========================================================================
  // 1B. CLEAN SILVER BOUNDARY COLLAR AT t = 0.70 (Separates Body vs Bendable Tip)
  // =========================================================================
  const silverMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#cfd9e6'),
    metalness: 0.76,
    roughness: 0.22,
    clearcoat: 0.24,
  });

  const slateDarkMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1b2d4d'),
    metalness: 0.45,
    roughness: 0.28,
    clearcoat: 0.22,
  });

  const tipJointCollar = new THREE.Group();
  const jointRing = new THREE.Mesh(
    new THREE.TorusGeometry(SHAFT_RADIUS * 1.05, 0.0115, 14, 36),
    silverMat
  );
  tipJointCollar.add(jointRing);
  group.add(tipJointCollar);

  // =========================================================================
  // 1C. TRAVELING FREEZE-WAVE HALO RING (Iconic Step 3 Stiffness Transition)
  // =========================================================================
  const waveRingGroup = new THREE.Group();
  waveRingGroup.visible = false;
  group.add(waveRingGroup);

  const waveCoreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#4fc2ff').multiplyScalar(2.2),
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const waveCoreRing = new THREE.Mesh(
    new THREE.TorusGeometry(SHAFT_RADIUS * 1.48, 0.010, 14, 40),
    waveCoreMat
  );
  waveRingGroup.add(waveCoreRing);

  const waveOuterMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#2f8dff').multiplyScalar(1.4),
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const waveOuterRing = new THREE.Mesh(
    new THREE.TorusGeometry(SHAFT_RADIUS * 2.2, 0.0055, 12, 40),
    waveOuterMat
  );
  waveRingGroup.add(waveOuterRing);

  // =========================================================================
  // 2. MINIMAL DISTAL TIP CAP + SINGLE TREATMENT TOOL (MICRO-GRASPER) + TARGET
  // =========================================================================
  const tipGroup = new THREE.Group();
  tipGroup.name = 'MinimalDistalTip';
  group.add(tipGroup);

  const tipRadius = SHAFT_RADIUS * 1.05;
  const tipProfile = [
    new THREE.Vector2(SHAFT_RADIUS * 0.96, -0.02),
    new THREE.Vector2(tipRadius, 0.0),
    new THREE.Vector2(tipRadius, 0.088),
    new THREE.Vector2(tipRadius * 0.84, 0.106),
    new THREE.Vector2(0.026, 0.106),
    new THREE.Vector2(0.026, 0.095),
    new THREE.Vector2(0.0, 0.095),
  ];
  const tipCapGeo = new THREE.LatheGeometry(tipProfile, 40);
  tipCapGeo.rotateX(Math.PI / 2);
  const tipCapMesh = new THREE.Mesh(tipCapGeo, silverMat);
  tipCapMesh.castShadow = true;
  tipGroup.add(tipCapMesh);

  // Clean recessed circular exit port
  const tipPortHole = new THREE.Mesh(
    new THREE.CircleGeometry(0.026, 24),
    new THREE.MeshBasicMaterial({ color: '#0d1628' })
  );
  tipPortHole.position.z = 0.097;
  tipGroup.add(tipPortHole);

  // --- Single Treatment Tool: Clean Sculpted Two-Jaw Micro-Grasper ---
  // Note: Because tipGroup local +X is tipB (in the XY viewing plane!) and local +Y is tipN
  // (toward camera +Z), pivoting jaws around local Y swings them WIDE LEFT/RIGHT across the screen!
  const grasperGroup = new THREE.Group();
  grasperGroup.position.set(0, 0, 0.08);
  grasperGroup.visible = false;
  tipGroup.add(grasperGroup);

  const grasperStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.24, 18),
    slateDarkMat
  );
  grasperStem.rotation.x = Math.PI / 2;
  grasperStem.position.z = 0.04;
  grasperGroup.add(grasperStem);

  const grasperClevis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.021, 0.017, 0.052, 20),
    slateDarkMat
  );
  grasperClevis.rotation.x = Math.PI / 2;
  grasperClevis.position.z = 0.16;
  grasperGroup.add(grasperClevis);

  const pivotPin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0065, 0.0065, 0.044, 14),
    silverMat
  );
  pivotPin.position.z = 0.178;
  grasperGroup.add(pivotPin);

  // Clean, iconic, high-contrast surgical grasper jaw (readable on light studio backdrop!)
  const buildCleanJawGeo = (side: number) => {
    const s = new THREE.Shape();
    // Shape built in (z_forward -> X, lateral_open -> Y), then mapped cleanly to (X=lateral, Z=forward)
    s.moveTo(0, 0.002 * side);
    s.lineTo(0.032, 0.004 * side);
    // Clean subtle inner grip contour (3 soft atraumatic serrations)
    for (let k = 0; k < 3; k++) {
      const z0 = 0.036 + k * 0.028;
      s.lineTo(z0 + 0.008, 0.002 * side);
      s.lineTo(z0 + 0.016, 0.011 * side);
      s.lineTo(z0 + 0.026, 0.003 * side);
    }
    // Rounded surgical tip curving slightly inward to cup the target sphere
    s.quadraticCurveTo(0.145, 0.005 * side, 0.148, 0.026 * side);
    s.quadraticCurveTo(0.105, 0.040 * side, 0.035, 0.028 * side);
    s.lineTo(0, 0.018 * side);
    s.closePath();

    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.0035,
      bevelSize: 0.0028,
      bevelSegments: 3,
    });
    g.translate(0, 0, -0.012);
    // Map: shape X (forward) -> +Z, shape Y (lateral) -> +X, extrude Z -> +Y (camera normal)
    g.rotateY(-Math.PI / 2); // shape X -> +Z, shape Y -> +Y, shape Z -> -X
    g.rotateZ(-Math.PI / 2); // now shape Y -> +X (screen plane!), shape Z -> +Y
    return g;
  };

  const rightJawPivot = new THREE.Group();
  rightJawPivot.position.set(0.003, 0, 0.178);
  const rightJawMesh = new THREE.Mesh(buildCleanJawGeo(1), slateDarkMat);
  rightJawMesh.castShadow = true;
  rightJawPivot.add(rightJawMesh);
  grasperGroup.add(rightJawPivot);

  const leftJawPivot = new THREE.Group();
  leftJawPivot.position.set(-0.003, 0, 0.178);
  const leftJawMesh = new THREE.Mesh(buildCleanJawGeo(-1), slateDarkMat);
  leftJawMesh.castShadow = true;
  leftJawPivot.add(leftJawMesh);
  grasperGroup.add(leftJawPivot);

  // --- Minimal Translucent Target Tissue Node (Positioned cleanly at grasper reach) ---
  const targetGroup = new THREE.Group();
  targetGroup.position.set(0, 0, 0.39);
  targetGroup.visible = false;
  tipGroup.add(targetGroup);

  const targetOuterMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f2746b'),
    emissive: new THREE.Color('#e04d42'),
    emissiveIntensity: 0.14,
    roughness: 0.28,
    metalness: 0.0,
    transmission: 0.0,
    transparent: true,
    opacity: 0.0,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
  });
  const targetSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 36, 28),
    targetOuterMat
  );
  targetSphere.castShadow = true;
  targetGroup.add(targetSphere);

  const targetCoreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffada6'),
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const targetCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 24, 18),
    targetCoreMat
  );
  targetGroup.add(targetCore);

  // Subtle dashed/clean target reticle ring around the tissue node
  const targetRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#dc4c3e'),
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const targetRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.145, 0.0045, 10, 48),
    targetRingMat
  );
  targetRing.rotation.x = Math.PI / 2; // Lies in XZ (the XY screen viewing plane!)
  targetGroup.add(targetRing);

  // =========================================================================
  // 3. ULTRA-CLEAN MINIMAL 3D VISUAL CUES (1 active per step)
  // =========================================================================

  // --- Cue A (Step 1 & Soft Sandbox): Soft Flexible Ring on Mid-Shaft ---
  const flexCueGroup = new THREE.Group();
  flexCueGroup.visible = false;
  group.add(flexCueGroup);

  const flexRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ef5b4a'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const flexRing = new THREE.Mesh(
    new THREE.TorusGeometry(SHAFT_RADIUS * 1.95, 0.0065, 12, 40),
    flexRingMat
  );
  flexCueGroup.add(flexRing);

  const flexHaloMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ff8473'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const flexHalo = new THREE.Mesh(
    new THREE.TorusGeometry(SHAFT_RADIUS * 2.75, 0.0038, 10, 40),
    flexHaloMat
  );
  flexCueGroup.add(flexHalo);

  // --- Cue B (Step 2): Clean Curved Bend-Path Arc at the Bendable Tip ---
  const tipArcGroup = new THREE.Group();
  tipArcGroup.visible = false;
  group.add(tipArcGroup);

  const tipArcMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#dc4c3e'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  // Clean subtle arc spanning ±70° around the distal tip reach radius (drawn in tip-bend plane)
  const arcSegments = 9;
  const arcR = TIP_LENGTH * 0.88;
  for (let k = 0; k < arcSegments; k++) {
    const frac = k / (arcSegments - 1);
    const angle = THREE.MathUtils.lerp(-1.12, 1.12, frac);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), tipArcMat);
    // In tipJointCollar basis: +Z is forward tangent, +X is rightVec (screen plane lateral)
    dot.position.set(Math.sin(angle) * arcR, 0, Math.cos(angle) * arcR);
    tipArcGroup.add(dot);
  }

  // --- Cue C (Step 3): Rigid Lock Shield Ring + Subtle Resistance Force Nudge ---
  const rigidProofGroup = new THREE.Group();
  rigidProofGroup.visible = false;
  tipGroup.add(rigidProofGroup);

  const shieldMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#2f75ff'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const shieldRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.118, 0.0055, 12, 48),
    shieldMat
  );
  shieldRing.position.z = 0.055;
  rigidProofGroup.add(shieldRing);

  // Four crisp precision lock ticks around shield ring
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.006, 0.006), shieldMat);
    tick.position.set(Math.cos(a) * 0.145, Math.sin(a) * 0.145, 0.055);
    tick.rotation.z = a;
    rigidProofGroup.add(tick);
  }

  // Subtle side-force arrow that nudges against the locked tip and bounces off (proving zero flex!)
  const nudgeArrowGroup = new THREE.Group();
  nudgeArrowGroup.position.set(0.24, 0, 0.04);
  rigidProofGroup.add(nudgeArrowGroup);

  const nudgeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#2f75ff'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const nudgeShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.007, 0.007, 0.13, 12),
    nudgeMat
  );
  nudgeShaft.rotation.z = Math.PI / 2;
  nudgeShaft.position.x = 0.075;
  const nudgeHead = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.055, 12), nudgeMat);
  nudgeHead.rotation.z = Math.PI / 2; // points toward -X (into the locked tip!)
  nudgeHead.position.x = 0.0;
  nudgeArrowGroup.add(nudgeShaft, nudgeHead);

  // =========================================================================
  // 4. PARALLEL-TRANSPORT (BISHOP FRAME) TUBE BUILDER
  // =========================================================================
  const sampledPoints: THREE.Vector3[] = Array.from(
    { length: AXIAL_SEGMENTS + 1 },
    () => new THREE.Vector3()
  );
  const tangents: THREE.Vector3[] = Array.from(
    { length: AXIAL_SEGMENTS + 1 },
    () => new THREE.Vector3()
  );
  const frameN: THREE.Vector3[] = Array.from(
    { length: AXIAL_SEGMENTS + 1 },
    () => new THREE.Vector3()
  );
  const frameB: THREE.Vector3[] = Array.from(
    { length: AXIAL_SEGMENTS + 1 },
    () => new THREE.Vector3()
  );

  const tipWorldPosition = new THREE.Vector3();
  const tipWorldTangent = new THREE.Vector3(0, -1, 0);
  const tipWorldNormal = new THREE.Vector3(0, 0, 1);
  const tipWorldBinormal = new THREE.Vector3(1, 0, 0);
  const midWorldPosition = new THREE.Vector3();
  const jointWorldPosition = new THREE.Vector3();
  const targetWorldPosition = new THREE.Vector3();

  const tmpVecA = new THREE.Vector3();
  const tmpAxis = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const basisMat = new THREE.Matrix4();
  const zAxis = new THREE.Vector3(0, 0, 1);
  const bendNormal = new THREE.Vector3();

  function writeTubeMesh(
    pts: THREE.Vector3[],
    tans: THREE.Vector3[],
    axialSegs: number,
    radialSegs: number,
    radius: number,
    posArr: Float32Array,
    normArr: Float32Array,
    initN: THREE.Vector3,
    outN: THREE.Vector3[],
    outB: THREE.Vector3[]
  ) {
    const curN = initN.clone();
    curN.addScaledVector(tans[0], -curN.dot(tans[0])).normalize();
    const curB = new THREE.Vector3().crossVectors(tans[0], curN).normalize();

    for (let i = 0; i <= axialSegs; i++) {
      if (i > 0) {
        tmpAxis.crossVectors(tans[i - 1], tans[i]);
        const sinA = tmpAxis.length();
        if (sinA > 1e-6) {
          const cosA = THREE.MathUtils.clamp(tans[i - 1].dot(tans[i]), -1, 1);
          const angle = Math.atan2(sinA, cosA);
          tmpAxis.divideScalar(sinA);
          tmpQuat.setFromAxisAngle(tmpAxis, angle);
          curN.applyQuaternion(tmpQuat).normalize();
          curB.crossVectors(tans[i], curN).normalize();
        }
      }

      outN[i].copy(curN);
      outB[i].copy(curB);

      const p = pts[i];
      for (let j = 0; j <= radialSegs; j++) {
        const theta = (j / radialSegs) * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const nx = curN.x * cosT + curB.x * sinT;
        const ny = curN.y * cosT + curB.y * sinT;
        const nz = curN.z * cosT + curB.z * sinT;

        const idx = (i * (radialSegs + 1) + j) * 3;
        posArr[idx] = p.x + nx * radius;
        posArr[idx + 1] = p.y + ny * radius;
        posArr[idx + 2] = p.z + nz * radius;

        normArr[idx] = nx;
        normArr[idx + 1] = ny;
        normArr[idx + 2] = nz;
      }
    }
  }

  return {
    group,
    shaftMesh,
    tipWorldPosition,
    tipWorldTangent,
    tipWorldNormal,
    tipWorldBinormal,
    midWorldPosition,
    jointWorldPosition,
    targetWorldPosition,

    updateShaftGeometry(bodyControlPointsLocal, tipBendAngle) {
      // 1. Sample smooth main flexible body (i = 0 .. BODY_SEGMENTS)
      const bodyCurve = new THREE.CatmullRomCurve3(
        bodyControlPointsLocal,
        false,
        'centripetal',
        0.5
      );
      for (let i = 0; i <= BODY_SEGMENTS; i++) {
        bodyCurve.getPoint(i / BODY_SEGMENTS, sampledPoints[i]);
      }

      // 2. Construct decoupled constant-curvature bendable distal tip (i = BODY_SEGMENTS+1 .. AXIAL_SEGMENTS)
      // Always bends cleanly in the XY screen plane so every degree of knob steering is 100% readable!
      const pJoint = sampledPoints[BODY_SEGMENTS];
      const tJoint = tmpVecA
        .subVectors(sampledPoints[BODY_SEGMENTS], sampledPoints[BODY_SEGMENTS - 1])
        .normalize();

      bendNormal.crossVectors(zAxis, tJoint);
      if (bendNormal.lengthSq() < 1e-5) {
        bendNormal.set(1, 0, 0);
      } else {
        bendNormal.normalize();
      }

      const theta = THREE.MathUtils.clamp(tipBendAngle, -1.45, 1.45);
      for (let k = 1; k <= TIP_SEGMENTS; k++) {
        const s = k / TIP_SEGMENTS;
        const dst = sampledPoints[BODY_SEGMENTS + k];
        if (Math.abs(theta) < 1e-4) {
          dst.copy(pJoint).addScaledVector(tJoint, s * TIP_LENGTH);
        } else {
          const R = TIP_LENGTH / theta;
          const along = R * Math.sin(s * theta);
          const across = R * (1 - Math.cos(s * theta));
          dst
            .copy(pJoint)
            .addScaledVector(tJoint, along)
            .addScaledVector(bendNormal, across);
        }
      }

      // 3. Compute tangents across full shaft
      for (let i = 0; i <= AXIAL_SEGMENTS; i++) {
        if (i === 0) {
          tangents[i].subVectors(sampledPoints[1], sampledPoints[0]).normalize();
        } else if (i === AXIAL_SEGMENTS) {
          tangents[i].subVectors(sampledPoints[i], sampledPoints[i - 1]).normalize();
        } else {
          tangents[i].subVectors(sampledPoints[i + 1], sampledPoints[i - 1]).normalize();
        }
      }

      // 4. Rebuild tube vertices with Bishop parallel transport
      writeTubeMesh(
        sampledPoints,
        tangents,
        AXIAL_SEGMENTS,
        RADIAL_SEGMENTS,
        SHAFT_RADIUS,
        positions,
        normals,
        zAxis,
        frameN,
        frameB
      );

      (shaftGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (shaftGeo.attributes.normal as THREE.BufferAttribute).needsUpdate = true;
      shaftGeo.computeBoundingSphere();

      // 5. Place silver joint collar & tip-arc guide at exact joint boundary (BODY_SEGMENTS)
      // Right-handed basis: (+X = -B = N×T in XY screen plane, +Y = N toward camera, +Z = T forward)
      const rightVec = tmpVecA;
      rightVec.copy(frameB[BODY_SEGMENTS]).negate();
      tipJointCollar.position.copy(sampledPoints[BODY_SEGMENTS]);
      basisMat.makeBasis(rightVec, frameN[BODY_SEGMENTS], tangents[BODY_SEGMENTS]);
      tipJointCollar.quaternion.setFromRotationMatrix(basisMat);

      tipArcGroup.position.copy(sampledPoints[BODY_SEGMENTS]);
      tipArcGroup.quaternion.copy(tipJointCollar.quaternion);

      // 6. Place mid-shaft flexibility cue cleanly at t = 0.38
      const midIdx = Math.floor(BODY_SEGMENTS * 0.56);
      rightVec.copy(frameB[midIdx]).negate();
      flexCueGroup.position.copy(sampledPoints[midIdx]);
      basisMat.makeBasis(rightVec, frameN[midIdx], tangents[midIdx]);
      flexCueGroup.quaternion.setFromRotationMatrix(basisMat);

      // 7. Place distal tip cap + grasper + target at exact shaft tip
      const last = AXIAL_SEGMENTS;
      const tipP = sampledPoints[last];
      const tipT = tangents[last];
      const tipN = frameN[last];
      const tipB = frameB[last];

      rightVec.copy(tipB).negate();
      tipGroup.position.copy(tipP);
      basisMat.makeBasis(rightVec, tipN, tipT);
      tipGroup.quaternion.setFromRotationMatrix(basisMat);

      // 8. Place traveling freeze-wave ring if active
      const lw = shaftUniforms.uLockWave.value;
      if (lw >= 0.0 && lw <= 1.0) {
        const fi = lw * AXIAL_SEGMENTS;
        const idx0 = Math.min(AXIAL_SEGMENTS - 1, Math.floor(fi));
        const frac = fi - idx0;
        const wp = new THREE.Vector3().copy(sampledPoints[idx0]).lerp(sampledPoints[idx0 + 1], frac);
        rightVec.copy(frameB[idx0]).negate();
        waveRingGroup.position.copy(wp);
        basisMat.makeBasis(rightVec, frameN[idx0], tangents[idx0]);
        waveRingGroup.quaternion.setFromRotationMatrix(basisMat);
        waveRingGroup.visible = true;

        const isUnl = shaftUniforms.uIsUnlocking.value > 0.5;
        waveCoreMat.color.set(isUnl ? '#ff8b73' : '#56c6ff').multiplyScalar(2.2);
        waveOuterMat.color.set(isUnl ? '#ff5f47' : '#2f8dff').multiplyScalar(1.4);
        const edgeFade = Math.sin(lw * Math.PI);
        waveCoreMat.opacity = 0.92 * Math.min(1, edgeFade * 2.5);
        waveOuterMat.opacity = 0.52 * Math.min(1, edgeFade * 2.5);
      } else {
        waveRingGroup.visible = false;
      }

      // 9. Export fresh world coordinates for camera & 3D-tracked callouts
      group.updateMatrixWorld(true);
      tipWorldPosition.copy(tipP).applyMatrix4(group.matrixWorld);
      midWorldPosition.copy(sampledPoints[midIdx]).applyMatrix4(group.matrixWorld);
      jointWorldPosition.copy(sampledPoints[BODY_SEGMENTS]).applyMatrix4(group.matrixWorld);
      targetGroup.getWorldPosition(targetWorldPosition);

      const rotMat = new THREE.Matrix3().setFromMatrix4(group.matrixWorld);
      tipWorldTangent.copy(tipT).applyMatrix3(rotMat).normalize();
      tipWorldNormal.copy(tipN).applyMatrix3(rotMat).normalize();
      tipWorldBinormal.copy(tipB).negate().applyMatrix3(rotMat).normalize();
    },

    setShaderState({ lockWave, rigidState, isUnlocking, tipHighlight, time }) {
      shaftUniforms.uLockWave.value = lockWave;
      shaftUniforms.uRigidBase.value = rigidState;
      shaftUniforms.uIsUnlocking.value = isUnlocking ? 1.0 : 0.0;
      shaftUniforms.uTipHighlight.value = tipHighlight;
      shaftUniforms.uTime.value = time;
    },

    setActiveTool(tool, extendProgress, jawOpen, targetVisible, targetPinch) {
      const ext = THREE.MathUtils.clamp(extendProgress, 0, 1);
      const open = THREE.MathUtils.clamp(jawOpen, 0, 1);
      const tVis = THREE.MathUtils.clamp(targetVisible, 0, 1);
      const pinch = THREE.MathUtils.clamp(targetPinch, 0, 1);

      if (tool === 'grasper' && ext > 0.01) {
        grasperGroup.visible = true;
        grasperGroup.position.z = THREE.MathUtils.lerp(-0.10, 0.11, ext);
        // Wide, unmistakable surgical jaw spread in XY viewing plane!
        const angle = THREE.MathUtils.lerp(0.14, 0.66, open);
        rightJawPivot.rotation.y = angle;
        leftJawPivot.rotation.y = -angle;
      } else {
        grasperGroup.visible = false;
      }

      targetGroup.visible = tVis > 0.01;
      if (targetGroup.visible) {
        const baseScale = THREE.MathUtils.lerp(0.55, 1.0, tVis);
        // Subtle tactile pinch deformation along X (between jaws!) when grasped!
        targetSphere.scale.set(
          baseScale * (1 - pinch * 0.24),
          baseScale * (1 + pinch * 0.12),
          baseScale * (1 + pinch * 0.14)
        );
        targetCore.scale.copy(targetSphere.scale);
        targetOuterMat.opacity = tVis * 0.86;
        targetOuterMat.emissiveIntensity = 0.14 + pinch * 0.35;
        targetCoreMat.opacity = tVis * (0.45 + pinch * 0.30);
        targetRingMat.opacity = tVis * (0.36 + pinch * 0.35);
        targetRing.scale.setScalar(baseScale * (1.0 - pinch * 0.12));
      }
    },

    setFlexCue(intensity, time) {
      const v = THREE.MathUtils.clamp(intensity, 0, 1);
      flexCueGroup.visible = v > 0.01;
      if (!flexCueGroup.visible) return;
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.6);
      flexRingMat.opacity = v * (0.58 + 0.22 * pulse);
      flexHaloMat.opacity = v * (0.28 * (1 - pulse));
      flexHalo.scale.setScalar(0.92 + 0.35 * pulse);
    },

    setTipArcCue(intensity, time) {
      const v = THREE.MathUtils.clamp(intensity, 0, 1);
      tipArcGroup.visible = v > 0.01;
      if (!tipArcGroup.visible) return;
      tipArcMat.opacity = v * (0.42 + 0.14 * Math.sin(time * 4.2));
    },

    setRigidProofCue(intensity, nudgePhase) {
      const v = THREE.MathUtils.clamp(intensity, 0, 1);
      rigidProofGroup.visible = v > 0.01;
      if (!rigidProofGroup.visible) return;
      shieldMat.opacity = v * 0.72;
      shieldRing.scale.setScalar(0.88 + 0.12 * v);

      // Force arrow nudges inward toward tip and rebounds cleanly while tip doesn't budge!
      const nudge = Math.sin(THREE.MathUtils.clamp(nudgePhase, 0, 1) * Math.PI);
      nudgeArrowGroup.visible = nudge > 0.02;
      nudgeArrowGroup.position.x = THREE.MathUtils.lerp(0.28, 0.145, nudge);
      nudgeMat.opacity = v * nudge * 0.92;
    },

    getShaftHitPoint(raycaster: THREE.Raycaster) {
      const hits = raycaster.intersectObject(shaftMesh, false);
      if (hits.length === 0) return null;
      const hit = hits[0];
      const t = hit.uv ? hit.uv.y : 0.5;
      return { t, point: hit.point.clone() };
    },

    dispose() {
      shaftBump.dispose();
      shaftRough.dispose();
      group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
    },
  };
}
