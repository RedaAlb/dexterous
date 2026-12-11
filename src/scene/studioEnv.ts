import * as THREE from 'three';

/**
 * Generates a bright, clean photographic Swiss studio HDRI environment map.
 * Balanced warm-white overhead & left softboxes with crisp cool rim lighting and
 * subtle negative-fill contrast so matte pearl polymers, coral elastomers, and
 * deep cobalt-steel rigid shafts read cleanly without visual noise or blowout.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#9db0c7');

  const addPanel = (
    color: string,
    intensity: number,
    w: number,
    h: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0]
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
  };

  // Soft warm-white overhead softbox
  addPanel('#fffdf9', 1.45, 12, 9, [0, 8, 2]);
  // Left key softbox for clean sculptural modeling
  addPanel('#fff5ea', 1.55, 6.5, 11, [-9, 2.5, 4.5]);
  // Right crisp ice-blue rim strip
  addPanel('#c2e1ff', 1.65, 5, 11, [9, 3, 2]);
  // Crisp highlight strip for metallic rigid-state speculars
  addPanel('#ffffff', 2.2, 1.8, 9, [5.5, 5, 6.5]);
  // Soft neutral floor bounce
  addPanel('#cddceb', 0.78, 16, 16, [0, -8, 0]);

  // Subtle dark negative-fill panels for clean edge separation
  addPanel('#121d33', 0.22, 6, 12, [-4.5, -1, 8.5]);
  addPanel('#162440', 0.2, 6, 12, [4.5, -1.5, -6.5]);
  addPanel('#0f192d', 0.18, 14, 4, [0, -5, 6.5]);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();

  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
  });

  return rt.texture;
}

/**
 * Generates an ultra-subtle satin micro-grain surface texture for the conceptual shaft
 * (keeps coral vibrant and rigid cobalt-navy sleek without dark heavy crosshatch noise).
 */
export function createShaftSurfaceMaps(): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;

  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  const freqU = 4;
  const freqV = 4;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const d1 = (u * freqU + v * freqV) * Math.PI * 2;
      const d2 = (u * freqU - v * freqV) * Math.PI * 2;
      const weave = 0.5 + 0.25 * Math.cos(d1) + 0.25 * Math.cos(d2);

      const bumpVal = Math.round((0.4 + weave * 0.6) * 255);
      const roughVal = Math.round((0.68 - weave * 0.18) * 255);

      const idx = (y * size + x) * 4;
      bImg.data[idx] = bumpVal;
      bImg.data[idx + 1] = bumpVal;
      bImg.data[idx + 2] = bumpVal;
      bImg.data[idx + 3] = 255;

      rImg.data[idx] = roughVal;
      rImg.data[idx + 1] = roughVal;
      rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }
  }

  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 10);
  bumpMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1, 10);
  roughnessMap.anisotropy = 4;

  return { bumpMap, roughnessMap };
}

/**
 * Seamless bright minimal studio backdrop matching Dexterous Endoscopes' calm
 * warm-porcelain to cool-ice-blue gradient. Gently shifts cooler when Rigid,
 * staying calm and continuous across all 4 steps (zero jarring dark-scene cut).
 */
export function createStudioBackdrop(): {
  mesh: THREE.Mesh;
  uniforms: {
    uRigidMix: { value: number };
    uTime: { value: number };
  };
} {
  const uniforms = {
    uRigidMix: { value: 0.0 },
    uTime: { value: 0.0 },
  };

  const material = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.9999, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uRigidMix;
      uniform float uTime;
      varying vec2 vUv;

      vec3 srgbToLinear(vec3 c) {
        return pow(max(c, vec3(0.0)), vec3(2.2));
      }

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        float diag = smoothstep(0.0, 1.0, clamp(vUv.x * 0.52 + (1.0 - vUv.y) * 0.78, 0.0, 1.0));

        // Soft state: serene warm porcelain -> pale Swiss sky
        vec3 softTopLeft  = srgbToLinear(vec3(0.992, 0.968, 0.946));
        vec3 softMid      = srgbToLinear(vec3(0.944, 0.962, 0.985));
        vec3 softBotRight = srgbToLinear(vec3(0.825, 0.896, 0.968));

        // Rigid state: crisp cool alabaster -> cool surgical mist-blue
        vec3 rigidTopLeft  = srgbToLinear(vec3(0.958, 0.972, 0.992));
        vec3 rigidMid      = srgbToLinear(vec3(0.896, 0.936, 0.984));
        vec3 rigidBotRight = srgbToLinear(vec3(0.768, 0.858, 0.962));

        vec3 topLeft  = mix(softTopLeft, rigidTopLeft, uRigidMix);
        vec3 midCol   = mix(softMid, rigidMid, uRigidMix);
        vec3 botRight = mix(softBotRight, rigidBotRight, uRigidMix);

        vec3 col = diag < 0.5
          ? mix(topLeft, midCol, diag * 2.0)
          : mix(midCol, botRight, (diag - 0.5) * 2.0);

        // Soft studio glow behind center
        float centerDist = length((vUv - vec2(0.46, 0.50)) * vec2(1.0, 1.05));
        col += vec3(0.030) * smoothstep(0.85, 0.05, centerDist);

        // Subtle anti-banding dither
        float dither = (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
        col += vec3(dither);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;

  return { mesh, uniforms };
}
