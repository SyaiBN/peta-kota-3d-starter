const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {validateBlock}=require('../src/config.js');
const map=require('../src/block.json');
const clone=()=>structuredClone(map);
assert.equal(validateBlock(clone()).buildings.length,8);
const alt=clone();alt.buildings[0].floors=3;alt.buildings[0].wall='#7e9c97';alt.walk.push([16,0]);assert.equal(validateBlock(alt).walk.length,10);
for (const [edit,msg] of [
  [m=>m.buildings[0].floors=0,/Bangunan/],
  [m=>m.buildings[0].center=[100,100],/Bangunan/],
  [m=>m.buildings[1].center=m.buildings[0].center,/bertumpuk/],
  [m=>m.walk[1]=m.walk[0],/bertumpuk/],
  [m=>m.walk[1]=m.buildings[0].center,/melewati/],
  [m=>m.walk.push([96,0]),/batas/]
]){const d=clone();edit(d);assert.throws(()=>validateBlock(d),msg);}
const template=fs.readFileSync(path.resolve(__dirname,'../dist/Blok-Kenari.html'),'utf8');
assert(!/src\s*=\s*["']https?:\/\//i.test(template));
assert(!/(Al-A’zhom|Tangerang|chatgpt\.site|openstreetmap\.org|BEGIN.*PRIVATE KEY)/i.test(template));
assert.match(template,/application\/json/);
assert(!template.includes('<!-- EMBED -->'));
console.log('Valid demo and edit; six rejected invalid setups; standalone HTML contains no private project or remote sources.');
