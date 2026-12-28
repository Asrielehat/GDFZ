import {frame,pi,tau,sin,cos,matt as M,noise} from './core-parts.js';
import {botanicalBeds} from './science-parks-botany.js';
import {geographyCircle} from './science-parks-geo.js';

// The university-town itinerary (2023) places both gardens beyond the
// track. Canopy obscures their interior on the 2025 imagery. Keep the
// designs low and use a path that stays outside the stadium's north bend.
const bio=[-216.6,253.529,.35],geo=[-171.2,277.7,.201];
const pale='paving:#c9c6b0',charcoal=0x393e38,cap='metal:#706655';
const z=.112;
const bend=(angle,r=55.91)=>[-158.807+r*cos(angle),208.56+r*sin(angle)];
const arcs=[-.076,.126,.332,.528,.724,.912,1.1,1.28,1.47,1.66,1.851,2.036];
const route=[[-89.87,186.022],[-98.806,194.758],...arcs.map(t=>bend(t)),
  [-196.145,259.871],[-205.305,257.644]];
const fork=[[-168.116,263.098],[-170.89,276.354]];

function walk(f,path,w,h){
  // Miter each bend on both edges, including the narrow ceramic borders.
  // The foot surface and the paving have matching centre lines and yaw.
  const spans=path.slice(1).map(([x,y],i)=>{
    const dx=x-path[i][0],dy=y-path[i][1],len=Math.hypot(dx,dy);
    return {u:dx/len,v:dy/len,len};
  });
  const pt=(i,side,dz=0)=>{
    const a=spans[Math.max(i-1,0)],b=spans[Math.min(i,spans.length-1)];
    const k=side/(1+a.u*b.u+a.v*b.v);
    return [path[i][0]-(a.v+b.v)*k,path[i][1]+(a.u+b.u)*k,h+dz];
  };
  for(let i=0;i<spans.length;i++){
    const {u,v,len}=spans[i],j=i+1,mid=[path[i][0]+u*len/2,path[i][1]+v*len/2];
    f.quad(pale,pt(i,w),pt(i,-w),pt(j,-w),pt(j,w));
    for(const s of [-1,1]){
      const a=s*w,b=s*(w+.167);
      f.quad(0x978875,pt(i,b,.011),pt(i,a,.011),pt(j,a,.011),pt(j,b,.011));
      f.quad(0x8d8d7c,pt(i,b,.011),pt(i,b,-.123),pt(j,b,-.123),pt(j,b,.011));
    }
    f.hit(...mid,h-.061,len+.132,2*w+.334,.122,Math.atan2(v,u),1);
  }
}

function lantern(f){
  f.solid(charcoal,0,0,.119,.39,.39,.238);
  f.cyl(cap,0,0,1.639,.074,3.067,8,.054);
  f.cyl(cap,0,0,3.062,.119,.22,9,.231);
  f.cyl(M.lamp,0,0,3.434,.177,.578,10,.222);
  f.cyl(cap,0,0,3.779,.329,.126,10,.139);
  for(const s of [-1,1])f.beam(charcoal,[.177*s,0,3.17],[.227*s,0,3.723],.017,5);
  f.hit(0,0,1.658,.156,.156,3.316);
}

export function parkSeat(f){
  for(const x of [-.759,.759]){
    f.box(0x6e7065,x,0,.226,.142,.526,.443);
    f.beam(charcoal,[x,.184,.368],[x,.343,.901],.033,7);
  }
  for(let i=0;i<4;i++)f.box('wood:#a2704d',0,(i-1.5)*.123,.46,1.971,.108,.079);
  for(let i=0;i<2;i++)f.box('wood:#a2704d',0,.267+i*.048,.661+i*.164,1.971,.059,.14);
  f.hit(0,0,.256,1.984,.509,.512,0,2);
  f.hit(0,.291,.667,1.932,.105,.479);
}

function waypost(f,title,subtitle){
  f.solid('wood:#746151',0,0,1.229,.132,.17,2.463);
  f.box('wood:#927659',0,-.133,1.916,2.271,.103,.769);
  f.box(0x395856,0,-.201,1.914,2.143,.055,.655);
  f.sign(title,0,-.244,2.014,1.982,.311,0,'#fff4d8');
  f.sign(subtitle,0,-.246,1.755,1.988,.172,0,'#eed79f');
  f.cyl(cap,0,0,.123,.169,.247,9);
}

function grove(k,trees){
  let seed=241;
  const add=(x,y,r=3.68,kind=1)=>{
    const q=noise(++seed),h=(kind===3?9.8:8.94)+(q-.22)*3.76;
    if(trees.some(t=>Math.hypot(x-t.x,y-t.y)<Math.max(2.72,.936*r)))return;
    const a=noise(++seed)*tau,w=(kind===3?.038:.057)*r;
    trees.push({x,y,r,h,a,kind,seed:q,base:0,external:false});
    k.block(x-w,y-w,x+w,y+w,0,h*.4);
  };
  // Soft woodland margins with the athletics lanes and the walking ribbon
  // deliberately clear. Preserve a gap for the gardens at the far bend.
  for(const [i,t] of arcs.entries()){
    if(i!==8&&i!==9&&i!==10){
      const d=61.43+noise(86*i)*1.96;
      add(...bend(t,d),3.87+.499*noise(i+7),i%3);
      if(i<3||i>5)add(...bend(t+.105,d+4.541),4,i%2);
    }
    if(i>0&&i!==10)add(...bend(t+.061,50.364),3.381,i%3);
  }
  for(let j=0;j<10;j++){
    const x=-238+j*7.681,y=265+(x+248)*.363;
    add(x,y,4.227+.917*noise(j),j%2);
    if(j<7)add(x+1.12,y-5.433,3.584,j%3);
  }
  for(const [x,y,r,t] of [[-203,268,4,1],[-210,269,3.5,2],[-191,267,4.6,0],
    [-183,276,3.71,1],[-191,252,3.54,0],
    [-233,256,3.47,1],[-224,239,4.23,0],[-218,239,3.54,1],[-200.685,247.29,3.31,2],
    [-231,242,3.56,2],[-160,282,3.14,1],[-172,291.34,4.55,0],[-159,289,4.235,2],
    [-158,272,4.09,3],[-147,273,4.29,2],[-139,272,3.08,0]])add(x,y,r,t);
}

export function scienceParks(k,trees){
  const f=frame(k),site=([x,y,a])=>f.child(x,y,0,a);
  k.group('双园步道');
  walk(f,route,1.661,z);
  walk(f,fork,1.549,z+.007);
  for(const t of [.17,.532,.91,1.288,1.606,1.974]){
    lantern(f.child(...bend(t,58.275)));
  }
  for(const t of [.435,1.021,1.927]){
    const P=f.child(...bend(t,58.281),0,t-pi/2);
    P.slab(pale,0,.124,.112,3.267,1.622,.117);
    parkSeat(P.child(0,0,.112));
  }
  waypost(f.child(-96.96,188.14,0,.797),'生物园    地理园','沿 田 径 场 外 圈   ↑');
  waypost(f.child(-166.583,266.237,0,.839),'地理园    ↑','←   生物园');
  grove(k,trees);
  k.group('地理园');
  geographyCircle(k,site(geo),parkSeat);
  k.group('生物园');
  botanicalBeds(k,site(bio),parkSeat);
}
