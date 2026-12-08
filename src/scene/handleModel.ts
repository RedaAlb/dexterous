import * as THREE from 'three';
import { createBrushedMetalMaps, createKnurlBumpMap } from './studioEnv';

export interface EndoscopeHandleAPI {
  group: THREE.Group;
  portMouthLocal: THREE.Vector3;
  portDirLocal: THREE.Vector3;
  portJunctionLocal: THREE.Vector3;
  setTriggerPull: (amount: number) => void; // 0 = open, 1 = squeezed flush
  setDialAngle: (radians: number) => void;
  setStatusColor: (rigidMix: number, pulseIntensity: number) => void;
  setXray: (amount: number) => void; // 0 = solid, 1 = translucent cutaway
  dispose: () => void;
}

/**
 * Builds an industrial-design-grade 3D Variable Stiffness ENTscope handle
 * echoing the iconic silhouette from Dexterous Endoscopes' wire animation:
 * - Knurled brushed titanium steering dial at top
 * - 360-degree status LED indicator collar (coral <-> surgical sapphire)
 * - Sculpted ergonomic pearl-matte housing with chamfered dark navy inlays
 * - CNC-machined D-loop stiffness trigger on dual stainless slide pins
 * - Angled Luer-style working-channel biopsy port on lower right (+X)
 * - Ribbed dark titanium & elastomer strain-relief collar at y = 0
 */
export function createEndoscopeHandle(): EndoscopeHandleAPI {
  const group = new THREE.Group();
  group.name = 'ENTscopeHandle';

  const { roughnessMap: brushedRough, bumpMap: brushedBump } = createBrushedMetalMaps();
  const knurlBump = createKnurlBumpMap();

  // --- Shared Industrial Medical Materials ---
  // 1. Matte Pearl-Titanium / Surgical Anodized Polymer Housing
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#cfd8e4'),
    metalness: 0.22,
    roughness: 0.38,
    roughnessMap: brushedRough,
    bumpMap: brushedBump,
    bumpScale: 0.003,
    clearcoat: 0.28,
    clearcoatRoughness: 0.28,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  // Lower body shell that turns frosted translucent during X-Ray Working Channel beat
  const lowerBodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#cfd8e4'),
    metalness: 0.22,
    roughness: 0.36,
    roughnessMap: brushedRough,
    bumpMap: brushedBump,
    bumpScale: 0.003,
    clearcoat: 0.34,
    clearcoatRoughness: 0.24,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  // 2. Machined Brushed Medical Titanium
  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#9eacc0'),
    metalness: 0.85,
    roughness: 0.24,
    roughnessMap: brushedRough,
    bumpMap: brushedBump,
    bumpScale: 0.0045,
    clearcoat: 0.16,
    clearcoatRoughness: 0.22,
  });

  // 3. Dark Anodized Surgical Navy Accent (#1B2845)
  const darkNavyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1c2c4a'),
    metalness: 0.55,
    roughness: 0.32,
    clearcoat: 0.3,
    clearcoatRoughness: 0.25,
  });

  // 4. Matte Silicone Grip / Seal Elastomer
  const elastomerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#283650'),
    metalness: 0.05,
    roughness: 0.68,
    clearcoat: 0.08,
  });

  // 5. Knurled Control Dial Titanium
  const knurlMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#cfd8e4'),
    metalness: 0.86,
    roughness: 0.26,
    bumpMap: knurlBump,
    bumpScale: 0.018,
  });

  // 6. Status LED Ring Material
  const statusLedMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ff6a5b'),
    emissive: new THREE.Color('#ff5d4d'),
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.1,
  });

  // 7. Chrome Trigger Guide Pins
  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#eef3f9'),
    metalness: 0.96,
    roughness: 0.1,
  });

  // --- 1. Upper Sculpted Ergonomic Body (y = 1.02 .. 2.28) ---
  const upperProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.152, 1.02),
    new THREE.Vector2(0.165, 1.28),
    new THREE.Vector2(0.184, 1.56),
    new THREE.Vector2(0.194, 1.80),
    new THREE.Vector2(0.188, 1.96),
    new THREE.Vector2(0.164, 2.08),
    new THREE.Vector2(0.156, 2.22),
    new THREE.Vector2(0.145, 2.26),
    new THREE.Vector2(0.0, 2.26),
  ];
  const upperGeo = new THREE.LatheGeometry(upperProfile, 48);
  // Subtle ergonomic oval cross-section (slightly wider in X than Z)
  upperGeo.scale(1.06, 1.0, 0.92);
  const upperBody = new THREE.Mesh(upperGeo, bodyMat);
  upperBody.castShadow = true;
  upperBody.receiveShadow = true;
  group.add(upperBody);

  // --- 2. Lower Tapered Body (y = 0.24 .. 1.04) - supports X-Ray translucency ---
  const lowerProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.098, 0.24),
    new THREE.Vector2(0.114, 0.44),
    new THREE.Vector2(0.132, 0.68),
    new THREE.Vector2(0.146, 0.88),
    new THREE.Vector2(0.153, 1.03),
  ];
  const lowerGeo = new THREE.LatheGeometry(lowerProfile, 48);
  lowerGeo.scale(1.06, 1.0, 0.92);
  const lowerBody = new THREE.Mesh(lowerGeo, lowerBodyMat);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  group.add(lowerBody);

  // Subtle machined titanium parting ring between upper & lower body
  const midRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.156, 0.0085, 16, 48),
    titaniumMat
  );
  midRing.rotation.x = Math.PI / 2;
  midRing.scale.set(1.06, 0.92, 1.0);
  midRing.position.y = 1.025;
  group.add(midRing);

  // --- 3. Sculpted Ergonomic Dark Navy Grip Spine (-X side inlay) ---
  const gripShape = new THREE.Shape();
  gripShape.moveTo(-0.04, 0);
  gripShape.quadraticCurveTo(-0.06, 0.35, -0.045, 0.72);
  gripShape.quadraticCurveTo(0, 0.78, 0.045, 0.72);
  gripShape.quadraticCurveTo(0.06, 0.35, 0.04, 0);
  gripShape.closePath();

  const gripGeo = new THREE.ExtrudeGeometry(gripShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 4,
  });
  gripGeo.center();
  const gripInlay = new THREE.Mesh(gripGeo, elastomerMat);
  gripInlay.position.set(-0.184, 1.58, 0);
  gripInlay.rotation.y = Math.PI / 2;
  gripInlay.rotation.z = -0.06;
  group.add(gripInlay);

  // Precision tactile ribs on the front/back faces of the handle
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.007, 0.075, 6, 12),
      darkNavyMat
    );
    rib.rotation.z = Math.PI / 2;
    rib.position.set(-0.03, 1.24 + i * 0.068, 0.166 - i * 0.002);
    group.add(rib);

    const ribBack = rib.clone();
    ribBack.position.z = -rib.position.z;
    group.add(ribBack);
  }

  // --- 4. 360-Degree Status LED Ring & Upper Titanium Collar (y = 2.08..2.32) ---
  const collarRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.168, 0.175, 0.06, 48),
    darkNavyMat
  );
  collarRing.scale.set(1.04, 1.0, 0.94);
  collarRing.position.y = 2.12;
  group.add(collarRing);

  const ledTorus = new THREE.Mesh(
    new THREE.TorusGeometry(0.162, 0.0125, 16, 64),
    statusLedMat
  );
  ledTorus.rotation.x = Math.PI / 2;
  ledTorus.scale.set(1.04, 0.94, 1.0);
  ledTorus.position.y = 2.155;
  group.add(ledTorus);

  // --- 5. Top Knurled Steering Control Cap (rotates in Beat 2) ---
  const dialGroup = new THREE.Group();
  dialGroup.position.y = 2.26;
  group.add(dialGroup);

  // Neck flange
  const dialNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.142, 0.08, 40),
    titaniumMat
  );
  dialNeck.position.y = 0.04;
  dialGroup.add(dialNeck);

  // Knurled main steering wheel cylinder
  const dialMain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.178, 0.178, 0.18, 56, 1, false),
    knurlMat
  );
  dialMain.position.y = 0.17;
  dialGroup.add(dialMain);

  // Chamfered brushed top cap
  const dialTopProfile = [
    new THREE.Vector2(0.178, 0.26),
    new THREE.Vector2(0.162, 0.295),
    new THREE.Vector2(0.11, 0.305),
    new THREE.Vector2(0.102, 0.292),
    new THREE.Vector2(0.0, 0.292),
  ];
  const dialTop = new THREE.Mesh(
    new THREE.LatheGeometry(dialTopProfile, 48),
    titaniumMat
  );
  dialGroup.add(dialTop);

  // Recessed dark navy optical cap center + alignment marker dot
  const dialCenter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.095, 0.015, 36),
    darkNavyMat
  );
  dialCenter.position.y = 0.292;
  dialGroup.add(dialCenter);

  const indexMarker = new THREE.Mesh(
    new THREE.SphereGeometry(0.015, 14, 14),
    statusLedMat
  );
  indexMarker.position.set(0.128, 0.298, 0);
  dialGroup.add(indexMarker);

  // --- 6. CNC-Machined D-Loop Stiffness Trigger (+X side, y = 1.46..2.02) ---
  // Stationary milled dark recessed trigger slot housing on the right side of the handle
  const pocketHousing = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.052, 0.44, 8, 18),
    darkNavyMat
  );
  pocketHousing.scale.set(0.65, 1.0, 1.12);
  pocketHousing.position.set(0.175, 1.73, 0);
  group.add(pocketHousing);

  // Moving trigger assembly
  const triggerGroup = new THREE.Group();
  const triggerOpenX = 0.195;
  const triggerClosedX = 0.082;
  triggerGroup.position.set(triggerOpenX, 1.73, 0);
  group.add(triggerGroup);

  // Sleek contoured D-loop outline via ExtrudeGeometry with rounded bevels
  const outerW = 0.245;
  const outerH = 0.46;
  const outerR = 0.095;
  const triggerShape = new THREE.Shape();
  triggerShape.moveTo(0, -outerH / 2);
  triggerShape.lineTo(outerW - outerR, -outerH / 2);
  triggerShape.absarc(outerW - outerR, -outerH / 2 + outerR, outerR, -Math.PI / 2, 0, false);
  triggerShape.lineTo(outerW, outerH / 2 - outerR);
  triggerShape.absarc(outerW - outerR, outerH / 2 - outerR, outerR, 0, Math.PI / 2, false);
  triggerShape.lineTo(0, outerH / 2);
  triggerShape.closePath();

  const innerPath = new THREE.Path();
  const padL = 0.052;
  const padR = 0.052;
  const padV = 0.058;
  const inR = 0.052;
  const x0 = padL;
  const x1 = outerW - padR;
  const y0 = -outerH / 2 + padV;
  const y1 = outerH / 2 - padV;
  innerPath.moveTo(x0, y0 + inR);
  innerPath.absarc(x0 + inR, y0 + inR, inR, Math.PI, Math.PI * 1.5, false);
  innerPath.lineTo(x1 - inR, y0);
  innerPath.absarc(x1 - inR, y0 + inR, inR, -Math.PI / 2, 0, false);
  innerPath.lineTo(x1, y1 - inR);
  innerPath.absarc(x1 - inR, y1 - inR, inR, 0, Math.PI / 2, false);
  innerPath.lineTo(x0 + inR, y1);
  innerPath.absarc(x0 + inR, y1 - inR, inR, Math.PI / 2, Math.PI, false);
  innerPath.closePath();
  triggerShape.holes.push(innerPath);

  const triggerGeo = new THREE.ExtrudeGeometry(triggerShape, {
    depth: 0.054,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: 6,
    curveSegments: 28,
  });
  triggerGeo.translate(0, 0, -0.027);

  const triggerMesh = new THREE.Mesh(triggerGeo, titaniumMat);
  triggerMesh.castShadow = true;
  triggerGroup.add(triggerMesh);

  // Subtle dark navy tactile finger pad on outer edge of trigger
  const fingerPad = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.016, 0.21, 6, 14),
    darkNavyMat
  );
  fingerPad.position.set(outerW + 0.004, 0, 0);
  triggerGroup.add(fingerPad);

  // Dual polished stainless slide guide pins connecting trigger into handle body
  const pinGeo = new THREE.CylinderGeometry(0.017, 0.017, 0.24, 18);
  pinGeo.rotateZ(Math.PI / 2);
  const topPin = new THREE.Mesh(pinGeo, chromeMat);
  topPin.position.set(-0.09, 0.165, 0);
  triggerGroup.add(topPin);

  const botPin = new THREE.Mesh(pinGeo, chromeMat);
  botPin.position.set(-0.09, -0.165, 0);
  triggerGroup.add(botPin);

  // --- 7. Angled Working-Channel Biopsy Port (lower +X side) ---
  const portJunctionLocal = new THREE.Vector3(0.0, 0.56, 0.0);
  const portDirLocal = new THREE.Vector3(0.62, 0.785, 0.0).normalize();
  const portLength = 0.45;
  const portMouthLocal = portJunctionLocal.clone().addScaledVector(portDirLocal, portLength);

  const portGroup = new THREE.Group();
  portGroup.position.copy(portJunctionLocal);
  portGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), portDirLocal);
  group.add(portGroup);

  // Tapered boss emerging cleanly from lower body
  const portStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.072, 0.34, 32),
    titaniumMat
  );
  portStem.position.y = 0.23;
  portGroup.add(portStem);

  // Luer-lock machined lip collar
  const portLip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.062, 0.055, 32),
    darkNavyMat
  );
  portLip.position.y = 0.41;
  portGroup.add(portLip);

  // Silicone hemostatic valve cap with dark recessed entry bore
  const portCap = new THREE.Mesh(
    new THREE.TorusGeometry(0.044, 0.018, 16, 32),
    elastomerMat
  );
  portCap.rotation.x = Math.PI / 2;
  portCap.position.y = 0.445;
  portGroup.add(portCap);

  const portBore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.04, 24),
    new THREE.MeshBasicMaterial({ color: '#09101d' })
  );
  portBore.position.y = 0.435;
  portGroup.add(portBore);

  // Subtle glowing emerald accent ring around port lip to cue working channel
  const portAccentRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.057, 0.0055, 12, 32),
    new THREE.MeshStandardMaterial({
      color: '#19d8a2',
      emissive: '#10c994',
      emissiveIntensity: 0.45,
      roughness: 0.25,
    })
  );
  portAccentRing.rotation.x = Math.PI / 2;
  portAccentRing.position.y = 0.382;
  portGroup.add(portAccentRing);

  // --- 8. Tapered Strain-Relief Collar & Ribbed Boot (y = -0.06 .. 0.26) ---
  const bootBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.102, 0.082, 0.16, 36),
    darkNavyMat
  );
  bootBase.position.y = 0.17;
  group.add(bootBase);

  // Precision titanium collet nut
  const collet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.086, 0.074, 0.075, 36),
    titaniumMat
  );
  collet.position.y = 0.065;
  group.add(collet);

  // Three micro flex-relief elastomer ribs transitioning seamlessly into shaft radius (0.048)
  const ribRadii = [0.067, 0.060, 0.054];
  ribRadii.forEach((r, idx) => {
    const flexRib = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.008, 12, 32),
      elastomerMat
    );
    flexRib.rotation.x = Math.PI / 2;
    flexRib.position.y = 0.022 - idx * 0.024;
    group.add(flexRib);
  });

  // Internal hollow guide tube inside lower handle (visible when X-Ray mode activates!)
  const internalCurve = new THREE.CatmullRomCurve3([
    portMouthLocal.clone(),
    portJunctionLocal.clone().add(new THREE.Vector3(0.04, 0.04, 0)),
    new THREE.Vector3(0.015, 0.36, 0),
    new THREE.Vector3(0.0, 0.0, 0),
  ]);
  const internalGuideMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#7ca3d4'),
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const internalGuide = new THREE.Mesh(
    new THREE.TubeGeometry(internalCurve, 28, 0.029, 14, false),
    internalGuideMat
  );
  group.add(internalGuide);

  // --- Reusable Color Instances ---
  const softLedCol = new THREE.Color('#ff5d4c');
  const rigidLedCol = new THREE.Color('#3b7aff');
  const pulseLedCol = new THREE.Color('#d8f0ff');
  const tmpCol = new THREE.Color();

  return {
    group,
    portMouthLocal,
    portDirLocal,
    portJunctionLocal,

    setTriggerPull(amount: number) {
      const clamped = THREE.MathUtils.clamp(amount, 0, 1);
      triggerGroup.position.x = THREE.MathUtils.lerp(triggerOpenX, triggerClosedX, clamped);
    },

    setDialAngle(radians: number) {
      dialGroup.rotation.y = radians;
    },

    setStatusColor(rigidMix: number, pulseIntensity: number) {
      tmpCol.copy(softLedCol).lerp(rigidLedCol, THREE.MathUtils.clamp(rigidMix, 0, 1));
      if (pulseIntensity > 0.001) {
        tmpCol.lerp(pulseLedCol, THREE.MathUtils.clamp(pulseIntensity * 0.75, 0, 1));
      }
      statusLedMat.color.copy(tmpCol);
      statusLedMat.emissive.copy(tmpCol);
      statusLedMat.emissiveIntensity = 1.2 + pulseIntensity * 1.8;
    },

    setXray(amount: number) {
      const x = THREE.MathUtils.clamp(amount, 0, 1);
      lowerBodyMat.opacity = THREE.MathUtils.lerp(1.0, 0.22, x);
      lowerBodyMat.depthWrite = x < 0.15;
      internalGuideMat.opacity = x * 0.35;
      const portMat = portAccentRing.material as THREE.MeshStandardMaterial;
      portMat.emissiveIntensity = 0.45 + x * 1.6;
    },

    dispose() {
      brushedRough.dispose();
      brushedBump.dispose();
      knurlBump.dispose();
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
