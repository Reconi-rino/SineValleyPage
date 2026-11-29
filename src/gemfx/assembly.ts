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
  scene.background=new T.Color('#f3f3ef');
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
    item.add(core.clone(true));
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
      scale:placement.scale,entry:placement.entry,finishes};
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
  let elapsed=0, since=0, frame=0, timer=0, enabled=false, inView=false, shown=-1;
  let aspect=1, overviewWidth=1;
  let focused:number|null=null;

  type Entrance={
    index:number; startCenter:T.Vector3;
    startRotation:T.Quaternion; startScale:number; target:T.Vector3; half:number;
  };
  let entrance:Entrance|null=null;
  const identity=new T.Quaternion();
  const entranceLength=1450;
  function restoreLineup(){
    if(!entrance)return;
    for(const {item,position,rotation,scale,finishes} of lineup){
      item.visible=true;item.position.copy(position);item.quaternion.copy(rotation);item.scale.setScalar(scale);
      for(const {material,source} of finishes){
        material.opacity=source.opacity;material.transparent=source.transparent;material.depthWrite=source.depthWrite;
      }
    }
    entrance=null;
  }
  function drawEntrance(move:Entrance){
    const t=smooth((elapsed/entranceLength-.09)/.91);
    const {item}=lineup[move.index],rig=builds[move.index];
    item.quaternion.slerpQuaternions(move.startRotation,identity,t);
    item.scale.setScalar(T.MathUtils.lerp(move.startScale,1,t));
    const center=move.startCenter.clone().lerp(rig.center,t);
    item.position.copy(center).sub(rig.center.clone().multiplyScalar(item.scale.x).applyQuaternion(item.quaternion));
    const fade=1-smooth(elapsed/(entranceLength*.32));
    lineup.forEach((entry,i)=>{
      if(i===move.index)return;
      entry.item.visible=fade>.001;
      for(const {source,material} of entry.finishes){
        material.transparent=true;material.depthWrite=false;material.opacity=source.opacity*fade;
      }
    });
    ground.position.y=T.MathUtils.lerp(speaker.floor,rig.floor,t)-.6;
    const half=move.half*Math.pow(fitHalf(rig,aspect*overviewWidth)/move.half,t);
    const target=move.target.clone().lerp(rig.center,t);
    // A long neck sweeps a wider arc than either of its end poses.
    item.updateMatrixWorld(true);
    let envelope=half;
    for(const corner of rig.corners){
      const offset=corner.clone().applyMatrix4(item.matrixWorld).sub(target);
      envelope=Math.max(envelope,Math.abs(offset.dot(up))*1.045,Math.abs(offset.dot(right))*1.045/aspect);
    }
    const clearance=smooth(t/.16)*smooth((1-t)/.18);
    paint(target,T.MathUtils.lerp(half,envelope,clearance));
  }

  function draw(now:number){
    frame=0;
    if(!enabled||!inView||document.hidden||!host.clientWidth||!host.clientHeight)return;
    if(since)elapsed+=now-since;
    since=now;
    if(entrance){
      if(elapsed<entranceLength && !reduced.matches){drawEntrance(entrance);schedule();return}
      restoreLineup();elapsed=0;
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
    if(focused!==null){
      rig.group.position.set(0,0,0);rig.pickguard?.position.set(0,0,0);
      core.position.y=0;lid.position.y=0;ground.position.y=rig.floor-.6;
      paint(rig.center,fitHalf(rig,aspect*overviewWidth));
      onOverview([...rig.anchors,core].map(part=>{
        const p=part.getWorldPosition(new T.Vector3()).project(camera);
        return {x:(1+p.x)/2,y:(1-p.y)/2};
      }));
      return;
    }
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
    camera.position.copy(framing).addScaledVector(direction,600);camera.lookAt(framing);
    camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  function schedule(){
    if(!frame&&enabled&&inView&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function refresh(){
    clearTimeout(timer);cancelAnimationFrame(frame);frame=0;since=0;
    const w=host.clientWidth,h=host.clientHeight;
    overviewWidth=parseFloat(getComputedStyle(host).getPropertyValue('--gfx-model-width')) || 1;
    if(w&&h){aspect=w/h;renderer.setSize(w,h);}
    schedule();
  }
  new ResizeObserver(refresh).observe(host);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;refresh();}).observe(host);
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',refresh);
  const ray=new T.Raycaster();
  const targetRoots=lineup.map(({item})=>item);
  function hitDevice(event:MouseEvent){
    if(shown<0 || entrance)return -1;
    const rect=renderer.domElement.getBoundingClientRect();
    const pointer=new T.Vector2(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
    ray.setFromCamera(pointer,camera);
    if(!ensemble.visible)
      return ray.intersectObjects([builds[shown].group,core],true).length?shown:-1;
    const hit=ray.intersectObjects(targetRoots,true)[0];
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
    restoreLineup();
    if(index!==null && ensemble.visible && !reduced.matches){
      const item=lineup[index].item;
      item.updateWorldMatrix(true,false);
      entrance={index,startCenter:builds[index].center.clone().applyMatrix4(item.matrixWorld),
        startRotation:item.quaternion.clone(),startScale:item.scale.x,
        target:camera.position.clone().addScaledVector(direction,-600),half:camera.top};
      onTerminal(index);
    }
    elapsed=index===null?soloDuration+revealDuration:0;
    if(index===null && shown===builds.length)onTerminal(shown);
    focused=index;host.style.cursor='';
    refresh();
  }


  function replay(){
    restoreLineup();focused=null;elapsed=0;refresh();
  }
  return {focus,replay,visible(value:boolean){if(enabled!==value){enabled=value;refresh();}}};
}


