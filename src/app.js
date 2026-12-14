(() => {
 const $=id=>document.getElementById(id);
 const stats=$('stats'), q=new URLSearchParams(location.search), testing=q.has('qa');
 let canvas=$('scene'),engine,cameras,weather,world;
 try {
  const d=validateBlock(JSON.parse($('block-data').textContent));
  $('name').textContent=d.name;$('description').textContent=d.description;
  engine=makeEngine(canvas,d);world=makeBlock(engine,d);
  cameras=makeCameras(engine,d.walk,d.size);weather=makeWeather(engine);
  engine.resize();
  $('route-meters').textContent=Math.round(cameras.length)+" m";
 }catch(err){$('failure').hidden=false;$('failure-detail').textContent=err.message;document.body.dataset.ready='no';return;}
 const pressed=(id,val)=>$(id).setAttribute('aria-pressed',String(val));
 let walk=false,rain=false,night=false,dirty=true,adapt=1;
 function setWalk(on){walk=on;$('route-panel').hidden=!on;pressed('orbit',!on);pressed('walk',on);if(on)cameras.walk();else cameras.orbit();dirty=true;}
 $('orbit').onclick=()=>setWalk(false);
 $('walk').onclick=()=>setWalk(true);
 $('night').onclick=()=>{night=!night;weather.setNight(night);pressed('night',night);adapt=2.0;dirty=true;};
 $('rain').onclick=()=>{rain=!rain;weather.setRain(rain);pressed('rain',rain);adapt=2.0;dirty=true;};
 $('play').onclick=()=>{cameras.toggle();dirty=true;};
 const input=$('progress');input.oninput=()=>{cameras.seek(Number(input.value)/1000);dirty=true;};
 $('plus').onclick=()=>{cameras.zoom(.83);dirty=true;};$('minus').onclick=()=>{cameras.zoom(1.20);dirty=true;};
 const pointers=new Map;
 const gap=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y);};
 canvas.onpointerdown=ev=>{canvas.setPointerCapture(ev.pointerId);pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=ev=>pointers.delete(ev.pointerId);
 canvas.onpointermove=ev=>{
  const p=pointers.get(ev.pointerId);if(!p)return;
  const d=pointers.size===2?gap():0;
  pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
  if(d>0&&gap()>0)cameras.zoom(d/gap());else cameras.drag(ev.clientX-p.x,ev.clientY-p.y);
  dirty=true;
 };
 canvas.onwheel=ev=>{ev.preventDefault();cameras.zoom(Math.exp(ev.deltaY*.0009));dirty=true;};
 canvas.onkeydown=ev=>{const keys={ArrowLeft:[-18,0],ArrowRight:[18,0],ArrowUp:[0,18],ArrowDown:[0,-18]};
  if(keys[ev.key]){ev.preventDefault();cameras.drag(...keys[ev.key]);dirty=true;}
 };
 window.addEventListener('resize',()=>{engine.resize();dirty=true;});
 canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();$('failure-detail').textContent='Konteks grafis terputus. Buka ulang file untuk mencoba lagi.';$('failure').hidden=false;});
 let last=performance.now();
 const frame=(dt)=>{
  cameras.update(dt);weather.update(dt,engine.C);
  world.practicals.forEach(l=>l.intensity=night?24:0);
  if(walk){
   input.value=Math.round(cameras.progress*1000);
   $('play').textContent=cameras.playing?'Jeda':cameras.progress===1?'Ulang':'Mulai';
  }
  engine.R.render(engine.S,engine.C);
 };
 frame(0);document.body.dataset.ready='yes';
 if(testing){
   const gl=engine.R.getContext();
   const capture=()=>{
     const data=new Uint8Array(4),x=engine.R.domElement.width/2|0,y=engine.R.domElement.height/2|0;
     gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,data);
     return [...data];
   };
   const before=capture();$('walk').click();input.value='520';input.dispatchEvent(new Event('input'));$('rain').click();$('night').click();
   for(let i=0;i<24;i++)frame(.075);
   const target=cameras.progress, after=capture(), eye=engine.C.position.toArray();
   $('play').click();frame(.12);
   const moving=cameras.progress>target;$('play').click();$('orbit').click();frame(.06);
   const good=before[3]===255&&after[3]===255&&before.slice(0,3).some((v,i)=>Math.abs(v-after[i])>4)&&engine.wet.value>.9&&eye[1]>=1.6&&eye[1]<=1.73&&target===.52&&moving&&$('route-panel').hidden&&gl.getError()===gl.NO_ERROR&&!engine.R.info.programs.some(p=>p.diagnostics?.runnable===false);
   document.body.dataset.qa=good?'pass':'fail';stats.textContent=JSON.stringify({before,after,wet:engine.wet.value,eye,target,moving,draws:engine.R.info.render.calls,webgl:gl.getParameter(gl.VERSION)});
 }
 if(q.has('night'))$('night').click();if(q.has('rain'))$('rain').click();
 if(q.has('walk')){setWalk(true);cameras.seek(.82);}
 function tick(now){
   const dt=Math.min(.060,Math.max(0,(now-last)/1000));last=now;
   if(!document.hidden&&(dirty||adapt>0||rain||cameras.playing)){
     adapt=Math.max(0,adapt-dt);frame(dt);dirty=false;
   }
   requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
})();
