import {paint as C, sides} from './life-frame.js';

// All façades below look outward along the local -Y axis. The gallery and its
// handrail share a slab edge. Their openings are projection geometry only;
// opaque walls behind each private doorway stay collidable.
export const wall='wall:#e6e4d8',brick='wall:#b76552',red='wall:#974b3c',
  tile='tile:#d3cdbf',stone='paving:#c9c4b8',frame='metal:#b6c1bb',
  dark='metal:#455658',cap='metal:#d5d7ce',timber='wood:#83533c';
const tints=['window:#4e6c79','window:#637e86','window:#496474','window:#637980'];

function condenser(g,x,z){
  const {box}=g;
  box(0x989e93,x,-.342,z-.352,1.07,.615,.079);
  box(0xd9d8c8,x,-.316,z,.916,.483,.592);
  box(0x717e7a,x-.065,-.568,z,.665,.034,.443);
  for(const h of [-.101,.043,.173])box(0xb6bbae,x-.065,-.601,z+h,.642,.032,.033);
  box(0x386475,x+.366,-.572,z+.114,.084,.025,.066);
}
export function windows(g,length,n,levels,seed=0,service=false){
  const {box}=g;
  const bay=length/n,upper=levels.at(-1)+3.7,low=levels[0],height=upper-low;
  for(let i=0;i<n;i++){
    const x=bay*(i+.5-n/2),pane=Math.min(2.72,bay*.624);
    const sign=(i+seed)%2===0?1:-1;
    const u=x-.205*sign;
    if(i){
      box(wall,x-bay/2,-.142,(low+upper)/2,.281,.425,height);
      if(i%2!==seed%2){
        const X=x-bay/2+.229;
        g.disc(0xbac0b7,X,-.199,(low+upper)/2,.067,height,7);
        for(const z of levels)box(0x717e76,X,-.165,z+.953,.186,.184,.065);
      }
    }
    for(const [j,z] of levels.entries()){
      const y=-.097,w=pane;
      box(0x4d5554,u,y+.036,z+1.842,w+.133,.197,1.918);
      box(tints[(i*3+seed+j)%4],u,y-.071,z+1.842,w,.087,1.786);
      box(frame,u,y-.121,z+1.84,.082,.071,1.833);
      box(frame,u,y-.127,z+2.326,w+.061,.082,.071);
      box(C.trim,u,y-.122,z+.857,w+.302,.488,.132);
      box(C.trim,u,y-.137,z+2.904,w+.381,.652,.115);
      if((i+j+seed)%3!==1&&bay>=4.25&&z>1){
        condenser(g,x+sign*(bay*.5-.747),z+1.069);
      }else if(service||((i+j)%3===0)){
        // Protective bars mounted to the sill, set in front of the opening.
        for(const h of [1.152,1.374])box(dark,u,-.414,z+h,w+.254,.038,.039);
        for(const s of sides)box(dark,u+s*w*.5,-.406,z+1.135,.044,.046,.52);
      }
    }
  }
  for(const z of levels){
    box(C.trim,0,-.214,z+3.521,length+.082,.584,.251);
    box(brick,0,-.139,z+.402,length-.024,.327,.554);
    box(0xacaba0,0,-.292,z+.716,length-.027,.14,.082);
  }
}

// The top rail and kerb are continuous. Each main post is shared by the two
// adjacent white parapet panels to avoid a forest of one-frame-wide pickets.
export function rail(g,x,y,w,z){
  const {box,block}=g;
  const n=Math.ceil(w/2.86),b=w/n;
  block(x,y,w,.146,z,z+1.124);
  box(C.trim,x,y,z+.093,w,.233,.186);
  box(brick,x,y,z+.438,w,.132,.539);
  box(C.trim,x,y,z+.723,w,.198,.093);
  for(const h of [.894,1.111])box(dark,x,y,z+h,w+.028,.062,h>1?.081:.041);
  for(let j=0;j<=n;j++){
    box(j%2?cap:dark,x+(j-n/2)*b,y,z+.938,.062,.068,.363);
  }
}

export function gallery(g,length,count,levels,depth=2.25,exposed=false){
  const {box}=g,piers=count||Math.ceil(length/4),spacing=length/piers;
  for(const [j,z] of levels.entries()){
    rail(g,0,-depth,length,z);
    box(C.trim,0,-depth-.072,z-.134,length+.031,.301,.263);
    box(0x9d9d93,0,-depth-.196,z-.249,length-.037,.108,.066);
    for(let b=0;b<count;b++){
      const x=(b+.5-count*.5)*spacing,dx=spacing*.19;
      // Stained doors with slim transom lights. No room numbers or occupants.
      box(0x493f39,x-dx,-.036,z+1.305,1.235,.149,2.61);
      box((j+b)%4===0?'wood:#95644d':timber,x-dx,-.132,z+1.123,1.047,.06,2.206);
      box('window:#5c666b',x-dx,-.137,z+2.408,1.069,.068,.233);
      box(cap,x-dx+.376,-.18,z+1.087,.068,.058,.184);
      box(dark,x-dx+.327,-.219,z+1.107,.166,.039,.031);
      box(dark,x-dx,-.182,z+.114,1.064,.044,.199);
      box(0xa99c80,x-dx+.798,-.06,z+1.537,.203,.121,.146);
      const span=Math.min(1.735,spacing*.339);
      box(0x495556,x+dx,-.047,z+1.814,span+.114,.163,1.279);
      box(tints[(b+j)%4],x+dx,-.134,z+1.811,span,.05,1.17);
      box(frame,x+dx,-.178,z+1.812,.054,.043,1.211);
      box(frame,x+dx,-.183,z+2.133,span+.024,.043,.049);
      box(C.trim,x+dx,-.111,z+1.161,span+.224,.275,.091);
      if((b+j)%2===0||count<=2){
        box(0x776e63,x,-depth*.5,z+3.382,1.267,.259,.056);
        box(C.lamp,x,-depth*.5,z+3.35,1.16,.187,.049);
      }
    }
  }
  const bottom=levels[0],top=levels.at(-1)+3.7;
  for(let j=0;j<=piers;j++){
    const x=spacing*(j-piers/2);
    box(C.trim,x,-depth+.151,(bottom+top)/2,.161,.245,top-bottom);
    g.block(x,-depth+.148,.163,.225,bottom,top);
    if(exposed&&j%2===0){
      g.disc(0xd5cabb,x,-depth-.228,(bottom+top)/2,.063,top-bottom,7);
      for(const z of levels)box(dark,x,-depth-.219,z+1.157,.141,.156,.049);
    }
  }
}
