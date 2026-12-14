// Generic extraction of the V9 effect: no civic lighting coordinates or textures.
function makeWeather(e) {
 const {T,S,wet,sky,sun,ambient,random,glow}=e;
 const geo=new T.InstancedBufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,1,0],3));
 const seeds=[];
 for(let i=0;i<960;i++)seeds.push(random()*32,random()*18,random()*32,random());
 geo.setAttribute('drop',new T.InstancedBufferAttribute(new Float32Array(seeds),4));geo.instanceCount=960;
 const uniforms={strength:wet,eye:{value:new T.Vector3()},clock:{value:0}};
 const m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:`
 attribute vec4 drop; uniform vec3 eye; uniform float clock; varying float dim;
 void main(){
   float h=mod(drop.y-clock*(12.+7.*drop.w),18.);
   vec2 v=mod(drop.xz-eye.xz+16.+vec2(.20,.07)*h,32.)-16.;
   float trail=position.y*(.17+.35*drop.w);
   vec3 p=eye+vec3(v.x+trail*.20,h-7.+trail,v.y+trail*.07);
   dim=(1.-smoothstep(10.,22.,length(p-eye)))*smoothstep(.9,4.,length(p-eye))*(.46+.53*drop.w);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,fragmentShader:`
 uniform float strength; varying float dim;
 void main(){gl_FragColor=vec4(.70,.82,.93,.46*strength*dim);}
 `});
 const lines=new T.LineSegments(geo,m);lines.frustumCulled=false;lines.visible=false;S.add(lines);
 const day=new T.Color(0xabc5c7),night=new T.Color(0x172b46),storm=new T.Color(0x728e9d),warm=new T.Color(0xffe3af),blue=new T.Color(0x90a9ff);
 let state=0,target=0,nightness=0,nightTarget=0,t=0;
 return {setRain:on=>{target=+on},setNight:on=>{nightTarget=+on},
 update(dt,camera){
   t+=dt;
   const lr=1-Math.exp(-dt*4.2);
   state+=(target-state)*lr;nightness+=(nightTarget-nightness)*lr;wet.value=state;
   sky.value.copy(day).lerp(storm,state*.64).lerp(night,nightness);
   S.background.copy(sky.value);S.fog.color.copy(sky.value);S.fog.near=94-39*state;
   sun.intensity=(3.15+(0.56-3.15)*nightness)*(1-.43*state);sun.color.copy(warm).lerp(blue,nightness);
   ambient.intensity=(2.0-1.35*nightness)*(1-.18*state);
   for(const mat of glow)mat.emissiveIntensity=.06+1.85*nightness+.18*state;
   uniforms.eye.value.copy(camera.position);uniforms.clock.value=t;
   lines.visible=state>.012 && camera.position.y<38;
 }};
}
