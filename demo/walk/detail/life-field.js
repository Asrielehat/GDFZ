import {local,paint as C,PI,TAU,sides} from './life-frame.js';
import {approaches,poolDeck} from './life-approach.js';
import {aquatic} from './life-pool.js';
import {challenge} from './life-challenge.js';

// West campus. The site's old point and yaw are kept for multiplayer.
// 2025 satellite image gives a 68 x 105 pitch, green apron, red track and blue
// grandstand canopy. The measurement line in lane one is 30 cm from the kerb.
const A=-24*PI/180;
const R=36.50, S=(400-TAU*(R+.30))*.25, lane=1.22;
const turf=.134, rim=R+8*lane;
const line=0xfff6df, post=0xf9f9f2, metal=C.inox;
// Broad, cool pools under the high masts. These occupy the unused blue
// channel of the campus ground light map. The same baked map lights the
// rails, steps and backboards without a point light per luminaire.
export function sportsLight(spot){
  const c=Math.cos(A),s=Math.sin(A);
  const blue=(x,y,r,p)=>spot(x,y,r,'0,0,255',p);
  const field=(u,v,r,p)=>blue(-176+u*c-v*s,170+u*s+v*c,r,p);
  field(0,0,68,.54);
  for(const t of sides){
    field(0,t*53,39,.49);
    field(37*t,0,30,.58);
    for(const q of sides)field(21*t,q*26.6,48,.78);
    for(const u of [-33,-17,0,17,33]){
      blue(-192+u,52+t*17.5,21.2,.74);
      blue(-192+u,52+t*5.6,17.6,.52);
    }
  }
  for(let n=-3;n<=3;n++)field(56.42,n*12.16,14.8,.69);
  for(const t of sides)for(let j=-3;j<=3;j++){
    blue(-212+t*6.917,-24+j*9.421,13.822,.547);
  }
}

function flood(k,g,x,y,s){
  const {box,block,disc,pos}=g;
  disc(0xb0b9b8,x,y,.36,.43,.72,12,.28);
  disc(0xeff0e7,x,y,10.25,.26,19.3,12,.114);
  block(x,y,.79,.79,0,.715);
  block(x,y,.468,.468,.71,20.45);
  box(C.charcoal,x,y,20.2,.17,3.58,1.39);
  // Each LED panel faces the infield and tilts 29 degrees down from vertical.
  // Triangles keep the lamps visible even across the opposite bend.
  for(let m=-2;m<=2;m++)for(const h of [19.91,20.55]){
    const v=y+.684*m;
    box(0x6b7477,x-s*.235,v,h,.34,.622,.539);
    const at=(b,t)=>pos(x-s*(.588+t*.138),v+b*.277,h+t*.245);
    const p=at(-1,-1),q=at(1,-1),r=at(1,1),t=at(-1,1);
    k.tri(C.daylight,p,q,r);k.tri(C.daylight,p,r,t);
    box(0x6f787d,x-s*.449,v,h+.258,.636,.632,.063);
  }
}
function stadium(g,k){
  const {box,disc,arc,floor,beam,solid,block,sign,stop}=g;
  const clay='court:#b65d52';
  // Tangent rectangular strip and semicircular end caps, with near-level
  // collision strips on the bends (no accumulated "steps" between lanes).
  const outer=rim+.36;
  box(clay,0,0,.046,outer*2,S*2+.018,.092);
  floor(0,0,2*outer,2*S,.092);
  for(const s of sides){
    disc(clay,0,s*S,.044,outer,.09,128);
    const h=outer/32;
    for(let j=0;j<32;j++){
      const span=Math.sqrt(outer**2-(j+.5)**2*h*h);
      floor(0,s*(S+(j+.5)*h),2*span,h+.012,.089);
    }
  }
  for(let i=0;i<9;i++){
    const r=R+lane*i;
    for(const s of sides){
      box(line,s*r,0,.098,i? .057:.099,2*S+.048,.009);
      arc(line,0,s*S,r,.097,0,s*PI,72,i?.059:.105,.008);
    }
  }
  for(const s of sides){
    box(0xc4644b,s*(rim+.19),0,.096,.24,2*S,.008);
    box(0xf0decb,s*(R-.14),0,.092,.18,2*S,.016);
    // Stagger marks, lane numerals and straight sprint finish.
    box(line,s*(R+lane*4),s*S,.109,8*lane,.085,.009);
    for(let i=0;i<8;i++){
      const r=R+lane*(i+.5);
      const correction=(i?lane*i-.10:0)*TAU;
      const a=correction/(r-lane*.5+.20);
      if(i)box(line,s*r*Math.cos(a),s*(S+r*Math.sin(a)),.105,1.22,.073,.008,a);
      numeral(g,i+1,s*r,s*(S-1.43),s);
      for(let n=-1;n<=1;n++){
        box(n===0?0xe9b948:line,s*(r-.5),s*(n*23),.104,.20,.08,.007);
      }
    }
    // Two additional sprint marks on the edge, clear of the circulation path.
    for(const y of [S-20,S-10])box(line,s*(R+lane*4),s*y,.107,8*lane,.041,.008);
  }
  box(0x35734f,0,0,.11,69,105.8,.024);
  floor(0,0,69,105.8,turf);
  for(let i=0;i<14;i++)box(i%2?'grass:#468352':'grass:#55905a',0,-48.75+7.5*i,.128,68.05,7.503,.012);
  const paint=(x,y,w,d,z=.141)=>box(line,x,y,z,w,d,.007);
  paint(0,0,68,.104);
  arc(line,0,0,9.15,.142,0,TAU,72,.106);
  disc(line,0,0,.144,.115,.009,16);
  for(const s of sides){
    paint(34*s,0,.10,105.1);
    paint(0,52.5*s,68.1,.10,.144);
    disc(line,0,41.50*s,.14,.12,.007,16);
    for(const [w,d] of [[40.32,16.5],[18.32,5.5]]){
      for(const side of sides)paint(w/2*side,s*(52.5-.5*d),.106,d);
      paint(0,s*(52.5-d),w+.11,.107,.144);
    }
    const a=Math.acos(5.5/9.15);
    arc(line,0,s*41.5,9.15,.14,-s*(PI/2-a),-s*(PI/2+a),24,.107);
    for(const side of sides){
      const x=side*34,y=s*52.5;
      arc(line,x,y,1,.142,side>0?PI:0,(side>0?PI:0)+side*s*PI/2,10,.095);
      const X=x+.09*side,Y=y+.09*s;
      beam(0xffedb5,[X,Y,turf],[X,Y,1.75],.032,8);
      box(0xd14a44,X+.19*side,Y,1.62,.39,.02,.25,.10*side*s);
      block(X,Y,.06,.06,turf,1.75);
    }
    goal(g,s);
    // Floodlight pylons and a low silver barrier, with four open access points.
    for(const t of sides){
      const x=s*48.85,y=t*38;
      flood(k,g,x,y,s);
      // Match the five stand aisles to five gaps. The opposite rail retains
      // a wider opening at halfway for the two technical areas.
      const intervals=s<0?[[8.4,37.6]]:[[1.774,14.281],[16.716,29.276],[31.717,44.294]];
      for(const [start,end] of intervals){
        const d=end-start,cy=t*(start+d*.5),n=Math.ceil(d/2.14);
        box(metal,s*47.78,cy,.93,.065,d,.066);
        box(metal,s*47.78,cy,.65,.04,d,.037);
        block(s*47.78,cy,.075,d,0,.95);
        for(let j=0;j<=n;j++)box(metal,s*47.78,t*(start+j*d/n),.474,.048,.052,.944);
      }
    }
  }
  // Each site remains outside the 400 m loop and goal mouth.
  stop('田径场看台',62.45,-1,-PI/2,3.62,-.097);
  stop('足球场边',35.24,-18.65,-1.58,.092,.025);
}

// Seven segments pressed directly into the synthetic track.
function numeral(g,n,x,y,s){
  const units=['abcedf','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg'][n];
  const strokes={a:[0,.4],b:[.195,.2],c:[.195,-.2],d:[0,-.4],e:[-.195,-.2],f:[-.195,.2],g:[0,0]};
  for(const key of units){
    const [u,v]=strokes[key];
    g.box(line,x+s*u,y+s*v,.108,u?.08:.455,u?.40:.076,.007);
  }
}
function goal(g,s){
  const {beam,box,block}=g;
  const x=3.717,fy=52.5*s,by=54.57*s,b=turf,z=b+2.497;
  for(const t of sides){
    beam(post,[x*t,fy,b],[x*t,fy,z],.057,12);
    beam(post,[x*t,fy,z],[x*t,fy+s*.78,z],.035);
    beam(post,[x*t,fy+s*.78,z],[x*t,by,.14],.036);
    beam(post,[x*t,fy,.14],[x*t,by,.14],.036);
    block(x*t,53.53*s,.10,2.12,.08,z);
    for(let i=1;i<=8;i++){
      const u=i/9;
      beam(0xcdd8cf,[x*t,fy+u*s*2.07,.135],[x*t,fy+u*s*2.07,z-(u>.37?(u-.37)*2.5/.63:0)],.009,4);
    }
    for(let j=1;j<12;j++){
      const t0=j/12;
      beam(0xd5e1da,[x*t,fy,b+2.49*t0],[x*t,by-1.29*t0*s,b+2.49*t0],.009,4);
    }
  }
  beam(post,[-x,fy,z],[x,fy,z],.057,12);
  beam(post,[-x,by,.142],[x,by,.142],.033,8);
  // The net has real depth. Collision follows its rear cross-brace, not a
  // solid cuboid in the mouth, so the avatar can walk under the bar.
  block(0,fy,7.43,.11,z-.057,z+.057);
  block(0,fy+s*1.03,7.43,.047,.078,z-.03);
  for(let j=0;j<=13;j++){
    const t=j/13;
    beam(0xe4e9de,[-x,by-1.29*t*s,b+2.49*t],[x,by-1.29*t*s,b+2.49*t],.010,4);
  }
  for(let j=-17;j<=17;j++){
    const u=j*.207;
    beam(0xdce7df,[u,by,.147],[u,fy+.78*s,z],.010,4);
    beam(0xdce7df,[u,fy+.78*s,z],[u,fy,z],.009,4);
  }
  for(const n of [1,2,3])box(0xe4e9de,0,fy+n*.19*s,z,7.42,.015,.013);
}

// An open-bottomed roof with four radial trusses, visible on the 2025 aerial.
// The brick plinth has a stepped profile and five aisles with 18 cm risers.
function grandstand(g){
  const {box,block,beam,disc,sign,solid,floor,badge}=g;
  const blue=0x315d97,rail=C.steel,cream=C.trim, Y=45.8;
  solid('court:#b26855',48.66,0,.045,4.091,91.6,.09,0,1);
  for(let row=0;row<10;row++){
    const x=51.2+row,top=.02+.36*(row+1);
    for(const s of sides){
      const h=top-(s<0?.18:0),xx=x+s*.25;
      box(0xd1c9bb,xx,0,h*.5,.502,2*Y,h);
      floor(xx,0,.502,2*Y,h);
      box(0xe3b45e,xx-.20,0,h+.006,.058,2*Y,.009);
    }
    for(const y of [-38,-23,-8,8,23,38]){
      // Six seating sections. Leave generous open stairways between them.
      const w=12.95,shade=[0x345679,0x44749e,0x527d9f,0x386793][(row+Math.abs(y))%4];
      box(0x8b9ba4,x+.18,y,top+.15,.314,w,.30);
      box(shade,x+.15,y,top+.314,.46,w,.089);
      // Individual seat backs resolve up close while a dark continuous
      // support carries their silhouette at the far LOD.
      box(0x285379,x+.369,y,top+.459,.066,w,.228);
      for(let n=0;n<24;n++){
        const v=y+(n-11.5)*w/24;
        box(n%5?shade:0x467697,x+.332,v,top+.511,.074,w/24-.035,.348);
      }
      block(x+.15,y,.46,w,top,top+.358,0,2);
      // The controller allows step-up onto a seat pan, never onto the top
      // edge of the backrest. Aisles provide the route to the upper landing.
      block(x+.347,y,.11,w,top+.273,top+.687);
      for(const side of sides)box(0x28547f,x+.25,y+side*(w*.5-.142),top+.419,.30,.10,.165);
    }
  }
  box(0xd6d4ca,62.7,0,1.81,4.0,91.6,3.62);
  box(C.brick,64.77,0,1.8,.16,91.6,3.6);
  floor(62.7,0,4.0,91.6,3.62);
  block(64.77,0,.16,91.6,0,4.68);
  // Rear ledge, railings, side fascias and the two edge wall caps.
  for(const side of sides){
    const y=45.79*side;
    for(let row=0;row<10;row++){
      const h=.02+.36*(row+1);
      box(C.brick,51.2+row,y,h*.5,1.01,.22,h);
      block(51.2+row,y,1,.19,0,h+.86);
    }
    beam(metal,[50.72,y,.967],[60.72,y,4.58],.039);
    beam(metal,[60.72,y,4.58],[64.65,y,4.58],.039);
    for(let i=0;i<=14;i++){
      const x=50.72+i*.99,z=Math.min(3.62,.02+.36*i);
      box(rail,x,y,z+.47,.065,.071,.994);
    }
    block(62.72,y,4.05,.2,0,4.59);
  }
  box(metal,64.64,0,4.62,.082,91.7,.076);
  for(let i=-30;i<=30;i++)box(rail,64.64,i*1.5,4.076,.063,.06,.96);
  for(let b=0;b<15;b++){
    const y=(b-7)*6.08;
    box(b%2?blue:0x3a68a3,57.86,y,10.88,19.2,6.08,.28);
    box(C.steel,57.88,y-3.04,11.051,19.27,.079,.086);
    box(cream,57.86,y,10.685,19.16,5.976,.12);
    box(rail,57.84,y-3.04,10.55,19.36,.22,.265);
    box(C.lamp,55.2,y,10.6,3.5,.105,.064);
  }
  for(const x of [48.19,67.51])box(blue,x,0,10.835,.15,92,.64);
  box(C.milk,48.08,0,10.546,.081,92,.067);
  for(const y of [-34.2,-11.4,11.4,34.2]){
    for(const side of sides){
      disc(cream,63.93,y+side*1.35,7.08,.31,7.16,12,.246);
      block(63.93,y+side*1.35,.6,.6,3.6,10.72);
      beam(rail,[63.93,y+side*1.35,7.2],[58.45,y+side*1.35,10.63],.116,8);
    }
    const root=[61.84,y,13.1];
    for(const u of [-9.6,-4.8,0,4.8,9.6]){
      beam(0xe4e7e1,root,[50.85+Math.abs(u)*.28,y+u,11.01],.14,8);
      beam(rail,[61.84,y,11],[50.85+Math.abs(u)*.28,y+u,11.01],.063,6);
    }
    beam(0xe4e7e1,root,[65.25,y+2.75,11],.14,8);
    beam(0xe4e7e1,root,[65.25,y-2.75,11],.14,8);
    disc(cream,61.84,y,12.15,.199,2.34);
  }
  // These plates are scheme graphics, not a claim about the school's signage.
  for(const y of [-31,-11,11,31]){
    box(0x234766,48.06,y,10.15,.18,16.4,1.05);
    sign(y<0?'广 州 大 学 附 属 中 学':'做 最 好 的 自 己',47.951,y,10.145,10.4,.70,-PI/2);
  }
  for(let i=0;i<8;i++){
    const y=(i-3.5)*11.3;
    box(C.plaster,64.91,y,1.87,.33,.64,3.67);
    box(C.plaster,65.03,y+3.79,1.87,.13,6.92,1.66);
    box(0x456679,65.12,y+3.79,1.94,.11,6.71,1.43);
    for(let t=-1;t<=1;t++)box(cream,65.2,y+3.79+t*1.65,1.94,.105,.06,1.49);
  }
}

// Gallery 208 shows a one-piece blue support, a mostly clear board, and
// teal protection across the bottom corners. Only the 20 outdoor assemblies
// change. The existing rim centres and all three colliders remain in place.
function schoolBasket(g,x,y,facing){
  const {box,beam,disc}=g;
  const royal=0x255497,trim=0x169d99,ring=0xd64337,net=0xe8efeb;
  const at=(u,v,z)=>[x+u,y+facing*v,.16+z];
  const strut=(p,q,r=.038,colour=royal)=>beam(colour,at(...p),at(...q),r,7);
  box(C.steel,...at(0,-.88,.056),.468,.566,.109);
  disc(royal,...at(0,-.88,.409),.154,.757,10,.136);
  strut([0,-.88,.065],[0,-.88,2.894],.116);
  strut([0,-.88,2.864],[0,-.568,3.126],.117);
  strut([0,-.578,3.119],[0,1.099,3.119],.112);
  strut([0,-.881,2.132],[0,.347,3.115],.046);
  for(const t of sides){
    strut([0,-.24,3.13],[t*.665,1.108,3.876],.033);
    strut([0,.02,3.131],[t*.754,1.098,3.089],.037);
  }
  box('glass',...at(0,1.16,3.429),1.795,.041,1.05);
  box(trim,...at(0,1.16,2.924),1.808,.126,.123);
  box(0x5c87b0,...at(0,1.16,3.946),1.807,.041,.041);
  for(const s of sides){
    box(0x6691ad,...at(s*.883,1.16,3.441),.039,.042,1.004);
    box(trim,...at(s*.879,1.161,3.048),.088,.124,.331);
    box(0x386592,...at(s*.287,1.194,3.281),.046,.016,.471);
  }
  for(const z of [3.061,3.493])box(0x386592,...at(0,1.196,z),.611,.017,.044);
  box(ring,...at(0,1.294,3.037),.179,.227,.068);
  const pt=(i,r,z)=>[r*Math.cos(i*TAU),1.575+r*Math.sin(i*TAU),z];
  for(let i=0;i<24;i++)strut(pt(i/24,.233,3.04),pt((i+1)/24,.233,3.04),.017,ring);
  for(let i=0;i<12;i++){
    const base=pt(i/12,.132,2.629),top=pt(i/12,.222,3.034);
    strut(base,pt((i+1)/12,.132,2.629),.008,net);
    for(const q of [-.5,.5]){
      const mid=pt((i+q)/12,.155,2.796);
      strut(top,mid,.008,net);strut(mid,base,.008,net);
    }
  }
}

function basketball(g){
  const {box,disc,arc,beam,floor,block,stop}=g;
  const ink=0xf0f3e5;
  box(0x377a78,0,0,.048,93,64,.096);
  floor(0,0,93,64,.096);
  for(const x of [-36,-18,0,18,36]){
    for(const y of [-15.5,15.5]){
      box(0x355c81,x,y,.128,17.1,30.04,.064);
      floor(x,y,17.1,30.04,.16);
      box('court:#3e759b',x,y,.161,15.56,28.53,.004);
      disc(ink,x,y,.166,1.823,.006,48);
      disc(0xbe6864,x,y,.170,1.766,.006,48);
      box(ink,x,y,.174,15,.065,.006);
      for(const s of sides){
        schoolBasket(g,x,y+s*14,-s);
        box(ink,x+7.5*s,y,.17,.059,28.1,.007);
        box(ink,x,y+s*14,.174,15.08,.06,.007);
        box(0xbb685f,x,y+s*11.1,.166,4.89,5.79,.006);
        for(const t of sides)box(ink,x+2.45*t,y+s*11.10,.173,.057,5.80,.007);
        box(ink,x,y+s*8.20,.172,4.95,.058,.006);
        arc(ink,x,y+s*8.20,1.80,.173,0,TAU,28,.058);
        arc(ink,x,y+s*12.425,1.28,.173,0,-s*PI,12,.058);
        const a=Math.acos(6.6/6.75),offset=Math.sin(a)*6.75;
        arc(ink,x,y+s*12.425,6.75,.174,-a*s,-s*(PI-a),30,.066);
        for(const t of sides)box(ink,x+t*6.6,y+s*(14-(1.575+offset)*.5),.174,.066,1.575+offset,.007);
      }
    }
  }
  // Sightline-friendly gaps in both end barriers and between the two rows.
  for(const side of sides){
    for(const y of [-15.7,15.7]){
      const x=side*46.14;
      for(let i=-4;i<=4;i++){
        const r=y+i*3.35;
        box(C.charcoal,x,r,1.59,.073,.073,3);
      }
      for(const z of [.32,1.2,2.06,3.06])box(0x356d69,x,y,z,.051,26.9,.051);
      for(let i=-66;i<=66;i++)box(0x578d83,x,y+i*.202,1.664,.018,.015,2.80);
      block(x,y,.094,26.9,0,3.09);
    }
    for(const x of [-27,-9,9,27]){
      const y=side*31.22;
      disc(C.steel,x,y,5.31,.112,10.42,10,.081);
      block(x,y,.235,.235,.04,10.53);
      box(C.charcoal,x,y,10.42,2.6,.151,.21);
      for(const s of [-.78,0,.78])box(C.lamp,x+s,y-.13*side,10.4,.68,.167,.45);
    }
  }
}

export function field(k){
  k.remove(/^田径场与足球场$/);
  k.remove(/^田径场看台$/);
  k.remove(/^篮球场组$/);
  k.remove(/^室外篮球场 · 外墙$/); // The old free-throw arcs.
  k.remove(/^篮球架\.0(?:0[1-9]|1\d|20)$/);
  // Base, obsolete goal boxes and old court stripes. Keep the hoop colliders,
  // which are already in layout.volumes and shared with the route tests.
  k.removeSurfaces(431,1011);
  k.removeVolumes(64,72); // Posts of the original grandstand canopy.
  const g=local(k,-176,170,A);
  stadium(g,k);
  grandstand(g);
  challenge(k,g,A);
  basketball(local(k,-192,52));
  const pool=local(k,-212,-24);
  aquatic(k,pool);
  poolDeck(k,pool);
  approaches(k);
}
