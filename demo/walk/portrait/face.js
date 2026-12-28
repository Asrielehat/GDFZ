import * as T from 'three';
import {Part,TAU,mix,smooth,clamp,pow,section,shade,tint,bell} from './surface.js';
import {blend} from './rig.js';
import {feminine} from './features-feminine.js';
import {animeGlasses} from './anime-glasses.js';

// A continuous rounded head, seen from +Z. The flatter frontal arc echoes the
// campus classic's bevelled face, while the cheek and chin rings vary by preset.
const contours=[
  [1458,  7,  9,0, 23],[1462, 58, 65,0, 21],[1472, 91, 93,0, 19],
  [1491,122,124,0, 15],[1518,149,144,0, 11],[1550,166,157,0,  8],
  [1586,175,164,0,  5],[1625,178,168,0,  3],[1674,178,168,0,  0],
  [1725,172,163,0, -3],[1764,160,158,0,-10],[1797,139,143,0,-16],
  [1825,105,118,0,-18],[1845, 69, 78,0,-20],[1855,  8,  9,0,-21]
];
const shapes=[
  [0,0,0,0],[-.025,-.059,-.044,-8],[-.036,-.038,-.015,-6],
  [-.023,-.044,-.08,5],[.041,.015,-.018,10],[.012,-.04,-.044,0]
];
function faceShape(profile){
  const {face,design=1}=profile;
  const [cheek,jaw,chin,up]=shapes[face];
  const exponent=[.712,.898,.834][design];
  const rows=contours.map(([y,w,d,x,z])=>{
    const k=1+cheek*bell(y-1574,63)+jaw*bell(y-1516,39)+chin*bell(y-1473,31);
    const round=design===0?15*bell(y-1494,52):0;
    const lift=up+(face===2?22:8);
    return [y+lift*smooth(1574,1458,y),w*k+round,d+round*.5,x,z,exponent];
  });
  const front=(x,y)=>{
    const [,w,d,,z,e]=section(rows,y);
    return z+d*(1-clamp(Math.abs(x)/w)**(2/e))**(e*.5);
  };
  return {rows,front};
}
function head(part,skin,profile,shape){
  const {rows}=shape,{face,design=1}=profile;
  part.loft(rows,([x,y,z])=>{
    const glow=bell(Math.abs(x)-105,29)*bell(y-1576,14)*smooth(68,145,z);
    return tint(skin,0xe78d7c,glow*(face>=3?.19:.074));
  },60,3);
  part.loft([[1318,103,109,0,0],[1384,89,92,0,0],[1447,71,70,0,-2],
    [1495,70,73,0,-4],[1550,82,87,0,-5]],([,y])=>shade(skin,.91-.05*bell(y-1470,40)),24,3,null,
    (x,y)=>y<1470?blend('Chest','Neck',smooth(1410,1470,y)):blend('Neck','Head',smooth(1475,1555,y)));
  for(const s of [-1,1]){
    const w=177+(face===4?5:0);
    part.oval([s*w,1598,4],[28,40,32],tint(skin,0xd8886e,.09),20,14);
    if(design!==0)part.oval([s*(w+9),1599,27],[12.6,20.4,6.7],tint(skin,0xd17561,.32),14,9);
  }
  if(design===2)part.oval([0,1588,shape.front(0,1588)-3.2],[9.5,7.9,8],shade(skin,.978),16,9);
}
// Width, height, eye tilt, spacing and eyebrow arch. The little catchlights are
// independent rounded solids, not textures, and fold away with the eyelids.
const eyes=[
  [17,23,.035,72],[15,13,-.035,72],[17,20,-.105,72],
  [21,27,.055,73],[23,28,.011,75],[19,24,.16,73]
];
const brows=[
  [29,3.95,3,2],[32,4.9,1.6,-1],[31,4.15,1.8,4.6],
  [27,3.4,4.65,.55],[26,3.62,5.2,-.72],[29,3.5,2.8,3.52]
];
function eye(d,profile,s,hair,shape,blink){
  const {design=1}=profile,{front}=shape;
  const [w,h,slope,cx]=eyes[profile.eyes],soft=profile.eyes>=3;
  const scale=[.876,1.13,1][design];
  const cy=[1620,1606,1616][design]+(s===1?.42:0);
  const smile=profile.eyes===1,rx=w*scale,ry=h*scale;
  const start=d.p.length;
  const arc=u=>cy+slope*rx*u+(smile?5.65:-4.4)*(1-u*u);
  if(smile){
    const path=Array.from({length:9},(_,i)=>{
      const t=i/4-1,x=s*(cx+22*t),y=cy+8.72*(1-t*t);
      return [x,y,front(x,y)+2.1,5.42-2.8*t*t,3.95];
    });
    d.sweep(path,0x332430,10,3);
    for(let i=start;i<d.p.length;i+=3){
      const x=d.p[i]*1000,y=d.p[i+1]*1000;
      blink[i+1]=-10*(1-Math.min(1,(Math.abs(x)-cx)**2/484))*.001;
    }
  }else{
    const pupil=(u,v,dep)=>{
      const x=s*(cx+u*rx),y=cy+(v+slope*u)*ry;
      return [x,y,front(x,y)+dep];
    };
    // A convex dark-amber iris with one large glint, a secondary pinlight
    // and an understated lower arc. All layers rest on the cheek surface.
    d.oval([0,0,0],[1,1,1],(p,u,v)=>{
      const base=design===0?0x261e2c:0x211b28;
      const colour=soft?0x925032:0x744234;
      return tint(base,colour,bell(v-.166,.163)*.79);
    },24,15,([x,y,z])=>pupil(s*x,y,1.95+5.4*z));
    const shine=[[s*-.29,.382,.247]];
    if(design!==0)shine.push([s*.39,-.426,.116]);
    for(const [x,y,r] of shine){
      const v=pupil(x,y,7.31);
      d.oval(v,[rx*r,rx*r*1.08,1.57],0xfffffb,12,7);
    }
    if(soft&&design!==0){
      const row=[[.5,.77,1.9],[.84,.56,2.52],[1.06,.49,2.22],[1.27,.64,.44]];
      d.sweep(row.map(([u,v,r])=>[...pupil(u,v,2.3),r,1.73]),0x382a30,7,2);
    }
    const end=d.p.length;
    // The eyes retract under a curved line. Keep the keys non-degenerate.
    const closed=Array.from({length:9},(_,i)=>{
      const t=i/4-1,x=s*(cx+rx*t),y=arc(t);
      return [x,y,front(x,y)-9,3.75-1.76*t*t,2.82];
    });
    d.sweep(closed,0x2f2230,9,3);
    for(let i=start;i<d.p.length;i+=3){
      const x=d.p[i]*1000,y=d.p[i+1]*1000,z=d.p[i+2]*1000;
      const t=T.MathUtils.clamp((Math.abs(x)-cx)/rx,-1,1),line=arc(t);
      if(i<end){
        const target=line+(y-cy)*.073;
        blink[i+1]=(target-y)*.001;
        blink[i+2]=(front(x,target)-2.1+.094*(z-front(x,y))-z)*.001;
      }else blink[i+2]=.0106;
    }
  }
  const [length,weight,rise,slopeB]=brows[profile.brow];
  const path=Array.from({length:9},(_,i)=>{
    const t=i/4-1,x=s*(cx+t*length),y=cy+(profile.specs?66:49)+rise*(1-t*t)+slopeB*t+(s>0?.54:-.54)
      +.853*(profile.browHeight||0)+.595*(t+.2)*(profile.browAngle||0);
    return [x,y,front(x,y)+1.76,weight*(1-.54*t*t-.21*t),1.87];
  });
  d.sweep(path,tint(hair,0x543832,.38),10,2);
}
function smile(d,profile,shape,delta){
  const {face,design=1}=profile,{front}=shape;
  const start=d.p.length,cy=[1562,1548,1559][design]-(face===1?7:0);
  const width=[26.5,52,23,23,26,27][face],arc=[10,8,3.65,10.2,12,11.4][face];
  const open=face===1||design===1&&(face===4||face===5);
  if(!open){
    const lip=Array.from({length:13},(_,i)=>{
      const t=i/6-1,x=width*t,y=cy+arc*(t*t-.36)+t*.67;
      return [x,y,front(x,y)+1.71,3.74-.77*t*t,2.3];
    });
    d.sweep(lip,0x7e3838,9,2);
    for(const p of [lip[0],lip.at(-1)])d.oval(p.slice(0,3),[2.82,2.93,2.1],0x7e3838,8,6);
  }else{
    const wide=face===1;
    function ribbon(f,z,c,w=1){
      d.grid(28,6,(u,v)=>{
        const t=(u*2-1)*w*.999,thick=(1-t*t)**.74;
        const x=width*t,y=cy+arc*t*t+f(v,thick,t);
        return [[x,y,front(x,y)+z],typeof c==='function'?c(u,v):c];
      });
    }
    ribbon((v,k)=>mix(wide?-21:-16,wide?12:6,v)*k,2.3,0x813734);
    if(wide)ribbon((v,k)=>mix(-4,9.5,v)*k,3.1,0xfff7e9,.89);
    ribbon((v,k,t)=>mix((wide?-16.5:-13.6)*k,-7-14*t*t,v),3.3,0xe48078,.55);
  }
  for(let i=start;i<d.p.length;i+=3){
    const x=d.p[i]*1000,y=d.p[i+1]*1000;
    const a=x*1.17,h=y+(x/width)**2*8+.17*(y-cy);
    delta[i]=(a-x)*.001;delta[i+1]=(h-y)*.001;
    delta[i+2]=(front(a,h)-front(x,y))*.001;
  }
}
const frames=[
  [0x32293a,0x544658,54.8,41.3,3.03,.87],
  [0x423947,0x9e8e84,55,45.1,2.76,.97],
  [0x232439,0x1e2233,56,39,5.54,.64],
  [0xa25943,0xd7886d,54.9,41.7,3.32,.92]
];
function glasses(parts,profile){
  const wire=new Part('Frames','Head',{roughness:.38,metalness:.29});
  const glass=new Part('Lenses','Head',{transparent:true,opacity:.027,roughness:.24,depthWrite:false,side:T.DoubleSide});
  const [rim,temple,w,h,thick,e]=frames[profile.frame],cy=[1624,1610,1620][profile.design??1];
  for(const s of [-1,1]){
    const lens=(a,r)=>{
      const u=pow(Math.cos(a),e),v=pow(Math.sin(a),e);
      const x=72+r*(w+1.3*v)*u;
      return [s*x,cy+r*(h*v+3*u),190-25*(x/132)**2+1.5*(1-r*r)];
    };
    const loop=Array.from({length:53},(_,i)=>{
      const a=TAU*i/52;return [...lens(a,1),thick+.47*Math.sin(a)];
    });
    wire.sweep(loop,(p,a,t)=>tint(rim,temple,smooth(.04,-.47,Math.sin(t*TAU))),9,1);
    glass.grid(48,4,(u,v)=>[lens(u*TAU,.003+.997*v),0xc3e7f6],{loop:true,flip:s===1});
    const [x,y,z]=lens(.35,1);
    wire.sweep([[x,y,z,thick],[s*137,y,z-3,3.7],[s*158,y+2,130,3.25],[s*179,1641,73,3.1],
      [s*185,1641,15,3.3],[s*178,1620,-12,3.1]],rim,8,3);
    wire.oval([s*135,y+1,z-.49],[4.3,3.8,3.12],profile.frame===1?0xe3dad6:0xe6b16b,10,7);
  }
  wire.sweep([[-20,cy+9,189,thick],[-14,cy+14,191,thick],[0,cy+17,193,thick],
    [14,cy+14,191,thick],[20,cy+9,189,thick]],rim,9,3);
  parts.push(wire,glass);
}
export function makeFace(parts,skin,hair,specs,profile){
  const face=new Part('Face','Head',{roughness:.88});
  const details=new Part('Features','Head',{roughness:.65});
  const blink=[],grin=[];
  if(profile.face>=3){
    feminine(face,details,skin,hair,profile,blink,grin);
  }else{
    const geometry=faceShape(profile);
    head(face,skin,profile,geometry);
    for(const s of [-1,1])eye(details,profile,s,hair,geometry,blink);
    smile(details,profile,geometry,grin);
  }
  details.shapes={Blink:blink,Smile:grin,...details.turn,...details.looks};
  parts.push(face,details);
  if(specs)(profile.face>=3?animeGlasses:glasses)(parts,profile);
  return {face,details};
}
