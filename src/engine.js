// Adapter for Three.js r160: lighting, reusable primitives, shadows, and world-space asphalt.
function makeEngine(canvas, data) {
  const T=THREE, S=new T.Scene, C=new T.PerspectiveCamera(42,1,.20,420);
  const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});
  R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.10;
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
  const ambient=new T.HemisphereLight(0xcbdcec,0xb3a489,2.05);
  const sun=new T.DirectionalLight(0xffe3ad,3.05); sun.position.set(-40,68,29);sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536); const span=Math.max(...data.size)*.70;
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.4,far:203});sun.shadow.normalBias=.026;sun.shadow.bias=-.00016;
  S.add(sun,sun.target,ambient);
  S.background=new T.Color(0x9fbfc1);S.fog=new T.Fog(0x9fbfc1,95,242);
  let state=(data.seed>>>0)||1;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const kit={box:new T.BoxGeometry(1,1,1),ball:new T.IcosahedronGeometry(1,2),pin:new T.CylinderGeometry(1,1,1,12),hip:new T.CylinderGeometry(.26,.708,1,4,1).rotateY(Math.PI/4)};
  const mats=new Map, glow=new Set, wet={value:0}, sky={value:new T.Color(0x9fbfc1)};
  function material(color,options={}) {
    const key=String(color)+JSON.stringify(options);
    if(!mats.has(key)){
      const m=new T.MeshStandardMaterial({color,roughness:.84,...options});
      mats.set(key,m);if(options.emissive)glow.add(m);
    }
    return mats.get(key);
  }
  function object(geometry,color,x,y,z,w,h,d,opts={}) {
    const m=color?.isMaterial?color:material(color,opts.material);
    const o=new T.Mesh(geometry,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=opts.yaw??0;
    o.castShadow=opts.shadow!==false;o.receiveShadow=true;S.add(o);return o;
  }
  const box=(...a)=>object(kit.box,...a), pin=(...a)=>object(kit.pin,...a);
  const asphalt=material(0x565961);
  asphalt.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{wetness:wet,skyTone:sky});
    s.vertexShader='varying vec3 streetPos;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nstreetPos=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='uniform float wetness; uniform vec3 skyTone; varying vec3 streetPos;\n'+s.fragmentShader
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        vec2 p=streetPos.xz;
        float puddle=smoothstep(.2,.84,.53*sin(p.x*.47+p.y*.71)+.33*cos(p.x*.91-p.y*.53));
        roughnessFactor=mix(roughnessFactor,mix(.71,.18,puddle),wetness);`)
      .replace('#include <opaque_fragment>',`
        float fr=pow(1.-clamp(normalize(cameraPosition-streetPos).y,0.,1.),2.5);
        float grain=fract(sin(dot(floor(streetPos.xz*80.),vec2(12.9898,78.233)))*43758.5453);
        outgoingLight *= .91+grain*.11;
        outgoingLight=mix(outgoingLight,outgoingLight*(.79-puddle*.21)+skyTone*(.09+.20*puddle)*fr,wetness);
        #include <opaque_fragment>`);
  };
  asphalt.customProgramCacheKey=()=> "street-wet-v1";
  const resize=()=>{
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    R.setPixelRatio(Math.min(devicePixelRatio||1,1.6));R.setSize(w,h,false); C.aspect=w/h;C.updateProjectionMatrix();
  };
  return {T,S,C,R,ambient,sun,kit,random,object,box,pin,material,glow,wet,sky,asphalt,resize};
}
