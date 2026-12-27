import {local,paint as C,sides,PI,entryBed} from './life-frame.js';

// The June 2024 hall renovation sheets show a 39.60 x 55.00 m chamfered
// envelope. The existing 640 chairs and twenty entrance-compatible treads
// retain their placed coordinates, as does the exterior stair on the axis.
const xWall=19.575, end=27.275, front=-22.64, rear=19.84;
const fHalf=11.64,rHalf=7.32,high=19.94,entry=3.94;
const wall='wall:#efeade', tile='tile:#cbc8bc', wood='wood:#ba8965',
  maple='wood:#d1a67c', stage='wood:#cb915e', oak='wood:#966447',
  bronze='metal:#a3875f',coating=0x9e493f,grey=0x736f67,
  wine=0x852335,shade=0x202127;
function quad(k,g,m,p,q,r,s){
  const a=g.pos(...p),b=g.pos(...q),c=g.pos(...r),d=g.pos(...s);
  k.tri(m,a,b,c);k.tri(m,a,c,d);
}
function widthAt(v){
  if(v<front)return xWall-(xWall-fHalf)*(front-v)/(front+end);
  if(v>rear)return xWall-(xWall-rHalf)*(v-rear)/(end-rear);
  return xWall;
}
function cap(k,g,y1,y2,z,m,depth=0){
  const w1=widthAt(y1),w2=widthAt(y2);
  quad(k,g,m,[-w1,y1,z],[w1,y1,z],[w2,y2,z],[-w2,y2,z]);
  if(!depth)return;
  // The visible edge is the actual diagonal. Collision under the landing
  // is sampled closely inside the 45 cm thick wall.
  const count=Math.ceil((y2-y1)*4);
  for(let j=0;j<count;j++){
    const d=(y2-y1)/count,y=y1+d*(j+.5);
    g.block(0,y,2*widthAt(y),d+.002,z-depth,z,0,1);
  }
}

function roof(k,g){
  const {box,beam,block}=g;
  // Light folded metal, transverse joints and twinned dark grilles visible
  // on the March 2025 image. The roof is slightly crowned along the centre.
  const rh=x=>20.364+(1-Math.abs(x)/xWall)*1.45;
  const edge=(a,b,c,d)=>quad(k,g,0xb7bebd,a,b,c,d);
  const ys=[-end,front,-13.70,5.85,rear,end];
  for(let j=1;j<ys.length;j++){
    const a=ys[j-1],b=ys[j],w1=widthAt(a),w2=widthAt(b);
    for(const s of sides){
      const u=s*w1,v=s*w2;
      const m=j===1?0x89a4b4:j===2?0xcdd3d1:j===3?0xd9dbd5:0xc4c9c9;
      quad(k,g,m,[0,a,rh(0)],[u,a,rh(u)],[v,b,rh(v)],[0,b,rh(0)]);
      edge([u,a,rh(u)],[v,b,rh(v)],[v,b,19.73],[u,a,19.73]);
      beam(C.steel,[0,b,rh(0)],[v,b,rh(v)],.094,7);
      const n=Math.max(1,Math.round((b-a)/1.38));
      for(let i=1;i<n;i++){
        const y=a+i*(b-a)/n,w=widthAt(y)*s;
        beam(C.inox,[0,y,rh(0)],[w,y,rh(w)],.031,5);
      }
      if(j===1||j===ys.length-1){
        const y=j===1?a:b,w=widthAt(y)*s;
        edge([0,y,rh(0)],[w,y,rh(w)],[w,y,19.73],[0,y,19.73]);
      }
    }
  }
  for(const s of sides){
    const x=s*6.368;
    box(0x64717a,x,-17.88,rh(x)+.081,1.22,7.61,.243);
    for(let n=-7;n<=7;n++)box(0xa6afb0,x,-17.88+n*.458,rh(x)+.226,1.143,.114,.052);
  }
  block(0,0,39.1,54.55,19.86,20.37);
}

function shell(k,g){
  const {box,solid,beam,block}=g;
  solid(tile,0,(-15.52+rear)/2,.07,xWall*2,rear+15.52,.14,0,1);
  solid(tile,0,(front-15.515)/2,entry/2,xWall*2,-15.515-front,entry,0,1);
  cap(k,g,-end,front,entry,tile,entry);
  cap(k,g,rear,end,.14,tile,.14);
  solid(wall,0,end,high/2,rHalf*2+.021,.45,high);
  for(const s of sides){
    for(const [y0,y1,x1] of [[front,-end,fHalf],[rear,end,rHalf]]){
      const x0=xWall,x=s*(x0+x1)/2,y=(y0+y1)/2;
      const dx=s*(x1-x0),dy=y1-y0,L=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
      const nx=s*Math.abs(dy)/L,ny=Math.sign(y1)*Math.abs(dx)/L;
      solid(wall,x,y,high/2,L+.112,.45,high,a);
      box(coating,x+nx*.236,y+ny*.236,2.256,L+.12,.074,4.512,a);
      box(0xc5b9a7,x+nx*.321,y+ny*.321,18.866,L+.29,.386,1.944,a);
      box(C.trim,x+nx*.361,y+ny*.361,19.897,L+.38,.487,.191,a);
      for(let i=-1;i<=1;i++){
        const X=x+dx*.301*i+nx*.264,Y=y+dy*.301*i+ny*.264;
        box('window:#577889',X,Y,10.911,L*.251,.225,10.883,a);
        for(const h of [7.46,9.98,12.5,15.02])box(C.inox,X+nx*.132,Y+ny*.132,h,L*.252,.119,.098,a);
        box(C.white,X+nx*.179,Y+ny*.179,10.91,.113,.172,11.08,a);
      }
      box(wood,x-nx*.315,y-ny*.315,5.77,L,.247,11.35,a);
    }
    const x=s*xWall,y=(rear+front)/2;
    solid(wall,x,y,high/2,.45,rear-front+.10,high);
    box(coating,x+s*.225,y,2.303,.114,rear-front,4.604);
    box(0xb7b2a6,x+s*.305,y,18.872,.311,rear-front+.225,1.914);
    box(C.white,x+s*.385,y,19.897,.486,rear-front+.498,.191);
    for(let j=-5;j<=5;j++){
      const v=y+j*3.723;
      box('window:#4b6c7b',x+s*.28,v,10.884,.229,2.802,11.227);
      box(C.trim,x+s*.46,v-1.566,11.238,.583,.28,13.817);
      box(C.inox,x+s*.442,v,10.888,.176,.124,11.184);
      for(const z of [8.113,11.415,14.716])box(C.inox,x+s*.441,v,z,.119,2.843,.131);
    }
    // Backstage fire doors and a low headboard.
    box(0x43535b,s*4.418,end+.236,1.524,2.318,.259,2.847);
    box(0xd2cbbf,s*4.418,end+.395,1.493,.079,.083,2.678);
  }
  roof(k,g);
}
function foyer(k,g){
  const {solid,box,beam,badge,sign}=g;
  const top=7.31;
  solid(coating,0,-end-.021,entry/2,fHalf*2,.58,entry,0,1);
  solid(wall,0,-end,(high+top)/2,8.4,.45,high-top);
  for(const s of sides){
    const x=s*(fHalf+4.2)/2;
    solid(wall,x,-end,(high+entry)/2,fHalf-4.2,.45,high-entry);
    box('window:#638598',x,-27.525,6.9,fHalf-4.74,.211,5.802);
    for(const y of [4.189,6.417,8.643])box(C.inox,x,-27.675,y,fHalf-4.79,.108,.089);
    for(const u of [4.15,6.71,9.21,11.24]){
      box(C.trim,s*u,-27.753,6.948,.191,.291,6.08);
    }
    box('wall:#af5449',s*11.388,-27.672,9.954,.783,.834,19.965);
    // The original 23 steps and metal rails stay at their exact collision
    // heights so a second client can share the same entrance coordinates.
    for(const X of [3.48*s,5.94*s]){
      for(let j=0;j<=8;j++){
        const v=-35.187+j*.948;
        box(C.inox,X,v,.668+entry*j*.119,.062,.069,1.096);
      }
      for(const h of [.55,1.055])beam(C.steel,[X,-35.371,h],[X,-27.495,entry+h],.047,9);
    }
    solid(coating,s*6.29,-30.414,1.302,.526,5.865,2.608);
    box(C.trim,s*6.29,-30.413,2.658,.641,5.956,.157);
    for(const u of [6.989,9.653]){
      solid(C.white,s*u,-31.082,4.992,.494,.537,9.984);
      box(bronze,s*u,-31.082,7.291,.576,.593,.276);
    }
    solid(wood,s*11.7,-17.45,9.14,15.72,.32,10.4);
    box(wine,s*11.7,-17.66,6.225,6.29,.22,2.10);
    box(C.trim,s*11.7,-17.8,6.225,5.96,.072,1.82);
    // Seated waiting bays on both sides of the public foyer.
    solid(oak,s*11.573,-23.797,entry+.232,6.03,.726,.464,0,2);
    box(maple,s*11.573,-23.797,entry+.493,6.15,.824,.107);
    for(let n=-3;n<=3;n++){
      box(0xa65c45,s*11.573+.861*n,-24.117,entry+.756,.811,.138,.538);
    }
    for(let j=0;j<8;j++){
      const x=s*(5.37+j*1.768);
      box(0x725340,x,-17.245,9.274,.565,.205,9.82);
      box(maple,x,-17.097,9.274,.429,.096,9.84);
      for(const v of [-22.46,-19.587])box(C.lamp,x,v,10.116,.279,1.08,.081);
    }
  }
  // The canopy spans above the exterior stair. Its outer posts are kept
  // outside both active walking lanes.
  for(let j=0;j<23;j++){
    const y=-35.35+(j+.5)*.34,z=(j+1)*entry/23;
    box(tile,0,y,z/2,12,.34,z);
    box(grey,0,y-.123,z+.004,11.951,.053,.007);
    if(j%4===0)for(const s of sides)box(C.lamp,4.691*s,y-.174,z-.08,.565,.026,.059);
  }
  box('window:#607e8c',0,-27.592,14.733,22.417,.353,9.252);
  for(let j=-5;j<=5;j++)box(C.inox,j*2.033,-27.845,14.76,.113,.241,9.74);
  for(let j=0;j<=4;j++)box(C.trim,0,-27.886,10.348+2.264*j,22.48,.201,.137);
  badge(0,-28.053,15.806,4.652);
  box(C.trim,0,-29.263,10.011,23.151,4.729,.441);
  box('metal:#8fa4ae',0,-29.248,10.331,23.398,4.886,.214);
  box(C.lamp,0,-31.618,9.862,22.963,.184,.178);
  for(let j=-4;j<=4;j++)box(C.inox,j*2.591,-29.303,9.789,.126,4.411,.206);
  box(wine,0,-27.646,8.459,9.073,.485,1.697);
  box(bronze,0,-27.799,7.466,9.144,.227,.112);
  box(0xe0c592,0,-27.491,7.341,8.598,.58,.149);
  solid(wood,0,-17.45,10.85,8,.32,7);
  box(oak,0,-17.29,8.032,7.951,.051,1.149);
  box(0x493936,0,-20.012,10.235,38.58,5.356,.188);
  cap(k,g,-end,front,10.145,0x493936);
  for(let i=-5;i<=5;i++){
    const far=Math.abs(i)===5?-24.88:Math.abs(i)===4?-26.654:-27.136;
    box(wood,i*2.77,(far-17.362)/2,10.132,2.28,-17.362-far,.084);
  }
}

// Six 150 mm rises reach a 900 mm stage. The side entry centres remain at
// x=+/-11.94 so the original walking route reaches the same apron. The
// centre follows a shallow chorded arc; each chord has its own support.
function stageDeck(k,g){
  const {box,solid,block,beam,disc,sign,badge}=g;
  const w=12.845,half=11.08,h=1.04,a=12.294,b=21.441;
  solid(stage,0,(a+b)/2,h/2,2*w,b-a,h,0,1);
  const n=17,r=201.8;
  for(let j=0;j<n;j++){
    const x=-half+(j+.5)*(2*half)/n;
    const y=a-.056-(half**2-x*x)/(2*r);
    const ww=2*half/n;
    solid(stage,x,(y+a)/2,.521,ww+.001,a-y,1.038,0,1);
    box(j%2?wood:oak,x,y-.043,.544,ww,.092,.752);
    box(0x202625,x,y-.043,.198,ww,.121,.081);
    box(0xf1cc96,x,y-.063,.969,ww,.098,.071);
    if(j%3===2){
      box(shade,x,y-.093,.719,.46,.128,.371);
      box(C.lamp,x,y-.169,.714,.37,.051,.268);
    }
  }
  for(const s of sides){
    const x=11.94*s;
    for(let i=0;i<6;i++){
      const d=1.72/6,v=a-1.72+(i+.5)*d,top=.14+(i+1)*.15;
      solid(tile,x,v,(top+.14)/2,1.721,d+.001,top-.14,0,1);
      box(bronze,x,v-d/2+.028,top+.009,1.729,.055,.021);
      box(C.lamp,x,v-d/2-.009,top-.095,1.432,.028,.032);
      // Profiled side returns from the elevation sheet.
      const u=s*(w+1.72-(i+.5)*d);
      solid(tile,u,13.297,(top+.14)/2,d+.001,2.006,top-.14,0,1);
      box(bronze,u+s*(d/2-.028),13.296,top+.009,.055,2.006,.022);
    }
    solid(wood,s*15.873,16.363,6.737,1.848,7.346,13.451);
    solid(oak,s*13.906,17.948,5.476,2.128,7.267,10.945);
    box(0x3c2931,s*12.892,18.091,6.336,.236,6.783,10.423);
    // Dark returns sit behind the pale proscenium in school gallery 203.
    for(let i=0;i<10;i++){
      const X=s*(12.374+i*.284);
      disc(i%2?0x351426:0x512333,X,14.996+.083*(i%2),5.845,.239,9.605,12,.187);
    }
    block(s*13.659,15.035,2.993,.562,1.04,10.598);
    box(0x47212c,s*13.972,14.277,5.85,2.241,.118,9.78);
    // Wing screens, timber reveals and an ivory portal set back behind
    // the two stair landings. Keep the stage opening clear of the player.
    solid('wood:#7b4339',s*16.785,12.57,6.945,4.327,.322,13.711);
    solid(0xf6f0e2,s*12.803,14.549,5.989,.657,.424,9.94);
    box(0x4c2b31,s*12.415,14.722,5.681,.158,.222,9.268);
    box(0x251f25,s*15.784,12.267,6.005,3.689,.321,3.588);
    box(0x35343c,s*15.784,12.095,6.005,3.564,.097,3.447);
    box(0x3f3638,s*18.119,12.312,6.447,.58,.307,12.598);
    box(0x825344,s*17.714,12.31,9.127,.164,.296,6.321);
    for(let j=0;j<4;j++)box(0x633932,s*16.756,12.391,1.219+j*3.144,4.214,.068,.081);
    // Wing panel and narrow brass reveal frame the LED wall.
    box(wood,s*12.425,18.54,6.162,.675,5.964,10.214);
    box(0xbe915f,s*12.093,18.552,6.34,.071,5.683,10.587);
    for(let j=0;j<4;j++)box(C.lamp,s*12.047,16.484+j*1.162,9.678,.045,.078,1.816);
  }
  solid(0x222126,0,21.827,6.105,24.65,.56,10.13);
  // The drawing specifies an LED wall. In the official school photograph
  // its face is hidden by an ochre curtain. Model both layers separately.
  box(0x302b32,0,21.469,6.124,24.10,.13,9.454);
  const drape=(n,level)=>{
    const u=n/288;
    const x=(u-.5)*23.87;
    const wave=Math.sin(n*PI/3+.32*Math.sin(n*.143)+.066*level);
    const y=20.911+.124*wave+.024*Math.sin(x*1.6);
    return [x,y,level?10.28:1.09+.036*wave];
  };
  const hues=[0xe0a755,0xe3a246,0xd89746,0xbc7b39,0xc78944,0xdba150];
  for(let i=0;i<288;i++){
    quad(k,g,hues[i%6],drape(i,0),drape(i+1,0),drape(i+1,1),drape(i,1));
  }
  block(0,20.992,23.95,.468,1.04,10.35);
  box(0x261d1e,0,18.969,9.74,24.662,.46,.991);
  box(C.lamp,0,19.407,9.277,23.651,.211,.101);
  solid(oak,-9.6,14.42,1.63,1.33,1,1.18);
  box(maple,-9.6,14.42,2.24,1.55,1.1,.16);
  badge(-9.6,13.894,1.728,.603);
  beam(C.charcoal,[-9.185,14.235,2.309],[-9.256,14.612,2.682],.023);
  beam(C.graphite,[-9.256,14.612,2.682],[-9.294,14.758,2.706],.039);
  box('wood:#63372e',0,14.748,12.351,36.237,.578,3.738);
  box(0xf3eee3,0,14.541,11.037,26.246,.461,1.161);
  box(0xf9f4ea,0,14.203,10.478,26.218,.291,.175);
  box(0x3e1a28,0,14.932,9.936,24.984,.722,.846);
  box(bronze,0,14.704,9.525,24.81,.654,.084);
  box('wood:#502e28',0,13.883,13.701,38.117,1.828,.915);
  for(let j=-6;j<=6;j++){
    const x=j*2.031;
    disc(C.charcoal,x,13.533,13.183,.224,.191);
    disc(C.lamp,x,13.533,13.077,.153,.035);
  }
}

function acoustic(k,g){
  const {box,beam,disc,block}=g;
  // Light maple diffuser panels alternate with vertical graphite strips.
  for(const s of sides){
    const x=s*19.094;
    block(x,-1.50,.478,33.491,.14,14.388);
    for(let j=0;j<11;j++){
      const y=-15.665+3.109*j;
      const dark=j===1||j===5||j===9;
      box(dark?0x312c30:j%2?0xe6c8ad:0xdabca4,x,y,7.253,.282,3.072,13.927);
      box(0x5d3a32,x-.082*s,y,1.339,.221,3.073,2.33);
      if(dark){
        box(0x433e40,x-.084*s,y,7.25,.261,2.682,13.567);
        box(0x252223,x-.244*s,y,2.974,.174,1.76,4.62);
        box(0xb19d7f,x-.351*s,y,3.04,.047,.169,.493);
      } else {
        for(const t of [-1,1])box(0xc3a993,x-.106*s,y+t*1.267,8.127,.116,.062,11.47);
        if(j%2===0)box(0x29272b,x-.279*s,y,5.911,.415,.775,.493);
      }
      box(C.charcoal,x-.189*s,y,13.493,.123,2.764,.361);
      for(const h of [13.347,13.494,13.641])box(0xcab99b,x-.276*s,y,h,.072,2.698,.037);
    }
  }
  for(let i=0;i<20;i++){
    const y=8.66-i*1.11-(i>=13?2:0),z=.14+(i+1)*.19;
    for(const t of sides){
      for(const [offset,count,yaw] of [[1.53,6,0],[8.65,10,t*.18]]){
        for(let n=0;n<count;n++){
          const x=t*(offset+n*.812),c=Math.cos(yaw),sn=Math.sin(yaw);
          box(0x603c34,x+sn*.326,y-c*.326,z+.666,.575,.057,.449,yaw);
          if(i>7)box(0xcaaa76,x+sn*.359,y-c*.359,z+.827,.097,.016,.045,yaw);
        }
      }
      box(0xedcc8b,t*1.091,y,z+.009,.032,1.104,.012);
      box(C.lamp,t*.884,y+.482,z+.013,.294,.04,.014);
      box(bronze,t*6.778,y+.403,z+.013,1.514,.052,.021);
      box(0x373338,t*18.59,y,z+.059,.095,1.111,.081);
    }
  }
  // Transverse acoustic ribbons with a shallow compound curve. Their soft
  // front edges and the staggered downlights are visible from the upper row.
  box(shade,0,-1.369,15.854,38.73,41.621,.272);
  for(let i=0;i<10;i++){
    const y=-17.61+i*3.105;
    const z=x=>13.057+1.393*(1-(x/18.337)**2)+.247*Math.cos(i*.341);
    const p=(x,offset,drop)=>[x,y+offset,z(x)+drop];
    for(let j=0;j<20;j++){
      const x=-18.21+j*1.821,X=x+1.823;
      quad(k,g,i%2?0xe5d6c8:0xe3d2c6,p(x,0,0),p(X,0,0),p(X,3.114,.511),p(x,3.114,.511));
      quad(k,g,0xf6efe5,p(x,0,0),p(X,0,0),p(X,-.052,.513),p(x,-.052,.513));
      quad(k,g,0xae947f,p(x,0,.011),p(X,0,.011),p(X,-.017,.086),p(x,-.017,.086));
    }
    for(let n=-5;n<=5;n++){
      const x=n*3.336;
      disc(C.charcoal,x,y+1.211,z(x)+.169,.137,.162,10);
      disc(C.daylight,x,y+1.211,z(x)+.074,.107,.037,10);
    }
  }
  for(const s of sides){
    box(0xdbc8bc,s*18.45,-1.91,12.986,.871,31.363,.71);
    for(let j=0;j<17;j++)disc(C.daylight,s*18.365,-16.889+j*1.836,12.593,.118,.09,10);
  }
}

export function auditorium(k){
  // Keep the original labelled lettering, chairs, stepped seating base and
  // the exact collision of all 23 original entrance treads / four handrails.
  k.remove(/^大礼堂 · (外墙|木舞台 · 帷幕与灯桥)$/);
  k.remove(/^标志 · (做 最 好 的 自 己|广州大学附属中学|托 起 明 天 的 太 阳)$/);
  k.removeVolumes(1626,1629);
  k.removeVolumes(1655);
  k.removeVolumes(1658,1667);
  k.removeVolumes(1770,1788);
  const g=local(k,-66,158,-24*PI/180);
  // Join the full width of the existing 12 m stair to the diagonal avenue.
  // Both outside corners land within the 5 m strip. Tuck the other end
  // under the first tread without covering its contrasting nosing.
  g.solid('paving:#d1c9bb',0,-40.72,.051,12,11.02,.102,0,1);
  for(const t of sides){
    entryBed(g,t*6.883,-38.18,5.124,PI/2);
    for(const [xx,w,mat] of [[5.876,.207,0x958f83],[3.47,.078,0xaca596]]){
      const x=t*xx,len=8.22-.34764*x;
      g.box(mat,x,-35.35-len*.5,.107,w,len,.011);
    }
  }
  for(const y of [-35.77,-36.057])g.box(0x978e82,0,y,.107,11.653,.098,.011);
  shell(k,g);
  foyer(k,g);
  stageDeck(k,g);
  acoustic(k,g);
}
