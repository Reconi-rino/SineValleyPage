export type Lang = 'zh' | 'en';
export type TabId = 'home' | 'hardware' | 'dsp' | 'app' | 'sn1';

export interface SubPageContent {
  code: string;
  title: string;
  subtitle: string;
  statusTag: string;
  desc: string;
  bullets: string[];
}

export interface SiteStrings {
  docTitle: string;
  brandName: string;
  nav: {
    home: string;
    hardware: string;
    dsp: string;
    app: string;
    sn1: string;
    contact: string;
    langToggle: string;
    themeToDark: string;
    themeToLight: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    desc: string;
    metric1Label: string;
    metric2Label: string;
    metric3Label: string;
    ctaConsole: string;
    ctaContact: string;
    modes: [string, string, string, string];
    hint: string;
  };
  tech: {
    tag: string;
    title: string;
    lead: string;
    rulerHeadLeft: string;
    rulerHeadRight: string;
    r1Name: string;
    r1Note: string;
    r2Name: string;
    r2Note: string;
    r3Name: string;
    r3Note: string;
    consoleHead: string;
    n1Idx: string;
    n1Title: string;
    n1Desc: string;
    n2Idx: string;
    n2Title: string;
    n2Desc: string;
    n3Idx: string;
    n3Title: string;
    n3Desc: string;
    n4Idx: string;
    sliderDrive: string;
    sliderSpace: string;
    pillars: {
      num: string;
      title: string;
      desc: string;
      tab: TabId;
      cta: string;
    }[];
    odm: {
      code: string;
      title: string;
      desc: string;
    }[];
  };
  sn1: {
    tag: string;
    title: string;
    desc: string;
    meta: [string, string, string];
    ctaNotify: string;
    ctaNotified: string;
    ctaDetail: string;
    stageHead: string;
    bleTitle: string;
    oledTitle: string;
    knobTitle: string;
    attached: string;
    detached: string;
  };
  contact: {
    tag: string;
    title: string;
    sub: string;
    emailLabel: string;
    emailAction: string;
    wechatLabel: string;
    wechatAction: string;
    phoneLabel: string;
    phoneAction: string;
    copiedPrefix: string;
    footerLeft: string;
    footerRight: string;
  };
  subpage: {
    backHome: string;
    jumpContact: string;
    tbdBanner: string;
    scopeTitle: string;
    pages: Record<Exclude<TabId, 'home'>, SubPageContent>;
  };
}

export const TRANSLATIONS: Record<Lang, SiteStrings> = {
  zh: {
    docTitle: '泛音谷 SineValley — 嵌入式音频 OEM / ODM 全链路方案 · GemFX',
    brandName: '泛音谷 · SINEVALLEY',
    nav: {
      home: '概览',
      hardware: '硬件方案',
      dsp: 'DSP 算法',
      app: 'App 开发',
      sn1: 'SN-1',
      contact: '商务合作',
      langToggle: 'EN',
      themeToDark: '夜间',
      themeToLight: '日间',
    },
    hero: {
      eyebrow: 'OEM / ODM · GEMFX 产品系列 · 软硬件与 APP 全链路打通',
      titleLine1: '藏在现代音频设备里的',
      titleLine2: '全链路声学引擎。',
      desc: '泛音谷（SineValley）专注嵌入式音频硬件、亚毫秒级纯算法 DSP、高速通信固件与全平台 App 定制开发，为乐器与音频品牌提供从硅片到屏幕的交钥匙工程交付。',
      metric1Label: '亚毫秒级 · 纯算法延迟',
      metric2Label: '端到端 · 毫秒级往返',
      metric3Label: '硬件 · 算法 · 固件 · APP',
      ctaConsole: '体验全链路架构演示 ↓',
      ctaContact: '预约方案对接',
      modes: ['干声直通', '过载建模', 'IR 箱体卷积', '立体声空间'],
      hint: '点击画布激发谐波涟漪 · 切换模式预览声学拓扑',
    },
    tech: {
      tag: '02 // 全链路工程能力 · FULL-STACK OEM / ODM',
      title: '亚毫秒级算法内核，从底层硬件直通用户 App。',
      lead: '相比单点外包拼接的方案，泛音谷将硬件前端、实时 DSP 算法、通信固件与全平台 App 全部掌握在自有工程体系内，消除跨团队联调摩擦，交付真正无缝的产品体验。',
      rulerHeadLeft: 'LAB BENCHMARK // 实验室硬件实测基准 (48 kHz / 32-BIT)',
      rulerHeadRight: '越短越接近纯模拟手感',
      r1Name: '纯算法核心延迟',
      r1Note: 'SUB-MILLISECOND · DSP 核心管线处理',
      r2Name: '端到端硬件往返',
      r2Note: 'END-TO-END · ADC → DSP → DAC 闭环',
      r3Name: '传统通用音频方案',
      r3Note: 'CONVENTIONAL · 常规缓冲架构',
      consoleHead: 'ARCHITECTURE // 全链路交互架构演示',
      n1Idx: '01 // 硬件前端',
      n1Title: 'GemFX 核心硬件',
      n1Desc: '118 dB AFE · 端到端 1.18 ms',
      n2Idx: '02 // 实时算法',
      n2Title: '亚毫秒级 DSP',
      n2Desc: '纯算法 < 0.5 ms · 物理建模 + IR',
      n3Idx: '03 // 无线与有线通信',
      n3Title: '高速控制链路',
      n3Desc: 'BLE 5.3 / USB-MIDI · 抖动 < 0.5 ms',
      n4Idx: '04 // APP 控制示意（试着拖动）',
      sliderDrive: 'DRIVE 过载',
      sliderSpace: 'SPACE 空间',
      pillars: [
        {
          num: '01 · HARDWARE',
          title: 'GemFX 嵌入式硬件系列',
          desc: '尺寸可定制的高密度核心板（SoM）与按需裁剪底板方案，1 MΩ 高阻输入、118 dB 动态范围，端到端毫秒级延迟，灵活嵌入电吉他、单块、综合效果器与桌面音箱。',
          tab: 'hardware',
          cta: '查看硬件专题 →',
        },
        {
          num: '02 · DSP ALGORITHM',
          title: '亚毫秒级纯算法引擎',
          desc: '底层指令集深度优化，核心纯算法延迟低于 0.5 ms；涵盖非线性谐波箱头建模、2048 点零延迟 IR 卷积、高精度滤波与立体声空间效果，并支持专属算法定制移植。',
          tab: 'dsp',
          cta: '查看算法专题 →',
        },
        {
          num: '03 · FIRMWARE & LINK',
          title: '嵌入式固件与高速通信',
          desc: '高可靠二进制通信架构统一覆盖 BLE 5.3、UART 与 USB-MIDI，指令抖动小于 0.5 ms，原生支持实时参数同步、预设管理、静默 OTA 与自动化产测。',
          tab: 'hardware',
          cta: '了解模组交付 →',
        },
        {
          num: '04 · APP DEVELOPMENT',
          title: '全平台 App 定制开发',
          desc: '提供 iOS / Android / macOS / Windows 专属调音控制软件、白牌 App 与云端音色库定制开发——与底层硬件及通信固件原厂直连，彻底打通软硬件最后一公里。',
          tab: 'app',
          cta: '查看 App 业务专题 →',
        },
      ],
      odm: [
        {
          code: 'MODE A // SoM 核心板 + SDK',
          title: '标准模组快速导入',
          desc: 'GemFX 标准核心板供货，附带参考电路与白牌 App SDK，极速赋能现有产品智能化升级。',
        },
        {
          code: 'MODE B // ODM 软硬一体化定制',
          title: '硬件 · 算法 · App 全案定制',
          desc: '按品牌工业设计与产品定义，一站式定制 PCB 形态、专属效果链算法及品牌独立 App。',
        },
        {
          code: 'MODE C // OEM 规模量产交付',
          title: '制造协同与自动化产测',
          desc: '配套音频自动化测试治具、品控体系与全球无线/EMC 认证导入，保障大批量稳定出货。',
        },
      ],
    },
    sn1: {
      tag: '03 // 自有品牌实验室 · OWN-BRAND LAB',
      title: 'SN-1 磁吸模块化合成器',
      desc: '以极简 Basic 基础主控为核心，接入 MIDI 键盘即可发声输出；通过精密磁吸触点，自由拼装蓝牙手机互联模块、替换为带屏蓝牙显示模块，或扩展物理旋钮控制模块——一套可随演奏场景生长的桌面合成器。',
      meta: ['Basic 基础主控 + MIDI 键盘', '磁吸可替换蓝牙 / 屏显模块', '可扩展物理旋钮模块'],
      ctaNotify: '订阅 SN-1 研发动态 →',
      ctaNotified: '已登记 SN-1 研发动态提醒 ✓',
      ctaDetail: '查看 SN-1 专题 →',
      stageHead: '模块装配',
      bleTitle: '蓝牙模块',
      oledTitle: '带屏蓝牙',
      knobTitle: '物理旋钮',
      attached: '已吸附 · 点击拆下',
      detached: '已拆下 · 点击吸附',
    },
    contact: {
      tag: '04 // 商务合作 · OEM / ODM / APP 定制对接',
      title: '开启您的下一代音频产品。',
      sub: '欢迎乐器与音频硬件品牌联系获取 GemFX 评估套件、技术架构交流、全平台 App 定制及商务报价（点击卡片一键复制）。',
      emailLabel: '商务邮箱 · EMAIL',
      emailAction: '点击复制',
      wechatLabel: '微信对接 · WECHAT',
      wechatAction: '点击复制 · 备注品牌与合作方向',
      phoneLabel: '联系电话 · PHONE',
      phoneAction: '点击复制 · 工作日 09:30–19:00',
      copiedPrefix: '已复制：',
      footerLeft: '© 2026 泛音谷 SINEVALLEY ACOUSTICS',
      footerRight: 'OEM / ODM · GEMFX · APP STUDIO · SN-1',
    },
    subpage: {
      backHome: '← 返回首页概览',
      jumpContact: '直接商务对接 →',
      tbdBanner: 'TO BE DONE // 专题子页面内容建设中',
      scopeTitle: '本专题即将上线内容',
      pages: {
        hardware: {
          code: 'TAB 01 // HARDWARE & GEMFX SERIES',
          title: 'GemFX 嵌入式硬件与 OEM/ODM 定制',
          subtitle: '从按需定制的核心板（SoM）到整机声学前端与量产交付。',
          statusTag: 'TO BE DONE · 资料整理中',
          desc: '该专题页将详细展示 GemFX 系列核心板接口定义、118 dB 低噪模拟前端实测曲线、结构堆叠参考以及 OEM/ODM 定制流程文档。',
          bullets: [
            'GemFX 核心板（SoM）电气规格与引脚定义手册',
            '单块 / 综合效果器 / 智能吉他 / 桌面音箱参考硬件架构',
            '端到端 1.18 ms 硬件实测报告与电源底噪优化案例',
            'SMT 产线自动化音频测试治具与合规认证导入指南',
          ],
        },
        dsp: {
          code: 'TAB 02 // SUB-MILLISECOND DSP ENGINE',
          title: '亚毫秒级纯算法 DSP 引擎',
          subtitle: '纯算法延迟 < 0.5 ms，面向实时演奏与高动态声学处理。',
          statusTag: 'TO BE DONE · 资料整理中',
          desc: '该专题页将展示泛音谷核心音频算法库、亚毫秒管线架构、非线性物理建模过载、2048 点低延迟卷积混响与箱体模拟，以及客户定制算法移植服务。',
          bullets: [
            '亚毫秒级（< 0.5 ms）纯算法零冗余缓冲调度架构解析',
            '吉他 / 贝斯 / 人声 / 合成器全品类实时效果算法矩阵',
            '2048 点零延迟 IR 卷积与多段动态均衡实测表现',
            '面向品牌厂商的专属音色算法定制与定点/浮点移植服务',
          ],
        },
        app: {
          code: 'TAB 03 // CROSS-PLATFORM APP STUDIO',
          title: '全平台音频 App 定制与生态开发',
          subtitle: 'iOS / Android / macOS / Windows 软硬件原厂直连交付。',
          statusTag: 'TO BE DONE · 资料整理中',
          desc: '该专题页将展示泛音谷为合作厂商打造的白牌调音 App、桌面端音色工作站、BLE/USB 低抖动通信 SDK 及云端音色社区案例。',
          bullets: [
            '移动端（iOS / Android）与桌面端（macOS / Windows）白牌及深度定制方案',
            'BLE 5.3 / USB-MIDI 低抖动实时调参、预设同步与静默固件 OTA',
            '云端音色库、设备激活管理与多品牌 UI 设计规范体系',
            '与 GemFX 硬件及固件原厂协同联调，零跨团队沟通损耗',
          ],
        },
        sn1: {
          code: 'TAB 04 // OWN-BRAND HARDWARE LAB',
          title: 'SN-1 磁吸模块化桌面合成器',
          subtitle: '泛音谷自有品牌实验室 · Basic 主控 + 磁吸无线/屏显/物理旋钮生态。',
          statusTag: 'TO BE DONE · 原型验证阶段',
          desc: 'SN-1 正在工程原型验证中。基础版 Basic 主控直连 MIDI 键盘输出音频，通过磁吸触点可自由吸附蓝牙模块、升级替换为带屏蓝牙模块，并扩展物理旋钮控制模块。',
          bullets: [
            'SN-1 Basic 基础主控架构：MIDI 键盘直连、亚毫秒合成内核与立体声输出',
            '磁吸无线扩展：标准 BLE 蓝牙手机互联模块，支持无缝替换为带屏蓝牙显示模块',
            '磁吸物理控制扩展：高精度编码器/旋钮模块即吸即控，参数同步反馈至屏显与手机',
            '磁吸触点供电与高速通信结构设计及首批工程样机内测计划',
          ],
        },
      },
    },
  },

  en: {
    docTitle: 'SineValley — Full-Stack Audio OEM / ODM Solutions · GemFX',
    brandName: 'SINEVALLEY',
    nav: {
      home: 'Overview',
      hardware: 'Hardware',
      dsp: 'DSP Engine',
      app: 'App Dev',
      sn1: 'SN-1',
      contact: 'Contact',
      langToggle: '中文',
      themeToDark: 'DARK',
      themeToLight: 'LIGHT',
    },
    hero: {
      eyebrow: 'OEM / ODM · GEMFX SERIES · HARDWARE, DSP & APP FULL-STACK',
      titleLine1: 'The Full-Stack Acoustic Engine',
      titleLine2: 'Inside Modern Instruments.',
      desc: 'SineValley engineers embedded audio hardware, sub-millisecond DSP algorithms, low-jitter control firmware, and cross-platform companion apps—delivering turnkey OEM / ODM solutions from silicon to screen.',
      metric1Label: 'SUB-MS · CORE DSP LATENCY',
      metric2Label: 'END-TO-END · ROUND-TRIP',
      metric3Label: 'HW · DSP · FW · APP',
      ctaConsole: 'Interactive Architecture Demo ↓',
      ctaContact: 'Start a Project',
      modes: ['Dry Bypass', 'Drive Model', 'IR Cabinet', 'Stereo Space'],
      hint: 'CLICK CANVAS TO EXCITE HARMONICS · SWITCH MODES TO EXPLORE TOPOLOGY',
    },
    tech: {
      tag: '02 // FULL-STACK ENGINEERING · OEM / ODM',
      title: 'Sub-Millisecond DSP Core. Seamless From Silicon to App.',
      lead: 'Instead of stitching fragmented vendors together, SineValley unifies analog front-end hardware, real-time DSP algorithms, communication firmware, and native apps under one roof.',
      rulerHeadLeft: 'LAB BENCHMARK // HARDWARE LAB MEASUREMENTS (48 kHz / 32-BIT)',
      rulerHeadRight: 'LOWER = PURE ANALOG FEEL',
      r1Name: 'Core Algorithm Latency',
      r1Note: 'SUB-MILLISECOND · PURE DSP PIPELINE',
      r2Name: 'End-to-End Round-Trip',
      r2Note: 'END-TO-END · ADC → DSP → DAC LOOP',
      r3Name: 'Conventional Audio Platforms',
      r3Note: 'CONVENTIONAL · STANDARD BUFFERING',
      consoleHead: 'ARCHITECTURE // INTERACTIVE SIGNAL FLOW',
      n1Idx: '01 // ANALOG FRONT-END',
      n1Title: 'GemFX Core Hardware',
      n1Desc: '118 dB AFE · 1.18 ms Round-Trip',
      n2Idx: '02 // REAL-TIME DSP',
      n2Title: 'Sub-ms DSP Engine',
      n2Desc: '< 0.5 ms Algo · Modeling + IR',
      n3Idx: '03 // CONTROL LINK',
      n3Title: 'High-Speed Device Link',
      n3Desc: 'BLE 5.3 / USB-MIDI · < 0.5 ms Jitter',
      n4Idx: '04 // SIMULATED APP CONTROL (DRAG)',
      sliderDrive: 'DRIVE',
      sliderSpace: 'SPACE',
      pillars: [
        {
          num: '01 · HARDWARE',
          title: 'GemFX Embedded Hardware',
          desc: 'Custom-sized high-density System-on-Module and tailored carrier PCBs with 1 MΩ Hi-Z input, 118 dB dynamic range, and millisecond end-to-end latency for guitars, pedals, and smart amps.',
          tab: 'hardware',
          cta: 'Hardware Details →',
        },
        {
          num: '02 · DSP ALGORITHM',
          title: 'Sub-Millisecond DSP Engine',
          desc: 'Hand-tuned SIMD audio pipeline with < 0.5 ms pure algorithmic latency: nonlinear overdrive & amp modeling, 2048-pt zero-latency IR convolution, precision EQ, and custom algorithm porting.',
          tab: 'dsp',
          cta: 'DSP Engine Details →',
        },
        {
          num: '03 · FIRMWARE & LINK',
          title: 'Embedded Firmware & Device Link',
          desc: 'Deterministic binary transport across BLE 5.3, UART, and USB-MIDI with < 0.5 ms jitter, supporting live parameter sync, preset banks, silent OTA updates, and automated factory test.',
          tab: 'hardware',
          cta: 'Module Delivery →',
        },
        {
          num: '04 · APP DEVELOPMENT',
          title: 'Cross-Platform App Development',
          desc: 'Bespoke and white-label companion apps across iOS, Android, macOS, and Windows—engineered directly alongside the hardware & firmware team for zero-friction device integration.',
          tab: 'app',
          cta: 'App Studio Details →',
        },
      ],
      odm: [
        {
          code: 'MODE A // SoM + White-Label SDK',
          title: 'Rapid Module Integration',
          desc: 'Drop-in GemFX core modules with reference schematics and companion SDK to upgrade existing lines fast.',
        },
        {
          code: 'MODE B // Full-Stack ODM',
          title: 'Custom Hardware, DSP & App',
          desc: 'End-to-end tailored PCB geometry, proprietary effect algorithms, and branded multi-platform apps.',
        },
        {
          code: 'MODE C // Turnkey OEM Production',
          title: 'Manufacturing & Auto-Test',
          desc: 'Automated acoustic test jigs, QA workflows, and global compliance guidance for stable volume runs.',
        },
      ],
    },
    sn1: {
      tag: '03 // OWN-BRAND HARDWARE LAB',
      title: 'SN-1 Magnetic Modular Synth',
      desc: 'Built around a minimal Basic core that pairs directly with any MIDI keyboard for audio output. Snap on a magnetic Bluetooth module for mobile control, swap it for an OLED-equipped Bluetooth display module, or attach a tactile physical knob unit.',
      meta: ['Basic Core + MIDI Keyboard', 'Swappable BLE / OLED Display', 'Magnetic Physical Knobs'],
      ctaNotify: 'Follow SN-1 Updates →',
      ctaNotified: 'Subscribed to SN-1 Updates ✓',
      ctaDetail: 'Explore SN-1 →',
      stageHead: 'Module assembly',
      bleTitle: 'Bluetooth',
      oledTitle: 'OLED display',
      knobTitle: 'Physical knobs',
      attached: 'Attached · click to detach',
      detached: 'Detached · click to attach',
    },
    contact: {
      tag: '04 // BUSINESS INQUIRIES · OEM / ODM / APP',
      title: 'Build Your Next Audio Product With Us.',
      sub: 'Reach out for GemFX evaluation kits, architecture reviews, custom App development, or volume OEM/ODM quotes (click any card to copy).',
      emailLabel: 'BUSINESS EMAIL',
      emailAction: 'CLICK TO COPY',
      wechatLabel: 'WECHAT',
      wechatAction: 'CLICK TO COPY · NOTE BRAND & INQUIRY',
      phoneLabel: 'PHONE',
      phoneAction: 'CLICK TO COPY · MON–FRI 09:30–19:00 CST',
      copiedPrefix: 'COPIED: ',
      footerLeft: '© 2026 SINEVALLEY ACOUSTICS',
      footerRight: 'OEM / ODM · GEMFX · APP STUDIO · SN-1',
    },
    subpage: {
      backHome: '← Back to Overview',
      jumpContact: 'Business Contact →',
      tbdBanner: 'TO BE DONE // DEDICATED PAGE IN PROGRESS',
      scopeTitle: 'PLANNED SECTION SCOPE',
      pages: {
        hardware: {
          code: 'TAB 01 // HARDWARE & GEMFX SERIES',
          title: 'GemFX Embedded Hardware & OEM/ODM',
          subtitle: 'From a custom-sized System-on-Module to turnkey acoustic manufacturing.',
          statusTag: 'TO BE DONE · COMING SOON',
          desc: 'This dedicated page will publish GemFX SoM pinout briefs, 118 dB analog front-end measurements, mechanical stackup references, and OEM/ODM customization workflows.',
          bullets: [
            'GemFX System-on-Module electrical specs & pinout datasheet',
            'Reference hardware architectures for pedals, smart guitars, and desktop amps',
            'End-to-end 1.18 ms latency & noise-floor benchmark documentation',
            'SMT automated acoustic test rigs & regulatory certification guide',
          ],
        },
        dsp: {
          code: 'TAB 02 // SUB-MILLISECOND DSP ENGINE',
          title: 'Sub-Millisecond DSP Algorithm Engine',
          subtitle: 'Pure algorithmic latency < 0.5 ms engineered for expressive real-time play.',
          statusTag: 'TO BE DONE · COMING SOON',
          desc: 'This page will detail SineValley’s real-time DSP catalog, sub-ms zero-overhead scheduling, nonlinear harmonic amp modeling, 2048-pt zero-latency IR convolution, and custom porting.',
          bullets: [
            'Sub-millisecond (< 0.5 ms) pure algorithmic pipeline architecture',
            'Real-time effects suite for guitar, bass, vocal, and synthesis',
            '2048-point zero-latency IR cabinet & spatial reverb benchmarks',
            'Proprietary algorithm customization and fixed/floating-point porting',
          ],
        },
        app: {
          code: 'TAB 03 // CROSS-PLATFORM APP STUDIO',
          title: 'Cross-Platform Audio App Development',
          subtitle: 'Native iOS, Android, macOS & Windows apps built directly with hardware.',
          statusTag: 'TO BE DONE · COMING SOON',
          desc: 'This page will showcase white-label and custom companion apps, desktop tone workstations, low-jitter BLE/USB connectivity SDKs, and cloud preset ecosystems.',
          bullets: [
            'Custom & white-label editor apps across iOS, Android, macOS, and Windows',
            'Low-jitter BLE 5.3 / USB-MIDI parameter sync, presets, and silent OTA',
            'Cloud tone library infrastructure & multi-brand UI design systems',
            'Single-team hardware + firmware + app co-engineering with zero friction',
          ],
        },
        sn1: {
          code: 'TAB 04 // OWN-BRAND HARDWARE LAB',
          title: 'SN-1 Magnetic Modular Synthesizer',
          subtitle: 'SineValley Own-Brand Lab · Basic Core + Magnetic BLE / Display / Knob System.',
          statusTag: 'TO BE DONE · PROTOTYPE STAGE',
          desc: 'SN-1 is currently in engineering prototype validation. Start with the Basic Core connected to a MIDI keyboard, magnetically snap on a Bluetooth module or upgrade to a Bluetooth + OLED display unit, and extend with physical tactile knobs.',
          bullets: [
            'SN-1 Basic Core: direct MIDI keyboard input, sub-ms synthesis engine & stereo line out',
            'Swappable magnetic wireless dock: compact BLE mobile module or OLED display BLE module',
            'Snap-on physical knob expansion module synced live with both OLED readout & mobile app',
            'Magnetic pogo-pin power/data rail mechanics & early prototype evaluation waitlist',
          ],
        },
      },
    },
  },
};
