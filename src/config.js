// The scene has no coordinates or assets from a real city.
function validateBlock(b) {
  const fail = msg => { throw new Error(msg); };
  const pt = a => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite);
  const size = a => pt(a) && a.every(n => n > 0);
  const hex = x => typeof x === "string" && /^#[0-9a-f]{6}$/i.test(x);
  if (!b || !b.name || !size(b.size) || b.size.some(n => n < 30 || n > 500) || !Number.isInteger(b.seed)) fail("Nama, ukuran blok, atau seed tidak valid.");
  const within = (p, w = [0,0]) => pt(p) && p.every((n,i) => Math.abs(n) + w[i]/2 <= b.size[i]/2);
  const rect = h => within(h.center,h.size);
  if (!b.park || !size(b.park.size) || !rect(b.park)) fail("Taman di luar batas blok.");
  if (!Array.isArray(b.buildings) || b.buildings.length < 1 || b.buildings.length > 120) fail("Isi 1–120 bangunan.");
  const overlaps = (a,c) => a.center.every((n,i) => Math.abs(n-c.center[i]) < (a.size[i]+c.size[i])/2-.01);
  b.buildings.forEach((h,i) => {
    if (!h.name || !size(h.size) || !rect(h) || !Number.isInteger(h.floors) || h.floors<1 || h.floors>14 || !hex(h.roof)||!hex(h.wall)|| !["flat","tile"].includes(h.kind)) fail("Bangunan tidak valid: "+i);
    if (overlaps(h,b.park) || b.buildings.slice(0,i).some(g=>overlaps(h,g))) fail("Tapak bertumpuk: "+h.name);
  });
  if (!Array.isArray(b.walk) || b.walk.length<2 || b.walk.length>150 || b.walk.some(p=>!within(p))) fail("Rute harus berisi 2–150 titik dalam batas blok.");
  for(let i=1;i<b.walk.length;i++){
    const a=b.walk[i-1],p=b.walk[i],d=Math.hypot(p[0]-a[0],p[1]-a[1]);
    if(d<.2) fail("Ada titik rute yang bertumpuk.");
    for(let t=0;t<=1;t+=1/Math.max(2,Math.ceil(d/.33))){
      const x=a[0]+(p[0]-a[0])*t,z=a[1]+(p[1]-a[1])*t;
      if(b.buildings.some(g=>Math.abs(x-g.center[0])<g.size[0]/2+.15 && Math.abs(z-g.center[1])<g.size[1]/2+.15))fail("Rute melewati bangunan.");
    }
  }
  return b;
}
if(typeof module!=="undefined")module.exports={validateBlock};
