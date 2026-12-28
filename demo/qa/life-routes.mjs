// Offline route regression. Run "node qa/life-routes.mjs" after the campus
// build. This uses the browser's actual controller and local assets only.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {plan,lifts} from '../walk/detail/plan.js';
import {move,ground,placePlayer,cameraBlocked,zone} from '../walk/world.js';
import '../walk/routes.mjs'; // existing stairs, landing and door checks

function close(actual,expected,label,tol=.006){
  assert.ok(Math.abs(actual-expected)<=tol,`${label} was ${actual}, expected ${expected} ± ${tol}`);
}

// Coordinates are local to an entrance or field. One long teleport could
// miss an intervening tree, slab or column, so use normal 60 Hz movement.
function route(label,cx=0,cy=0,angle=0){
  const p={},c=Math.cos(angle),s=Math.sin(angle);
  const world=(u,v)=>[cx+c*u-s*v,cy+s*u+c*v];
  const local=()=>[(p.x-cx)*c+(p.y-cy)*s,(p.y-cy)*c-(p.x-cx)*s,p.z];
  function start(u,v,z=0){placePlayer(p,[label,...world(u,v),0,z])}
  function to(u,v,height,paved=false,speed=5.25){
    const [x,y]=world(u,v),dx=x-p.x,dy=y-p.y;
    const n=Math.ceil(Math.hypot(dx,dy)*60/speed);
    for(let j=0;j<n;j++){
      move(p,dx/n,dy/n,1/60);
      if(paved)assert.ok(p.z>.039,`${label} pavement gap near ${local()}`);
    }
    const point=label+' ('+u+','+v+')';
    close(p.x,x,point+' x');close(p.y,y,point+' y');
    if(height!=null)close(p.z,height,point+' z');
    assert.equal(p.air,false,point+' airborne');
  }
  return {p,world,local,start,to};
}

function dorms(){
  const studentLifts=lifts.filter(l=>/^[AB] 栋[东西]梯$/.test(l.name));
  assert.equal(studentLifts.length,4);
  for(const lift of studentLifts){
    assert.equal(lift.levels.length,6);
    for(const [i,z] of lift.levels.entries()){
      const q={};
      placePlayer(q,[lift.name,lift.x,lift.y,lift.yaw,z]);
      close(q.z,z,lift.name+' '+(i+1)+'F');
      assert.equal(zone(q.x,q.y,q.z),lift.name+' · '+(i+1)+'F');
    }
  }
  for(const [x,y] of [[137,37],[157,-25]])for(const a of [0,Math.PI]){
    const w=route('dorm '+x+','+y+' '+a,x,y,a);
    const z=studentLifts[0].levels;
    w.start(18.85,0);
    for(let i=0;i<5;i++){
      const landing=(z[i]+z[i+1])/2;
      w.to(18.85,4.82);w.to(19.45,4.82);w.to(19.45,6.82);
      w.to(28.30,6.82,landing);w.to(28.30,9.30,landing);
      w.to(18.85,9.30,z[i+1]);
      for(const [u,v] of [[18.85,10.4],[-18.85,10.4],[-18.85,-10.4],[18.85,-10.4],[18.85,0]]){
        w.to(u,v,z[i+1]);
      }
    }
    for(let i=4;i>=0;i--){
      const landing=(z[i]+z[i+1])/2;
      w.to(18.85,9.30);w.to(28.30,9.30,landing,false,7);
      w.to(28.30,6.82,landing);w.to(19.45,6.82,null,false,7);
      w.to(19.45,0,z[i]);w.to(18.85,0,z[i]);
    }
  }
  const q=route('pavilion and student avenue');
  q.start(75.45,5);
  q.to(104,5,null,true);q.to(104,10.81,.2055,true);q.to(104,5,null,true);
  for(const [x,y] of [[137,18],[157,-8]]){
    q.to(x,5,null,true);q.to(x,y,null,true);q.to(x,5,null,true);
  }
  q.to(179,5,.118,true);q.to(200,5,null,true);q.to(84,5,null,true);
  console.log('Student residences, 24 lift stops, four staircases, pavilion and through-road OK');
}

function faculty(){
  const levels=[.128,3.828,7.528,11.228];
  for(const a of [0,Math.PI]){
    const w=route('faculty stairs '+a,75,99,a);
    w.start(15.88,-1.097,.128);
    for(const z of levels.slice(1)){
      w.to(21.431,-1.097,z-1.85);w.to(21.431,1.097,z-1.85);
      w.to(15.88,1.097,z);
      for(const [u,v] of [[15.88,9.5],[-15.88,9.5],[-15.88,-9.5],[15.88,-9.5],[15.88,-1.097]]){
        w.to(u,v,z);
      }
    }
    for(const z of levels.slice(0,3).reverse()){
      w.to(15.88,1.097,z+3.7);w.to(21.431,1.097,z+1.85);
      w.to(21.431,-1.097,z+1.85);w.to(15.88,-1.097,z);
    }
  }
  const w=route('faculty entrance');
  w.start(47,74.64);w.to(75,74.64,.104,true);w.to(75,99,.122,true);
  w.to(59.12,99,.128);w.to(90.88,99,.128);w.to(75,99,.122);
  w.to(75,84.5,.128);w.to(134,84.5,.128);w.to(134,78.15,.108,true);
  w.to(137,78.15,.108,true);w.to(137,68,null,true);w.to(137,55,null,true);
  for(const z of levels.slice(1)){
    w.start(75,89.51,z);w.to(134.8,89.51,z);w.to(59.1,89.51,z);
  }
  console.log('Teacher courtyard, both stairs, all galleries and the east wing OK');
}

function halls(){
  const hall=route('assembly hall',-66,158,-24*Math.PI/180);
  for(const x of [-4.62,0,4.62]){
    hall.start(x,-46.2);hall.to(x,-36,.102,true);hall.to(x,-28,3.769,true);
    if(x===0)hall.to(x,-23,3.94,true);
  }
  const dining=route('Zhiwei front',-3,138,-5*Math.PI/180);
  dining.start(0,-36.23);dining.to(0,-27,.108,true);dining.to(0,-11,.145,true);
  dining.to(0,-21.54,.108,true);
  for(const t of [-1,1]){
    dining.to(t*13,-21.54,.094,true);
    if(t>0)dining.to(26,-21.54,.102,true);
    dining.to(0,-21.54,.108,true);
  }
  const stage=route('Zhiwei small stage',27.1,115.11,-5*Math.PI/180);
  stage.start(0,-9.31);
  stage.to(0,-5.3,.102);stage.to(-4.431,-5.3,.102);stage.to(-4.431,.05,.782);
  stage.to(4.431,.05,.782);stage.to(4.431,-5.3,.102);
  console.log('Main steps, dining pavilion connections and both small stage stairs OK');
}

function field(){
  const w=route('track and stands',-176,170,-24*Math.PI/180);
  const R=36.5,S=42.194695173947814,lanes=1.22;
  // Check the actual generated lines in addition to the figures below.
  function stripe(u,v,width,length){
    const [x,y]=w.world(u,v);
    assert.ok(plan.draw.some(a=>a[0]==='box'&&a[2]==='athletics'&&
      Math.abs(a[3]-x)<.002&&Math.abs(a[4]-y)<.002&&
      Math.abs(a[6]-width)<.002&&Math.abs(a[7]-length)<.002),`missing stripe at ${u},${v}`);
  }
  for(const t of [-1,1]){
    stripe(t*34,0,.10,105.1);stripe(0,t*52.5,68.1,.10);
    for(let i=0;i<=8;i++)stripe(t*(R+i*lanes),0,i?.057:.099,2*S+.048);
  }
  // Run one full lap at approximately 7.9 m/s on each measurement line
  // plus the kerb. Count distance from the moved avatar rather than targets.
  for(let i=-1;i<8;i++){
    const r=i===-1?R:R+lanes*i+(i?.20:.30);
    const p=w.p,N=1690;
    w.start(r,-S);
    let length=0;
    function step(u,v){
      const [x,y]=w.world(u,v),x0=p.x,y0=p.y;
      move(p,x-x0,y-y0,Math.hypot(x-x0,y-y0)/7.9);
      length+=Math.hypot(p.x-x0,p.y-y0);
      assert.ok(Math.hypot(x-p.x,y-p.y)<.001&&!p.air,'blocked track at '+u+','+v);
      assert.equal(zone(p.x,p.y,p.z),'田径场');
      assert.ok(p.z>=.088&&p.z<=.093,'track height at '+u+','+v);
    }
    for(const t of [1,-1]){
      for(let j=1;j<=N;j++)step(t*r,t*(-S+2*S*j/N));
      for(let j=1;j<=2*N;j++){
        const a=Math.PI*j/(2*N);
        step(t*r*Math.cos(a),t*(S+r*Math.sin(a)));
      }
    }
    close(length,400+2*Math.PI*(r-36.8),'lap '+(i+1),.001);
  }
  for(const v of [-31,-16,0,16,31]){
    w.start(44,v);w.to(63.12,v,3.62,true);w.to(44,v,.092,true);
  }
  w.start(0,0);w.to(62.45,0,3.62);w.to(-44,0,.092);
  for(const v of [-38,-23,-8,8,23,38]){
    w.start(50,v);const [x,y]=w.world(58,v);
    move(w.p,x-w.p.x,y-w.p.y,1);
    assert.ok(w.local()[0]<51.21,'backrest is climbable at '+v);
    close(w.p.z,.738,'front seat pan');
  }
  for(const t of [-1,1]){
    w.start(0,50*t);w.to(0,52.64*t);
    const [x,y]=w.world(0,56*t);
    move(w.p,x-w.p.x,y-w.p.y,.55);
    assert.ok(Math.abs(w.local()[1])<53.3,'goal net is permeable');
  }
  console.log('68 × 105 m pitch, 398.115 m kerb, 400.000 m lane 1, eight lanes, five aisles and six banks of seats OK');
}

function baskets(){
  // The GLB stores Y-up positions. Each baseline has a rotated, shared
  // prototype. Match its support, board and net to the world colliders.
  const glb=readFileSync(new URL('../.work/campus.glb',import.meta.url));
  const data=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());
  const hoops=data.nodes.filter(n=>/^篮球架(?:\.\d+)?$/.test(n.name));
  assert.equal(hoops.length,26);
  const outdoor=hoops.filter(n=>plan.omit.some(re=>re.test(n.name)));
  assert.equal(outdoor.length,20,'outdoor replacements must leave six indoor meshes');
  const rims=plan.draw.filter(d=>d[0]==='beam'&&d[1]===0xd64337&&d[2]==='athletics');
  assert.equal(rims.length,20*24,'outdoor ring segment count');
  for(const n of hoops){
    const [x,z,Y]=n.translation,y=-Y;
    const a=n.rotation?2*Math.atan2(n.rotation[1],n.rotation[3]):0;
    const ux=-Math.sin(a),uy=Math.cos(a);
    if(outdoor.includes(n)){
      const rx=x+1.575*ux,ry=y+1.575*uy;
      const ring=rims.filter(d=>Math.hypot(d[3]-rx,d[4]-ry)<.25);
      assert.equal(ring.length,24);
      for(const b of ring){
        close(b[5]-z+b[9],3.057,'ring upper edge');
        close(2*(Math.hypot(b[3]-rx,b[4]-ry)-b[9]),.432,'ring inside diameter');
      }
    }
    for(const [offset,low,high] of [[-.88,0,3.4],[1.16,2.85,3.98],[1.575,2.62,3.06]]){
      const X=x+offset*ux,V=y+offset*uy;
      const found=plan.layout.volumes.some(([l,t,p])=>Math.abs(l-z-low)<.002&&Math.abs(t-z-high)<.002&&
        Math.abs(X-.5*(p[0][0]+p[2][0]))<.006&&Math.abs(V-.5*(p[0][1]+p[2][1]))<.006);
      assert.ok(found,'basket collision missing at '+[X,V,z+low]);
    }
    const q={};
    placePlayer(q,['',x+ux*4,y+uy*4,0,z]);move(q,-6*ux,-6*uy,1);
    close((q.x-x)*ux+(q.y-y)*uy,-.134,'post approach '+[x,y,z],.094);
  }
  console.log('All 26 basket assemblies, 78 matching colliders and walk-ups OK');
}

function decks(){
  const w=route('sports approach');
  const to=(x,y,z)=>w.to(x,y,z,true);
  w.start(-129,-57.643);
  to(-165,-57.643,.102);to(-165,-60,.102);to(-165,-49,.14);to(-165,-57.643,.102);
  to(-212,-57.643,.102);to(-212,-51.15,.13);
  for(const t of [-1,1]){
    const x=-212+14.25*t;
    to(x,-51.15,.13);to(x,3.26,.13);to(-212,3.26,.13);
    to(-212,15,.059);to(-212,3.26,.13);to(x,3.26,.13);
    to(x,-51.15,.13);to(-212,-51.15,.13);
  }
  to(-212,-57.643,.102);to(-193.025,-57.643,.102);to(-193.025,15,.059);
  to(-129,15,.077);to(-129,51.84);to(-154,51.84);
  // Detour at the baselines. The backs of the paired basket stands are
  // closer together than the diameter of the avatar's collision capsule.
  to(-154,50.42);to(-237.31,50.42);to(-237.31,17.4);to(-214,17.4);
  to(-214,86.72,.068);to(-214,98.2);
  for(const t of [-1,1]){
    w.start(-212+13.585*t,-24);move(w.p,-5*t,0,.76,true);
    assert.ok(Math.abs(w.p.x+212)>=12.792&&w.p.z<.3,'water can be entered');
  }
  for(const u of [-11,-4,0,4,11])for(const v of [-19,0,19]){
    assert.equal(ground(-212+u,-24+v),-1);
    assert.equal(cameraBlocked(-212+u,-24+v,2.351),false);
  }
  console.log('Gym and pool forecourts, both pool decks, overhead camera and paved cross-campus links OK');
}

function galleryRoutes(){
  const w=route('trackside fence',-176,170,-24*Math.PI/180);
  // Leave space between the outside lane and the safety fences on both
  // sides of the new tower. The low rail and the new panels never overlap.
  w.start(-46.44,-32);
  w.to(-46.44,27,.092);w.to(-46.44,-32,.092);
  for(const v of [-20,-7.8,6]){
    w.start(-46.44,v);
    const [x,y]=w.world(-53,v);
    move(w.p,x-w.p.x,y-w.p.y,1.2);
    assert(w.local()[0]>-48.13,'climbing court fence is permeable');
  }
  const gym=route('clear badminton aisles',-165,-24);
  for(const t of [-1,1]){
    // The new blue pillars are in the buffer between two court baselines.
    for(const d of [-1.12,1.12]){
      gym.start(-23.217,8.5*t+d,.14);
      gym.to(13.51,8.5*t+d,.14);
    }
    for(const x of [-14.5,-5.5,3.5,12.5]){
      gym.start(x,4*t,.14);
      move(gym.p,0,6*t,1.2);
      close(gym.local()[1]*t,7.7825,'column buffer',.098);
    }
  }
  // Locate every rebuilt stool pad. The original backs were 0.86 m; now
  // each low seat must provide an independent 0.458 m jump landing.
  const food=route('dining stool',-3,138,-5*Math.PI/180);
  for(const z of [.145,5.55,10.41]){
    food.start(0,-14.22,z);food.to(0,10.58,z);
    for(const x of [-28,-24,16,20])for(const y of [-1.82,1.64,5.1]){
      for(const s of [-1,1])for(const t of [-1,1]){
        const [u,v]=food.world(x+.442*s,y+.703*t);
        const heights=plan.layout.volumes.filter(([lo,hi,p,type])=>type===2&&Math.abs(lo-z)<.001&&
          Math.hypot(.5*(p[0][0]+p[2][0])-u,.5*(p[0][1]+p[2][1])-v)<.002);
        assert.equal(heights.length,1,'stool landing pad at '+[x,y,z]);
        close(heights[0][1],z+.458,'stool height');
      }
    }
  }
  console.log('Trackside equipment, 8 blue pillars, 4 crossing routes, 3 dining aisles and 144 stools OK');
}

dorms();faculty();halls();field();baskets();decks();galleryRoutes();
