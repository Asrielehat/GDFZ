import {geographyEntrance} from './science-parks-landmarks.js';
import {pi,tau,sin,cos,matt as M} from './core-parts.js';

const bronze='metal:#b88745',gold='metal:#e7bf6b',deep=0x315757;
const stone='paving:#bdb9a5',bright=0xdcd6ba,iron='metal:#567161';
const floor=.128;

// A teaching model: concentric open meridians and parallel circles suspended
// on a tilted axle. All rings are actual rods; daylight passes through them.
function instrument(f){
  // The photographed globe is a small garden exhibit. Scale the geometry,
  // label and every matching collision together.
  const d=.598;
  const point=p=>p.map(v=>v*d);
  const beam=(m,a,b,r,n)=>f.beam(m,point(a),point(b),d*r,n);
  const box=(m,...v)=>f.box(m,...point(v));
  const cyl=(m,x,y,z,r,h,n,top=r)=>f.cyl(m,...point([x,y,z,r,h]),n,top*d);
  const hit=(...v)=>f.hit(...point(v));
  const oval=(m,...v)=>f.oval(m,...point(v));
  const sign=(s,x,y,z,w,h,a,col)=>f.sign(s,...point([x,y,z,w,h]),a,col);
  cyl(deep,0,0,.204,1.638,.408,40,1.554);
  cyl(bronze,0,0,.418,1.571,.056,40);
  cyl('tile:#d0c4a3',0,0,.688,1.466,.543,36,1.221);
  cyl(bronze,0,0,.957,1.309,.069,36);
  cyl(deep,0,0,1.162,.552,.411,20,.392);
  cyl(gold,0,0,1.366,.444,.04,20);
  hit(0,0,1.757,2.887,2.857,3.515);
  hit(0,0,.224,3.217,3.216,.448);
  box(0x295754,0,-1.422,.664,1.486,.072,.422);
  sign('经 纬 圈',0,-1.468,.664,1.291,.273,0,'#f9dda1');
  const c=cos(.409),s=sin(.409),h=3.187;
  const tilt=(x,y,z)=>[x*c+z*s,y,h-x*s+z*c];
  const circle=(formula,n,r,mat)=>{
    for(let i=0;i<n;i++)beam(mat,formula(i*tau/n),formula((i+1)*tau/n),r,7);
  };
  const earth=1.181;
  // Oblique axis, equator and three pairs of longitude semicircles.
  beam(gold,tilt(0,0,-1.859),tilt(0,0,1.859),.052,8);
  for(const q of [-1,1]){
    oval(gold,...tilt(0,0,q*1.883),.106,.106,.106);
    const x=q*.957;
    beam(iron,[q*.36,0,1.289],[x,0,1.707],.058,7);
  }
  for(const a of [-.655,0,.655]){
    const R=earth*cos(a),z=earth*sin(a);
    circle(t=>tilt(R*cos(t),R*sin(t),z),32,a?.031:.056,a?bronze:gold);
  }
  for(let i=0;i<3;i++){
    const t=i*pi/3;
    circle(a=>tilt(earth*cos(a)*cos(t),earth*cos(a)*sin(t),earth*sin(a)),32,.034,iron);
  }
  oval('metal:#397c9e',0,0,h,.869,.869,.869);
  circle(t=>[1.773*cos(t),0,h+1.773*sin(t)],44,.069,bronze);
  circle(t=>[1.685*cos(t),0,h+1.685*sin(t)],44,.018,gold);
  circle(t=>[1.455*cos(t),1.455*sin(t),h],36,.045,bronze);
  for(let i=0;i<24;i++){
    const t=i*pi/12,r=i%3===0?1.574:1.648;
    beam(gold,[r*cos(t),0,h+r*sin(t)],[1.767*cos(t),0,h+1.767*sin(t)],.018,5);
  }
}

// Successive strata are offset rather than stacked copies. There are no
// survey elevations attached to this illustrative contour table.
function terrain(f){
  const {solid,box,tri,quad,sign}=f;
  solid('wall:#795038',0,0,.379,3.715,2.146,.758);
  solid(stone,0,0,.816,3.889,2.242,.137);
  box(0x518d91,0,0,.906,3.781,2.171,.045);
  const levels=[0x7ca264,0x70904e,0x90a15b,0xc7ae72,0xc29868,0xb87e4c,0xd1aa83];
  for(let n=0;n<levels.length;n++){
    const cx=.076*n-.24,cy=.029*n-.051,h=.918+n*.127;
    const point=(j,z)=>{
      const angle=tau*j/12,r=1+.122*sin(3*angle+.18*n)+.084*cos(5*angle);
      return [cx+(1.408-.178*n)*cos(angle)*r,cy+(.781-.081*n)*sin(angle)*r,z];
    };
    for(let i=0;i<12;i++){
      const a=point(i,h),b=point(i+1,h),p=point(i,h+.127),q=point(i+1,h+.127);
      quad(levels[n],a,b,q,p);
      tri(levels[n],[cx,cy,h+.127],p,q);
    }
  }
  box(deep,0,-1.11,.487,2.71,.081,.362);
  sign('等 高 线    ·    地 形',0,-1.167,.497,2.218,.228,0,'#fff0c6');
  f.hit(0,0,1.174,3.228,1.863,1.074);
}

function weather(f){
  const {box,cyl,beam,sign,hit}=f;
  const pale=0xf3f1dd;
  for(const a of [-1,1])for(const b of [-1,1]){
    box(pale,a*.49,b*.321,1.069,.081,.079,2.139);
    beam(pale,[a*.484,b*.317,.54],[0,0,1.19],.039,6);
  }
  box(0x969e8b,0,0,1.67,.962,.58,.788);
  for(let i=0;i<10;i++){
    for(const q of [-1,1]){
      box(pale,0,q*.308,1.313+i*.079,.982,.115,.047);
      box(pale,q*.482,0,1.313+i*.079,.098,.648,.047);
    }
  }
  box(pale,0,0,1.223,1.217,.845,.077);
  box(pale,0,0,2.114,1.373,.977,.093);
  box(pale,0,0,2.233,1.411,.99,.079);
  box(deep,0,-.387,1.657,.812,.03,.239);
  sign('百叶箱',0,-.422,1.657,.671,.166);
  hit(0,0,1.157,1.279,.887,2.316);
  cyl(M.rail,-1.073,0,1.619,.057,3.238,8);
  hit(-1.073,0,1.619,.16,.16,3.238);
  for(let i=0;i<3;i++){
    const a=tau*i/3+.19;
    beam(iron,[-1.073,0,3.118],[-1.073+.361*cos(a),.361*sin(a),3.118],.016,5);
    f.oval(bronze,-1.073+.39*cos(a),.39*sin(a),3.118,.094,.127,.094,a);
  }
}

export function geographyCircle(k,f,seat){
  f.cyl(stone,0,0,.067,9.735,.122,56);
  f.cyl('grass:#6c824c',0,0,.116,9.678,.033,56);
  f.cyl('paving:#d4cbb5',0,0,.122,4.013,.033,48);
  // Footprint of a circular floor, clipped to a close set of chords.
  for(let i=0;i<28;i++){
    const y=(i-13.5)*.687;
    f.hit(0,y,.066,2*Math.sqrt(9.69**2-y*y),.689,.132,0,1);
  }
  const g=f.child(0,0,floor);
  geographyEntrance(g);
  // Compass is tied to the measured north-up aerial, not the map canvas.
  const north=Math.atan2(-.781,-.625)-.201;
  for(let i=0;i<8;i++){
    const a=north+i*pi/4;
    const star=g.child(0,0,.012,a);
    const r=i%2===0?3.421:2.653;
    star.tri(i===0?0xb8583b:deep,[0,0,0],[r,0,0],[1.22,.827,0]);
    star.tri(i===0?0xdb7448:bronze,[0,0,0],[1.22,-.827,0],[r,0,0]);
  }
  for(let i=0;i<48;i++){
    const t=i*tau/48;
    g.box(bronze,3.704*cos(t),3.704*sin(t),.016,.427,.037,.017,t);
  }
  instrument(g);
  terrain(g.child(-6.672,.095,0,pi/2));
  weather(g.child(6.754,1.385,0,-pi/2));
  for(const s of [-1,1])seat(g.child(s*5.481,5.103,0,-s*.71));
  const marker=g.child(0,7.421);
  marker.solid('wall:#a85537',0,0,.872,5.994,.537,1.745);
  marker.box('tile:#efebd7',0,0,1.751,6.225,.738,.154);
  marker.box(bright,0,-.283,.343,5.779,.072,.066);
  marker.sign('地 理 园',0,-.296,1.098,3.958,.738,0,'#fff4d6');
  marker.sign('自 然 地 理      天 文 观 测',0,-.298,.581,3.918,.232,0,'#ffedbf');
  for(const s of [-1,1])marker.box(M.lamp,s*2.585,-.326,1.152,.127,.071,.696);
  const [x,y]=f.coords(0,-7.363,0);
  k.zone('地理园',...f.coords(0,0,0).slice(0,2),19.462,19.462,[.132],'garden',.201);
  k.stop('地理园',x,y,-.721,.132,-.136);
}
