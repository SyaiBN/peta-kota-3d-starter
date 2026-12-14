function makeBlock(e,b) {
 const {T,S,kit,box,pin,object,material,random,asphalt}=e;
 const [W,D]=b.size,[px,pz]=b.park.center,[pw,pd]=b.park.size;
 const opts={shadow:false}, cream=0xd1cbb1, edge=0x848d82, soil=0x65845f;
 const metal=0x303c3f, amber=material(0xb29573,{emissive:0xffbd75,emissiveIntensity:.08});
 const windowA=material(0x557079,{roughness:.38,metalness:.18});
 const colors=[0x638661,0x4f7656,0x718e62,0x456d55,0x82a067];
 // A bounded diorama, not an infinitely tiled map.
 box(0x55736e,0,-2.85,0,1000,.61,1000,opts);
 box(0x405353,0,-1.47,0,W+1.2,2.44,D+1.2);
 box(0x73827a,0,-.22,0,W+.40,.28,D+.40);
 box(0x9fa493,0,-.048,0,W-13,.25,D-13,opts);
 for(const f of [-1,1]){
   box(asphalt,0,-.039,f*(D/2-3.44),W, .215,6.72,opts);
   box(asphalt,f*(W/2-3.44),-.041,0,6.72,.215,D-13.43,opts);
   const z=f*(D/2-7.02),x=f*(W/2-7.02);
   box(cream,0,.101,z,W-13.65,.123,.32,opts);
   box(cream,x,.100,0,.34,.123,D-14.1,opts);
   for(let j=-(W-17)/2;j<(W-17)/2;j+=6.2)box(0xc4bfaa,j,.076,f*(D/2-3.58),2.08,.016,.085,opts);
   for(let j=-(D-17)/2;j<(D-17)/2;j+=6.2)box(0xc4bfaa,f*(W/2-3.58),.078,j,.085,.016,2.08,opts);
 }
 for(const x of [-W/2+9.0,W/2-9.0])for(let k=-3;k<=3;k++)
  box(0xe4d4b2,x,.077,D/2-3.4+k*.71,2.70,.018,.34,opts);
 const tile=material(0xb2afa0);
 for(let i=1;i<b.walk.length;i++){
  const [x,z]=b.walk[i-1],[u,v]=b.walk[i],dx=u-x,dz=v-z,L=Math.hypot(dx,dz);
  box(tile,(x+u)*.5,.101+i*.0006,(z+v)*.5,2.08,.11,L+.20,{shadow:false,yaw:Math.atan2(dx,dz)});
  for(let p=.75;p<L-.2;p+=.91)
   box(0x989b90,x+dx*p/L,.162,z+dz*p/L,2.03,.008,.018,{shadow:false,yaw:Math.atan2(dx,dz)});
 }
 // The park's entrance forecourt is tucked into the usable space north of the road.
 if(pz+pd*.5+10<D/2-7)box(0xb8ad95,px,.114,pz+pd*.5+5.3,pw*.77,.068,8.8,opts);
 if(pz+pd*.5+10<D/2-7)for(let i=0;i<10;i++)box(0xb0a890,px,.151,pz+pd*.5+1.35+i*.86,pw*.765,.006,.023,opts);
 box(edge,px,.12,pz,pw+.40,.16,pd+.40,opts);
 box(soil,px,.166,pz,pw,.14,pd,opts);
 // Keep the path visible where it crosses the park by giving it a thin topping.
 for(let i=1;i<b.walk.length;i++){
  const [x,z]=b.walk[i-1],[u,v]=b.walk[i],L=Math.hypot(u-x,v-z);
  if(Math.abs((x+u)/2-px)<=pw/2+1.0 && Math.abs((z+v)/2-pz)<=pd/2+1.0)
   box(0xc5bba6,(x+u)/2,.247,(z+v)/2,2.02,.039,L+.18,{shadow:false,yaw:Math.atan2(u-x,v-z)});
 }
 const inRoute=(x,z,r)=>b.walk.slice(1).some(([u,v],i)=>{
  const [a,c]=b.walk[i],dx=u-a,dz=v-c,f=Math.max(0,Math.min(1,((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a-dx*f,z-c-dz*f)<r;
 });
 function tree(x,z,h){
   if(inRoute(x,z,1.65))return;
   pin(0x645348,x,h*.39,z,.13,h*.76,.14);
   for(let k=0;k<8;k++){
    const a=k*2.399+random()*.8,r=h*(.11+.13*random());
    object(kit.ball,colors[k%5],x+r*Math.cos(a),h*(.61+.33*random()),z+r*Math.sin(a),h*.26,h*.23,h*.25,{yaw:a});
   }
 }
 function light(x,z,h,sign=1){
   if(inRoute(x,z,1.16))return;
   pin(0x535b56,x,.22,z,.19,.39,.19);pin(metal,x,h/2,z,.055,h,.055);
   box(metal,x+.27*sign,h,z,.62,.077,.095);box(metal,x+.55*sign,h-.035,z,.37,.11,.29);box(amber,x+.55*sign,h-.10,z,.28,.041,.22,opts);
   const halo=new T.PointLight(0xffb965,0,10,2);halo.position.set(x+.55*sign,h-.33,z);S.add(halo);halo.userData.practical=true;
 }
 for(const k of [-1,1]){
  const x=px+k*pw*.27,z=pz+pd*.5+6.07;
  if(!inRoute(x,z,2.12)&&z<D/2-8&&!b.buildings.some(h=>Math.abs(x-h.center[0])<h.size[0]/2+2.2&&Math.abs(z-h.center[1])<h.size[1]/2+1.1)){
    box(0x9c8c73,x,.337,z,4.06,.43,1.76);box(0x6c7455,x,.558,z,3.83,.17,1.57);
    for(let j=-2;j<=2;j++)object(kit.ball,colors[j+2],x+j*.65,.84,z,.44,.38,.46);
  }
 }
 for(const [x,z,h] of [[-.39,-.35,5.9],[.34,-.30,6.3],[-.28,.34,6.1],[.35,.36,5.6],[.01,.38,4.8],[-.22,-.32,4.4]])tree(px+x*pw,pz+z*pd,h);
 for(const [x,z] of [[-.38,.21],[.32,.18],[-.19,-.16],[.43,-.13]])light(px+x*pw,pz+z*pd,3.20);
 for(const x of [-W*.36,-W*.13,W*.31])light(x,D/2-8.25,4.0,-1);
 function bench(x,z,rot){
  if(inRoute(x,z,1.25))return;
  for(const n of [-.69,.69]){
   const U=x+Math.cos(rot)*n,V=z-Math.sin(rot)*n;
   box(metal,U,.283,V,.10,.40,.39,{yaw:rot});
  }
  box(0x83543c,x,.503,z,1.65,.105,.49,{yaw:rot});box(0x77533c,x-.17*Math.sin(rot),.83,z-.17*Math.cos(rot),1.65,.26,.075,{yaw:rot});
 }
 for(const s of [-1,1])for(const n of [-.22,.22])bench(px+n*pw,pz+s*pd*.23,0);
 const bz=pz+pd*.28,bx=px+pw*.16;
 if(!inRoute(bx,bz,2.5)){
   pin(0x9b9f90,bx,.29,bz,1.73,.30,1.73);pin(0x5b8783,bx,.45,bz,1.48,.026,1.48,opts);
   pin(cream,bx,.61,bz,.25,.34,.25);pin(amber,bx,.81,bz,.11,.14,.11,opts);
 }
 function letter(str){
   const c=document.createElement('canvas');c.width=512;c.height=96;
   const ctx=c.getContext('2d');ctx.fillStyle='#234b4b';ctx.fillRect(0,0,512,96);
   ctx.strokeStyle='#b9b497';ctx.lineWidth=2;ctx.strokeRect(5,5,502,86);
   ctx.font='600 38px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f0d8a4';ctx.fillText(str,256,49,470);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return new T.MeshStandardMaterial({map:tex,roughness:.66});
 }
 function house(h,index) {
   const [x,z]=h.center,[w,d]=h.size,H=h.floors*3.25+.45;
   const wall=material(h.wall),roof=material(h.roof);
   box(0x727872,x,.23,z,w+.29,.32,d+.29);
   box(wall,x,H*.50+.16,z,w,H,d);
   box(cream,x,H+.19,z,w+.36,.23,d+.36);
   if(h.kind==='tile'){
    const rise=Math.min(2.8,w*.19);
    object(kit.hip,roof,x,H+.30+rise/2,z,w+.69,rise,d+.73);
    box(roof,x,H+rise+.34,z,w*.20,.11,d*.275);
   }else{
    box(roof,x,H+.38,z,w+.39,.23,d+.41);
    for(const s of [-1,1]){
     box(wall,x,H+.55,z+s*(d/2-.08),w,.46,.22);
     box(wall,x+s*(w/2-.08),H+.55,z,.22,.46,d);
    }
    box(0x677779,x-w*.17,H+.79,z+d*.23,w*.25,.78,d*.19);
   }
   for(let floor=0;floor<h.floors;floor++){
    const Y=1.89+3.25*floor;
    const n=Math.max(2,Math.floor(w/2.12));
    for(let j=0;j<n;j++){
     const X=x+(j+.5)*w/n-w*.5;
     for(const s of [-1,1]){
      const Z=z+s*(d*.5+.031), glass=(j+floor+index)%3===0?amber:windowA;
      box(cream,X,Y,Z,w/n*.67,1.76,.10,opts);
      box(glass,X,Y+.04,Z+s*.067,w/n*.53,1.45,.066,opts);
      box(metal,X,Y+.04,Z+s*.105,.045,1.42,.035,opts);
      box(cream,X,Y-.89,Z+s*.144,w/n*.71,.095,.24,opts);
     }
    }
    for(const s of [-1,1]){
     const X=x+s*(w*.5+.031),n=Math.max(2,Math.round(d/2.47));
     for(let j=0;j<n;j++){
      const Z=z+(j+.5)*d/n-d*.5;
      box(cream,X,Y,Z,.10,1.61,d/n*.64,opts);
      box((j+floor)%4===0?amber:windowA,X+s*.068,Y+.04,Z,.056,1.36,d/n*.51,opts);
     }
    }
   }
   box(metal,x,1.30,z+d/2+.091,1.27,2.12,.17,opts);
   box(0x6e7566,x,.164,z+d/2+.72,w*.52,.13,1.44);
   const sign=new T.Mesh(new T.PlaneGeometry(Math.min(w*.75,6.2),1.10),letter(h.name));
   sign.position.set(x,2.78,z+d/2+.102);S.add(sign);sign.receiveShadow=true;
   if(index%2===0) box(roof,x,2.25,z+d/2+.43,w*.68,.12,1.05);
 }
 b.buildings.forEach(house);
 // Group repeated static meshes by geometry, finish, and shadow policy.
 const groups=new Map;
 S.children.filter(o=>o.isMesh&&o.material!==asphalt&&o.geometry!==undefined).forEach(o=>{
   if(o.material.map)return;
   const k=[o.geometry.id,o.material.id,o.castShadow].join('/');
   if(!groups.has(k))groups.set(k,[]);
   groups.get(k).push(o);
 });
 for(const list of groups.values()){
   if(list.length<4)continue;
   const a=list[0], mesh=new T.InstancedMesh(a.geometry,a.material,list.length);
   mesh.castShadow=a.castShadow;mesh.receiveShadow=true;
   list.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix);S.remove(o);});
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();S.add(mesh);
 }
 e.R.shadowMap.needsUpdate=true;
 return {practicals:S.children.filter(o=>o.userData.practical)};
}
