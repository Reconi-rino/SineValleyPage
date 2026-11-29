import './oem.css';
import type {Lang} from '../i18n/translations';
import type {mountAssembly,ScreenAnchor} from './assembly';

const copy={
  zh:{title:'GemFX 嵌入式音频核心',intro:'核心板的尺寸与布局可按可用空间定制，从电吉他护板下的薄腔，到效果器与音箱的内部托架。',
    names:['电吉他','单块效果器','综合效果器','桌面吉他音箱','四种终端'],seats:['护板下方的电子腔','旋钮与踩钉之间','显示区右侧','箱体上层托架','点击设备，查看对应方案'],
    overview:'查看全家福',back:'返回全家福',replay:'重播演示',
    details:[
      ['电吉他数字解决方案','可编程旋钮','琴身旋钮可映射为增益、音色或效果混合量，也可按预设切换控制功能。','音频直接输出','拾音器信号在琴内完成数字处理，处理后的音频可直接从琴身输出接口送至调音台或音频接口。','护板下的 GemFX 核心','核心板嵌在护板下，接收拾音器信号，在琴内完成音色与效果处理。'],
      ['单块效果器方案','单踩钉控制','可用踩钉切换效果与旁通，把常用参数分配给面板旋钮。','踏板链路','处理后的信号从侧面接口送往下一块踏板或吉他音箱。','GemFX 效果核心','核心板位于踩钉与旋钮之间，运行这款踏板的效果算法。'],
      ['综合效果器方案','分组控制','屏幕显示效果链；两排踩钉可分配给预设切换和单个效果开关。','表情踏板','右侧踏板可映射到音量、哇音或延时混合量，演奏时用脚连续调节。','GemFX 效果链核心','显示区旁的核心板运行整条效果链，随演奏者切换预设。'],
      ['桌面吉他音箱方案','音色控制','前面板集中布置吉他输入、增益、音色和主音量，便于插琴后直接调音。','箱体与发声','功放驱动前障板内的扬声器，内嵌网罩保护振膜。','GemFX 前级核心','箱体上层的核心板负责前级音色处理，再将信号送入功放。']
    ],choose:'单独查看设备',note:'OEM 结构概念演示',contact:'讨论你的产品方案',error:'模型暂时无法显示。'},
  en:{title:'GemFX embedded audio core',intro:'Board dimensions and layout can be tailored to the space inside your product, from a shallow cavity beneath a guitar pickguard to a pedal or speaker enclosure.',
    names:['Electric guitar','Stompbox','Multi-effects unit','Desktop guitar amp','Four enclosures'],seats:['Electronics cavity beneath the pickguard','Between the knobs and footswitch','Beside the display','Upper enclosure shelf','Select a device to explore its integration'],
    overview:'Show all devices',back:'Back to all devices',replay:'Replay demo',
    details:[
      ['Digital guitar integration','Programmable knobs','Assign the onboard knobs to gain, tone or effect mix. A preset can change what each knob controls.','Direct audio output','Process the pickup signal inside the guitar and send the resulting audio straight from the instrument output to a mixer or audio interface.','GemFX beneath the pickguard','The onboard core receives the pickup signal and applies voicing and effects inside the guitar.'],
      ['Stompbox integration','Footswitch control','Assign the switch to effect bypass and map the most-used parameters to the panel knobs.','Pedal signal path','The side output feeds the processed signal to the next pedal or guitar amp.','GemFX effects core','Mounted between the knobs and footswitch, the core runs the pedal’s effect algorithm.'],
      ['Multi-effects integration','Grouped controls','The screen shows the effects chain. The two switch rows can recall presets and toggle individual effects.','Expression pedal','Assign the treadle to volume, wah or delay mix for continuous control while playing.','GemFX signal processor','Beside the display, the core runs the effects chain and recalls the selected preset.'],
      ['Desktop guitar amp integration','Amp controls','The front panel brings together the instrument input, gain, tone and master volume.','Cabinet and speaker','The power stage drives the speaker mounted in the front baffle. A recessed grille protects its cone.','GemFX preamp core','Mounted on the upper shelf, the core voices the guitar signal before it reaches the power amp.']
    ],choose:'View a device',note:'OEM integration concept',contact:'Discuss your product',error:'The model could not be displayed.'}
};
export function initOem(root:HTMLElement){
  const view=root.querySelector<HTMLElement>('#gfx-view')!;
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
      const endY=(upper?label.bottom:label.top)-stage.top;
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
    if(!model)return;
    points=[];focused=index;updateDetails();caption();model.focus(index);updatePicker();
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
    root.querySelector('.gfx-name')!.textContent=name;
    root.querySelector('.gfx-caption')!.textContent=failed?t.error:focused!==null && points.length?t.details[focused][0]:seat;
    view.setAttribute('aria-label',name+' · GemFX · '+seat);
  }
  async function load(){
    pending=true;
    try{
      const {mountAssembly}=await import('./assembly');
      model=mountAssembly(view,index=>{selected=index;caption();updatePicker()},select,projected=>{
        points=projected;updateDetails();caption();
      });
      model.visible(visible);
    }catch(error){failed=true;caption();console.error('GemFX assembly',error);}
    finally{pending=false;updatePicker();}
  }
  return (active:boolean,language:Lang)=>{
    visible=active;root.hidden=!active;lang=language;model?.visible(active);
    if(!active)return;
    const t=copy[lang];
    root.querySelector('h1')!.textContent=t.title;
    for(const key of ['intro','note'] as const)root.querySelector('[data-copy="'+key+'"]')!.textContent=t[key];
    root.querySelector('#gemfx-contact')!.textContent=t.contact;
    caption();updatePicker();updateDetails();
    if(!model&&!pending&&!failed)void load();
  };
}

