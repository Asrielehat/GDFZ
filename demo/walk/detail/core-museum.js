import {pi,tau,cos,sin,matt as M} from './core-parts.js';

// References: campus archive gallery, "校史馆", asset 217. Only forms and
// finishes are recreated. No faces, photographic walls or school mascots.
const shell=0xf3efea,warm=0xe8dcc7,dark=0x292529,bronze='metal:#665141';
const bronzeHigh='metal:#927553',gold='metal:#d5a15a',wood='wood:#b15d34';
const black='metal:#423d40',white=0xf4eee1, lamp='light:#fff2d3';

function eagle(f){
  const {box,cyl,beam,oval,quad,tri}=f;
  box(dark,0,0,.099,.411,.278,.204);
  box(bronze,0,-.142,.103,.313,.018,.123);
  for(const z of [.084,.108])box(gold,0,-.156,z,.221,.014,.01);
  // The model is a small cast award, with a bronze rock, two talons, a
  // dark body, layered swept feathers, pale head and hooked gold beak.
  cyl(bronze,0,0,.269,.154,.137,8,.073);
  oval(0x443329,.061,.007,.351,.081,.087,.137,-.469);
  beam(bronze,[-.106,.051,.247],[-.045,.007,.378],.052,6);
  for(const u of [-1,1]){
    beam(gold,[u*.055,-.067,.361],[u*.034,-.047,.459],.015,6);
    for(let j=-1;j<=1;j++)beam(bronzeHigh,[u*.054,-.065,.367],[u*.063+j*.016,-.102,.361],.008,5);
  }
  oval(0x40342c,0,.012,.497,.093,.164,.113,-.11);
  tri(bronzeHigh,[-.061,.079,.551],[.057,.087,.559],[.097,.289,.472]);
  tri(warm,[-.069,.068,.519],[.089,.273,.474],[-.037,.272,.478]);
  for(const s of [-1,1]){
    const root=[.056*s,-.038,.554],shoulder=[s*.271,-.052,.654];
    const back=[s*.065,.128,.514],edge=[s*.334,.129,.632];
    quad(bronze,root,shoulder,edge,back);
    beam(0x3b3630,root,shoulder,.034,7);
    beam(0x584535,back,edge,.031,6);
    for(let i=0;i<11;i++){
      const t=i/10,tip=[s*(.334+.321*t),.189-.162*t,.611+.192*t];
      const r=[(.098+.163*t)*s,.112-.145*t,.535+.128*t];
      const b=[r[0],r[1]+.069,r[2]-.022];
      const end=[tip[0]-.041*s,tip[1]+.031,tip[2]-.022];
      const colour=i>=9?warm:i%2?0x514134:0x382f28;
      quad(colour,r,tip,end,b);
      beam(colour,r,tip,.016,5);
    }
    tri(bronzeHigh,root,edge,shoulder);
  }
  oval(warm,-.035,-.129,.568,.064,.088,.078,-.174);
  for(const s of [-1,1])oval(0x1d2421,-.032+s*.044,-.18,.589,.009,.011,.009);
  cyl(gold,-.053,-.214,.551,.009,.069,7,.036);
  tri(gold,[-.078,-.196,.581],[-.036,-.205,.587],[-.068,-.251,.564]);
}

function scope(f){
  const {beam,cyl}=f;
  const pivot=[0,0,.351];
  for(let j=0;j<3;j++){
    const p=[.238*cos(j*tau/3),.213*sin(j*tau/3),.012];
    beam(black,p,pivot,.014,6);cyl(dark,p[0],p[1],.014,.023,.026,7);
  }
  cyl(black,0,0,.376,.05,.068,9);
  const p=t=>[.398*t,.067*t,.464+.139*t];
  beam(black,p(-.594),p(.611),.054,11);
  beam(0x261f1d,p(.595),p(.707),.064,11);
  beam('window:#66878e',p(.702),p(.714),.052,11);
  beam(bronzeHigh,p(-.414),p(-.367),.063,11);
  beam(dark,p(-.803),p(-.598),.029,8);
}

function platform(f,r,h){
  f.cyl(shell,0,0,h/2,r,h,26);
  f.cyl(black,0,0,h-.077,r+.006,.03,26);
  f.cyl(white,0,0,h-.029,r+.012,.058,26);
  f.cyl(black,0,0,.028,r+.012,.056,26);
  f.hit(0,0,h/2,1.83*r,1.83*r,h);
  return f.child(0,0,h);
}

function exhibits(f){
  const a=platform(f.child(3.054,1.074),.6,1.032);
  eagle(a.child(.057,-.016,0,.259));
  a.hit(.052,0,.407,1.325,.567,.822,.259);
  const b=platform(f.child(2.531,1.925),.381,.804);
  scope(b.child(.011,0,0,.575));
  b.hit(0,0,.277,.59,.468,.598);
  const c=platform(f.child(3.435,1.975),.324,.911);
  c.box(0x6e3f27,0,0,.056,.449,.26,.111);
  c.cyl(gold,0,0,.126,.135,.046,10,.061);
  c.cyl(gold,0,0,.276,.038,.286,9);
  c.cyl(gold,0,0,.497,.071,.181,12,.183);
  c.cyl(bronzeHigh,0,0,.607,.185,.035,12);
  c.hit(0,0,.317,.456,.371,.645);
  // Curved orange bays near the entrance. A shallow arc leaves a clear
  // line from the lift to both ends of the gallery.
  for(const s of [-1,1]){
    for(let j=-1;j<=1;j++){
      const angle=.265*j;
      const g=f.child(7.693+.172*cos(j*1.07),2.304*s+.501*j,0,-pi/2+angle);
      g.solid(wood,0,0,1.534,.532,.285,3.069);
      g.box(0x9c4b2c,0,-.141,1.626,.488,.048,2.553);
      for(const x of [-.251,.251])g.box(wood,x,-.264,1.543,.048,.289,3.052);
      for(const z of [.486,1.086,1.692,2.294,2.892]){
        g.box(0xcf7644,0,-.261,z,.493,.321,.045);
        g.box(lamp,0,-.323,z-.043,.344,.08,.019);
      }
      for(let i=0;i<4;i++){
        const z=[.513,1.111,1.718,2.323][i];
        if((i+j)%2){
          g.box(0x70462c,0,-.269,z+.164,.29,.085,.337);
          g.box(0xd9b278,0,-.316,z+.167,.245,.016,.282);
          for(const h of [.151,.191])g.box(0x915430,0,-.326,z+h,.159,.012,.012);
        }else{
          g.box(dark,0,-.285,z+.028,.234,.145,.057);
          g.cyl(gold,0,-.285,z+.147,.025,.186,8);
          g.cyl(bronzeHigh,0,-.285,z+.267,.043,.158,10,.111);
        }
      }
      g.hit(0,-.198,1.556,.551,.519,3.112);
    }
  }
}

export function museumDetails(f){
  const {box,cyl}=f;
  exhibits(f);
  // Black square coffer grid, inset downlights and a sweeping pale reveal
  // over the centre. Leave the existing spotlight tracks and inner rings.
  box(0x302a2c,0,.101,3.333,16.461,9.261,.066);
  for(let j=-37;j<=37;j++)box(0x534446,j*.219,.101,3.279,.021,9.258,.072);
  for(let i=-20;i<=20;i++)box(0x635353,0,.105+i*.224,3.271,16.463,.019,.068);
  for(const s of [-1,1]){
    for(const j of [-3,-2,-1,0,1,2,3]){
      const x=j*2.19+.109;
      cyl(black,x,s*2.24+.22,3.222,.102,.042,10);
      cyl(lamp,x,s*2.24+.22,3.196,.067,.02,10);
    }
    box(0x8e3333,s*6.469,-.221,3.166,1.596,5.161,.112);
    for(const h of [-2,-1,0,1,2])cyl(lamp,s*6.469,h*.989,3.104,.083,.017,9);
  }
  const spot=(i,r,h)=>[-.657+r*cos(i),-.159+.713*r*sin(i),h];
  for(let i=0;i<48;i++){
    const a=i*tau/48,b=(i+1)*tau/48;
    const p=spot(a,2.682,3.188),q=spot(b,2.682,3.188);
    const x=spot(a,2.682,3.267),y=spot(b,2.682,3.267);
    f.tri(shell,[-.657,-.159,3.188],p,q);
    f.quad(warm,p,q,y,x);
    f.beam(lamp,p,q,.012,6);
  }
}
