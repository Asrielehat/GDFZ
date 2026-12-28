import {Part,TAU,bell,smooth,shade,section} from './surface.js';
import {inkHair,clips} from './strand-studio.js';
import {barber} from './strand-barber.js';
import {closeCrop} from './strand-fade.js';

function lock(h,c,path,guide=[0,0,1],steps=4,n=14,skin='Head'){
  h.sweep(path,(p,a,t)=>shade(c,.93+.09*Math.sin(a)+.07*Math.sin(Math.PI*t)),n,steps,guide,skin);
}
function ornament(h,cut,key){
  if(key===2){
    const cx=138,cy=1715,cz=[0,1,5,6,14].includes(cut)?146:161;
    lock(h,0xf0b450,[[cx-23,cy-9,cz+13,3,3],[cx,cy,cz,4,4],[cx+25,cy+11,cz-28,3,3]]);
    for(let i=0;i<5;i++){
      const a=TAU*i/5+.29,x=Math.sin(a),y=Math.cos(a);
      lock(h,0xffbf55,[[cx,cy,cz+2,9,5],[cx+7*x,cy+9*y,cz-6*x+3,7,4],
        [cx+15*x,cy+20*y,cz-13*x+3,1.5,1.5]],[.64,0,.76],2,8);
    }
    h.oval([cx,cy,cz+7],[7,7,5],0xffefc1,12,7);
  }else if(key===3){
    const path=Array.from({length:29},(_,i)=>{
      const a=(i/28-.5)*Math.PI;
      return [199*Math.sin(a),1651+239*Math.cos(a),-7+13*Math.cos(a),15,11];
    });
    lock(h,0x255597,path,[0,0,1],3,12);
  }
}
export function makeHair(parts,hair,cut,profile){
  const layered=[2,3,4,7,8,9,10,11,12,13].includes(cut);
  const h=new Part('Hair','Head',{roughness:layered?.657:.75});
  if(layered){
    inkHair(h,hair,cut,profile);
    const start=h.p.length;
    ornament(h,cut,profile.trim);
    for(let i=start;i<h.p.length;i+=3){
      h.p[i]*=.763;
      h.p[i+1]-=.02;
      h.p[i+2]*=.86;
    }
    if(profile.face<3){
      for(let i=0;i<h.p.length;i+=3){
        const y=h.p[i+1]*1000,z=h.p[i+2]*1000;
        const f=smooth(1310,1482,y);
        const width=1.178+.233*smooth(1821,1643,y)+.094*smooth(1592,1521,y);
        const depth=1.118+.063*smooth(1821,1643,y);
        h.p[i]*=1+(width-1)*f;
        h.p[i+1]+=.001*f*(13+8*smooth(1690,1540,y));
        h.p[i+2]*=1+(depth-1)*f;
        const rear=smooth(1595,1519,y)*smooth(-28,-100,z);
        h.p[i+2]+=.001*f*(8.3*bell(y-1650,141)-32*rear);
      }
    }
    parts.push(h);
    return;
  }
  clips(h,cut,profile.trim,true);
  if(cut===5&&profile.face<3){
    closeCrop(h,hair,parts.find(p=>p.name==='Face'),profile);
  }else barber(h,hair,cut,profile);
  ornament(h,cut,profile.trim);
  if(profile.face>=3){
    // The short cuts are authored on the broader original head. Retarget
    // the hairline, temple, back and crown for the narrow portrait.
    const sections=[[1491,.77,.76,.01],[1560,.728,.876,-.009],[1610,.717,.884,-.009],
      [1650,.731,.892,-.009],[1700,.77,.89,-.012],[1750,.823,.865,-.011],[1790,.858,.872,-.008],
      [1831,.86,.89,-.005],[1889,.82,.87,-.003]];
    for(let i=0;i<h.p.length;i+=3){
      const y=h.p[i+1]*1000;
      const [,width,depth,c]=section(sections,y);
      h.p[i]*=width;
      h.p[i+1]-=(cut===5?.0009:.011)*smooth(1775,1890,y);
      h.p[i+2]=h.p[i+2]*depth+c;
    }
  }
  parts.push(h);
}
