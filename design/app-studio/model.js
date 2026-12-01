// Offline product and component photography. The website loads the baked images.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

const V=(x,y,z)=>new T.Vector3(x,y,z);
const metal=(color,metalness=.7,roughness=.42)=>new T.MeshStandardMaterial({color,metalness,roughness});
const silver=metal(0xc5c5bf),edge=metal(0xe4e3db,.79,.26),ink=metal(0x252624,.53,.52);
const rubber=metal(0x272825,.05,.8),brass=metal(0xbb9357,.77,.42),orange=metal(0xff5500,.12,.48);
function mesh(g,geometry,material,x=0,y=0,z=0){
  const m=new T.Mesh(geometry,material); m.position.set(x,y,z);g.add(m);m.castShadow=true;m.receiveShadow=true;return m;
}
function box(g,w,h,d,r,mat,x=0,y=0,z=0){
  return mesh(g,new RoundedBoxGeometry(w,h,d,3,r),mat,x,y,z);
}
function lathe(g,profile,mat,n=144){
  return mesh(g,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n),mat);
}
function disk(g,r,h,mat,y,x=0,z=0,segments=96){
  return mesh(g,new T.CylinderGeometry(r,r,h,segments),mat,x,y,z);
}
function ring(g,r,tube,y,mat){
  const m=mesh(g,new T.TorusGeometry(r,tube,8,144),mat,0,y);m.rotation.x=Math.PI/2;return m;
}
// Crown the cap slightly so the strip lights have a real surface to travel across.
function turnedCap(group,r,baseY,rise,finish,brushed=false){
  const geo=new T.PlaneGeometry(1,1,176,32), pos=geo.attributes.position;
  const uv=geo.attributes.uv;
  for(let i=0;i<pos.count;i++){
    const t=uv.getY(i), a=uv.getX(i)*Math.PI*2;
    const x=t*Math.sin(a), z=t*Math.cos(a);
    pos.setXYZ(i,r*x,baseY+rise*(1-t*t),r*z);
    uv.setXY(i,.5+x*.5,.5-z*.5);
  }
  const indices=geo.index.array;
  for(let i=0;i<indices.length;i+=3){const second=indices[i+1];indices[i+1]=indices[i+2];indices[i+2]=second}
  geo.computeVertexNormals();
  // Explicit upward normals also remove the polar seam.
  const normals=geo.attributes.normal;
  const normal=new T.Vector3();
  for(let i=0;i<pos.count;i++){
    normal.set(2*rise*pos.getX(i)/(r*r),1,2*rise*pos.getZ(i)/(r*r)).normalize();
    normals.setXYZ(i,normal.x,normal.y,normal.z);
  }
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d'), pixels=ctx.createImageData(512,512);
  let seed=31;
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const u=(x-255.5)/256, v=(y-255.5)/256, radius=Math.hypot(u,v);
    // Directional brushing under a broad overhead diffusion strip.
    const across=.74*u+.68*v;
    const strip = Math.exp(-(((across+.37)/.61)**2));
    const grain=seed/4294967296-.5;
    const finishTone=brushed
      ? 3.0*Math.sin(y*2.18+Math.sin(x*.012))+1.7*Math.sin(y*.49)
      : 1.25*Math.sin(radius*520);
    const value=219+18*strip-12*across+5*grain+finishTone;
    const i=4*(y*512+x);
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=value;pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const mat=finish.clone();mat.map=texture;mat.side=T.DoubleSide;
  return mesh(group,geo,mat);
}
function knob(kind,blank=false){
  const g = new T.Group();
  const vintage = kind === 'vintage', stage = kind === 'stage';
  const barrel = vintage ? metal(0x513a2c,.08,.46)
    : stage ? metal(0x363a3a,.65,.47) : metal(0xb8b8b1,.62,.51);
  const cap = vintage ? metal(0xc29a60,.73,.39)
    : stage ? metal(0x404344,.56,.49) : metal(0xd3d3cc,.53,.52);
  const topRadius = vintage ? 15.4 : 18.3;
  // A nearly cylindrical grip like SN-1. The fine tooling is confined to the shoulder.
  lathe(g,[[0,0],[20.3,0],[20.55,.35],[20.55,1.1],[20,1.35],[0,1.35]],rubber);
  const profile = vintage
    ? [[0,1],[20,1],[20.1,1.7],[19.8,2.3],[17.7,3.2],[17.6,6.8],[16.7,8.1],[15.5,8.5],[0,8.5]]
    : [[0,1],[20,1],[20.12,1.5],[20.12,6.1],[19.88,7.55],[19.2,8.5],[18.55,8.95],[0,8.95]];
  const sleeve = lathe(g,profile,barrel,720);
  const pos = sleeve.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i);
    const angle=Math.atan2(x,z);
    const depth=vintage ? .035 : .005;
    const flutes=vintage ? 12 : 90;
    const cut= y<2.4 && vintage ? 0 : depth*(.5+.5*Math.cos(flutes*angle));
    pos.setXYZ(i,x*(1-cut),y,z*(1-cut));
  }
  sleeve.geometry.computeVertexNormals();
  const top=vintage ? 8.7 : 9.1;
  lathe(g,[[0,top-.35],[topRadius+.44,top-.35],[topRadius+.39,top-.18],[topRadius,top],[0,top]],cap);
  turnedCap(g,topRadius,top+.01,.75,cap,vintage);
  if(!blank){
    const indicator=stage?0x00d2a0:vintage?0xc46a28:0xff5500;
    box(g,1.09,.14,5.8,.14,new T.MeshBasicMaterial({color:indicator,toneMapped:false}),0,top+.50,-topRadius+3.65);
  }
  return g;
}

function footswitch(name){
  const g=new T.Group();
  const washer=metal(0x939793,.79,.38),steel=metal(0xc9cbc6,.86,.30);
  const stem=metal(0x888e8c,.87,.26),button=metal(0xc7c9c5,.75,.39);
  const base=name!=='footswitch-button',plunger=!name.includes('base');
  if(base){
    // Washer, low retaining nut and guide sleeve use the proportions of the GemFX pedal.
    lathe(g,[[0,0],[18.75,0],[19.2,.35],[19.25,.8],[19.0,1.25],[18.6,1.43],[17.6,1.56],[15.6,1.57],[0,1.57]],washer);
    const lit=!name.includes('off');
    ring(g,17.9,.21,1.58,lit?new T.MeshBasicMaterial({color:0xff5500,toneMapped:false}):metal(0x8e9088,.23,.59));
    const nut=lathe(g,[[0,1.45],[14.9,1.45],[15.5,1.9],[15.5,3.08],[14.81,3.83],[14.56,4.0],[0,4.0]],steel,6);
    nut.rotation.y=.19;
    nut.material=steel.clone();nut.material.flatShading=true;
    lathe(g,[[0,4],[9.7,4],[10.05,4.28],[10.05,5.0],[9.72,5.33],[8.98,5.35],[8.77,5.14],[0,5.14]],stem);
    disk(g,8.85,.18,metal(0x525551,.3,.46),5.23);
  }
  if(plunger){
    lathe(g,[[0,5.35],[7.2,5.35],[7.45,5.7],[7.45,7.5],[8.25,7.75],[8.68,8.11],[8.72,8.56],[8.44,8.94],[8.03,9.12],[0,9.12]],steel);
    turnedCap(g,8.04,9.13,.72,button,true);
  }
  return g;
}
function stripEnvironment(){
  const w=512,h=256,data=new Float32Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h;
    const card=(cx,cy,wx,wy)=>{
      const dx=Math.min(Math.abs(u-cx),1-Math.abs(u-cx))/wx;
      return Math.exp(-3*(dx**4+((v-cy)/wy)**4));
    };
    const value=.11+.17*v+4.5*card(.29,.68,.12,.34)+2.5*card(.8,.52,.08,.25)+.9*card(.42,.96,.47,.11);
    const i=4*(y*w+x);data[i]=value;data[i+1]=value*.992;data[i+2]=value*.965;data[i+3]=1;
  }
  const map=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);
  map.mapping=T.EquirectangularReflectionMapping;map.needsUpdate=true;return map;
}
function fader(){
  const g=new T.Group();
  box(g,23,4,38,1.8,ink);
  box(g,22,4,36,1.7,silver,0,2.4);
  const top=new T.PlaneGeometry(20.3,34,10,32);top.rotateX(-Math.PI/2);
  const p=top.attributes.position;
  const height=z=>4.52+2.05*(z/17)**2;
  for(let i=0;i<p.count;i++)p.setY(i,height(p.getZ(i)));
  top.computeVertexNormals();mesh(g,top,silver);
  box(g,18,.3,1.55,.14,orange,0,height(0)+.16);
  for(const z of [-13,-11,11,13])box(g,14,.26,.48,.12,edge,0,height(z)+.08,z);
  return g;
}
function pads(){
  const g=new T.Group();box(g,43,2,43,1.2,ink);
  for(let z=0;z<4;z++)for(let x=0;x<4;x++){
    const p=box(g,9.45,2.9,9.45,1.1,metal(0x454643,.02,.88),(x-1.5)*10.3,2,(z-1.5)*10.3);
    const pos=p.geometry.attributes.position;
    for(let i=0;i<pos.count;i++)if(pos.getY(i)>0){const a=pos.getX(i)/5,b=pos.getZ(i)/5;pos.setY(i,pos.getY(i)-.45*(1-a*a)*(1-b*b))}
    p.geometry.computeVertexNormals();
  }
  return g;
}
function screenArt(mode,night){
  const c=document.createElement('canvas');c.width=mode==='phone'?480:1200;c.height=mode==='phone'?924:mode==='tablet'?760:680;
  const ctx=c.getContext('2d'),w=c.width,h=c.height,accent='#ff5500',black='#252726',grey=night?'#424847':'#d5d6d0';
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
  const text=(v,x,y,size,color)=>{if(night && color===black)color='#dde0d9';ctx.font='500 '+size+'px monospace';ctx.fillStyle=color;ctx.fillText(v,x,y)};
  function eq(x,y,width,height){
    rect(x,y,width,height,'#252725');
    for(let i=1;i<8;i++)rect(x+width*i/8,y,1,height,'#494c45');
    for(let i=1;i<5;i++)rect(x,y+height*i/5,width,1,'#494c45');
    ctx.strokeStyle=accent;ctx.lineWidth=4;ctx.beginPath();
    for(let i=0;i<=120;i++){const u=i/120,v=.58-.28*Math.exp(-((u-.3)**2)/.011)+.16*Math.sin(u*8)-.16*u;const a=x+u*width,b=y+height*v;if(i)ctx.lineTo(a,b);else ctx.moveTo(a,b)}ctx.stroke();
  }
  function steps(x,y,width,height){
    const dx=width/16,dy=height/3;
    for(let r=0;r<3;r++)for(let i=0;i<16;i++)rect(x+i*dx,y+r*dy,dx-3,dy-3,((i+r*3)%(r===2?2:4)===0)?accent:(night?'#525958':'#b6b8af'));
  }
  rect(0,0,w,h,night?'#303536':'#eaeae4');rect(0,0,w,49,black);text('SIGNAL STUDIO',18,31,18,'#edeee7');rect(w-47,17,20,4,accent);
  if(mode==='phone'){
    text('04 / CLEAN',24,103,28,black);eq(24,132,w-48,215);
    ['AMP','CAB','DLY','REV'].forEach((t,i)=>{const y=378+i*84;rect(24,y,w-48,66,grey);rect(24,y,4,66,i===0?accent:black);text(t,45,y+42,25,black);rect(w-123,y+30,62,3,'#747870')});
    steps(24,756,w-48,115);
  }else if(mode==='tablet'){
    text('PEDALBOARD    /    04',40,110,26,black);
    ['COMP','DRIVE','AMP','DELAY'].forEach((t,i)=>{const x=40+i*283;rect(x,145,261,345,i===1?'#343633':grey);text(t,x+20,188,20,i===1?'#eee':black);
      for(let k=0;k<3;k++){ctx.fillStyle=i===1?'#b9bbb2':'#62665f';ctx.beginPath();ctx.arc(x+53+76*k,273,23,0,Math.PI*2);ctx.fill();rect(x+51+76*k,251,3,13,accent)}
      rect(x+23,425,215,1,'#8d9086');rect(x+109,448,34,4,accent)});
    steps(40,554,w-80,133);
  }else{
    rect(0,50,216,h-50,night?'#383d3d':'#d6d8d0');rect(w-180,50,180,h-50,night?'#393e3e':'#d8d9d1');
    text('PRESETS',20,95,18,black);['01  CLEAN','02  STACK','03  LEAD','04  AMBIENT'].forEach((t,i)=>{if(!i)rect(12,118,186,40,black);text(t,25,146+i*48,17,i?black:'#eee')});
    text('SIGNAL CHAIN',244,96,21,black);eq(245,120,743,222);
    ['GT','COMP','AMP','CAB','DLY'].forEach((t,i)=>{const x=245+i*151;rect(x,378,134,66,i===2?black:grey);text(t,x+15,417,20,i===2?'white':black)});
    steps(245,501,744,127);text('OUTPUT',w-156,96,18,black);
    for(let i=0;i<15;i++)for(let j=0;j<2;j++)rect(w-135+j*31,484-19*i,22,13,i<11-j?(i>8?accent:(night?'#99a398':black)):(night?'#525958':'#bbbdaf'));
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex;
}
function display(g,type,w,h,d,corner,night){
  box(g,w,h,d,corner,silver);box(g,w-.9,h-.9,1.1,corner*.9,edge,0,0,d/2);
  box(g,w-2,h-2,1.2,corner*.86,ink,0,0,d/2+.44);
  const pad=type==='phone'?2.7:type==='tablet'?4:3;
  const panel=mesh(g,new T.PlaneGeometry(w-2*pad,h-2*pad),new T.MeshBasicMaterial({map:screenArt(type,night)}),0,0,d/2+1.09);panel.castShadow=false;
}
function hero(night){
  const g=new T.Group(), right=V(.919,0,-.394),front=V(.394,0,.919);
  function place(obj,x,y,z){obj.position.copy(right).multiplyScalar(x).addScaledVector(front,z);obj.position.y=y;g.add(obj);return obj}
  const monitor=place(new T.Group(),65,124,-32);monitor.rotation.x=-.055;display(monitor,'desktop',246,145,3.5,2.4,night);
  const stand=place(new T.Group(),65,0,-37);box(stand,68,2.4,42,1.1,silver,0,1.2);box(stand,24,58,4.8,1.2,silver,0,31,-5);
  const tablet=place(new T.Group(),-64,40,53);tablet.rotation.set(-.46,-.04,0);display(tablet,'tablet',137,84,3.4,4,night);
  const phone=place(new T.Group(),-140,40,95);phone.rotation.set(-.18,.12,0);display(phone,'phone',41,79,3.7,4.2,night);
  const module=place(new T.Group(),40,0,105);module.rotation.y=-.12;
  box(module,63,13.5,38,1.55,ink,0,7.1);box(module,61,.8,36,1.2,rubber,0,.5);
  for(let i=0;i<8;i++)box(module,1.3,.4,4,.21,brass,13+i*1.65,14,-12);
  for(let i=0;i<7;i++)box(module,12,.45,.56,.17,rubber,-15,14,9-i*2);
  box(module,9,.48,.85,.22,orange,14,14.05,8);
  const label=document.createElement('canvas');label.width=256;label.height=64;
  const mark=label.getContext('2d');mark.fillStyle='#c8bb92';mark.font='36px monospace';mark.fillText('GemFX',10,46);
  const labelMap=new T.CanvasTexture(label);labelMap.colorSpace=T.SRGBColorSpace;
  const silk=mesh(module,new T.PlaneGeometry(22,5.5),new T.MeshBasicMaterial({map:labelMap,transparent:true,depthWrite:false}),-14,14.07,-9);silk.rotation.x=-Math.PI/2;
  g.updateMatrixWorld(true);
  const start=tablet.localToWorld(V(68.5,-25,0)),end=module.localToWorld(V(-31.5,6.8,0));
  const curve=new T.CatmullRomCurve3([start,start.clone().add(V(8,-1,1)),start.clone().add(V(20,-start.y+1.25,14)),end.clone().add(V(-33,-end.y+1.15,25)),end.clone().add(V(-12,-1,0)),end]);
  mesh(g,new T.TubeGeometry(curve,128,1.02,10,false),orange);
  // Small braided ribs follow the curved cable sheath.
  const weave=new T.InstancedMesh(new T.TorusGeometry(1.015,.062,4,10),metal(0xc74b13,.12,.68),215);
  const pose=new T.Object3D();
  for(let i=0;i<215;i++){const t=(i+.5)/215;pose.position.copy(curve.getPointAt(t));pose.quaternion.setFromUnitVectors(V(0,0,1),curve.getTangentAt(t));pose.rotateX(.27);pose.updateMatrix();weave.setMatrixAt(i,pose.matrix)}g.add(weave);
  box(tablet,6.4,3,4,.75,ink,71,-25,0);box(module,6,3.4,5,.8,ink,-34,6.8,0);
  return g;
}
export function bake(name,width){
  const night=name==='hero-night';
  const backdrop=night?0x1c1f21:0xf3f3ef;
  const isHero=name==='hero'||night,h=isHero?Math.round(width*2/3):width;
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.setSize(width,h,false);renderer.setClearColor(backdrop,isHero?1:0);
  const scene=new T.Scene(),room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromScene(room,.04);scene.environment=env.texture;scene.environmentIntensity=.82;
  const precision=name.startsWith('knob-') || name.startsWith('footswitch');
  const strip=precision?stripEnvironment():null;
  const reflection=strip?pmrem.fromEquirectangular(strip):null;
  if(reflection){scene.environment=reflection.texture;scene.environmentIntensity=1.04}
  scene.add(new T.HemisphereLight(0xffffff,0xe0dfd8,precision?.62:1.45));
  const light=new T.DirectionalLight(0xffffff,precision?1.15:2.0);light.position.set(-105,270,precision?-115:100);scene.add(light);
  const g=isHero?hero(night):name.startsWith('knob-')?knob(name.split('-')[1],name.endsWith('-body')):name==='fader-cap'?fader():name==='drum-pad'?pads():footswitch(name);scene.add(g);
  const camera=new T.OrthographicCamera(-1,1,1,-1,.01,2000),direction=isHero?V(.394,Math.tan(Math.PI/6),.919).normalize():V(0,1,0);
  camera.up.copy(isHero?V(0,1,0):V(0,0,-1));camera.position.copy(direction).multiplyScalar(650);camera.lookAt(0,0,0);camera.updateMatrixWorld();
  const projected=new T.Box3(),p=new T.Vector3();g.updateMatrixWorld(true);
  g.traverse(m=>{if(m.isMesh){const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++)projected.expandByPoint(p.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld).applyMatrix4(camera.matrixWorldInverse))}});
  const size=projected.getSize(V(0,0,0)),cen=projected.getCenter(V(0,0,0));if(!isHero){cen.x=0;cen.y=0}
  const half=name.startsWith('footswitch')?21.4:Math.max(size.y,size.x*h/width)*(isHero?.555:.55);
  camera.left=cen.x-half*width/h;camera.right=cen.x+half*width/h;camera.bottom=cen.y-half;camera.top=cen.y+half;camera.updateProjectionMatrix();
  if(isHero){scene.background=new T.Color(backdrop);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;light.castShadow=true;light.shadow.mapSize.set(2048,2048);
    Object.assign(light.shadow.camera,{left:-285,right:285,top:240,bottom:-240,near:.1,far:700});light.shadow.camera.updateProjectionMatrix();light.shadow.normalBias=.12;
    const floor=new T.Mesh(new T.PlaneGeometry(2000,2000),new T.ShadowMaterial({opacity:night?.42:.13}));floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.receiveShadow=true;scene.add(floor);
  }
  if(precision){
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    light.castShadow=true;light.shadow.mapSize.set(1024,1024);
    Object.assign(light.shadow.camera,{left:-35,right:35,top:35,bottom:-35,near:1,far:400});
    light.shadow.camera.updateProjectionMatrix();light.shadow.normalBias=.035;
  }
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=isHero?(night?.71:.91):precision?1.0:.79;
  let result=renderer.domElement;
  if(isHero){
    // Accumulate an extended strip source offline for soft contact shadows.
    result=document.createElement('canvas');result.width=width;result.height=h;const blend=result.getContext('2d');
    for(let i=0;i<16;i++){
      light.position.set(-82+((i*7)%16-7.5)*9,340,74+(i-7.5)*5);
      renderer.render(scene,camera);blend.globalAlpha=1/(i+1);blend.drawImage(renderer.domElement,0,0);
    }
  }else renderer.render(scene,camera);
  const out=result.toDataURL(isHero?'image/webp':'image/png',.90);
  reflection?.dispose();strip?.dispose();room.dispose();env.dispose();pmrem.dispose();renderer.dispose();renderer.forceContextLoss();return out;
}

