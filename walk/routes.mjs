import assert from 'node:assert/strict';
import layout from '../.work/layout.json' with {type:'json'};
import {move,ground,stops,placePlayer,roomAt,zone} from './world.js';

const target=name=>stops.find(s=>s[0]===name);
const close=(v,to,label,margin=.006)=>assert.ok(Math.abs(v-to)<margin,label+' ('+v+', expected '+to+')');
for(const stop of stops){
  const p={};
  placePlayer(p,stop);
  if(stop[6])close(p.z,stop[4],stop[0]);
  if(stop[6]===false)assert.ok(zone(p.x,p.y,p.z).endsWith('入口'),stop[0]);
}

// Walk a route using local coordinates and real time steps, including rotated buildings.
function visit(b,stop){
  const p={},c=Math.cos(b.a),s=Math.sin(b.a);
  placePlayer(p,stop);
  function walkTo(u,v,height,speed=5){
    const X=b.x+c*u-s*v,Y=b.y+s*u+c*v;
    const dx=X-p.x,dy=Y-p.y,n=Math.ceil(Math.hypot(dx,dy)*60/speed);
    for(let i=0;i<n;i++)move(p,dx/n,dy/n,1/60);
    const label=b.name+' at '+u+','+v;
    close(p.x,X,label+' x');close(p.y,Y,label+' y');
    if(height!=null)close(p.z,height,label+' z');
    assert.equal(p.air,false,label);
  }
  return {p,walkTo};
}
for(const b of layout.zones.filter(b=>['gym','food'].includes(b.kind))){
  const {p,walkTo}=visit(b,target(b.name));
  const [z1,z2,z3]=b.levels,u=b.w/2-2.75,v=u-4.32;
  const door=-b.d/2,landing=(z2-z1)*1.05+1;
  walkTo(0,door+2.5,z1);
  walkTo(u,door+2.5,z1);
  walkTo(u,landing,z2);
  walkTo(v,landing,z2);
  walkTo(v,-landing,z3);
  assert.equal(roomAt(p.x,p.y,p.z).level,2);
  walkTo(v,landing,z2,8);
  walkTo(u,landing,z2);
  walkTo(u,door+2.5,z1,8);
  walkTo(0,door+2.5,z1);
  walkTo(0,door-5);
  assert.equal(roomAt(p.x,p.y,p.z),null);
  console.log(b.name,'entry, both stairs up and down, exit OK');
}
{
  const hall=layout.zones.find(b=>b.kind==='hall');
  const {p,walkTo}=visit(hall,target(hall.name));
  walkTo(0,-21,3.94);
  walkTo(0,9.96,.14);
  walkTo(11.94,9.96,.14);
  walkTo(11.94,12.82,1.04);
  assert.match(zone(p.x,p.y,p.z),/舞台/);
  walkTo(11.94,9.96,.14);
  walkTo(0,9.96,.14);
  walkTo(0,-38);
  console.log('Hall steps, foyer, aisle, stage and exit OK');
}
for(const b of layout.zones.filter(b=>b.kind==='dorm')){
  for(const side of [-1,1]){
    for(const x of [5.3,9.9,14.5,19.1]){
      const u=x*side;
      const {p,walkTo}=visit(b,['',b.x+Math.cos(b.a)*u,b.y-Math.cos(b.a)*5.95]);
      walkTo(u,3.15,.105);
      assert.equal(roomAt(p.x,p.y,p.z).kind,'dorm');
      walkTo(u,-5.95);
      assert.equal(roomAt(p.x,p.y,p.z),null);
    }
  }
}
console.log('Both wings of dorm A and B, rooms and washrooms OK');
function jumpAt(stop,secondPress=false){
  const p={};
  placePlayer(p,stop);
  const start=p.z;
  let high=0;
  for(let t=0;t<60;t++){
    move(p,0,0,1/60,t===0||(t===18&&secondPress));
    if(t===14)assert.ok(p.air);
    high=Math.max(high,p.z-start);
  }
  assert.equal(p.air,false);
  close(p.z,start,stop[0]+' landing');
  return high;
}
for(const name of ['国医西路正门','一楼餐厅','三楼餐厅','礼堂观众席','篮球馆','公寓 B 八人间']){
  close(jumpAt(target(name),true),.952,name+' jump');
}
{
  const door=target('公寓 A 八人间').slice();
  door[2]-=1.07;
  const high=jumpAt(door);
  assert.ok(high>.3&&high<.5,'jump stops at dorm door lintel');
}
for(const x of [-228,-210,-192,-174,-156]){
  for(const y of [36.5,67.5])for(const s of [-1,1]){
    const p={x,y};
    move(p,0,18*s,2.25);
    close(p.y,y+s*14.13,'blocked at post',.09);
    assert.equal(ground(x,y+s*14.88),-1);
  }
}
console.log('Jump height, head clearance, landing, double jump prevention and 20 outdoor baskets OK');
