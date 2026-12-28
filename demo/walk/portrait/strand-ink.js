import {rgb,tint,shade,section,pow,mix,spline,smooth,bell,TAU} from './surface.js';
import {follow} from './strand-surface.js';
const {sin,cos,abs,min,max,sqrt,PI,asin}=Math;

// Narrow cranium used by the ink portraits. Nominal measurements are in
// millimetres before the character's stature and build are applied.
const contour=[
  [1444,91,114,-27],[1490,106,139,-17],[1547,119,148,-8],
  [1580,127,157,-5],[1610,133,161,-5],[1650,139,163,-7],
  [1700,145,161,-12],[1750,145,150,-15],[1790,132,136,-18],
  [1821,105,112,-20],[1845,79,83,-22],[1861,48,52,-22],
  [1867,23,24,-21],[1869,.53,.56,-21]
];
export function head(y){return section(contour,y)}
export function polar(a,y,r=0){
  const [,w,d,z]=head(y),k=mix(.91,1,smooth(1670,1827,y));
  return [(w+r)*pow(sin(a),k),y,z+(d+r)*pow(cos(a),k)];
}
export function front(x,y){
  const [,w,d,z]=head(y),k=mix(.91,1,smooth(1670,1827,y));
  return z+d*pow(max(.018,1-(abs(x)/w)**(2/k)),k*.5);
}

// Keep the hue selected in the editor. A cool bounce on one side and a
// warm key on the other sit between inked edges and near-black undersides.
export function ink(colour,cut){
  const dark=colour===0x272434||colour===0x20273b;
  const colourway={0x272434:0x302c3e,0x20273b:0x2c2d47,0x412931:0x6b413e,0x563335:0x583e3a};
  const c=rgb(colourway[colour]??colour);
  const base=tint(c,0x14152c,.082),shadeA=tint(c,0x140f22,.66);
  const right=rgb(dark?0xd59e99:0xffbd87),left=rgb(dark?0x8884b0:0xc18986);
  const k=dark?1.17:1.02;
  const band=([x,y,z])=>1714+39*(x/147)**2+8*bell(z-46,54);
  function tone(p,q,seed,hi=0,under=false,light=1){
    const [x,y,z]=p;
    const edge=smooth(.816,1,abs(q));
    const stripe=bell(q+.46,.073)*.157+bell(q-.346,.215)*.094;
    const rim=smooth(58,159,x)+.357*smooth(-80,-158,x);
    const coarse=.14*sin(seed*7.3+q*2.4)+.041*sin(seed*3.41);
    const low=.27*bell(y-1570,63)+.09*bell(y-1091,85);
    const b=(.862+stripe+.68*coarse+.52*rim-low+.146*bell(y-1810,76))*k*light;
    const col=tint(shade(base,max(.3,b)),shadeA,under?.73:.838*edge);
    if(under)return col;
    const spec=smooth(-39,125,x);
    const sky=tint(left,right,spec);
    const thin=.39+.61*bell(q+.12,.73);
    const fade=.69+.31*sin(seed*4.2)+.16*spec;
    const reflection=hi*thin*fade*(1-edge*.62);
    return tint(col,sky,max(0,reflection*(.31+.24*spec)+.009*(q+1)*light));
  }
  return {base,tone,band,dark};
}

// Each blade is a bent, double-surfaced section. Sampling the thin edge and
// the exposed side more densely than the underside preserves the dark line.
// Coordinates on a front blade are [x,y,halfWidth,lift,tilt]. Free blades
// are [x,y,z,halfWidth,twist,tilt]. Angle and tilt are in radians.
const near=[-1,-.941,-.798,-.574,-.389,-.19,.017,.278,.524,.786,.941,1,.67,.08,-.76];
const slim=[-1,-.741,-.24,.22,.714,1,0];
export function leaf(h,ink,rows,seed,opts={}){
  const {free=false,slender=false,gain=1,depth=1.91,steps=4,skin=free?follow:'Head'}=opts;
  const cross=slender?slim:near,N=cross.length,frontEdge=slender?5:11;
  const span=(rows.length-1)*steps;
  const rings=Array.from({length:span+1},(_,i)=>[i/span,0,0]);
  const center=t=>{
    const [x,y,z]=spline(rows,t);
    return [x,y,free?z:front(x,y)];
  };
  // Slip a broken band of light into the surface itself. It follows the
  // wave of each lock and subdivides only where a reflection is visible.
  const val=t=>{const p=center(t);return p[1]-ink.band(p)};
  if(!slender&&val(.048)>4&&val(.92)<-4&&!opts.noglint){
    let lo=.04,hi=.912;
    for(let i=0;i<12;i++){
      const t=(lo+hi)*.5;
      if(val(t)>0)lo=t;else hi=t;
    }
    const root=(lo+hi)*.5;
    const g=max(.009,min(.061,14*.018/max(1,val(root-.009)-val(root+.009))));
    const extra=(.18+.13*sin(seed))*.5;
    const c=root+g*extra;
    if(c-1.25*g>0&&c+1.28*g<1){
      for(let i=rings.length-2;i>0;i--)if(abs(rings[i][0]-c)<g*1.33)rings.splice(i,1);
      rings.push([c-1.25*g,0,g],[c-.49*g,0,g],[c-.37*g,1,g],
        [c+.16*g,.88,g],[c+.29*g,0,g],[c+1.2*g,0,g]);
      rings.sort((a,b)=>a[0]-b[0]);
    }
  }
  h.grid(N,rings.length-1,(u,v,i,j)=>{
    const q=cross[i],under=i>frontEdge;
    const line=.217*sin(i*8.75+seed*7.5)+.26*cos(q*4.8+seed*2.8);
    const [p0,shine,size]=rings[j];
    const t=p0+line*size*1.14;
    const r=spline(rows,t);
    const x=r[0],y=r[1];
    const angle=free?r[4]||0:0,roll=free?r[5]||0:r[4]||0;
    const w=max(.27,r[free?3:2]);
    const dx=q*w*cos(roll),dy=q*w*sin(roll);
    const xx=x+dx*cos(angle),yy=y+dy;
    const d=min(w*.66,depth)*(1-q*q)*(under?-.54:1);
    const end=free?[xx+d*sin(angle),yy,r[2]-dx*sin(angle)+d*cos(angle)]:
      [xx,yy,front(xx,yy)+r[3]+d];
    const k=under?.77:gain;
    return [end,ink.tone(end,q,seed,shine,under,k),skin];
  },{loop:true,caps:true,flip:true});
}
export function thread(h,ink,points,seed,light=1,bind=follow){
  const rows=points.map(([x,y,z,w])=>[x,y,z,w,w*.78]);
  h.sweep(rows,(p,a,t)=>ink.tone(p,cos(a),seed,.46*bell(ink.band(p)-p[1],13),
    sin(a)<-.24,light),6,4,[0,0,1],bind);
}

export function crown(h,ink,cut,part){
  const loose=[2,7,8,12,13].includes(cut);
  const border=[[0,1752],[.3,1755],[.78,1717],[1.02,1660],[1.23,1618],
    [1.48,1607],[1.73,1605],[2,1556],[2.41,1512],[PI,1499]];
  const partAt=z=>part*(.71+.31*bell(z-85,75))-3.6*cos(z*.021);
  const partHeight=(x,z)=>{
    const u=x-partAt(z);
    return (.41*sin(z*.173)+3.3*bell(abs(u)-31,22)-2.63*bell(u,5.64))*bell(z-54,121);
  };
  h.grid(84,24,(u,v)=>{
    const a=u*TAU,t=Math.acos(cos(a));
    const opening=cut===7||cut===10||cut===11||cut===13;
    const start=section(border,t)[1]+(loose?0:35*smooth(1.89,2.48,t))-
      (opening?23*smooth(.956,.52,t):0);
    const y=mix(start,1869,sin(v*PI*.5));
    const stroke=a*17+.46*cos(a*8)+2.44*v;
    const w=1-smooth(1760,1856,y);
    const recess=1-smooth(-.013,.113,v);
    const r=(.786*sin(stroke)+.58*sin(a*33+v*2))*w-recess*(14+11*smooth(1680,1500,y));
    const p=polar(a,y,r);
    if(!loose){
      p[2]+=22*smooth(1.9,2.76,t)*smooth(1611,1534,y);
      p[0]*=1-.071*smooth(1.97,2.42,t)*smooth(1601,1533,y);
    }
    p[1]+=partHeight(p[0],p[2])*(1-w);
    const colour=ink.tone(p,.57*cos(stroke)*w,.8,0,false,loose?.71:.92);
    return [p,colour];
  },{loop:true});
  if(!loose){
    // Blend the occipital edge into the back of the neck. A short inward
    // return closes the underside when viewed from a low camera.
    const rows=[[1488,52,61,6],[1498,72,81,4],[1518,92,108,6],[1542,110,125,-1],
      [1569,117,148,-4],[1592,117,148,-7],[1610,121,149,-7]];
    h.grid(40,13,(u,t)=>{
      const a=PI+(2*u-1)*1.188;
      const y=mix(1491+24*abs(2*u-1)**2+1.3*sin(a*13),1610,t);
      const [,x,d,z]=section(rows,y);
      const p=[x*sin(a),y,z+d*cos(a)];
      return [p,ink.tone(p,.31*cos(a*17),.63,0,false,.83)];
    });
  }
  const rows=Array.from({length:10},(_,j)=>{
    const t=j/9,y=mix(1801,1868,sin(PI*t*.48));
    const [,w,d,c]=head(y);
    const z=c+d*sqrt(max(.04,1-(partAt(c+d)/w)**2)),x=partAt(z);
    return [x,y+partHeight(x,z)+.87,z+.83,.39+1.42*sin(t*PI),.86];
  });
  h.sweep(rows,tint(ink.base,0xb87766,.33),6,2,[0,1,.37]);
}
