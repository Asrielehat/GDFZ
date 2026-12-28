import {section,shade,tint,rgb,pow,mix,smooth,bell,TAU} from './surface.js';
import {leaf} from './strand-ink.js';
import {curls as brushed} from './strand-coils.js';

const {sin,cos,abs,min,max,PI,asin}=Math;
const outline=[
  [1470,91,92,19],[1492,122,124,15],[1518,149,144,11],[1550,166,157,8],
  [1586,175,164,5],[1625,178,168,3],[1674,178,168,0],[1725,172,163,-3],
  [1764,160,158,-10],[1797,139,143,-16],[1825,105,118,-18],
  [1845,69,78,-20],[1855,8,9,-21]
];
const border=[
  [0,1740,1798],[.24,1747,1796],[.41,1744,1792],[.64,1731,1778],
  [.79,1709,1753],[.95,1668,1705],[1.076,1619,1656],[1.184,1584,1625],
  [1.334,1612,1619],[1.55,1623,1627],[1.76,1617,1612],[1.97,1594,1592],
  [2.26,1551,1558],[2.75,1531,1536],[PI,1529,1534]
];
function barberInk(colour){
  const c=rgb(colour===0x272434?0x1e1d29:colour);
  const light=rgb(c[0]>1.43*c[2]?0xe6a98a:0x8994bb);
  function tone(p,q,seed,shine,under,gain=1){
    const [x,y,z]=p;
    const grain=.13*cos(8*q+seed*.38)+.071*sin(seed*6.16);
    const strip=.74+.28*cos(3*q)+.17*sin(seed*11.6)+grain;
    const band=1746+31*sin(seed*2.12)+.15*abs(x)-.16*z;
    const lightness=bell(y-band,29)*.048+bell(y-1835,21)*.033;
    const glow=lightness*(.53+.47*bell(q-.17,.46))*(.81+.19*cos(seed));
    return tint(shade(c,(under?.62:.96)*max(.314,strip*gain)),light,under?0:glow);
  }
  return {tone,band:()=>1738,c};
}

function buildCap(h,ink,style,profile){
  const buzz=style===5,part=style===6,raised=style===1;
  const depth=buzz?9:part?38:raised?29:21;
  const radius=buzz?6.7:part?16.7:raised?14:10.2;
  const exponent=[.712,.898,.841][profile.design??1];
  const line=a=>{
    const q=Math.acos(cos(a));
    const f=section(border,q)[buzz?2:1];
    return f+(style===0?-12:raised?-22:buzz?-31:part?-18:0)*smooth(1.14,.78,q)
      +(buzz?.6:1.07)*sin(13*a)+.41*cos(33*a);
  };
  function cap(a,y,h=0,taper=1){
    const top=smooth(1670,1854+depth,y);
    const height=y-depth*top*taper;
    const [,w,d,z]=section(outline,height);
    const k=mix(exponent,.99,smooth(1721,1855+depth,y));
    const bottom=smooth(1509,1614,y);
    const body=(.58+.42*bottom)*radius*(1-.45*top)*taper;
    const margin=body+h;
    const apex=smooth(1791,1832,height);
    const rho=Math.sqrt(max(0,1855-height));
    const fade=smooth(0,5.1,rho);
    const rx=mix(w,19.99*rho,apex)+margin*fade;
    const rz=mix(d,21.98*rho,apex)+.98*margin*fade;
    const x=max(.48,rx)*pow(sin(a),k),zz=z+max(.48,rz)*pow(cos(a),k);
    return [x,y,zz];
  }
  h.grid(buzz?123:94,buzz?30:22,(u,v)=>{
    const angle=u*TAU,a=Math.acos(cos(angle));
    const y0=line(angle),y=mix(y0,1855+depth,sin(v*PI*.5));
    const fuzz=(.8*cos(angle*29+v*6)+.64*sin(angle*17+v*12)+.49*sin(angle*41));
    const f=smooth(0,.18,v);
    const lift=fuzz*f*(buzz?.33:1.21)*(1-smooth(.77,1,v))-(1-f)*(y<1640?2.21:4.1);
    const p=cap(angle,y,lift,f);
    const lower=smooth(1712,1579,y)*smooth(.87,1.4,a);
    const fade=buzz?.27*lower+.11*(1-f):style===0?.21*lower:.047*lower;
    const base=shade(ink.c,.78+.22*v+.087*fuzz+.15*topGlint(v));
    return [p,tint(base,0x8f7364,fade)];
  },{loop:true,caps:false});
  if(buzz)return;
  if(raised||part){
    brushed(h,ink,style,cap,line);
    return;
  }
  // Shorter grain on the temples, longer and more offset at the crown.
  const n=part?26:21;
  for(let j=0;j<n;j++){
    const t=j/(n-1),a=1.08+t*(TAU-2.16),sg=a<PI?1:-1;
    const seed=j*1.618+style;
    const start=1846+14*sin(j*1.82),low=line(a)+(part?16:raised?31:61)+25*cos(seed);
    const sweep=(raised?.351:.217)+.223*cos(seed*.62);
    h.grid(8,15,(u,t)=>{
      const q=-cos(u*TAU),out=sin(u*TAU);
      const swell=sin(PI*t);
      const y=mix(start,low,t);
      const angle=a+sg*sweep*(t-.63)+.046*sin(t*5.4+seed)
        +q*(.003+.128*max(0,swell)**.91);
      const lift=(.53+1.43*sin(seed*2.41))*swell-6.61*(1-swell);
      const p=cap(angle,y,lift+out*(.46+1.73*swell),1-smooth(.74,1,t)*.88);
      return [p,ink.tone(p,q,seed,0,out<-.1,1.08)];
    },{loop:true,flip:true,caps:true});
  }
  for(let j=0;j<11;j++){
    const a=TAU*j/13+1.28,seed=j*1.924+style;
    const arc=Array.from({length:8},(_,i)=>{
      const t=i/7,alpha=a+.73*t;
      const y=mix(1847+depth-13*sin(seed)**2,1785+depth*.71,t);
      const b=sin(PI*t);
      const p=cap(alpha,y,(raised?3.1:4.6)*b-2.6);
      return [...p,.39+(3.7+1.94*cos(seed))*b,.43+1.36*b];
    });
    h.sweep(arc,(p,a)=>ink.tone(p,sin(a),seed,0,false,1.2),6,2,[0,1,0]);
  }
}
function topGlint(t){return bell(t-.78,.149)}

// Loose ends are independently curved blades with a soft lower edge. The
// angle follows the forehead, so the fringe wraps around toward the ears.
function frontLock(h,ink,rows,seed,settings={}){
  const {fine=false,gain=1,d=4.6}=settings;
  const path=rows.map(([x,y,w,lift,roll=0],j)=>{
    const [,r,q,z]=section(outline,min(1854,y-smooth(1651,1823,y)*28));
    const a=asin(max(-.99,min(.99,x/(r+18))));
    const zz=z+(q+13)*cos(a);
    const k=1-.27*smooth(.54,1,j/(rows.length-1));
    const edge=smooth(122,167,abs(x))*smooth(1710,1628,y);
    return [x*(1-.04*edge),y,zz+lift-9*edge,w*k,a*.894,roll];
  });
  leaf(h,ink,path,seed,{free:true,slender:fine,depth:d,steps:fine?3:4,
    skin:'Head',gain,noglint:true});
}

function crop(h,ink,style){
  for(let j=-7;j<=7;j++){
    const seed=j*1.324,t=j/7,c=cos(j*3.7);
    const x=t*147,endY=(style===14?1724:1666)+10*sin(seed)+5*c-11*abs(t);
    const dx=8*sin(j*1.78);
    const main=[[x*.31,1842+5*c,2,-5],[x*.7,1810+11*sin(seed),22,3],
      [x*.88+dx,1762+11*c,23,9],[x+dx,1713+21*c,17,13],
      [x+5*c,endY+21,10,9],[x+dx*.8,endY,.68,3]];
    if(style===14)main[3][1]=1757+4*c;
    frontLock(h,ink,main,seed,{d:3.9,gain:1+.098*c});
    const fine=main.map(([x,y,w,r],i)=>[x-7+5*sin(i*1.6+j),y+6*sin(j*12),w*.27,r+4]);
    frontLock(h,ink,fine,seed+.3,{fine:true,d:1.39,gain:1.17});
  }
}
export function barber(h,c,style,profile){
  const ink=barberInk(c===0x272434&&style===1&&profile.face===0&&profile.look===2?0x14141b:c);
  buildCap(h,ink,style,profile);
  if(style===0||style===14)crop(h,ink,style);
}
