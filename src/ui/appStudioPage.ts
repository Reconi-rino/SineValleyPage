import { observeSignal } from './routeMotion';
import { heroSignals } from './heroSignals';
import '../styles/appStudio.css';
import type { Lang } from '../i18n/translations';

type DeviceMode = 'phone' | 'tablet' | 'desktop';
type BrandSkin = 'lab' | 'stage' | 'vintage';
type AppScreenTab = 'chain' | 'rhythm' | 'tuner';

interface EffectSlot {
  id: string;
  code: string;
  nameZh: string;
  nameEn: string;
  active: boolean;
  params: { label: string; val: number }[];
}

const ALL_EFFECT_SLOTS: EffectSlot[] = [
  {
    id: 'gate',
    code: 'GT',
    nameZh: '噪声门',
    nameEn: 'NOISE GATE',
    active: true,
    params: [
      { label: 'THRESH', val: 38 },
      { label: 'DECAY', val: 52 },
      { label: 'HOLD', val: 24 },
    ],
  },
  {
    id: 'comp',
    code: 'CMP',
    nameZh: '压缩器',
    nameEn: 'COMPRESSOR',
    active: true,
    params: [
      { label: 'SUSTAIN', val: 58 },
      { label: 'ATTACK', val: 30 },
      { label: 'LEVEL', val: 72 },
    ],
  },
  {
    id: 'drive',
    code: 'DRV',
    nameZh: '过载建模',
    nameEn: 'OVERDRIVE',
    active: true,
    params: [
      { label: 'GAIN', val: 74 },
      { label: 'TONE', val: 62 },
      { label: 'MIX', val: 85 },
    ],
  },
  {
    id: 'amp',
    code: 'AMP',
    nameZh: '箱头前级',
    nameEn: 'AMP PRE',
    active: true,
    params: [
      { label: 'DRIVE', val: 68 },
      { label: 'MID', val: 55 },
      { label: 'PRES', val: 71 },
    ],
  },
  {
    id: 'cab',
    code: 'IR',
    nameZh: 'IR 箱体',
    nameEn: 'IR CABINET',
    active: true,
    params: [
      { label: 'HI-CUT', val: 78 },
      { label: 'LO-CUT', val: 22 },
      { label: 'ROOM', val: 40 },
    ],
  },
  {
    id: 'delay',
    code: 'DLY',
    nameZh: '立体声延迟',
    nameEn: 'STEREO DELAY',
    active: true,
    params: [
      { label: 'TIME', val: 64 },
      { label: 'FDBK', val: 46 },
      { label: 'MIX', val: 38 },
    ],
  },
  {
    id: 'mod',
    code: 'MOD',
    nameZh: '立体声合唱',
    nameEn: 'CHORUS',
    active: true,
    params: [
      { label: 'RATE', val: 42 },
      { label: 'DEPTH', val: 56 },
      { label: 'MIX', val: 44 },
    ],
  },
  {
    id: 'eq',
    code: 'EQ',
    nameZh: '参量均衡',
    nameEn: 'PARAM EQ',
    active: true,
    params: [
      { label: 'LOW', val: 48 },
      { label: 'MID', val: 66 },
      { label: 'HIGH', val: 60 },
    ],
  },
  {
    id: 'rev',
    code: 'RVB',
    nameZh: '大厅混响',
    nameEn: 'HALL REVERB',
    active: true,
    params: [
      { label: 'DECAY', val: 68 },
      { label: 'PRE-DLY', val: 28 },
      { label: 'MIX', val: 45 },
    ],
  },
];

// 4-track x 16-step curated musical grooves (Kick, Snare, Hi-Hat, Perc)
const DRUM_GROOVES: Record<'rock' | 'funk' | 'four', boolean[][]> = {
  rock: [
    [true, false, false, false, false, false, true, false, true, false, true, false, false, false, false, false],
    [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
    [true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, true],
    [false, false, false, false, false, false, false, true, false, false, false, false, false, false, true, false],
  ],
  funk: [
    [true, false, false, true, false, false, true, false, false, false, true, false, false, false, false, false],
    [false, false, false, false, true, false, false, true, false, true, false, false, true, false, false, false],
    [true, true, false, true, true, false, true, true, true, false, true, true, true, false, true, false],
    [false, false, true, false, false, false, false, false, false, false, false, true, false, true, false, false],
  ],
  four: [
    [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
    [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
    [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false],
    [false, true, false, false, false, false, false, true, false, true, false, false, false, false, true, true],
  ],
};

const GUITAR_STRINGS = [
  { note: 'E2', hz: 82.41, str: '6' },
  { note: 'A2', hz: 110.0, str: '5' },
  { note: 'D3', hz: 146.83, str: '4' },
  { note: 'G3', hz: 196.0, str: '3' },
  { note: 'B3', hz: 246.94, str: '2' },
  { note: 'E4', hz: 329.63, str: '1' },
];

const APP_COPY = {
  zh: {
    backHome: '← 返回首页概览',
    badge: 'AUDIO SOFTWARE / OEM',
    title: '跨平台音频 App',
    subtitle:
      '让乐手在手机上调音，在平板上控制踏板，在电脑上编辑音色。同一套软件连接你的硬件，也能换上你的品牌。',
    simHead: '交互工作台',
    devPhone: '手机',
    devTablet: '平板',
    devDesktop: '桌面',
    skinLab: '极简工业白',
    skinStage: '暗夜舞台黑',
    skinVintage: '复古暖棕调',
    appTabChain: '效果链',
    appTabRhythm: '16-Step 鼓机',
    appTabTuner: '调音表',
    slotNote: '支持拖拽/点击换序、拖动旋钮或直接拖动频响曲线节点，用槽内开关切换效果与直通。',
    rhythmHint: '点击或按住滑动即可连续涂抹步进鼓点 · 支持 Tap Tempo 实时测速与分轨静音',
    tunerNote: '点击下方弦位模拟拨弦校准 · 支持基准音高切换',
    presetListTitle: '音色库 PRESETS',
    deviceBoxTitle: '硬件状态 SYNC',
    fwReady: 'BLE 5.3 · 固件 v2.4.1 最新',
    writeHw: '已同步至硬件（脱离手机独立运行）',
    bypassAll: '全局旁通',
    moveLeft: '← 前移',
    moveRight: '后移 →',
    slotsUnit: '槽',
    capTag: '01 · 核心功能',
    capTitle: '从音色编辑到硬件同步',
    caps: [
      {
        code: 'A · SIGNAL CHAIN & TONE',
        title: '可视化效果链与专属调音面板',
        desc: '支持 4 / 6 / 9 槽按硬件能力动态适配、拖拽换序、独立/全局旁通与横屏 Pedalboard；为过载、压缩、箱头、EQ、延迟、混响提供专属参数交互与可视化曲线。',
      },
      {
        code: 'B · PRESET & IR LIBRARY',
        title: '独立音色预设与 IR 资源生态',
        desc: 'App 本地音色库与硬件持久化配置解耦：支持分类管理、未保存保护、一键写入硬件脱机独立运行，以及 IR 脉冲响应与本地箱体资源导入和兼容性校验。',
      },
      {
        code: 'C · RHYTHM & PRACTICE',
        title: '16-Step 鼓机与演奏辅助工具',
        desc: '内置多轨步进音序器（BPM / Tap Tempo / 力度 / Swing 律动）、高精度实时调音表、节拍器与蓝牙伴奏控制，让效果器 App 成为日常练琴与即兴创作中心。',
      },
      {
        code: 'D · COMPOSE MULTIPLATFORM',
        title: '一套架构，四端全场景覆盖',
        desc: '基于 Compose Multiplatform 共享核心业务、通信状态机与音频 UI 组件，原生适配手机竖屏、平板横屏与 Windows / macOS 桌面端，大幅降低品牌多端维护成本。',
      },
      {
        code: 'E · HARDWARE & PROTOCOL',
        title: '解耦式硬件通信与多型号兼容',
        desc: '统一覆盖 BLE 低功耗蓝牙与 USB 有线通信，支持设备型号与能力动态识别、静默 OTA 升级；既原生配合 GemFX 硬件，也可独立对接客户既有音频硬件平台。',
      },
      {
        code: 'F · WHITE-LABEL & CUSTOM',
        title: '深度品牌定制与独立交付',
        desc: '支持定制独立图标、品牌主题色与深浅模式、专属效果器视觉与多语言界面，并协助完成双端应用商店上架与长期版本迭代维护。',
      },
    ],
    kitTag: '02 · 音频控件与路由',
    kitTitle: '音频控件图鉴',
    kitItems: [
      'Rotary Knob 精密旋钮',
      'Fader 推子',
      'Signal routing 信号路由',
      'VU Meter 电平表',
      'Visual EQ 可视化均衡',
      'Signal Chain 信号链',
      '16-Step 步进音序器',
      'Tuner 调音仪表',
      'Preset Selector 预设管理',
    ],
    modeTag: '03 · 合作模式',
    modes: [
      {
        code: 'WHITE-LABEL // 白牌快速定制',
        title: '极速上线品牌专属 App',
        desc: '基于成熟跨平台架构完成品牌视觉换肤、功能模块裁剪与硬件协议适配，最短周期建立独立软件生态。',
      },
      {
        code: 'CUSTOM APP // 深度定制研发',
        title: '与工业设计一脉相承',
        desc: '围绕目标硬件的独特 ID 与乐手定位，定制专属交互范式、视觉资产与差异化演奏工具。',
      },
      {
        code: 'INTEGRATED // 软硬全栈交付',
        title: '硬件 + DSP + 固件 + App 一站打通',
        desc: '结合泛音谷 GemFX 核心硬件与亚毫秒 DSP 算法，原厂单团队协同联调，零跨部门沟通损耗。',
      },
    ],
    manifestoZh: '你的硬件，你的品牌，你的声音。我们构建连接这一切的软件体验。',
    manifestoEn: 'YOUR HARDWARE. YOUR BRAND. YOUR SOUND. WE BUILD THE SOFTWARE THAT BRINGS IT ALL TOGETHER.',
    ctaContact: '预约 App 定制与方案对接 →',
  },

  en: {
    backHome: '← Back to Overview',
    badge: 'AUDIO SOFTWARE / OEM',
    title: 'Audio apps for',
    subtitle:
      'Edit tones on a phone, run a pedalboard on a tablet and manage presets at a desk. One studio connects to your hardware and carries your brand.',
    simHead: 'Interactive studio',
    devPhone: 'Phone',
    devTablet: 'Tablet',
    devDesktop: 'Desktop',
    skinLab: 'Lab White',
    skinStage: 'Stage Dark',
    skinVintage: 'Vintage Warm',
    appTabChain: 'Signal Chain',
    appTabRhythm: '16-Step Drum',
    appTabTuner: 'Tuner',
    slotNote: 'Drag slots or use arrows to reorder, drag knobs or EQ curve handles directly, use the slot switch to bypass an effect.',
    rhythmHint: 'Click or swipe across pads to paint patterns · Tap Tempo, Swing & per-track Mute live',
    tunerNote: 'Tap any guitar string to trigger pitch tracking · Switch A4 calibration live',
    presetListTitle: 'PRESET BANK',
    deviceBoxTitle: 'HARDWARE SYNC',
    fwReady: 'BLE 5.3 · FW v2.4.1 READY',
    writeHw: 'Synced to Hardware (Standalone Ready)',
    bypassAll: 'BYPASS ALL',
    moveLeft: '← MOVE',
    moveRight: 'MOVE →',
    slotsUnit: 'SLOTS',
    capTag: '01 // CORE CAPABILITIES',
    capTitle: 'From tone editing to hardware sync',
    caps: [
      {
        code: 'A · SIGNAL CHAIN & TONE',
        title: 'Visual Signal Chain & Tone Shaping',
        desc: 'Dynamic 4 / 6 / 9-slot routing, drag-and-drop order, per-block & global bypass, landscape pedalboard mode, and bespoke panels with visual EQ curves for every effect category.',
      },
      {
        code: 'B · PRESET & IR LIBRARY',
        title: 'Preset & IR Resource Ecosystem',
        desc: 'Decoupled app library and onboard hardware persistence: folder organization, unsaved-change protection, hardware write for standalone play, plus IR import & compatibility checks.',
      },
      {
        code: 'C · RHYTHM & PRACTICE',
        title: '16-Step Drum Machine & Practice Tools',
        desc: 'Multi-track 16-step sequencer with BPM, Tap Tempo, Velocity, and Swing—paired with a real-time chromatic tuner, metronome, and backing playback controls.',
      },
      {
        code: 'D · COMPOSE MULTIPLATFORM',
        title: 'One Core Across Phone, Tablet & Desktop',
        desc: 'Powered by Compose Multiplatform to share business logic, state sync, and pro audio UI widgets across Android, iOS, Windows, and macOS—slashing multi-platform maintenance cost.',
      },
      {
        code: 'E · HARDWARE & PROTOCOL',
        title: 'Decoupled Hardware & Protocol Integration',
        desc: 'Native BLE and USB transport with dynamic device capability detection and silent OTA firmware updates—pairs seamlessly with GemFX or adapts to your existing audio hardware.',
      },
      {
        code: 'F · WHITE-LABEL & CUSTOM',
        title: 'White-Label & Bespoke Brand Delivery',
        desc: 'Custom app identity, light/dark brand design tokens, tailored visual assets, multilingual localization, and end-to-end app store submission support.',
      },
    ],
    kitTag: '02 // DESIGNED FOR MUSICIANS',
    kitTitle: 'Audio control collection',
    kitItems: [
      'Rotary Knob',
      'Precision Fader',
      'Signal routing',
      'VU Meter',
      'Visual Equalizer',
      'Signal Chain',
      '16-Step Sequencer',
      'Chromatic Tuner',
      'Preset Selector',
    ],
    modeTag: '03 // ENGAGEMENT MODELS',
    modes: [
      {
        code: 'WHITE-LABEL CUSTOMIZATION',
        title: 'Rapid Branded Launch',
        desc: 'Customize brand visuals, feature modules, and hardware mapping on top of our proven cross-platform core.',
      },
      {
        code: 'CUSTOM APP DEVELOPMENT',
        title: 'Tailored to Your Industrial Design',
        desc: 'Bespoke workflows, signature audio visuals, and dedicated artist features engineered around your flagship product.',
      },
      {
        code: 'INTEGRATED AUDIO SOLUTION',
        title: 'Hardware + DSP + Firmware + App',
        desc: 'Full-stack co-engineering with GemFX hardware & sub-ms DSP under one roof—zero cross-vendor friction.',
      },
    ],
    manifestoZh: 'Your hardware. Your brand. Your sound.',
    manifestoEn: 'WE BUILD THE SOFTWARE THAT BRINGS IT ALL TOGETHER.',
    ctaContact: 'Discuss Your Audio App →',
  },
};

export class AudioAppStudioView {
  private running = true;
  private workbenchInView = false;
  private workbenchObserver = new IntersectionObserver(([entry]) => {
    this.workbenchInView = entry.isIntersecting;
    this.scheduleLoop();
  });
  public setRunning(value:boolean): void {
    this.running = value;
    this.scheduleLoop();
  }
  private heroObserver = new IntersectionObserver(([entry]) => {
    (entry.target as HTMLElement).style.setProperty('--hero-play', entry.isIntersecting ? 'running' : 'paused');
  });
  private container: HTMLElement;
  private lang: Lang = 'zh';
  private device: DeviceMode = 'tablet';
  private skin: BrandSkin = 'lab';
  private screenTab: AppScreenTab = 'chain';

  // Signal Chain State
  private slotCount: 4 | 6 | 9 = 6;
  private selectedSlotIdx = 2;
  private globalBypass = false;
  private slots: EffectSlot[] = ALL_EFFECT_SLOTS.map((s) => ({
    ...s,
    params: s.params.map((p) => ({ ...p })),
  }));
  private activePreset = 0;

  // 16-Step Drum Sequencer State (live playhead, Tap Tempo, Swing, Mute, Paint!)
  private pattern: boolean[][] = DRUM_GROOVES.rock.map((r) => [...r]);
  private trackMuted: boolean[] = [false, false, false, false];
  private isPlaying = true;
  private bpm = 120;
  private swing: 0 | 12 | 25 = 12;
  private currentStep = 0;
  private tapTimestamps: number[] = [];
  private activeGroove: 'rock' | 'funk' | 'four' | 'custom' = 'rock';

  // Chromatic Tuner State
  private tunerStringIdx = 0;
  private tunerRefHz: 440 | 432 | 442 = 440;
  private tunerCents = 0;
  private tunerTargetCents = 0;
  private tunerDriftVelocity = 0;

  // Unified lightweight animation timer (runs ONLY when visible!)
  private rafId: number | null = null;
  private lastTickMs = 0;
  private stepAccumMs = 0;

  private columns: HTMLElement[][] = [];
  private ruler: HTMLElement[] = [];
  private leds: HTMLElement[] = [];
  private paintedStep = -1;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)');
  private renderedLanguage?: Lang;
  private onBackHome: () => void;
  private onJumpContact: () => void;

  constructor(container: HTMLElement, onBackHome: () => void, onJumpContact: () => void) {
    this.container = container;
    container.addEventListener('animationend', event => {
      if (event.animationName === 'hero-camera-entry') {
        const hero = (event.target as HTMLElement).closest<HTMLElement>('.app-hero-product');
        if (hero) delete hero.dataset.boot;
      }
    });
    this.onBackHome = onBackHome;
    this.onJumpContact = onJumpContact;
    document.addEventListener('visibilitychange',()=>this.scheduleLoop());
    this.reduced.addEventListener('change', () => {
      if (this.reduced.matches) {
        const hero = this.container.querySelector<HTMLElement>('.app-hero-product');
        if (hero) delete hero.dataset.boot;
        this.container.querySelectorAll('.mock-slot').forEach(cell => {
          cell.getAnimations().forEach(animation => animation.cancel());
        });
      }
      this.scheduleLoop();
    });
  }

  public setTheme(dark: boolean): void {
    const source = this.container.querySelector<HTMLSourceElement>('.app-hero-spread picture source');
    if (source) source.media = dark ? 'all' : 'not all';
  }

  public setLanguage(lang: Lang): void {
    this.lang = lang;
    if (!this.container.hidden && this.renderedLanguage !== lang) {
      this.render();
    }
  }

  private heroVisit = 0;

  private armHero(): void {
    const hero = this.container.querySelector<HTMLElement>('.app-hero-product')!;
    const visit = ++this.heroVisit;
    if (this.reduced.matches) return;
    hero.dataset.boot = 'armed';
    const ready = () => {
      if (visit === this.heroVisit && hero.isConnected && !this.reduced.matches) hero.dataset.boot = 'ready';
    };
    hero.querySelector('img')!.decode().then(ready, () => {
      if (visit === this.heroVisit) delete hero.dataset.boot;
    });
  }

  public show(): void {
    this.container.hidden = false;
    if (this.renderedLanguage !== this.lang) this.render();
    this.armHero();
    this.scheduleLoop();
  }

  public hide(): void {
    ++this.heroVisit;
    const hero = this.container.querySelector<HTMLElement>('.app-hero-product');
    if (hero) delete hero.dataset.boot;
    this.container.hidden = true;
    this.stopLoop();
  }

  private scheduleLoop(): void {
    const active=this.screenTab==='rhythm' && this.isPlaying || this.screenTab==='tuner'
      || this.device==='desktop' && !this.reduced.matches;
    if(!this.running || !this.workbenchInView || this.container.hidden || document.hidden || !active)this.stopLoop();
    else this.startLoop();
  }

  private startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTickMs = performance.now();
    const needle = this.container.querySelector<HTMLElement>('#tuner-needle');
    const cents = this.container.querySelector<HTMLElement>('#tuner-cents-val');
    const vuL = this.container.querySelector<HTMLElement>('[data-vu="L"]');
    const vuR = this.container.querySelector<HTMLElement>('[data-vu="R"]');
    const tick = (now: number) => {
      const delta=Math.max(0,now-this.lastTickMs);
      const dtMs=Math.min(40,delta);
      this.lastTickMs = now;

      // 1. Live 16-Step Sequencer Playhead (zero full-re-render, direct DOM class toggle!)
      if (this.screenTab === 'rhythm' && this.isPlaying) {
        const baseStepMs = (60000 / this.bpm) / 4; // 16th note
        // Long and short swing intervals add up to one straight eighth note.
        this.stepAccumMs+=delta%(16*baseStepMs);
        const previous=this.currentStep;
        let duration=baseStepMs*(1+(this.currentStep%2?-1:1)*this.swing/150);
        while(this.stepAccumMs>=duration){
          this.stepAccumMs-=duration;this.currentStep=(this.currentStep+1)%16;
          duration=baseStepMs*(1+(this.currentStep%2?-1:1)*this.swing/150);
        }
        if(this.currentStep!==previous)this.syncPlayheadDOM();
      }

      // 2. Live Damped Tuner Needle Settlement
      if (this.screenTab === 'tuner') {
        const springK = 0.012;
        const damping = 0.86;
        const microBreath = this.reduced.matches ? 0 : Math.sin(now * 0.004) * 0.35;
        const force = (this.tunerTargetCents + microBreath - this.tunerCents) * springK * dtMs;
        this.tunerDriftVelocity = (this.tunerDriftVelocity + force) * damping;
        this.tunerCents += this.tunerDriftVelocity;
        this.syncTunerDOM(needle, cents);
      }

      // 3. Subtle Live Desktop VU Meters
      if (this.device === 'desktop' && !this.reduced.matches) {
        if (vuL && vuR) {
          if (this.globalBypass) {
            vuL.style.transform = 'scaleY(.1)';
            vuR.style.transform = 'scaleY(.1)';
          } else {
            const activeCount = this.slots.slice(0, this.slotCount).filter((s) => s.active).length;
            const base = 36 + activeCount * 5;
            const l = Math.min(95, Math.max(14, base + Math.sin(now * 0.008) * 14 + Math.cos(now * 0.021) * 7));
            const r = Math.min(95, Math.max(14, base + Math.sin(now * 0.008 + 0.7) * 14 + Math.cos(now * 0.019) * 8));
            vuL.style.transform = `scaleY(${l/100})`;
            vuR.style.transform = `scaleY(${r/100})`;
          }
        }
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private syncPlayheadDOM(): void {
    const step = this.isPlaying ? this.currentStep : -1;
    if(this.paintedStep!==step && this.paintedStep>=0){
      this.ruler[this.paintedStep].classList.remove('is-head');
      for(const pad of this.columns[this.paintedStep])pad.classList.remove('is-playing','is-hit');
    }
    this.paintedStep=step;
    if(step>=0){
      this.ruler[step].classList.add('is-head');
      this.columns[step].forEach((pad,r)=>{
        pad.classList.add('is-playing');
        pad.classList.toggle('is-hit',this.pattern[r][step] && !this.trackMuted[r]);
      });
    }
    this.leds.forEach((led,r)=>led.classList.toggle('is-hit',step>=0 && this.pattern[r][step] && !this.trackMuted[r]));
    const stepReadout = this.container.querySelector<HTMLElement>('#seq-step-readout');
    if (stepReadout) {
      const bar = Math.floor(this.currentStep / 4) + 1;
      const beat = (this.currentStep % 4) + 1;
      stepReadout.textContent = `${bar}.${beat}`;
    }
  }

  private syncTunerDOM(
    needle = this.container.querySelector<HTMLElement>('#tuner-needle'),
    centsEl = this.container.querySelector<HTMLElement>('#tuner-cents-val'),
  ): void {
    const inTune = Math.abs(this.tunerCents) < 1.8;
    if (needle) {
      const pct = 50 + Math.max(-44, Math.min(44, this.tunerCents * 1.45));
      needle.style.transform = `translateX(${(pct - 50).toFixed(2)}%)`;
      needle.classList.toggle('is-locked', inTune);
    }
    if (centsEl) {
      const s = GUITAR_STRINGS[this.tunerStringIdx];
      const scaledHz = s.hz * (this.tunerRefHz / 440);
      const sign = this.tunerCents > 0.15 ? '+' : '';
      const reading = `${scaledHz.toFixed(1)} Hz · ${sign}${this.tunerCents.toFixed(1)} CENT · ${
        inTune ? 'IN TUNE' : this.tunerCents < 0 ? 'FLAT ♭' : 'SHARP ♯'
      }`;
      if (centsEl.textContent !== reading) centsEl.textContent = reading;
      centsEl.classList.toggle('is-locked', inTune);
    }
  }

  private knob(index: number): string {
    const p = this.slots[this.selectedSlotIdx].params[index];
    return `<button type="button" role="slider" aria-label="${p.label}" aria-valuemin="0" aria-valuemax="100"
      aria-valuenow="${p.val}" aria-valuetext="${p.val}%" data-param-idx="${index}" class="mock-knob-btn">
      <span class="dial-shadow" style="--dial-angle:${-130 + p.val * 2.6}deg">${(['lab','stage','vintage'] as const).map(skin=>`<img class="physical-dial" data-material-layer="${skin}" draggable="false" alt="" width="72" height="72" src="./app-media/knob-${skin}-body-160.webp" srcset="./app-media/knob-${skin}-body-160.webp 160w, ./app-media/knob-${skin}-body.png 512w" sizes="72px">`).join('')}<i class="dial-index" aria-hidden="true"></i></span>
      <span class="mono-label">${p.label}</span><em class="mono-label">${p.val}%</em></button>`;
  }

  private buildElektronPaths(): { activeD: string; passiveD: string; engagedCount: number } {
    const routingIndices = [0, 2, 3, 4, 5]; // GT, DRV, AMP, IR, DLY
    const xCenters = [108, 224, 340, 456, 572];
    const boxW = 74;
    const mainY = 44;
    const bypassY = 92;

    const activeSegments: string[] = [];
    const passiveSegments: string[] = [];
    let engagedCount = 0;

    // Input lead-in line (always carries live audio into chain)
    activeSegments.push(`M 36 ${mainY} L ${xCenters[0] - 54} ${mainY}`);

    routingIndices.forEach((slotIdx, i) => {
      const slot = this.slots[slotIdx];
      const cx = xCenters[i];
      const splitX = cx - 54;
      const mergeX = cx + 54;
      const leftEdge = cx - boxW / 2;
      const rightEdge = cx + boxW / 2;
      const isEngaged = slot.active && !this.globalBypass;
      if (isEngaged) engagedCount++;

      const throughPath = `M ${splitX} ${mainY} L ${leftEdge} ${mainY} M ${rightEdge} ${mainY} L ${mergeX} ${mainY}`;
      const detourPath = `M ${splitX} ${mainY} L ${splitX + 10} ${bypassY} L ${mergeX - 10} ${bypassY} L ${mergeX} ${mainY}`;

      if (isEngaged) {
        activeSegments.push(throughPath);
        passiveSegments.push(detourPath);
      } else {
        passiveSegments.push(throughPath);
        activeSegments.push(detourPath);
      }

      const nextX = i < routingIndices.length - 1 ? xCenters[i + 1] - 54 : 648;
      activeSegments.push(`M ${mergeX} ${mainY} L ${nextX} ${mainY}`);
    });

    return {
      activeD: activeSegments.join(' '),
      passiveD: passiveSegments.join(' '),
      engagedCount,
    };
  }

  private renderElektronRouting(): string {
    const routingIndices = [0, 2, 3, 4, 5];
    const xCenters = [108, 224, 340, 456, 572];
    const boxW = 74;
    const boxH = 34;
    const mainY = 44;
    const bypassY = 92;
    const { activeD, passiveD, engagedCount } = this.buildElektronPaths();

    return `
      <div class="elektron-schematic">
        <div class="elektron-head">
          <div>
            <span class="elektron-title">${this.lang === 'zh' ? '信号链与旁通路由' : 'Signal Chain & Bypass Routing'}</span>
            <p class="elektron-sub">${
              this.lang === 'zh'
                ? '点击任意效果模块切换旁通，橙色信号线实时改道绕行。'
                : 'Click any block to toggle bypass and watch the orange signal path reroute.'
            }</p>
          </div>
          <span class="mono-label elektron-stat" id="elektron-stat">${
            this.lang === 'zh' ? `48 kHz · ${engagedCount}/5 激活` : `48 kHz · ${engagedCount}/5 ACTIVE`
          }</span>
        </div>

        <div class="elektron-stage" id="elektron-stage">
          <svg class="elektron-svg" viewBox="0 0 684 118" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive audio signal routing">
            <path class="el-rail-passive" id="el-rail-passive" d="${passiveD}" />
            <defs><clipPath id="elektron-reveal"><rect class="signal-draw" width="684" height="118"/></clipPath></defs>
            <path clip-path="url(#elektron-reveal)" class="el-rail-active" id="el-rail-active" d="${activeD}" />

            <circle cx="32" cy="${mainY}" r="4" class="el-io-dot" />
            <text x="10" y="${mainY + 4}" class="el-io-txt">IN</text>
            <circle cx="652" cy="${mainY}" r="4" class="el-io-dot" />
            <text x="660" y="${mainY + 4}" class="el-io-txt">OUT</text>

            ${routingIndices
              .map((slotIdx, i) => {
                const slot = this.slots[slotIdx];
                const cx = xCenters[i];
                const isEngaged = slot.active && !this.globalBypass;
                const isSelected = slotIdx === this.selectedSlotIdx;
                return `
                  <g
                    class="el-node ${isEngaged ? 'is-on' : 'is-bypassed'} ${isSelected ? 'is-selected' : ''}"
                    data-el-slot="${slotIdx}"
                    data-slot-bypass="${slotIdx}"
                    tabindex="0"
                    role="button"
                    aria-pressed="${!slot.active}"
                    aria-label="${slot.code} bypass"
                  >
                    <rect x="${cx - boxW / 2}" y="${mainY - boxH / 2}" width="${boxW}" height="${boxH}" rx="3" />
                    <text x="${cx}" y="${mainY - 1}" text-anchor="middle" class="el-node-code">${slot.code}</text>
                    <text x="${cx}" y="${mainY + 11}" text-anchor="middle" class="el-node-state">${
                  isEngaged ? 'ON' : 'BYPASS'
                }</text>
                    <text x="${cx}" y="${bypassY + 14}" text-anchor="middle" class="el-detour-lbl">${
                  isEngaged ? '' : 'BYPASS'
                }</text>
                  </g>
                `;
              })
              .join('')}
          </svg>
        </div>
      </div>
    `;
  }

  private catalog(): string {
    const c = APP_COPY[this.lang];
    const slot = this.slots[this.selectedSlotIdx];
    const level = slot.params[2];
    const str = GUITAR_STRINGS[this.tunerStringIdx];

    return `
      <!-- Row 1: 2-Col Interactive Elektron Routing Schematic + 1-Col Tight Parameter Pair -->
      <div class="kit-row-hero">
        <div class="kit-cell kit-cell-routing">
          ${this.renderElektronRouting()}
        </div>

        <div class="kit-cell kit-cell-params">
          <div class="kit-cell-head">
            <span class="kit-cell-title">${this.lang === 'zh' ? '参数控制示例' : 'Parameter Controls'}</span>
            <span class="mono-label kit-cell-meta" id="kit-param-meta">${slot.code} · ${slot.params[0].label} / ${level.label}</span>
          </div>
          <div class="kit-param-pair">
            <div class="kit-param-item">
              ${this.knob(0)}
              <span class="kit-subcap">${this.lang === 'zh' ? '精密旋钮' : 'Rotary Knob'}</span>
            </div>
            <div class="kit-param-item kit-param-fader">
              <label class="kit-fader"><input type="range" min="0" max="100" value="${level.val}" data-kit-fader aria-label="${level.label}"></label>
              <span class="mono-label kit-fader-val">${level.label} ${level.val}%</span>
              <span class="kit-subcap">${this.lang === 'zh' ? '直滑推子' : 'Precision Fader'}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Row 2: Wide Horizontal Banner #1 — 16-Step Drum Sequencer + Presets -->
      <div class="kit-banner">
        <div class="kit-banner-info">
          <span class="kit-cell-title">${this.lang === 'zh' ? '16-Step 步进鼓机' : '16-Step Sequencer'}</span>
          <span class="mono-label kit-cell-meta">${this.bpm} BPM · 4/4 · SWING ${this.swing}%</span>
        </div>
        <div class="kit-banner-drum">
          ${this.pattern[0]
            .map(
              (on, i) => `
            <button
              type="button"
              class="kit-step-pill ${on ? 'is-on' : ''} ${i % 4 === 0 ? 'is-bar' : ''}"
              data-seq-r="0"
              data-seq-c="${i}"
              aria-label="Kick step ${i + 1}"
              aria-pressed="${on}"
            ></button>`
            )
            .join('')}
        </div>
        <div class="kit-banner-right">
          <select class="kit-presets" data-kit-preset aria-label="${c.presetListTitle}">
            ${['CLEAN', 'CRUNCH', 'LEAD', 'SYNTH']
              .map((name, i) => `<option value="${i}" ${this.activePreset === i ? 'selected' : ''}>0${i + 1} · ${name}</option>`)
              .join('')}
          </select>
        </div>
      </div>

      <!-- Row 3: Wide Horizontal Banner #2 — Chromatic Tuner + Pedal Switch & VU -->
      <div class="kit-banner kit-banner-tuner">
        <div class="kit-banner-info">
          <span class="kit-cell-title">${this.lang === 'zh' ? '实时调音表与踏板仪表' : 'Chromatic Tuner & Metering'}</span>
          <span class="mono-label kit-cell-meta">${str.note} · ${str.hz.toFixed(1)} Hz · A4 ${this.tunerRefHz} Hz</span>
        </div>
        <div class="kit-banner-scale" aria-hidden="true">
          <div class="kit-tuner-wide">
            ${Array.from({ length: 25 })
              .map((_, i) => `<i class="${i === 12 ? 'center' : i % 6 === 0 ? 'major' : ''}"></i>`)
              .join('')}
          </div>
          <span class="mono-label kit-tuner-read">${str.note} · 0.0 CENT</span>
        </div>
        <div class="kit-banner-meters">
          <button
            type="button"
            class="pedal-switch kit-switch-mini"
            data-engaged="${String(slot.active && !this.globalBypass)}"
            data-slot-bypass="${this.selectedSlotIdx}"
            aria-label="${slot.code} bypass"
            aria-pressed="${!slot.active}"
            title="Footswitch"
          >
            <img src="./app-media/${slot.active ? 'footswitch' : 'footswitch-off'}.png" srcset="./app-media/${
      slot.active ? 'footswitch' : 'footswitch-off'
    }-160.webp 160w, ./app-media/${slot.active ? 'footswitch' : 'footswitch-off'}.png 512w" sizes="54px" width="54" height="54" alt="" loading="lazy">
          </button>
          <div class="kit-vu kit-vu-compact" aria-hidden="true"><i></i><i></i></div>
        </div>
      </div>
    `;
  }

  private renderMockupBody(tab: AppScreenTab): string {
    const c = APP_COPY[this.lang];

    // =========================================================
    // TAB 2: PLAYABLE 16-STEP DRUM SEQUENCER (OP-XY / TR-8S UX!)
    // =========================================================
    if (tab === 'rhythm') {
      const tracks = [
        { code: 'KICK', sub: 'BD' },
        { code: 'SNARE', sub: 'SD' },
        { code: 'HI-HAT', sub: 'HH' },
        { code: 'PERC', sub: 'PC' },
      ];

      return `
        <div class="mock-rhythm">
          <!-- Tactile Transport & Groove Control Deck -->
          <div class="seq-transport">
            <div class="seq-trans-left">
              <button type="button" class="seq-play-btn mono-label ${this.isPlaying ? 'is-running' : ''}" id="seq-play-toggle">
                <span>${this.isPlaying ? '■ STOP' : '▶ PLAY'}</span>
              </button>
              <div class="seq-bpm-box mono-label">
                <button type="button" class="seq-mini-btn" data-bpm-delta="-5" aria-label="BPM down">−</button>
                <span class="seq-bpm-num" id="seq-bpm-val">${this.bpm}</span>
                <em class="seq-bpm-unit">BPM</em>
                <button type="button" class="seq-mini-btn" data-bpm-delta="5" aria-label="BPM up">+</button>
              </div>
              <button type="button" class="seq-util-btn mono-label" id="seq-tap-btn">TAP</button>
              <button type="button" class="seq-util-btn mono-label" id="seq-swing-btn">SWING ${this.swing}%</button>
            </div>

            <div class="seq-trans-right">
              <div class="seq-grooves mono-label">
                <button type="button" class="${this.activeGroove === 'rock' ? 'active' : ''}" data-groove="rock">ROCK</button>
                <button type="button" class="${this.activeGroove === 'funk' ? 'active' : ''}" data-groove="funk">FUNK</button>
                <button type="button" class="${this.activeGroove === 'four' ? 'active' : ''}" data-groove="four">4/4</button>
                <button type="button" data-groove="clear">CLR</button>
              </div>
              <span class="seq-bar-clock mono-label" id="seq-step-readout">${Math.floor(this.currentStep / 4) + 1}.${(this.currentStep % 4) + 1}</span>
            </div>
          </div>

          <!-- Step Ruler (1..16 grouped into 4 clear 4-beat bars) -->
          <div class="seq-matrix-wrap">
            <div class="seq-ruler-row">
              <span class="seq-ruler-spacer mono-label">TRACK</span>
              <div class="seq-ruler-nums mono-label">
                ${Array.from({ length: 16 })
                  .map(
                    (_, i) => `
                  <span class="seq-step-num ${i % 4 === 0 ? 'is-bar-start' : ''} ${
                      i === this.currentStep && this.isPlaying ? 'is-head' : ''
                    }" data-step-head="${i}">${i + 1}</span>`
                  )
                  .join('')}
              </div>
            </div>

            <!-- 4 Interactive Tracks with Mute + Live Hit LED + Backlit Silicone Pads -->
            <div class="seq-grid">
              ${this.pattern
                .map(
                  (row, rIdx) => `
                <div class="seq-row ${this.trackMuted[rIdx] ? 'is-muted' : ''}">
                  <div class="seq-track-ctrl">
                    <button type="button" class="seq-mute-btn mono-label ${
                      this.trackMuted[rIdx] ? 'is-muted' : ''
                    }" data-track-mute="${rIdx}" title="Mute ${tracks[rIdx].code}">M</button>
                    <span class="seq-label mono-label">${tracks[rIdx].code}</span>
                    <i class="seq-track-led" data-track-led="${rIdx}"></i>
                  </div>
                  <div class="seq-steps">
                    ${row
                      .map(
                        (on, cIdx) => `
                      <button
                        type="button"
                        class="seq-pad ${on ? 'is-on' : ''} ${cIdx % 4 === 0 ? 'is-bar-start' : ''} ${
                          cIdx === this.currentStep && this.isPlaying ? 'is-playing' : ''
                        }"
                        data-seq-r="${rIdx}"
                        data-seq-c="${cIdx}"
                        aria-pressed="${on}"
                        aria-label="${tracks[rIdx].code} step ${cIdx + 1}"
                      ><i></i><b></b><em></em></button>`
                      )
                      .join('')}
                  </div>
                </div>`
                )
                .join('')}
            </div>
          </div>

          <div class="mock-foot-note mono-label">${c.rhythmHint}</div>
        </div>
      `;
    }

    // =========================================================
    // TAB 3: INTERACTIVE CHROMATIC TUNER (STRING PLUCK + CALIB)
    // =========================================================
    if (tab === 'tuner') {
      const str = GUITAR_STRINGS[this.tunerStringIdx];
      return `
        <div class="mock-tuner">
          <div class="tuner-top-bar mono-label">
            <span>CHROMATIC TUNER // STAGE MODE</span>
            <button type="button" class="tuner-calib-btn mono-label" id="tuner-calib-btn">
              A4 = ${this.tunerRefHz} Hz
            </button>
          </div>

          <div class="tuner-display">
            <div class="tuner-note-big">${str.note}</div>
            <div class="tuner-cents mono-label is-locked" id="tuner-cents-val">
              ${(str.hz * (this.tunerRefHz / 440)).toFixed(1)} Hz · 0.0 CENT · IN TUNE
            </div>

            <div class="tuner-meter-wrap" aria-hidden="true">
              <div class="tuner-scale">
                ${Array.from({ length: 21 })
                  .map((_, i) => `<i class="${i === 10 ? 'center' : i % 5 === 0 ? 'major' : ''}"></i>`)
                  .join('')}
              </div>
              <div class="tuner-needle is-locked" id="tuner-needle"></div>
            </div>
          </div>

          <div class="tuner-strings mono-label" role="group" aria-label="Guitar strings">
            ${GUITAR_STRINGS.map(
              (g, idx) => `
              <button type="button" class="tuner-str-btn ${idx === this.tunerStringIdx ? 'active' : ''}" data-tuner-str="${idx}">
                <em>${g.str}</em><span>${g.note}</span>
              </button>`
            ).join('')}
          </div>

          <div class="mock-foot-note mono-label">${c.tunerNote}</div>
        </div>
      `;
    }

    // =========================================================
    // TAB 1: VISUAL SIGNAL CHAIN (REORDERABLE + 4/6/9 SLOTS + DRAG EQ)
    // =========================================================
    if (this.selectedSlotIdx >= this.slotCount) {
      this.selectedSlotIdx = this.slotCount - 1;
    }
    const slot = this.slots[this.selectedSlotIdx];
    const slotName = this.lang === 'zh' ? slot.nameZh : slot.nameEn;

    const v0 = slot.params[0].val;
    const v1 = slot.params[1].val;
    const v2 = slot.params[2].val;
    const p1y = 54 - v0 * 0.36;
    const p2y = 54 - v1 * 0.38;
    const p3y = 54 - v2 * 0.34;

    return `
      <div class="mock-chain-stage">
        <!-- Quick Hardware Slot Count + Reorder + Global Bypass Toolbar -->
        <div class="chain-toolbar mono-label">
          <div class="chain-slot-modes">
            ${([4, 6, 9] as const)
              .map(
                (n) => `
              <button type="button" class="chain-pill ${this.slotCount === n ? 'active' : ''}" data-slot-count="${n}">
                ${n} ${c.slotsUnit}
              </button>`
              )
              .join('')}
          </div>

          <div class="chain-actions">
            <button type="button" class="chain-pill" id="chain-move-left" ${
              this.selectedSlotIdx === 0 ? 'disabled' : ''
            }>${c.moveLeft}</button>
            <button type="button" class="chain-pill" id="chain-move-right" ${
              this.selectedSlotIdx === this.slotCount - 1 ? 'disabled' : ''
            }>${c.moveRight}</button>
            <button type="button" class="chain-pill chain-bypass-all ${
              this.globalBypass ? 'is-bypassed' : ''
            }" id="chain-global-bypass" aria-pressed="${this.globalBypass}">${c.bypassAll}</button>
          </div>
        </div>

        <!-- Signal Chain Rack (supports drag-and-drop reordering!) -->
        <div class="mock-chain-rail cols-${this.slotCount} ${this.globalBypass ? 'is-global-bypass' : ''}">
          ${this.slots
            .map(
              (s, idx) => `
            <div
              class="mock-slot ${idx === this.selectedSlotIdx ? 'is-selected' : ''} ${
                s.active && !this.globalBypass ? '' : 'is-bypassed'
              }"
              draggable="true"
              data-slot-id="${s.id}" data-drag-idx="${idx}" ${idx >= this.slotCount ? 'hidden' : ''}
            >
              <button type="button" class="mock-slot-select" aria-pressed="${idx === this.selectedSlotIdx}" data-slot-select="${idx}">
                <span class="mono-label slot-code">${s.code}</span>
                <em>${this.lang === 'zh' ? s.nameZh : s.nameEn}</em>
              </button>
              <button
                type="button"
                class="slot-route ${s.active ? 'on' : ''}"
                data-slot-bypass="${idx}"
                aria-label="${s.code} ${this.lang === 'zh' ? '旁通' : 'bypass'}"
                aria-pressed="${!s.active}"
                title="${this.lang === 'zh' ? '切换效果与直通' : 'Toggle effect bypass'}"
              ><span class="slot-route-track" aria-hidden="true"></span><span aria-hidden="true">${s.active ? 'FX' : 'DIR'}</span></button>
            </div>`
            )
            .join('')}
        </div>

        <!-- Dedicated Effect Editor + Draggable Visual EQ Curve + Physical CNC Knobs -->
        <div class="mock-editor-panel">
          <div class="mock-editor-head">
            <div>
              <span class="mono-label mock-ed-code">
                SLOT 0${this.selectedSlotIdx + 1} · ${slot.code} // ${
      slot.active && !this.globalBypass ? 'ACTIVE' : 'BYPASS'
    }
              </span>
              <h4>${slotName}</h4>
            </div>
            <svg class="mock-eq-svg">
              <svg width="100%" height="100%" viewBox="0 0 180 64" preserveAspectRatio="none">
                <g class="scope-grid" stroke="currentColor" stroke-opacity=".18" stroke-width=".7">
                  ${[20, 55, 90, 125, 160].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="64"/>`).join('')}
                  ${[12, 32, 52].map((y) => `<line x1="0" y1="${y}" x2="180" y2="${y}"/>`).join('')}
                </g>
                <path
                  class="eq-area-fill"
                  d="M0 64 L0 50 C18 50 26 ${p1y} 45 ${p1y} S72 ${p2y} 90 ${p2y} S128 ${p3y} 145 ${p3y} H180 L180 64 Z"
                  fill="var(--mock-accent)"
                  fill-opacity="0.14"
                />
                <path
                  class="eq-stroke-path"
                  d="M0 50 C18 50 26 ${p1y} 45 ${p1y} S72 ${p2y} 90 ${p2y} S128 ${p3y} 145 ${p3y} H180"
                  fill="none"
                  stroke="var(--mock-accent)"
                  stroke-width="2"
                />
              </svg>
              <circle class="eq-node" data-eq-node="0" cx="25%" cy="${p1y / 64 * 100}%" r="4.5" fill="var(--mock-accent)" />
              <circle class="eq-node" data-eq-node="1" cx="50%" cy="${p2y / 64 * 100}%" r="4.5" fill="var(--mock-accent)" />
              <circle class="eq-node" data-eq-node="2" cx="${145 / 180 * 100}%" cy="${p3y / 64 * 100}%" r="4.5" fill="var(--mock-accent)" />
            </svg>
          </div>

          <div class="mock-params-row">
            ${slot.params.map((_, i) => this.knob(i)).join('')}
            <button type="button" class="pedal-switch" data-slot-bypass="${this.selectedSlotIdx}"
              aria-label="${slot.code} ${this.lang === 'zh' ? '旁通' : 'bypass'}" aria-pressed="${!slot.active}">
              <span class="pedal-hardware" aria-hidden="true"><i></i></span>
              <span class="mono-label">BYPASS</span>
            </button>
          </div>
        </div>
        <div class="mock-foot-note mono-label">${c.slotNote}</div>
      </div>
    `;
  }

  private render(): void {
    this.stopLoop();
    if (this.renderedLanguage === undefined) {
      for (const skin of ['lab', 'stage', 'vintage']) {
        for (const state of ['off', 'on']) {
          const cap = new Image();
          cap.src = `./app-media/keycap-${skin}-${state}.webp`;
          void cap.decode().catch(() => {});
        }
      }
    }
    this.renderedLanguage = this.lang;
    const c = APP_COPY[this.lang];
    const presets = ['01 · CLEAN_STUDIO', '02 · CRUNCH_BRIT', '03 · LEAD_AMBIENT', '04 · SYNTH_PAD'];

    this.container.innerHTML = `
      <div class="container app-page-container" data-material="${this.skin}">
        <div class="app-top-row">
          <button type="button" class="btn-ghost mono-label" id="app-back-home">${c.backHome}</button>
        </div>

        <header class="app-hero-spread">
          <div class="app-hero-head">
            <p class="app-badge mono-label">${c.badge}</p>
            <h1 class="app-hero-title">${c.title}<br>${this.lang === 'zh' ? '与品牌定制' : 'your hardware.'}</h1>
            <p class="app-hero-sub">${c.subtitle}</p>
            <button type="button" class="app-enter-studio" data-enter-studio>
              ${this.lang === 'zh' ? '体验交互工作台' : 'Explore the studio'} <span aria-hidden="true">↘</span>
            </button>
            <div class="app-platform-tags mono-label">
              <span>iOS</span>
              <span>Android</span>
              <span>iPadOS</span>
              <span>macOS</span>
              <span>Windows</span>
              <span class="tag-accent">Compose Multiplatform</span>
            </div>
          </div>

          <div class="app-hero-product"><div class="hero-camera"><picture>
            <source media="${document.documentElement.dataset.theme === 'dark' ? 'all' : 'not all'}" srcset="./app-media/hero-night-840.webp 840w, ./app-media/hero-night.webp 2400w" sizes="(max-width:760px) 100vw, 60vw">
            <img class="app-family" src="./app-media/hero.webp"
            srcset="./app-media/hero-840.webp 840w, ./app-media/hero.webp 2400w" sizes="(max-width:760px) 100vw, 60vw" width="2400" height="1600" fetchpriority="high"
            alt="${this.lang === 'zh' ? '手机、平板和桌面工作站与由橙色 USB-C 线连接的 GemFX 硬件' : 'Phone, tablet and desktop workstation alongside GemFX hardware connected by an orange USB-C cable'}">
          </picture>${heroSignals()}</div></div>
        </header>

        <!-- INTERACTIVE MULTI-DEVICE & WHITE-LABEL STUDIO -->
        <div class="app-studio-shell">
          <div class="app-studio-bar">
            <h2 class="app-sim-label" tabindex="-1">${c.simHead}</h2>
            <div class="app-studio-controls">
              <div class="seg-group" role="group" aria-label="Device form factor">
                <button type="button" class="seg-btn ${this.device === 'phone' ? 'active' : ''}" data-dev="phone">${c.devPhone}</button>
                <button type="button" class="seg-btn ${this.device === 'tablet' ? 'active' : ''}" data-dev="tablet">${c.devTablet}</button>
                <button type="button" class="seg-btn ${this.device === 'desktop' ? 'active' : ''}" data-dev="desktop">${c.devDesktop}</button>
              </div>
              <div class="seg-group" role="group" aria-label="White-label brand skin">
                <button type="button" class="seg-btn ${this.skin === 'lab' ? 'active' : ''}" data-skin="lab" aria-pressed="${this.skin === 'lab'}">${c.skinLab}</button>
                <button type="button" class="seg-btn ${this.skin === 'stage' ? 'active' : ''}" data-skin="stage" aria-pressed="${this.skin === 'stage'}">${c.skinStage}</button>
                <button type="button" class="seg-btn ${this.skin === 'vintage' ? 'active' : ''}" data-skin="vintage" aria-pressed="${this.skin === 'vintage'}">${c.skinVintage}</button>
              </div>
            </div>
          </div>

          <div class="app-device-stage">
            <div class="mock-frame device-${this.device} skin-${this.skin}">
              <div class="mock-chrome mono-label">
                <span class="mock-brand-pill">
                  <i></i>
                  ${this.skin === 'lab' ? 'YOUR BRAND STUDIO' : this.skin === 'stage' ? 'APEX STAGE RIG' : 'HERITAGE TONE'}
                </span>
                <div class="mock-subtabs"><i class="tab-indicator" aria-hidden="true"></i>
                  <button type="button" class="${this.screenTab === 'chain' ? 'active' : ''}" data-mtab="chain">${c.appTabChain}</button>
                  <button type="button" class="${this.screenTab === 'rhythm' ? 'active' : ''}" data-mtab="rhythm">${c.appTabRhythm}</button>
                  <button type="button" class="${this.screenTab === 'tuner' ? 'active' : ''}" data-mtab="tuner">${c.appTabTuner}</button>
                </div>
                <span class="mock-conn-badge">● ${this.device === 'desktop' ? 'USB-C' : 'BLE 5.3'}</span>
              </div>

              <div class="mock-workspace">
                <aside class="mock-sidebar-left">
                    <div class="mono-label mock-side-title">${c.presetListTitle}</div>
                    ${presets
                      .map(
                        (p, idx) => `
                      <button type="button" class="mock-preset-btn mono-label ${
                        idx === this.activePreset ? 'active' : ''
                      }" data-preset-idx="${idx}">${p}</button>`
                      )
                      .join('')}
                  </aside>

                <div class="mock-main-area">
                  ${(['chain','rhythm','tuner'] as const).map(tab => `<section class="workspace-pane" data-pane="${tab}" ${tab===this.screenTab?'':'inert aria-hidden="true"'}>${this.renderMockupBody(tab)}</section>`).join('')}
                </div>

                <aside class="mock-sidebar-right">
                    <div class="mono-label mock-side-title">${c.deviceBoxTitle}</div>
                    <div class="mock-vu-bars" aria-hidden="true">
                      <div class="vu-col"><span data-vu="L" style="height: 68%"></span></div>
                      <div class="vu-col"><span data-vu="R" style="height: 74%"></span></div>
                    </div>
                    <div class="mono-label mock-fw-note">${c.fwReady}</div>
                    <div class="mono-label mock-hw-ok">${c.writeHw}</div>
                  </aside>
              </div>
            </div>
          </div>
        </div>

        <!-- 01 // Distilled 6 Core Capabilities -->
        <div class="app-section app-capabilities">
          <div class="section-tag mono-label">${c.capTag}</div>
          <h2 class="app-sec-title">${c.capTitle}</h2>
          <div class="app-caps-grid">
            ${c.caps
              .map(
                (item) => `
              <article class="app-cap-card">
                <span class="mono-label app-cap-code">${item.code}</span>
                <h3>${item.title}</h3>
                <p>${item.desc}</p>
              </article>`
              )
              .join('')}
          </div>
        </div>

        <!-- 02 // Audio UI Component Kit (Asymmetric Elektron Layout) -->
        <div class="app-section app-kit-section">
          <div class="section-tag">${c.kitTag}</div>
          <h3 class="app-kit-title">${c.kitTitle}</h3>
          <div class="app-kit-layout">
            ${this.catalog()}
          </div>
        </div>

        <!-- 03 // Cooperation Models -->
        <div class="app-section">
          <div class="section-tag mono-label">${c.modeTag}</div>
          <h2 class="app-sec-title">${this.lang === 'zh' ? '选择交付方式' : 'Delivery options'}</h2>
          <div class="app-modes-grid">
            ${c.modes
              .map(
                (m) => `
              <div class="app-mode-col">
                <span class="mono-label app-mode-code">${m.code}</span>
                <h4>${m.title}</h4>
                <p>${m.desc}</p>
              </div>`
              )
              .join('')}
          </div>
        </div>

        <!-- 04 // Brand Manifesto & CTA -->
        <div class="app-manifesto-bar">
          <div>
            <div class="app-manifesto-main">${c.manifestoZh}</div>
            <div class="mono-label app-manifesto-sub">${c.manifestoEn}</div>
          </div>
          <div class="app-manifesto-actions">
            <button type="button" class="btn-outline mono-label" id="app-foot-home">${c.backHome}</button>
            <button type="button" class="btn-primary mono-label" id="app-foot-contact">${c.ctaContact}</button>
          </div>
        </div>
      </div>
    `;

    observeSignal(this.container.querySelector('.elektron-stage')!);
    this.workbenchObserver.disconnect();
    this.workbenchObserver.observe(this.container.querySelector('.app-studio-shell')!);
    this.heroObserver.disconnect();
    this.heroObserver.observe(this.container.querySelector('.app-hero-product')!);
    const pads=Array.from(this.container.querySelectorAll<HTMLElement>('.seq-pad'));
    this.columns=Array.from({length:16},(_,step)=>pads.filter(pad=>Number(pad.dataset.seqC)===step));
    this.ruler=Array.from(this.container.querySelectorAll<HTMLElement>('[data-step-head]'));
    this.leds=Array.from(this.container.querySelectorAll<HTMLElement>('[data-track-led]'));
    this.paintedStep=-1;
    this.bindEvents();
    this.bindChain();
    this.refreshChain();
    this.updateDevice();
    this.selectTab(this.screenTab);
    this.scheduleLoop();
  }

  private updateDevice(){
    const frame=this.container.querySelector<HTMLElement>('.mock-frame')!;
    for(const mode of ['phone','tablet','desktop'])frame.classList.toggle('device-'+mode,mode===this.device);
    this.container.querySelectorAll<HTMLElement>('[data-dev]').forEach(button=>{
      const active=button.dataset.dev===this.device;
      button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));
    });
    frame.querySelectorAll<HTMLElement>('aside').forEach(side=>{side.inert=this.device!=='desktop'});
    frame.querySelector('.mock-conn-badge')!.textContent=this.device==='desktop'?'● USB-C':'● BLE 5.3';
    this.scheduleLoop();
  }

  private selectTab(tab:AppScreenTab){
    this.screenTab = tab;
    this.container.querySelector<HTMLElement>('.mock-subtabs')!.style.setProperty(
      '--tab-index', String(['chain', 'rhythm', 'tuner'].indexOf(tab)),
    );
    this.container.querySelectorAll<HTMLElement>('[data-pane]').forEach(pane=>{
      pane.inert=pane.dataset.pane!==tab;
      pane.setAttribute('aria-hidden',String(pane.inert));
    });
    this.container.querySelectorAll<HTMLElement>('[data-mtab]').forEach(button=>{
      const active=button.dataset.mtab===tab;
      button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));
    });
    if(tab==='rhythm')this.syncPlayheadDOM();
    this.scheduleLoop();
  }

  private refreshChain(): void {
    const active = this.slots[this.selectedSlotIdx];
    const zh = this.lang === 'zh';
    const rail = this.container.querySelector<HTMLElement>('.mock-chain-rail')!;
    rail.className = `mock-chain-rail cols-${this.slotCount}${this.globalBypass ? ' is-global-bypass' : ''}`;
    this.slots.forEach((slot, index) => {
      const cell = rail.querySelector<HTMLElement>(`[data-slot-id="${slot.id}"]`)!;
      if (rail.children[index] !== cell) rail.insertBefore(cell, rail.children[index]);
      cell.hidden = index >= this.slotCount;
      cell.dataset.dragIdx = String(index);
      cell.classList.toggle('is-selected', slot === active);
      cell.classList.toggle('is-bypassed', this.globalBypass || !slot.active);
      const select = cell.querySelector<HTMLButtonElement>('[data-slot-select]')!;
      select.dataset.slotSelect = String(index);
      select.setAttribute('aria-pressed', String(slot === active));
      const route = cell.querySelector<HTMLButtonElement>('.slot-route')!;
      route.dataset.slotBypass = String(index);
      route.setAttribute('aria-pressed', String(!slot.active));
      route.classList.toggle('on', slot.active);
      route.lastElementChild!.textContent = slot.active ? 'FX' : 'DIR';
    });
    this.container.querySelectorAll<HTMLElement>('[data-slot-count]').forEach(button => {
      const selected = Number(button.dataset.slotCount) === this.slotCount;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    this.container.querySelector<HTMLButtonElement>('#chain-move-left')!.disabled = this.selectedSlotIdx === 0;
    this.container.querySelector<HTMLButtonElement>('#chain-move-right')!.disabled = this.selectedSlotIdx === this.slotCount - 1;
    const bypass = this.container.querySelector<HTMLButtonElement>('#chain-global-bypass')!;
    bypass.classList.toggle('is-bypassed', this.globalBypass);
    bypass.setAttribute('aria-pressed', String(this.globalBypass));
    const engaged = active.active && !this.globalBypass;
    this.container.querySelector('.mock-ed-code')!.textContent =
      `SLOT 0${this.selectedSlotIdx + 1} · ${active.code} // ${engaged ? 'ACTIVE' : 'BYPASS'}`;
    this.container.querySelector('.mock-editor-head h4')!.textContent = zh ? active.nameZh : active.nameEn;
    // Update live Elektron Signal Routing Schematic (zero DOM flicker!)
    const { activeD, passiveD, engagedCount } = this.buildElektronPaths();
    this.container.querySelector('#el-rail-active')?.setAttribute('d', activeD);
    this.container.querySelector('#el-rail-passive')?.setAttribute('d', passiveD);
    const elStat = this.container.querySelector('#elektron-stat');
    if (elStat) {
      elStat.textContent = zh ? `48 kHz · ${engagedCount}/5 激活` : `48 kHz · ${engagedCount}/5 ACTIVE`;
    }
    this.container.querySelectorAll<SVGGElement>('[data-el-slot]').forEach((node) => {
      const idx = Number(node.dataset.elSlot);
      const slot = this.slots[idx];
      const on = slot.active && !this.globalBypass;
      node.classList.toggle('is-on', on);
      node.classList.toggle('is-bypassed', !on);
      node.classList.toggle('is-selected', idx === this.selectedSlotIdx);
      node.setAttribute('aria-pressed', String(!slot.active));
      const stateTxt = node.querySelector('.el-node-state');
      if (stateTxt) stateTxt.textContent = on ? 'ON' : 'BYPASS';
      const detourTxt = node.querySelector('.el-detour-lbl');
      if (detourTxt) detourTxt.textContent = on ? '' : 'BYPASS';
    });

    const paramMeta = this.container.querySelector('#kit-param-meta');
    if (paramMeta) {
      paramMeta.textContent = `${active.code} · ${active.params[0].label} / ${active.params[2].label}`;
    }

    const pedal = this.container.querySelector<HTMLElement>('.pedal-switch');
    if (pedal) {
      pedal.dataset.engaged = String(engaged);
      pedal.dataset.slotBypass = String(this.selectedSlotIdx);
      pedal.setAttribute('aria-pressed', String(!active.active));
      pedal.setAttribute('aria-label', active.code + (zh ? ' 旁通' : ' bypass'));
      const img = pedal.querySelector('img');
      if (img) {
        const base = engaged ? 'footswitch' : 'footswitch-off';
        img.src = `./app-media/${base}.png`;
        img.srcset = `./app-media/${base}-160.webp 160w, ./app-media/${base}.png 512w`;
      }
    }
    const presetSel = this.container.querySelector<HTMLSelectElement>('[data-kit-preset]');
    if (presetSel) presetSel.value = String(this.activePreset);
    active.params.forEach((param, index) => this.paintParameter(index, param.val));
  }

  private bindEvents(): void {
    this.container.querySelector('[data-enter-studio]')?.addEventListener('click', () => {
      const title = this.container.querySelector<HTMLElement>('.app-sim-label')!;
      title.focus({ preventScroll: true });
      title.scrollIntoView({
        block: 'start',
        behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
      });
    });

    this.container.querySelector('#app-back-home')?.addEventListener('click', this.onBackHome);
    this.container.querySelector('#app-foot-home')?.addEventListener('click', this.onBackHome);
    this.container.querySelector('#app-foot-contact')?.addEventListener('click', this.onJumpContact);

    this.container.querySelectorAll<HTMLButtonElement>('[data-dev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.device = btn.dataset.dev as DeviceMode;
        this.updateDevice();
      });
    });

    this.container.querySelectorAll<HTMLButtonElement>('[data-skin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.skin = btn.dataset.skin as BrandSkin;
        const frame = this.container.querySelector('.mock-frame')!;
        frame.classList.remove('skin-lab', 'skin-stage', 'skin-vintage');
        frame.classList.add('skin-' + this.skin);
        this.container.querySelector<HTMLElement>('.app-page-container')!.dataset.material=this.skin;
        this.container.querySelectorAll<HTMLElement>('[data-skin]').forEach((el) => {
          const active = el.dataset.skin === this.skin;
          el.classList.toggle('active', active);
          el.setAttribute('aria-pressed', String(active));
        });
        const brand = this.container.querySelector('.mock-brand-pill')!;
        brand.lastChild!.textContent =
          this.skin === 'lab' ? 'YOUR BRAND STUDIO' : this.skin === 'stage' ? 'APEX STAGE RIG' : 'HERITAGE TONE';
      });
    });

    this.container.querySelectorAll<HTMLButtonElement>('[data-mtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectTab(btn.dataset.mtab as AppScreenTab);
      });
    });

    // =========================================================
    // 16-STEP DRUM SEQUENCER INTERACTIVE EVENTS (PLAY / TAP / PAINT!)
    // =========================================================
    this.container.querySelector('#seq-play-toggle')?.addEventListener('click', () => {
      this.isPlaying = !this.isPlaying;
      this.stepAccumMs = 0;
      const transport=this.container.querySelector<HTMLElement>('#seq-play-toggle')!;
      transport.classList.toggle('is-running',this.isPlaying);
      transport.setAttribute('aria-pressed',String(this.isPlaying));
      transport.firstElementChild!.textContent=this.isPlaying?'■ STOP':'▶ PLAY';
      this.scheduleLoop();
      this.syncPlayheadDOM();
    });

    this.container.querySelectorAll<HTMLButtonElement>('[data-bpm-delta]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.bpm = Math.max(60, Math.min(180, this.bpm + Number(btn.dataset.bpmDelta)));
        const bpmEl = this.container.querySelector('#seq-bpm-val');
        if (bpmEl) bpmEl.textContent = String(this.bpm);
      });
    });

    this.container.querySelector('#seq-tap-btn')?.addEventListener('click', () => {
      const now = performance.now();
      this.tapTimestamps = this.tapTimestamps.filter((t) => now - t < 2400);
      this.tapTimestamps.push(now);
      if (this.tapTimestamps.length >= 2) {
        let sum = 0;
        for (let i = 1; i < this.tapTimestamps.length; i++) {
          sum += this.tapTimestamps[i] - this.tapTimestamps[i - 1];
        }
        const avg = sum / (this.tapTimestamps.length - 1);
        this.bpm = Math.max(60, Math.min(180, Math.round(60000 / avg)));
        const bpmEl = this.container.querySelector('#seq-bpm-val');
        if (bpmEl) bpmEl.textContent = String(this.bpm);
      }
    });

    this.container.querySelector('#seq-swing-btn')?.addEventListener('click', () => {
      this.swing = this.swing === 0 ? 12 : this.swing === 12 ? 25 : 0;
      const el = this.container.querySelector('#seq-swing-btn');
      if (el) el.textContent = `SWING ${this.swing}%`;
    });

    this.container.querySelectorAll<HTMLButtonElement>('[data-groove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = btn.dataset.groove as 'rock' | 'funk' | 'four' | 'clear';
        if (g === 'clear') {
          this.pattern = Array.from({ length: 4 }, () => Array(16).fill(false));
          this.activeGroove = 'custom';
        } else {
          this.pattern = DRUM_GROOVES[g].map((r) => [...r]);
          this.activeGroove = g;
        }
        this.container.querySelectorAll<HTMLElement>('[data-seq-r]').forEach(pad=>{
          const on=this.pattern[Number(pad.dataset.seqR)][Number(pad.dataset.seqC)];
          pad.classList.toggle('is-on',on);pad.setAttribute('aria-pressed',String(on));
        });
        this.container.querySelectorAll<HTMLElement>('[data-groove]').forEach(el=>el.classList.toggle('active',el.dataset.groove===this.activeGroove));
        this.syncPlayheadDOM();
      });
    });

    this.container.querySelectorAll<HTMLButtonElement>('[data-track-mute]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = Number(btn.dataset.trackMute);
        this.trackMuted[r] = !this.trackMuted[r];
        btn.classList.toggle('is-muted',this.trackMuted[r]);
        btn.setAttribute('aria-pressed',String(this.trackMuted[r]));
        btn.closest('.seq-row')!.classList.toggle('is-muted',this.trackMuted[r]);this.syncPlayheadDOM();
      });
    });

    // Click OR Pointer-Drag Painting across 16-Step Pads!
    let brush:{id:number,value:boolean,last:HTMLElement}|null=null;
    const apply=(pad:HTMLElement,on:boolean)=>{
      const r=Number(pad.dataset.seqR),c=Number(pad.dataset.seqC);
      this.pattern[r][c]=on;this.activeGroove='custom';
      this.container.querySelector('[data-groove].active')?.classList.remove('active');
      this.container.querySelectorAll<HTMLElement>(`[data-seq-r="${r}"][data-seq-c="${c}"]`).forEach(el=>{
        el.classList.toggle('is-on',on);el.setAttribute('aria-pressed',String(on));
      });
      if(c===this.currentStep)this.syncPlayheadDOM();
    };
    const padAt=(target:EventTarget|null)=>target instanceof Element?target.closest<HTMLElement>('[data-seq-r]'):null;
    this.container.onpointerdown=e=>{
      const pad=padAt(e.target);if(!pad || !e.isPrimary || e.button!==0)return;
      brush={id:e.pointerId,value:pad.getAttribute('aria-pressed')!=='true',last:pad};
      pad.setPointerCapture(e.pointerId);apply(pad,brush.value);
    };
    this.container.onpointermove=e=>{
      if(brush?.id!==e.pointerId)return;
      const pad=padAt(document.elementFromPoint(e.clientX,e.clientY));
      if(pad && this.container.contains(pad) && brush.last!==pad){apply(pad,brush.value);brush.last=pad}
    };
    this.container.onpointerup=this.container.onpointercancel=()=>{brush=null};
    this.container.onclick=e=>{
      const pad=padAt(e.target);
      if(pad && e.detail===0)apply(pad,pad.getAttribute('aria-pressed')!=='true');
    };

    // =========================================================
    // CHROMATIC TUNER EVENTS
    // =========================================================
    this.container.querySelectorAll<HTMLButtonElement>('[data-tuner-str]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.tunerStringIdx = Number(btn.dataset.tunerStr);
        // Simulate plucking a real string slightly off-pitch that settles cleanly into center lock
        this.tunerCents = (Math.random() > 0.5 ? 1 : -1) * (12 + Math.random() * 14);
        this.tunerTargetCents = 0;
        this.tunerDriftVelocity = 0;
        this.container.querySelector('.tuner-note-big')!.textContent=GUITAR_STRINGS[this.tunerStringIdx].note;
        this.container.querySelectorAll<HTMLElement>('[data-tuner-str]').forEach(el=>el.classList.toggle('active',Number(el.dataset.tunerStr)===this.tunerStringIdx));
        this.syncTunerDOM();
      });
    });

    this.container.querySelector('#tuner-calib-btn')?.addEventListener('click', () => {
      this.tunerRefHz = this.tunerRefHz === 440 ? 432 : this.tunerRefHz === 432 ? 442 : 440;
      this.container.querySelector('#tuner-calib-btn')!.textContent=`A4 = ${this.tunerRefHz} Hz`;this.syncTunerDOM();
    });

    // Desktop Preset Bank Switching
    this.container.querySelectorAll<HTMLButtonElement>('[data-preset-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activePreset = Number(btn.dataset.presetIdx);
        // Shift slot params slightly so switching presets visibly updates the studio!
        const seed = this.activePreset * 17;
        this.slots[this.selectedSlotIdx].params.forEach((p, idx) => {
          p.val = (28 + seed + idx * 23) % 92;
        });
        this.container.querySelectorAll<HTMLElement>('[data-preset-idx]').forEach(el=>el.classList.toggle('active',Number(el.dataset.presetIdx)===this.activePreset));
        this.refreshChain();
      });
    });
  }

  private paintParameter(index: number, raw: number): void {
    const slot = this.slots[this.selectedSlotIdx];
    const value = Math.max(0, Math.min(100, Math.round(raw)));
    slot.params[index].val = value;
    this.container.querySelectorAll<HTMLElement>(`[data-param-idx="${index}"]`).forEach((control) => {
      control.setAttribute('aria-label', slot.params[index].label);
      control.querySelector('span.mono-label')!.textContent = slot.params[index].label;
      control.setAttribute('aria-valuenow', String(value));
      control.setAttribute('aria-valuetext', value + '%');
      control.querySelector<HTMLElement>('.dial-shadow')!.style.setProperty('--dial-angle', `${-130 + value * 2.6}deg`);
      control.querySelector('em')!.textContent = value + '%';
    });
    const fader = this.container.querySelector<HTMLInputElement>('[data-kit-fader]');
    if (index === 2 && fader) {
      fader.value = String(value);
      fader.setAttribute('aria-label', slot.params[index].label);
      const fv = this.container.querySelector<HTMLElement>('.kit-fader-val');
      if (fv) fv.textContent = `${slot.params[index].label} ${value}%`;
    }
    const graph = this.container.querySelector('.mock-eq-svg');
    if (graph) {
      const [a, b, c] = slot.params.map((p, i) => 54 - p.val * [0.36, 0.38, 0.34][i]);
      const strokeD = `M0 50 C18 50 26 ${a} 45 ${a} S72 ${b} 90 ${b} S128 ${c} 145 ${c} H180`;
      graph.querySelector('.eq-stroke-path')?.setAttribute('d', strokeD);
      graph.querySelector('.eq-area-fill')?.setAttribute('d', `M0 64 L0 50 C18 50 26 ${a} 45 ${a} S72 ${b} 90 ${b} S128 ${c} 145 ${c} H180 L180 64 Z`);
      graph.querySelectorAll<SVGCircleElement>('.eq-node').forEach((dot, i) => dot.setAttribute('cy', `${[a, b, c][i] / 64 * 100}%`));
    }
  }

  private bindChain(){
    // Signal Chain Controls (Slot Count, Move Left/Right, Drag-and-Drop Reorder, Global Bypass)
    this.container.querySelectorAll<HTMLButtonElement>('[data-slot-count]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.slotCount = Number(btn.dataset.slotCount) as 4 | 6 | 9;
        if (this.selectedSlotIdx >= this.slotCount) this.selectedSlotIdx = this.slotCount - 1;
        this.refreshChain();
      });
    });

    this.container.querySelector('#chain-global-bypass')?.addEventListener('click', () => {
      this.globalBypass = !this.globalBypass;
      this.refreshChain();
    });

    const reorderSlots = (from: number, to: number) => {
      if (from === to || to < 0 || to >= this.slotCount) return;
      const cells = [...this.container.querySelectorAll<HTMLElement>('.mock-slot:not([hidden])')];
      const before = new Map<HTMLElement, DOMRect>();
      if (!this.reduced.matches) {
        for (const cell of cells) before.set(cell, cell.getBoundingClientRect());
        for (const cell of cells) cell.getAnimations().forEach(animation => animation.cancel());
      }
      const [moved] = this.slots.splice(from, 1);
      this.slots.splice(to, 0, moved);
      this.selectedSlotIdx = to;
      this.refreshChain();
      for (const [cell, old] of before) {
        const rect = cell.getBoundingClientRect();
        const dx = old.left - rect.left;
        const dy = old.top - rect.top;
        if (dx || dy) cell.animate(
          [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }],
          { duration: 260, easing: 'cubic-bezier(.2,1.15,.36,1)' },
        );
      }
    };

    this.container.querySelector('#chain-move-left')?.addEventListener('click', () => {
      reorderSlots(this.selectedSlotIdx, this.selectedSlotIdx - 1);
    });
    this.container.querySelector('#chain-move-right')?.addEventListener('click', () => {
      reorderSlots(this.selectedSlotIdx, this.selectedSlotIdx + 1);
    });

    let dragFromIdx: number | null = null;
    this.container.querySelectorAll<HTMLElement>('[data-drag-idx]').forEach((el) => {
      el.addEventListener('dragstart', () => {
        dragFromIdx = Number(el.dataset.dragIdx);
        el.classList.add('is-dragging');
      });
      el.addEventListener('dragend', () => {
        el.classList.remove('is-dragging');
        this.container.querySelectorAll('.is-drop-target').forEach((n) => n.classList.remove('is-drop-target'));
      });
      el.addEventListener('dragover', (e) => {
        e.preventDefault();
        el.classList.add('is-drop-target');
      });
      el.addEventListener('dragleave', () => el.classList.remove('is-drop-target'));
      el.addEventListener('drop', (e) => {
        e.preventDefault();
        const toIdx = Number(el.dataset.dragIdx);
        if (dragFromIdx !== null) reorderSlots(dragFromIdx, toIdx);
        dragFromIdx = null;
      });
    });

    this.container.querySelectorAll<HTMLButtonElement>('[data-slot-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedSlotIdx = Number(btn.dataset.slotSelect);
        this.refreshChain();
      });
    });

    this.container.querySelectorAll<HTMLElement>('[data-slot-bypass]').forEach((btn) => {
      const toggle = (e: Event) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.slotBypass);
        this.slots[idx].active = !this.slots[idx].active;
        this.refreshChain();
      };
      btn.addEventListener('click', toggle);
      btn.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle(e);
        }
      });
    });

    // Bidirectional Physical CNC Knob + Draggable EQ Curve Control
    this.container.querySelectorAll<HTMLButtonElement>('[data-param-idx]').forEach((btn) => {
      const i = Number(btn.dataset.paramIdx);
      let pointer: number | null = null;
      let x = 0;
      let y = 0;
      let start = 0;
      let dragged = false;
      const drag = (e: PointerEvent) => {
        if (e.pointerId !== pointer) return;
        const delta = y - e.clientY + (e.clientX - x) * 0.5;
        if (Math.abs(delta) > 2) dragged = true;
        if (dragged) this.paintParameter(i, start + delta * 0.7);
      };
      btn.onpointerdown = (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        pointer = e.pointerId;
        x = e.clientX;
        y = e.clientY;
        start = this.slots[this.selectedSlotIdx].params[i].val;
        dragged = false;
        btn.setPointerCapture(e.pointerId);
      };
      btn.onpointermove = drag;
      btn.onpointerup = (e) => {
        drag(e);
        pointer = null;
      };
      btn.onpointercancel = () => {
        pointer = null;
        dragged = false;
      };
      btn.onclick = () => {
        if (!dragged) this.paintParameter(i, (this.slots[this.selectedSlotIdx].params[i].val + 16) % 101);
        dragged = false;
      };
      btn.onkeydown = (e) => {
        const v = this.slots[this.selectedSlotIdx].params[i].val;
        const step = e.shiftKey ? 10 : 1;
        const values: Record<string, number> = {
          ArrowUp: v + step,
          ArrowRight: v + step,
          ArrowDown: v - step,
          ArrowLeft: v - step,
          Home: 0,
          End: 100,
        };
        if (e.key in values) {
          e.preventDefault();
          this.paintParameter(i, values[e.key]);
        }
      };
    });

    const graph = this.container.querySelector<SVGSVGElement>('.mock-eq-svg')!;
    let band: { index: number; pointer: number } | null = null;
    graph.onpointerdown = (event) => {
      const node = (event.target as Element).closest<SVGCircleElement>('[data-eq-node]');
      if (!node || !event.isPrimary || event.button !== 0) return;
      band = { index: Number(node.dataset.eqNode), pointer: event.pointerId };
      graph.setPointerCapture(event.pointerId);
      event.preventDefault();
    };
    graph.onpointermove = (event) => {
      if (band?.pointer !== event.pointerId) return;
      const rect = graph.getBoundingClientRect();
      const y = (event.clientY - rect.top) * 64 / Math.max(1, rect.height);
      this.paintParameter(band.index, (54 - y) / [0.36, 0.38, 0.34][band.index]);
    };
    graph.onpointerup = graph.onpointercancel = graph.onlostpointercapture = () => { band = null; };

    const fader = this.container.querySelector<HTMLInputElement>('[data-kit-fader]');
    if (fader) fader.oninput = () => this.paintParameter(2, Number(fader.value));
    const preset = this.container.querySelector<HTMLSelectElement>('[data-kit-preset]');
    if (preset) {
      preset.onchange = () => {
        this.activePreset = Number(preset.value);
        this.container.querySelectorAll<HTMLElement>('[data-preset-idx]').forEach(el=>el.classList.toggle('active',Number(el.dataset.presetIdx)===this.activePreset));
      };
    }

  }
}
