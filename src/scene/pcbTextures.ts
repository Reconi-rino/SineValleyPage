import * as THREE from 'three';

export interface PCBTextureBundle {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export interface ChassisTextureBundle {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Generates high-resolution procedural PBR maps for the 6-layer
 * Matte Black Soldermask + ENIG Immersion Gold PCB.
 */
export function createPCBTextures(): PCBTextureBundle {
  const W = 2048;
  const H = 1408;

  // 1. Albedo / Color Canvas
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const ctx = colorCanvas.getContext('2d')!;

  // 2. Roughness Canvas (white = rough matte soldermask, dark = glossy gold/copper)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const rctx = roughCanvas.getContext('2d')!;

  // 3. Bump Canvas (bright = raised copper traces & silkscreen)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bctx = bumpCanvas.getContext('2d')!;

  // Base Matte Black Soldermask
  ctx.fillStyle = '#0d0f13';
  ctx.fillRect(0, 0, W, H);

  rctx.fillStyle = '#b8b8b8'; // ~0.72 velvet matte roughness
  rctx.fillRect(0, 0, W, H);

  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, W, H);

  // Subtle fiberglass micro-weave & soldermask grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const v = Math.random() > 0.5 ? 22 : 8;
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.16)`;
    ctx.fillRect(x, y, 2, 2);

    const rv = 165 + Math.floor(Math.random() * 35);
    rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rctx.fillRect(x, y, 3, 3);
  }

  // Ground plane pour borders (slightly raised darker charcoal zones)
  ctx.strokeStyle = '#181c24';
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, W - 84, H - 84);
  bctx.strokeStyle = '#606060';
  bctx.lineWidth = 4;
  bctx.strokeRect(42, 42, W - 84, H - 84);

  // Helper: draw buried dark copper traces (visible through matte black soldermask!)
  const drawCopperTrace = (pts: [number, number][], width = 5, gold = false) => {
    const drawPath = (c: CanvasRenderingContext2D) => {
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        c.lineTo(pts[i][0], pts[i][1]);
      }
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.lineWidth = width;
      c.stroke();
    };

    ctx.strokeStyle = gold ? '#d2a54b' : '#1b2029';
    drawPath(ctx);

    rctx.strokeStyle = gold ? '#303030' : '#858585';
    drawPath(rctx);

    bctx.strokeStyle = gold ? '#e8e8e8' : '#969696';
    drawPath(bctx);
  };

  // Parallel bus routing around main DSP (center) -> AFE (left) -> BLE (right-top)
  for (let i = -5; i <= 5; i++) {
    const dy = i * 16;
    // Left AFE bus into DSP
    drawCopperTrace(
      [
        [300, 704 + dy],
        [520, 704 + dy],
        [590, 704 + dy * 0.7],
        [840, 704 + dy * 0.7],
      ],
      4.5
    );
    // Right Output bus out of DSP
    drawCopperTrace(
      [
        [1200, 704 + dy * 0.7],
        [1460, 704 + dy * 0.7],
        [1530, 704 + dy],
        [1760, 704 + dy],
      ],
      4.5
    );
  }

  // Vertical differential buses to top pots & BLE shield
  for (let i = -4; i <= 4; i++) {
    const dx = i * 18;
    drawCopperTrace(
      [
        [1024 + dx, 520],
        [1024 + dx, 360],
        [1110 + dx * 1.4, 270],
        [1340 + dx * 1.4, 270],
      ],
      4
    );
    drawCopperTrace(
      [
        [1024 + dx, 890],
        [1024 + dx, 1120],
        [980 + dx * 1.8, 1210],
      ],
      4
    );
  }

  // Immersion Gold (ENIG) PCB Meander Antenna (top right BLE section)
  const antX = 1660;
  const antY = 230;
  const meander: [number, number][] = [];
  for (let s = 0; s < 7; s++) {
    const x = antX + s * 34;
    if (s % 2 === 0) {
      meander.push([x, antY + 130], [x, antY], [x + 18, antY]);
    } else {
      meander.push([x, antY], [x, antY + 130], [x + 18, antY + 130]);
    }
  }
  drawCopperTrace(meander, 9, true);

  // Helper: ENIG Immersion Gold Via / Pad
  const drawGoldPad = (x: number, y: number, rOuter: number, rHole = 0) => {
    ctx.fillStyle = '#d4a853';
    ctx.beginPath();
    ctx.arc(x, y, rOuter, 0, Math.PI * 2);
    ctx.fill();

    rctx.fillStyle = '#262626';
    rctx.beginPath();
    rctx.arc(x, y, rOuter, 0, Math.PI * 2);
    rctx.fill();

    bctx.fillStyle = '#ffffff';
    bctx.beginPath();
    bctx.arc(x, y, rOuter, 0, Math.PI * 2);
    bctx.fill();

    if (rHole > 0) {
      ctx.fillStyle = '#060709';
      ctx.beginPath();
      ctx.arc(x, y, rHole, 0, Math.PI * 2);
      ctx.fill();
      bctx.fillStyle = '#000000';
      bctx.beginPath();
      bctx.arc(x, y, rHole, 0, Math.PI * 2);
      bctx.fill();
    }
  };

  // Corner ENIG mounting holes with stitched ground vias
  const mountPts: [number, number][] = [
    [105, 105],
    [W - 105, 105],
    [105, H - 105],
    [W - 105, H - 105],
  ];
  for (const [mx, my] of mountPts) {
    drawGoldPad(mx, my, 42, 22);
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      drawGoldPad(mx + Math.cos(ang) * 58, my + Math.sin(ang) * 58, 7, 3);
    }
  }

  // Dense ground-stitching via fence around AFE & RF zones
  for (let x = 140; x <= W - 140; x += 68) {
    drawGoldPad(x, 66, 6.5, 2.8);
    drawGoldPad(x, H - 66, 6.5, 2.8);
  }
  for (let y = 160; y <= H - 160; y += 68) {
    drawGoldPad(66, y, 6.5, 2.8);
    drawGoldPad(W - 66, y, 6.5, 2.8);
  }

  // Test point row & JTAG/SWD gold programming header
  for (let i = 0; i < 10; i++) {
    drawGoldPad(790 + i * 48, 1260, 12, 5.5);
  }

  // Crisp White Technical Silkscreen Graphics & Designators
  ctx.strokeStyle = 'rgba(230, 236, 245, 0.45)';
  ctx.fillStyle = 'rgba(230, 236, 245, 0.58)';
  ctx.lineWidth = 2.5;
  ctx.font = '600 22px "JetBrains Mono", monospace';

  // Section Isolation Boxes (Silkscreen)
  ctx.setLineDash([10, 8]);
  ctx.strokeRect(145, 420, 460, 560); // AFE Zone
  ctx.strokeRect(1380, 160, 520, 390); // BLE RF Zone
  ctx.setLineDash([]);

  // Silkscreen Typography
  ctx.fillText('GEMFX CORE ENGINE // REV 4.2', 145, 175);
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(212, 168, 83, 0.85)';
  ctx.fillText('SINEVALLEY ACOUSTICS · 6L ENIG', 145, 206);

  ctx.fillStyle = 'rgba(230, 236, 245, 0.52)';
  ctx.fillText('AFE // 32-BIT ULTRA-LOW LATENCY', 165, 456);
  ctx.fillText('U1 // GEMFX-DSP-M4', 865, 488);
  ctx.fillText('RF // BLE 5.3 SHIELDED BRIDGE', 1400, 198);
  ctx.fillText('JTAG / ezShell UART DEBUG', 785, 1228);

  // Subtle silkscreen registration fiducials
  const fiducials: [number, number][] = [
    [220, 1240],
    [1820, 1240],
  ];
  for (const [fx, fy] of fiducials) {
    drawGoldPad(fx, fy, 11, 0);
    ctx.strokeStyle = 'rgba(230, 236, 245, 0.45)';
    ctx.beginPath();
    ctx.arc(fx, fy, 20, 0, Math.PI * 2);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 8;

  return { map, roughnessMap, bumpMap };
}

/**
 * Generates anodized bead-blasted aluminum top plate texture with
 * Braun / Teenage Engineering-inspired minimal silkscreen graphics.
 */
export function createChassisTopTextures(): ChassisTextureBundle {
  const W = 1600;
  const H = 1100;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const rctx = roughCanvas.getContext('2d')!;

  // Matte dark anodized titanium-black base
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#1e2128');
  grad.addColorStop(0.5, '#171a20');
  grad.addColorStop(1, '#1c1f26');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  rctx.fillStyle = '#5c5c5c'; // ~0.36 satin anodized aluminum roughness
  rctx.fillRect(0, 0, W, H);

  // Fine directional brushed aluminum micro-streaks
  for (let y = 0; y < H; y += 2) {
    const a = 0.015 + Math.random() * 0.025;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    ctx.fillRect(0, y, W, 1);

    const rv = 82 + Math.floor(Math.random() * 24);
    rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rctx.fillRect(0, y, W, 1);
  }

  // Minimal hairline framing border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  // Knob precision dial ticks (3 knobs across upper half)
  const knobPositions = [
    { x: 430, y: 310, label: 'DRIVE' },
    { x: 800, y: 310, label: 'TONE' },
    { x: 1170, y: 310, label: 'LEVEL' },
  ];

  ctx.textAlign = 'center';
  for (const kp of knobPositions) {
    for (let t = 0; t <= 10; t++) {
      const ang = (Math.PI * 0.75) + (t / 10) * (Math.PI * 1.5);
      const r1 = 104;
      const r2 = t % 5 === 0 ? 122 : 114;
      ctx.strokeStyle = t === 10 ? '#ff6a1a' : 'rgba(244, 248, 255, 0.55)';
      ctx.lineWidth = t % 5 === 0 ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.moveTo(kp.x + Math.cos(ang) * r1, kp.y + Math.sin(ang) * r1);
      ctx.lineTo(kp.x + Math.cos(ang) * r2, kp.y + Math.sin(ang) * r2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(248, 250, 255, 0.92)';
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillText(kp.label, kp.x, kp.y + 164);
  }

  // Subtle recessed laser-etched branding on lower left
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(248, 250, 255, 0.92)';
  ctx.font = '600 44px "Space Grotesk", sans-serif';
  ctx.fillText('GEMFX', 110, 880);

  ctx.fillStyle = '#ff7b29';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText('EMBEDDED NEURAL CORE // SV-01', 110, 918);

  // Footswitch label on lower right
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(245, 248, 255, 0.85)';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText('ENGAGE / BYPASS', 800, 965);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 8;

  return { map, roughnessMap };
}
