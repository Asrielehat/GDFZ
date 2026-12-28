import {frame,pi,tau,cos,sin,matt as M,noise} from './core-parts.js';

// The road apron in the 2025 main gate photograph is paved in dark tarmac.
// The crosshatch is clipped against four edges in plan so no end overhangs it.
function street(k){
  const f=frame(k),{box,slab}=f;
  const ochre=0xe7ba59,white=0xe7e7d9;
  k.group('国医西路 · 网状线与人行带');
  slab('asphalt:#565e67',-32,-87,.052,532,25.8,.068);
  // Reset the old centre markings under the resurfaced street.
  k.removeSurfaces(15,60);
  for(const [x,w] of [[-152.5,277],[124.5,221]]){
    slab('paving:#ccc8bd',x,-70.56,.144,w,7.42);
    box('tile:#aaa79f',x,-74.26,.095,w,.27,.15);
    box(0xdac387,x,-72.97,.149,w,.38,.016);
  }
  slab('paving:#cac9bd',0,-73.88,.105,28.04,1.19,.09);
  slab('paving:#d6d0c8',-32,-102,.12,532,4.4,.26);
  for(const s of [-1,1]){
    box(ochre,-32,-87+s*.155,.059,532,.112,.009);
    box(white,-32,-87+s*12.16,.059,531,.109,.009);
    for(let x=-288;x<226;x+=10){
      if(s>0&&Math.abs(x)<19)continue;
      box(white,x,-87+s*6.17,.059,4.93,.151,.01);
    }
  }
  const cy=-80.69,w=17.5,d=5.85;
  for(const s of [-1,1]){
    box(ochre,0,cy+s*d,.063,w*2,.16,.012);
    box(ochre,w*s,cy,.063,.16,2*d,.012);
    for(let j=-6;j<=6;j++){
      const c=j*3.5,lo=Math.max(-w,c-d),hi=Math.min(w,c+d);
      const m=(lo+hi)*.5;
      box(ochre,m,cy+s*(m-c),s>0?.065:.062,(hi-lo)*Math.SQRT2,.117,.008,s*pi/4);
    }
  }
  for(const x of [-35.5,33.7])for(let i=0;i<27;i++){
    const y=-99+i*.924;
    box(white,x,y,.061,3.62,.475,.007);
  }
  for(let x=-277;x<=215;x+=17){
    if(Math.abs(x)<27)continue;
    const y=-73.62;
    box('metal:#50636b',x,y,.469,.291,.291,.748);
    k.cylinder(M.metal,x,y,4.41,.108,8.15,8,.055);
    k.beam(M.metal,[x,y,7.747],[x,y-2.11,8.51],.066);
    box(M.rail,x,y-2.22,8.53,.345,.863,.135);
    box('light:#fff0bb',x,y-2.22,8.44,.305,.661,.074);
    k.block(x-.13,y-.13,x+.13,y+.13,0,8.56);
  }
}

function rail(k,ax,ay,bx,by,main){
  const l=Math.hypot(ax-bx,ay-by),a=Math.atan2(by-ay,bx-ax);
  const f=frame(k,ax,ay,0,a),{box}=f;
  const amount=Math.ceil(l/(main?4.32:5.71)),d=l/amount;
  f.solid('wall:#9f5140',l/2,0,.283,l,.365,.586);
  f.hit(l/2,0,1.245,l,.25,2.49);
  box('tile:#d2c4b5',l/2,0,.624,l,.442,.114);
  for(const z of [.785,1.916,2.067])box(0x374548,l/2,0,z,l,.077,.069);
  // The slender infill between piers drops out outside the near LOD.
  for(let i=0;i<=amount;i++){
    const x=i*d;
    box('wall:#a95242',x,0,1.21,.465,.481,2.42);
    box('tile:#d5c7bd',x,0,2.389,.545,.567,.127);
    box('tile:#d8cdbd',x,0,2.495,.418,.439,.087);
    if(i===amount)continue;
    const n=Math.round(d/(main?.185:.278));
    for(let j=2;j<n-1;j++){
      box(0x364346,x+d*j/n,0,1.461,.039,.046,1.517);
    }
  }
}

export function bench(k,x,y,a=0,base=0){
  const {box,hit,beam}=frame(k,x,y,base,a);
  for(const s of [-1,1]){
    for(const sy of [-1,1])box(0x364849,s*.721,sy*.168,.213,.086,.077,.39);
    box(0x3d5152,s*.716,0,.381,.083,.481,.067);
    beam(0x384b4b,[s*.714,.162,.383],[s*.714,.298,.952],.04);
  }
  for(let j=0;j<5;j++)box('wood:#af6944',0,(j-2)*.105,.447,1.85,.095,.064);
  for(let j=0;j<3;j++)box('wood:#bf8050',0,.176+j*.026,.614+j*.126,1.85,.058,.108);
  hit(0,.026,.244,1.88,.54,.476,0,2);
  hit(0,.232,.71,1.88,.131,.435);
}
function station(k,x,y,a){
  const f=frame(k,x,y,0,a),{box}=f;
  f.hit(0,0,.57,1.41,.574,1.15);
  for(const s of [-1,1]){
    box(0x385158,s*.663,0,.604,.079,.464,1.19);
    box('metal:#b0b3aa',s*.291,0,.455,.565,.517,.805);
    box(s<0?0x488f91:0x687473,s*.291,-.268,.582,.532,.027,.245);
    box(0x253738,s*.291,-.115,.886,.464,.285,.042);
  }
  box(0x304950,0,0,1.162,1.418,.639,.095);
}
function light(k,x,y){
  k.cylinder(0x4c5c5b,x,y,2.16,.076,4.27,8,.054);
  k.cylinder(0x334949,x,y,.354,.14,.711,8,.095);
  k.cylinder('light:#ffe5ae',x,y,4.237,.255,.54,8,.35);
  k.cylinder(0x344743,x,y,4.55,.43,.143,8,.12);
  k.block(x-.085,y-.085,x+.085,y+.085,0,4.58);
}
export function buildGrounds(k,boundary){
  k.group('远景 · 林地下的地表');
  // Only scenery. Keep traversal and the network boundary at the surveyed fence.
  k.box('grass:#678664',-22,98,-.254,1400,1400,.36);
  street(k);
  k.group('围栏 · 砖墩与金属栅格');
  rail(k,-279,-65.6,-38.5,-65.6,true);
  rail(k,19.73,-65.6,174.5,-65.6,true);
  rail(k,174.5,-65.6,236,-55,false);
  for(let i=2;i<boundary.length-1;i++)rail(k,...boundary[i],...boundary[i+1],false);
  rail(k,...boundary.at(-1),-279,-65.6,false);
  k.remove(/^行道树 · 示意$/);
  k.removeSurfaces(1037,1629);
  k.removeVolumes(77,364);
  const trees=[];
  let seed=721;
  const ran=()=>noise(++seed);
  function tree(x,y,r=3.9,h=9,kind=0,external=false,base=0){
    const a=ran()*tau,scale=.92+ran()*.21;
    // Keep the dormitory lobbies and the scholar pavilion clear. Relocate
    // the entire tree (including its collider) before checking spacing.
    if(x>=135&&x<=138&&y>=61&&y<=64)x-=3.6;
    if(x>-135&&x<-134&&y>14&&y<16)y=11.21;
    if(Math.abs(x-157.4)<1.9&&Math.abs(y+54.2)<1.6)x-=4;
    if(x>=100&&x<=109&&y>=7&&y<=15)y+=8;
    r*=scale;h*=scale;
    if(trees.some(t=>Math.hypot(x-t.x,y-t.y)<Math.min(3.2,r*.72)))return;
    trees.push({x,y,r,h,a,kind,seed:ran(),base,external});
    if(external)return;
    const w=(kind===3?.038:.057)*r;
    k.block(x-w,y-w,x+w,y+w,base,h*.4+base);
  }
  const varied=()=>[0,1,0,1,0,2,0,1][Math.floor(ran()*8)];
  function row(x0,y0,x1,y1,count,r,h,kind=-1,scatter=.6,out=false){
    for(let i=0;i<count;i++){
      const t=count===1?.5:i/(count-1),j=()=>(2*ran()-1)*scatter;
      tree(x0+t*(x1-x0)+j(),y0+t*(y1-y0)+j(),r,h,kind<0?varied():kind,out);
    }
  }
  k.group('园林 · 林荫路、木椅与庭灯');
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const y=-58.8+j*6.1;
      tree(s*(16.4+.86*ran()),y,4.57+1.1*ran(),10.3+ran()*2.4,j%3===2?1:0,false,.69);
    }
    row(s*22,-57,s*25,-17,6,4.97,10.61);
    tree(s*30.25,-54.47,5.46,12.13,1);
    row(s*30,-1,s*29,12,3,3.79,8.56);
    tree(s*34.16,10,3.41,9.65,2);
    tree(s*21.15,18.87,4.12,9.55,1);
    tree(s*34,-60,6.14,11.7,0);
    tree(s*24,-61.55,5.35,10.74,0);
    for(const y of [-19.2,-15.7,19.2]){
      const x=(y<0?24.68:29)*s;
      bench(k,x,y,-pi/2*s);
    }
    station(k,24.61*s,-12.43,-pi/2*s);
    for(const y of [-23.3,23.3])light(k,19.21*s,y);
    row(s*34.5,83.46,s*7.8,83.41,4,3.43,7.85,1);
  }
  tree(-20,-71.7,4.91,10.38,0);
  tree(22.8,-71.7,5.85,12.61,1);
  row(-276,-70.65,-43,-70.65,25,5.2,10.2,-1,.81,true);
  row(40,-70.65,176,-70.65,16,4.89,10.65,-1,.59,true);
  row(-276,-61.27,-173,-61.19,12,4.8,9.43);
  row(-156,-61.28,-47,-61.47,14,4.45,10.34);
  row(36,-60.34,187,-60.46,21,4.38,9.88);
  row(116,-54.36,191,-54.01,10,4.96,10.86,0,.8);
  row(35,-47,34,-24,4,4.8,9.14,1,1.34);
  row(-36,-37,-35,-22,3,4.54,9.43,1,1);
  row(-51,42,-51,69,5,2.1,8.48,3,.29);
  for(const y of [3,36.9,71.3]){
    row(-112,y,-86,y,5,3.56,8.95,-1,.47);
    if(y!==36.9)row(-69,y,-54,y,3,3.56,8.24,1,.44);
    for(const x of (y===36.9?[-113,-93]:[-113,-93,-67]))bench(k,x,y+1.68,pi);
    light(k,-81,y+1.18);
  }
  row(-122.4,-50,-122.4,97,20,3.54,9.33,1,.4);
  row(-134.65,-48,-134.65,70,16,3.12,9.48,0,.28);
  row(-141,26,-141,80,8,3.38,8.93,3,.37);
  row(-105,107,-54,107,8,3.32,9.4,0,.28);
  row(-35,91,27,91,9,4.65,10.04,-1,1.24);
  row(-32,103,-32,110,2,4.2,8.5,1);
  row(18,98,32,98,3,4.46,9.58,2);
  row(42,39,42,72,6,2.6,8.38,3,.13);
  row(111,-49,111,-6,6,4.4,10.39,0);
  row(81,-27,101,-27,4,4.35,10.2,1);
  row(113,-1,151,-1,5,3,8.72,3,.16);
  row(112,10.5,154,10.5,5,3.21,8.1,1,.32);
  row(113,62.86,152,62.86,6,3.22,8.91,0,.25);
  row(98,17,98,49,5,3.84,8.58,1,.47);
  row(194,-46,194,-4,7,4.99,12.58);
  row(46,84,45,119,6,3.41,8.77,0,.52);
  row(-248,17,-248,85,9,4.64,10.32);
  row(-237,-49,-237,7,7,5.47,11.71,0);
  row(-265,-55,-250,18,10,5.22,13.13,0);
  row(-245,-55,-260,-58,3,5.5,10.43,-1);
  for(let i=0;i<14;i++){
    let u=-58.4,v=i*10.9-75.9,a=-pi/7.5;
    tree(-176+u*cos(a)-v*sin(a),170+u*sin(a)+v*cos(a),4.32,11.96,i%3===0?1:0);
  }
  row(-85,114,-55,114,5,3.25,7.97,1,.41);
  row(-47.5,126,-46.9,143,3,3.19,9.27,0,.23);
  row(-39,158,-25,166,3,3.21,9.26,1,.19);
  row(-240,210,-238,259,6,5.71,13);
  for(const x of [-134,-124]){
    for(let y=-56;y<=99;y+=23.3)light(k,x,y);
  }
  for(const [x,y] of [[-47.5,-33],[-45,10.87],[-45,22],[-44.1,61.1],[-43,81],[35,86],
    [41,-8],[55,-14],[72,-5],[80,9],[85,26],[101,42],[101,57],[111,70],[152,71],[117,-25],
    [149,1.21],[172,1.21],[93,10],[78,61],[-53.4,118],[-26.1,114],[2.8,107],[14,112]])light(k,x,y);
  for(const [x,y,a] of [[-134,-29,pi/2],[-134,42,pi/2],[36,-7,pi],[110,62,pi],[103,16,pi/2],[15,88,0],
    [45,67,pi/2],[-32,87,0],[-97,108,pi],[-19,115,pi]])station(k,x,y,a);
  // A distant edge of woodland. The individual trees outside the campus are
  // scenery, never included in collision, map markers or the room graph.
  for(let i=1;i<boundary.length;i++){
    const [x,y]=boundary[i],[X,Y]=boundary[(i+1)%boundary.length];
    const L=Math.hypot(X-x,Y-y);
    for(const d of [6,23,51]){
      const ox=d*(Y-y)/L,oy=-d*(X-x)/L;
      row(x+ox,y+oy,X+ox,Y+oy,Math.ceil(L/9.1),6.88+d*.056,13.63+d*.094,-1,3.66,true);
    }
  }
  for(const y of [-106,-118,-140])row(-282,y,227,y,52,6.02,13.86,-1,3.06,true);
  return trees;
}
