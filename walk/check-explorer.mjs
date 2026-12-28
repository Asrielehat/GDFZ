import assert from 'node:assert/strict';
import {explorer} from './explorer-v36.js';
import {lunchRace} from '../server/lunch-v36.mjs';
import {core,roomAt} from './world-v28-atrium.js';
import {writeFileSync} from 'node:fs';
const won=new Set(),storage={getItem(){return this.v},setItem(k,v){this.v=v}};
const start=()=>explorer(k=>won.add(k),storage);
let journal=start(),t=0;
function step(x,y,m=600,rain=false,z=.14){
 journal.sample(t+=1000,m,{x,y,z},roomAt(x,y,z),core(x,y,z),rain)
}
step(0,-70,448);step(0,-68,449);assert(!won.has('late'));
step(0,-70,453);step(0,-68,453);
for(let i=0;i<300;i++)step(0,-58,510,true);
assert(!won.has('rain'));step(0,-58);step(0,-58,510,true);assert(!won.has('rain'));
for(let i=0;i<300;i++)step(0,-58,510,true);
for(let i=0;i<600;i++)step(-103,-17.65,160);
step(-91.4,-17.65,160);assert(!won.has('backrow'));
for(let i=0;i<600;i++)step(-91.4,-17.65,160);
for(let k=0;k<6;k++)step(146,-9,550,false,.105+3.55*k);
assert(!won.has('warden'));journal.reset();journal=start();
for(let k=0;k<6;k++)step(132,53,550,false,.105+3.55*k);
for(let i=0;i<=240;i++){
 const a=2*Math.PI*i/240;
 step(-20+142*Math.cos(a),40+96*Math.sin(a),1380)
}
function lap(){
 for(let i=0;i<=240;i++){
  const a=i*Math.PI/120,u=35*Math.cos(a),v=35*Math.sin(a)+51*Math.max(-1,Math.min(1,Math.sin(a)*4));
  const b=24*Math.PI/180;
  step(-176+u*Math.cos(b)+v*Math.sin(b),170-u*Math.sin(b)+v*Math.cos(b))
 }
}
for(let i=0;i<9;i++)lap();
assert(!won.has('runner'));journal.reset();journal=start();lap();
journal.reset();storage.v=JSON.stringify({total:359999});journal=start();step(0,0);assert(!won.has('graduate'));step(0,0);
const file='model_detail/v36_hide/temp/lunch-test.txt';
writeFileSync(file,'');
const race=lunchRace(file),a={x:-3,y:120,z:.14},b={...a,y:121},noon=Date.UTC(2026,1,1,4);
assert(!race(a,b,noon-1));assert(!race(b,b,noon));assert(!race({...a,y:100},b,noon));
assert(race(a,b,noon));assert(!race(a,b,noon+1));assert(!lunchRace(file)(a,b,noon+2));assert(race(a,b,noon+86400000));
assert.deepEqual(won,new Set(['late','rain','study','backrow','warden','nightwalk','runner','graduate']));
console.log('All nine triggers passed');