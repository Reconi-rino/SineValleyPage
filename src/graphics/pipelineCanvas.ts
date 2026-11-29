/**
 * Animated Flat-Graphic Visualizer for the Full-Stack Console:
 * Draws a razor-sharp Swiss vector oscilloscope + real-time 32-band spectral matrix
 * + bidirectional ezShell binary pulse stream linking:
 *   [AFE 硬件] -> [亚毫秒 DSP <0.5ms] <-> [ezShell 协议] <-> [全平台 App]
 */
export class FullStackPipelineCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private width = 0;
  private height = 0;
  private isLight = true;

  private drive = 0.65;
  private space = 0.42;
  private packetPulses: { progress: number; dir: 1 | -1; label: string }[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
  }

  public setTheme(isLight: boolean): void {
    this.isLight = isLight;
  }

  public setParams(drive: number, space: number): void {
    this.drive = Math.max(0, Math.min(1, drive));
    this.space = Math.max(0, Math.min(1, space));
  }

  public firePacket(dir: 1 | -1, label: string): void {
    this.packetPulses.push({ progress: 0, dir, label });
    if (this.packetPulses.length > 8) {
      this.packetPulses.shift();
    }
  }

  private handleResize = (): void => {
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(300, rect.width);
    this.height = Math.max(120, rect.height);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
  };

  public render(
    timeSec: number,
    dt: number,
    audioWaveform: Float32Array | null,
    audioEnergy: number
  ): void {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    if (W <= 0 || H <= 0) return;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const inkRgb = this.isLight ? '17, 18, 20' : '243, 244, 246';
    const sigRgb = this.isLight ? '255, 85, 0' : '255, 106, 26';

    // 1. Subtle architectural timing grid
    ctx.strokeStyle = `rgba(${inkRgb}, ${this.isLight ? 0.06 : 0.045})`;
    ctx.lineWidth = 1;
    const cols = 16;
    for (let c = 1; c < cols; c++) {
      const x = (c / cols) * W;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    const midY = H * 0.5;
    ctx.strokeStyle = `rgba(${inkRgb}, ${this.isLight ? 0.14 : 0.09})`;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(W, midY);
    ctx.stroke();

    // 2. Real-time 32-bar minimalist spectral matrix
    const barCount = 32;
    const specLeft = W * 0.04;
    const specWidth = W * 0.42;
    const energy = 0.42 + audioEnergy * 0.95;

    for (let i = 0; i < barCount; i++) {
      const u = i / (barCount - 1);
      const x = specLeft + u * specWidth;
      const harmonic =
        Math.abs(Math.sin(u * 10 - timeSec * 3.8)) * 0.55 +
        Math.abs(Math.cos(u * 23 + timeSec * 5.2)) * (0.25 + this.drive * 0.55);
      const env = Math.sin(u * Math.PI);
      const barH = Math.max(3, harmonic * env * H * 0.38 * energy);

      ctx.fillStyle =
        u > 0.35 && u < 0.65 && this.drive > 0.45
          ? `rgba(${sigRgb}, ${this.isLight ? 0.65 : 0.55})`
          : `rgba(${inkRgb}, ${this.isLight ? 0.18 : 0.16})`;
      ctx.fillRect(x, midY - barH, 2.5, barH * 2);
    }

    // 3. Continuous razor-thin morphing DSP output waveform
    const drawWave = (phaseOff: number, color: string, width: number) => {
      ctx.beginPath();
      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = u * W;
        const edge = Math.sin(u * Math.PI);

        let val = 0;
        if (audioWaveform && audioWaveform.length > 0) {
          const idx = Math.floor(u * (audioWaveform.length - 1));
          val = audioWaveform[idx] * 1.4;
        } else {
          const p = u * 16 - timeSec * 4.6 + phaseOff;
          val = Math.sin(p) * 0.65 + Math.sin(p * 2.02) * 0.25;
        }

        const driven = Math.tanh(val * (1.2 + this.drive * 3.6));
        const shimmer = Math.sin(u * 28 + timeSec * 3.1 + phaseOff * 2) * this.space * 0.38;
        const y = midY + (driven + shimmer) * (H * 0.31) * edge * energy;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };

    if (this.space > 0.08) {
      drawWave(0.65, `rgba(${inkRgb}, ${(0.18 + this.space * 0.26).toFixed(2)})`, 0.9);
    }
    drawWave(0, this.isLight ? '#ff5500' : '#ff6a1a', 1.45);

    // 4. Traveling Binary Protocol Pulses
    ctx.font = '10px "JetBrains Mono", monospace';
    for (let i = this.packetPulses.length - 1; i >= 0; i--) {
      const p = this.packetPulses[i];
      p.progress += dt * 1.35;
      if (p.progress >= 1) {
        this.packetPulses.splice(i, 1);
        continue;
      }

      const x = p.dir === -1 ? W * (1 - p.progress) : W * p.progress;
      const alpha = Math.sin(p.progress * Math.PI);

      ctx.strokeStyle = `rgba(${sigRgb}, ${(alpha * 0.72).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, 8);
      ctx.lineTo(x, H - 8);
      ctx.stroke();

      ctx.fillStyle = `rgba(${inkRgb}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, midY, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(${inkRgb}, ${(alpha * 0.85).toFixed(3)})`;
      ctx.fillText(p.label, Math.min(W - 110, Math.max(8, x + 8)), 18);
    }
  }
}
