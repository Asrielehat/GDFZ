import {paint as C,PI,sides} from './life-frame.js';

// The 2024 University Town pool photograph shows a barrel vault, white web
// trusses, a continuous ridge light, grey portal frames and a striped goal.
// Retain the GLB water, 25 x 50 m perimeter, centre line and two doorways.
const column=0xd6dce0,rail=0x899ba3,steel='metal:#b3bec5',blue=0x356991;
const base=7.14,rise=3.274,half=16.59;
const arch=x=>base+rise*(1-(x/half)**2);

function vault(k,g){
  const {beam,box,pos,disc}=g;
  const panel=(mat,a,b,c,d)=>{
    const p=pos(...a),q=pos(...b),r=pos(...c),s=pos(...d);
    k.tri(mat,p,q,r);k.tri(mat,p,r,s);
  };
  const ys=[-29.25,-22.03,-14.69,-7.34,0,7.34,14.69,22.03,29.25];
  // Tube chords are sampled from the same arch as the roofing and purlins.
  for(const t of sides){
    for(let i=0;i<10;i++){
      const x=t*half*i/10,X=t*half*(i+1)/10,M=(x+X)/2;
      const z=arch(x),Z=arch(X);
      const inner=i===0?'light:#e5f6ff':(i%2?0x8ac1d9:0x8cbcd2);
      for(const [y,Y,skin] of [[-30.14,24.28,inner],[24.28,30.14,i?0x709cb7:inner]]){
        panel(skin,[x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z]);
        // A pale exterior sheet covers the blue-green acoustic underside.
        if(i)panel(y>0?0x5282ab:0xd6dfdf,[x,y,z+.123],[X,y,Z+.123],[X,Y,Z+.123],[x,Y,z+.123]);
      }
      box(rail,M,0,arch(M)-.103,.084,60.2,.151);
      box(steel,X,0,Z-.104,.097,60.2,.153);
      for(const y of ys){
        const p=[x,y,z-.22],q=[X,y,Z-.22],u=[x,y,z-1.047],v=[X,y,Z-1.047];
        beam(steel,p,q,.078,6);beam(steel,u,v,.084,7);
        beam(steel,q,v,.041,5);
        beam(steel,p,[M,y,arch(M)-1.051],.043,5);
        beam(steel,q,[M,y,arch(M)-1.051],.043,5);
      }
      for(const y of [-29.37,29.37]){
        panel('glass',[x,y,6.26],[X,y,6.26],[X,y,Z-.201],[x,y,z-.201]);
        beam(C.inox,[X,y,6.24],[X,y,Z-.16],.046,5);
      }
    }
  }
  // Central truss under the translucent ridge strip.
  box(C.inox,0,0,10.301,.142,60.33,.174);
  box(steel,0,0,9.384,.121,60.194,.104);
  for(let i=0;i<40;i++){
    const y=-30+i*1.5;
    beam(steel,[0,y,10.241],[0,y+.75,9.399],.035,6);
    beam(steel,[0,y+1.5,10.241],[0,y+.75,9.399],.035,6);
    box(C.steel,0,y,10.311,3.278,.068,.113);
  }
  for(const side of sides){
    for(const y of ys){
      const x=side*16.425;
      g.solid(column,x,y,3.239,.416,.53,6.278);
      box(rail,x-side*.21,y,3.133,.077,.566,.277);
      if(Math.abs(y)>23)continue;
      const u=side*9.121,z=arch(u)-1.95;
      beam(steel,[u,y,z],[u,y,z+1.042],.029,6);
      disc(C.inox,u,y,z,.336,.254,10,.115);
      disc(C.daylight,u,y,z-.145,.32,.052,10);
    }
    const x=side*16.5;
    for(let n=0;n<8;n++){
      const y=ys[n],Y=ys[n+1],m=(y+Y)*.5;
      beam(steel,[x,y,7.002],[x,m,5.771],.048,6);
      beam(steel,[x,Y,7.002],[x,m,5.771],.048,6);
      for(const q of [.25,.5,.75])box(rail,x,y+(Y-y)*q,2.911,.134,.083,5.123);
      if(n%2===1){
        box(0x35404b,x,m,6.327,.387,.913,.91);
        box(rail,x-.206*side,m,6.324,.071,.882,.886);
      }
    }
    g.solid('tile:#c2ad89',x,0,.379,.291,58.67,.498);
    box('glass',x,0,3.064,.055,58.713,4.978);
    g.block(x,0,.07,58.711,.615,6.122);
    for(const h of [.619,2.291,4.663,5.523])box(rail,x,0,h,.155,58.728,.104);
    box(column,x,0,5.878,.441,59.178,.739);
    box(rail,x,0,6.244,.451,59.051,.107);
    // The long edges of the overhang have a narrow ventilation gap.
    box(steel,x,0,7.117,.284,60.298,.241);
  }
}

function ends(g){
  const {sign,box,block,solid}=g;
  for(const s of sides){
    const y=s*29.37;
    for(const t of sides){
      const x=t*9.777;
      solid('tile:#c4af8e',x,y,.361,13.43,.295,.461);
      box('glass',x,y,2.961,13.416,.091,4.877);
      block(x,y,13.412,.12,.549,5.71);
      for(let i=0;i<=6;i++){
        const depth=i%3===0?.39:.097;
        box(i%3===0?column:rail,t*(3.061+i*2.235),y,2.966,depth,depth+.055,5.666);
      }
      for(const z of [.57,2.318,4.123])box(rail,x,y,z,13.43,.117,.099);
    }
    box(column,0,y,5.842,33.061,.411,.938);
    box(rail,0,y,5.361,33.173,.453,.085);
    box('glass',0,y,4.294,6.12,.082,2.12);
    box(column,0,y,3.566,6.134,.389,.503);
    box(rail,0,y,4.125,6.166,.112,.091);
    block(0,y,33.174,.135,3.32,6.42);
    box(blue,0,s*29.647,3.63,7.14,.2,1.05);
    sign('游  泳  馆',0,s*29.76,3.62,3.72,.698,s<0?0:PI);
    sign('安  全  第  一           听  从  指  挥',0,y-s*.234,5.867,13.416,.751,s<0?PI:0,'#a43134');
  }
}

function hardware(g){
  const {box,beam,disc,block}=g;
  // Mobile water-polo goal at the right-hand wall. Keep the central 1.8 m
  // through route of each wet deck free, including the approach to both ladders.
  for(const t of sides){
    const y=-8+t*1.518;
    beam(C.inox,[15.103,y,1.223],[16.038,y,.21],.028,7);
    for(let i=0;i<6;i++)box(i%2?0xc51e20:C.white,15.091,y,.26+i*.209,.091,.096,.211);
    box(rail,15.583,y,.196,1.048,.079,.081);
  }
  for(let i=-7;i<=7;i++)box(i%2===0?0xb62927:C.white,15.087,-8+i*.207,1.395,.097,.21,.108);
  for(let i=-13;i<=13;i++){
    const y=-8+i*.113;
    beam(0xb6c3c5,[15.107,y,1.358],[16.047,y,.177],.009,4);
  }
  for(let i=0;i<=11;i++)box(0xbfc6c3,15.107+i*.084,-8,1.364-i*.105,.019,2.978,.017);
  block(15.6,-8,1.118,3.177,.13,1.467);
  for(const y of [5.218,12.407]){
    for(const s of sides){
      const x=15.607+s*.461;
      const point=a=>[x,y+.579*Math.cos(a),.916+.579*Math.sin(a)];
      for(let i=0;i<18;i++)beam(0xc95a3a,point(i*PI/9),point((i+1)*PI/9),.027,6);
      for(let i=0;i<8;i++)beam(0xac5e48,[x,y,.916],point(i*PI/4),.019,6);
      for(const u of sides){
        beam(rail,[x,y+.54*u,.161],[x,y,.913],.037,6);
        box(C.charcoal,x,y+.54*u,.226,.135,.153,.141);
      }
    }
    for(let i=-3;i<=3;i++)beam(i%2?blue:0xd0d8d7,[15.607+i*.116-.056,y,.909],[15.607+i*.116+.056,y,.909],.469,12);
    block(15.61,y,1.118,1.298,.137,1.554);
  }
}

function lanes(g){
  const {box,beam,block}=g;
  // A tiled floor with dark T marks remains visible under the water sheen.
  box('water:#3cc8e9',0,0,.1719,24.995,49.995,.003);
  for(let lane=-4.5;lane<=4.5;lane++){
    const x=lane*2.5;
    box('water:#1b4556',x,0,.175,.241,46.215,.003);
    for(const s of sides){
      box('water:#1b4556',x,s*23.024,.176,1.092,.266,.002);
      box(0x336891,x,s*25.79,.39,.52,.525,.52);
      box(C.trim,x,s*25.79,.686,.58,.53,.083);
      block(x,s*25.79,.58,.56,.13,.73,0,2);
    }
  }
  for(let j=-4;j<=4;j++){
    const x=j*2.5;
    for(let i=0;i<50;i++){
      const c=j===0?0xeecb6c:(i<5||i>44)?0xbf4638:i%2?0xf2f4e9:0x367fbb;
      beam(c,[x,i-24.99,.198],[x,i-24.011,.198],.077,7);
    }
  }
}

export function aquatic(k,g){
  vault(k,g);
  ends(g);
  hardware(g);
  lanes(g);
  g.stop('游泳馆',0,-27.15,0,.13,.09);
}
