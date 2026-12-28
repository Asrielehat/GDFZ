import assert from 'node:assert/strict';
import {layout,plan} from './detail/plan.js';
import {move,ground,stops,placePlayer,roomAt,zone,stance,floorBelow,cameraBlocked} from './world.js';
import {poseFrom} from './protocol.js';

const target=name=>stops.find(s=>s[0]===name);
const close=(v,to,label,margin=.006)=>assert.ok(Math.abs(v-to)<margin,label+' ('+v+', expected '+to+')');
assert.equal(new Set(stops.map(s=>s[0])).size,stops.length,'map destinations must be unique');
for(const stop of stops){
  const p={};
  placePlayer(p,stop);
  close(p.z,floorBelow(p),stop[0]+' grounded');
  if(stop[6]||plan.places.includes(stop))close(p.z,stop[4],stop[0]);
  if(stop[6]===false)assert.ok(zone(p.x,p.y,p.z).endsWith('入口'),stop[0]);
  assert.ok(poseFrom({...p,r:stop[3],m:0}),stop[0]+' valid network coordinates');
  assert.ok(!cameraBlocked(p.x,p.y,p.z+1.5),stop[0]+' eye clear');
}

// Walk a route using local coordinates and real time steps, including rotated buildings.
function visit(b,stop,body={}){
  const p={...body},c=Math.cos(b.a),s=Math.sin(b.a);
  placePlayer(p,stop);
  function walkTo(u,v,height,speed=5,steps=0){
    const X=b.x+c*u-s*v,Y=b.y+s*u+c*v;
    const dx=X-p.x,dy=Y-p.y,n=Math.ceil(Math.hypot(dx,dy)*60/speed);
    const label=b.name+' at '+u+','+v;
    let risers=0;
    for(let i=0;i<n;i++){
      const before=p.z;
      move(p,dx/n,dy/n,1/60);
      if(steps){
        assert.equal(p.air,false,label+' lost contact');
        const dz=(p.z-before)*Math.sign(steps);
        if(dz>.01){
          // The first dorm riser starts 14 mm below its courtyard datum.
          const limit={10:.198,11:.171,12:.161,20:.181}[Math.abs(steps)];
          assert.ok(dz<=limit,label+' oversized riser '+dz);
          if(dz>.1)risers++;
        }
        assert.ok(dz>=-.02,label+' wrong gradient');
      }
    }
    if(steps)assert.equal(risers,Math.abs(steps),label+' stair count');
    close(p.x,X,label+' x');close(p.y,Y,label+' y');
    if(height!=null)close(p.z,height,label+' z');
    assert.equal(p.air,false,label);
  }
  return {p,walkTo};
}

// Axes, landing extents and storey heights are independent of destination
// metadata. A stale teleport, missing tread or swapped door fails this route.
const rows=[['科学楼',-48,3],['教学楼 1',-13,2],['教学楼 2',25,2],['教学楼 3',59,2],['信息楼',96,1]];
const xs=-76.05,left=-82.46,right=-79.89,top=4.6,landing=-2.3;
const floor=i=>.182+i*3.74;
const tallest={standingHeight:1.96,drop:.63};
for(const [name,y,rooms] of rows){
  const {p,walkTo}=visit({name,x:0,y,a:0},['',xs,y+top,0,floor(0)],tallest);
  for(let f=0;f<5;f++){
    const z=floor(f);
    walkTo(xs,top,z);
    assert.equal(zone(p.x,p.y,p.z),name+' · '+(f+1)+'F');
    if(f<rooms){
      for(const side of [-1,1]){
        const door=-67.7815+side*4.105;
        walkTo(door,top,z);walkTo(door,1.64,z);walkTo(door,top,z);
      }
      assert.equal(ground(-67.7815,y+2.957,z),-1,name+' glazed wall between doors');
    }
    if(f===4)break;
    walkTo(left,top,z);
    walkTo(left,landing,z+1.87,3.9,11);
    walkTo(right,landing,z+1.87);
    walkTo(right,top,floor(f+1),3.9,11);
  }
  for(let f=4;f>0;f--){
    const z=floor(f);
    walkTo(right,top,z);
    walkTo(right,landing,z-1.87,8,-11);
    walkTo(left,landing,z-1.87);
    walkTo(left,top,floor(f-1),8,-11);
  }
}
for(let f=0;f<5;f++){
  const z=floor(f);
  const {p,walkTo}=visit({name:'教学连廊',x:0,y:0,a:0},['',xs,rows[0][1],0,z],tallest);
  for(const [name,y] of rows){
    walkTo(xs,y+top,z,8);
    assert.equal(zone(p.x,p.y,p.z),name+' · '+(f+1)+'F');
  }
  walkTo(xs,rows[0][1],z,3.9);
}
console.log('Science, three classroom blocks, IT, 20 room doors, 5 levels of bridges and 440 steps in both directions OK');

const admin=plan.lifts.find(l=>l.name==='行政楼电梯');
assert.equal(admin.levels.length,7);
for(let f=0;f<7;f++){
  const z=.366+f*3.67;
  close(admin.levels[f],z,'administrative floor '+(f+1));
  const {p,walkTo}=visit({name:'行政楼',x:0,y:0,a:0},['',admin.x,admin.y,0,z],tallest);
  assert.equal(zone(p.x,p.y,p.z),'行政楼电梯 · '+(f+1)+'F');
  walkTo(3.04,37.266,z);
  assert.equal(zone(p.x,p.y,p.z),'行政楼 · '+(f+1)+'F');
  if(f===0){
    walkTo(0,37.266,z);
    walkTo(0,48,.114);walkTo(0,61,.198);
    assert.equal(zone(p.x,p.y,p.z),'图书馆阅览厅');
    walkTo(0,84,0);walkTo(0,37.266,z);
  }
  if(f===6){
    walkTo(4.229,34.645,z);walkTo(-4.5,34.645,z);
    walkTo(-4.5,40.5,z);walkTo(4.229,40.5,z);
    walkTo(4.229,37.266,z);
  }
  walkTo(admin.x,admin.y,z);
}
console.log('Administrative passage, library through route, seven lift levels and museum circuit OK');

const dormLevels=[.091,3.76,7.31,10.86,14.41,17.96];
for(const [letter,x,y] of [['A',157,-25],['B',137,37]])for(const sign of [-1,1]){
  const name=letter+' 栋'+(sign===1?'东':'西')+'梯';
  const lift=plan.lifts.find(l=>l.name===name);
  assert.deepEqual(lift.levels,dormLevels);
  const {p,walkTo}=visit({name,x,y,a:sign===1?0:Math.PI},target(name),tallest);
  walkTo(18.85,6.82,.091);walkTo(22,6.82,.077);
  for(let f=0;f<5;f++){
    const z=dormLevels[f+1],half=(dormLevels[f]+z)/2;
    walkTo(28.35,6.82,half,3.9,10);walkTo(28.35,9.30,half);
    walkTo(22,9.30,z,3.9,10);walkTo(22,6.82,z);
    walkTo(18.85,6.82,z);walkTo(18.85,0,z);
    assert.equal(zone(p.x,p.y,p.z),name+' · '+(f+2)+'F');
    walkTo(18.85,10.4,z);walkTo(0,10.4,z,8);
    assert.equal(zone(p.x,p.y,p.z),'公寓 '+letter+' · '+(f+2)+'F 连廊');
    walkTo(-18.85,10.4,z,8);walkTo(-18.85,0,z);
    assert.ok(zone(p.x,p.y,p.z).endsWith('梯 · '+(f+2)+'F'));
    walkTo(-18.85,10.4,z);walkTo(18.85,10.4,z,8);
    walkTo(18.85,6.82,z);walkTo(22,6.82,z);
  }
  for(let f=5;f>0;f--){
    const z=dormLevels[f-1],half=(dormLevels[f]+z)/2;
    walkTo(22,9.30,dormLevels[f]);
    walkTo(28.35,9.30,half,8,-10);walkTo(28.35,6.82,half);
    walkTo(22,6.82,f===1?.077:z,8,-10);
  }
  walkTo(18.85,6.82,.091);walkTo(18.85,0,.091);
}
console.log('Both sides of dorms A/B, all six levels, balconies, four lifts and 400 steps in both directions OK');

for(const a of [0,Math.PI]){
  const b={name:'教师公寓',x:75,y:99,a};
  const {p,walkTo}=visit(b,['',75+Math.cos(a)*15.9,99-Math.cos(a)*1.098,0,.128],tallest);
  for(let f=0;f<3;f++){
    const z=.128+f*3.7;
    walkTo(21.4,-1.098,z+1.85,3.9,10);walkTo(21.4,1.098,z+1.85);
    walkTo(15.9,1.098,z+3.7,3.9,10);walkTo(15.9,-1.098,z+3.7);
    assert.equal(zone(p.x,p.y,p.z),'教师公寓 · '+(f+2)+'F');
  }
  for(let f=3;f>0;f--){
    const z=.128+f*3.7;
    walkTo(15.9,1.098,z);
    walkTo(21.4,1.098,z-1.85,8,-10);walkTo(21.4,-1.098,z-1.85);
    walkTo(15.9,-1.098,z-3.7,8,-10);
  }
}
for(const y of [-30.5,-15.5,0,15.5,30.5]){
  const a=-24*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const b={name:'田径场看台',x:-176,y:170,a};
  const {p,walkTo}=visit(b,['',b.x+49*c-y*s,b.y+49*s+y*c,0,.09],tallest);
  walkTo(62.45,y,3.62,3.9,20);
  assert.equal(zone(p.x,p.y,p.z),b.name);
  walkTo(49,y,.09,8,-20);
}
console.log('Both residential stairs and all five rotated grandstand aisles up and down OK');

{
  const arts={name:'艺术楼',x:61,y:-54,a:0};
  const {p,walkTo}=visit(arts,target('艺术楼'),tallest);
  const studios=[['美术室','小礼堂'],['音乐室','器乐排练室'],['舞蹈室','合唱室'],['作品展厅','素描室']];
  const levels=[.206,4.046,7.886,11.726];
  walkTo(12.1,17.3,levels[0]);
  for(const [f,z] of levels.entries()){
    for(const [i,label] of studios[f].entries()){
      const x=9.9+i*19.8;
      walkTo(x,17.3,z);walkTo(x,8.43,z);
      assert.equal(zone(p.x,p.y,p.z),'艺术楼 '+(f+1)+'F · '+label);
      const [,sx,sy,,sz]=target(label);
      close(p.x,sx,label+' x');close(p.y,sy,label+' y');close(p.z,sz,label+' z');
      walkTo(x,17.3,z);
    }
    if(f===3)break;
    walkTo(41.128,17.3,z);
    walkTo(41.128,9.32,z+1.92,3.9,12);walkTo(44.072,9.32,z+1.92);
    walkTo(44.072,17.3,levels[f+1],3.9,12);
  }
  for(let f=3;f>0;f--){
    const z=levels[f];
    walkTo(44.072,17.3,z);
    walkTo(44.072,9.32,z-1.92,8,-12);walkTo(41.128,9.32,z-1.92);
    walkTo(41.128,17.3,levels[f-1],8,-12);
  }
  walkTo(12.1,17.3,levels[0]);walkTo(12.1,40.53,.091);
}
console.log('Arts entrance, eight studios, four levels and 72 steps in both directions OK');

// A short visitor fits upright. A tall visitor must duck and cannot stand
// or jump inside a low stair return, even after releasing the crouch key.
for(const [x,y,sign] of [[132.1125,-34.30,-1],[112.1125,27.70,-1],[92.6975,100.098,1]]){
  const visitor=height=>{
    const p={standingHeight:height,drop:height/3};
    placePlayer(p,['',x,y]);
    return p;
  };
  function step(p,d,low){
    for(let i=0;i<80;i++){
      stance(p,low,1/60);
      move(p,d*.025,0,1/60);
      assert.equal(p.air,false);
    }
  }
  const short=visitor(1.6),tall=visitor(1.92),duck=visitor(1.92);
  step(short,sign,false);close(short.x,x+2*sign,'short visitor clearance');
  step(tall,sign,false);
  assert.ok(Math.abs(tall.x-x)<1.9,'tall visitor must stop under stair');
  step(duck,sign,true);close(duck.x,x+2*sign,'crouched clearance');
  for(let i=0;i<30;i++){
    assert.equal(stance(duck,false,1/60),false);
    move(duck,0,0,1/60,i===0);
    assert.ok(!duck.air&&duck.crouch===1,'must stay low while blocked');
    close(duck.x,short.x,'no rescue displacement');
  }
  step(duck,-sign,false);close(duck.x,x,'free to leave');assert.equal(duck.crouch,0);
}
console.log('Body-height clearance, crouch passage and blocked jump under three stair returns OK');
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
    assert.ok(poseFrom({...p,r:stop[3],m:0,a:+p.air,v:p.vy}),stop[0]+' airborne network pose');
    high=Math.max(high,p.z-start);
  }
  assert.equal(p.air,false);
  close(p.z,start,stop[0]+' landing');
  return high;
}
for(const name of ['国医西路正门','一楼餐厅','三楼餐厅','礼堂观众席','篮球馆','公寓 B 八人间'])
  assert.ok(target(name),'required jumping route '+name);
for(const stop of stops)close(jumpAt(stop,true),.952,stop[0]+' jump');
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
console.log(stops.length,'jumps and landings within network bounds, lintel clearance, double jump prevention and 20 outdoor baskets OK');
