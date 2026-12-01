import './story.css';
import type { Lang } from '../i18n/translations';

const coreDetailUrl = new URL('./images/core-detail.webp', import.meta.url).href;

interface BeatCopy {
  num: string;
  zoneTag: string;
  zoneSpec: string;
  reticle: string;
  title: string;
  body: string;
  spec: string;
}

interface StoryCopy {
  bridgeLabel: string;
  ch1Eyebrow: string;
  manifesto: [string, string, string, string]; // line1, line2, line3Prefix, line3Em
  legacyTitle: string;
  legacyTag: string;
  legacySegs: [string, string, string, string, string];
  gemfxTitle: string;
  gemfxTag: string;
  gemfxBarTitle: string;
  gemfxBarCode: string;
  savedText: string;
  savedMetric: string;
  ch2Eyebrow: string;
  ch2Heading: string;
  ch2Sub: string;
  specimenLabel: string;
  specimenLive: string;
  beats: [BeatCopy, BeatCopy, BeatCopy, BeatCopy];
  ch3Eyebrow: string;
  ch3Heading: string;
  ch3Sub: string;
  schInTitle: string;
  schInMono: string;
  schCoreTitle: string;
  schCoreMono: string;
  schOutTopTitle: string;
  schOutTopMono: string;
  schOutBotTitle: string;
  schOutBotMono: string;
  youTitle: string;
  youTag: string;
  youItems: [string, string][];
  svTitle: string;
  svTag: string;
  svItems: [string, string][];
  finaleTitle: string;
  finaleSub: string;
  finaleContact: string;
  finaleApp: string;
}

const STORY_COPY: Record<Lang, StoryCopy> = {
  zh: {
    bridgeLabel: '向下滑动 · 拆解核心工程',
    ch1Eyebrow: '01 · 为什么不该重复造轮子',
    manifesto: [
      '硬件形态千差万别，',
      '但底层声音引擎，不该每开一条产品线就重造一遍。',
      '把最耗命的 18 个月，压进',
      '一块核心板。'
    ],
    legacyTitle: '传统从零自研',
    legacyTag: '12–18 MO / 每次重来',
    legacySegs: ['选型与底噪', '从零写 DSP', '延迟与切音', '蓝牙与多端 App', '换型推倒重来'],
    gemfxTitle: '基于 GemFX 平台',
    gemfxTag: 'WEEKS / 跨品线复用',
    gemfxBarTitle: 'GemFX 核心接入',
    gemfxBarCode: '1 CORE',
    savedText: '省下的研发周期与预算，全留给你的外观 ID、旋钮手感与音色审美',
    savedMetric: '1 CORE → 4 FORM FACTORS',
    ch2Eyebrow: '02 · 屏蔽罩里的工程真相',
    ch2Heading: '一块巴掌大的核心板，替你吞掉最脏的底层活。',
    ch2Sub: '继续向下滑动，依次看清屏蔽罩、状态通道、高阻前端与边缘接口各自扛起了什么。',
    specimenLabel: 'GEMFX CORE // SPECIMEN',
    specimenLive: 'SCROLL TRACKING',
    beats: [
      {
        num: '01 / 04 · 金属屏蔽罩之下',
        zoneTag: 'ZONE 01 · SHIELDED DSP',
        zoneSpec: '< 0.5 MS PURE DSP',
        reticle: 'DSP CORE · < 0.5 MS',
        title: '把数字噪声关进笼子，留出亚毫秒级干净算力',
        body: '数字效果器最怕高频串扰进拾音器链路。拉丝屏蔽罩将核心算力完整包裹，在极低本底噪声下实时跑通整条多效果链，换预设干脆利落不爆音。',
        spec: 'PURE DSP < 0.5 MS · LOW-NOISE SHIELDED CORE'
      },
      {
        num: '02 / 04 · 橙色状态光带与通信通道',
        zoneTag: 'ZONE 02 · LINK & APP',
        zoneSpec: 'BLE 5.3 / USB-C',
        reticle: 'BLE / USB-C · APP READY',
        title: '硬件出厂自带四端 App 基因，不再从零啃通信',
        body: '不用再外挂零散蓝牙模块、自己写容易掉线的控制协议。核心板原生打通低功耗蓝牙与 USB，硬件一点亮就能直连你们品牌的手机、平板与桌面端软件。',
        spec: 'IOS · ANDROID · MACOS · WINDOWS READY'
      },
      {
        num: '03 / 04 · 高阻前端与低抖动时钟',
        zoneTag: 'ZONE 03 · ANALOG & CLOCK',
        zoneSpec: '1.18 MS ROUND-TRIP',
        reticle: '1.18 MS · HI-Z FRONT-END',
        title: '1.18 毫秒端到端，拨片落弦那一下像纯模拟一样跟手',
        body: '乐手的手指比任何参数表都挑剔。专门针对吉他拾音器调校的高阻输入与低抖动时钟，把数字延迟压进感知阈值之下，轻轻一扫或关小琴身音量钮，动态依然细腻不糊。',
        spec: '1.18 MS END-TO-END · 48 KHZ / 24-BIT HI-Z'
      },
      {
        num: '04 / 04 · 边缘金手指与可裁剪外形',
        zoneTag: 'ZONE 04 · CUSTOM I/O BUS',
        zoneSpec: 'ADC / GPIO / OLED',
        reticle: 'CUSTOM I/O · ADC / GPIO',
        title: '3 颗复古旋钮还是 8 颗踩钉，工业外观全听你的',
        body: '金手指边缘把旋钮采样、踩钉检测、表情踏板与显示驱动全部引出。你的壳体是 11 mm 薄琴腔、经典单块还是桌面音箱，核心板都能按结构图裁剪适配。',
        spec: 'CUSTOM FOOTPRINT · KNOBS · SWITCHES · DISPLAY'
      }
    ],
    ch3Eyebrow: '03 · 边界清晰，交付可控',
    ch3Heading: '你定义产品的灵魂，我们扛掉底层的重活。',
    ch3Sub: '一根信号线把分工划得明明白白：品牌溢价留在你手里，硬骨头声学与软硬协同交给我们。',
    schInTitle: '拾音器 / 乐器输入',
    schInMono: 'HI-Z ANALOG IN',
    schCoreTitle: 'GemFX 音频核心',
    schCoreMono: '< 0.5 MS DSP · 1.18 MS RT',
    schOutTopTitle: '你的工业设计与面板',
    schOutTopMono: 'KNOBS · SWITCHES · ENCLOSURE',
    schOutBotTitle: '你的品牌专属四端 App',
    schOutBotMono: 'MOBILE · TABLET · DESKTOP',
    youTitle: '由你定义',
    youTag: 'YOUR BRAND MOAT',
    youItems: [
      ['工业外观与材质手感', '吉他腔体、压铸壳体、旋钮阻尼与面板美学，保持你的家族设计语言。'],
      ['交互形态与操作逻辑', '三颗复古旋钮还是双排踩钉配彩屏，按目标乐手的使用习惯自由设定。'],
      ['音色风格与产品定位', '面向卧室练习、舞台巡演还是独立工作室，由你掌握最终声音品味。'],
      ['品牌定价与全球渠道', '把研发省下的周期和预算，直接转化为首发速度与市场竞争力。']
    ],
    svTitle: '交由泛音谷',
    svTag: 'SINEVALLEY CORE',
    svItems: [
      ['核心板与异形 PCB 适配', '根据你的结构堆叠图裁剪尺寸与接插件，无缝落进薄腔体或紧凑整机。'],
      ['亚毫秒算法与声学前端', '< 0.5 ms 纯算法与 1.18 ms 端到端低延迟，交付前即通过低噪与动态验证。'],
      ['跨平台品牌定制 App', '基于统一软件架构打造独立品牌视觉与交互，手机、平板、桌面四端同步交付。'],
      ['样机联调与产线产测', '从 EVK 评估套件、工程样机调音，到 SMT 自动化声学产测治具全程闭环。']
    ],
    finaleTitle: '带着你的结构草图或样壳来聊。',
    finaleSub: '从一块评估板开始，快速把你的下一条数字音频产品线跑通。',
    finaleContact: '预约硬件方案沟通 →',
    finaleApp: '看看配套 App 定制能力 →'
  },
  en: {
    bridgeLabel: 'SCROLL TO DISSECT THE CORE',
    ch1Eyebrow: '01 · STOP REBUILDING THE ENGINE',
    manifesto: [
      'Enclosures take every shape.',
      'Your audio engine should not be rebuilt from scratch for every SKU.',
      'Compress 18 hard months into ',
      'one audio core.'
    ],
    legacyTitle: 'Building from scratch',
    legacyTag: '12–18 MO / EVERY LINE',
    legacySegs: ['Noise & Silicon', 'Custom DSP', 'Latency & Pops', 'BLE & 4 Apps', 'Restart Next SKU'],
    gemfxTitle: 'Built on GemFX',
    gemfxTag: 'WEEKS / MULTI-SKU REUSE',
    gemfxBarTitle: 'GemFX Core',
    gemfxBarCode: '1 CORE',
    savedText: 'Reclaim your calendar and budget for industrial design, tactile feel, and brand voicing',
    savedMetric: '1 CORE → 4 FORM FACTORS',
    ch2Eyebrow: '02 · INSIDE THE SHIELD',
    ch2Heading: 'One palm-sized core swallows the hardest layers of audio engineering.',
    ch2Sub: 'Scroll smoothly to inspect how each hardware zone handles noise, wireless apps, latency, and enclosure I/O.',
    specimenLabel: 'GEMFX CORE // SPECIMEN',
    specimenLive: 'SCROLL TRACKING',
    beats: [
      {
        num: '01 / 04 · BENEATH THE SHIELD',
        zoneTag: 'ZONE 01 · SHIELDED DSP',
        zoneSpec: '< 0.5 MS PURE DSP',
        reticle: 'DSP CORE · < 0.5 MS',
        title: 'Lock digital noise inside the can. Keep sub-millisecond headroom clean.',
        body: 'High-frequency digital hash ruins guitar dynamics. The brushed metal shield isolates real-time DSP processing, running full multi-effect chains silently with gapless, pop-free preset switching.',
        spec: 'PURE DSP < 0.5 MS · LOW-NOISE SHIELDED CORE'
      },
      {
        num: '02 / 04 · STATUS BAR & CONTROL LINK',
        zoneTag: 'ZONE 02 · LINK & APP',
        zoneSpec: 'BLE 5.3 / USB-C',
        reticle: 'BLE / USB-C · APP READY',
        title: 'Cross-platform App readiness baked in from day one.',
        body: 'Skip bolting on third-party Bluetooth modules and debugging fragile protocols. Native BLE and USB control link straight into your white-label phone, tablet, and desktop companion apps.',
        spec: 'IOS · ANDROID · MACOS · WINDOWS READY'
      },
      {
        num: '03 / 04 · HI-Z FRONT-END & LOW-JITTER CLOCK',
        zoneTag: 'ZONE 03 · ANALOG & CLOCK',
        zoneSpec: '1.18 MS ROUND-TRIP',
        reticle: '1.18 MS · HI-Z FRONT-END',
        title: '1.18 ms round-trip—as immediate under the pick as pure analog.',
        body: 'Players feel latency long before they hear it. Our pickup-tuned Hi-Z analog stage and low-jitter clocking preserve pick attack and guitar volume-knob cleanup without digital smear.',
        spec: '1.18 MS END-TO-END · 48 KHZ / 24-BIT HI-Z'
      },
      {
        num: '04 / 04 · GOLD EDGE BUS & CUSTOM FOOTPRINT',
        zoneTag: 'ZONE 04 · CUSTOM I/O BUS',
        zoneSpec: 'ADC / GPIO / OLED',
        reticle: 'CUSTOM I/O · ADC / GPIO',
        title: 'Three vintage knobs or eight footswitches—your shell sets the rules.',
        body: 'The edge bus breaks out knob ADCs, footswitch GPIOs, expression inputs, and display lines cleanly. Whether it lives under a guitar pickguard or inside a desktop amp, the board adapts to your CAD.',
        spec: 'CUSTOM FOOTPRINT · KNOBS · SWITCHES · DISPLAY'
      }
    ],
    ch3Eyebrow: '03 · CLEAR OWNERSHIP',
    ch3Heading: 'You define the product soul. We carry the heavy engineering.',
    ch3Sub: 'One clean signal boundary separates brand craft from embedded complexity.',
    schInTitle: 'Pickup / Instrument In',
    schInMono: 'HI-Z ANALOG IN',
    schCoreTitle: 'GemFX Audio Core',
    schCoreMono: '< 0.5 MS DSP · 1.18 MS RT',
    schOutTopTitle: 'Your Industrial Design',
    schOutTopMono: 'KNOBS · SWITCHES · ENCLOSURE',
    schOutBotTitle: 'Your Branded 4-Platform App',
    schOutBotMono: 'MOBILE · TABLET · DESKTOP',
    youTitle: 'Owned by You',
    youTag: 'YOUR BRAND MOAT',
    youItems: [
      ['Industrial Design & Tactile Feel', 'Guitar cavities, die-cast enclosures, knob torque, and visual identity that belong strictly to your brand.'],
      ['Control Layout & Workflow', 'Three vintage dials or dual-row stage switches with OLED—shaped around how your musicians actually play.'],
      ['Signature Voicing & Positioning', 'Bedroom practice, touring rig, or studio desk—you call the shots on sonic personality.'],
      ['Pricing & Go-To-Market Speed', 'Turn saved R&D months into faster launches and stronger product margins.']
    ],
    svTitle: 'Handled by SineValley',
    svTag: 'SINEVALLEY CORE',
    svItems: [
      ['Core Module & Custom PCB Fit', 'Footprint and connector tailoring straight from your mechanical CAD, from thin guitar cavities to compact amps.'],
      ['Sub-Millisecond DSP & Analog Front-End', '< 0.5 ms pure DSP and 1.18 ms hardware round-trip, verified for low noise floor before handoff.'],
      ['White-Label Cross-Platform Apps', 'Shared core codebase tailored to your visual brand across iOS, Android, macOS, and Windows.'],
      ['EVK Prototyping to Production Test Jigs', 'From rapid evaluation kits and acoustic tuning to automated SMT factory test fixtures.']
    ],
    finaleTitle: 'Bring your enclosure sketch or CAD.',
    finaleSub: 'Start with an evaluation kit and bring your next digital audio line to life faster.',
    finaleContact: 'Book Hardware Consultation →',
    finaleApp: 'Explore Companion App Suite →'
  }
};

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function initGemfxStory(
  container: HTMLElement,
  onContact: () => void,
  onExploreApp: () => void
) {
  let lang: Lang = 'zh';
  let active = false;
  let running = true;
  let rafId = 0;
  let activeZone = 0;

  // Cached element refs populated on render
  let bridgeEl: HTMLElement | null = null;
  let ch1El: HTMLElement | null = null;
  let ch2El: HTMLElement | null = null;
  let ch3El: HTMLElement | null = null;
  let lines: HTMLElement[] = [];
  let emEl: HTMLElement | null = null;
  let compareEl: HTMLElement | null = null;
  let specimenEl: HTMLElement | null = null;
  let specimenZoneIdEl: HTMLElement | null = null;
  let specimenZoneSpecEl: HTMLElement | null = null;
  let segEls: HTMLElement[] = [];
  let beatEls: HTMLElement[] = [];
  let schematicEl: HTMLElement | null = null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function render() {
    const t = STORY_COPY[lang];
    container.innerHTML = `
      <div class="gxs-bridge" data-gxs="bridge">
        <span class="gxs-bridge-label">${t.bridgeLabel}</span>
        <div class="gxs-bridge-wire" aria-hidden="true"></div>
      </div>

      <section class="gxs-chapter gxs-thesis" data-gxs="ch1">
        <div class="gxs-eyebrow">${t.ch1Eyebrow}</div>
        <div class="gxs-manifesto">
          <div class="gxs-line" data-gxs-line="0">${t.manifesto[0]}</div>
          <div class="gxs-line" data-gxs-line="1">${t.manifesto[1]}</div>
          <div class="gxs-line" data-gxs-line="2">${t.manifesto[2]}<span class="gxs-line-em" data-gxs="em">${t.manifesto[3]}</span></div>
        </div>

        <div class="gxs-compare" data-gxs="compare">
          <div class="gxs-track-row">
            <div class="gxs-track-meta">
              <span class="gxs-track-title">${t.legacyTitle}</span>
              <span class="gxs-track-tag">${t.legacyTag}</span>
            </div>
            <div class="gxs-legacy-bar">
              ${t.legacySegs.map((s) => `<div class="gxs-legacy-seg">${s}</div>`).join('')}
            </div>
          </div>

          <div class="gxs-track-row is-gemfx">
            <div class="gxs-track-meta">
              <span class="gxs-track-title">${t.gemfxTitle}</span>
              <span class="gxs-track-tag">${t.gemfxTag}</span>
            </div>
            <div class="gxs-gemfx-lane">
              <div class="gxs-gemfx-bar">
                <span>${t.gemfxBarTitle}</span>
                <span class="gxs-gemfx-bar-code">${t.gemfxBarCode}</span>
              </div>
              <div class="gxs-saved-zone">
                <span class="gxs-saved-text">${t.savedText}</span>
                <span class="gxs-saved-metric">${t.savedMetric}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="gxs-chapter gxs-anatomy" data-gxs="ch2">
        <header class="gxs-anatomy-head">
          <div class="gxs-eyebrow">${t.ch2Eyebrow}</div>
          <h2 class="gxs-heading">${t.ch2Heading}</h2>
          <p class="gxs-sub">${t.ch2Sub}</p>
        </header>

        <div class="gxs-anatomy-grid">
          <div class="gxs-specimen-col">
            <div class="gxs-specimen-frame" data-gxs="specimen" data-zone="${activeZone}">
              <div class="gxs-specimen-top">
                <span>${t.specimenLabel}</span>
                <span class="gxs-specimen-live"><i class="gxs-specimen-dot" aria-hidden="true"></i>${t.specimenLive}</span>
              </div>
              <div class="gxs-specimen-viewport">
                <div class="gxs-specimen-stage">
                  <img class="gxs-specimen-img" src="${coreDetailUrl}" alt="GemFX embedded audio core module macro" width="470" height="345" loading="lazy" decoding="async" />
                  <svg class="gxs-reticle-svg" viewBox="0 0 470 345" aria-hidden="true" focusable="false">
                    <g class="gxs-focus-carriage">
                      <path d="M-24 -10v-9h10m28 0h10v9m0 20v9h-10m-28 0h-10v-9"/>
                    </g>
                    <!-- Zone 0: Brushed Metal DSP Shield -->
                    <g class="gxs-zone-group" data-z="0">
                      <path class="gxs-reticle-line-shadow" pathLength="1" d="M 182 126 L 214 58 L 228 58" />
                      <path class="gxs-reticle-line" pathLength="1" d="M 182 126 L 214 58 L 228 58" />
                      <circle class="gxs-reticle-ring" cx="182" cy="126" r="8" />
                      <circle class="gxs-reticle-core" cx="182" cy="126" r="4" />
                      <rect class="gxs-reticle-pill" x="228" y="47" width="154" height="22" rx="2" />
                      <text class="gxs-reticle-text" x="237" y="61">${t.beats[0].reticle}</text>
                    </g>

                    <!-- Zone 1: Glowing Orange Status Bar & Link -->
                    <g class="gxs-zone-group" data-z="1">
                      <path class="gxs-reticle-line-shadow" pathLength="1" d="M 152 198 L 122 252 L 198 252" />
                      <path class="gxs-reticle-line" pathLength="1" d="M 152 198 L 122 252 L 198 252" />
                      <circle class="gxs-reticle-ring" cx="152" cy="198" r="8" />
                      <circle class="gxs-reticle-core" cx="152" cy="198" r="4" />
                      <rect class="gxs-reticle-pill" x="48" y="241" width="174" height="22" rx="2" />
                      <text class="gxs-reticle-text" x="57" y="255">${t.beats[1].reticle}</text>
                    </g>

                    <!-- Zone 2: Precision Codec & Crystal Cluster -->
                    <g class="gxs-zone-group" data-z="2">
                      <path class="gxs-reticle-line-shadow" pathLength="1" d="M 304 192 L 304 268 L 292 268" />
                      <path class="gxs-reticle-line" pathLength="1" d="M 304 192 L 304 268 L 292 268" />
                      <circle class="gxs-reticle-ring" cx="304" cy="192" r="8" />
                      <circle class="gxs-reticle-core" cx="304" cy="192" r="4" />
                      <rect class="gxs-reticle-pill" x="226" y="257" width="184" height="22" rx="2" />
                      <text class="gxs-reticle-text" x="235" y="271">${t.beats[2].reticle}</text>
                    </g>

                    <!-- Zone 3: Gold Edge Connector Bus -->
                    <g class="gxs-zone-group" data-z="3">
                      <path class="gxs-reticle-line-shadow" pathLength="1" d="M 346 270 L 414 168" />
                      <path class="gxs-reticle-line" pathLength="1" d="M 346 270 L 414 168" />
                      <path class="gxs-reticle-line-shadow" pathLength="1" d="M 380 219 L 340 282 L 328 282" />
                      <path class="gxs-reticle-line" pathLength="1" d="M 380 219 L 340 282 L 328 282" />
                      <circle class="gxs-reticle-ring" cx="380" cy="219" r="8" />
                      <circle class="gxs-reticle-core" cx="380" cy="219" r="4" />
                      <rect class="gxs-reticle-pill" x="198" y="271" width="184" height="22" rx="2" />
                      <text class="gxs-reticle-text" x="207" y="285">${t.beats[3].reticle}</text>
                    </g>
                  </svg>
                </div>
              </div>
              <div class="gxs-specimen-foot">
                <div class="gxs-specimen-bars" aria-hidden="true">
                  ${t.beats.map((_, i) => `<span class="gxs-specimen-seg" data-gxs-seg="${i}"></span>`).join('')}
                </div>
                <div class="gxs-specimen-readout">
                  <span class="gxs-specimen-zone-id" data-gxs="zone-id">${t.beats[activeZone].zoneTag}</span>
                  <span class="gxs-specimen-zone-spec" data-gxs="zone-spec">${t.beats[activeZone].zoneSpec}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="gxs-beats">
            ${t.beats
              .map(
                (b, i) => `
              <article class="gxs-beat ${i === activeZone ? 'is-current' : ''}" data-gxs-beat="${i}">
                <span class="gxs-beat-num">${b.num}</span>
                <h3 class="gxs-beat-title">${b.title}</h3>
                <p class="gxs-beat-body">${b.body}</p>
                <div class="gxs-beat-spec">${b.spec}</div>
              </article>`
              )
              .join('')}
          </div>
        </div>
      </section>

      <section class="gxs-chapter gxs-ownership" data-gxs="ch3">
        <div class="gxs-eyebrow">${t.ch3Eyebrow}</div>
        <h2 class="gxs-heading">${t.ch3Heading}</h2>
        <p class="gxs-sub">${t.ch3Sub}</p>

        <div class="gxs-schematic-wrap" data-gxs="schematic">
          <svg class="gxs-schematic-svg" viewBox="0 0 960 176" role="img" aria-label="GemFX hardware and software integration boundary">
            <!-- Passive background wires -->
            <path class="gxs-sch-trace-bg" d="M 206 88 L 352 88" />
            <path class="gxs-sch-trace-bg" d="M 596 88 L 656 88 L 656 42 L 710 42" />
            <path class="gxs-sch-trace-bg" d="M 596 88 L 656 88 L 656 134 L 710 134" />

            ${['M206 88H352','M596 88H656V42H710','M596 88H656V134H710'].map((d,i) => `
              <path class="${i===2?'gxs-sch-branch-live':'gxs-sch-trace-live'}" pathLength="1" d="${d}"/>
              <path class="gxs-packet" style="--packet-delay:${[0,310,405][i]}ms" pathLength="1" d="${d}"/>
            `).join('')}

            <!-- Node 1: Input -->
            <rect class="gxs-sch-box" x="2" y="54" width="204" height="68" rx="2" />
            <text class="gxs-sch-mono" x="18" y="79">${t.schInMono}</text>
            <text class="gxs-sch-title" x="18" y="103">${t.schInTitle}</text>
            <circle class="gxs-sch-node-dot" cx="206" cy="88" r="3.5" />

            <!-- Node 2: GemFX Core -->
            <rect class="gxs-sch-box-core" x="352" y="46" width="244" height="84" rx="2" />
            <circle class="gxs-sch-node-dot" cx="352" cy="88" r="3.5" />
            <circle class="gxs-sch-node-dot" cx="596" cy="88" r="3.5" />
            <text class="gxs-sch-mono-signal" x="372" y="76">${t.schCoreMono}</text>
            <text class="gxs-sch-title" x="372" y="104">${t.schCoreTitle}</text>

            <!-- Node 3A: Industrial Design -->
            <rect class="gxs-sch-box" x="710" y="8" width="248" height="68" rx="2" />
            <circle class="gxs-sch-node-dot" cx="710" cy="42" r="3.5" />
            <text class="gxs-sch-mono" x="726" y="33">${t.schOutTopMono}</text>
            <text class="gxs-sch-title" x="726" y="57">${t.schOutTopTitle}</text>

            <!-- Node 3B: Branded App -->
            <rect class="gxs-sch-box" x="710" y="100" width="248" height="68" rx="2" />
            <circle class="gxs-sch-node-dot" cx="710" cy="134" r="3.5" />
            <text class="gxs-sch-mono" x="726" y="125">${t.schOutBotMono}</text>
            <text class="gxs-sch-title" x="726" y="149">${t.schOutBotTitle}</text>
          </svg>
        </div>

        <div class="gxs-split">
          <div class="gxs-col">
            <div class="gxs-col-head">
              <h3 class="gxs-col-title">${t.youTitle}</h3>
              <span class="gxs-col-tag">${t.youTag}</span>
            </div>
            <ul class="gxs-list">
              ${t.youItems.map(([k, v]) => `<li><strong>${k}</strong><span>${v}</span></li>`).join('')}
            </ul>
          </div>

          <div class="gxs-col is-sinevalley">
            <div class="gxs-col-head">
              <h3 class="gxs-col-title">${t.svTitle}</h3>
              <span class="gxs-col-tag">${t.svTag}</span>
            </div>
            <ul class="gxs-list">
              ${t.svItems.map(([k, v]) => `<li><strong>${k}</strong><span>${v}</span></li>`).join('')}
            </ul>
          </div>
        </div>
      </section>

      <footer class="gxs-finale">
        <div class="gxs-finale-copy">
          <h2>${t.finaleTitle}</h2>
          <p>${t.finaleSub}</p>
        </div>
        <div class="gxs-finale-actions">
          <button type="button" class="btn-primary mono-label" data-gxs="contact">${t.finaleContact}</button>
          <button type="button" class="btn-outline mono-label" data-gxs="app">${t.finaleApp}</button>
        </div>
      </footer>
    `;

    // Bind refs
    bridgeEl = container.querySelector('[data-gxs="bridge"]');
    ch1El = container.querySelector('[data-gxs="ch1"]');
    ch2El = container.querySelector('[data-gxs="ch2"]');
    ch3El = container.querySelector('[data-gxs="ch3"]');
    lines = Array.from(container.querySelectorAll<HTMLElement>('[data-gxs-line]'));
    emEl = container.querySelector('[data-gxs="em"]');
    compareEl = container.querySelector('[data-gxs="compare"]');
    specimenEl = container.querySelector('[data-gxs="specimen"]');
    specimenZoneIdEl = container.querySelector('[data-gxs="zone-id"]');
    specimenZoneSpecEl = container.querySelector('[data-gxs="zone-spec"]');
    segEls = Array.from(container.querySelectorAll<HTMLElement>('[data-gxs-seg]'));
    beatEls = Array.from(container.querySelectorAll<HTMLElement>('[data-gxs-beat]'));
    schematicEl = container.querySelector('[data-gxs="schematic"]');

    container.querySelector('[data-gxs="contact"]')?.addEventListener('click', onContact);
    container.querySelector('[data-gxs="app"]')?.addEventListener('click', onExploreApp);

    applyZone(activeZone);
    updateScroll();
  }

  function applyZone(index: number) {
    activeZone = index;
    const t = STORY_COPY[lang];
    if (specimenEl) {
      specimenEl.dataset.zone = String(index);
      const pin = specimenEl.querySelector<SVGCircleElement>(`[data-z="${index}"] .gxs-reticle-core`);
      if (pin) {
        specimenEl.style.setProperty('--focus-x', pin.cx.baseVal.value + 'px');
        specimenEl.style.setProperty('--focus-y', pin.cy.baseVal.value + 'px');
      }
    }
    if (specimenZoneIdEl) specimenZoneIdEl.textContent = t.beats[index].zoneTag;
    if (specimenZoneSpecEl) specimenZoneSpecEl.textContent = t.beats[index].zoneSpec;
    beatEls.forEach((el, i) => el.classList.toggle('is-current', i === index));
    segEls.forEach((el, i) => {
      el.classList.toggle('is-done', i < index);
      el.classList.toggle('is-active', i === index);
    });
  }

  function updateScroll() {
    rafId = 0;
    if (!active || !running) return;
    const vh = window.innerHeight || 900;

    // 2. Chapter 02 — Sticky macro PCB specimen tracks closest beat to reading sweet spot
    if (ch2El && beatEls.length) {
      const r = ch2El.getBoundingClientRect();
      ch2El.classList.toggle('is-active', r.top < vh * 0.65 && r.bottom > vh * 0.22);
      // On narrow screens the sticky photograph occupies the upper reading area.
      const sweetSpot = matchMedia('(max-width:960px)').matches
        ? Math.min(vh*.84, (specimenEl?.getBoundingClientRect().bottom ?? 0) + vh*.14) : vh*.44;
      let bestIdx = 0;
      let bestDist = Infinity;
      beatEls.forEach((beat, i) => {
        const br = beat.getBoundingClientRect();
        const center = (br.top + br.bottom) * 0.5;
        const dist = Math.abs(center - sweetSpot);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      if (bestIdx !== activeZone) applyZone(bestIdx);
    }

    if (reducedMotion.matches) {
      lines.forEach((el) => el.style.setProperty('--lit', '1'));
      emEl?.style.setProperty('--em-p', '1');
      compareEl?.style.setProperty('--compress', '1');
      schematicEl?.style.setProperty('--draw', '1');
      schematicEl?.style.setProperty('--draw-b', '1');
      ch1El?.classList.add('is-active');
      ch2El?.classList.add('is-active');
      ch3El?.classList.add('is-active', 'is-seen');
      return;
    }

    // 0. Scroll lead-in wire
    if (bridgeEl) {
      const r = bridgeEl.getBoundingClientRect();
      const p = clamp01((vh * 0.92 - r.top) / (vh * 0.45));
      bridgeEl.style.setProperty('--bridge-p', String(0.18 + p * 0.82));
    }

    // 1. Chapter 01 — Scroll-lit manifesto lines + R&D compression bar
    if (ch1El) {
      const r = ch1El.getBoundingClientRect();
      ch1El.classList.toggle('is-active', r.top < vh * 0.72 && r.bottom > vh * 0.2);
      lines.forEach((line, idx) => {
        const lr = line.getBoundingClientRect();
        const trigger = vh * (0.86 - idx * 0.04);
        const lit = clamp01((trigger - lr.top) / (vh * 0.24));
        line.style.setProperty('--lit', lit.toFixed(3));
      });
      if (emEl) {
        const er = emEl.getBoundingClientRect();
        const ep = clamp01((vh * 0.72 - er.top) / (vh * 0.22));
        emEl.style.setProperty('--em-p', ep.toFixed(3));
      }
    }

    if (compareEl) {
      const r = compareEl.getBoundingClientRect();
      compareEl.classList.toggle('is-measuring',r.top<vh*.85 && r.bottom>vh*.15);
      const cp = clamp01((vh * 0.85 - r.top) / (vh * 0.4));
      compareEl.style.setProperty('--compress', cp.toFixed(3));
    }

    // 3. Chapter 03 — Elektron schematic self-draw + split list stagger
    if (ch3El) {
      const r = ch3El.getBoundingClientRect();
      const inView = r.top < vh * 0.72 && r.bottom > vh * 0.15;
      ch3El.classList.toggle('is-active', inView);
      if (r.top < vh * 0.68) ch3El.classList.add('is-seen');
    }

    if (schematicEl) {
      const r = schematicEl.getBoundingClientRect();
      schematicEl.classList.toggle('is-transmitting', r.top < vh * .82 && r.bottom > vh * .12);
      const p1 = clamp01((vh * 0.86 - r.top) / (vh * 0.34));
      const p2 = clamp01((vh * 0.74 - r.top) / (vh * 0.32));
      schematicEl.style.setProperty('--draw', p1.toFixed(3));
      schematicEl.style.setProperty('--draw-b', p2.toFixed(3));
    }
  }

  function scheduleUpdate() {
    if (!active || !running || rafId) return;
    rafId = requestAnimationFrame(updateScroll);
  }

  reducedMotion.addEventListener('change', scheduleUpdate);

  function bindListeners(on: boolean) {
    if (on) {
      window.addEventListener('scroll', scheduleUpdate, { passive: true });
      window.addEventListener('resize', scheduleUpdate, { passive: true });
    } else {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }
  }

  return {
    show(isActive: boolean, language: Lang) {
      const langChanged = language !== lang || !container.hasChildNodes();
      active = isActive;
      lang = language;
      if (active) {
        if (langChanged) render();
        bindListeners(true);
        scheduleUpdate();
      } else {
        bindListeners(false);
      }
    },
    setRunning(value: boolean) {
      running = value;
      if (active && running) scheduleUpdate();
    }
  };
}
