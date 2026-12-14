const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const fromEnv=(pkg,key)=>process.env[key]?require(process.env[key]):require(pkg);
const {parseHTML}=fromEnv('linkedom','DOM_MODULE');
const cv=fromEnv('@napi-rs/canvas','CANVAS_MODULE');
const source=fs.readFileSync(process.argv[2]||'dist/Blok-Kenari.html','utf8');
const w=+process.env.W||1100,h=+process.env.H||740,query=process.env.QUERY??'?qa';
const output=process.env.OUT||'';
(async()=>{
 const {createWebGL2Context,WebGL2RenderingContext}=await import(process.env.GL_MODULE?pathToFileURL(process.env.GL_MODULE).href:'webgl-node');
 const ctx=createWebGL2Context(w,h,{samples:4}),gl=ctx.gl;
 const org=gl.texSubImage2D.bind(gl);
 gl.texSubImage2D=(...a)=>{
   const [target,l,x,y,f,t,i]=a;if(a.length!==7||!i?.width||!i?.height||t!==gl.UNSIGNED_BYTE)return org(...a);
   let C=i.getContext?i:cv.createCanvas(i.width,i.height),g=C.getContext('2d');if(C!==i)g.drawImage(i,0,0);
   const data=g.getImageData(0,0,i.width,i.height).data,n=f===gl.RGB?3:4,buf=new Uint8Array(i.width*i.height*n);
   for(let j=0;j<i.height;j++){
     const k=(gl._unpackFlipY?i.height-1-j:j)*i.width;
     if(n===4&&!gl._unpackPremultiplyAlpha){buf.set(data.subarray(k*4,(k+i.width)*4),j*i.width*4);continue;}
     for(let x=0;x<i.width;x++){const v=(k+x)*4,d=(j*i.width+x)*n;
       for(let q=0;q<3;q++)buf[d+q]=Math.round(data[v+q]*(gl._unpackPremultiplyAlpha?data[v+3]/255:1));
       if(n===4)buf[d+3]=data[v+3];
     }
   }
   return org(target,l,x,y,i.width,i.height,f,t,buf);
 };
 const scripts=[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 const {document,window}=parseHTML(source.replace(/<script>[\s\S]*?<\/script>/g,''));
 const canvas=document.getElementById('scene');
 Object.defineProperties(canvas,{clientWidth:{value:w},clientHeight:{value:h}});
 const create=document.createElement.bind(document);
 document.createElement=n=>n==='canvas'?cv.createCanvas(40,40):create(n);
 global.document=document;
 let time=0;const msgs=[];
 const E={document,devicePixelRatio:1,WebGL2RenderingContext,location:{search:query},URLSearchParams,Event:window.Event,
   console:{warn(){},log(){},error(...args){msgs.push(args.join(' '))}},
   performance:{now:()=>time},requestAnimationFrame:f=>{E.handle=f;},addEventListener(){}};
 E.window=E;vm.createContext(E);
 vm.runInContext(scripts[0],E,{filename:'vendor/three.min.js'});
 E.THREE.WebGLRenderer=class extends E.THREE.WebGLRenderer{
  constructor(o){super({...o,canvas:ctx.canvas,context:gl});E.renderer=this;}
 };
 scripts.slice(1).forEach((s,i)=>vm.runInContext(s,E,{filename:'bundle-part-'+i+'.js'}));
 assert.equal(document.body.dataset.ready,'yes',document.getElementById('failure-detail').textContent);
 if(query.includes('qa')){console.log(document.getElementById('stats').textContent);assert.equal(document.body.dataset.qa,'pass');}
 if(output){
   for(let j=0;j<22;j++)if(E.handle)E.handle(time+=40);
   gl.finish();const pixels=new Uint8Array(w*h*4);
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
   const C=cv.createCanvas(w,h),g=C.getContext('2d'),data=g.createImageData(w,h);
   for(let y=0;y<h;y++)data.data.set(pixels.subarray((h-y-1)*w*4,(h-y)*w*4),y*w*4);
   g.putImageData(data,0,0);fs.writeFileSync(output,C.toBuffer('image/png'));
 }
 assert.equal(gl.getError(),0);assert.deepEqual(msgs,[]);
})().catch(e=>{console.error(e);process.exitCode=1;});
