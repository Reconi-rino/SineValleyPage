import type {Lang} from '../i18n/translations';
import './catalog.css';

const detailPhoto = new URL('./images/core-detail.webp', import.meta.url).href;
const copy = {
  zh: {
    titles:['GemFX 核心模组','硬件集成架构','四种终端的硬件裁剪','从 EVK 到量产'],
    alt:'GemFX 黑色核心板特写，金属屏蔽罩与板边沉金触点清晰可见。',
    specs:[
      ['音频格式','<samp>48 kHz / 24-bit</samp>'],
      ['纯算法延迟','<samp>&lt; 0.5 ms</samp>'],
      ['端到端延迟','<samp>1.18 ms</samp>，含模数与数模转换'],
      ['模拟前端','吉他高阻输入 · 立体声输出'],
      ['板载接口','旋钮 ADC · 踩钉 / 按键 GPIO · 屏幕 · BLE / USB-C'],
      ['板形','标准核心板，或按腔体轮廓定制异形 PCB']
    ],
    input:'乐器 / 拾音器', front:'低噪模拟前端', output:'立体声输出 / 功放级',core:'音频核心',
    panel:'旋钮 · 踩钉 · 表情踏板 · 屏幕',app:'品牌专属 App',
    boundary:'客户底板', remit:'按外壳布局安排音频插座、供电和面板排线；驱动扬声器的产品另接功放级。核心板负责数字音频处理和参数映射。',
    variant:'以下为参考配置。板型、供电与软件功能可按项目调整。选择设备名可查看装配模型。',
    heads:['终端','腔体与板型','模拟 I/O','面板交互','供电方式','配套软件'],
    rows:[
      ['护板下薄腔，避让拾音器','拾音器输入，琴身直接输出','可编程旋钮','琴内电池','旋钮映射、音色预设'],
      ['紧凑底板，避让踩钉行程','高阻输入，输出至效果链','单踩钉、参数旋钮','踏板直流电源','效果编辑、旁通设置'],
      ['主板与面板分板，预留踏板行程','乐器输入，立体声输出','屏幕、多踩钉、表情踏板','外置直流适配器','效果链排序、预设管理'],
      ['箱体上层托架，与扬声器分舱','吉他输入，前级输出至功放','增益、音色、主音量','箱内电源分轨供电','音箱建模、音色库']
    ],
    steps:[
      ['EVK 套件快速评估','接入自己的乐器与监听，试听目标音色并核对输入输出。'],
      ['原理图与结构协同','一起确认腔体、固定孔、接插件位置与底板接线。'],
      ['工程样机与音色调校','在整机上调校输入增益、面板手感与预设切换。'],
      ['量产导入与自动化产测治具','确认烧录流程、治具测试点与整机验收项目。']
    ],
    ask:'带上腔体图或接口清单，一起评估集成方案。',cta:'联系硬件方案团队'
  },
  en: {
    titles:['GemFX core module','Hardware integration','Four enclosure configurations','From EVK to production'],
    alt:'Close-up of the black GemFX board, its brushed metal shield and gold edge contacts.',
    specs:[
      ['Audio format','<samp>48 kHz / 24-bit</samp>'],
      ['Algorithm latency','<samp>&lt; 0.5 ms</samp>'],
      ['End-to-end latency','<samp>1.18 ms</samp> including A/D and D/A conversion'],
      ['Analog front end','High-impedance guitar input · stereo output'],
      ['Peripheral interfaces','Knob ADC · footswitch / key GPIO · display · BLE / USB-C'],
      ['Board outline','Standard module or a custom PCB shaped to the enclosure']
    ],
    input:'Instrument / pickup', front:'Low-noise front end', output:'Stereo out / power amp',core:'Audio core',
    panel:'Knobs · footswitches · expression pedal · display', app:'Branded app',
    boundary:'Customer carrier board',remit:'Place audio jacks, power and panel connections to suit the enclosure. Add a power stage for a speaker. The core handles digital audio processing and parameter mapping.',
    variant:'Reference configurations. Board outline, power and software can be tailored to the project. Select a device to inspect its assembly.',
    heads:['Device','Cavity & board','Analog I/O','Panel controls','Power','Software'],
    rows:[
      ['Shallow board under the pickguard','Pickup in, direct guitar out','Assignable knobs','Onboard battery','Control mapping, tone presets'],
      ['Compact board clear of switch travel','High-Z in, pedal-chain out','One footswitch and knobs','Pedal DC supply','Effect editor, bypass settings'],
      ['Separate panel board, treadle clearance','Instrument in, stereo out','Display, switches and treadle','External DC adapter','Chain order, preset library'],
      ['Upper shelf clear of the driver','Guitar in, preamp out to power amp','Gain, tone and master volume','Separate internal power rails','Amp models, tone library']
    ],
    steps:[
      ['Evaluate the EVK','Connect your instrument and monitors. Audition the target tones and check the I/O.'],
      ['Co-design the carrier','Align the schematic with cavity limits, mounting holes and connector positions.'],
      ['Tune the prototype','Set input gain, control response and preset changes on the assembled product.'],
      ['Transfer to production','Agree on firmware flashing, automated fixture test points and final acceptance checks.']
    ],
    ask:'Bring an enclosure drawing or an I/O list to discuss your integration.',cta:'Discuss hardware integration'
  }
};

function diagram(lang:Lang, compact:boolean) {
  const t=copy[lang];
  const label=(x:number,y:number,value:string,cls='') =>
    `<text x="${x}" y="${y}" class="${cls}" text-anchor="middle">${value}</text>`;
  const id=compact?'compact':'wide';
  const signal=(path:string)=>`<path class="cat-audio" d="${path}" marker-end="url(#arrow-${id})"/>`;
  const chip=(x:number,y:number)=>`<g transform="translate(${x} ${y})"><rect class="cat-chip" x="-60" y="-28" width="120" height="56" rx="3"/>${label(0,-2,'GemFX','cat-chip-name')}${label(0,16,t.core,'cat-chip-sub')}</g>`;
  const links=compact
    ? `${signal('M94 36v28')}${signal('M94 92v43')}${signal('M94 193v43')}
       <path class="cat-bus" d="M154 153h77V81m-77 94h77v32"/>
       ${label(94,25,t.input)}${label(94,85,t.front)}${chip(94,164)}${label(94,259,t.output)}
       ${label(231,48,lang==='zh'?'旋钮 / 踩钉':'Knobs / switches')}${label(231,69,lang==='zh'?'表情踏板 / 屏幕':'Treadle / display')}
       ${label(231,225,'BLE / USB-C')}${label(231,248,t.app)}`
    : `${signal('M38 126H242')}${signal('M250 126H474')}${signal('M596 126H850')}
       <path class="cat-bus" d="M536 98V55m0 99v51h132"/>
       ${label(97,109,t.input)}${label(322,109,t.front)}${chip(536,126)}${label(782,109,t.output)}
       ${label(536,41,t.panel)}${label(598,196,'BLE / USB-C')}${label(733,210,t.app)}`;
  return `<svg class="cat-scheme cat-${id}" viewBox="0 0 ${compact?'320 286':'900 246'}" role="img" aria-label="${[t.input,t.front,'GemFX',t.output].join(' → ')}. ${t.panel}. BLE / USB-C → ${t.app}">
    <defs><marker id="arrow-${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0l8 4-8 4z" fill="var(--signal)"/></marker></defs>${links}</svg>`;
}

export function catalog(lang:Lang, devices:string[]) {
  const t=copy[lang];
  const heading=(n:number)=>`<h2 id="catalog-${n}"><span>0${n}</span>${t.titles[n-1]}</h2>`;
  return `<section aria-labelledby="catalog-1">${heading(1)}
    <div class="cat-specs"><img loading="lazy" decoding="async" src="${detailPhoto}" width="470" height="345" alt="${t.alt}">
    <dl>${t.specs.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></section>
    <section aria-labelledby="catalog-2">${heading(2)}
      ${diagram(lang,false)}${diagram(lang,true)}
      <p class="cat-boundary"><strong>${t.boundary}</strong>${t.remit}</p></section>
    <section aria-labelledby="catalog-3">${heading(3)}<p class="cat-note">${t.variant}</p>
      <div class="cat-scroll" tabindex="0" role="region" aria-labelledby="catalog-3"><table aria-labelledby="catalog-3"><thead><tr>${t.heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
      <tbody>${t.rows.map((row,i)=>`<tr><th scope="row"><button type="button" data-inspect="${i}">${devices[i]} <span aria-hidden="true">↗</span></button></th>${row.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
    <section aria-labelledby="catalog-4">${heading(4)}<ol class="cat-steps">${t.steps.map(([title,body],i)=>`<li><span aria-hidden="true">0${i+1}</span><h3>${title}</h3><p>${body}</p></li>`).join('')}</ol>
       <div class="cat-contact"><p>${t.ask}</p><a class="btn-primary" href="#contact">${t.cta} ↗</a></div></section>`;
}
