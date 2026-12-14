function makeCameras(e,points,size) {
 const {T,C}=e;
 const path=points.map(([x,z])=>new T.Vector3(x,1.66,z));
 const route=new T.CurvePath();
 path.slice(1).forEach((p,i)=>route.add(new T.LineCurve3(path[i],p)));
 const len=route.getLength();
 let angle=.59,pitch=.58,distance=Math.max(...size)*1.49,walk=false,t=0,playing=false;
 const look=new T.Vector3(),pos=new T.Vector3();
 const span=Math.max(...size);
 function update(dt){
  if(playing){t=Math.min(1,t+dt*2.0/len);if(t===1)playing=false}
  if(walk){
   const p=route.getPointAt(t),q=route.getPointAt(Math.min(1,t+Math.min(.11,6.5/len)));
   const prior=route.getPointAt(Math.max(0,t-.06));
   look.subVectors(q,p.distanceTo(q)>.35?p:prior).setY(0);
   if(look.lengthSq()<1e-5)look.set(0,0,-1);look.normalize();
   pos.copy(p);
   if(playing){const u=t*len;pos.y+=.038*Math.sin(u*10.8);pos.x+=.024*Math.cos(u*5.4);}
   look.multiplyScalar(7).add(pos);look.y=1.89;C.position.copy(pos);C.lookAt(look);
  }else{
   const d=distance*Math.max(1,.92/C.aspect);
   C.position.set(d*Math.cos(pitch)*Math.sin(angle),d*Math.sin(pitch)+1,d*Math.cos(pitch)*Math.cos(angle));
   C.lookAt(0,2.5,0);
  }
 }
 return {update, length:len,get progress(){return t},get playing(){return playing},
   orbit(){walk=playing=false},walk(){walk=true},seek(v){t=Math.max(0,Math.min(1,v));},
   toggle(){if(t>=1)t=0;playing=!playing;walk=true;},
   drag(x,y){if(!walk){angle-=x*.008;pitch=Math.max(.14,Math.min(1.42,pitch+y*.007));}},
   zoom(z){if(!walk)distance=Math.min(span*2.45,Math.max(span*.54,distance*z));}
 };
}
