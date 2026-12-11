import * as THREE from 'three';

export interface EndoscopeHandleAPI {
  group: THREE.Group;
  knobHitMesh: THREE.Mesh;
  triggerHitMesh: THREE.Mesh;
  knobAnchorLocal: THREE.Vector3;
  triggerAnchorLocal: THREE.Vector3;
  setTriggerPull: (amount: number) => void; // 0 = open, 1 = squeezed flush
  setDialAngle: (radians: number) => void; // positive = bends tip right (clockwise dial)
  setStatusColor: (rigidMix: number, pulseIntensity: number) => void;
  setKnobCue: (intensity: number, time: number) => void;
  setTriggerCue: (intensity: number, time: number) => void;
  dispose: () => void;
}

/**
 * Builds a clean, minimalist conceptual 3D handle for the Variable Stiffness Endoscope.
 * Deliberately iconic and uncluttered (no over-specific CAD ribs/ports) so the viewer
 * instantaneously reads the two physical controls:
 * 1. Front-facing rotary Steering Knob (clearly visible turning left/right from hero angle)
 * 2. Sculptural side pivoting Squeeze Trigger (unmistakable inward squeeze travel)
 */
export function createEndoscopeHandle(): EndoscopeHandleAPI {
  const group = new THREE.Group();
  group.name = 'ConceptualHandle';

  // --- Clean Minimalist Swiss MedTech Materials ---
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#e6ecf4'),
    metalness: 0.08,
    roughness: 0.34,
    clearcoat: 0.24,
    clearcoatRoughness: 0.28,
  });

  const slateMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1c2c4a'),
    metalness: 0.32,
    roughness: 0.36,
    clearcoat: 0.22,
    clearcoatRoughness: 0.26,
  });

  const silverMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c8d4e3'),
    metalness: 0.72,
    roughness: 0.24,
    clearcoat: 0.22,
    clearcoatRoughness: 0.2,
  });

  const statusLedMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f05c4b'),
    emissive: new THREE.Color('#f05c4b'),
    emissiveIntensity: 1.15,
    roughness: 0.22,
    metalness: 0.1,
  });

  const knobAccentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f05c4b'),
    emissive: new THREE.Color('#f05c4b'),
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.1,
  });

  const triggerAccentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3b7aff'),
    emissive: new THREE.Color('#3b7aff'),
    emissiveIntensity: 0.0,
    roughness: 0.22,
    metalness: 0.15,
  });

  // --- 1. Sculptural Minimalist Handle Body (y = 0.12 .. 1.62) ---
  const bodyProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.118, 0.12),
    new THREE.Vector2(0.142, 0.30),
    new THREE.Vector2(0.172, 0.58),
    new THREE.Vector2(0.194, 0.92),
    new THREE.Vector2(0.196, 1.24),
    new THREE.Vector2(0.186, 1.44),
    new THREE.Vector2(0.168, 1.54),
    new THREE.Vector2(0.118, 1.60),
    new THREE.Vector2(0.0, 1.62),
  ];
  const bodyGeo = new THREE.LatheGeometry(bodyProfile, 52);
  bodyGeo.scale(1.06, 1.0, 0.90);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // Smooth tapered base collar seamlessly joining shaft (SHAFT_RADIUS = 0.064)
  const collarProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.066, -0.02),
    new THREE.Vector2(0.076, 0.02),
    new THREE.Vector2(0.102, 0.08),
    new THREE.Vector2(0.124, 0.14),
    new THREE.Vector2(0.120, 0.16),
  ];
  const collarGeo = new THREE.LatheGeometry(collarProfile, 44);
  collarGeo.scale(1.04, 1.0, 0.94);
  const collarMesh = new THREE.Mesh(collarGeo, slateMat);
  collarMesh.castShadow = true;
  group.add(collarMesh);

  // --- 2. Clean 360-Degree Status Ring (Soft Coral <-> Rigid Cobalt) ---
  const ledTorus = new THREE.Mesh(
    new THREE.TorusGeometry(0.186, 0.0135, 16, 64),
    statusLedMat
  );
  ledTorus.rotation.x = Math.PI / 2;
  ledTorus.scale.set(1.06, 0.90, 1.0);
  ledTorus.position.y = 1.43;
  group.add(ledTorus);

  // --- 3. Front-Facing Rotary Steering Knob (y = 1.12, +Z face) ---
  const knobPos = new THREE.Vector3(0, 1.12, 0.165);

  // Recessed dark bezel ring flush on front of handle
  const knobBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.162, 0.168, 0.056, 48),
    slateMat
  );
  knobBezel.rotation.x = Math.PI / 2;
  knobBezel.position.set(knobPos.x, knobPos.y, knobPos.z - 0.008);
  group.add(knobBezel);

  // Rotating knob assembly (rotates around local Z so turning is 100% readable from front!)
  const dialGroup = new THREE.Group();
  dialGroup.position.set(knobPos.x, knobPos.y, knobPos.z + 0.022);
  group.add(dialGroup);

  const dialWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.142, 0.148, 0.056, 48),
    silverMat
  );
  dialWheel.rotation.x = Math.PI / 2;
  dialWheel.castShadow = true;
  dialGroup.add(dialWheel);

  // Chamfered outer rim ring on knob
  const dialRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.142, 0.008, 12, 48),
    bodyMat
  );
  dialRim.position.z = 0.026;
  dialGroup.add(dialRim);

  // Bold sculpted thumb pointer bar across knob face (immediately shows angle!)
  const barShape = new THREE.Shape();
  const bw = 0.028;
  const bh = 0.105;
  barShape.absarc(0, bh - bw, bw, 0, Math.PI, false);
  barShape.absarc(0, -bh + bw, bw, Math.PI, Math.PI * 2, false);
  barShape.closePath();

  const barGeo = new THREE.ExtrudeGeometry(barShape, {
    depth: 0.030,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 4,
    curveSegments: 20,
  });
  const pointerBar = new THREE.Mesh(barGeo, slateMat);
  pointerBar.position.z = 0.020;
  pointerBar.castShadow = true;
  dialGroup.add(pointerBar);

  // Bright directional pointer dot at top end of bar
  const pointerDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.017, 0.017, 0.014, 24),
    knobAccentMat
  );
  pointerDot.rotation.x = Math.PI / 2;
  pointerDot.position.set(0, 0.072, 0.054);
  dialGroup.add(pointerDot);

  // Generous invisible hit sphere for direct 3D interaction on the knob
  const knobHitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  knobHitMesh.position.z = 0.02;
  dialGroup.add(knobHitMesh);

  // --- 3B. Floating 3D Rotation Arc Cue around Knob (visible in Step 2) ---
  const knobCueGroup = new THREE.Group();
  knobCueGroup.position.set(knobPos.x, knobPos.y, knobPos.z + 0.068);
  knobCueGroup.visible = false;
  group.add(knobCueGroup);

  const knobCueMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#dc4c3e'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  const arcRadius = 0.232;
  const arcSpan = Math.PI * 0.46;
  // Upper-right clockwise arc
  const rightArc = new THREE.Mesh(
    new THREE.TorusGeometry(arcRadius, 0.011, 10, 28, arcSpan),
    knobCueMat
  );
  rightArc.rotation.z = Math.PI * 0.5 - arcSpan - 0.14;
  knobCueGroup.add(rightArc);

  const arrowConeGeo = new THREE.ConeGeometry(0.028, 0.062, 12);
  const rightArrow = new THREE.Mesh(arrowConeGeo, knobCueMat);
  const rEndAngle = Math.PI * 0.5 - arcSpan - 0.14;
  rightArrow.position.set(Math.cos(rEndAngle) * arcRadius, Math.sin(rEndAngle) * arcRadius, 0);
  // Tangent clockwise at angle a is (sin a, -cos a)
  rightArrow.rotation.z = rEndAngle - Math.PI;
  knobCueGroup.add(rightArrow);

  // Upper-left counter-clockwise arc
  const leftArc = new THREE.Mesh(
    new THREE.TorusGeometry(arcRadius, 0.011, 10, 28, arcSpan),
    knobCueMat
  );
  leftArc.rotation.z = Math.PI * 0.5 + 0.14;
  knobCueGroup.add(leftArc);

  const leftArrow = new THREE.Mesh(arrowConeGeo, knobCueMat);
  const lEndAngle = Math.PI * 0.5 + 0.14 + arcSpan;
  leftArrow.position.set(Math.cos(lEndAngle) * arcRadius, Math.sin(lEndAngle) * arcRadius, 0);
  // Tangent CCW at angle a is (-sin a, cos a)
  leftArrow.rotation.z = lEndAngle;
  knobCueGroup.add(leftArrow);

  // --- 4. Unmistakable Side Pivoting Squeeze Trigger (+X side, hinged at y = 0.98) ---
  // Recessed trigger slot on the +X side of handle
  const slotPocket = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.046, 0.44, 8, 18),
    slateMat
  );
  slotPocket.scale.set(0.65, 1.0, 1.05);
  slotPocket.position.set(0.176, 0.72, 0);
  group.add(slotPocket);

  // Pivoting trigger lever assembly
  const triggerGroup = new THREE.Group();
  const triggerPivotPos = new THREE.Vector3(0.168, 0.98, 0);
  triggerGroup.position.copy(triggerPivotPos);
  const TRIGGER_OPEN_RAD = 0.58;   // ~33° wide open, unmistakably ready to pull
  const TRIGGER_CLOSED_RAD = 0.04; // cleanly squeezed flush against grip
  triggerGroup.rotation.z = TRIGGER_OPEN_RAD;
  group.add(triggerGroup);

  // Clean sculpted trigger lever extending downward from hinge (0 .. -0.52)
  const leverShape = new THREE.Shape();
  leverShape.moveTo(-0.02, 0.02);
  leverShape.lineTo(0.055, 0.01);
  leverShape.quadraticCurveTo(0.085, -0.22, 0.068, -0.48);
  leverShape.quadraticCurveTo(0.045, -0.535, 0.005, -0.52);
  leverShape.quadraticCurveTo(-0.025, -0.50, -0.020, -0.45);
  leverShape.lineTo(-0.02, 0.02);
  leverShape.closePath();

  const leverGeo = new THREE.ExtrudeGeometry(leverShape, {
    depth: 0.064,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 5,
    curveSegments: 20,
  });
  leverGeo.translate(0, 0, -0.032);

  const leverMesh = new THREE.Mesh(leverGeo, silverMat);
  leverMesh.castShadow = true;
  triggerGroup.add(leverMesh);

  // Clean dark tactile pad + cobalt glow bar along outer finger edge of trigger
  const triggerPad = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.016, 0.34, 8, 16),
    slateMat
  );
  triggerPad.position.set(0.072, -0.25, 0);
  triggerPad.rotation.z = -0.03;
  triggerGroup.add(triggerPad);

  const triggerGlowBar = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.0085, 0.28, 6, 12),
    triggerAccentMat
  );
  triggerGlowBar.position.set(0.086, -0.25, 0);
  triggerGlowBar.rotation.z = -0.03;
  triggerGroup.add(triggerGlowBar);

  // Generous invisible hit box so user can click the 3D trigger directly in Sandbox mode
  const triggerHitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.62, 0.26),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  triggerHitMesh.position.set(0.06, -0.26, 0);
  triggerGroup.add(triggerHitMesh);

  // --- 4B. Floating 3D Inward Squeeze Cue beside Trigger (visible in Step 3) ---
  const triggerCueGroup = new THREE.Group();
  const triggerCueBaseX = 0.56;
  triggerCueGroup.position.set(triggerCueBaseX, 0.68, 0.04);
  triggerCueGroup.visible = false;
  group.add(triggerCueGroup);

  const triggerCueMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#2850a7'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  // Two crisp nested inward chevrons ("<<") pointing -X toward handle
  const makeChevron = (offsetX: number) => {
    const g = new THREE.Group();
    g.position.x = offsetX;
    const armGeo = new THREE.CapsuleGeometry(0.0115, 0.082, 4, 10);
    const upperArm = new THREE.Mesh(armGeo, triggerCueMat);
    upperArm.position.set(0.028, 0.031, 0);
    upperArm.rotation.z = -Math.PI / 4;
    const lowerArm = new THREE.Mesh(armGeo, triggerCueMat);
    lowerArm.position.set(0.028, -0.031, 0);
    lowerArm.rotation.z = Math.PI / 4;
    g.add(upperArm, lowerArm);
    return g;
  };
  triggerCueGroup.add(makeChevron(0), makeChevron(0.065));

  // Anchor points for crisp 3D-projected minimal HUD callouts
  const knobAnchorLocal = new THREE.Vector3(-0.24, 1.32, 0.20);
  const triggerAnchorLocal = new THREE.Vector3(0.56, 0.78, 0.04);

  // Reusable colors
  const softCol = new THREE.Color('#f05c4b');
  const rigidCol = new THREE.Color('#2f75ff');
  const pulseCol = new THREE.Color('#cce6ff');
  const tmpCol = new THREE.Color();

  return {
    group,
    knobHitMesh,
    triggerHitMesh,
    knobAnchorLocal,
    triggerAnchorLocal,

    setTriggerPull(amount: number) {
      const clamped = THREE.MathUtils.clamp(amount, 0, 1);
      triggerGroup.rotation.z = THREE.MathUtils.lerp(TRIGGER_OPEN_RAD, TRIGGER_CLOSED_RAD, clamped);
      triggerAccentMat.emissiveIntensity = clamped * 1.9;
    },

    setDialAngle(radians: number) {
      // Negative Z rotation turns front-facing dial clockwise (+X right) so knob matches tip bend!
      dialGroup.rotation.z = -radians;
    },

    setStatusColor(rigidMix: number, pulseIntensity: number) {
      const m = THREE.MathUtils.clamp(rigidMix, 0, 1);
      tmpCol.copy(softCol).lerp(rigidCol, m);
      if (pulseIntensity > 0.001) {
        tmpCol.lerp(pulseCol, THREE.MathUtils.clamp(pulseIntensity * 0.72, 0, 1));
      }
      statusLedMat.color.copy(tmpCol);
      statusLedMat.emissive.copy(tmpCol);
      statusLedMat.emissiveIntensity = 1.15 + pulseIntensity * 1.6;

      knobAccentMat.color.copy(tmpCol);
      knobAccentMat.emissive.copy(tmpCol);
      knobAccentMat.emissiveIntensity = 0.55 + pulseIntensity * 0.9;
    },

    setKnobCue(intensity: number, time: number) {
      const v = THREE.MathUtils.clamp(intensity, 0, 1);
      knobCueGroup.visible = v > 0.01;
      if (!knobCueGroup.visible) return;
      knobCueMat.opacity = v * (0.68 + 0.16 * Math.sin(time * 5.0));
      knobCueGroup.scale.setScalar(0.95 + 0.05 * Math.sin(time * 4.0));
    },

    setTriggerCue(intensity: number, time: number) {
      const v = THREE.MathUtils.clamp(intensity, 0, 1);
      triggerCueGroup.visible = v > 0.01;
      if (!triggerCueGroup.visible) return;
      const bounce = Math.sin(time * 7.5) * 0.032;
      triggerCueGroup.position.x = triggerCueBaseX - 0.04 + bounce;
      triggerCueMat.opacity = v * 0.85;
    },

    dispose() {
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
