import * as T from 'three';

export const terminals = ['guitar', 'pedal', 'multi', 'speaker'] as const;
export type Terminal = typeof terminals[number];

// The shared board and its carrier are scaled together in this illustrative configuration.
export const boardScale = .7;
const resin = new T.MeshStandardMaterial({color:0xd7d8d2, roughness:.47, metalness:.11, transparent:true, opacity:.80, depthWrite:true});
const porcelain = new T.MeshStandardMaterial({color:0xd1d0c7, roughness:.48, metalness:.21});
const metal = new T.MeshStandardMaterial({color:0xb3b4ab, roughness:.33, metalness:.63});
const gasket = new T.MeshStandardMaterial({color:0x868980, roughness:.68});
const liner = new T.MeshStandardMaterial({color:0xbcc0b6, roughness:.67});
const signal=new T.MeshStandardMaterial({color:0xff5500,roughness:.48,emissive:0x391000});

function rounded(w:number,d:number,r:number,x=0,z=0) {
  const p = new T.Shape(), l=x-w/2, h=x+w/2, a=-z-d/2, b=-z+d/2;
  p.moveTo(l+r,a);p.lineTo(h-r,a);p.quadraticCurveTo(h,a,h,a+r);
  p.lineTo(h,b-r);p.quadraticCurveTo(h,b,h-r,b);p.lineTo(l+r,b);
  p.quadraticCurveTo(l,b,l,b-r);p.lineTo(l,a+r);p.quadraticCurveTo(l,a,l+r,a);
  return p;
}

// One common docking datum: PCB bottom centre at (0,0,0), with four mounting posts.
export function buildTerminal(type:Terminal) {
  const group=new T.Group();
  const anchors:T.Object3D[]=[];
  let pickguard:T.Group|undefined;
  function add(geo:T.BufferGeometry, mat:T.Material, x=0,y=0,z=0) {
    const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);
    mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
  }
  function slab(shape:T.Shape,base:number,height:number,mat:T.Material,bevel=.65) {
    const geo=new T.ExtrudeGeometry(shape,{depth:height-2*bevel,bevelEnabled:true,
      bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:10});
    geo.rotateX(-Math.PI/2);return add(geo,mat,0,base+bevel,0);
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,mat=porcelain){
    return add(new T.BoxGeometry(w,h,d),mat,x,y,z);
  }
  function cyl(x:number,y:number,z:number,r:number,h:number,mat=porcelain){
    return add(new T.CylinderGeometry(r,r,h,32),mat,x,y,z);
  }
  function socket(x:number,y:number,z:number,facing:number){
    const bezel=cyl(x,y,z,4.7,2,metal);bezel.rotation.x=Math.PI/2;
    const hole=cyl(x,y,z+1.08*facing,2.75,.4,gasket);hole.rotation.x=Math.PI/2;return hole;
  }
  const deck=6;
  function housing(shape:T.Shape,bottom:number) {
    slab(shape.clone(),bottom,2.6,porcelain);
    const upper=shape.clone();upper.holes.push(rounded(53*boardScale,37*boardScale,2));
    const shell=slab(upper,bottom+3,deck-bottom-3,resin);
    // Stop the inner wall at the electronics shelf instead of cutting a
    // transparent shaft through the full height of the chassis.
    const vertices=shell.geometry.getAttribute('position');
    for(let i=0;i<vertices.count;i++){
      const x=vertices.getX(i), z=vertices.getZ(i);
      if(Math.abs(x)<27*boardScale && Math.abs(z)<19*boardScale && vertices.getY(i)+shell.position.y < -4)
        vertices.setY(i,-4-shell.position.y);
    }
    shell.geometry.computeVertexNormals();
    slab(rounded(54*boardScale,38*boardScale,2),-4,1.4,liner,.2);
    for(const x of [-21,21])for(const z of [-13,13])cyl(x*boardScale,-1.35,z*boardScale,1.65*boardScale,2.7,metal);
  }
  function knob(x:number,z:number,r=6) {
    cyl(x,deck+.5,z,r+.6,1,metal);
    cyl(x,deck+4.4,z,r,7.2);
    return box(x,deck+8.05,z-r*.53,.65,.14,r*.58,metal);
  }
  function foot(x:number,z:number){
    cyl(x,deck+1,z,6,2,metal);cyl(x,deck+4,z,3.5,5,metal);return cyl(x,deck+7,z,5,2.6);
  }
  if(type==='pedal'){
    housing(rounded(68,110,4,0,3),-26);
    knob(-15,-35);knob(15,-35);anchors.push(foot(0,40));
    for(const side of [-1,1]){
      const jack=cyl(side*34.5,-7,5,5.1,2,metal);jack.rotation.z=Math.PI/2;
      const bore=cyl(side*35.7,-7,5,3.2,.5,gasket);bore.rotation.z=Math.PI/2;
      if(side===1)anchors.push(bore);
    }
  } else if(type==='multi'){
    housing(rounded(253,133,5,-36,26),-22);
    // Two switch banks on a lowered front deck leave space for boots between rows.
    const fascia=group.children[1] as T.Mesh;
    const pos=fascia.geometry.getAttribute('position');
    for(let i=0;i<pos.count;i++){
      if(pos.getY(i)+fascia.position.y>deck-2){
        const drop=T.MathUtils.smoothstep(pos.getZ(i),23,78)*5;
        pos.setY(i,pos.getY(i)-drop);
      }
    }
    fascia.geometry.computeVertexNormals();
    const dark=new T.MeshStandardMaterial({color:0x444641,metalness:.25,roughness:.48});
    const ring=new T.MeshStandardMaterial({color:0xb5b4aa,roughness:.4,metalness:.65});
    slab(rounded(84,33,2,-86,-10),deck+.15,1.75,dark,.55);
    const panel=document.createElement('canvas');panel.width=640;panel.height=224;
    const ctx=panel.getContext('2d')!;
    ctx.fillStyle='#252723';ctx.fillRect(0,0,640,224);ctx.fillStyle='#edece0';
    ctx.font='600 31px monospace';ctx.fillText('04   CLEAN TWIN',25,49);
    ctx.fillStyle='#ff5500';ctx.fillRect(26,69,72,4);
    const blocks=['COMP','AMP','CAB','DLY'];
    ctx.font='22px monospace';
    blocks.forEach((label,i)=>{
      const x=26+i*151;ctx.strokeStyle='#aaa99e';ctx.strokeRect(x,105,115,52);
      ctx.fillStyle='#ebeade';ctx.fillText(label,x+18,138);
      if(i<3){ctx.fillStyle='#999b90';ctx.fillRect(x+116,130,35,2);}
    });
    const screenMap=new T.CanvasTexture(panel);screenMap.colorSpace=T.SRGBColorSpace;
    const screen=add(new T.PlaneGeometry(81,30),new T.MeshBasicMaterial({map:screenMap}),-86,deck+2,-10);
    screen.rotation.x=-Math.PI/2;
    for(const x of [-118,-96,-74,-52])knob(x,14,4.5);
    knob(-27,-18,6.1);
    // A pivoting expression treadle with a recessed heel well and transverse grip ribs.
    slab(rounded(39,111,4,63,25),deck-.15,2.1,gasket,.65);
    const rocker=new T.Group();
    const tread=slab(rounded(35,101,3),0,4.5,metal,.75);
    const pad=slab(rounded(31,96,2.4),4.4,1.5,dark,.55);
    rocker.add(tread,pad);
    anchors.push(screen,pad);
    for(let j=0;j<18;j++)rocker.add(box(0,6.25,-43+j*5,27,.9,1.4,gasket));
    rocker.position.set(63,15,25);rocker.rotation.x=.105;group.add(rocker);
    for(const x of [45,81]){
      const pivot=cyl(x,12,16,4.4,3,ring);pivot.rotation.z=Math.PI/2;
    }
    for(const [row,z] of [42,76].entries()){
      const drop=T.MathUtils.smoothstep(z,23,78)*5;
      for(const [i,x] of [-126,-71,-15].entries()){
        const collar=cyl(x,deck+.55-drop,z,7.3,.85,dark);
        cyl(x,collar.position.y+.5,z,6.65,.45,row===0&&i===1?signal:ring);
        const first=group.children.length;foot(x,z);
        for(const piece of group.children.slice(first))piece.position.y-=drop;
        box(x,deck+.35-drop,z-9.6,14,.5,2.6,gasket);
      }
    }
    for(const side of [-1,1]){
      const edge=side<0?-158:86;box(edge,-10,26,4.3,15,116,metal);
    }
    for(const x of [-133,-108,-65,-40,15])socket(x,-8,-42,-1);
  } else if(type==='speaker'){
    // Combo cabinet with a separate control chassis and a recessed cloth-covered baffle.
    const charcoal=new T.MeshStandardMaterial({color:0x484a44,roughness:.8});
    const coneMat=new T.MeshStandardMaterial({color:0x373934,roughness:.9});
    // The shell ends behind the baffle. A deep front rim overlaps the shell
    // and surrounds the recessed driver and cloth on all four sides.
    housing(rounded(177,76,6,-47,4),-112);
    const lipZ=58, clothZ=lipZ-2;
    function bezel(shape:T.Shape,z:number,depth:number,y:number,mat:T.Material){
      const part=add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,
        bevelSize:.45,bevelThickness:.35,bevelSegments:2,curveSegments:12}),mat,-47,y,z);
      return part;
    }
    const rim=rounded(177,117,5);
    rim.holes.push(rounded(161,83,3.5,0,9));
    bezel(rim,39,lipZ-39,-53,porcelain);
    const retainer=rounded(162,84,3.4);
    retainer.holes.push(rounded(155,77,2));
    bezel(retainer,clothZ-1.7,2.3,-62,gasket);
    function frontPlate(w:number,h:number,r:number,x:number,y:number,z:number,mat:T.Material){
      const p=slab(rounded(w,h,r),0,1.8,mat,.42);
      p.rotation.x=Math.PI/2;p.position.set(x,y,z);return p;
    }
    frontPlate(163,85,3.6,-47,-62,42.7,charcoal);
    const speakerX=-50,speakerY=-62;
    const profile=[[0,4],[7,4],[11,2.7],[13,1],[24,2.6],[33,5],[35,6.5],[37,5],[39,5]];
    const conePaper=new T.MeshStandardMaterial({color:0x55574f,roughness:.89,side:T.DoubleSide});
    const driver=add(new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),64),conePaper,speakerX,speakerY,45);
    driver.rotation.x=Math.PI/2;
    const surround=add(new T.TorusGeometry(35,2.4,8,64),gasket,speakerX,speakerY,50.5);
    surround.castShadow=false;
    const dome=add(new T.SphereGeometry(11,32,14),coneMat,speakerX,speakerY,50.5);
    dome.scale.z=.36;
    const weave=document.createElement('canvas');weave.width=32;weave.height=32;
    const cloth=weave.getContext('2d')!;
    cloth.fillStyle='#d1cdbd';cloth.fillRect(2,0,8,32);
    cloth.fillStyle='#9b998d';cloth.fillRect(19,0,3,32);
    cloth.fillStyle='#b5b1a3';cloth.fillRect(0,5,32,6);
    cloth.fillStyle='#dedaca';cloth.fillRect(0,22,32,4);
    const woven=new T.CanvasTexture(weave);woven.colorSpace=T.SRGBColorSpace;
    woven.wrapS=woven.wrapT=T.RepeatWrapping;woven.repeat.set(96,49);woven.anisotropy=4;
    const grille=add(new T.PlaneGeometry(159,81),new T.MeshStandardMaterial({map:woven,transparent:true,depthWrite:false,roughness:.94}),-47,-62,clothZ);
    grille.castShadow=false;
    frontPlate(161,18,2.1,-47,-9.1,58.2,charcoal);
    socket(-115,-9,60.3,1);
    for(const x of [-91,-68,-45,-22,1]){
      const collar=cyl(x,-9,61.1,5.8,1.5,metal);collar.rotation.x=Math.PI/2;
      const pot=cyl(x,-9,64.3,4.8,5.6,porcelain);pot.rotation.x=Math.PI/2;
      const marker=box(x,-6.4,67.25,.75,3.4,.36,gasket);
      if(x===1)anchors.push(marker);
    }
    anchors.push(grille);
    const lamp=cyl(22,-9,61.1,1.6,2,signal);lamp.rotation.x=Math.PI/2;
    // Arched carrying strap and clamp feet, clear of the module bay on top.
    const arch=new T.Shape();arch.moveTo(-95,0);arch.lineTo(-95,3);
    arch.bezierCurveTo(-91,15,-85,17,-76,17);arch.lineTo(-52,17);
    arch.bezierCurveTo(-43,17,-39,14,-35,3);arch.lineTo(-35,0);arch.lineTo(-39,0);
    arch.bezierCurveTo(-43,9,-46,12,-53,12);arch.lineTo(-76,12);
    arch.bezierCurveTo(-84,12,-87,10,-91,0);arch.closePath();
    const handle=new T.ExtrudeGeometry(arch,{depth:8,bevelEnabled:true,bevelSize:.9,bevelThickness:.8,bevelSegments:2});
    add(handle,charcoal,0,deck+1,3);
    for(const x of [-95,-35])slab(rounded(13,15,2,x,7),deck+.2,2.4,metal,.5);
    for(const x of [-118,24])for(const z of [-21,47])cyl(x,-114,z,5,4,charcoal);

  } else {
    // T-style slab body. Draw in plan, with the bridge as the longitudinal datum.
    const bridge=146, axis=-48, nut=bridge-648;
    const outline=(start:[number,number], curves:number[][])=>{
      const shape=new T.Shape();shape.moveTo(bridge+start[0],-axis+start[1]);
      for(const [a,b,c,d,e,f] of curves)
        shape.bezierCurveTo(bridge+a,-axis+b,bridge+c,-axis+d,bridge+e,-axis+f);
      shape.closePath();return shape;
    };
    const body=outline([-248,24],[
      [-252,33,-242,45,-249,58],[-263,78,-269,102,-248,124],
      [-225,150,-193,144,-162,131],[-130,115,-118,106,-92,115],
      [-52,129,-18,157,31,157],[100,161,137,127,141,64],
      [145,17,147,-65,135,-104],[121,-149,87,-160,37,-159],
      [-9,-158,-40,-140,-72,-127],[-109,-110,-128,-105,-152,-115],
      [-187,-130,-220,-147,-246,-132],[-261,-122,-260,-105,-249,-98],
      [-237,-89,-220,-90,-207,-80],[-189,-67,-179,-49,-180,-28],
      [-180,-13,-180,12,-180,24],[-201,24,-228,24,-248,24]
    ]);
    housing(body,-38);

    const nickel=new T.MeshStandardMaterial({color:0xc4c2b7,metalness:.60,roughness:.3});
    const bakelite=new T.MeshStandardMaterial({color:0x716f66,roughness:.53});
    const brass=new T.MeshStandardMaterial({color:0xc0ab7d,metalness:.65,roughness:.36});
    const guardMat=new T.MeshStandardMaterial({color:0xb9c0b5,transparent:true,opacity:.80,roughness:.46,depthWrite:false});
    const line=(a:T.Vector3,b:T.Vector3,r:number,mat:T.Material)=>{
      const v=b.clone().sub(a),mesh=add(new T.CylinderGeometry(r,r,v.length(),8),mat);
      mesh.position.copy(a).lerp(b,.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return mesh;
    };
    // Maple grain runs continuously from the heel to the peghead.
    const grain=document.createElement('canvas');grain.width=1024;grain.height=256;
    const grainCtx=grain.getContext('2d')!;
    grainCtx.fillStyle='#d5b995';grainCtx.fillRect(0,0,1024,256);
    for(let i=0;i<550;i++){
      const y=(i*91.739)%256;
      grainCtx.beginPath();grainCtx.moveTo(0,y);
      grainCtx.bezierCurveTo(280,y+4*Math.sin(i),670,y-7*Math.cos(i*.41),1024,y+2*Math.sin(i*.2));
      grainCtx.strokeStyle=i%4?'rgba(131,96,54,.095)':'rgba(255,244,214,.24)';
      grainCtx.lineWidth=.3+(i%5)*.16;grainCtx.stroke();
    }
    const texture=new T.CanvasTexture(grain);texture.colorSpace=T.SRGBColorSpace;
    const maple=new T.MeshStandardMaterial({map:texture,roughness:.46,metalness:.02});
    function grainUV(mesh:T.Mesh){
      const p=mesh.geometry.getAttribute('position'),uv=[];
      for(let i=0;i<p.count;i++)uv.push((p.getX(i)-nut+180)/690,(p.getZ(i)-axis+70)/140);
      mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    }

    const neckEnd=bridge-174;
    const radius=241, nutHalf=21.4, heelHalf=27.9, crown=13.3;
    const boardY=(z:number)=>crown+Math.sqrt(radius*radius-z*z)-radius;
    const halfWidth=(x:number)=>T.MathUtils.lerp(nutHalf,heelHalf,(x-nut)/(neckEnd-nut));
    // Loft the radiused playing surface and the C-shaped back as one continuous
    // cross-section. The back gradually flattens where it meets the body's pocket.
    const vertices:number[]=[],indices:number[]=[];
    const sections=36,segments=24,ring=segments*2;
    for(let i=0;i<=sections;i++){
      const t=i/sections,x=T.MathUtils.lerp(nut,neckEnd,t),w=halfWidth(x);
      const heel=T.MathUtils.smoothstep(t,.79,.95);
      for(let j=0;j<=segments;j++){
        const z=w*(2*j/segments-1);vertices.push(x,boardY(z),axis+z);
      }
      for(let j=1;j<segments;j++){
        const angle=j/segments*Math.PI,z=w*Math.cos(angle);
        const profile=Math.pow(Math.sin(angle),.83-heel*.58);
        vertices.push(x,boardY(w)-(19.9+3*t)*profile,axis+z);
      }
    }
    for(let i=0;i<sections;i++)for(let j=0;j<ring;j++){
      const a=i*ring+j,b=i*ring+(j+1)%ring;
      indices.push(a,b,a+ring,b,b+ring,a+ring);
    }
    for(let j=1;j<ring-1;j++){
      const end=sections*ring;
      indices.push(0,j+1,j,end,end+j,end+j+1);
    }
    const neckGeo=new T.BufferGeometry();
    neckGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));neckGeo.setIndex(indices);neckGeo.computeVertexNormals();
    grainUV(add(neckGeo,maple));

    // Headstock front elevation, longitudinal and transverse offsets from the nut.
    // The tuner edge slopes across the nut slots to allow near-straight string pull.
    const stock=new T.Shape();
    const move=(x:number,z:number)=>stock.moveTo(nut-x,-axis-z);
    const edge=(x:number,z:number)=>stock.lineTo(nut-x,-axis-z);
    const curve=(a:number,b:number,c:number,d:number,e:number,f:number)=>
      stock.bezierCurveTo(nut-a,-axis-b,nut-c,-axis-d,nut-e,-axis-f);
    move(-3,-21.4);curve(8,-21.4,12,-23,16,-28);
    curve(20,-34,24,-37,30,-35);edge(159,1);
    curve(173,5,180,11,180,24);curve(180,37,171,45,159,45);
    curve(144,46,139,33,129,34);curve(122,34,114,43,101,43);
    curve(80,45,68,39,56,33);curve(38,24,21,21.4,-3,21.4);stock.closePath();
    const head=slab(stock,-8.6,15.1,maple,1.25);
    // A scooped transition connects the lower peghead face to the nut shelf.
    const hp=head.geometry.getAttribute('position');
    for(let i=0;i<hp.count;i++){
      const f=1-T.MathUtils.smoothstep(nut-hp.getX(i),0,23);
      if(hp.getY(i)>6)hp.setY(i,hp.getY(i)+f*4.8);
    }
    head.geometry.computeVertexNormals();grainUV(head);
    const fretX=(n:number)=>bridge-648*Math.pow(2,-n/12);
    for(let n=1;n<=22;n++){
      const x=fretX(n),w=halfWidth(x)-.7;
      const arc:T.Vector3[]=[];
      for(let k=0;k<=10;k++){
        const z=w*(k/5-1);
        arc.push(new T.Vector3(x,boardY(z)+.43,axis+z));
      }
      add(new T.TubeGeometry(new T.CatmullRomCurve3(arc),10,.82,8,false),nickel);
      if([3,5,7,9,12,15,17,19,21].includes(n)){
        const at=(x+fretX(n-1))/2;
        for(const z of (n===12?[-8.7,8.7]:[0]))
          cyl(at,boardY(z)+.06,axis+z,2.65,.22,bakelite);
      }
    }
    box(nut,13.65,axis,3,.95,nutHalf*2,porcelain);
    const truss=add(new T.SphereGeometry(1,16,10),bakelite,nut-15,8.8,axis);
    truss.scale.set(7.1,.95,2.9);


    // Follow the neck pocket and cutaway horn, then nest the scalloped edge
    // against the round end of the control plate. The bridge has its own relief.
    const guardShape=outline([-47.8,40.5],[
      [-48,47,-50,56,-60,64],[-86,82,-126,92,-159,91],
      [-193,90,-226,74,-239,53],[-245,44,-246,36,-243,30],
      [-238,28.9,-203,29.2,-177,29.2],[-173.8,29.2,-172.6,27.5,-172.6,25],
      [-172.6,12,-172.6,-12,-172.6,-25],[-172.6,-28,-174,-29.2,-177,-29.2],
      [-172,-45,-178,-66,-196,-80],[-210,-91,-226,-94,-238,-102],
      [-248,-109,-245,-119,-232,-125],[-210,-136,-183,-123,-159,-114],
      [-134,-104,-111,-96,-88,-101],[-70,-105,-54,-115,-37,-122],
      [-29,-125,-22,-124,-22,-118],[-22,-111,-29,-104,-39,-103.4],
      [-45,-103.4,-49,-103.4,-53.5,-103.4],[-62.5,-103.4,-69.3,-96,-69.3,-87],
      [-69.3,-78,-62.5,-70.6,-53.5,-70.6],[-48,-70.6,-41,-70.6,-35,-70.6],
      [-29,-70,-25,-57,-24,-48],[-23.6,-45.3,-25,-44,-27,-44],
      [-33,-44,-40,-44,-44.5,-44],[-46.8,-44,-47.8,-42.7,-47.8,-40.5],
      [-47.8,-20,-47.8,21,-47.8,40.5]
    ]);
    guardShape.holes.push(rounded(18.5,65.5,7.4,bridge-148,axis));
    const screws=[[-231,43],[-154,82],[-56,52],[-34,-113],[-233,-113]];
    for(const [x,y] of screws){
      const hole=new T.Path();hole.absarc(bridge+x,-axis+y,1.5,0,2*Math.PI,true);
      guardShape.holes.push(hole);
    }
    const guardStart=group.children.length;
    const guard=slab(guardShape,deck+.22,2.2,guardMat,.36);
    guard.castShadow=false;
    for(const [x,y] of screws){
      const seat=add(new T.CylinderGeometry(2.35,1.5,1.1,20),nickel,bridge+x,deck+2,axis-y);
      for(const angle of [.3,Math.PI/2+.3]){
        const cut=box(seat.position.x,deck+2.58,seat.position.z,2.5,.12,.38,gasket);
        cut.rotation.y=angle;
      }
    }
    pickguard=new T.Group();
    for(const part of group.children.slice(guardStart))pickguard.add(part);
    group.add(pickguard);

    slab(rounded(15,62,6.5,bridge-148,axis),deck,5,nickel,.65);
    slab(rounded(76,83,3,bridge-8,axis),deck+.2,2.4,nickel,.7);
    for(const side of [-1,1])box(bridge-8,11,axis+side*40,76,6,1.1,nickel);
    const bridgeCoil=slab(rounded(16,65,7),deck+2.7,4.2,bakelite,.5);
    bridgeCoil.position.x=bridge-24;bridgeCoil.position.z=axis;bridgeCoil.rotation.y=.17;
    for(let i=0;i<6;i++)cyl(bridge-24+(i-2.5)*1.8,13,axis+(i-2.5)*10.4,1.65,.5,nickel);
    for(let i=0;i<3;i++){
      const barrel=cyl(bridge+(i-1)*1.4,14,axis+(i-1)*21,3.6,20,brass);
      barrel.rotation.x=Math.PI/2;
      box(bridge+12,12,axis+(i-1)*21,18,1.2,1.2,nickel);
    }
    slab(rounded(123,30,14,bridge-6,axis+87),deck+.25,1.6,nickel,.45);
    anchors.push(knob(bridge+36,axis+87,9.3));knob(bridge+1,axis+87,9.3);
    const jackCup=cyl(bridge+37,-15,axis+160,10.5,2.2,nickel);
    jackCup.rotation.x=Math.PI/2;
    const output=socket(bridge+37,-15,axis+162,1);
    anchors.push(output);
    box(bridge-45,8.1,axis+87,24,.35,2.1,gasket);
    box(bridge-49,13.4,axis+87,4,10,4,bakelite);
    for(let i=0;i<6;i++){
      const x=nut-37-i*23.9, dz=(i-2.5)*7.05;
      const z=axis+dz+2.4;
      cyl(x,7.05,z,5.75,.85,nickel);
      add(new T.CylinderGeometry(4.75,4.75,2,6),nickel,x,8.25,z);
      cyl(x,11.1,z,2.6,4.5,nickel);
      const gear=add(new T.SphereGeometry(1,14,10),nickel,x,-9.2,z);
      gear.scale.set(8.4,4.1,7.1);
      const stem=new T.Vector3(x-8.2,-7.3,z-20.1);
      line(new T.Vector3(x,-8,z-3.5),stem,1.75,nickel);
      const key=add(new T.SphereGeometry(1,20,12),nickel,stem.x+.8,stem.y,stem.z-3.8);
      key.scale.set(8.5,4.2,4.9);key.rotation.y=-.26;
      const nutPoint=new T.Vector3(nut,14.65,axis+dz);
      const saddle=new T.Vector3(bridge+(Math.floor(i/2)-1)*1.4,17.6,axis+(i-2.5)*10.6);
      const r=.51-i*.067;
      line(nutPoint,saddle,r,nickel);
      const winding=new T.Vector3(x,11.6,axis+dz);
      if(i>=4){
        const guide=new T.Vector3(nut-61,10.1,axis+dz);
        line(nutPoint,guide,r,nickel);line(guide,winding,r,nickel);
      }else line(nutPoint,winding,r,nickel);
    }
    cyl(nut-61,8.4,axis+14,1.6,3.8,nickel);
    box(nut-61,10.8,axis+14,4.8,1.2,11,nickel);


  }
  return {group,pickguard,anchors,floor:new T.Box3().setFromObject(group).min.y};
}

