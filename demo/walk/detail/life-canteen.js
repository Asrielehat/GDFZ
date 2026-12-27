import {local,paint as C,sides,PI,entryBed} from './life-frame.js';
import {facade,entrancePanel} from './life-venue.js';

const maple='wood:#e4cca1', frame=0x383b3e, charcoal=0x292b2f;
const stacks=[.145,5.55,10.41],roof=15.33;

// White tops, V-shaped black legs, slotted birch backs and the floating light
// rafts follow the 2023/2024 school photographs. Same footprints as the source
// furniture. The red backless stools use their own lower landing surface.
function table(g,x,y,z,red){
  const {box,beam}=g;
  const seat=red?0xaa3832:maple;
  box(0xf6f4ed,x,y,z+.795,1.674,.81,.032);
  box(0xbfb7aa,x,y,z+.771,1.664,.801,.016);
  box(frame,x,y,z+.719,1.546,.139,.074);
  for(const t of sides){
    const X=x+t*.442;
    box(frame,X,y,z+.365,.075,1.771,.083);
    for(const s of sides){
      beam(frame,[X,y,z+.713],[X,y+s*.664,z+.389],.052,6);
      const Y=y+s*.703,b=Y+s*.212;
      box(frame,X,Y,z+.18,.087,.143,.36);
      box(seat,X,Y,z+.434,.46,.459,.048);
      if(red)continue;
      // A narrow bent seat return and a through-slot, based on the 2024
      // dining photo. The slot sits close to the top of the pale backrest.
      box(seat,X,b,z+.593,.46,.037,.328);
      box(seat,X,b,z+.836,.46,.037,.044);
      box(seat,X-.155,b,z+.784,.15,.037,.062);
      box(seat,X+.155,b,z+.784,.15,.037,.062);
      if(Math.abs(x)<20){
        beam(seat,[X-.228,b-s*.014,z+.461],[X+.228,b-s*.014,z+.461],.033,6);
      }
    }
  }
}

// Opposing triangular fields of slats meet at a diagonal seam. The gaps
// between slats reveal the open black ceiling and overhead service runs.
function raft(g,x,y,z,w,d,mirror){
  const {box,disc,beam}=g;
  for(const s of sides){
    box(C.white,x+s*w*.5,y,z,.169,d+.17,.199);
    box(C.white,x,y+s*d*.5,z,w,.164,.202);
    for(const t of sides)box(frame,x+s*(w*.5-.47),y+t*(d*.5-.47),z+.274,.039,.039,.556);
  }
  box(maple,x,y,z,Math.hypot(w,d),.105,.114,mirror*Math.atan2(d,w));
  const nx=Math.ceil(w/.248),ny=Math.ceil(d/.253);
  for(let i=0;i<ny;i++){
    const t=(i+.5)/ny;
    box(maple,x+w*.5*t,y+mirror*d*(t-.5),z,w*(1-t),.072,.137);
  }
  for(let i=0;i<nx;i++){
    const t=(i+.5)/nx;
    box(maple,x+w*(t-.5),y+mirror*d*t*.5,z,.076,d*(1-t),.138);
  }
  for(const u of [-.406,-.127,.127,.406])for(const v of [-.35,0,.35]){
    disc(C.trim,x+w*u,y+d*v,z-.069,.115,.114,10);
    disc(C.daylight,x+w*u,y+d*v,z-.137,.101,.026,10);
  }
}

function ceiling(g,i,z,up){
  const {box,disc,beam,block}=g;
  const h=up-z;
  // Stop the drop ceiling before the two stair flights at the east end.
  box(charcoal,-5.46,0,up-.716,56.13,33.60,.065);
  for(let y=-15.65;y<16;y+=4.21)box(0x444446,-5.39,y,up-.819,55.89,.161,.226);
  for(let x=-31.45;x<22;x+=6.312)box(0x454b4b,x,0,up-.859,.176,33.62,.155);
  for(const x of [-23.60,-10.60,2.40,15.40])for(const y of [-9.71,2.69]){
    raft(g,x,y,up-1.201,11.934,10.845,(x<0)===(y<0)?-1:1);
  }
  for(const x of [-22.016,-13.5,9.046,13.5])for(const y of [-7,5]){
    // The photograph shows an uninterrupted pale timber wrap, dark reveal
    // at the corner and a small electrical outlet at seat height.
    const extra=x===9.046||x===-22.016;
    if(extra)block(x,y,.917,.902,z,up-.89);
    box(0xe2c297,x,y,z+(h-.89)/2,.932,.932,h-.89);
    box(C.charcoal,x,y,z+.103,.965,.965,.127);
    for(const s of sides){
      box(0x9a7955,x+.393*s,y,up-(h+.94)/2,.026,.947,h-.94);
      box(0x9a7955,x,y-.405*s,up-(h+.94)/2,.942,.019,h-.94);
      box(C.milk,x,y+s*.481,z+1.283,.136,.035,.136);
      box(0xc6c0ab,x,y+s*.501,z+1.283,.082,.01,.094);
    }
  }
  // The near wall of the real hall has small red pendants in the window
  // bays and a chrome roller shutter at the side counter.
  for(const j of [-13,-9,-5,-1,3,7]){
    const x=-30.46;
    beam(C.graphite,[x,j,up-.884],[x,j,up-1.663],.014,5);
    disc(0xb53a2d,x,j,up-1.82,.194,.37,12,.036);
    disc(C.lamp,x,j,up-2.029,.137,.058,12);
  }
  for(const y of [6.85,9.68]){
    box(C.inox,-33.43,y,z+1.71,.113,2.816,3.36);
    box(0x4c5d60,-33.338,y,z+1.609,.108,2.686,3.015);
    for(let j=0;j<=21;j++)box(C.inox,-33.242,y,z+.203+j*.131,.046,2.69,.041);
  }
  for(const y of [-3.52,8.773]){
    for(let j=-2;j<=2;j++){
      const x=-4.125+j*10.3;
      disc(C.charcoal,x,y,up-1.043,.029,.652,6);
      disc(0xe4e5e3,x,y,up-1.406,.162,.15,10);
      disc(C.daylight,x,y,up-1.489,.143,.026,10);
    }
  }
  // Light strips and plinths around the waste return.
  for(const y of [-6.67,-2.02,2.87]){
    box(0x656a72,-31.794,y,z+1.231,.883,1.643,.084);
    box(0x27353e,-31.794,y,z+1.277,.764,1.488,.019);
    box(C.daylight,-31.75,y,up-1.103,.289,2.944,.171);
  }
  // Flanking black window mullions from the dining-room photographs.
  for(const s of sides){
    for(let j=-15;j<=15;j+=2)box(frame,s*33.826,j,z+(h+.28)/2,.195,.159,h-1.54);
    for(const z0 of [z+1.02,up-1.468])box(frame,s*33.861,0,z0,.22,33.66,.118);
    box(0xb3afa5,s*33.593,0,z+.96,.58,33.64,.132);
  }
}

function counters(g,z,up,i){
  const {box,sign,beam,disc}=g;
  // Shallow floor inlays match real queue lines without introducing colliders.
  box('tile:#9da49f',-3.80,9.34,z+.006,52.14,4.503,.0031);
  for(let j=0;j<52;j++)for(let n=0;n<4;n++){
    if((j+n)%2)box('tile:#d6d6ce',-29.30+j,7.817+n,z+.009,.995,.993,.003);
  }
  for(let n=0;n<7;n++){
    const x=-26+7.4*n;
    box(C.charcoal,x,10.523,z+.014,7.4,.091,.006);
    for(let j=-4;j<5;j++)box(0xf1ca51,x+.816*j,10.526,z+.018,.355,.096,.007,-.12);
    box(C.milk,x,11.696,z+1.012,7.38,.222,.136);
    box(C.inox,x,11.587,z+.917,7.38,.04,.08);
    box(0x505b5b,x,11.784,z+.101,7.343,.066,.103);
    box(C.inox,x,11.746,z+2.053,7.38,.18,.143);
    box(C.daylight,x,11.739,z+2.16,7.38,.136,.078);
    box(C.steel,x,11.696,z+3.465,7.38,.191,.148);
    box(C.lamp,x,11.68,z+3.51,7.38,.149,.065);
    for(const t of sides){
      box(C.inox,x+3.63*t,11.689,z+1.563,.063,.061,.952);
      box(C.steel,x+t*2.561,12.029,z+3.721,.052,.052,.657);
    }
    // Weighing terminal and an aluminium tray stack.
    box(C.steel,x+2.858,11.868,z+1.147,.717,.575,.121);
    box(C.graphite,x+2.858,11.783,z+1.177,.61,.434,.097);
    box(C.inox,x-2.788,11.981,z+1.211,.824,.512,.268);
    for(let j=0;j<3;j++)box(C.trim,x-2.793,11.977,z+1.199+j*.071,.842,.528,.027);
    for(let t=-3;t<=3;t++){
      const tx=x+.589*t;
      // U-shaped wire handles and ladles around existing serving trays.
      beam(C.inox,[tx-.087,12.78,z+1.201],[tx,12.82,z+1.387],.019,6);
      beam(C.inox,[tx,12.82,z+1.387],[tx+.094,12.78,z+1.201],.019,6);
    }
    if(i===1&&n===3)sign('自 助 称 重',x+2.865,11.535,z+1.648,.681,.165,0,'#fff','#31474e');
  }
  for(let n=0;n<4;n++){
    const y=11.757+n*.19;
    box(0xaebac2,-3.8,y,z+2.101+n*.049,51.68,.036,.031);
  }
}

export function canteen(k){
  const g=local(k,-3,138,-5*PI/180);
  k.remove(/^餐桌与四人座(?:\.\d+)?$/);
  facade(g,68,34,stacks,roof,8);
  entrancePanel(k,g,34,false);
  forecourt(g);
  performance(local(k,27.1,115.11,-5*PI/180));
  for(let i=0;i<3;i++){
    const z=stacks[i],up=stacks[i+1]||roof;
    ceiling(g,i,z,up);
    counters(g,z,up,i);
    const xs=[-28,-24,-20,-16,-11,-7,-3.8,3.8,7,11,16,20];
    const ys=[-12.2,-8.74,-5.28,-1.82,1.64,5.10];
    let tableIndex=0;
    for(const x of xs)for(let j=0;j<6;j++){
      if(Math.abs(x)<5&&(j===0||j===5))continue;
      const red=(x<-22||x>15)&&j>=3;
      table(g,x,ys[j],z,red);
      if(red){
        // Each GLB table has a top and two 86 cm seat-back colliders. At
        // the red stools replace only those two with low individual pads.
        const first=987+216*i+3*tableIndex;
        k.removeVolumes(first,first+1);
        for(const t of sides){
          g.block(x+.442*t,ys[j],.082,1.779,z,z+.407,0,2);
          for(const s of sides)g.block(x+.442*t,ys[j]+s*.703,.46,.46,z,z+.458,0,2);
        }
      }
      tableIndex++;
    }
    if(tableIndex!==68)throw Error('知味楼桌位与原版碰撞索引不一致');
  }
}

// The aerial shows two approximately 11 m wide projections either side of
// the entrance and light roof louvres. Their lower levels form open porches.
function forecourt(g){
  const {box,beam,solid,block}=g;
  const brick='wall:#af5e4b',terrace='tile:#ad6652',darkGreen=0x536d68;
  // The oblique avenue crosses the door axis at y=-36.23. Make the centre
  // and the two covered wings accessible without crossing a grass verge.
  const paver='paving:#d1c9b9';
  solid(paver,0,-28.644,.054,8.4,15.18,.108,0,1);
  // The GLB has a visible 9 × 6 m threshold but no top surface for walking.
  g.floor(0,-20,9,6,.07);
  solid(paver,22.278,-20.58,.055,1.574,6.884,.11,0,1);
  box(terrace,0,0,15.987,67.842,33.62,.204);
  for(const t of sides){
    solid(paver,t*7.133,-22.623,.054,5.866,2.896,.108,0,1);
    solid(paver,t*12.886,-25.222,.054,17.372,2.302,.108,0,1);
    const len=7.42+.615*t;
    box(0x9c988e,t*4.064,-26.28-len*.5,.113,.174,len,.011);
    box(0x9c988e,t*7.046,-26.272,.113,5.831,.175,.011);
    entryBed(g,t*7.503,-27.245,5.918);
    // Dark roof panels are apparent on the aerial but their use is uncertain.
    for(const s of sides){
      const x=t<0?-8.94:9.053,y=3.052+s*4.454,w=t<0?13.313:19.812;
      box(C.steel,x,y,16.274,w+.463,7.811,.342);
      box(darkGreen,x,y,16.507,w,7.577,.148);
      for(let j=1;j<=5;j++)box(0x77817d,x+(j-3)*w/6,y,16.587,.079,7.475,.059);
    }
    const x=t*15.82;
    for(const s of sides){
      const X=x+s*5.148;
      solid(C.brick,X,-22.879,7.992,.873,.907,15.984);
      box(C.white,X,-23.408,7.985,.148,.281,15.97);
      for(const z of [5.35,10.23,15.176]){
        box(C.trim,X,-20.364,z,.985,5.88,.463);
        box(C.cement,X,-22.868,z,1.186,1.199,.691);
      }
      for(const z of [7.72,12.643]){
        box('window:#597989',X,-19.846,z,.442,5.298,3.918);
        for(let j=-1;j<=1;j++)box(C.steel,X+.274*s,-19.906+1.43*j,z,.105,.125,3.967);
      }
    }
    // Deep reveals for the two upper floors, with a real open arcade below.
    solid(C.plaster,x,-20.03,10.345,10.272,5.551,10.148);
    for(const z of [7.748,12.584]){
      box(brick,x,-22.908,z,10.227,.294,4.883);
      box(C.white,x,-23.069,z+1.735,10.27,.381,.276);
      for(let j=-1;j<=1;j++){
        const X=x+3.016*j;
        box('window:#496673',X,-23.083,z,2.46,.24,2.884);
        box(C.inox,X,-23.226,z,.109,.146,2.913);
        box(C.inox,X,-23.228,z+.769,2.536,.145,.097);
        box(C.cement,X,-23.205,z-1.471,2.804,.378,.171);
      }
    }
    box(C.trim,x,-20.167,15.524,11.202,6.491,.322);
    box(terrace,x,-20.172,15.776,10.913,6.348,.198);
    for(let i=-5;i<=5;i++)box(C.white,x+i*.945,-15.627,16.424,.369,7.441,.336);
    for(const v of [-18.841,-12.453])box(C.trim,x,v,16.255,10.739,.346,.531);
    for(const v of [-18.44,-21.54]){
      box(C.cement,x,v,5.101,10.114,.48,.358);
      for(const u of [-2.36,2.36])box(C.daylight,x+u,v,4.896,1.52,.182,.098);
    }
    box(paver,x,-20.52,.047,11.513,7.102,.094);
    g.floor(x,-20.52,11.513,7.102,.094);
  }
}

// The school's 2023 open-day map identifies a small performance space beside
// Zhiwei. The tier sizes, bare canopy and stage dressing below are inferred.
function performance(g){
  const {box,solid,beam,disc,sign,stop}=g;
  const oak='wood:#aa6e4b',birch='wood:#c99968';
  solid('paving:#c9c4b3',0,-4.472,.051,18.005,14.185,.102,0,1);
  solid(oak,0,0,.382,11.459,4.467,.738,0,1);
  box(birch,0,0,.746,11.594,4.586,.071);
  g.floor(0,0,11.594,4.586,.782);
  solid('wall:#aa594b',0,2.165,2.526,11.59,.45,4.907);
  box('wood:#925339',0,1.902,2.792,11.281,.146,3.923);
  for(let j=-12;j<=12;j++)box(oak,j*.428,1.804,2.788,.094,.117,3.659);
  box(0x7e3432,0,1.616,2.762,7.835,.273,2.813);
  box(0xab5347,0,1.431,2.762,7.421,.161,2.451);
  sign('知 味 楼   ·   小 舞 台',0,1.332,2.892,6.713,1.054);
  box(0xe2b571,0,1.315,2.243,5.621,.073,.048);
  for(const t of sides){
    solid(C.white,5.621*t,-1.866,2.891,.292,.314,4.127);
    solid(0x282f36,4.811*t,1.004,1.435,.695,.721,1.307);
    for(const z of [1.143,1.765])box(0x434b54,4.811*t,.619,z,.524,.096,.51);
    beam(C.steel,[5.616*t,-1.843,3.921],[5.616*t,.156,4.928],.07);
    for(let j=0;j<3;j++){
      const d=.376,y=-3.378+d*(j+.5),z=.102+.17*(j+1);
      solid(C.cement,4.431*t,y,(z+.102)/2,2.173,d+.001,z-.102,0,1);
      box(0xedd7b4,4.431*t,y-d*.5+.052,z+.011,2.182,.076,.023);
    }
    // Low stepped seating with an open middle aisle facing the stage.
    for(let i=0;i<3;i++){
      const y=-8.44-i*.885,z=.393+.292*i;
      solid(C.cement,4.728*t,y,z*.5,6.585,.871,z,-.157*t,1);
      box(birch,4.728*t,y,z+.012,6.551,.781,.051,-.157*t);
    }
  }
  box(C.trim,0,-.115,5.117,12.296,5.143,.292);
  box(C.steel,0,-.122,5.343,12.367,5.21,.164);
  for(let j=-3;j<=3;j++){
    box(oak,j*1.694,-.148,4.889,.166,5.037,.203);
    disc(C.lamp,j*1.694,-1.886,4.727,.137,.177);
  }
  stop('知味楼小舞台',0,-9.312,0,.102,.106);
}
