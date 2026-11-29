import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Dimensions in this concept model are expressed in millimetres.
export function makeCore() {
  const core = new THREE.Group();
  const material = (color: string, metalness: number, roughness: number) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const mask = material('#242622', .16, .62);
  const gold = material('#dec181', .66, .35);
  const resin = material('#28292a', .12, .68);
  const silver = material('#c9c8bd', .67, .32);
  const ceramic = material('#988e76', .14, .62);
  const lid = new THREE.Group();
  function box(x:number,y:number,z:number,w:number,h:number,d:number,mat:THREE.Material,group=core) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
    mesh.position.set(x,y,z); group.add(mesh);
    return mesh;
  }
  const outline = new THREE.Shape();
  outline.moveTo(-23,-16); outline.lineTo(23,-16); outline.quadraticCurveTo(24,-16,24,-15);
  outline.lineTo(24,15); outline.quadraticCurveTo(24,16,23,16); outline.lineTo(-23,16);
  outline.quadraticCurveTo(-24,16,-24,15); outline.lineTo(-24,-15); outline.quadraticCurveTo(-24,-16,-23,-16);
  for (const x of [-21,21]) for (const z of [-13,13]) {
    const hole = new THREE.Path();
    hole.absarc(x,-z,1.04,0,Math.PI*2,true); outline.holes.push(hole);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.04,1.84,40),gold);
    ring.rotation.x=-Math.PI/2; ring.position.set(x,1.22,z);core.add(ring);
  }
  const board = new THREE.ExtrudeGeometry(outline,{depth:1.2,bevelEnabled:false,curveSegments:16});
  board.rotateX(-Math.PI/2); core.add(new THREE.Mesh(board,mask));
  for(let i=0;i<12;i++) box(21.88,1.24,-9.9+i*1.8,3.95,.06,1.15,gold);
  for(const [x,z,size] of [[-10,0,8],[9,-3.6,7.5],[10,7,3.2]]) {
    box(x,1.82,z,size,1.06,size,resin);
    const n=Math.floor(size/.8);
    for(let i=0;i<n;i++){
      const offset=(i-(n-1)/2)*.8;
      for (const side of [-1,1]) {
        box(x+offset,1.4,z+side*(size/2+.25),.25,.25,.62,silver);
        box(x+side*(size/2+.25),1.4,z+offset,.62,.25,.25,silver);
      }
    }
  }
  for(let row=0;row<3;row++) for(let i=0;i<7;i++) {
    const x=1.8+i*2.45, z=[-11.5,2.8,11.2][row]+(i%2)*.55;
    box(x,1.50,z,1.45,.46,.85,silver); box(x,1.55,z,.85,.52,.88,i%3?ceramic:resin);
  }
  // The cap is open underneath so lifting it exposes the component package.
  const cap=new THREE.Mesh(new RoundedBoxGeometry(21.2,.62,19.2,3,.28),silver);
  cap.position.set(-9.8,4.44,-.5);lid.add(cap);
  for(const s of [-1,1]){
    box(-9.8+s*10.4,2.99,-.5,.38,2.8,18.8,silver,lid);
    box(-9.8,2.99,-.5+s*9.4,20.7,2.8,.38,silver,lid);
  }
  const label=document.createElement('canvas');label.width=512;label.height=456;
  const ctx=label.getContext('2d')!;
  ctx.fillStyle='#cecdc6';ctx.fillRect(0,0,512,456);
  for(let y=0;y<456;y++) {
    ctx.fillStyle='rgba(89,89,84,'+(.02+.08*(1+Math.sin(y*7.61))/2)+')';
    ctx.fillRect(0,y,512,1);
  }
  ctx.fillStyle='#41423e';ctx.font='44px Arial';ctx.fillText('GemFX',36,395);
  const print=new THREE.CanvasTexture(label); print.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(20.6,18.6),
    new THREE.MeshStandardMaterial({map:print,metalness:.43,roughness:.38}));
  face.rotation.x=-Math.PI/2;face.position.set(-9.8,4.76,-.5); lid.add(face); core.add(lid);
  box(-9.2,1.48,10.6,7.8,.23,.32,new THREE.MeshBasicMaterial({color:0xff5500}));
  return {core,lid};
}
