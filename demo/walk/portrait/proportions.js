import {mix,smooth} from './surface.js';
import {crownShift} from './cranium.js';

// The same rest-space map applies to skin, clothes, accessories and joints.
// Faces 3–5 use a smaller, higher head and longer shins. The scalp, eyes,
// frames and hair retain the same local coordinates for the artists.
const bodies=[
  [.986,1.033,1,1.009], [.956,.969,.981,.98], [1.038,1.026,1.027,1.04],
  [.909,.927,.936,.963], [1.064,1.134,1.054,1.088]
];
export function proportions(profile){
  const [shoulder,waist,leg,depth]=bodies[profile.build]||bodies[0];
  const stylized=profile.face>=3&&profile.proportion!==0;
  const scale=profile.height*10/1880;
  const natural=profile.face<3&&profile.look===2;
  const shrink=stylized?.758:natural?.779:1;
  const crownLift=shrink*crownShift(profile);
  const crown=stylized?shrink:shrink*[.98,1.058,1.014][profile.design??1];
  const head=crown*(natural?.932:1);
  const faceWidth=profile.face===0&&natural?.872:profile.face===1?(natural?.881:.918):profile.face===2?.96:1;
  const headWidth=crown*faceWidth*(natural?.901:1);
  function point(x,y,z,part=''){
    const skin=part==='Face'||part==='Hair'||part==='Features'||part==='Frames'||part==='Lenses';
    let width=mix(mix(leg,waist,smooth(720,946,y)),shoulder,smooth(1070,1420,y));
    let deep=depth,h=y;
    let toHead=smooth(1420,1470,y);
    if(stylized||natural){
      const footwear=smooth(225,83,y);
      const jacket=smooth(821,1249,y);
      width*=natural?.992-.019*footwear+.015*jacket:.965-.031*footwear-.041*jacket;
      deep*=natural?.992-.012*footwear:.908+.043*footwear;
      toHead=skin?smooth(1260,1456,y):smooth(1451,1518,y);
      if(part==='Accessory')toHead=smooth(1510,1562,y);
      const legs=(natural?36:58)*smooth(65,890,y);
      h=mix(y+legs,1880-(1880-y)*shrink,toHead);
      if(part==='Top'||part==='Backpack'){
        const shoulder=smooth(1150,1357,y)*smooth(1468,1385,y);
        h-=(natural?1.2:12.7)*shoulder*smooth(132,265,Math.abs(x));
        const upper=smooth(205,156,Math.abs(x));
        const tuck=smooth(840,1040,y)*smooth(1265,1100,y)*upper;
        width*=1-.022*tuck;
        deep*=1-.038*tuck;
      }
    }
    h+=crownLift*smooth(63,908,y);
    return [x*mix(width,headWidth,toHead)*scale,h*scale,z*mix(deep,head,toHead)*scale];
  }
  function bake(part){
    let max=0;
    const p=part.p;
    for(let i=0;i<p.length;i+=3){
      const [x,y,z]=point(p[i]*1000,p[i+1]*1000,p[i+2]*1000,part.name);
      p[i]=x/1000;p[i+1]=y/1000;p[i+2]=z/1000;
      max=Math.max(max,p[i+1]);
    }
    for(const offsets of Object.values(part.shapes||{})){
      offsets.forEach((v,i)=>{
        offsets[i]=part.absoluteDrape?v*scale-p[i]:v*scale*(i%3===1?shrink:i%3===0?headWidth:head);
      });
    }
    return max;
  }
  const eyes=stylized?1601:natural?[1624,1628,1614][profile.face]:[1620,1606,1616][profile.design??1];
  return {scale,point,bake,eyeY:point(0,eyes,0)[1]*.001,
    focusY:point(0,1618,0)[1]*.001,headSize:head*scale,stylized,natural,
    haircut:profile.hair,backpack:profile.bag>0&&profile.pack!==2,
    flap:profile.bag>0&&profile.pack===1};
}
