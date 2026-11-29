import type { AnchorScreenCoords } from '../scene/experience';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export interface NodeBypassState {
  gate: boolean;
  nam: boolean;
  ir: boolean;
  delay: boolean;
  reverb: boolean;
}

const EZSHELL_PACKETS = [
  { dir: 'TX', msg: '0x4A NODE.NAM.GAIN = 0.74' },
  { dir: 'RX', msg: 'ACK [0.39ms] CRC=0x8F OK' },
  { dir: 'TX', msg: '0x51 NODE.IR.SLOT = "V30_412_SM57"' },
  { dir: 'RX', msg: 'TELEM DSP=34.2% LAT=1.18ms' },
  { dir: 'TX', msg: '0x62 NODE.DELAY.TIME = 375ms' },
  { dir: 'RX', msg: 'ACK [0.41ms] SYNC LOCKED' },
  { dir: 'TX', msg: '0x70 NODE.REVERB.MIX = 0.28' },
  { dir: 'RX', msg: 'BLE RSSI=-51dBm JITTER=0.14ms' },
];

export class SignalAndCalloutController {
  private calloutSvg: SVGSVGElement;
  private cardHardware: HTMLElement;
  private cardAFE: HTMLElement;
  private cardBLE: HTMLElement;

  private signalCanvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private signalChainWrap: HTMLElement;
  private dspNodes: HTMLButtonElement[];
  private ecoPanels: HTMLElement;
  private ecoEzShell: HTMLElement;
  private ecoMobile: HTMLElement;
  private ezStream: HTMLElement;

  private lastPacketTime = 0;
  private packetCounter = 0;
  private dpr = Math.min(window.devicePixelRatio || 1, 2);

  constructor() {
    this.calloutSvg = document.getElementById('callout-svg') as unknown as SVGSVGElement;
    this.cardHardware = document.getElementById('callout-hardware')!;
    this.cardAFE = document.getElementById('callout-afe')!;
    this.cardBLE = document.getElementById('callout-ble')!;

    this.signalCanvas = document.getElementById('signal-canvas') as HTMLCanvasElement;
    this.ctx = this.signalCanvas.getContext('2d')!;
    this.signalChainWrap = document.getElementById('signal-chain-wrap')!;
    this.dspNodes = Array.from(document.querySelectorAll<HTMLButtonElement>('.dsp-node'));
    this.ecoPanels = document.getElementById('ecosystem-panels')!;
    this.ecoEzShell = document.getElementById('eco-ezshell')!;
    this.ecoMobile = document.getElementById('eco-mobile')!;
    this.ezStream = document.getElementById('ezshell-stream')!;

    this.handleResize();
    window.addEventListener('resize', this.handleResize);
  }

  private handleResize = (): void => {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.signalCanvas.width = Math.floor(window.innerWidth * this.dpr);
    this.signalCanvas.height = Math.floor(window.innerHeight * this.dpr);
  };

  /**
   * Updates Act 2 1px silkscreen callout leader lines snapped directly to 3D hardware anchors
   */
  public updateCallouts(scroll: number, anchors: AnchorScreenCoords): void {
    const act2Layer = document.getElementById('act2-layer')!;
    const layerAlpha = smoothstep(0.21, 0.28, scroll) * (1.0 - smoothstep(0.45, 0.52, scroll));

    act2Layer.style.opacity = layerAlpha.toFixed(3);
    act2Layer.setAttribute('aria-hidden', layerAlpha < 0.05 ? 'true' : 'false');

    if (layerAlpha < 0.01) {
      this.calloutSvg.innerHTML = '';
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = vw < 960;

    // Staggered reveal per hardware module
    const revealAFE = smoothstep(0.24, 0.31, scroll);
    const revealHW = smoothstep(0.28, 0.35, scroll);
    const revealBLE = smoothstep(0.32, 0.39, scroll);

    // Clean non-overlapping screen card coordinates
    const cardTargets = [
      {
        el: this.cardAFE,
        anchor: anchors.afe,
        cardX: mobile ? 24 : Math.max(84, vw * 0.07),
        cardY: mobile ? vh * 0.64 : vh * 0.64,
        alignRight: false,
        reveal: revealAFE,
      },
      {
        el: this.cardHardware,
        anchor: anchors.hardware,
        cardX: mobile ? vw - 268 : Math.min(vw - 332, vw * 0.72),
        cardY: mobile ? vh * 0.74 : vh * 0.66,
        alignRight: true,
        reveal: revealHW,
      },
      {
        el: this.cardBLE,
        anchor: anchors.ble,
        cardX: mobile ? vw - 268 : Math.min(vw - 332, vw * 0.70),
        cardY: mobile ? vh * 0.26 : vh * 0.25,
        alignRight: true,
        reveal: revealBLE,
      },
    ];

    let svgMarkup = '';

    for (const item of cardTargets) {
      item.el.style.left = `${item.cardX}px`;
      item.el.style.top = `${item.cardY}px`;
      item.el.style.opacity = (item.reveal * layerAlpha).toFixed(3);
      item.el.style.transform = `translateY(${(1 - item.reveal) * 10}px)`;

      if (item.reveal > 0.05 && item.anchor.visible) {
        const ax = item.anchor.x;
        const ay = item.anchor.y;
        const tx = item.alignRight ? item.cardX : item.cardX + 210;
        const ty = item.cardY + 18;
        const elbowX = ax + (tx - ax) * 0.48;
        const opacity = (item.reveal * layerAlpha).toFixed(3);

        svgMarkup += `
          <g opacity="${opacity}">
            <polyline
              points="${ax.toFixed(1)},${ay.toFixed(1)} ${elbowX.toFixed(1)},${ty.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)}"
              fill="none"
              stroke="rgba(255, 255, 255, 0.36)"
              stroke-width="0.85"
            />
            <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="2.6" fill="#ff6a1a" />
          </g>
        `;
      }
    }

    this.calloutSvg.innerHTML = svgMarkup;
  }

  /**
   * Updates Act 3 (Dynamic Morphing Signal Chain & Oscilloscope Ribbon)
   * and Act 4 (Ecosystem Handoff: ezShell Protocol Bus + Mobile App Wireframe + Connection Lines)
   */
  public updateSignalAndEcosystem(
    scroll: number,
    timeSec: number,
    audioWaveform: Float32Array | null,
    audioEnergy: number,
    bypassState: NodeBypassState
  ): void {
    const act34Layer = document.getElementById('act34-layer')!;
    const act3Caption = document.getElementById('act3-caption')!;
    const act4Caption = document.getElementById('act4-caption')!;

    const act34In = smoothstep(0.55, 0.63, scroll);
    act34Layer.style.opacity = act34In.toFixed(3);

    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const W = window.innerWidth;
    const H = window.innerHeight;
    ctx.clearRect(0, 0, W, H);

    if (act34In < 0.01) {
      this.signalChainWrap.style.pointerEvents = 'none';
      this.ecoPanels.style.pointerEvents = 'none';
      return;
    }

    // Act 3 caption visible 54% -> 75%
    const act3Alpha = smoothstep(0.54, 0.61, scroll) * (1.0 - smoothstep(0.73, 0.79, scroll));
    act3Caption.style.opacity = act3Alpha.toFixed(3);
    act3Caption.style.transform = `translateY(${(1 - act3Alpha) * 14}px)`;

    // Act 4 transition progress (75% -> 94%)
    const tEco = smoothstep(0.75, 0.89, scroll);
    act4Caption.style.opacity = tEco.toFixed(3);
    act4Caption.style.transform = `translateY(${(1 - tEco) * 14}px)`;

    // Morph Signal Chain: centered & prominent in Act 3 -> cleanly positioned below Act 4 header without overlap
    const chainScale = 1.0 - tEco * 0.2;
    const chainTopPct = 56 - tEco * 13; // 56% -> 43% (clear of Act 4 top caption & above ecosystem panels)
    this.signalChainWrap.style.top = `${chainTopPct}%`;
    this.signalChainWrap.style.transform = `translate(-50%, -50%) scale(${chainScale.toFixed(3)})`;
    this.signalChainWrap.style.opacity = act34In.toFixed(3);
    this.signalChainWrap.style.pointerEvents = act34In > 0.35 ? 'auto' : 'none';

    // Progressive illumination of the 5 DSP nodes synced with audio engagement (0.54 -> 0.72)
    const keys: (keyof NodeBypassState)[] = ['gate', 'nam', 'ir', 'delay', 'reverb'];
    const litFactors: number[] = [];
    this.dspNodes.forEach((btn, idx) => {
      const start = 0.53 + idx * 0.034;
      const lit = smoothstep(start, start + 0.035, scroll);
      const bypassed = bypassState[keys[idx]];
      litFactors.push(bypassed ? 0 : lit);

      btn.classList.toggle('is-lit', lit > 0.45 && !bypassed);
      btn.classList.toggle('is-bypassed', bypassed);
    });

    // Act 4 Ecosystem Panels fade & rise in
    this.ecoPanels.style.opacity = tEco.toFixed(3);
    this.ecoPanels.style.transform = `translate(-50%, ${(1 - tEco) * 28}px)`;
    this.ecoPanels.style.pointerEvents = tEco > 0.45 ? 'auto' : 'none';

    // Tick live ezShell telemetry packets when Act 4 is visible
    if (tEco > 0.35 && timeSec - this.lastPacketTime > 1.15) {
      this.lastPacketTime = timeSec;
      this.pushEzShellPacket(timeSec);
    }

    // =========================================================
    // 1. REAL-TIME MORPHING OSCILLOSCOPE WAVEFORM RIBBON
    // Waveform visibly transforms across the 5 DSP stages:
    //   [GATE] tight clean pluck
    //   -> [NAM AMP] rich asymmetric clipped harmonic overdrive
    //   -> [IR CAB] warm rounded speaker-filtered resonance
    //   -> [DELAY] rhythmic trailing ghost echoes
    //   -> [REVERB] lush stereo diffused shimmer envelope
    // =========================================================
    const chainRect = this.signalChainWrap.getBoundingClientRect();
    const waveCenterY = chainRect.top + chainRect.height * 0.38;
    const waveLeft = Math.max(24, chainRect.left - 30);
    const waveRight = Math.min(W - 24, chainRect.right + 30);
    const waveSpan = Math.max(100, waveRight - waveLeft);

    const drawRibbon = (layerOffset: number, alphaScale: number, width: number, strokeStyle: string) => {
      ctx.beginPath();
      const samples = 220;
      const energy = 0.38 + audioEnergy * 0.95;

      for (let i = 0; i <= samples; i++) {
        const u = i / samples; // 0 -> 1 across the 5 DSP nodes
        const x = waveLeft + u * waveSpan;

        // Soft edge fade
        const edgeEnv = Math.sin(u * Math.PI);

        // Base clean electric guitar wave (live audio or procedural harmonic string)
        let sample = 0;
        if (audioWaveform && audioWaveform.length > 0) {
          const idx = Math.floor(u * (audioWaveform.length - 1));
          sample = audioWaveform[idx] * 1.45;
        } else {
          const phase = u * 18.0 - timeSec * 5.2 + layerOffset;
          const pluckEnv = 0.55 + 0.45 * Math.sin(timeSec * 2.2 - u * 2.4);
          sample =
            (Math.sin(phase) * 0.65 +
              Math.sin(phase * 2.02) * 0.25 +
              Math.sin(phase * 3.01) * 0.1) *
            pluckEnv;
        }

        // Stage-by-stage waveform character mutation!
        // Stage 1: GATE (0.0 - 0.22) -> clean tight amplitude
        let yVal = sample * 26 * energy;

        // Stage 2: NAM AMP (0.20 - 0.44) -> harmonic saturation / asymmetric tube clipping
        const wNam = smoothstep(0.18, 0.28, u) * litFactors[1];
        if (wNam > 0) {
          const driven = Math.tanh(sample * 2.9) * 34 * energy;
          const harmonic = Math.sin(u * 68 - timeSec * 14.0) * 7.5 * wNam * energy;
          yVal = yVal * (1 - wNam) + (driven + harmonic) * wNam;
        }

        // Stage 3: IR CAB (0.42 - 0.64) -> smoother resonant mid-punch contour
        const wIr = smoothstep(0.40, 0.52, u) * litFactors[2];
        if (wIr > 0) {
          yVal = yVal * (1 - wIr * 0.22) + Math.sin(u * 24 - timeSec * 7.2) * 12 * wIr * energy;
        }

        // Stage 4: DELAY (0.62 - 0.82) -> repeating ghost modulation
        const wDelay = smoothstep(0.60, 0.72, u) * litFactors[3];
        if (wDelay > 0) {
          const echo = Math.sin((u - 0.11) * 26 - timeSec * 7.2 + 1.4) * 16 * wDelay * energy;
          yVal += echo * 0.65;
        }

        // Stage 5: REVERB (0.80 - 1.0) -> lush ambient diffused bloom
        const wReverb = smoothstep(0.78, 0.90, u) * litFactors[4];
        if (wReverb > 0) {
          const shimmer =
            (Math.sin(u * 14 - timeSec * 3.4 + layerOffset * 2.1) * 14 +
              Math.cos(u * 32 + timeSec * 4.5) * 8) *
            wReverb *
            energy;
          yVal += shimmer * 0.7;
        }

        const y = waveCenterY + yVal * edgeEnv * (1 - tEco * 0.35);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = width;
      ctx.globalAlpha = act34In * alphaScale;
      ctx.stroke();
    };

    // Draw background subtle reference axis
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(waveLeft, waveCenterY);
    ctx.lineTo(waveRight, waveCenterY);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Minimalist razor-thin dual oscilloscope trace (subtle silver ghost + crisp Braun orange core)
    drawRibbon(-0.3, 0.24, 1.0, 'rgba(255, 255, 255, 0.45)');
    drawRibbon(0.0, 0.88, 1.4, '#ff6a1a');
    ctx.restore();

    // =========================================================
    // 2. ACT 4 ECOSYSTEM CONNECTION BUS VECTORS
    // Draws animated hairline data buses from the shrunk DSP chain
    // down to the ezShell Protocol Terminal & Mobile Companion App
    // =========================================================
    if (tEco > 0.04) {
      const ezRect = this.ecoEzShell.getBoundingClientRect();
      const mobRect = this.ecoMobile.getBoundingClientRect();

      const chainMidBottomX = chainRect.left + chainRect.width * 0.5;
      const chainBottomY = chainRect.bottom + 4;

      const drawBus = (
        x1: number,
        y1: number,
        x2: number,
        y2: number,
        color: string,
        pulseSpeed: number
      ) => {
        const midY = y1 + (y2 - y1) * 0.52;
        ctx.save();
        ctx.globalAlpha = tEco * 0.82;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1, midY);
        ctx.lineTo(x2, midY);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Animated traveling protocol packet dot
        const t = (timeSec * pulseSpeed) % 1;
        const seg1 = Math.abs(midY - y1);
        const seg2 = Math.abs(x2 - x1);
        const seg3 = Math.abs(y2 - midY);
        const total = seg1 + seg2 + seg3 || 1;
        let d = t * total;
        let px = x1;
        let py = y1;
        if (d <= seg1) {
          py = y1 + (midY >= y1 ? d : -d);
        } else if (d <= seg1 + seg2) {
          d -= seg1;
          py = midY;
          px = x1 + (x2 >= x1 ? d : -d);
        } else {
          d -= seg1 + seg2;
          px = x2;
          py = midY + (y2 >= midY ? d : -d);
        }

        ctx.fillStyle = '#f3f4f6';
        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Subtle endpoint pins
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fillRect(x1 - 2, y1 - 2, 4, 4);
        ctx.fillRect(x2 - 2, y2 - 2, 4, 4);
        ctx.restore();
      };

      // Bus 1: DSP Chain -> ezShell Binary Protocol Bus
      drawBus(
        chainMidBottomX - chainRect.width * 0.14,
        chainBottomY,
        ezRect.left + ezRect.width * 0.42,
        ezRect.top - 2,
        'rgba(255, 255, 255, 0.24)',
        0.48
      );

      // Bus 2: DSP Chain -> Mobile Companion BLE App Wireframe
      drawBus(
        chainMidBottomX + chainRect.width * 0.18,
        chainBottomY,
        mobRect.left + mobRect.width * 0.5,
        mobRect.top - 2,
        'rgba(255, 255, 255, 0.24)',
        0.38
      );
    }
  }

  private pushEzShellPacket(timeSec: number): void {
    const pkt = EZSHELL_PACKETS[this.packetCounter % EZSHELL_PACKETS.length];
    this.packetCounter++;

    const mins = Math.floor(timeSec / 60)
      .toString()
      .padStart(2, '0');
    const secs = (timeSec % 60).toFixed(2).padStart(5, '0');

    const line = document.createElement('div');
    line.className = 'ez-line';
    line.innerHTML = `<span class="ez-ts">${mins}:${secs}</span> <span class="${
      pkt.dir === 'TX' ? 'ez-tx' : 'ez-rx'
    }">${pkt.dir}</span> ${pkt.msg}`;

    this.ezStream.appendChild(line);
    while (this.ezStream.children.length > 4) {
      this.ezStream.removeChild(this.ezStream.firstChild!);
    }
  }
}
