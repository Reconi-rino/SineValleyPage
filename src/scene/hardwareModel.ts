import * as THREE from 'three';
import { createChassisTopTextures, createPCBTextures } from './pcbTextures';

export interface HardwareRig {
  root: THREE.Group;
  bottomTray: THREE.Group;
  pcbGroup: THREE.Group;
  topShellGroup: THREE.Group;
  knobsGroup: THREE.Group;
  footswitchGroup: THREE.Group;
  fastenersGroup: THREE.Group;
  traceShaderMaterials: THREE.ShaderMaterial[];
  gridMaterial: THREE.ShaderMaterial;
  topSolidMaterials: THREE.MeshStandardMaterial[];
  topWireframeMaterials: THREE.LineBasicMaterial[];
  pcbFadeMaterials: THREE.MeshStandardMaterial[];
  statusLedMat: THREE.MeshStandardMaterial;
  anchors: {
    hardware: THREE.Object3D;
    afe: THREE.Object3D;
    ble: THREE.Object3D;
    dsp: THREE.Object3D;
  };
}

/**
 * Helper to create a rounded rectangle THREE.Shape centered at (0,0)
 */
function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);

  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  return s;
}

/**
 * Creates a beveled box via ExtrudeGeometry rotated horizontally (Y-up)
 */
function createBeveledSlab(
  width: number,
  depth: number,
  height: number,
  cornerRadius: number,
  bevelSize: number,
  bevelThickness: number,
  bevelSegments = 4
): THREE.BufferGeometry {
  const shape = createRoundedRectShape(
    width - bevelSize * 2,
    depth - bevelSize * 2,
    Math.max(0.02, cornerRadius - bevelSize)
  );
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, height - bevelThickness * 2),
    bevelEnabled: true,
    bevelSize,
    bevelThickness,
    bevelSegments,
    curveSegments: 16,
  });
  // Rotate so extrusion lies along Y-axis, centered on Y=0
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/**
 * Creates a laser-etched texture for the main DSP chip package
 */
function createDSPChipTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#121418';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle matte epoxy micro-texture
  for (let i = 0; i < 1800; i++) {
    const v = 14 + Math.floor(Math.random() * 14);
    ctx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Pin 1 dimple
  ctx.fillStyle = '#d4a853';
  ctx.beginPath();
  ctx.arc(62, 62, 13, 0, Math.PI * 2);
  ctx.fill();

  // Thin perimeter laser rule
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 464, 464);

  // Laser-etched markings
  ctx.fillStyle = 'rgba(235, 240, 248, 0.72)';
  ctx.font = '700 44px "Space Grotesk", sans-serif';
  ctx.fillText('GEMFX', 64, 215);

  ctx.fillStyle = '#ff7b29';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText('SV-DSP480-NPU', 64, 260);

  ctx.fillStyle = 'rgba(210, 218, 230, 0.45)';
  ctx.font = '400 18px "JetBrains Mono", monospace';
  ctx.fillText('NEURAL AUDIO ENGINE', 64, 330);
  ctx.fillText('32B FLOAT // 480MHz', 64, 362);
  ctx.fillText('LOT 2648A · TAIWAN', 64, 412);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Creates a brushed nickel-silver RF Shield texture for the BLE Control Bridge
 */
function createRFShieldTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#9aa1ab';
  ctx.fillRect(0, 0, 512, 384);

  for (let y = 0; y < 384; y += 2) {
    const a = 0.04 + Math.random() * 0.06;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(20,24,30,${a})`;
    ctx.fillRect(0, y, 512, 1);
  }

  ctx.strokeStyle = 'rgba(20, 24, 32, 0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 472, 344);

  ctx.fillStyle = 'rgba(18, 22, 28, 0.78)';
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText('BLE 5.3 BRIDGE', 44, 155);
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('ezShell RF // 2.4GHz', 44, 198);
  ctx.fillText('FCC ID: 2ASV-GMFX4', 44, 286);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Custom GLSL Shader for illuminated copper PCB signal traces (Amber Gold / Braun Orange pulse)
 */
function createSignalTraceShader(phaseOffset: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uAudioEnergy: { value: 0.3 },
      uPhaseOffset: { value: phaseOffset },
      uColorCore: { value: new THREE.Color('#ff6a1a') },
      uColorHot: { value: new THREE.Color('#ffd066') },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uIntensity;
      uniform float uAudioEnergy;
      uniform float uPhaseOffset;
      uniform vec3 uColorCore;
      uniform vec3 uColorHot;
      varying vec2 vUv;

      void main() {
        // Traveling dual pulses along tube UV.x
        float flow = fract(vUv.x * 1.45 - uTime * 0.95 + uPhaseOffset);
        float pulse1 = smoothstep(0.0, 0.14, flow) * (1.0 - smoothstep(0.14, 0.52, flow));

        float flow2 = fract(vUv.x * 2.8 - uTime * 1.65 + uPhaseOffset * 1.7);
        float pulse2 = smoothstep(0.0, 0.08, flow2) * (1.0 - smoothstep(0.08, 0.28, flow2));

        float baseGlow = 0.22 + 0.18 * uAudioEnergy;
        float energy = baseGlow + pulse1 * (1.15 + uAudioEnergy * 0.9) + pulse2 * 0.65;

        vec3 col = mix(uColorCore, uColorHot, clamp(pulse1 * 0.85 + pulse2 * 0.5, 0.0, 1.0));
        float alpha = clamp(energy * uIntensity, 0.0, 1.0);

        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col * (1.1 + pulse1 * 0.8), alpha);
      }
    `,
  });
}

/**
 * Custom GLSL Shader for the dark Act 3/4 Engineering Coordinate Grid
 */
function createEngineeringGridMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uOpacity: { value: 0 },
      uTime: { value: 0 },
      uAccentColor: { value: new THREE.Color('#ff6a1a') },
      uGridColor: { value: new THREE.Color('#343c4c') },
    },
    vertexShader: `
      varying vec2 vWorldXZ;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldXZ = wp.xz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform float uTime;
      uniform vec3 uAccentColor;
      uniform vec3 uGridColor;
      varying vec2 vWorldXZ;
      varying vec2 vUv;

      float gridLine(vec2 coord, float scale, float thickness) {
        vec2 g = abs(fract(coord * scale - 0.5) - 0.5) / fwidth(coord * scale);
        float line = min(g.x, g.y);
        return 1.0 - min(line / thickness, 1.0);
      }

      void main() {
        float dist = length(vWorldXZ);
        float radialFade = smoothstep(10.5, 1.2, dist);

        float minor = gridLine(vWorldXZ, 2.5, 0.9) * 0.24;
        float major = gridLine(vWorldXZ, 0.5, 1.2) * 0.52;

        // Subtle sweeping radar scanline across grid
        float scan = exp(-pow(vWorldXZ.x - sin(uTime * 0.45) * 4.2, 2.0) * 1.4) * 0.35;

        // Center axis crosshair highlight
        float axisX = 1.0 - smoothstep(0.0, 0.025, abs(vWorldXZ.y));
        float axisZ = 1.0 - smoothstep(0.0, 0.025, abs(vWorldXZ.x));
        float axes = max(axisX, axisZ) * 0.45;

        vec3 col = uGridColor * (minor + major) + uAccentColor * (axes * 0.65 + scan * major * 1.6);
        float alpha = (minor + major + axes * 0.5) * radialFade * uOpacity;

        if (alpha < 0.005) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Builds the complete beveled GemFX industrial hardware stompbox & internal PCB assembly
 */
export function buildHardwareRig(): HardwareRig {
  const root = new THREE.Group();
  const bottomTray = new THREE.Group();
  const pcbGroup = new THREE.Group();
  const topShellGroup = new THREE.Group();
  const knobsGroup = new THREE.Group();
  const footswitchGroup = new THREE.Group();
  const fastenersGroup = new THREE.Group();

  root.add(bottomTray, pcbGroup, topShellGroup, knobsGroup, footswitchGroup, fastenersGroup);

  const topSolidMaterials: THREE.MeshStandardMaterial[] = [];
  const topWireframeMaterials: THREE.LineBasicMaterial[] = [];
  const pcbFadeMaterials: THREE.MeshStandardMaterial[] = [];
  const traceShaderMaterials: THREE.ShaderMaterial[] = [];

  const registerTopSolid = (mat: THREE.MeshStandardMaterial) => {
    mat.transparent = true;
    mat.opacity = 1;
    topSolidMaterials.push(mat);
    return mat;
  };

  const registerPcbMat = (mat: THREE.MeshStandardMaterial) => {
    mat.transparent = true;
    mat.opacity = 1;
    pcbFadeMaterials.push(mat);
    return mat;
  };

  const addWireframeTwin = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    pos: THREE.Vector3,
    rot?: THREE.Euler,
    color = 0x9eb2cc,
    thresholdAngle = 22
  ) => {
    const edgesGeo = new THREE.EdgesGeometry(geo, thresholdAngle);
    const wireMat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    topWireframeMaterials.push(wireMat);
    const lines = new THREE.LineSegments(edgesGeo, wireMat);
    lines.position.copy(pos);
    if (rot) lines.rotation.copy(rot);
    parent.add(lines);
    return lines;
  };

  // Dimensions (in world units, approx 145mm x 100mm x 34mm scale)
  const W = 4.6;
  const D = 3.2;

  // =========================================================
  // 1. BOTTOM CHASSIS TRAY (Dark Anodized Aluminum + Standoffs)
  // =========================================================
  const bottomAnodizedMat = registerPcbMat(
    new THREE.MeshStandardMaterial({
      color: 0x15181e,
      metalness: 0.86,
      roughness: 0.36,
      envMapIntensity: 1.35,
    })
  );

  const bottomSlabGeo = createBeveledSlab(W, D, 0.34, 0.24, 0.06, 0.05, 4);
  const bottomSlab = new THREE.Mesh(bottomSlabGeo, bottomAnodizedMat);
  bottomSlab.position.set(0, -0.34, 0);
  bottomTray.add(bottomSlab);

  // Brass threaded PCB standoffs at 4 corners
  const goldMat = registerPcbMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9ad52,
      metalness: 0.94,
      roughness: 0.22,
      envMapIntensity: 1.5,
    })
  );

  const standoffGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.22, 6);
  const cornerCoords: [number, number][] = [
    [-W / 2 + 0.34, -D / 2 + 0.34],
    [W / 2 - 0.34, -D / 2 + 0.34],
    [-W / 2 + 0.34, D / 2 - 0.34],
    [W / 2 - 0.34, D / 2 - 0.34],
  ];
  for (const [cx, cz] of cornerCoords) {
    const st = new THREE.Mesh(standoffGeo, goldMat);
    st.position.set(cx, -0.09, cz);
    bottomTray.add(st);
  }

  // =========================================================
  // 2. INTERNAL MATTE-BLACK ENIG PCB ASSEMBLY
  // =========================================================
  const pcbTex = createPCBTextures();
  const pcbTopMat = registerPcbMat(
    new THREE.MeshStandardMaterial({
      map: pcbTex.map,
      roughnessMap: pcbTex.roughnessMap,
      bumpMap: pcbTex.bumpMap,
      bumpScale: 0.012,
      metalness: 0.26,
      roughness: 0.88,
      envMapIntensity: 1.25,
    })
  );

  const pcbEdgeMat = registerPcbMat(
    new THREE.MeshStandardMaterial({
      color: 0x16191f,
      metalness: 0.15,
      roughness: 0.75,
    })
  );

  const pcbW = W - 0.32;
  const pcbD = D - 0.32;
  const pcbGeo = new THREE.BoxGeometry(pcbW, 0.095, pcbD);
  const pcbMesh = new THREE.Mesh(pcbGeo, [
    pcbEdgeMat,
    pcbEdgeMat,
    pcbTopMat,
    pcbEdgeMat,
    pcbEdgeMat,
    pcbEdgeMat,
  ]);
  pcbMesh.position.set(0, 0.06, 0);
  pcbGroup.add(pcbMesh);

  // --- U1: Main GemFX Neural DSP SoC (Center) ---
  const dspTex = createDSPChipTexture();
  const dspBodyMat = registerPcbMat(
    new THREE.MeshStandardMaterial({
      color: 0x181b21,
      metalness: 0.15,
      roughness: 0.42,
      envMapIntensity: 1.2,
    })
  );
  const dspTopMat = registerPcbMat(
    new THREE.MeshStandardMaterial({
      map: dspTex,
      metalness: 0.2,
      roughness: 0.36,
      envMapIntensity: 1.35,
    })
  );

  const dspGroup = new THREE.Group();
  dspGroup.position.set(0, 0.145, 0.02);
  pcbGroup.add(dspGroup);

  // Beveled epoxy DSP package
  const dspGeo = createBeveledSlab(0.86, 0.86, 0.11, 0.05, 0.025, 0.02, 3);
  const dspMesh = new THREE.Mesh(dspGeo, dspBodyMat);
  dspGroup.add(dspMesh);

  // Laser-etched top die cap
  const dspCapGeo = new THREE.PlaneGeometry(0.79, 0.79);
  const dspCap = new THREE.Mesh(dspCapGeo, dspTopMat);
  dspCap.rotation.x = -Math.PI / 2;
  dspCap.position.y = 0.058;
  dspGroup.add(dspCap);

  // Fine metallic QFP/QFN leads around all 4 sides of DSP
  const leadMat = registerPcbMat(
    new THREE.MeshStandardMaterial({
      color: 0xd0d5dd,
      metalness: 0.94,
      roughness: 0.22,
    })
  );
  const leadGeoX = new THREE.BoxGeometry(0.022, 0.032, 0.075);
  const leadGeoZ = new THREE.BoxGeometry(0.075, 0.032, 0.022);
  for (let i = -7; i <= 7; i++) {
    const off = i * 0.048;
    const pTop = new THREE.Mesh(leadGeoX, leadMat);
    pTop.position.set(off, -0.025, -0.45);
    const pBot = new THREE.Mesh(leadGeoX, leadMat);
    pBot.position.set(off, -0.025, 0.45);
    const pLeft = new THREE.Mesh(leadGeoZ, leadMat);
    pLeft.position.set(-0.45, -0.025, off);
    const pRight = new THREE.Mesh(leadGeoZ, leadMat);
    pRight.position.set(0.45, -0.025, off);
    dspGroup.add(pTop, pBot, pLeft, pRight);
  }

  // --- U2: Ultra-Low Latency AFE Stage (Left Section) ---
  const afeChipGeo = createBeveledSlab(0.46, 0.46, 0.08, 0.03, 0.015, 0.014, 2);
  const afeChip = new THREE.Mesh(afeChipGeo, dspBodyMat);
  afeChip.position.set(-1.32, 0.14, 0.05);
  pcbGroup.add(afeChip);

  // Precision WIMA-style film audio capacitors (Braun orange-red & matte anthracite)
  const wimaOrangeMat = registerPcbMat(
    new THREE.MeshStandardMaterial({
      color: 0xd94b16,
      metalness: 0.05,
      roughness: 0.35,
    })
  );
  const filmCapGeo = createBeveledSlab(0.24, 0.14, 0.22, 0.02, 0.012, 0.012, 2);
  const filmPositions: [number, number][] = [
    [-1.65, -0.35],
    [-1.65, -0.14],
    [-1.65, 0.34],
    [-1.18, 0.48],
  ];
  for (const [fx, fz] of filmPositions) {
    const fc = new THREE.Mesh(filmCapGeo, wimaOrangeMat);
    fc.position.set(fx, 0.21, fz);
    pcbGroup.add(fc);
  }

  // Precision brushed aluminum electrolytic capacitors
  const alumMat = registerPcbMat(
    new THREE.MeshStandardMaterial({
      color: 0xbcc4cf,
      metalness: 0.92,
      roughness: 0.24,
      envMapIntensity: 1.5,
    })
  );
  const capGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.26, 20);
  const capCoords: [number, number][] = [
    [-1.02, -0.42],
    [-0.78, -0.42],
    [0.85, 0.56],
    [1.12, 0.56],
  ];
  for (const [cx, cz] of capCoords) {
    const c = new THREE.Mesh(capGeo, alumMat);
    c.position.set(cx, 0.23, cz);
    pcbGroup.add(c);
  }

  // --- MOD-03: RF Shield Can + BLE Control Bridge (Upper Right Section) ---
  const rfTex = createRFShieldTexture();
  const rfShieldSideMat = registerPcbMat(
    new THREE.MeshStandardMaterial({
      color: 0xaab2bd,
      metalness: 0.92,
      roughness: 0.28,
      envMapIntensity: 1.55,
    })
  );
  const rfShieldTopMat = registerPcbMat(
    new THREE.MeshStandardMaterial({
      map: rfTex,
      metalness: 0.85,
      roughness: 0.3,
      envMapIntensity: 1.45,
    })
  );
  const rfGeo = createBeveledSlab(0.84, 0.64, 0.18, 0.05, 0.02, 0.02, 3);
  const rfMesh = new THREE.Mesh(rfGeo, rfShieldSideMat);
  rfMesh.position.set(1.22, 0.19, -0.68);
  pcbGroup.add(rfMesh);

  const rfCap = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.56), rfShieldTopMat);
  rfCap.rotation.x = -Math.PI / 2;
  rfCap.position.set(1.22, 0.282, -0.68);
  pcbGroup.add(rfCap);

  // Crystal Oscillator (Gold-capped precision 24.576MHz audio clock near DSP)
  const xtalGeo = createBeveledSlab(0.24, 0.16, 0.07, 0.015, 0.01, 0.01, 2);
  const xtal = new THREE.Mesh(xtalGeo, goldMat);
  xtal.position.set(-0.58, 0.14, 0.42);
  pcbGroup.add(xtal);

  // SMD decoupling capacitor & resistor arrays (gives authentic high-density look)
  const smdBodyMat = registerPcbMat(
    new THREE.MeshStandardMaterial({
      color: 0x26221e,
      metalness: 0.2,
      roughness: 0.45,
    })
  );
  const smdGeo = new THREE.BoxGeometry(0.08, 0.036, 0.045);
  const smdCoords: [number, number][] = [];
  for (let i = 0; i < 12; i++) {
    smdCoords.push([-0.68 + i * 0.125, -0.64]);
    smdCoords.push([-0.68 + i * 0.125, 0.68]);
  }
  for (let i = 0; i < 6; i++) {
    smdCoords.push([-0.82, -0.25 + i * 0.11]);
    smdCoords.push([0.82, -0.25 + i * 0.11]);
  }
  for (const [sx, sz] of smdCoords) {
    const smd = new THREE.Mesh(smdGeo, smdBodyMat);
    smd.position.set(sx, 0.125, sz);
    pcbGroup.add(smd);
  }

  // 6.35mm TRS Audio Input / Output Jacks (Left & Right PCB edges)
  const jackHousingMat = registerPcbMat(
    new THREE.MeshStandardMaterial({
      color: 0x14161b,
      metalness: 0.25,
      roughness: 0.55,
    })
  );
  const buildAudioJack = (side: -1 | 1, zPos: number) => {
    const jGroup = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.38), jackHousingMat);
    box.position.set(side * (pcbW / 2 - 0.16), 0.26, zPos);
    jGroup.add(box);

    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.135, 0.22, 24),
      alumMat
    );
    sleeve.rotation.z = Math.PI / 2;
    sleeve.position.set(side * (W / 2 + 0.04), 0.26, zPos);
    jGroup.add(sleeve);

    const hexNut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.175, 0.06, 6),
      alumMat
    );
    hexNut.rotation.z = Math.PI / 2;
    hexNut.position.set(side * (W / 2 + 0.03), 0.26, zPos);
    jGroup.add(hexNut);

    pcbGroup.add(jGroup);
  };
  buildAudioJack(-1, 0.05); // Input Jack (AFE side)
  buildAudioJack(1, 0.05); // Output Jack
  buildAudioJack(1, 0.62); // Stereo Out / Exp Jack

  // Rear USB-C & 9V DC Ports
  const usbc = new THREE.Mesh(
    createBeveledSlab(0.32, 0.26, 0.12, 0.04, 0.012, 0.012, 2),
    alumMat
  );
  usbc.position.set(0.35, 0.17, -pcbD / 2 + 0.05);
  pcbGroup.add(usbc);

  const dcJack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.34), jackHousingMat);
  dcJack.position.set(-0.35, 0.24, -pcbD / 2 + 0.08);
  pcbGroup.add(dcJack);

  // Internal Potentiometer Shafts (stay visible on PCB when aluminum top lifts!)
  const knobXPositions = [-1.12, 0, 1.12];
  const shaftGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.38, 16);
  const potBaseGeo = new THREE.BoxGeometry(0.32, 0.18, 0.32);
  for (const kx of knobXPositions) {
    const potBase = new THREE.Mesh(potBaseGeo, alumMat);
    potBase.position.set(kx, 0.19, -0.78);
    const shaft = new THREE.Mesh(shaftGeo, goldMat);
    shaft.position.set(kx, 0.44, -0.78);
    pcbGroup.add(potBase, shaft);
  }

  // =========================================================
  // 3. GLOWING 3D COPPER SIGNAL TRACES (Act 3 Signal Flow)
  // =========================================================
  const tracePaths: THREE.Vector3[][] = [
    // Primary audio path: Input Jack -> AFE -> DSP -> Output Jack
    [
      new THREE.Vector3(-2.05, 0.12, 0.05),
      new THREE.Vector3(-1.32, 0.12, 0.05),
      new THREE.Vector3(-0.92, 0.12, 0.05),
      new THREE.Vector3(-0.72, 0.12, 0.02),
      new THREE.Vector3(-0.42, 0.12, 0.02),
    ],
    [
      new THREE.Vector3(0.42, 0.12, 0.02),
      new THREE.Vector3(0.85, 0.12, 0.02),
      new THREE.Vector3(1.15, 0.12, 0.05),
      new THREE.Vector3(2.05, 0.12, 0.05),
    ],
    // Parallel stereo harmonic bus
    [
      new THREE.Vector3(-1.95, 0.12, 0.16),
      new THREE.Vector3(-1.12, 0.12, 0.16),
      new THREE.Vector3(-0.85, 0.12, 0.1),
      new THREE.Vector3(-0.42, 0.12, 0.1),
    ],
    [
      new THREE.Vector3(0.42, 0.12, 0.1),
      new THREE.Vector3(0.95, 0.12, 0.1),
      new THREE.Vector3(1.26, 0.12, 0.34),
      new THREE.Vector3(1.52, 0.12, 0.62),
      new THREE.Vector3(2.05, 0.12, 0.62),
    ],
    // DSP -> BLE Control Bridge Telemetry Trace
    [
      new THREE.Vector3(0.15, 0.12, -0.42),
      new THREE.Vector3(0.15, 0.12, -0.68),
      new THREE.Vector3(0.78, 0.12, -0.68),
    ],
  ];

  tracePaths.forEach((pts, idx) => {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.08);
    const tubeGeo = new THREE.TubeGeometry(curve, 56, 0.019, 8, false);
    const shaderMat = createSignalTraceShader(idx * 0.21);
    traceShaderMaterials.push(shaderMat);
    const traceMesh = new THREE.Mesh(tubeGeo, shaderMat);
    pcbGroup.add(traceMesh);
  });

  // =========================================================
  // 4. EXPLODABLE ANODIZED ALUMINUM TOP ENCLOSURE
  // =========================================================
  const topTex = createChassisTopTextures();
  const chassisSideMat = registerTopSolid(
    new THREE.MeshStandardMaterial({
      color: 0x1a1d24,
      metalness: 0.88,
      roughness: 0.32,
      envMapIntensity: 1.5,
    })
  );
  const chassisTopPlateMat = registerTopSolid(
    new THREE.MeshStandardMaterial({
      map: topTex.map,
      roughnessMap: topTex.roughnessMap,
      metalness: 0.82,
      roughness: 0.38,
      envMapIntensity: 1.55,
    })
  );

  // Main beveled anodized aluminum upper shell
  const topShellGeo = createBeveledSlab(W, D, 0.64, 0.24, 0.085, 0.075, 5);
  const topShellMesh = new THREE.Mesh(topShellGeo, chassisSideMat);
  topShellMesh.position.set(0, 0.24, 0);
  topShellGroup.add(topShellMesh);

  // Laser-etched recessed anodized top deck inlay
  const topDeckGeo = new THREE.PlaneGeometry(W - 0.24, D - 0.24);
  const topDeckMesh = new THREE.Mesh(topDeckGeo, chassisTopPlateMat);
  topDeckMesh.rotation.x = -Math.PI / 2;
  topDeckMesh.position.set(0, 0.563, 0);
  topShellGroup.add(topDeckMesh);

  // Wireframe twin for Act 2 dissolve-to-wireframe effect
  addWireframeTwin(topShellGroup, topShellGeo, topShellMesh.position, undefined, 0xb8cce6, 18);

  // Subtle amber status LED above footswitch
  const statusLedMat = new THREE.MeshStandardMaterial({
    color: 0xff6a1a,
    emissive: new THREE.Color('#ff6a1a'),
    emissiveIntensity: 2.2,
    roughness: 0.2,
    transparent: true,
    opacity: 1,
  });
  topSolidMaterials.push(statusLedMat);
  const ledGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.04, 18);
  const ledMesh = new THREE.Mesh(ledGeo, statusLedMat);
  ledMesh.position.set(0, 0.57, 0.22);
  topShellGroup.add(ledMesh);

  // =========================================================
  // 5. PRECISION KNURLED BEVELED ROTARY KNOBS
  // =========================================================
  const knobBodyMat = registerTopSolid(
    new THREE.MeshStandardMaterial({
      color: 0x222630,
      metalness: 0.9,
      roughness: 0.26,
      envMapIntensity: 1.65,
    })
  );
  const knobIndicatorMat = registerTopSolid(
    new THREE.MeshStandardMaterial({
      color: 0xff6a1a,
      emissive: new THREE.Color('#ff5500'),
      emissiveIntensity: 0.35,
      roughness: 0.3,
    })
  );

  const knobRotations = [-0.65, 0.22, 0.85];
  knobXPositions.forEach((kx, i) => {
    const kUnit = new THREE.Group();
    kUnit.position.set(kx, 0.57, -0.78);
    kUnit.rotation.y = knobRotations[i];

    // Stepped beveled machined aluminum skirt + main barrel + top chamfer
    const baseGeo = new THREE.CylinderGeometry(0.28, 0.31, 0.08, 32);
    const bodyGeo = new THREE.CylinderGeometry(0.25, 0.265, 0.32, 36);
    const capGeo = new THREE.CylinderGeometry(0.215, 0.25, 0.05, 36);

    const base = new THREE.Mesh(baseGeo, knobBodyMat);
    base.position.y = 0.04;
    const body = new THREE.Mesh(bodyGeo, knobBodyMat);
    body.position.y = 0.24;
    const cap = new THREE.Mesh(capGeo, knobBodyMat);
    cap.position.y = 0.425;

    // Braun orange machined position indicator inlay
    const indGeo = new THREE.BoxGeometry(0.032, 0.025, 0.14);
    const ind = new THREE.Mesh(indGeo, knobIndicatorMat);
    ind.position.set(0, 0.448, -0.09);

    kUnit.add(base, body, cap, ind);
    addWireframeTwin(kUnit, bodyGeo, body.position, undefined, 0xd4a853, 24);
    addWireframeTwin(kUnit, capGeo, cap.position, undefined, 0xd4a853, 24);
    knobsGroup.add(kUnit);
  });

  // =========================================================
  // 6. CNC STAINLESS STEEL FOOTSWITCH
  // =========================================================
  const steelMat = registerTopSolid(
    new THREE.MeshStandardMaterial({
      color: 0xc9d0da,
      metalness: 0.96,
      roughness: 0.18,
      envMapIntensity: 1.8,
    })
  );

  const fsUnit = new THREE.Group();
  fsUnit.position.set(0, 0.56, 0.78);

  const washerGeo = new THREE.CylinderGeometry(0.27, 0.28, 0.03, 32);
  const nutGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.09, 6);
  const collarGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.14, 28);
  const plungerGeo = new THREE.CylinderGeometry(0.12, 0.13, 0.2, 28);
  const plungerTopGeo = new THREE.CylinderGeometry(0.095, 0.12, 0.035, 28);

  const washer = new THREE.Mesh(washerGeo, steelMat);
  washer.position.y = 0.015;
  const nut = new THREE.Mesh(nutGeo, steelMat);
  nut.position.y = 0.075;
  const collar = new THREE.Mesh(collarGeo, steelMat);
  collar.position.y = 0.17;
  const plunger = new THREE.Mesh(plungerGeo, steelMat);
  plunger.position.y = 0.32;
  const plungerTop = new THREE.Mesh(plungerTopGeo, steelMat);
  plungerTop.position.y = 0.435;

  fsUnit.add(washer, nut, collar, plunger, plungerTop);
  addWireframeTwin(fsUnit, nutGeo, nut.position, undefined, 0xb8cce6, 20);
  addWireframeTwin(fsUnit, plungerGeo, plunger.position, undefined, 0xb8cce6, 24);
  footswitchGroup.add(fsUnit);

  // =========================================================
  // 7. CORNER CNC HEX FASTENERS (lift ahead of enclosure!)
  // =========================================================
  const screwGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.05, 6);
  for (const [cx, cz] of cornerCoords) {
    const screw = new THREE.Mesh(screwGeo, steelMat);
    screw.position.set(cx, 0.57, cz);
    fastenersGroup.add(screw);
    addWireframeTwin(fastenersGroup, screwGeo, screw.position, undefined, 0xd4a853, 20);
  }

  // =========================================================
  // 8. ACT 3/4 ENGINEERING COORDINATE GRID
  // =========================================================
  const gridMaterial = createEngineeringGridMaterial();
  const gridMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), gridMaterial);
  gridMesh.rotation.x = -Math.PI / 2;
  gridMesh.position.y = -0.18;
  root.add(gridMesh);

  // =========================================================
  // 9. 3D ANCHOR POINTS FOR SILKSCREEN CALLOUTS & CAMERA TARGETS
  // =========================================================
  const anchorHardware = new THREE.Object3D();
  anchorHardware.position.set(0.0, 0.22, 0.05);
  pcbGroup.add(anchorHardware);

  const anchorAFE = new THREE.Object3D();
  anchorAFE.position.set(-1.38, 0.24, 0.08);
  pcbGroup.add(anchorAFE);

  const anchorBLE = new THREE.Object3D();
  anchorBLE.position.set(1.28, 0.28, -0.68);
  pcbGroup.add(anchorBLE);

  const anchorDSP = new THREE.Object3D();
  anchorDSP.position.set(0, 0.16, 0.02);
  pcbGroup.add(anchorDSP);

  return {
    root,
    bottomTray,
    pcbGroup,
    topShellGroup,
    knobsGroup,
    footswitchGroup,
    fastenersGroup,
    traceShaderMaterials,
    gridMaterial,
    topSolidMaterials,
    topWireframeMaterials,
    pcbFadeMaterials,
    statusLedMat,
    anchors: {
      hardware: anchorHardware,
      afe: anchorAFE,
      ble: anchorBLE,
      dsp: anchorDSP,
    },
  };
}
