import {frame,pi,tau,sin,cos,matt as M,noise} from './core-parts.js';

const white='tile:#f1ede3',brick='wall:#ac553b',brick2='wall:#b86550',steel='metal:#abaea9',sash='metal:#d7d9d6';
const floor=.198,bay=5.484,opening=4.832;
const tableTop='wood:#cfa06e',bookcase='wood:#b98152';

// Two light bridges leave the main pedestrian court open below.
function links(k){
  for(const s of [-1,1]){
    const f=frame(k,s*16.652,45.4),{box,solid,glass,hit}=f;
    for(const edge of [-1,1]){
      const x=edge*3.576;
      for(const y of [-3.531,4.395])solid(white,x,y,5.719,.619,.644,11.441);
      glass(x,0,7.551,.079,11.381,6.944);
      for(let j=-4;j<=4;j++)box(sash,x,j*1.235,7.539,.144,.071,6.901);
      for(const h of [4.802,6.495,8.597,10.236])box(steel,x,0,h,.162,11.389,.087);
      box(brick,x,0,11.092,.421,11.824,.459);
    }
    for(const h of [3.853,7.495,11.182]){
      box(white,0,0,h,7.84,11.86,.362);
      box(M.soffit,0,0,h-.211,7.552,11.703,.061);
    }
    for(const y of [-2.81,2.82])box(M.lamp,0,y,3.521,2.445,.227,.051);
    hit(0,0,7.527,7.75,11.559,7.794);
  }
}

function elevations(k){
  const f=frame(k,0,61),{box,solid,hit,slab}=f;
  slab('tile:#cec7bb',0,0,floor,77.46,22.18,.178);
  solid(white,0,0,13.213,76.77,21.762,18.89);
  box(0xdfdbd2,0,0,3.726,76.745,21.751,.128);
  for(const s of [-1,1]){
    const face=f.child(0,-11*s,0,s===1?0:pi);
    const {box,glass,hit}=face,front=s===1;
    for(let i=-7;i<=7;i++){
      const x=i*bay;
      const end=Math.abs(i)===7;
      box(end?brick2:white,x,.048,i===0?13.188:11.372,end?.92:.542,.583,i===0?19.1:22.734);
      if(i!==0)hit(x,.018,1.994,end?.919:.555,.607,3.979);
      if(end||i===0)continue;
      if(Math.abs(i)%2===1)box(brick,x,-.212,6.286,.523,.612,12.571);
      box(i%2?white:brick,x,-.179,17.52,.328,.45,10.105);
    }
    for(let j=-7;j<7;j++){
      const x=(j+.5)*bay;
      const central=j===-1||j===0;
      const w=central?2.47:opening,centre=central?Math.sign(x)*(2.409+w/2):x;
      {
        glass(centre,-.045,1.879,w+.232,.074,3.289);
        for(const z of [.336,2.799,3.525])box(sash,centre,-.045,z,w+.201,.139,.091);
        for(let q=0;q<=3;q++)box(steel,centre+w*(q/3-.5),-.056,1.889,.076,.132,3.262);
        if(!central){
          box(0xc8cac4,x,-.115,.458,w+.359,.358,.58);
          box(M.base,x,-.259,.797,w+.451,.211,.12);
        }
        hit(centre,-.081,1.805,w+.084,.167,3.558);
      }
      for(let n=1;n<6;n++){
        const h=3.799+(n-1)*3.748,colour=M.panes[(j+n+11)%6];
        box(colour,x,.034,h+1.825,opening,.162,2.218);
        for(const u of [-1.257,0,1.257])box(sash,x+u,-.112,h+1.838,.074,.184,2.284);
        box(sash,x,-.074,h+2.37,opening,.151,.078);
        box(n<3?brick2:white,x,-.104,h+.232,bay+.038,.321,.817);
        box(n<3?brick:white,x,-.188,h+3.246,bay+.041,.644,.536);
        box(white,x,-.372,h+.718,bay+.086,.732,.151);
        if((n+7*j)%3===0){
          box(0xa6aca7,x+1.741,-.514,h+.964,.941,.445,.699);
          for(let i=0;i<3;i++)box(trim,x+1.741,-.773,h+.776+i*.216,1.103,.052,.098);
        }
      }
    }
    box(steel,0,-.309,22.418,77.963,.758,.083);
    box(white,0,-.41,22.934,78.209,.843,.58);
    box(white,0,-.306,3.674,76.871,.746,.219);
    // The open central pair replaces the non-traversable original door.
    box(white,0,0,3.062,5.094,.314,.474);
    box(0x71473a,0,-.172,3.06,4.836,.071,.511);
    face.sign('图  书  馆',0,-.219,3.054,2.839,.409);
    hit(0,0,3.233,4.992,.291,.947);
    for(const q of [-1,1]){
      box(steel,2.378*q,.91,1.543,.124,1.796,.114);
      glass(2.378*q,.91,1.635,.058,1.796,2.736);
      box(sash,2.378*q,1.741,1.614,.081,.068,2.856);
      hit(2.378*q,.91,1.606,.116,1.883,2.817);
    }
    box('metal:#b4bdc5',0,-1.492,3.769,11.56,3.104,.189);
    for(let i=-3;i<=3;i++){
      box(steel,i*1.799,-1.494,3.623,.071,3.173,.111);
      box(M.lamp,i*1.799,-1.423,3.544,.145,.422,.036);
    }
    for(const q of [-1,1])face.beam(steel,[q*4.98,-3.004,3.816],[q*4.98,-.23,6.766],.058);
    face.slab('tile:#c1bbb6',0,-1.775,.114,11.308,3.414,.106);
    hit(0,-1.5,3.66,11.3,3.281,.271);
    // Narrow return towers refer to the four stepped corners in plan.
    const end=f.child(s*38.33,-.03,0,pi*s/2);
    end.solid(brick,0,0,11.686,22.542,.846,23.356);
    end.box(white,0,-.235,23.3,22.781,.593,.435);
    for(const u of [-7,0,7])for(let level=0;level<6;level++){
      const h=2.11+level*3.721;
      end.box(M.panes[(u+7+level)%6],u,-.457,h,2.559,.108,2.298);
      end.box(sash,u,-.527,h,.076,.162,2.311);
      end.box(sash,u,-.527,h+.499,2.677,.146,.085);
      end.box(M.trim,u,-.751,h-1.184,3.105,.899,.19);
    }
  }
  box(M.stone,0,0,22.667,76.752,21.941,.113);
  for(const s of [-1,1]){
    for(const u of [14.87,31.551]){
      const skylight=f.child(u*s,-3.277);
      skylight.box(0xabaaa2,0,0,23.156,6.78,7.814,.982);
      skylight.box('window:#526775',0,0,23.664,6.269,7.43,.097);
      for(let j=-2;j<=2;j++)skylight.box(white,j*1.189,0,23.751,.121,7.43,.146);
    }
  }
}

const trim='metal:#c8cfcc';
const spine=[0xb35843,0x89aaaa,0x96493b,0xe2ce9e,0x9b814f,0x40575e,0xa8b29c,0x516785,0xb8c7ac,0xc49a79];
function shelves(f,seed,topic){
  const {box,hit,sign}=f;
  const length=3.462,t=.048;
  hit(0,0,1.129,length+.147,.632,2.258);
  for(const x of [-1.732,0,1.732])box(bookcase,x,0,1.124,.081,.614,2.238);
  for(let row=0;row<5;row++){
    const h=.149+row*.392;
    box(0xa46941,0,0,h,length+.087,.649,t);
    let left=-1.688;
    for(let j=0;j<10;j++){
      const width=.336,jitter=Math.floor(noise(13*row+37*j+seed)*spine.length);
      const H=.219+.108*noise(seed+row+5*j);
      box(spine[jitter],left+.162,0,h+(H+t)/2,width-.009,.536,H);
      if(j%3===0){
        box(0xf0dec6,left+.087,0,h+.08,.074,.549,.039);
        box(0xdccec0,left+.089,0,h+.128,.021,.538,.191);
      }
      left+=width;
    }
  }
  box(bookcase,0,0,2.157,length+.134,.661,.237);
  box(0x405c5e,1.807,0,1.824,.07,.512,.582);
  sign(topic,1.857,0,1.825,.45,.195,pi/2);
}
function reading(f){
  const {box,hit,sign}=f;
  const top=.782;
  box(tableTop,0,0,top,3.272,1.177,.084);
  hit(0,0,.408,3.26,1.182,.816,0,2);
  for(const s of [-1,1]){
    box(M.dark,1.407*s,0,.369,.093,1.019,.735);
    box(M.rail,.838*s,0,.991,.036,.036,.371);
    box(M.metal,.838*s,0,1.186,1.533,.157,.063);
    box(M.lamp,.838*s,0,1.149,1.393,.127,.023);
    for(const x of [-.824,.824]){
      const y=s*.864;
      box(0x59868a,x,y,.469,.538,.486,.075);
      box(0x59868a,x,y+s*.233,.723,.523,.061,.409);
      for(const dx of [-.216,.216])box(M.rail,x+dx,y,.232,.054,.423,.462);
      hit(x,y,.449,.584,.578,.899,0,2);
    }
  }
  box(0xa86742,.581,.346,.847,.204,.304,.061);
  box(0xe7ddd1,.573,.325,.885,.204,.27,.046);
  box(0x5e907f,-.759,-.27,.862,.219,.336,.082);
}

function readingFloor(k){
  const f=frame(k,0,61,floor),{box,hit,sign,solid}=f;
  for(const s of [-1,1]){
    for(const i of [1,2,3,4,5,6]){
      const x=i*bay*s;
      for(const y of [-5.224,5.224]){
        solid(white,x,y,1.742,.544,.554,3.488);
        box(M.timber,x,y,.548,.565,.575,1.097);
        box(M.rail,x,y,1.104,.569,.581,.068);
      }
    }
    for(let i=0;i<6;i++)for(const y of [-7.665,-3.033,1.733,7.704]){
      const x=s*(2.873+i*5.515);
      box(M.white,x,y,3.418,2.537,.252,.125);
      box(M.lamp,x,y,3.347,2.425,.203,.044);
    }
    for(const x of [8.321,13.708,19.285,24.676,30.048,35.593]){
      for(const y of [-7.853,7.941])reading(f.child(s*x,y));
    }
  }
  // Long open aisles along ±X. Cases are individually solid, including
  // the end panels, and leave clear space for turning at either end.
  const topics=['文学','历史','哲学','艺术','地理','科学','技术','外语'];
  for(let i=0;i<8;i++){
    const x=i<4?-7.982-i*5.539:7.982+(i-4)*5.539;
    for(const y of [-2.972,2.162])shelves(f.child(x,y,0,i<4?0:pi),i*5+y,topics[i]);
  }
  for(const y of [-6.54,6.291]){
    const s=y<0?1:-1;
    const kiosk=f.child(4.117*s,y,0,s>0?0:pi);
    kiosk.solid(M.wood,0,0,.528,2.248,.948,1.057);
    kiosk.box(0xf1e7d5,0,0,1.082,2.372,1.032,.102);
    kiosk.box(0x42636c,0,-.495,.701,1.639,.044,.299);
    kiosk.sign('图 书 查 询',0,-.533,.702,1.407,.199);
    kiosk.box(M.rail,0,0,1.262,.183,.128,.273);
    kiosk.box(M.ink,0,-.045,1.538,.899,.158,.601);
    kiosk.box(0xe1f3f3,0,-.134,1.543,.794,.044,.504);
    kiosk.sign('馆藏目录',0,-.165,1.705,.616,.093,0,'#295459');
    for(let i=0;i<3;i++)kiosk.box(0x508181,-.023,-.168,1.448+.079*i,.531,.013,.025);
  }
  for(const x of [-2.855,2.855]){
    box(0x907452,x,0,.011,.066,21.835,.018);
    for(const y of [-4.421,4.421]){
      const orient=y>0?pi:0;
      box(0x396265,x,y,2.746,3.822,.127,.438);
      for(const s of [-1,1])box(M.rail,x+1.471*s,y,3.165,.023,.023,.631);
      sign(orient?'阅览区   ·   READING':'书  架   ·   STACKS',x,y+(y<0?-.075:.075),2.751,3.543,.313,orient);
    }
  }
  k.zone('图书馆阅览厅',0,61,76.665,21.803,[floor]);
  k.stop('图书馆阅览厅',0,60.642,-1.284,floor,.044);
}

export function library(k){
  k.remove(/^图书馆$/);k.removeSurfaces(199,218);
  elevations(k);links(k);readingFloor(k);
}
