// Offline route checks. Run after generating .work/layout.json.
// node qa/core-routes.mjs
import assert from 'node:assert/strict';
import {plan} from '../walk/detail/plan.js';
import {move,placePlayer,ground,stops,roomAt,cameraBlocked,stance} from '../walk/world.js';

const teaching=[-48,-13,25,59,96];
let legs=0,trips=0;
const near=(a,b,tol=.015)=>Math.abs(a-b)<tol;
function path(label,coords,fast=false){
  const [a,...waypoints]=coords;
  const p={standingHeight:fast?2.004:1.944};
  placePlayer(p,[label,a[0],a[1],0,a[2]??0]);
  const dt=fast?1/30:1/60,speed=fast?7.8:4.97;
  for(const [x,y,z] of waypoints){
    const dx=x-p.x,dy=y-p.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/(speed*dt)));
    for(let i=0;i<n;i++)move(p,dx/n,dy/n,dt);
    // Account for a last descending step as a body settles onto a landing.
    for(let i=0;i<12;i++)move(p,0,0,1/60);
    assert(near(p.x,x)&&near(p.y,y)&&!p.air&&(z===undefined||near(p.z,z)),
      label+' stopped at '+[p.x,p.y,p.z]+' before '+[x,y,z]);
    legs++;
  }
  trips++;
  return p;
}
const scenarios=['国医西路正门','圆广场','行政楼','教学区','图书馆','行政楼门厅','广场观景窗',
  '生物园','地理园','校史馆','图书馆阅览厅','新能源汽车展区','物理实验室','科创体验室','普通教室',
  '二楼教室','信息教室','附·时光露台','教学连廊','教学楼 3','行政楼电梯'];
for(const name of scenarios){
  const point=stops.find(([title])=>title===name);
  assert(point,name);
  const p={};
  placePlayer(p,point);
  for(const low of [true,false]){
    for(let i=0;i<28;i++)stance(p,low,1/60);
    const eye=p.z+1.69-.5*p.crouch;
    assert(!cameraBlocked(p.x,p.y,eye),name);
    assert.equal(p.crouch,Number(low),name);
  }
}

// Mirror the live third-person camera's 11 cm march at default and longer
// zoom. The notice board projects in front of the wall and locker. Landing
// inside it used to fill the entire viewport with a dark green rectangle.
for(const name of ['普通教室','二楼教室','物理实验室','信息教室','教学楼 3']){
  const [,x,y,a,h,pitch]=stops.find(([title])=>title===name);
  for(const eye of [1.11,1.55,1.84])for(const zoom of [5.4,6.15,8]){
    const focus=eye-.05;
    const desired=Math.min(eye+zoom*(.085+Math.max(0,-pitch)),zoom*Math.tan(.38-pitch));
    let last=0;
    for(let d=.11;d<=zoom+.001;d+=.11){
      const z=h+focus+(desired-focus)*d/zoom;
      if(cameraBlocked(x-d*Math.sin(a),y-d*Math.cos(a),z))break;
      last=d;
    }
    assert(last>5.36,name+' cramped third-person camera');
    if(a<0)assert(x+67.7815-last*Math.sin(a)<4.91,name+' behind notice board');
  }
}

for(const s of [-1,1])path('gate to library '+s,
  [[0,-89.5],[0,-67],[0,-24],[s*12.95,-10.3],[s*12.95,9.5],[s*7,17.2],[0,24.214],
    [0,34.831,.366],[0,49],[0,60,.198],[0,85]],s>0);
path('cafe',[[-45,23.166],[-49,23.166],[-56,23.166],[-58,23.166],[-58,29.7]]);
path('cafe seating and counter',[[-49.594,23.66],[-53.21,23.166],[-58,23.166],
  [-58,19.281],[-58,23.166],[-58.647,23.166],[-58,23.166],[-58,29.74]]);
path('welcome lettering',[[0,-21],[0,-10.581],[-3.415,-10.581],[3.415,-10.581]]);
assert.equal(ground(0,-9.254,.33),-1);
assert(ground(0,-6.35,.33)>=.3);
path('gallery',[[-45,29.75],[-110,29.75]]);
path('third teaching block',[[-76.05,63.966,.182],[-63.68,63.966,.182],[-63.68,57.031,.182]]);
path('court',[[-51,-31],[-110,-31]]);
for(let j=0;j<5;j++){
  const z=.182+3.74*j;
  path('covered walk '+j,[[-76.05,-53.3,z],[-76.05,100.8,z]],j%2===0);
}
for(const y of teaching){
  const route=[[-76.05,y+4.5,.182]];
  for(let j=0;j<4;j++){
    const z=.182+j*3.74;
    route.push([-82.438,y+4.5,z],[-82.438,y-2.17,z+1.87],
      [-79.942,y-2.17,z+1.87],[-79.942,y+4.5,z+3.74]);
  }
  route.push([-76.05,y+4.5,15.142]);
  const p=path('upstairs '+y,route);
  assert.equal(roomAt(p.x,p.y,p.z).level,4);
  path('downstairs '+y,route.reverse(),true);
}

function visitRoom(name,y,j,steps){
  const z=.182+j*3.74;
  return path(name+' at row '+y+' floor '+(j+1),
    steps.map(([u,v,dz=0])=>[u-67.7815,v+y-1.969,z+dz]));
}
for(const [y,floors] of [[-48,[1]],[-13,[0,1]],[25,[0,1]],[59,[0,1]],[96,[0]]]){
  for(const j of floors){
    // Centre aisle passes the lectern on the 22.65 cm teaching platform.
    visitRoom('centre aisle',y,j,[[4.073,7.04],[4.073,0],[-3.477,0,.2265],
      [-3.477,3.61],[-4.103,3.61],[-4.103,7.04]]);
    visitRoom('windows',y,j,[[-4.103,7.04],[-4.103,3.686],[-3.434,3.686],
      [-3.434,-4.282],[4.126,-4.282],[4.103,4.11],[4.103,7.04]]);
    visitRoom('gallery side',y,j,[[4.103,7.04],[4.103,4.2],[-4.103,4.2],[-4.103,7.04]]);
  }
}
visitRoom('robot display',-48,2,[[4.103,7.013],[4.103,3.7],[4.103,0],[2.648,0],
  [.281,0],[.281,3.838],[-4.103,3.838],[-4.103,6.669]]);
visitRoom('display perimeter',-48,2,[[-4.103,7.013],[-4.103,3.7],
  [-4.103,-3.977],[.098,-3.977],[.098,3.837]]);
visitRoom('workbenches',-48,2,[[2.648,0],[4.159,0],[4.159,-4.219],
  [.137,-4.219],[.137,4.195],[4.169,4.195]]);
visitRoom('EV',-48,0,[[4.103,7.013],[4.103,3.7],[4.103,0],[4.37,-.268],
  [2.137,-.268],[2.137,-3.422],[-1.422,-3.422],[-1.422,-1.834],[-4.117,-1.834],
  [-4.117,3.433],[-4.117,6.911]]);

// Registered garden coordinates. Keep the route outside the active lanes.
const arc=[-.076,.126,.332,.528,.724,.912,1.1,1.28,1.47,1.66,1.851,2.036]
  .map(t=>[-158.807+55.91*Math.cos(t),208.56+55.91*Math.sin(t)]);
const localGarden=(x,y,a,z)=>([u,v])=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a),z];
const biology=localGarden(-216.6,253.529,.35,.125);
const geography=localGarden(-171.2,277.7,.201,.132);
const promenade=[[-89.87,186.022],[-98.806,194.758],...arc,[-196.145,259.871],biology([12,0])];
path('track to gardens',promenade);
path('return via auditorium',promenade.toReversed(),true);
path('woodland fork',[[-168.116,263.098,.119],geography([0,-7.363])]);
const pergola=path('pergola',[[12,0],[7.234,0],[0,0],[-10,0]].map(biology));
assert.equal(roomAt(pergola.x,pergola.y,pergola.z).name,'生物园');
path('botanical perimeter',[[0,0],[0,6.737],[-10.487,6.737],[-10.487,-6.717],
  [10.968,-6.717],[10.968,6.737],[0,6.737],[0,0]].map(biology));
path('panda and bamboo',[[0,0],[-6.61,.654],[-7.02,.261],[-10,0]].map(biology));
path('stone book',[[0,-7.363],[-1.76,-7.585],[-.451,-7.125],[0,-3.533]].map(geography));
const globe=path('geography circle',[[0,-7.363],[0,-3.533],[-3.457,-3.578],
  [-3.457,.112],[-3.457,4.01],[3.252,4.01],[3.252,1.338],[3.252,-3.811],[0,-7.363]].map(geography));
assert.equal(roomAt(globe.x,globe.y,globe.z).name,'地理园');
for(const spot of [geography([0,0]),geography([-6.672,.095]),biology([-5.828,4.437])]){
  assert.equal(ground(...spot),-1);
}

const lift=plan.lifts.find(l=>l.name==='行政楼电梯');
assert.equal(lift.levels.length,7);
const entry=[lift.x,lift.y];
path('lift foyer',[[0,24.217],[0,30],[0,36.819,.366],[...entry,.366],
  [0,37.266,.366],[0,42,.366],[0,47],[0,51.49]]);
for(let i=0;i<7;i++){
  const z=lift.levels[i];
  assert(near(ground(...entry,z),z));
  assert.equal(roomAt(...entry,z).level,i);
  if(i>0&&i<6){
    const tour=[entry,[4.919,37.266],[4.919,33.819],[-1.665,32.714],
      [-5,33.819],[-5,37.266],[-7.127,37.266],entry];
    path('window gallery '+i,tour.map(([x,y])=>[x,y,z]));
  }
}
const level=lift.levels.at(-1);
path('museum display bypass',[entry,[3.04,37.266],[4.229,34.645],[4.229,37.266],
  [4.229,40.5],[5.493,39.888],entry].map(([x,y])=>[x,y,level]));
const museum=[entry,[4.229,34.645],[.134,33.498],[-4.37,34.15],[-4.549,37.261],
  [-4.43,39.923],[.85,39.922],[5.493,39.888],entry];
const player=path('museum',museum.map(([x,y])=>[x,y,level]));
let peak=level;
for(let j=0;j<120;j++){
  move(player,0,0,1/60,j===0);
  peak=Math.max(peak,player.z);
}
assert(peak>level+.5&&peak<24&&near(player.z,level));
assert.equal(ground(-.657,37.107,level),-1);
console.log('Central campus passed',scenarios.length,'destinations,',trips,'routes,',legs,
  'segments. Maximum 7F jump',peak.toFixed(3),'m.');
