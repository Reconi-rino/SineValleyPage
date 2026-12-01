import * as T from 'three';
import { SVGRenderer } from 'three/examples/jsm/renderers/SVGRenderer.js';
import { makeCore } from './core';
import { buildTerminal, terminals, boardScale } from './terminals';
import { createStudioSoftboxEnv } from '../scene/studioEnv';

const direction = new T.Vector3(1, Math.sqrt(2/3), 1).normalize();
const right = new T.Vector3(1,0,-1).normalize();
const up = new T.Vector3().crossVectors(direction,right);
const smooth = (t:number) => {const n=T.MathUtils.clamp(t,0,1);return n*n*(3-2*n)};

// Frame projected geometry rather than world bounding boxes: the upright guitar's
// neck and the pedalboard have very different silhouettes.
function measureFrame(object:T.Object3D, extra?:T.Vector3) {
  let left=Infinity,rightEdge=-Infinity,bottom=Infinity,top=-Infinity;
  function include(p:T.Vector3){
    const x=p.dot(right),y=p.dot(up);
    left=Math.min(left,x);rightEdge=Math.max(rightEdge,x);
    bottom=Math.min(bottom,y);top=Math.max(top,y);
  }
  object.updateWorldMatrix(true,true);
  const point=new T.Vector3();
  object.traverse(part=>{
    if(!(part instanceof T.Mesh))return;
    const pos=part.geometry.getAttribute('position');
    for(let i=0;i<pos.count;i++)include(point.fromBufferAttribute(pos,i).applyMatrix4(part.matrixWorld));
  });
  if(extra)include(extra);
  return {center:right.clone().multiplyScalar((left+rightEdge)/2).addScaledVector(up,(bottom+top)/2),
    width:rightEdge-left,height:top-bottom};
}

function fitHalf(frame:{width:number;height:number},aspect:number){
  return Math.max(frame.height*.57,frame.width*.56/aspect);
}


export type ScreenAnchor={x:number,y:number};
export function mountAssembly(host:HTMLElement, onTerminal:(index:number)=>void, onPick:(index:number)=>void,
  onOverview:(points:ScreenAnchor[])=>void) {
  const scene=new T.Scene();
  const backdrop = new T.Color(getComputedStyle(host).getPropertyValue('--studio-ground').trim() || '#f3f3ef');
  scene.background = backdrop;
  let renderer:T.WebGLRenderer|SVGRenderer;
  const surface=document.createElement('canvas');
  const gl=surface.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});
  if(gl) {
    const gpu=new T.WebGLRenderer({canvas:surface,context:gl,antialias:true});
    gpu.setPixelRatio(Math.min(devicePixelRatio,1.75));
    gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.VSMShadowMap;
    scene.environment=createStudioSoftboxEnv(gpu);
    renderer=gpu;
  } else {
    const vector=new SVGRenderer();vector.setPrecision(2);
    renderer=vector;
  }
  host.append(renderer.domElement);
  scene.add(new T.HemisphereLight(0xfffefa,0xcecec9,1.65));
  const light=new T.DirectionalLight(0xffffff,1.65);light.position.set(-60,180,65);
  light.castShadow=true;light.shadow.mapSize.set(1024,1024);
  Object.assign(light.shadow.camera,{left:-225,right:225,top:175,bottom:-175,far:650});
  light.shadow.camera.updateProjectionMatrix();light.shadow.bias=-.0006;light.shadow.normalBias=.14;light.shadow.radius=3;light.shadow.blurSamples=8;scene.add(light);
  const ground=new T.Mesh(new T.PlaneGeometry(1800,1800),new T.ShadowMaterial({opacity:.14}));
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;
  if(gl)scene.add(ground);
  const {core,lid}=makeCore();core.scale.setScalar(boardScale);scene.add(core);
  core.traverse(obj=>{if(obj instanceof T.Mesh){obj.castShadow=true;obj.receiveShadow=true}});
  const camera=new T.OrthographicCamera(-100,100,80,-80,.1,1700);
  const builds=terminals.map(name=>{
    const rig=buildTerminal(name);
    const bounds=new T.Box3().setFromObject(rig.group);
    const frame=measureFrame(rig.group,new T.Vector3(0,48,0));
    rig.group.visible=false;scene.add(rig.group);
    const corners:T.Vector3[]=[];
    for(const x of [bounds.min.x,bounds.max.x])
      for(const y of [bounds.min.y,bounds.max.y])
        for(const z of [bounds.min.z,bounds.max.z])corners.push(new T.Vector3(x,y,z));
    return {...rig,...frame,corners,length:bounds.getSize(new T.Vector3()).length()};
  });
  // Anchor the group shot to the speaker so its position and size match the
  // final solo frame. The three remaining devices enter around it.
  const last=builds.length-1;
  const speaker=builds[last];
  const ensemble=new T.Group();
  const depth=new T.Vector3(1,0,1).normalize();
  const speakerCenter=new T.Box3().setFromObject(speaker.group,true).getCenter(new T.Vector3());
  const layout=[
    {scale:.30, across:-345,depth:40,entry:-1},
    {scale:.92, across:-235,depth:166,entry:-1},
    {scale:.93, across:-53,depth:182,entry:1},
    {scale:1, across:0,depth:0,entry:0},
  ];
  const lineup=builds.map((rig,i)=>{
    const item=rig.group.clone(true);
    item.visible=true;
    const board = core.clone(true);
    const shield = board.children[core.children.indexOf(lid)];
    const guard = rig.pickguard ? item.children[rig.group.children.indexOf(rig.pickguard)] : null;
    const pins = rig.anchors.map(part => part.getWorldPosition(new T.Vector3()));
    pins.push(new T.Vector3());
    item.add(board);
    const placement=layout[i];
    item.scale.setScalar(placement.scale);
    if(terminals[i]==='guitar'){
      const neckDown=new T.Vector3(0,-1,0), front=new T.Vector3(.48,0,.877).normalize();
      const axes=new T.Matrix4().makeBasis(neckDown,front,neckDown.clone().cross(front));
      item.quaternion.setFromRotationMatrix(axes);
      item.rotateOnWorldAxis(front,-.095);
    }
    const bounds=new T.Box3().setFromObject(item,true);
    const center=bounds.getCenter(new T.Vector3());
    item.position.copy(speakerCenter).sub(center)
      .addScaledVector(right,placement.across).addScaledVector(depth,placement.depth);
    item.position.y=speaker.floor-bounds.min.y;
    ensemble.add(item);
    // The overview copies have their own finishes so dissolving the surrounding
    // products never changes the selected product or its solo model.
    const materials=new Map<T.Material,T.Material>();
    function independent(source:T.Material){
      let material=materials.get(source);
      if(!material){material=source.clone();materials.set(source,material)}
      return material;
    }
    item.traverse(part=>{
      if(part instanceof T.Mesh)part.material=Array.isArray(part.material)
        ?part.material.map(independent):independent(part.material);
    });
    const finishes=Array.from(materials,([source,material])=>({source,material}));
    return {item,position:item.position.clone(),rotation:item.quaternion.clone(),
      scale:placement.scale,entry:placement.entry,finishes,board,shield,guard,pins,alpha:1};
  });
  const groupFrame=measureFrame(ensemble);
  ensemble.visible=false;scene.add(ensemble);
  function renderGroup(t:number){
    const reveal=reduced.matches?1:smooth(t/2150);
    const wide=fitHalf(groupFrame,aspect), near=fitHalf(speaker,aspect);
    const half=near*Math.pow(wide/near,reveal);
    const target=speaker.center.clone().lerp(groupFrame.center,reveal);
    lineup.forEach(({item,position,entry},i)=>{
      const arrival=reduced.matches?1:smooth((t-i*145)/1650);
      item.position.copy(position).addScaledVector(right,entry*(1-arrival)*(groupFrame.width+wide*aspect));
    });
    ground.position.y=speaker.floor-.6;
    paint(target,half);
  }

  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const shotLength=9200, swap=6700;
  const soloDuration=shotLength*builds.length;
  const revealDuration=2150;
  // Play the four assembly shots once, then keep the lineup available for inspection.
  let elapsed=0, since=0, frame=0, timer=0, enabled=false, inView=false, shown=-1;
  let aspect=1, overviewWidth=1;
  let focused:number|null=null;

  const identity = new T.Quaternion();
  const zero = new T.Vector3();
  const cameraTarget = new T.Vector3();
  const duration = 900;

  function snapshot(){
    return lineup.map(({item,board,shield,guard,alpha},i)=>({
      center: builds[i].center.clone().multiplyScalar(item.scale.x).applyQuaternion(item.quaternion).add(item.position),
      rotation:item.quaternion.clone(), scale:item.scale.x, alpha,
      board:board.position.clone(), shield:shield.position.y, guard:guard?.position.clone(),
    }));
  }
  type Move = {poses:ReturnType<typeof snapshot>; target:T.Vector3; half:number; floor:number};
  let move:Move|null = null;
  let inspecting = false;
  let openingReplay = false;

  function opacity(entry:typeof lineup[number], value:number){
    if(entry.alpha === value)return;
    entry.alpha = value;
    entry.item.visible = value > .001;
    for(const {material,source} of entry.finishes){
      const fading = value < .999;
      material.transparent = fading || source.transparent;
      material.depthWrite = !fading && source.depthWrite;
      material.opacity = source.opacity * value;
    }
  }
  function inspection(t:number){
    const cameraFrame = focused === null ? groupFrame : builds[focused];
    const width = focused === null || openingReplay ? aspect : aspect * overviewWidth;
    const target = cameraFrame.center.clone();
    let half = fitHalf(cameraFrame,width);
    let floor = (focused === null ? speaker.floor : builds[focused].floor) - .6;
    if(move){
      target.lerp(move.target,1-t);
      half = move.half * Math.pow(half/move.half,t);
      floor = T.MathUtils.lerp(move.floor,floor,t);
    }
    lineup.forEach((entry,i)=>{
      const active = focused === i, from = move?.poses[i];
      const rig = builds[i], item = entry.item;
      const orientation = active ? identity : entry.rotation;
      const scale = active ? 1 : entry.scale;
      item.quaternion.copy(orientation);
      item.scale.setScalar(scale);
      const center = rig.center.clone();
      if(!active)center.multiplyScalar(scale).applyQuaternion(orientation).add(entry.position);
      if(from){
        item.quaternion.slerpQuaternions(from.rotation,orientation,t);
        item.scale.setScalar(T.MathUtils.lerp(from.scale,scale,t));
        center.lerp(from.center,1-t);
      }
      item.position.copy(center).sub(rig.center.clone().multiplyScalar(item.scale.x).applyQuaternion(item.quaternion));
      const visible = focused === null || active ? 1 : 0;
      opacity(entry,from ? T.MathUtils.lerp(from.alpha,visible,t) : visible);
      entry.board.position.copy(from?.board ?? zero).multiplyScalar(1-t);
      entry.shield.position.y = (from?.shield ?? 0)*(1-t);
      entry.guard?.position.copy(from?.guard ?? zero).multiplyScalar(1-t);
      if(active && from && t>0 && t<1){
        // Protect the neck's silhouette while the upright guitar rotates towards the camera.
        let envelope=half;
        item.updateMatrixWorld(true);
        for(const corner of rig.corners){
          const delta=corner.clone().applyMatrix4(item.matrixWorld).sub(target);
          envelope=Math.max(envelope,Math.abs(delta.dot(up))*1.04,Math.abs(delta.dot(right))*1.04/aspect);
        }
        half=T.MathUtils.lerp(half,envelope,smooth(t/.2)*smooth((1-t)/.2));
      }
    });
    ground.position.y=floor;
    paint(target,half);
    if(t===1 && focused!==null && !openingReplay){
      const {item,pins}=lineup[focused];
      onOverview(pins.map(pin=>{
        const p=item.localToWorld(pin.clone()).project(camera);
        return {x:(1+p.x)/2,y:(1-p.y)/2};
      }));
    }
  }
  function draw(now:number){
    frame=0;
    if(!enabled||!inView||document.hidden||!host.clientWidth||!host.clientHeight)return;
    if(since)elapsed+=now-since;
    since=now;
    if(inspecting){
      const t=move && !reduced.matches ? smooth(elapsed/duration) : 1;
      inspection(t);
      if(t<1)schedule();
      else {
        move=null;
        if(openingReplay)startReplay();
      }
      return;
    }
    const playhead=Math.min(elapsed,soloDuration+revealDuration);
    const groupShot=focused===null && playhead>=soloDuration;
    const sequence=Math.floor(playhead/shotLength);
    const t=groupShot?playhead-soloDuration:playhead%shotLength;
    const incoming=focused===null&&!reduced.matches&&sequence<last&&t>=swap;
    const index=focused??(groupShot?builds.length:sequence+Number(incoming));
    if(index!==shown){
      if(builds[shown])builds[shown].group.visible=false;
      ensemble.visible=groupShot;core.visible=!groupShot;
      if(!groupShot)builds[index].group.visible=true;
      shown=index;onTerminal(index);
      host.dataset.terminal=groupShot?'ensemble':terminals[index];
    }
    if(groupShot){
      renderGroup(t);
      if(!reduced.matches && t<revealDuration)schedule();
      return;
    }
    const rig=builds[index];
    // Establish the whole instrument, track into its mounting bay, uncover
    // the board, exchange enclosures, then pull back to reveal the next one.
    function pose(start:number,end:number,backStart:number,backEnd:number){
      if(reduced.matches)return 0;
      return smooth((t-start)/(end-start))*(1-smooth((t-backStart)/(backEnd-backStart)));
    }
    const zoom=pose(2350,4450,7900,shotLength);
    const uncovered=pose(3530,4510,7680,8270);
    const lifted=pose(4490,5130,7140,7670);
    const slide=reduced.matches||sequence===last?0:incoming
      ? 1-smooth((t-swap)/540) : -smooth((t-6120)/(swap-6120));
    if(rig.pickguard){
      rig.pickguard.position.set(0,uncovered*39,uncovered*178);
    }
    core.position.y=lifted*30;lid.position.y=lifted*9;
    ground.position.y=rig.floor-.6;
    const wide=fitHalf(rig,aspect);
    const closeHalf=Math.max(35,43/aspect);
    const half=wide*Math.pow(closeHalf/wide,zoom);
    // Centre the dock before tightening the crop on long instruments.
    const framing=rig.center.clone().multiplyScalar((1-zoom)**2)
      .addScaledVector(up,zoom*(9+lifted*18));
    rig.group.position.copy(right).multiplyScalar(slide*(rig.length+half*aspect));
    paint(framing,half);
    const holdUntil=reduced.matches?shotLength:t<2350?2350:t>=5130&&t<6120?6120:0;
    if(holdUntil)timer=window.setTimeout(schedule,Math.max(1,holdUntil-t));else schedule();
  }
  function paint(framing:T.Vector3,half:number){
    cameraTarget.copy(framing);
    camera.position.copy(framing).addScaledVector(direction,600);camera.lookAt(framing);
    camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  function schedule(){
    if(!frame&&enabled&&inView&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  let renderWidth=0, renderHeight=0;
  function resizeStage(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w || !h || (w===renderWidth && h===renderHeight))return;
    renderWidth=w;renderHeight=h;aspect=w/h;
    const railWidth=parseFloat(getComputedStyle(host).getPropertyValue('--gfx-model-width')) || 1;
    overviewWidth=T.MathUtils.lerp(1,railWidth,smooth((w-780)/140));
    renderer.setSize(w,h);
    clearTimeout(timer);schedule();
  }
  function refresh(){
    clearTimeout(timer);cancelAnimationFrame(frame);frame=0;since=0;
    backdrop.set(getComputedStyle(host).getPropertyValue('--studio-ground').trim());
    resizeStage();schedule();
  }
  new MutationObserver(refresh).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
  // A growing stage updates projection without restarting the camera's animation clock.
  new ResizeObserver(resizeStage).observe(host);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;refresh();}).observe(host);
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',refresh);
  const ray=new T.Raycaster();
  const targetRoots=lineup.map(({item})=>item);
  function hitDevice(event:MouseEvent){
    if(shown<0)return -1;
    const rect=renderer.domElement.getBoundingClientRect();
    const pointer=new T.Vector2(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
    ray.setFromCamera(pointer,camera);
    if(!ensemble.visible)
      return ray.intersectObjects([builds[shown].group,core],true).length?shown:-1;
    const hit=ray.intersectObjects(targetRoots.filter((_,i)=>lineup[i].alpha>.2),true)[0];
    if(!hit)return -1;
    let part:T.Object3D=hit.object;
    while(part.parent && part.parent!==ensemble)part=part.parent;
    return targetRoots.findIndex(root=>root===part);
  }
  host.addEventListener('click',event=>{
    const index=hitDevice(event);
    if(index>=0)onPick(index);
  });
  host.addEventListener('pointermove',event=>{
    if(event.pointerType==='mouse')host.style.cursor=hitDevice(event)>=0?'pointer':'';
  });
  function focus(index:number|null){
    if(inspecting && focused===index && !openingReplay)return;
    openingReplay=false;
    if(!ensemble.visible && builds[shown]){
      // Match the live assembly shot, including lifted parts, before handing it to the camera move.
      const rig=builds[shown], entry=lineup[shown];
      lineup.forEach((part,i)=>opacity(part,i===shown?1:0));
      entry.item.position.copy(rig.group.position);
      entry.item.quaternion.identity();entry.item.scale.setScalar(1);
      entry.board.position.copy(core.position).sub(rig.group.position);
      entry.shield.position.y=lid.position.y;
      if(rig.pickguard)entry.guard?.position.copy(rig.pickguard.position);
      rig.group.visible=false;
    }
    move=shown<0 ? null : {poses:snapshot(),target:cameraTarget.clone(),half:camera.top,floor:ground.position.y};
    ensemble.visible=true;core.visible=false;inspecting=true;focused=index;elapsed=0;
    shown=index??builds.length;
    host.dataset.terminal=index===null?'ensemble':terminals[index];
    onTerminal(shown);host.style.cursor='';refresh();
  }

  function replay(){
    focus(0);
    openingReplay=true;
  }
  function startReplay(){
    openingReplay=false;
    // Reset the dormant family copies for the next lineup shot.
    for(const entry of lineup){
      opacity(entry,1);entry.item.position.copy(entry.position);entry.item.quaternion.copy(entry.rotation);
      entry.item.scale.setScalar(entry.scale);entry.board.position.set(0,0,0);
      entry.shield.position.y=0;entry.guard?.position.set(0,0,0);
    }
    inspecting=false;move=null;focused=null;shown=-1;elapsed=0;refresh();
  }
  return {focus,replay,visible(value:boolean){if(enabled!==value){enabled=value;refresh();}}};
}


