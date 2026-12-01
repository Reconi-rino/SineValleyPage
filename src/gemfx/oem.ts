import './oem.css';
import type {Lang} from '../i18n/translations';
import type {mountAssembly,ScreenAnchor} from './assembly';
import {initGemfxStory} from './story';

const copy={
  zh:{
    kicker:'GemFX · 嵌入式音频核心',
    title:'同一颗音频核心，\n装进你的产品。',
    intro:'不必为每条产品线重造声音引擎。一颗可按腔体裁剪的亚毫秒核心板，横跨电吉他薄腔、单块、综合效果器与桌面音箱。',
    specs:['核心板按腔体裁剪','< 0.5 ms 纯算法','1.18 ms 端到端'],
    names:['电吉他','单块效果器','综合效果器','桌面吉他音箱','四种终端形态'],
    seats:['无需改琴型 · 藏进护板薄腔','1.18 ms 跟手脚感 · 数字内核模拟质感','一颗核心驱动整条效果链','小腔体大动态 · 蓝牙与 App 直连','点击任意终端，放大查看内部集成标注'],
    overview:'查看全家福',back:'返回全家福',replay:'播放装配演示',
    details:[
      ['电吉他数字集成','随预设重映射的旋钮','不破坏经典琴面，原位旋钮即可在增益、干湿比与空间效果间随预设无缝切换。','插线即干湿直出','箱体与效果在琴内直接算完，一线直连调音台或声卡，出门演出告别厚重效果器板。','GemFX 音频核心','无需挖深琴身，直接藏进护板下方薄腔；高阻直拾不吃原琴木味，低热安静运行。'],
      ['单块效果器集成','纯模拟般干脆的脚感','1.18 ms 端到端响应，踩下切音干脆无爆音，保留乐手挑剔的拨片瞬态与踏板直觉。','无缝融入踏板链路','高动态余量与低底噪输出，放进传统模拟效果器板中间串联也不塌不糊。','GemFX 音频核心','稳居踩钉与旋钮之间，以 < 0.5 ms 纯算法内核把一台数字工作站装进单块铁盒。'],
      ['综合效果器集成','整条效果链一芯扛起','多效果并行运算与无缝换音色零断音，屏幕、双排踩钉与面板旋钮毫秒级同步。','连续表情控制','脚踏板行程高精采样直达算法底层，音量、哇音与延迟反馈实时顺滑跟脚。','GemFX 音频核心','单核统筹多效果链、预设存储与蓝牙/USB 通信，砍掉复杂的多芯片堆叠成本。'],
      ['桌面吉他音箱集成','插琴即调的实体直觉','前面板旋钮直驱核心算法，不用掏手机也能盲调出通透的清音与饱满过载。','小箱体做出大动态','前级音色建模与箱体声学曲线联合调校，小体积也能给出不发扁的饱满低频与立体声场。','GemFX 音频核心','嵌于箱体上层托架，同时接管前级建模、蓝牙伴奏混音与品牌专属四端 App。']
    ],choose:'单独查看设备',note:'点击上方任意终端可放大查看内部标注 · 向下滑动继续拆解核心工程',contact:'讨论你的产品方案',error:'模型暂时无法显示。'},
  en:{
    kicker:'GemFX · Embedded Audio Core',
    title:'One audio core,\nbuilt into your product.',
    intro:'Stop rebuilding your audio engine for every SKU. One sub-millisecond core tailored to your CAD—from shallow guitar cavities to stompboxes, multi-FX, and desktop amps.',
    specs:['CAD-tailored footprint','< 0.5 ms DSP','1.18 ms Round-Trip'],
    names:['Electric guitar','Stompbox','Multi-effects','Desktop amp','Four form factors'],
    seats:['Zero body redesign · fits under pickguard','1.18 ms feel · analog immediacy','One core driving the full chain','Big headroom in a compact shell','Click any enclosure to inspect internal callouts'],
    overview:'All devices',back:'Back to lineup',replay:'Play assembly demo',
    details:[
      ['Digital guitar integration','Preset-mapped onboard dials','Keep the classic silhouette intact—stock knobs remap per preset across gain, tone, or wet mix.','Stage-ready direct out','Cab voicing and ambience finish inside the guitar—plug straight into FOH or an interface, no pedalboard required.','GemFX audio core','Tucks cleanly into the shallow pickguard cavity with Hi-Z pickup fidelity and cool, silent operation.'],
      ['Stompbox integration','Analog-immediate footswitch','1.18 ms end-to-end latency with pop-free switching—plays with the pick snap guitarists demand.','Pedalboard-friendly headroom','Low noise floor and wide input headroom sit effortlessly alongside classic analog pedals.','GemFX audio core','Seated between switch and knobs, packing a < 0.5 ms DSP workstation into a single die-cast box.'],
      ['Multi-effects integration','Gapless multi-effect switching','Full stereo chains run on a single core with instant, click-free preset changes across dual switch rows.','Expressive treadle response','High-resolution pedal sampling feeds wah, volume, or delay mix directly without zipper noise.','GemFX audio core','Unifies chain DSP, preset storage, and BLE/USB app sync—eliminating multi-chip BOM bloat.'],
      ['Desktop amp integration','Hands-on front-panel voicing','Physical controls map straight to the core engine so players dial studio tones before ever opening an app.','Big feel, compact cabinet','Preamp modeling and acoustic tuning work together to deliver punchy dynamics at bedroom volumes.','GemFX audio core','Mounted on the upper shelf, running amp modeling, Bluetooth backing audio, and companion app sync together.']
    ],choose:'View a device',note:'Click any enclosure above to inspect callouts · Scroll down to dissect the core',contact:'Discuss your product',error:'The model could not be displayed.'}
};
export function initOem(root:HTMLElement){
  const view=root.querySelector<HTMLElement>('#gfx-view')!;
  let storyHost=root.querySelector<HTMLElement>('#gemfx-story');
  if(!storyHost){
    storyHost=document.createElement('div');
    storyHost.id='gemfx-story';
    storyHost.className='gxs';
    storyHost.setAttribute('aria-label','GemFX hardware narrative');
    root.append(storyHost);
  }
  const story=initGemfxStory(
    storyHost,
    ()=>root.querySelector<HTMLButtonElement>('#gemfx-contact')?.click(),
    ()=>document.getElementById('tab-app')?.click()
  );
  let lang:Lang='zh',selected=0,pending=false,visible=false,failed=false;
  let model:ReturnType<typeof mountAssembly>|undefined;
  const picker=root.querySelector<HTMLElement>('.gfx-picker')!;
  let focused:number|null=null;
  const details=root.querySelector<HTMLElement>('.gfx-details')!;
  const fields=details.querySelectorAll<HTMLElement>('h2,dt,dd');
  const layout=root.querySelector<HTMLElement>('.gfx-content')!;
  const leaders=root.querySelector<SVGSVGElement>('.gfx-leaders')!;
  const notes=Array.from(details.querySelectorAll<HTMLElement>('dl > div'));
  const strokes=Array.from(leaders.querySelectorAll('g'));
  let points:ScreenAnchor[]=[];
  function positionLines(){
    if(!visible || details.hidden || points.length!==notes.length)return;
    const sideNotes=getComputedStyle(details).position==='absolute';
    const byX=points.map((_,i)=>i).sort((a,b)=>points[a].x-points[b].x);
    const [west,middle,east]=byX;
    // Put the middle anchor on the nearer rail; stack that pair in model-space order.
    const pairLeft=points[middle].x-points[west].x < points[east].x-points[middle].x;
    const pair=pairLeft?[west,middle]:[middle,east];
    pair.sort((a,b)=>points[a].y-points[b].y);
    const mobileLeft=points[0].x<=points[1].x?0:1;
    notes.forEach((note,i)=>{
      note.dataset.rail=i===west || (i===middle && pairLeft)?'left':'right';
      note.dataset.stack=pair.includes(i)?String(pair.indexOf(i)+1):'solo';
      note.dataset.mobile=i===2?'top':i===mobileLeft?'left':'right';
    });
    const stage=layout.getBoundingClientRect(),frame=view.getBoundingClientRect();
    if(!frame.width || !frame.height)return;
    notes.forEach((note,i)=>{
      const label=note.getBoundingClientRect();
      const x=frame.left-stage.left+points[i].x*frame.width, y=frame.top-stage.top+points[i].y*frame.height;
      const upper=!sideNotes && i===2;
      const left=note.dataset.rail==='left';
      const endX=(sideNotes?(left?label.right:label.left):upper?label.left+label.width*.6:(label.left+label.right)/2)-stage.left;
      const endY=label.top-stage.top;
      const elbow=sideNotes?endX+(left?12:-12):endX;
      const lift=sideNotes?endY:upper?endY+10:endY-10;
      const group=strokes[i];
      group.querySelector('path')!.setAttribute('d',`M ${x} ${y} L ${elbow} ${lift} L ${endX} ${endY}`);
      const dot=group.querySelector('circle')!;
      dot.setAttribute('cx',String(x));dot.setAttribute('cy',String(y));
    });
  }
  function updateDetails(){
    const ready=focused!==null && points.length===notes.length;
    details.hidden=!ready;
    leaders.toggleAttribute('hidden',!ready);
    if(!ready || focused===null)return;
    const lines=copy[lang].details[focused];
    fields.forEach((el,i)=>{if(el.textContent!==lines[i])el.textContent=lines[i]});
    positionLines();
  }
  const layoutObserver=new ResizeObserver(positionLines);
  layoutObserver.observe(layout);
  notes.forEach(note=>layoutObserver.observe(note));
  function select(index:number|null){
    if(!model || (index!==null && focused===index))return;
    points=[];focused=index;
    root.classList.toggle('is-inspecting', index!==null);
    updateDetails();caption();model.focus(index);updatePicker();
  }
  const buttons=copy.zh.names.slice(0,-1).map((_,i)=>{
    const button=document.createElement('button');button.type='button';
    button.addEventListener('click',()=>select(i));picker.append(button);return button;
  });
  const auto=document.createElement('button');
  auto.type='button';auto.className='gfx-auto';
  auto.addEventListener('click',()=>{
    if(focused===null && selected===buttons.length)model?.replay();else select(null);
  });picker.append(auto);
  function updatePicker(){
    const t=copy[lang];picker.setAttribute('aria-label',t.choose);
    buttons.forEach((b,i)=>{b.textContent=t.names[i];b.disabled=!model;b.setAttribute('aria-pressed',String(focused===i));});
    auto.disabled=!model;auto.textContent=focused!==null?t.back:selected===buttons.length?t.replay:t.overview;
  }
  function caption(){
    const t=copy[lang],name=t.names[selected],seat=t.seats[selected];
    root.querySelector<HTMLElement>('[data-copy="note"]')!.hidden = selected === buttons.length || focused !== null;
    root.querySelector('.gfx-name')!.textContent=name;
    root.querySelector('.gfx-caption')!.textContent=failed?t.error:focused!==null && points.length?t.details[focused][0]:seat;
    view.setAttribute('aria-label',name+' · GemFX · '+seat);
  }
  let running=true;
  async function load(){
    pending=true;
    try{
      const {mountAssembly}=await import('./assembly');
      if(!visible || !running)return;
      model=mountAssembly(view,index=>{selected=index;caption();updatePicker()},select,projected=>{
        points=projected;updateDetails();caption();
      });
      model.visible(visible);
    }catch(error){failed=true;caption();console.error('GemFX assembly',error);}
    finally{pending=false;updatePicker();}
  }
  function show(active:boolean,language:Lang){
    visible=active;root.hidden=!active;lang=language;model?.visible(active && running);
    story?.show(active,language);
    if(!active)return;
    const t=copy[lang];
    const kicker=root.querySelector('.gfx-kicker');
    if(kicker) kicker.textContent=t.kicker;
    const h1=root.querySelector('h1')!;
    h1.innerHTML=t.title.replace('\n','<br>');
    for(const key of ['intro','note'] as const)root.querySelector('[data-copy="'+key+'"]')!.textContent=t[key];
    const specList=root.querySelector('.gfx-specs');
    if(specList) specList.innerHTML=t.specs.map(s=>`<span>${s}</span>`).join('');
    root.querySelector('#gemfx-contact')!.textContent=t.contact;
    caption();updatePicker();updateDetails();
    if(running&&!model&&!pending&&!failed)void load();
  }
  return {show, setRunning(value:boolean){
    running=value;
    model?.visible(visible && running);
    story?.setRunning(value);
    if(visible && running && !model && !pending && !failed)void load();
  }};
}
