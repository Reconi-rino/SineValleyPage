import type { NodeBypassState } from '../ui/signalOverlay';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Pure Web Audio API Scroll-Linked Guitar & 5-Stage DSP Engine.
 *
 * Synthesizes an expressive electric guitar riff loop (zero external audio files needed)
 * and routes it through real-time DSP modules mapped to scroll progress:
 *   Act 1 (0-20%)  : Pure Dry DI electric guitar
 *   Act 2 (20-50%) : GATE engages + AFE warmth
 *   Act 3 (50-75%) : NAM AMP -> IR CAB -> DELAY -> REVERB progressively engage
 *   Act 4 (75-100%): Full stereo studio rig active
 */
export class ScrollLinkedGuitarEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private schedulerTimer: number | null = null;
  private stepIndex = 0;

  // Audio Graph Nodes
  private inputBus!: GainNode;
  private dryGain!: GainNode;
  private ampDryGain!: GainNode;
  private ampWetGain!: GainNode;
  private cabDryGain!: GainNode;
  private cabWetGain!: GainNode;
  private delaySendGain!: GainNode;
  private reverbSendGain!: GainNode;
  private masterGain!: GainNode;
  private analyser!: AnalyserNode;
  private waveBuffer = new Float32Array(256);

  // Musical guitar riff in E minor / Dorian (frequencies in Hz, 0 = rest)
  private readonly riffSteps: { freq: number; dur: number; accent: number }[] = [
    { freq: 164.81, dur: 0.28, accent: 1.0 }, // E3
    { freq: 0, dur: 0.14, accent: 0 },
    { freq: 196.0, dur: 0.24, accent: 0.78 }, // G3
    { freq: 220.0, dur: 0.28, accent: 0.88 }, // A3
    { freq: 246.94, dur: 0.42, accent: 1.0 }, // B3
    { freq: 220.0, dur: 0.2, accent: 0.72 }, // A3
    { freq: 196.0, dur: 0.24, accent: 0.82 }, // G3
    { freq: 146.83, dur: 0.36, accent: 0.92 }, // D3
    { freq: 164.81, dur: 0.3, accent: 0.95 }, // E3
    { freq: 246.94, dur: 0.24, accent: 0.82 }, // B3
    { freq: 293.66, dur: 0.34, accent: 0.95 }, // D4
    { freq: 329.63, dur: 0.55, accent: 1.0 }, // E4
    { freq: 293.66, dur: 0.22, accent: 0.76 }, // D4
    { freq: 246.94, dur: 0.24, accent: 0.8 }, // B3
    { freq: 196.0, dur: 0.28, accent: 0.84 }, // G3
    { freq: 0, dur: 0.2, accent: 0 },
  ];

  public get active(): boolean {
    return this.isPlaying;
  }

  public async toggle(): Promise<boolean> {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      await this.start();
      return true;
    }
  }

  private initGraph(): void {
    if (this.ctx) return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();
    const ctx = this.ctx;

    this.inputBus = ctx.createGain();
    this.inputBus.gain.value = 0.85;

    // 1. NAM AMP Stage (Asymmetric Tube Overdrive WaveShaper + Mid Push)
    const prePush = ctx.createBiquadFilter();
    prePush.type = 'peaking';
    prePush.frequency.value = 820;
    prePush.Q.value = 1.1;
    prePush.gain.value = 6.5;

    const shaper = ctx.createWaveShaper();
    shaper.curve = this.makeTubeCurve(18);
    shaper.oversample = '4x';

    const ampPostGain = ctx.createGain();
    ampPostGain.gain.value = 0.58;

    this.ampDryGain = ctx.createGain();
    this.ampWetGain = ctx.createGain();
    this.ampDryGain.gain.value = 1.0;
    this.ampWetGain.gain.value = 0.0;

    const ampSum = ctx.createGain();
    this.inputBus.connect(this.ampDryGain);
    this.ampDryGain.connect(ampSum);

    this.inputBus.connect(prePush);
    prePush.connect(shaper);
    shaper.connect(ampPostGain);
    ampPostGain.connect(this.ampWetGain);
    this.ampWetGain.connect(ampSum);

    // 2. IR CAB Stage (4x12 Speaker Resonance + Tight High-Cut)
    const cabLowThump = ctx.createBiquadFilter();
    cabLowThump.type = 'peaking';
    cabLowThump.frequency.value = 135;
    cabLowThump.Q.value = 1.4;
    cabLowThump.gain.value = 4.2;

    const cabMid = ctx.createBiquadFilter();
    cabMid.type = 'peaking';
    cabMid.frequency.value = 1850;
    cabMid.Q.value = 1.6;
    cabMid.gain.value = 3.2;

    const cabRollOff = ctx.createBiquadFilter();
    cabRollOff.type = 'lowpass';
    cabRollOff.frequency.value = 3900;
    cabRollOff.Q.value = 0.8;

    this.cabDryGain = ctx.createGain();
    this.cabWetGain = ctx.createGain();
    this.cabDryGain.gain.value = 1.0;
    this.cabWetGain.gain.value = 0.0;

    const cabSum = ctx.createGain();
    ampSum.connect(this.cabDryGain);
    this.cabDryGain.connect(cabSum);

    ampSum.connect(cabLowThump);
    cabLowThump.connect(cabMid);
    cabMid.connect(cabRollOff);
    cabRollOff.connect(this.cabWetGain);
    this.cabWetGain.connect(cabSum);

    // 3. DELAY Stage (375ms Damped Studio Tape/Digital Echo)
    const delayNode = ctx.createDelay(1.0);
    delayNode.delayTime.value = 0.375;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.36;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 2400;

    this.delaySendGain = ctx.createGain();
    this.delaySendGain.gain.value = 0.0;

    cabSum.connect(this.delaySendGain);
    this.delaySendGain.connect(delayNode);
    delayNode.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delayNode);

    // 4. REVERB Stage (Procedural Stereo Studio Hall Convolver)
    const reverbConvolver = ctx.createConvolver();
    reverbConvolver.buffer = this.createHallImpulse(ctx, 2.1, 2.8);
    this.reverbSendGain = ctx.createGain();
    this.reverbSendGain.gain.value = 0.0;

    cabSum.connect(this.reverbSendGain);
    this.reverbSendGain.connect(reverbConvolver);

    // 5. Master Output Bus + Limiter + Analyser
    this.dryGain = ctx.createGain();
    this.dryGain.gain.value = 1.0;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.ratio.value = 4;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.analyser.smoothingTimeConstant = 0.78;

    cabSum.connect(this.dryGain);
    this.dryGain.connect(compressor);
    delayFilter.connect(compressor);
    reverbConvolver.connect(compressor);

    compressor.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(ctx.destination);
  }

  private makeTubeCurve(drive: number): Float32Array<ArrayBuffer> {
    const samples = 2048;
    const curve = new Float32Array(new ArrayBuffer(samples * 4));
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      // Asymmetric warm tube-like saturation
      const biased = x + 0.08;
      curve[i] = Math.tanh(biased * drive * 0.35) - Math.tanh(0.08 * drive * 0.35);
    }
    return curve;
  }

  private createHallImpulse(ctx: AudioContext, durationSec: number, decay: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.48;
      }
    }
    return impulse;
  }

  /**
   * Plucks a single realistic electric guitar note (fundamental + harmonic overtones + pick transient)
   */
  private triggerGuitarPluck(freq: number, dur: number, accent: number): void {
    if (!this.ctx || !this.isPlaying || freq <= 0) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.24 * accent, now + 0.006);
    noteGain.gain.exponentialRampToValueAtTime(0.09 * accent, now + 0.09);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, now + dur + 0.35);

    // Pickup body filter (starts bright on pick strike, warms over sustain)
    const stringFilter = ctx.createBiquadFilter();
    stringFilter.type = 'lowpass';
    stringFilter.frequency.setValueAtTime(3400, now);
    stringFilter.frequency.exponentialRampToValueAtTime(1050, now + dur + 0.25);
    stringFilter.Q.value = 1.2;

    // Electric guitar magnetic pickup harmonic blend (sawtooth + triangle + 5th body)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2.002, now); // subtle metallic 2nd harmonic detune

    const g1 = ctx.createGain();
    g1.gain.value = 0.72;
    const g2 = ctx.createGain();
    g2.gain.value = 0.28;

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(stringFilter);
    g2.connect(stringFilter);
    stringFilter.connect(noteGain);
    noteGain.connect(this.inputBus);

    // Short acoustic pick-click transient (12ms bandpass noise)
    const pickLen = Math.floor(ctx.sampleRate * 0.014);
    const pickBuf = ctx.createBuffer(1, pickLen, ctx.sampleRate);
    const pData = pickBuf.getChannelData(0);
    for (let i = 0; i < pickLen; i++) {
      pData[i] = (Math.random() * 2 - 1) * (1 - i / pickLen);
    }
    const pickSrc = ctx.createBufferSource();
    pickSrc.buffer = pickBuf;
    const pickFilter = ctx.createBiquadFilter();
    pickFilter.type = 'bandpass';
    pickFilter.frequency.value = 2600;
    const pickGain = ctx.createGain();
    pickGain.gain.value = 0.14 * accent;
    pickSrc.connect(pickFilter);
    pickFilter.connect(pickGain);
    pickGain.connect(this.inputBus);

    osc1.start(now);
    osc2.start(now);
    pickSrc.start(now);
    osc1.stop(now + dur + 0.4);
    osc2.stop(now + dur + 0.4);
  }

  public async start(): Promise<void> {
    this.initGraph();
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.isPlaying = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.42, now, 0.08);

    const scheduleStep = () => {
      if (!this.isPlaying) return;
      const step = this.riffSteps[this.stepIndex % this.riffSteps.length];
      this.stepIndex++;
      this.triggerGuitarPluck(step.freq, step.dur, step.accent);
      this.schedulerTimer = window.setTimeout(scheduleStep, 235); // ~127 BPM 8th-note groove
    };

    scheduleStep();
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.schedulerTimer !== null) {
      window.clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.06);
    }
  }

  /**
   * Maps scroll progress (0 -> 1) + manual node bypass switches directly onto
   * the live DSP processing chain wet/dry mix parameters!
   */
  public updateFromScroll(scroll: number, bypass: NodeBypassState): string {
    const namAmt = bypass.nam ? 0 : smoothstep(0.55, 0.64, scroll);
    const irAmt = bypass.ir ? 0 : smoothstep(0.60, 0.68, scroll);
    const delayAmt = bypass.delay ? 0 : smoothstep(0.64, 0.72, scroll) * 0.42;
    const reverbAmt = bypass.reverb ? 0 : smoothstep(0.68, 0.76, scroll) * 0.52;

    this.applyRawMix(namAmt, irAmt, delayAmt, reverbAmt);

    if (scroll < 0.25) return '干声直通 · DRY';
    if (scroll < 0.54) return 'AFE + 噪声门就绪';
    if (scroll < 0.61) return 'NAM 神经箱头接入';
    if (scroll < 0.68) return 'NAM + IR 箱体运行';
    return '全链路立体声湿声';
  }

  /**
   * Directly sets live DSP tone from the 4 Hero Graphic Modes + interactive App sliders
   */
  public applyInteractiveState(mode: 0 | 1 | 2 | 3, drive: number, space: number): void {
    let namAmt = 0;
    let irAmt = 0;
    let delayAmt = 0;
    let reverbAmt = 0;

    if (mode === 0) {
      namAmt = 0;
      irAmt = 0;
      delayAmt = 0;
      reverbAmt = 0.05 * space;
    } else if (mode === 1) {
      namAmt = clamp01(0.35 + drive * 0.65);
      irAmt = 0.35;
      delayAmt = space * 0.14;
      reverbAmt = space * 0.18;
    } else if (mode === 2) {
      namAmt = clamp01(0.4 + drive * 0.55);
      irAmt = 1.0;
      delayAmt = space * 0.22;
      reverbAmt = space * 0.26;
    } else {
      namAmt = clamp01(0.35 + drive * 0.55);
      irAmt = 0.92;
      delayAmt = clamp01(0.18 + space * 0.34);
      reverbAmt = clamp01(0.24 + space * 0.42);
    }

    this.applyRawMix(namAmt, irAmt, delayAmt, reverbAmt);
  }

  /**
   * Triggers a single resonant pentatonic guitar harmonic note when clicking the Hero graphic
   */
  public triggerInteractiveNote(xNorm: number): void {
    if (!this.ctx || !this.isPlaying) return;
    const pentatonic = [164.81, 196.0, 220.0, 246.94, 293.66, 329.63, 392.0, 440.0];
    const idx = Math.min(pentatonic.length - 1, Math.floor(clamp01(xNorm) * pentatonic.length));
    this.triggerGuitarPluck(pentatonic[idx], 0.48, 0.95);
  }

  private applyRawMix(namAmt: number, irAmt: number, delayAmt: number, reverbAmt: number): void {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    this.ampDryGain.gain.setTargetAtTime(1.0 - namAmt * 0.85, now, 0.05);
    this.ampWetGain.gain.setTargetAtTime(namAmt * 0.95, now, 0.05);

    this.cabDryGain.gain.setTargetAtTime(1.0 - irAmt * 0.88, now, 0.05);
    this.cabWetGain.gain.setTargetAtTime(irAmt * 1.15, now, 0.05);

    this.delaySendGain.gain.setTargetAtTime(delayAmt, now, 0.06);
    this.reverbSendGain.gain.setTargetAtTime(reverbAmt, now, 0.06);
  }

  /**
   * Returns current waveform samples & RMS energy when playing, else null/0
   */
  public sampleTelemetry(): { waveform: Float32Array | null; energy: number } {
    if (!this.isPlaying || !this.analyser) {
      return { waveform: null, energy: 0 };
    }
    this.analyser.getFloatTimeDomainData(this.waveBuffer);
    let sumSq = 0;
    for (let i = 0; i < this.waveBuffer.length; i++) {
      sumSq += this.waveBuffer[i] * this.waveBuffer[i];
    }
    const rms = Math.sqrt(sumSq / this.waveBuffer.length);
    return {
      waveform: this.waveBuffer,
      energy: clamp01(rms * 4.5),
    };
  }
}
