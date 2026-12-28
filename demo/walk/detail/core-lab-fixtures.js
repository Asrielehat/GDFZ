import {pi,cos,sin,matt as M} from './core-parts.js';

// Two scenes from the 2026 municipal science competition at this campus
// inform this sample physics room. It is not a survey of a numbered lab.
// All dimensions are local to the standard 11.425 x 9.852 m teaching bay.
const ceramic=0xe8ecea, silver='metal:#c2ced4', grey=0x708090;
const teal=0x126e67, chalk=0xf6f3ec, duct='metal:#d8d4c7';
const green=0x168361, blue=0x2366ac, hose=0x204f86, dark=0x2b3743;
const lamp='light:#fff8e7', rows=[-2.22,.134,2.488];

// Full-height teal and white glazed cupboards on the wall opposite the
// chalkboard. The lower plinth and the upper doors are separate solids so
// the camera behind a tall student remains in front of the glass.
function apparatusWall(f){
  const {box,glass,hit,beam}=f;
  const bay=1.151;
  box(teal,0,-.172,1.572,6.961,.32,3.121);
  box(0xb3c6c6,0,-.342,1.72,6.892,.04,1.57);
  box(0x8d9ea0,0,-.405,.074,6.934,.591,.146);
  box(ceramic,0,-.453,.938,6.965,.66,.071);
  box(teal,0,-.416,2.52,6.962,.397,.067);
  box(teal,0,-.409,3.11,6.968,.422,.067);
  hit(0,-.346,.664,6.549,.713,1.342);
  hit(0,-.309,2.255,7.168,.494,1.71);
  hit(0,-.386,.529,6.956,.793,1.06);
  hit(0,-.346,1.747,7.028,.552,1.664);
  hit(0,-.404,2.8,6.982,.432,.661);
  for(let j=0;j<7;j++){
    const x=(j-3)*bay;
    box(teal,x,-.424,1.748,.063,.395,2.697);
    if(j===6)break;
    const u=x+bay/2;
    for(const s of [-1,1]){
      box(ceramic,u+s*.274,-.68,.509,.532,.051,.791);
      box(chalk,u+s*.274,-.541,2.811,.529,.073,.514);
      for(const h of [.718,2.768])box(grey,u+s*.049,h<1?-.719:-.59,h,.021,.028,.139);
    }
    for(const z of [1.489,1.987])box(0xd4dedb,u,-.451,z,bay-.043,.289,.028);
    for(let k=0;k<3;k++){
      const z=[.974,1.504,2.002][k];
      const a=(j+k)%4;
      if(a===0){
        for(let t=0;t<4;t++){
          const b=u+(t-1.5)*.229,h=.258+.045*(t%2);
          box(t%2?0x698ba2:0x455d7a,b,-.469,z+h/2,.183,.2,h);
          box(chalk,b,-.571,z+h*.71,.122,.012,.053);
        }
      }else if(a===1){
        box(j%2?0x677786:0xa25a4f,u,-.471,z+.092,.779,.191,.184);
        box(0x9dabab,u,-.475,z+.189,.805,.21,.028);
        box(chalk,u,-.572,z+.094,.18,.012,.046);
      }else if(a===2){
        for(const d of [-.264,.207]){
          box(0xb0bcbd,u+d,-.465,z+.147,.291,.188,.283);
          beam(dark,[u+d,-.555,z+.171],[u+d,-.589,z+.171],.074,10);
        }
      }
    }
    glass(u,-.591,1.724,bay-.104,.024,1.486);
    box(teal,u,-.605,1.726,.033,.035,1.526);
  }
}

function extractor(f,s){
  const {beam,box,cyl,oval,hit}=f;
  const drop=[0,0,2.931],elbow=[-.234,.071*s,2.612],joint=[.107,.146*s,2.326];
  // Short articulated silver links, with a round pivot and a visible
  // pressure collar at each end. Keep the low cone over the work surface.
  beam(silver,drop,elbow,.061,9);beam(silver,elbow,joint,.058,9);
  for(const [x,y,z] of [drop,elbow,joint]){
    beam(ceramic,[x,y-.089,z],[x,y+.089,z],.086,10);
    for(const side of [-1,1])beam(grey,[x,y+side*.088,z],[x,y+side*.097,z],.04,7);
  }
  const [x,y]=joint;
  cyl(ceramic,x,y,2.231,.054,.192,10);
  cyl(ceramic,x,y,2.082,.215,.152,14,.067);
  cyl(silver,x,y,2.013,.224,.034,14);
  cyl(grey,x,y,1.994,.193,.01,14);
  cyl(0x475865,x,y,1.985,.087,.014,12);
  hit(-.043,.072*s,2.497,.758,.582,1.027);
  // Flexible blue service hose curves from a roof socket into the header.
  const p=t=>[.424+.137*cos(t),.09*s*sin(t),3.285+.144*sin(t)];
  beam(blue,[.561,0,3.472],p(0),.042);
  for(let j=0;j<7;j++)beam(blue,p(-j*pi/14),p(-(j+1)*pi/14),.044,7);
  beam(blue,p(-pi/2),[.155,-.09*s,3.141],.043,7);
  box(ceramic,.569,0,3.458,.153,.147,.055);
  oval(hose,.557,-.01*s,3.25,.05,.052,.055);
}

function ceiling(f){
  const {box,beam,hit}=f;
  // The front bay has the white linear baffles and soft green bench
  // services visible in the second photograph.
  for(let i=0;i<26;i++)box(i%2?0xe4e8e7:0xd9dfdc,-5.326+i*.163,0,3.404,.066,9.093,.16);
  box(0xa8b5b8,-3.295,0,3.462,4.298,9.113,.033);
  for(const side of [-1,1]){
    const y=side*2.438;
    for(const x of [-3.668,-1.337]){
      box(lamp,x,y,3.31,.097,4.086,.034);
      box(0xd5dfe1,x,y,3.335,.158,4.144,.038);
    }
    const rail=f.child(rows[0],y);
    rail.box(0xe6f0f0,0,0,2.795,.291,2.534,.25);
    rail.box(dark,0,0,2.67,.249,2.406,.025);
    rail.box(0xbacbce,.142,0,2.811,.017,2.24,.096);
    rail.hit(0,0,3.017,.337,2.56,.759);
    for(const s of [-1,1]){
      rail.box(chalk,0,s*.832,3.155,.114,.158,.574);
      rail.beam(0xcf6c58,[.141,s*1.032,2.808],[.159,s*1.032,2.808],.051,8);
      rail.box(ceramic,.004,s*.931,2.391,.068,.061,.571);
      rail.box(ceramic,.004,s*.931,2.059,.172,.246,.226);
      rail.box(grey,.093,s*.931,2.059,.021,.201,.163);
      rail.box(0x546d66,.105,s*.931,2.072,.011,.129,.07);
      rail.hit(.009,s*.931,2.299,.219,.249,.78);
    }
    for(const v of [-1.267,1.267]){
      const u=side*(2.428+v);
      for(const x of [1.174,3.769]){
        box(ceramic,x,u,2.817,2.337,.142,.112);
        box(lamp,x,u,2.758,2.241,.112,.025);
        for(const dx of [-.967,.967])box(grey,x+dx,u,3.174,.014,.014,.624);
      }
    }
  }
  // Large transverse ducts with clamps, suspension rods and feeds into
  // the sidewall trunk. The middle aisle is kept free to full head height.
  const y0=-4.335;
  beam(duct,[-1.046,y0,3.133],[5.53,y0,3.133],.167,14);
  beam(duct,[4.96,y0,3.132],[4.96,y0,3.492],.155,12);
  for(const x of rows.slice(1)){
    beam(duct,[x,y0,3.127],[x,4.292,3.127],.149,14);
    hit(x,0,3.127,.306,8.597,.302);
    for(const y of [-3.621,-1.558,1.546,3.612]){
      beam(0xb2bab9,[x,y-.04,3.127],[x,y+.04,3.127],.16,14);
      box(grey,x,y,2.966,.412,.055,.028);
      for(const q of [-1,1])box(grey,x+.19*q,y,3.229,.014,.019,.509);
    }
    for(const side of [-1,1]){
      const y=side*2.439;
      beam(duct,[x,y,2.944],[x,y,3.124],.083,10);
      extractor(f.child(x,y),side);
    }
  }
}

// Long base with two parallel tracks, movable optics and a matte screen.
// These are display props. No device simulation or laboratory instructions.
function optics(f){
  const {box,beam}=f;
  for(const s of [-1,1]){
    box(silver,.15+s*.058,0,1.057,.026,1.864,.025);
    box(dark,.15,.94*s,1.008,.211,.038,.123);
    box(grey,.15,.94*s,.973,.252,.143,.023);
  }
  for(const v of [-.812,-.143,.716]){
    box(dark,.15,v,1.082,.174,.109,.054);
    box(grey,.15,v,1.167,.032,.033,.145);
    if(v<0){
      beam(dark,[.15,v-.023,1.234],[.15,v+.022,1.234],.094,12);
      beam('window:#93bbc1',[.15,v-.025,1.234],[.15,v+.025,1.234],.074,12);
    }else{
      box(0x718080,.15,v,1.237,.263,.033,.218);
      box(chalk,.15,v-.018,1.237,.253,.021,.206);
    }
  }
  box(0xc9683f,-.173,.011,.994,.168,.286,.079);
  box(M.dark,-.17,.014,1.036,.142,.248,.015);
  box(0xb4c2ad,-.172,.089,1.048,.121,.074,.013);
  f.cyl(0xc7d4d5,-.175,-.04,1.057,.041,.032,8);
  const path=[[-.162,-.12,1.016],[-.122,-.318,.963],[.025,-.408,.964],[.12,-.258,.969],[.113,-.165,1.082]];
  for(let i=1;i<path.length;i++)beam(dark,path[i-1],path[i],.006,5);
}

function station(f,i,s){
  const {box,hit,cyl,beam}=f;
  const arm=f.child(-.282,.548*s);
  arm.box(silver,0,0,.963,.253,.386,.028);
  arm.box(dark,0,0,1.156,.128,.095,.362);
  arm.box(grey,0,.071*s,1.259,.116,.604,.428);
  arm.box(0x243541,.059,.071*s,1.259,.022,.588,.416);
  arm.box(0x42858d,.071,.071*s,1.259,.016,.531,.346);
  for(let k=0;k<3;k++)arm.box(0xc6dfde,.082,.014*s,1.323-k*.073,.01,.325,.013);
  const v=-.507*s;
  const base=[-.295,v,1.021],joint=[-.296,v,1.439],elbow=[-.029,v+.136*s,1.681],tip=[.152,v+.285*s,1.681];
  box(silver,-.295,v,.974,.232,.211,.047);
  beam(ceramic,base,joint,.042,5);
  beam(ceramic,joint,elbow,.033,5);beam(ceramic,elbow,tip,.041,5);
  for(const [x,y,z] of [joint,elbow])beam(grey,[x-.046,y,z],[x+.046,y,z],.047,8);
  box(0xe8ece8,tip[0],tip[1],tip[2]-.029,.123,.137,.073);
  cyl(M.dark,tip[0],tip[1],tip[2]-.077,.042,.037,8);
  box(M.white,.225,v,.972,.337,.466,.03);
  for(const v0 of [-.228,.228])box(ceramic,.226,v+v0,1.001,.347,.024,.076);
  for(const r of [-.169,.169])box(ceramic,r+.225,v,1,.024,.442,.078);
  box(i===2?0xa3bfc4:0xd2925c,.192,v+.045,.999,.086,.115,.026);
  hit(-.265,.629*s,1.205,.198,.676,.534);
  hit(-.055,-.411*s,1.348,.598,.388,.737);
}


// The school gallery's science room shows a white, asymmetrical recessed
// wall with a mint field, a three-panel black display and hanging fittings.
function scienceBoard(f){
  const {box,beam,solid,hit}=f;
  box(0xf0eee5,0,-.096,1.729,9.269,.193,3.441);
  const outline=[[-4.173,.925],[-4.142,.752],[-3.784,.393],[-3.661,.344],[2.095,.344],
    [2.274,.387],[2.474,.628],[2.622,.695],[4.069,.695],[4.159,.727],[4.218,.825],
    [4.218,2.951],[4.184,3.043],[4.091,3.087],[1.814,3.087],[1.667,3.049],
    [1.352,2.752],[1.212,2.711],[-3.881,2.711],[-4.026,2.678],[-4.133,2.573],[-4.173,2.426]];
  for(let i=0;i<outline.length;i++){
    const [a,b]=outline[i],[c,d]=outline[(i+1)%outline.length];
    f.tri(0x8ad5c4,[0,-.215,1.576],[a,-.215,b],[c,-.215,d]);
    beam(ceramic,[a,-.23,b],[c,-.23,d],.069,8);
    beam(lamp,[a,-.305,b],[c,-.305,d],.021,6);
  }
  box(M.ink,0,-.285,1.796,5.528,.132,1.484);
  for(const u of [-1.93,0,1.93]){
    const w=u===0?2.036:1.798;
    box(u===0?0x283642:0x212933,u,u===0?-.395:-.347,1.797,w,.076,1.443);
    box(silver,u,-.402,2.536,w,.085,.052);
    box(silver,u,-.402,1.058,w,.085,.054);
  }
  box(M.white,0,-.338,.618,1.406,.119,.775);
  hit(0,-.245,1.713,9.33,.538,3.431);
  for(const s of [-1,1]){
    box(ceramic,s*3.186,-.294,2.495,.426,.193,.346);
    beam(silver,[s*3.186,-.392,2.495],[s*3.186,-.404,2.495],.103,10);
    const g=f.child(s*3.804,-2.704);
    g.cyl(silver,0,0,3.431,.174,.091,12);
    g.cyl(dark,0,0,2.894,.014,1.022,6);
    g.cyl(dark,0,0,2.417,.036,.146,8);
    g.cyl(dark,0,0,2.289,.175,.137,12,.053);
    g.cyl(silver,0,0,2.217,.179,.026,12);
    g.cyl(lamp,0,0,2.199,.149,.013,12);
    g.hit(0,0,2.85,.368,.368,1.296);
  }
  const platform=f.child(0,-1.388);
  platform.solid('tile:#c0c7c7',0,0,.113,6.511,1.812,.227,0,1);
  platform.solid(ceramic,0,.266,.76,1.468,.747,1.041);
  platform.box(silver,0,.263,1.288,1.62,.881,.087);
  platform.box(0xbcdbd4,0,.262,1.337,1.601,.863,.026);
  platform.box(0xd0d6da,.426,.388,1.366,.364,.191,.061);
  platform.box(dark,-.316,.456,1.499,.473,.072,.29);
}

export function labEquipment(f){
  scienceBoard(f.child(-5.5925,0,0,pi/2));
  apparatusWall(f.child(5.5975,0,0,-pi/2));
  ceiling(f);
  for(const [i,x] of rows.entries())for(const t of [-1,1]){
    const g=f.child(x,2.438*t),{box,cyl,hit,beam}=g;
    // Keep the familiar central, outer and rear aisles. The desk and
    // stools retain the original collision footprints and seating heights.
    box(ceramic,0,0,.852,1.182,2.728,.127);
    box(i===0?0xa9d4ca:green,0,0,.923,1.175,2.724,.06);
    hit(0,0,.473,1.142,2.717,.952,0,2);
    for(const side of [-1,1]){
      for(const d of [-1,1]){
        const u=side*.477,v=1.229*d;
        box(ceramic,u,v,.41,.088,.107,.823);
        box(grey,u,v,.021,.094,.124,.048);
      }
      box(ceramic,0,side*1.223,.093,1.012,.113,.106);
      box(chalk,.583*side,0,.92,.043,2.758,.079);
      box(chalk,0,1.357*side,.925,1.19,.03,.096);
      box(0xc2d0d0,.479*side,0,.791,.087,2.627,.117);
      cyl(silver,.81,side*.698,.412,.047,.797,7);
      cyl(i===0?0x78b8ae:0xa5c1bd,.81,side*.698,.784,.223,.086,12);
      cyl(silver,.81,side*.698,.044,.217,.05,10);
      hit(.81,side*.698,.423,.435,.424,.84,0,2);
    }
    for(const d of [-1,1])box(0xdae2e0,.022,d*.677,.709,.882,1.112,.053);
    box(ceramic,0,0,.734,.899,.066,.239);
    for(const side of [-1,1]){
      const u=.985*side,z=.838;
      beam(0xb8443d,[.581,u,z],[.613,u,z],.087,11);
      beam(side<0?0x50828e:0x369282,[.593,u-.19*side,z],[.614,u-.19*side,z],.081,11);
    }
    if(i===0)optics(g);else station(g,i,t);
  }
}
