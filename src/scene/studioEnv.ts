import * as THREE from 'three';

/**
 * Generates a balanced photographic studio HDRI environment map using PMREMGenerator.
 * Tuned with crisp softboxes AND rich dark negative-fill cards so brushed titanium,
 * medical satin polymers, dark surgical navy braids, and sapphire lenses show
 * dramatic sculptural contrast without specular blowout.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#7a8fa8');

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

  // Controlled warm-white overhead softbox
  addPanel('#fffcf6', 1.45, 11, 8, [0, 8, 1]);
  // Left warm cream key vertical strip
  addPanel('#fff2e4', 1.55, 5.5, 11, [-9, 2, 4]);
  // Right crisp Swiss ice-blue rim strip
  addPanel('#b8ddff', 1.75, 4.5, 11, [9, 3, 2]);
  // Narrow crisp specular edge kicker for machined bevel catch-lights
  addPanel('#ffffff', 2.4, 1.4, 9, [6.5, 4.5, 6.5]);
  // Subtle neutral-cool floor bounce
  addPanel('#b8cce0', 0.65, 16, 16, [0, -8, 0]);

  // Strong dark negative-fill cards so chrome/titanium/navy have authentic metallic depth
  addPanel('#0a1222', 0.18, 7, 13, [-3.5, -1, 8.5]);
  addPanel('#0d172b', 0.16, 6.5, 12, [4.2, -1.5, -6.5]);
  addPanel('#08101e', 0.15, 14, 4.5, [0, -4.5, 6.5]);
  addPanel('#101d35', 0.2, 5, 12, [-8, 1, -5]);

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
 * Creates fine brushed titanium roughness & bump textures.
 */
export function createBrushedMetalMaps(): {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;

  rCtx.fillStyle = '#565656';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 2400; i++) {
    const y = rand() * size;
    const h = 0.6 + rand() * 1.4;
    const vR = Math.floor(55 + rand() * 58);
    rCtx.fillStyle = `rgba(${vR},${vR},${vR},0.28)`;
    rCtx.fillRect(0, y, size, h);

    const vB = Math.floor(110 + rand() * 36);
    bCtx.fillStyle = `rgba(${vB},${vB},${vB},0.22)`;
    bCtx.fillRect(0, y, size, h);
  }

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 4);

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 4);

  return { roughnessMap, bumpMap };
}

/**
 * Creates a crisp machined vertical knurling bump map for the steering dial.
 */
export function createKnurlBumpMap(): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#505050';
  ctx.fillRect(0, 0, w, h);

  const ridges = 44;
  const step = w / ridges;
  for (let i = 0; i < ridges; i++) {
    const x = i * step;
    const grad = ctx.createLinearGradient(x, 0, x + step, 0);
    grad.addColorStop(0.0, '#262626');
    grad.addColorStop(0.25, '#c4c4c4');
    grad.addColorStop(0.5, '#f2f2f2');
    grad.addColorStop(0.75, '#c4c4c4');
    grad.addColorStop(1.0, '#262626');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 12, step, h - 24);
  }

  const edgeGradTop = ctx.createLinearGradient(0, 0, 0, 18);
  edgeGradTop.addColorStop(0, '#808080');
  edgeGradTop.addColorStop(1, 'rgba(128,128,128,0)');
  ctx.fillStyle = edgeGradTop;
  ctx.fillRect(0, 0, w, 18);

  const edgeGradBot = ctx.createLinearGradient(0, h - 18, 0, h);
  edgeGradBot.addColorStop(0, 'rgba(128,128,128,0)');
  edgeGradBot.addColorStop(1, '#808080');
  ctx.fillStyle = edgeGradBot;
  ctx.fillRect(0, h - 18, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Creates a seamless helical diamond-braid texture triple (albedo shade + bump + roughness)
 * for the variable-stiffness endoscopic shaft so the woven filaments read crisply both at
 * hero distance and in macro close-up!
 */
export function createBraidedShaftMaps(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;

  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  const freqU = 6;
  const freqV = 6;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const d1 = (u * freqU + v * freqV) * Math.PI * 2;
      const d2 = (u * freqU - v * freqV) * Math.PI * 2;

      const strandA = 0.5 + 0.5 * Math.cos(d1);
      const strandB = 0.5 + 0.5 * Math.cos(d2);

      const weavePhase = Math.sin(u * freqU * Math.PI) * Math.sin(v * freqV * Math.PI);
      const overA = Math.pow(strandA, 0.72) * (0.8 + 0.2 * weavePhase);
      const overB = Math.pow(strandB, 0.72) * (0.8 - 0.2 * weavePhase);

      const height = Math.max(overA, overB);
      const microCrevice = Math.min(overA, overB);

      // Subtle AO crevice darkening in the weave valleys so the braid pops cleanly
      const aoVal = Math.min(255, Math.max(0, Math.round((0.68 + height * 0.32) * 255)));
      const bumpVal = Math.min(255, Math.max(0, Math.round((height * 0.88 + microCrevice * 0.12) * 255)));
      const roughVal = Math.min(255, Math.max(0, Math.round((0.76 - height * 0.36) * 255)));

      const idx = (y * size + x) * 4;
      cImg.data[idx] = aoVal;
      cImg.data[idx + 1] = aoVal;
      cImg.data[idx + 2] = aoVal;
      cImg.data[idx + 3] = 255;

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

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 14);
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 14);
  bumpMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1, 14);
  roughnessMap.anisotropy = 8;

  return { map, bumpMap, roughnessMap };
}

/**
 * Creates a seamless full-screen studio backdrop matching Dexterous Endoscopes'
 * exact warm-cream top-left to pale Swiss ice-blue bottom-right gradient,
 * properly converted into LINEAR color space so OutputPass + ACESFilmicToneMapping
 * preserves the lush pastel warmth and velvety dark surgical-navy macro vignette!
 */
export function createStudioBackdrop(): {
  mesh: THREE.Mesh;
  uniforms: {
    uRigidMix: { value: number };
    uMacroDarken: { value: number };
    uTime: { value: number };
  };
} {
  const uniforms = {
    uRigidMix: { value: 0.0 },
    uMacroDarken: { value: 0.0 },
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
      uniform float uMacroDarken;
      uniform float uTime;
      varying vec2 vUv;

      vec3 srgbToLinear(vec3 c) {
        return pow(max(c, vec3(0.0)), vec3(2.2));
      }

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        // Diagonal gradient matching dexterousendoscopes.com .u-background-gradient
        float diag = clamp((vUv.x * 0.56 + (1.0 - vUv.y) * 0.78), 0.0, 1.0);
        diag = smoothstep(0.0, 1.0, diag);

        // Authentic Dexterous sRGB pastel gradient (warm ivory-peach -> serene ice-blue)
        vec3 softTopLeft  = srgbToLinear(vec3(0.992, 0.960, 0.928));
        vec3 softMid      = srgbToLinear(vec3(0.925, 0.955, 0.985));
        vec3 softBotRight = srgbToLinear(vec3(0.755, 0.868, 0.968));

        // Rigid state: crisp Swiss cool alabaster -> deeper clear ice-blue
        vec3 rigidTopLeft  = srgbToLinear(vec3(0.965, 0.976, 0.992));
        vec3 rigidMid      = srgbToLinear(vec3(0.892, 0.938, 0.985));
        vec3 rigidBotRight = srgbToLinear(vec3(0.715, 0.838, 0.962));

        vec3 topLeft  = mix(softTopLeft, rigidTopLeft, uRigidMix);
        vec3 midCol   = mix(softMid, rigidMid, uRigidMix);
        vec3 botRight = mix(softBotRight, rigidBotRight, uRigidMix);

        vec3 col = diag < 0.5
          ? mix(topLeft, midCol, diag * 2.0)
          : mix(midCol, botRight, (diag - 0.5) * 2.0);

        // Soft studio key halo
        float centerDist = length((vUv - vec2(0.42, 0.52)) * vec2(1.0, 1.1));
        col += vec3(0.032) * smoothstep(0.85, 0.05, centerDist);

        // Rich velvety deep surgical-navy studio vignette for Macro Optics & Laser beats
        vec3 macroTop = srgbToLinear(vec3(0.115, 0.175, 0.295));
        vec3 macroBot = srgbToLinear(vec3(0.045, 0.075, 0.145));
        vec3 macroBg = mix(macroTop, macroBot, diag);
        float macroSpot = smoothstep(0.78, 0.0, length(vUv - vec2(0.46, 0.5))) * 0.018;
        macroBg += vec3(0.012, 0.022, 0.042) + vec3(macroSpot);

        col = mix(col, macroBg, uMacroDarken);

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
