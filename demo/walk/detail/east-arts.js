import {frame,matt as M,pi,tau,cos,sin,bush} from './core-parts.js';
import {artRoom} from './east-studios.js';
import {bench} from './grounds.js';

// The east wing's main span is still in the old building footprint. Extend
// towards the street, leaving the pre-existing lane open below the rotunda.
// Plan dimensions are metres. The number of floors follows the source model.
const pitch=3.84,levels=[.206,4.046,7.886,11.726],top=levels[0]+4*pitch;
const width=45.6,room=19.8,depth=14.86,edge=19.94;
const shell='wall:#f4eee1',brick='tile:#b45942',cap='tile:#f0e9d9',sash='metal:#64747a';
const stone='tile:#c4bdb1',rail='metal:#586e77',warm=0xe6cc9e;

function barrier(f,w){
  const {hit,box}=f;
  hit(0,0,.594,w,.171,1.188);
  box(shell,0,0,.164,w,.219,.328);
  box(M.stone,0,0,.33,w,.254,.074);
  for(const z of [.414,1.062,1.177])box(rail,0,0,z,w,.067,.058);
  const count=Math.ceil(w/.169);
  for(let i=0;i<=count;i++)box(i%6?sash:M.rail,w*(i/count-.5),0,.738,i%6?.023:.052,.049,.683);
}
function stair(f){
  const x=42.6,y=depth,run=4.46,landing=depth-run;
  const w=6,U=1.472;
  const S=f.child(x,0);
  S.solid(shell,-3,7.43,top*.5,.224,depth,top);
  S.solid(shell,2.876,7.43,top*.5,.248,depth,top);
  S.solid(shell,0,7.96,top*.5,6,.227,top);
  S.slab(stone,0,11.41,levels[0],w,6.9);
  S.solid(0xd6d4ca,1.45,13.656,1.231,2.91,.19,2.05);
  S.box('wood:#9c664f',1.46,13.762,1.194,1.76,.057,1.91);
  S.sign('器材间',1.46,13.8,1.76,1.07,.24,pi);
  for(const s of [-1,1])S.box(M.metal,1.46+s*.114,13.82,1.16,.045,.075,.226);
  for(let j=0;j<4;j++){
    const g=S.child(0,0,levels[j]);
    g.solid(shell,0,3.98,1.83,5.93,7.81,3.66);
    g.box(M.panes[2],0,8.111,2.94,4.57,.064,1.18);
    for(let u=-2;u<=2;u++)g.box(M.trim,u,8.152,2.93,.071,.067,1.191);
    g.sign((j+1)+' F',0,8.19,2.96,.834,.6,pi,'#fff1dc','#96523e');
    g.box(M.lamp,0,13.97,3.608,1.52,.185,.086);
    if(j===3){barrier(g.child(-1.437,depth),2.941);break}
    g.slab(stone,0,(landing+8.02)/2,pitch/2,5.92,landing-8.02,.176);
    g.hit(0,depth-run/2,1.931,.16,run,3.862);
    for(const s of [-1,1]){
      const y0=s<0?depth:landing,from=s<0?0:pitch/2;
      for(let i=0;i<12;i++){
        const y=y0+s*(i+.5)*run/12,z=from+(i+1)*pitch/24;
        g.slab(stone,s*U,y,z,2.827,run/12+.002,.206);
        g.box(0x857974,s*U,y-s*.149,z+.006,2.768,.041,.012);
      }
      for(const u of [s*.1,s*2.74]){
        g.beam(rail,[u,y0,from+1.018],[u,y0+s*run,from+2.938],.046);
        for(let i=0;i<=12;i+=3)g.box(rail,u,y0+s*run*i/12,from+.524+pitch*i/24,.05,.054,1.054);
      }
    }
  }
}

function bay(f,x,w,style,glass=true){
  const g=f.child(x,0),{box,solid}=g;
  solid(cap,0,0,.444,w,.229,.888);
  solid(shell,0,0,3.401,w,.21,.835);
  box(M.stone,0,-.052,.907,w+.05,.39,.098);
  for(const s of [-1,1])box(sash,s*w/2,-.021,1.939,.09,.185,2.098);
  if(glass){
    g.glass(0,0,1.955,w,.058,2.074);
    g.hit(0,0,1.955,w,.031,2.074);
  }else solid(M.panes[style%6],0,0,1.955,w,.122,2.074);
  box(sash,0,-.024,2.525,w,.151,.075);
  const n=Math.round(w/1.166);
  for(let j=1;j<n;j++)box(sash,w*(j/n-.5),-.019,1.94,.063,.13,2.018);
  box(cap,0,-.207,3.076,w+.077,.643,.111);
}
function entry(f,n,caption,accent){
  const {solid,box,sign}=f;
  solid(shell,0,0,3.47,3.18,.24,.73);
  for(const s of [-1,1]){
    solid(cap,s*1.39,0,1.53,.392,.231,3.06);
    solid('wood:#824735',s*1.16,.01,1.252,.134,.227,2.506);
    // Door leaves fold against the inside reveal, leaving a 2 m opening.
    box('wood:#a26c44',s*1.092,.56,1.18,.072,1.073,2.36);
    box(M.panes[5],s*1.044,.536,1.664,.026,.728,.786);
    box(M.metal,s*1.004,.934,1.084,.087,.055,.238);
    f.hit(s*1.092,.56,1.18,.08,1.073,2.36);
  }
  box('wood:#824735',0,-.029,2.494,2.406,.221,.12);
  box(M.panes[3],0,0,2.828,2.403,.079,.536);
  for(const u of [-.72,0,.72])box(sash,u,-.037,2.813,.063,.105,.55);
  box(accent,0,-.148,2.86,1.927,.095,.402);
  sign(n+'  '+caption,0,-.203,2.86,1.791,.276);
}
function studios(f,j){
  const g=f.child(0,0,levels[j]),{box,solid,slab}=g;
  const names=[['美术室','小礼堂'],['音乐室','器乐排练室'],['舞蹈室','合唱室'],['作品展厅','素描室']][j];
  const accent=[0x945043,0x345d69,0x875b43,0x206755][j];
  slab(stone,width/2,(depth+edge)/2,0,width,edge-depth,.21);
  for(let k=0;k<2;k++){
    const c=room*(k+.5);
    const hall=k===1&&j===0;
    slab(hall?'wood:#b48660':k||j===2?'wood:#d4a473':'tile:#d9d1c4',c,depth/2,0,room,depth,.219);
    const front=g.child(c,depth,0,pi);
    entry(front,(j+1)+'0'+(k+1),names[k],accent);
    for(const s of [-1,1]){
      bay(front,s*5.739,8.319,2,true);
      front.box(shell,s*5.788,-.119,1.879,.229,.306,3.638);
      front.box(0x2f4c56,s*5.788,-.283,1.921,.162,.041,.886);
      front.box(M.lamp,s*5.788,-.317,1.92,.126,.062,.526);
    }
    for(let b=0;b<4;b++){
      const x=c+(b-1.5)*4.95;
      bay(g,x,4.948,b+j,!hall);
      g.box(brick,x-2.466,-.192,1.85,.29,.645,3.71);
    }
    artRoom(g.child(c,depth/2),j,k);
  }
  solid(shell,room,depth/2,1.788,.206,depth,3.59);
  solid(shell,.104,depth/2,1.789,.208,depth,3.59);
  for(let i=0;i<3;i++){
    // Narrow vertical fins on the stair tower give each landing a scale cue.
    const z=1.978,x=42.61+(i-1)*1.478;
    box(M.panes[1],x,-.098,z,1.083,.163,2.812);
    box(M.trim,x,-.198,2.707,1.094,.147,.09);
  }
  box(brick,42.653,.028,1.85,5.967,.166,3.7);
  for(let u=0;u<10;u++){
    const x=width*u/9;
    solid(u%3===0?brick:shell,x,edge-.363,1.856,.439,.565,3.74);
    box(cap,x,edge-.292,3.395,.844,.854,.482);
    if(u===9)break;
    if(j)barrier(g.child(x+width/18,edge-.232),width/9-.31);
    box(M.lamp,x+width/18,17.013,3.52,1.46,.181,.065);
  }
  if(j){
    barrier(g.child(width-.124,17.377,0,pi/2),5.013);
    barrier(g.child(.126,17.377,0,pi/2),4.997);
  }
  // A pair of fine reveals on the projecting deck and a shaded soffit.
  for(const side of [-1,1]){
    const y=side<0?-.197:edge+.09;
    box(brick,width/2,y,3.564,width+.39,.456,.396);
    box(cap,width/2,y+.159*side,3.788,width+.623,.54,.153);
    box(0x79473b,width/2,y+.237*side,3.398,width+.417,.034,.048);
  }
  for(const x of [0,width]){
    box(cap,x,edge/2,3.666,.547,edge+.387,.366);
    for(let u=0;u<4;u++)box(brick,x,u*4.966,1.746,.534,.371,3.56);
    for(const y of [2.3,7.22,12.165])box(M.panes[(j+1)%6],x,y,1.98,.347,3.66,1.87);
  }
  g.box(brick,42.691,19.863,3.352,5.583,.218,.661);
  g.sign((j+1)+'F   '+names.join('   '),42.69,19.981,3.352,4.171,.345,pi);
}
function rotunda(f){
  const c=f.child(-6.02,3.61),r=6.47,n=32,arc=tau/n,d=2*r*Math.tan(arc/2);
  // Piers leave the original paved north-south lane open at ground level.
  for(let i=0;i<10;i++){
    const a=(i+.5)*tau/10;
    const x=5.74*cos(a),y=5.74*sin(a);
    if(Math.abs(x+1.98)<2.05)continue;
    c.cyl(stone,x,y,.29,.559,.58,10);
    c.cyl(shell,x,y,2.2,.342,3.72,12,.268);
    c.hit(x,y,2.005,.756,.756,4.01);
  }
  c.cyl(shell,0,0,3.923,r,.255,48);
  c.hit(0,0,3.908,9.23,9.23,.24);
  for(const z of levels.slice(1)){
    c.cyl(brick,0,0,z+1.71,r-.19,3.746,48);
    c.cyl(cap,0,0,z-.019,r+.176,.198,48);
    c.cyl(0xaa6a50,0,0,z+3.529,r+.241,.138,48);
    for(let i=1;i<n-1;i++){
      const a=arc*i;
      const g=c.child(r*cos(a),r*sin(a),z,a+pi/2);
      g.box(i%4===1?brick:M.panes[(i+z|0)%6],0,0,1.809,d+.017,.31,2.24);
      g.box(M.trim,.5*d,-.179,1.809,.085,.144,2.31);
      g.box(sash,0,-.171,2.398,d,.109,.084);
      g.box(brick,0,-.026,.337,d+.04,.394,.694);
    }
  }
  // Tiled conical cap with a ring of raised ribs and a skylight.
  c.cyl(cap,0,0,top-.163,r+.413,.226,48);
  c.cyl('tile:#a44f3c',0,0,top+.658,r+.446,1.52,48,1.24);
  for(let i=0;i<24;i++){
    const a=tau*i/24;
    c.beam(0xbb674d,[6.938*cos(a),6.938*sin(a),top-.084],[1.22*cos(a),1.22*sin(a),top+1.436],.061);
  }
  c.cyl(M.panes[4],0,0,top+1.551,1.29,.286,24);
  c.cyl(brick,0,0,top+1.756,1.376,.151,24,.96);
}
function roof(f){
  const g=f.child(0,0,top),{box}=g;
  box(stone,width/2,edge/2,-.091,width+.28,edge+.56,.255);
  g.hit(width/2,edge/2,-.091,width+.28,edge+.56,.255);
  for(const y of [-.018,edge]){
    box(shell,width/2,y,.394,width+.69,.26,.788);
    box(M.trim,width/2,y,.845,width+.79,.42,.128);
  }
  for(const x of [0,width]){
    box(shell,x,edge/2,.401,.263,edge,.816);
    box(M.trim,x,edge/2,.842,.394,edge+.394,.124);
  }
  for(let i=0;i<6;i++){
    const x=3.89+6.45*i;
    box(0x9c9589,x,7.36,.427,2.996,8.816,.772);
    box(M.panes[5],x,7.36,.878,3.176,8.937,.21);
    for(let j=0;j<=6;j++)box(M.trim,x,2.931+j*1.473,1.007,3.277,.128,.103);
  }
  box(brick,42.54,5.31,.906,5.848,10.148,1.88);
  box(cap,42.54,5.31,1.896,6.424,10.448,.202);
  for(const [y,a] of [[edge+.147,pi],[-.21,0]]){
    box(0x92483b,width/2,y,.714,10.751,.338,1.512);
    g.sign('艺  术  楼',width/2,y+(a?.19:-.19),.724,6.78,1.139,a,'#f4dfab');
  }
}
export function eastArts(k){
  k.remove(/^沿街楼$/);
  k.removeSurfaces(369,381);
  const f=frame(k,61,-54);
  k.group('艺术楼 · 双跑楼梯与连廊');
  stair(f);
  for(let j=0;j<4;j++){
    k.group('艺术楼 · '+(j+1)+'F');
    studios(f,j);
  }
  k.group('艺术楼 · 弧面窗塔与采光顶');
  rotunda(f);roof(f);
  k.group('艺术楼 · 入口与园路');
  f.slab('paving:#cbc6b9',22.81,21.095,.106,48.74,2.31,.153);
  f.slab('paving:#d7ccc1',12.01,32.788,.091,4.922,21.17,.124);
  f.slab('paving:#d5cfbe',.924,22.406,.096,18.65,1.836,.112);
  for(const x of [2.27,18.46,26.67,43.239]){
    f.solid(0xb69e8d,x,20.928,.235,2.52,.967,.269);
    bush(f,x,20.926,.355,2.431,.847,.647,x);
  }
  for(const x of [66.3,82.9,98.6])bench(k,x,-30.61,0,.06);
  f.solid(brick,3.77,21.719,1.051,3.582,.376,1.894);
  f.sign('艺术楼',3.77,21.924,1.347,2.717,.58,pi,'#ffefc9');
  f.sign('ARTS',3.77,21.924,.817,1.273,.206,pi,'#ffe8cd');
  k.zone('艺术楼',83.8,-44.03,45.6,19.94,levels,'arts');
  k.stop('艺术楼',73.1,-13.47,pi-.286,.091,.218);
  for(const [i,n1,n2] of [[0,'美术室','小礼堂'],[1,'音乐室','器乐排练室'],[2,'舞蹈室','合唱室'],[3,'作品展厅','素描室']]){
    for(const [j,name] of [n1,n2].entries()){
      const yaw=i===1?-.188:i===2&&j===0?.278:i===0&&!j?.209:0;
      k.stop(name,70.9+room*j,-45.57,pi+yaw,levels[i],i===0&&j?-.007:-.098);
    }
  }
}
