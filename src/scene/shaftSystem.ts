import * as THREE from 'three';
import { createBraidedShaftMaps, createBrushedMetalMaps } from './studioEnv';
import { ActiveTool } from './types';

export interface ShaftSystemAPI {
  group: THREE.Group;
  shaftMesh: THREE.Mesh;
  tipWorldPosition: THREE.Vector3;
  tipWorldTangent: THREE.Vector3;
  tipWorldNormal: THREE.Vector3;
  tipWorldBinormal: THREE.Vector3;
  midWorldPosition: THREE.Vector3;
  updateShaftGeometry: (
    controlPointsLocal: THREE.Vector3[],
    portMouthLocal: THREE.Vector3,
    portDirLocal: THREE.Vector3,
    portJunctionLocal: THREE.Vector3,
    toolInsertProgress: number
  ) => void;
  setShaderState: (params: {
    lockWave: number;
    rigidState: number;
    isUnlocking: boolean;
    xray: number;
    time: number;
  }) => void;
  setTipOptics: (ledIntensity: number) => void;
  setActiveTool: (tool: ActiveTool, extendProgress: number, actionAmount: number) => void;
  setComplianceProbe: (visible: number, localPos: THREE.Vector3, pushDir: THREE.Vector3) => void;
  setStabilityHalo: (visible: number) => void;
  getShaftHitPoint: (raycaster: THREE.Raycaster) => { t: number; point: THREE.Vector3 } | null;
  dispose: () => void;
}

const AXIAL_SEGMENTS = 76;
const RADIAL_SEGMENTS = 28;
const SHAFT_RADIUS = 0.050;

const CHANNEL_AXIAL = 92;
const CHANNEL_RADIAL = 14;
const CHANNEL_RADIUS = 0.020;

export function createShaftSystem(): ShaftSystemAPI {
  const group = new THREE.Group();
  group.name = 'ShaftSystem';

  const { map: braidAoMap, bumpMap: braidBump, roughnessMap: braidRough } =
    createBraidedShaftMaps();
  const { roughnessMap: brushedRough, bumpMap: brushedBump } = createBrushedMetalMaps();

  // =========================================================================
  // 1. DYNAMIC ROTATION-MINIMIZING BRAIDED SHAFT GEOMETRY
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

  // Rich, saturated brand colors (never washed-out chrome!)
  const shaftUniforms = {
    uLockWave: { value: -0.35 },
    uRigidBase: { value: 0.0 },
    uIsUnlocking: { value: 0.0 },
    uXray: { value: 0.0 },
    uTime: { value: 0.0 },
    uSoftColor: { value: new THREE.Color('#e84538') }, // Vibrant Dexterous coral elastomer
    uRigidColor: { value: new THREE.Color('#132240') }, // Rich deep Swiss surgical navy
    uLockPulseColor: { value: new THREE.Color('#47b2ff') }, // Electric sapphire compression wave
    uUnlockPulseColor: { value: new THREE.Color('#ff7961') },
  };

  const shaftMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    map: braidAoMap,
    metalness: 0.18,
    roughness: 0.42,
    bumpMap: braidBump,
    bumpScale: 0.011,
    roughnessMap: braidRough,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
    transparent: true,
    opacity: 1.0,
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
        // Wave travels from 0 (handle exit) -> 1 (distal tip)
        float wavePassed = smoothstep(uLockWave + 0.075, uLockWave - 0.075, vShaftT);
        vLocalRigid = mix(wavePassed, 1.0 - wavePassed, uIsUnlocking);
        float waveActive = smoothstep(-0.24, -0.04, uLockWave) * (1.0 - smoothstep(1.06, 1.28, uLockWave));
        vLocalRigid = mix(uRigidBase, vLocalRigid, waveActive);

        // Tactile braided micro-cinch pinch right as the locking wave sweeps past
        float distToWave = abs(vShaftT - uLockWave);
        vWavePulse = exp(-pow(distToWave / 0.075, 2.0)) * waveActive;
        float cinch = -0.0055 * vWavePulse * (1.0 - uIsUnlocking * 0.5);
        transformed += normal * cinch;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uSoftColor;
        uniform vec3 uRigidColor;
        uniform vec3 uLockPulseColor;
        uniform vec3 uUnlockPulseColor;
        uniform float uXray;
        uniform float uIsUnlocking;
        varying float vShaftT;
        varying float vWavePulse;
        varying float vLocalRigid;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 baseCol = mix(uSoftColor, uRigidColor, vLocalRigid);
        vec3 xrayGlass = vec3(0.55, 0.72, 0.90);
        diffuseColor.rgb *= mix(baseCol, xrayGlass, uXray * 0.75);`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        // Rigid navy has sleek anodized sheen without washing out to white
        roughnessFactor = mix(roughnessFactor * 1.15, roughnessFactor * 0.78, vLocalRigid);`
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
        // Controlled metalness keeps surgical navy dark, deep, and ultra-premium
        metalnessFactor = mix(0.04, 0.30, vLocalRigid);`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec3 pulseTint = mix(uLockPulseColor, uUnlockPulseColor, uIsUnlocking);
        float fresnel = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.5);
        // Unmistakable luminous compression pulse band racing down the shaft!
        totalEmissiveRadiance += pulseTint * vWavePulse * 3.4;
        totalEmissiveRadiance += vec3(0.32, 0.62, 0.96) * fresnel * uXray * 0.55;
        totalEmissiveRadiance += vec3(0.30, 0.06, 0.04) * fresnel * (1.0 - vLocalRigid) * (1.0 - uXray) * 0.18;`
      )
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
        if (uXray > 0.01) {
          float fres = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.1);
          float glassAlpha = mix(0.10, 0.64, fres);
          gl_FragColor.a = mix(1.0, glassAlpha, uXray);
        }`
      );
  };

  const shaftMesh = new THREE.Mesh(shaftGeo, shaftMat);
  shaftMesh.castShadow = true;
  shaftMesh.receiveShadow = true;
  shaftMesh.renderOrder = 2;
  group.add(shaftMesh);

  // =========================================================================
  // 1B. PHYSICAL TRAVELING STIFFNESS-WAVE HALO RING (Makes Beat 2 iconic!)
  // =========================================================================
  const waveRingGroup = new THREE.Group();
  waveRingGroup.visible = false;
  group.add(waveRingGroup);

  const waveRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#5ec4ff').multiplyScalar(2.4),
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const waveCoreRing = new THREE.Mesh(
    new THREE.TorusGeometry(SHAFT_RADIUS * 1.42, 0.0085, 14, 40),
    waveRingMat
  );
  waveRingGroup.add(waveCoreRing);

  const waveOuterMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#3e9bff').multiplyScalar(1.5),
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const waveOuterRing = new THREE.Mesh(
    new THREE.TorusGeometry(SHAFT_RADIUS * 2.15, 0.0045, 12, 40),
    waveOuterMat
  );
  waveRingGroup.add(waveOuterRing);

  // =========================================================================
  // 2. INTERNAL WORKING CHANNEL CATHETER (Emerald-Mint Flexible Tool Lumen)
  // =========================================================================
  const chVertCount = (CHANNEL_AXIAL + 1) * (CHANNEL_RADIAL + 1);
  const chPos = new Float32Array(chVertCount * 3);
  const chNorm = new Float32Array(chVertCount * 3);
  const chIndices: number[] = [];
  for (let i = 0; i < CHANNEL_AXIAL; i++) {
    for (let j = 0; j < CHANNEL_RADIAL; j++) {
      const a = i * (CHANNEL_RADIAL + 1) + j;
      const b = (i + 1) * (CHANNEL_RADIAL + 1) + j;
      const c = (i + 1) * (CHANNEL_RADIAL + 1) + (j + 1);
      const d = i * (CHANNEL_RADIAL + 1) + (j + 1);
      chIndices.push(a, b, d);
      chIndices.push(b, c, d);
    }
  }
  const channelGeo = new THREE.BufferGeometry();
  channelGeo.setAttribute('position', new THREE.BufferAttribute(chPos, 3));
  channelGeo.setAttribute('normal', new THREE.BufferAttribute(chNorm, 3));
  channelGeo.setIndex(chIndices);

  const channelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0fd49c'),
    emissive: new THREE.Color('#099e72'),
    emissiveIntensity: 0.45,
    metalness: 0.12,
    roughness: 0.25,
    clearcoat: 0.75,
    clearcoatRoughness: 0.14,
  });

  const channelMesh = new THREE.Mesh(channelGeo, channelMat);
  channelMesh.visible = false;
  channelMesh.renderOrder = 1;
  group.add(channelMesh);

  // Sleek anodized emerald catheter insertion hub at the outer feed end
  const feedHubGroup = new THREE.Group();
  feedHubGroup.visible = false;
  group.add(feedHubGroup);

  const feedHubBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.026, 0.12, 24),
    new THREE.MeshPhysicalMaterial({
      color: '#12c490',
      metalness: 0.35,
      roughness: 0.28,
      clearcoat: 0.6,
    })
  );
  feedHubBody.rotation.x = Math.PI / 2;
  feedHubGroup.add(feedHubBody);

  // =========================================================================
  // 3. PRECISION MACHINED TITANIUM DISTAL TIP + SAPPHIRE OPTICS + DUAL LEDs
  // =========================================================================
  const tipGroup = new THREE.Group();
  tipGroup.name = 'DistalTip';
  group.add(tipGroup);

  const tipRadius = SHAFT_RADIUS * 1.07; // 0.0535

  // Satin gunmetal-titanium (high contrast in dark macro studio, NEVER blows out white!)
  const tipTitaniumMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#8e9cb0'),
    metalness: 0.82,
    roughness: 0.26,
    roughnessMap: brushedRough,
    bumpMap: brushedBump,
    bumpScale: 0.0025,
    clearcoat: 0.22,
  });

  const tipDarkCollarMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#142038'),
    metalness: 0.55,
    roughness: 0.30,
  });

  const tipProfile = [
    new THREE.Vector2(SHAFT_RADIUS * 0.98, -0.025),
    new THREE.Vector2(tipRadius, 0.0),
    new THREE.Vector2(tipRadius, 0.095),
    new THREE.Vector2(tipRadius * 0.91, 0.110),
    new THREE.Vector2(tipRadius * 0.85, 0.110),
    new THREE.Vector2(tipRadius * 0.85, 0.100),
    new THREE.Vector2(0.0, 0.100),
  ];
  const tipCapGeo = new THREE.LatheGeometry(tipProfile, 44);
  tipCapGeo.rotateX(Math.PI / 2);
  const tipCapMesh = new THREE.Mesh(tipCapGeo, tipTitaniumMat);
  tipGroup.add(tipCapMesh);

  // Dark machined accent collar groove
  const tipGroove = new THREE.Mesh(
    new THREE.TorusGeometry(tipRadius * 0.995, 0.0052, 12, 36),
    tipDarkCollarMat
  );
  tipGroove.position.z = 0.024;
  tipGroup.add(tipGroove);

  // Dark brushed anodized tip face plate so sapphire lens, gold LEDs & bore POP with contrast!
  const tipFacePlate = new THREE.Mesh(
    new THREE.CircleGeometry(tipRadius * 0.86, 40),
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#25344f'),
      metalness: 0.62,
      roughness: 0.32,
    })
  );
  tipFacePlate.position.z = 0.101;
  tipGroup.add(tipFacePlate);

  // --- Micro-Camera Optics Assembly (upper center, y = +0.018) ---
  const camOuterRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.0125, 0.0022, 14, 28),
    tipTitaniumMat
  );
  camOuterRing.position.set(0, 0.018, 0.104);
  tipGroup.add(camOuterRing);

  const camBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.006, 28),
    tipDarkCollarMat
  );
  camBezel.rotation.x = Math.PI / 2;
  camBezel.position.set(0, 0.018, 0.102);
  tipGroup.add(camBezel);

  // Deep sapphire multi-coated optical dome lens
  const sapphireLensMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#050d1f'),
    emissive: new THREE.Color('#163b7a'),
    emissiveIntensity: 0.45,
    metalness: 0.15,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    iridescence: 1.0,
    iridescenceIOR: 1.48,
  });
  const camLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.0098, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55),
    sapphireLensMat
  );
  camLens.rotation.x = Math.PI / 2;
  camLens.scale.set(1, 1, 0.55);
  camLens.position.set(0, 0.018, 0.1045);
  tipGroup.add(camLens);

  // Crisp optical AR-coating specular highlight inside sapphire lens
  const lensGlint = new THREE.Mesh(
    new THREE.CircleGeometry(0.0032, 16),
    new THREE.MeshBasicMaterial({ color: '#78c6ff', transparent: true, opacity: 0.85 })
  );
  lensGlint.position.set(-0.0028, 0.0205, 0.1105);
  tipGroup.add(lensGlint);

  // --- Dual High-CRI Micro-LED Emitters (crisp distinct warm-gold squares, NEVER blown into a blob) ---
  const ledDieMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffd878'),
    emissive: new THREE.Color('#ffda7a'),
    emissiveIntensity: 0.3,
    roughness: 0.18,
  });

  const ledOffsets = [-0.0215, 0.0215];
  ledOffsets.forEach((lx) => {
    const ledFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.0125, 0.0145, 0.0055),
      tipTitaniumMat
    );
    ledFrame.position.set(lx, 0.017, 0.102);
    tipGroup.add(ledFrame);

    const ledDie = new THREE.Mesh(
      new THREE.BoxGeometry(0.009, 0.011, 0.005),
      ledDieMat
    );
    ledDie.position.set(lx, 0.017, 0.1045);
    tipGroup.add(ledDie);
  });

  // Refined Volumetric LED Light Cone (soft atmospheric glow, does not obscure tip face!)
  const coneLength = 0.62;
  const coneGeo = new THREE.CylinderGeometry(0.024, 0.24, coneLength, 36, 1, true);
  coneGeo.translate(0, -coneLength / 2, 0);
  coneGeo.rotateX(-Math.PI / 2);

  const ledConeUniforms = {
    uIntensity: { value: 0.0 },
    uColor: { value: new THREE.Color('#ffefc4') },
  };
  const ledConeMat = new THREE.ShaderMaterial({
    uniforms: ledConeUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalDir = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uIntensity;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      void main() {
        // Starts gently ~8% past tip face so camera lens & LEDs remain 100% razor-sharp!
        float startFade = smoothstep(0.98, 0.80, vUv.y);
        float farFade = pow(vUv.y, 1.75) * smoothstep(0.0, 0.22, vUv.y);
        float edgeSoft = pow(abs(dot(vNormalDir, vViewDir)), 1.6);
        float alpha = startFade * farFade * edgeSoft * uIntensity * 0.26;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
  const ledConeMesh = new THREE.Mesh(coneGeo, ledConeMat);
  ledConeMesh.position.set(0, 0.017, 0.118);
  ledConeMesh.visible = false;
  ledConeMesh.renderOrder = 10;
  tipGroup.add(ledConeMesh);

  // Subtle forward point light (far enough forward that it kisses tools without washing out tip!)
  const tipSpotLight = new THREE.PointLight('#ffecc4', 0, 1.1, 2);
  tipSpotLight.position.set(0, 0.03, 0.34);
  tipGroup.add(tipSpotLight);

  // --- Working Channel Exit Bore (lower center, y = -0.017) ---
  const channelExitY = -0.017;
  const boreRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.0195, 0.0032, 14, 28),
    tipTitaniumMat
  );
  boreRim.position.set(0, channelExitY, 0.103);
  tipGroup.add(boreRim);

  const boreHole = new THREE.Mesh(
    new THREE.CircleGeometry(0.018, 24),
    new THREE.MeshBasicMaterial({ color: '#050912' })
  );
  boreHole.position.set(0, channelExitY, 0.102);
  tipGroup.add(boreHole);

  // =========================================================================
  // 4. ARTICULATED SURGICAL TOOLS (High-Contrast Surgical Gunmetal & Steel)
  // =========================================================================

  // --- Tool A: Precision Micro-Grasper Forceps ---
  const grasperGroup = new THREE.Group();
  grasperGroup.position.set(0, channelExitY, 0.09);
  // Rotate 90deg around Z so the serrated alligator jaws swing WIDE LEFT/RIGHT across the macro camera!
  grasperGroup.rotation.z = Math.PI / 2;
  grasperGroup.visible = false;
  tipGroup.add(grasperGroup);

  // Brushed surgical steel with realistic mid-dark metallic contrast (never blown out!)
  const surgicalSteelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#97a7bc'),
    metalness: 0.86,
    roughness: 0.22,
    roughnessMap: brushedRough,
    clearcoat: 0.25,
  });

  const clevisDarkMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1d2d4a'),
    metalness: 0.65,
    roughness: 0.28,
  });

  const grasperStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.24, 20),
    clevisDarkMat
  );
  grasperStem.rotation.x = Math.PI / 2;
  grasperStem.position.z = 0.03;
  grasperGroup.add(grasperStem);

  const clevis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0155, 0.0135, 0.048, 20),
    clevisDarkMat
  );
  clevis.rotation.x = Math.PI / 2;
  clevis.position.z = 0.155;
  grasperGroup.add(clevis);

  const pivotPin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0052, 0.0052, 0.036, 14),
    surgicalSteelMat
  );
  pivotPin.rotation.z = Math.PI / 2;
  pivotPin.position.z = 0.174;
  grasperGroup.add(pivotPin);

  // Sculpted alligator micro-grasper jaw with crisp serrated surgical teeth!
  const buildSerratedJawGeo = (flip: number) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    // Serrated gripping inner edge (5 micro teeth)
    const teeth = 5;
    for (let k = 0; k < teeth; k++) {
      const xStart = 0.018 + k * 0.018;
      s.lineTo(xStart, 0.001 * flip);
      s.lineTo(xStart + 0.009, 0.0065 * flip);
      s.lineTo(xStart + 0.016, 0.0015 * flip);
    }
    // Rounded atraumatic surgical tip & outer spine
    s.quadraticCurveTo(0.128, 0.004 * flip, 0.124, 0.020 * flip);
    s.quadraticCurveTo(0.082, 0.030 * flip, 0.026, 0.022 * flip);
    s.lineTo(0, 0.015 * flip);
    s.closePath();

    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.0024,
      bevelSize: 0.0020,
      bevelSegments: 2,
    });
    g.translate(0, 0, -0.008);
    g.rotateY(-Math.PI / 2);
    return g;
  };

  const upperJawPivot = new THREE.Group();
  upperJawPivot.position.set(0, 0.002, 0.174);
  upperJawPivot.add(new THREE.Mesh(buildSerratedJawGeo(1), surgicalSteelMat));
  grasperGroup.add(upperJawPivot);

  const lowerJawPivot = new THREE.Group();
  lowerJawPivot.position.set(0, -0.002, 0.174);
  lowerJawPivot.add(new THREE.Mesh(buildSerratedJawGeo(-1), surgicalSteelMat));
  grasperGroup.add(lowerJawPivot);

  // --- Tool B: Optical Surgical Laser Fiber & Crimson Beam ---
  const laserGroup = new THREE.Group();
  laserGroup.position.set(0, channelExitY, 0.09);
  laserGroup.visible = false;
  tipGroup.add(laserGroup);

  const fiberJacket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0095, 0.0095, 0.22, 18),
    channelMat
  );
  fiberJacket.rotation.x = Math.PI / 2;
  fiberJacket.position.z = 0.04;
  laserGroup.add(fiberJacket);

  const fiberFerrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.007, 0.0095, 0.042, 18),
    clevisDarkMat
  );
  fiberFerrule.rotation.x = Math.PI / 2;
  fiberFerrule.position.z = 0.165;
  laserGroup.add(fiberFerrule);

  const fiberGlassTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0044, 0.0044, 0.032, 14),
    new THREE.MeshStandardMaterial({
      color: '#ff6b7d',
      emissive: '#ff1f3d',
      emissiveIntensity: 2.2,
      roughness: 0.1,
    })
  );
  fiberGlassTip.rotation.x = Math.PI / 2;
  fiberGlassTip.position.z = 0.198;
  laserGroup.add(fiberGlassTip);

  const laserBeamGroup = new THREE.Group();
  laserBeamGroup.position.z = 0.210;
  laserGroup.add(laserBeamGroup);

  const laserLen = 0.25;
  // Crisp white-crimson core
  const laserCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0024, 0.0024, laserLen, 12),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffdce2').multiplyScalar(2.4),
    })
  );
  laserCore.rotation.x = Math.PI / 2;
  laserCore.position.z = laserLen / 2;
  laserBeamGroup.add(laserCore);

  // Deep crimson volumetric beam halo
  const laserHalo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.007, 0.0115, laserLen, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ff1738').multiplyScalar(2.1),
      transparent: true,
      opacity: 0.60,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  laserHalo.rotation.x = Math.PI / 2;
  laserHalo.position.z = laserLen / 2;
  laserBeamGroup.add(laserHalo);

  // Glowing 3D crimson impact energy spot (cross-planes + bright core sphere so visible from ANY angle!)
  const spotUniforms = {
    uPower: { value: 0.0 },
    uTime: { value: 0.0 },
  };
  const spotShaderMat = new THREE.ShaderMaterial({
    uniforms: spotUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uPower;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float core = exp(-d * d * 22.0) * 2.1;
        float glow = exp(-d * d * 3.6) * 0.92;
        float ring = exp(-pow((d - (0.32 + 0.05 * sin(uTime * 8.0))) / 0.06, 2.0)) * 0.45;
        vec3 col = mix(vec3(1.0, 0.08, 0.22), vec3(1.0, 0.92, 0.94), clamp(core, 0.0, 1.0));
        float alpha = clamp((core + glow + ring) * uPower * smoothstep(1.0, 0.5, d), 0.0, 1.0);
        gl_FragColor = vec4(col * 1.55, alpha);
      }
    `,
  });
  const laserSpot = new THREE.Group();
  laserSpot.position.z = laserLen;
  const spotPlaneA = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), spotShaderMat);
  const spotPlaneB = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), spotShaderMat);
  spotPlaneB.rotation.y = Math.PI / 2;
  const spotPlaneC = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), spotShaderMat);
  spotPlaneC.rotation.x = Math.PI / 2;
  spotPlaneA.renderOrder = 12;
  spotPlaneB.renderOrder = 12;
  spotPlaneC.renderOrder = 12;
  laserSpot.add(spotPlaneA, spotPlaneB, spotPlaneC);
  laserBeamGroup.add(laserSpot);

  const laserLight = new THREE.PointLight('#ff1f42', 0, 0.75, 2);
  laserLight.position.z = laserLen - 0.03;
  laserBeamGroup.add(laserLight);

  // =========================================================================
  // 5. SLEEK KINETIC COMPLIANCE PROBE & RIGIDITY STABILITY HALO
  // =========================================================================
  const complianceGroup = new THREE.Group();
  complianceGroup.visible = false;
  group.add(complianceGroup);

  const probeRingMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ef5446'),
    emissive: new THREE.Color('#ef5446'),
    emissiveIntensity: 0.45,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const probeOuterRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, 0.009, 16, 48),
    probeRingMat
  );
  complianceGroup.add(probeOuterRing);

  const probeDiscMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    roughness: 0.1,
    metalness: 0.0,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const probeDisc = new THREE.Mesh(new THREE.CircleGeometry(0.105, 36), probeDiscMat);
  complianceGroup.add(probeDisc);

  const stabilityGroup = new THREE.Group();
  stabilityGroup.visible = false;
  tipGroup.add(stabilityGroup);

  const stabMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#3b7aff'),
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const stabRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.004, 12, 48), stabMat);
  stabRing.position.z = 0.05;
  stabilityGroup.add(stabRing);

  for (let k = 0; k < 4; k++) {
    const angle = (k * Math.PI) / 2;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.0042, 0.0042), stabMat);
    tick.position.set(Math.cos(angle) * 0.128, Math.sin(angle) * 0.128, 0.05);
    tick.rotation.z = angle;
    stabilityGroup.add(tick);
  }

  // =========================================================================
  // 6. PARALLEL-TRANSPORT (BISHOP FRAME) UPDATE HELPERS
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
  const tipWorldNormal = new THREE.Vector3(1, 0, 0);
  const tipWorldBinormal = new THREE.Vector3(0, 0, 1);
  const midWorldPosition = new THREE.Vector3();

  const tmpVecA = new THREE.Vector3();
  const tmpVecB = new THREE.Vector3();
  const tmpAxis = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tipBasisMat = new THREE.Matrix4();
  const waveBasisMat = new THREE.Matrix4();

  const chPts: THREE.Vector3[] = Array.from({ length: CHANNEL_AXIAL + 1 }, () => new THREE.Vector3());
  const chTan: THREE.Vector3[] = Array.from({ length: CHANNEL_AXIAL + 1 }, () => new THREE.Vector3());

  function writeTubeMesh(
    pts: THREE.Vector3[],
    tans: THREE.Vector3[],
    axialSegs: number,
    radialSegs: number,
    radius: number,
    posArr: Float32Array,
    normArr: Float32Array,
    initN: THREE.Vector3,
    outN?: THREE.Vector3[],
    outB?: THREE.Vector3[]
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

      if (outN) outN[i].copy(curN);
      if (outB) outB[i].copy(curB);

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

    updateShaftGeometry(
      controlPointsLocal,
      portMouthLocal,
      portDirLocal,
      portJunctionLocal,
      toolInsertProgress
    ) {
      const curve = new THREE.CatmullRomCurve3(controlPointsLocal, false, 'centripetal', 0.5);

      for (let i = 0; i <= AXIAL_SEGMENTS; i++) {
        curve.getPoint(i / AXIAL_SEGMENTS, sampledPoints[i]);
      }

      for (let i = 0; i <= AXIAL_SEGMENTS; i++) {
        if (i === 0) {
          tangents[i].subVectors(sampledPoints[1], sampledPoints[0]).normalize();
        } else if (i === AXIAL_SEGMENTS) {
          tangents[i].subVectors(sampledPoints[i], sampledPoints[i - 1]).normalize();
        } else {
          tangents[i].subVectors(sampledPoints[i + 1], sampledPoints[i - 1]).normalize();
        }
      }

      writeTubeMesh(
        sampledPoints,
        tangents,
        AXIAL_SEGMENTS,
        RADIAL_SEGMENTS,
        SHAFT_RADIUS,
        positions,
        normals,
        new THREE.Vector3(0, 0, 1),
        frameN,
        frameB
      );

      (shaftGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (shaftGeo.attributes.normal as THREE.BufferAttribute).needsUpdate = true;
      shaftGeo.computeBoundingSphere();

      // Orient & place the distal tip at the exact end of the shaft
      const last = AXIAL_SEGMENTS;
      const tipP = sampledPoints[last];
      const tipT = tangents[last];
      const tipN = frameN[last];
      const tipB = frameB[last];

      tipGroup.position.copy(tipP);
      tipBasisMat.makeBasis(tipB, tipN, tipT);
      tipGroup.quaternion.setFromRotationMatrix(tipBasisMat);

      // Update traveling stiffness-wave 3D collar ring if currently sweeping down shaft!
      const lw = shaftUniforms.uLockWave.value;
      if (lw >= 0.0 && lw <= 1.0) {
        const fi = lw * AXIAL_SEGMENTS;
        const idx0 = Math.min(AXIAL_SEGMENTS - 1, Math.floor(fi));
        const frac = fi - idx0;
        const wp = tmpVecA.copy(sampledPoints[idx0]).lerp(sampledPoints[idx0 + 1], frac);
        waveRingGroup.position.copy(wp);
        waveBasisMat.makeBasis(frameB[idx0], frameN[idx0], tangents[idx0]);
        waveRingGroup.quaternion.setFromRotationMatrix(waveBasisMat);
        waveRingGroup.visible = true;
        const isUnl = shaftUniforms.uIsUnlocking.value > 0.5;
        waveRingMat.color
          .set(isUnl ? '#ff8b73' : '#5ec4ff')
          .multiplyScalar(2.4);
        waveOuterMat.color
          .set(isUnl ? '#ff5f47' : '#3e9bff')
          .multiplyScalar(1.5);
        const edgeFade = Math.sin(lw * Math.PI);
        waveRingMat.opacity = 0.92 * Math.min(1, edgeFade * 2.5);
        waveOuterMat.opacity = 0.5 * Math.min(1, edgeFade * 2.5);
      } else {
        waveRingGroup.visible = false;
      }

      // Export world-space tip frame
      group.updateWorldMatrix(true, false);
      tipWorldPosition.copy(tipP).applyMatrix4(group.matrixWorld);
      midWorldPosition
        .copy(sampledPoints[Math.floor(AXIAL_SEGMENTS * 0.48)])
        .applyMatrix4(group.matrixWorld);

      const rotMat = new THREE.Matrix3().setFromMatrix4(group.matrixWorld);
      tipWorldTangent.copy(tipT).applyMatrix3(rotMat).normalize();
      tipWorldNormal.copy(tipN).applyMatrix3(rotMat).normalize();
      tipWorldBinormal.copy(tipB).applyMatrix3(rotMat).normalize();

      // --- Update Internal Working Channel Emerald Catheter ---
      // Curves cleanly rightward & slightly downward so it NEVER crosses the top-right captions!
      if (toolInsertProgress <= 0.005) {
        channelMesh.visible = false;
        feedHubGroup.visible = false;
      } else {
        channelMesh.visible = true;
        feedHubGroup.visible = true;

        const feedExit1 = portMouthLocal.clone().addScaledVector(portDirLocal, 0.24);
        const feedArcMid = portMouthLocal.clone().add(new THREE.Vector3(0.48, 0.14, 0.04));
        const feedHubPos = portMouthLocal.clone().add(new THREE.Vector3(0.74, -0.14, 0.06));
        const insideHandle = portJunctionLocal.clone().add(new THREE.Vector3(0.03, 0.03, 0));
        const insideLower = new THREE.Vector3(0.01, 0.28, 0);

        // Place emerald hub cleanly at feed start
        feedHubGroup.position.copy(feedHubPos);
        const hubDir = tmpVecB.subVectors(feedArcMid, feedHubPos).normalize();
        feedHubGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), hubDir);

        const fullPathPts: THREE.Vector3[] = [
          feedHubPos,
          feedArcMid,
          feedExit1,
          portMouthLocal.clone(),
          insideHandle,
          insideLower,
        ];
        for (let i = 0; i <= AXIAL_SEGMENTS; i += 4) {
          fullPathPts.push(sampledPoints[i].clone());
        }
        fullPathPts.push(sampledPoints[AXIAL_SEGMENTS].clone());

        const chCurve = new THREE.CatmullRomCurve3(fullPathPts, false, 'centripetal', 0.5);
        const maxU = THREE.MathUtils.clamp(toolInsertProgress, 0.04, 1.0);

        for (let i = 0; i <= CHANNEL_AXIAL; i++) {
          const u = THREE.MathUtils.lerp(0.0, maxU, i / CHANNEL_AXIAL);
          chCurve.getPoint(u, chPts[i]);
        }
        for (let i = 0; i <= CHANNEL_AXIAL; i++) {
          if (i === 0) chTan[i].subVectors(chPts[1], chPts[0]).normalize();
          else if (i === CHANNEL_AXIAL) chTan[i].subVectors(chPts[i], chPts[i - 1]).normalize();
          else chTan[i].subVectors(chPts[i + 1], chPts[i - 1]).normalize();
        }

        writeTubeMesh(
          chPts,
          chTan,
          CHANNEL_AXIAL,
          CHANNEL_RADIAL,
          CHANNEL_RADIUS,
          chPos,
          chNorm,
          new THREE.Vector3(0, 0, 1)
        );
        (channelGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
        (channelGeo.attributes.normal as THREE.BufferAttribute).needsUpdate = true;
        channelGeo.computeBoundingSphere();
      }
    },

    setShaderState({ lockWave, rigidState, isUnlocking, xray, time }) {
      shaftUniforms.uLockWave.value = lockWave;
      shaftUniforms.uRigidBase.value = rigidState;
      shaftUniforms.uIsUnlocking.value = isUnlocking ? 1.0 : 0.0;
      shaftUniforms.uXray.value = xray;
      shaftUniforms.uTime.value = time;
      spotUniforms.uTime.value = time;
      shaftMat.depthWrite = xray < 0.25;
    },

    setTipOptics(ledIntensity: number) {
      const clamped = THREE.MathUtils.clamp(ledIntensity, 0, 1);
      // Controlled warm-gold LED luminance so both emitters stay sharp and separate
      ledDieMat.emissiveIntensity = 0.25 + clamped * 1.95;
      ledConeUniforms.uIntensity.value = clamped;
      ledConeMesh.visible = clamped > 0.01;
      tipSpotLight.intensity = clamped * 0.48;
      sapphireLensMat.emissiveIntensity = 0.35 + clamped * 0.55;
    },

    setActiveTool(tool: ActiveTool, extendProgress: number, actionAmount: number) {
      const ext = THREE.MathUtils.clamp(extendProgress, 0, 1);
      const act = THREE.MathUtils.clamp(actionAmount, 0, 1);

      if (tool === 'grasper' && ext > 0.01) {
        grasperGroup.visible = true;
        laserGroup.visible = false;
        grasperGroup.position.z = THREE.MathUtils.lerp(-0.11, 0.09, ext);
        const jawAngle = act * 0.72; // wide, super-readable ~82deg surgical jaw opening!
        upperJawPivot.rotation.x = -jawAngle;
        lowerJawPivot.rotation.x = jawAngle;
        laserLight.intensity = 0;
        spotUniforms.uPower.value = 0;
      } else if (tool === 'laser' && ext > 0.01) {
        grasperGroup.visible = false;
        laserGroup.visible = true;
        laserGroup.position.z = THREE.MathUtils.lerp(-0.12, 0.088, ext);
        const beamVisible = act > 0.02;
        laserBeamGroup.visible = beamVisible;
        laserBeamGroup.scale.set(1, 1, Math.max(0.01, Math.min(1, act * 1.6)));
        spotUniforms.uPower.value = act;
        laserLight.intensity = act * 1.65;
      } else {
        grasperGroup.visible = false;
        laserGroup.visible = false;
        laserLight.intensity = 0;
        spotUniforms.uPower.value = 0;
      }
    },

    setComplianceProbe(visible: number, localPos: THREE.Vector3, pushDir: THREE.Vector3) {
      const v = THREE.MathUtils.clamp(visible, 0, 1);
      complianceGroup.visible = v > 0.01;
      if (!complianceGroup.visible) return;
      complianceGroup.position.copy(localPos);
      tmpVecA.copy(pushDir).normalize();
      tmpVecB.set(0, 0, 1);
      complianceGroup.quaternion.setFromUnitVectors(tmpVecB, tmpVecA);
      complianceGroup.scale.setScalar(0.85 + 0.2 * v);
      probeRingMat.opacity = v * 0.72;
      probeDiscMat.opacity = v * 0.2;
    },

    setStabilityHalo(visible: number) {
      const v = THREE.MathUtils.clamp(visible, 0, 1);
      stabilityGroup.visible = v > 0.01;
      if (!stabilityGroup.visible) return;
      stabMat.opacity = v * 0.65;
      stabilityGroup.rotation.z += 0.012;
      stabilityGroup.scale.setScalar(0.8 + 0.2 * v);
    },

    getShaftHitPoint(raycaster: THREE.Raycaster) {
      const hits = raycaster.intersectObject(shaftMesh, false);
      if (hits.length === 0) return null;
      const hit = hits[0];
      const t = hit.uv ? hit.uv.y : 0.5;
      return { t, point: hit.point.clone() };
    },

    dispose() {
      braidAoMap.dispose();
      braidBump.dispose();
      braidRough.dispose();
      brushedRough.dispose();
      brushedBump.dispose();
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
