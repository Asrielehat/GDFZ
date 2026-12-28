import assert from 'node:assert/strict';
import {stops,ground,move,placePlayer,zone,cameraBlocked} from '../walk/world.js';
const h=[.206,4.046,7.886,11.726];
let person={},steps=0;
const call=s=>{placePlayer(person,Array.isArray(s)?s:stops.find(t=>t[0]===s))};
function walk(x,y,z){
  const times=Math.ceil(Math.hypot(x-person.x,y-person.y)/.0635);
  const dx=(x-person.x)/times,dy=(y-person.y)/times;
  for(let i=0;i<times;i++){
    const x0=person.x,y0=person.y;
    move(person,dx,dy,.017);
    assert(Math.abs(person.x-x0-dx)<.002&&Math.abs(person.y-y0-dy)<.002,
      'Blocked '+[person.x,person.y,person.z]+' towards '+[x,y,z]);
    steps++;
  }
  if(z!=null)assert(Math.abs(person.z-z)<.018,'floor '+[x,y,person.z,z]);
}
call('艺术楼');walk(73.1,-36.44,h[0]);walk(102.128,-36.44);
for(let i=0;i<3;i++){
  walk(102.128,-44.748,h[i]+1.92);walk(105.072,-44.748);walk(105.072,-36.44,h[i+1]);walk(102.128,-36.44);
}
for(let i=3;i>=0;i--){
  for(const x of [90.7,70.9]){
    walk(x,-36.44,h[i]);walk(x,-45.57,h[i]);
    assert(zone(x,-45.57,person.z).includes((i+1)+'F'));
    walk(x,-36.44,h[i]);
  }
  if(i){
    walk(105.072,-36.44,h[i]);walk(105.072,-44.748,h[i]-1.92);
    walk(102.128,-44.748);walk(102.128,-36.44,h[i-1]);
  }
}
for(const s of stops){
  const [name,x,y,,height=0]=s;
  const z=ground(x,y,height);
  assert(z>=0&&Math.abs(z-height)<.375,'Bad stop '+s);
  assert(!cameraBlocked(x,y,z+1.613),'Head space '+name);
}
call(['街边通道',53,-61,0]);walk(53,-14);
call('思源苑');walk(64.647,21.5,.133);walk(45.154,21.53,.135);
walk(41.53,18.179);walk(35.861,8.785);walk(27,5.787);walk(15.844,7.628);
call('观鱼台');walk(64.66,21.495);walk(70.499,22.636);walk(77.48,24.24);
call('思源苑');
for(const point of [[43.945,15.22],[41.94,9.632],[37.7,1.48],[45.6,1.44],[53,1.849],
  [59.1,4.163],[63.4,8.192],[64.848,16.754],[64.724,24.515],[61.278,32.981],
  [58.345,37.5],[54.584,39.438],[47.54,39.78],[43.718,35.669],[43.21,30.082],[44.274,26.81],
  [45.484,21.51]])walk(...point);
assert.equal(ground(51.6,17.1),-1);
assert.equal(ground(52,12),.352);
assert(!cameraBlocked(52,12,2.15));
call('思源苑');
walk(64.647,21.5,.133);walk(64.171,12.42);walk(53.29,12.42,.352);
for(let i=0;i<=20;i++){
  const angle=i*Math.PI/10;
  walk(53.29+1.32*Math.cos(angle),12.42+1.32*Math.sin(angle),.352);
}
walk(64.171,12.42);walk(64.647,21.5,.133);
call('小礼堂');walk(90.7,-48.314);walk(98.403,-48.314);walk(98.403,-51.111,.746);
console.log(stops.length,'stops clear, east building, auditorium, 6 flights up/down, 8 rooms, covered lane OK.',steps,'walk samples');
