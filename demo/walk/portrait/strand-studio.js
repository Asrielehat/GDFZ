import {mix,smooth,section,pow,bell} from './surface.js';
import {ink,thread,crown,front,polar,leaf} from './strand-ink.js';
import {bangs,sidesweep,partCentre} from './strand-part.js';
import {sides,follow} from './strand-surface.js';
import {gathered} from './strand-tied.js';

const {sin,cos,PI,abs,max}=Math;
const upper=[
  [1510,158,167,-15],[1585,161,173,-9],[1650,164,175,-8],
  [1710,162,172,-12],[1750,152,158,-16],[1790,135,143,-18],
  [1821,107,116,-20],[1845,78,81,-23],[1860,39,51,-22]
];
const ends=[
  [1003,188,47,-160],[1149,187,46,-161],[1293,173,60,-158],
  [1388,164,88,-119],[1453,157,127,-62],[1494,155,155,-27]
];
const bobEnds=[
  [1402,69,72,-42],[1439,118,116,-34],[1467,140,145,-24],[1495,154,158,-19]
];
function curtain(h,ink,cut,profile){
  const short=cut===2||cut===8,wavy=cut===13;
  const pack=profile.bag&&profile.pack!==2;
  const end=({2:1503,7:1033,8:1447,12:1321,13:1140})[cut];
  const rows=[...(short?bobEnds:ends),...upper];
  // A contiguous lining keeps the nape closed. In front of it each long
  // panel has independent fall, shading and a curved, asymmetric point.
  function point(t,q,d=0,dy=0){
    const hem=end+(short?9:29)*sin(q*2.6)**2+(short?6.7:17)*sin(17*q);
    const y=mix(1856,hem+dy,t);
    const [,w,l,c]=section(rows,y);
    const b=smooth(1780,1510,y),a=smooth(1591,1341,y);
    const angle=PI+q*(1.98-.45*a+(short?.12*b:0))+.103*sin(5*q+.36)*sin(t*3.14159);
    const s=sin(angle),r=cos(angle),wave=wavy?18*b*sin(7*t+3.8*q):0;
    const bag=pack&&!short?143*smooth(1611,1306,y):0;
    const taper=cut===2?12*smooth(1578,1503,y):short?-12*bell(y-1599,152):0;
    return [(w+d+wave-taper)*pow(s,.93),y,c+(l+d+wave*.48-taper)*pow(r,.946)-bag];
  }
  for(const inner of [0,1]){
    h.grid(inner?36:65,short?15:21,(u,v)=>{
      const q=2*u-1;
      const rim=(1-smooth(.88,1,v))*smooth(1,.87,abs(q));
      const p=point(v,q,(-3.4-inner*9.3)*rim);
      return [p,ink.tone(p,.4*cos(26*q),q*.52,0,!!inner,.81),follow];
    },{flip:!inner});
  }
  const count=13;
  const cross=[-1,-.937,-.74,-.42,-.12,.22,.58,.881,1,.08];
  for(let j=0;j<count;j++){
    const seed=cut+j*1.73,q=(j-6)/6;
    const extra=-(short?9:28)*(1+.53*sin(seed))+4*cos(3.7*j);
    h.grid(cross.length,short?20:29,(u,t,i)=>{
      const k=cross[i],under=i===9;
      const fall=smooth(short?.834:.848,1,t);
      const angle=q+.124*sin(5*t+q*.96)*(1-t)+.114*fall*sin(seed);
      const w=(.1+.018*sin(j*2.13))*(1-.98*fall);
      const d=(1.03+2.51*(1-k*k))*(under?-.6:1);
      const p=point(t,angle+k*w,d,extra);
      const g=bell((p[1]-1749+sin(i*3.7)*14)*.81,13);
      return [p,ink.tone(p,k,seed,g*.46,under,.998+.189*sin(seed)),follow];
    },{loop:true,caps:true,flip:true});
  }
  for(const s of sides)for(let j=0;j<4;j++){
    const q=s*(.74+j*.063);
    const path=Array.from({length:14},(_,i)=>{
      const t=i/13,d=(5.3+j*2.38)*sin(PI*t);
      const p=point(t,q+.069*sin(t*8+j*.731),d,short?1+6*cos(j*3.1):-12+14*cos(j*3.1));
      return [...p,.52+1.14*sin(t*PI)];
    });
    thread(h,ink,path,j+.681*s,1.21);
  }
}

function swept(h,ink,cut,profile){
  const high=cut===3||cut===4;
  const double=cut===10;
  for(const s of sides){
    // Flow nearly flush with the scalp. A swept, narrow arc guides the
    // eye toward the tie without a thick comb edge above the ears.
    for(let j=0;j<5;j++){
      const start=1834-48*j,end=high?1845-13*j:1582-9*j;
      const seed=2.24*j+s;
      const points=Array.from({length:13},(_,i)=>{
        const t=i/12,r=sin(t*PI);
        const a=mix(1+.116*j,double?2.46:2.94,t);
        const y=mix(start,end,t)+r*(high?-45+21*cos(seed):10+18*sin(seed));
        return [...polar(s*a,y,1.56*r-1.83),.42+(2.66+2.12*sin(seed))*r,.48+1.32*r];
      });
      h.sweep(points,(p,a)=>ink.tone(p,cos(a),seed,0,false,.89+.28*cos(seed)),
        6,2,[s,.161,.16]);
    }
    if(double){
      for(let j=0;j<6;j++){
        const rows=[[8,1833,73,1,.18],[33,1840,74,13,.4,.49],[85,1807,76,16,.74,.54],
          [129,1747,66,20,1.06,.39],[150,1664,32,19,1.34,.15],
          [148,1603,4,18,1.57,-.18],[133,1564,-32,13,1.92,-.43],[113,1543,-67,1.7,2.27,-.36]];
        const path=rows.map(([x,y,z,w,a,b=0],k)=>{
          const t=k/(rows.length-1),d=j*.264*sin(t*PI*.91);
          return [s*(x*cos(d)+z*sin(d)),y+j*3.41*sin(t*PI),z*cos(d)-x*sin(d),
            w,s*(a+d),s*b];
        });
        leaf(h,ink,path,s*3.71+j*.44,{free:true,depth:2.3,skin:'Head',steps:3});
      }
      for(let j=0;j<2;j++){
        const points=[[53*s,1821,78,1.3],[125*s,1747,84,1.5],
          [(171+7*j)*s,1654,61-13*j,1.67],[(176-12*j)*s,1577,21-8*j,1.4],
          [133*s,1558,-28,.4]];
        thread(h,ink,points,s*4+j,.92,'Head');
      }
    }
    if(high){
      const wire=[[14,1824,81],[54,1842,68],[128,1804,49],[164,1734,31],
        [174,1648,13],[162,1619,2]];
      thread(h,ink,wire.map(([x,y,z],i)=>[s*x,y,z,.37+sin(PI*i/5)*1.36]),s*4);
    }
  }
  const start=h.p.length;
  gathered(h,ink.base,(y,q,seed,l,k,shine)=>ink.tone([0,y,-70],q,seed,.21*bell(y-1728,23)*shine,false,k*l),cut,profile);
  // The same tail and braid frames also fit the wider original faces. Ease
  // only the section close to the cranium into this head's narrower nape.
  for(let i=start;i<h.p.length;i+=3){
    const y=h.p[i+1]*1000;
    const f=smooth(1313,1539,y);
    h.p[i]*=1-f*(double?.284:.176);
    h.p[i+2]*=1-.111*f;
    h.p[i+1]-=.017*smooth(1577,1820,y);
  }
  if(cut===3){
    const anchor=[[0,1822,-87,25,19],[12,1841,-110,38,23],[17,1854,-129,34,21],
      [23,1866,-150,29,18]];
    h.sweep(anchor,0x9691ae,16,3,[0,1,.32]);
    for(let j=0;j<5;j++){
      const k=j-2;
      const path=[[12,1859,-127,1.7],[28+13*k,1912+7*cos(j),-169,1.9],
        [73+31*k,1921+11*sin(j),-211,1.48],[131+35*k,1841,-237,1.68],
        [151+23*k,1699,-266,1.32],[116+9*k,1592,-286,.44]];
      thread(h,ink,path,j*2.47,1.22,'Head');
    }
  }
}

export function clips(h,cut,key,wide=false){
  if(key===6){
    const gold=0xe8ac57;
    for(const j of [0,1]){
      const x=wide?130:103,y=(wide?1722:1674)+17*j;
      const z=wide?166:front(x,y)+25;
      const path=[[x-15,y-7,z+14,2.8,2.1],[x,y,z+3,3.24,2.3],[x+15,y+7,z-18,2.8,2.1]];
      h.sweep(path,gold,8,4,[.68,0,.73]);
      h.sweep(path.map(([x,y,z])=>[x,y+1.36,z+1.63,.97,.95]),0xffeab0,6,3,[.64,0,.8]);
    }
  }
}

export function inkHair(h,c,cut,profile){
  const style=ink(c,cut),part=partCentre(cut);
  crown(h,style,cut,part);
  bangs(h,style,cut,part,profile.specs);
  sidesweep(h,style,cut,part,profile);
  if([2,7,8,12,13].includes(cut))curtain(h,style,cut,profile);
  else swept(h,style,cut,profile);
  clips(h,cut,profile.trim);
}
