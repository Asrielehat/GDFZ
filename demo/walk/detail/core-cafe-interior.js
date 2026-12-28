import {matt as M,pi,tau,sin,cos} from './core-parts.js';
const white=0xf5eddc,cream=0xeae2c6,amber=0xca8e34,linen=0xeee8d6;
const teak='wood:#bf874b',fringe='wood:#9c6638',iron='metal:#6d675d',light='light:#fff4d6';

// The school gallery shows a circular silver entry trim, black-framed
// glazing, timber slats, a row of glazed cases and acoustic ceiling discs.
function entryRing(f){
  const frame='metal:#c7ccca';
  const point=(a,r,t)=>[r*cos(a),.176+t,1.052+r*sin(a)];
  for(let i=0;i<37;i++){
    const step=(pi+1.331)/37;
    const a=-.666+i*step,b=a+step;
    for(const v of [-.068,.068]){
      f.quad(frame,point(a,1.573,v),point(a,1.725,v),point(b,1.725,v),point(b,1.573,v));
    }
    for(const r of [1.573,1.725]){
      f.quad(0x919f9e,point(a,r,-.068),point(a,r,.068),point(b,r,.068),point(b,r,-.068));
    }
  }
  for(const s of [-1,1]){
    f.hit(s*1.53,.181,1.089,.316,.16,2.172);
    f.hit(s*1.169,.181,2.234,.347,.187,.292);
    for(let n=0;n<4;n++){
      f.box(fringe,s*3.387,.144,2.47+n*.144,3.852,.061,.031);
    }
  }
  f.hit(0,.181,2.62,2.314,.167,.312);
  // Projecting circular shop marker, seen from both ends of the deck.
  f.box(iron,4.568,.498,2.768,.034,.849,.031);
  f.box(iron,4.566,.817,2.582,.029,.025,.369);
  f.beam(fringe,[4.513,.817,2.249],[4.608,.817,2.249],.324,22);
  f.beam(cream,[4.501,.817,2.249],[4.62,.817,2.249],.281,22);
  for(const s of [-1,1])f.sign('附',4.564+s*.076,.817,2.247,.337,.348,s*pi/2,'#583b2a');
}

function sofa(f,tone){
  const {box,beam,hit,oval}=f;
  box(teak,0,0,.324,.692,.651,.131);
  box(tone,0,-.031,.474,.767,.708,.211);
  box(tone,0,.287,.689,.746,.196,.471);
  for(const u of [-1,1]){
    for(const v of [-1,1])beam(teak,[.338*u,.303*v,0],[u*.281,v*.238,.368],.033,7);
    beam(teak,[.376*u,-.298,.079],[.376*u,-.205,.598],.027,6);
    beam(teak,[.376*u,-.205,.598],[.376*u,.249,.648],.031,7);
    oval(tone,.315*u,.298,.839,.074,.103,.108);
  }
  hit(0,0,.465,.796,.741,.941,0,2);
}
function coffeeTable(f,n){
  const {cyl,hit,oval,beam}=f;
  cyl(white,0,0,.63,.381,.065,16);
  cyl(teak,0,0,.318,.059,.597,8);
  cyl(iron,0,0,.036,.246,.056,12);
  hit(0,0,.336,.688,.684,.672,0,2);
  cyl(linen,0,0,.743,.084,.16,10,.112);
  cyl(0x554435,0,0,.825,.096,.021,10);
  for(let i=0;i<6;i++){
    const a=i*tau/6+n,u=.127*sin(a),v=.136*cos(a),z=.942+.072*(i%2);
    beam(0x427153,[0,0,.817],[u,v,z],.009,4);
    oval(i%2?0x507644:0x789d52,u,v,z,.054,.091,.057,-a);
  }
}
function coffeeBar(f){
  const {box,solid,cyl,sign,beam}=f;
  solid('wood:#a77145',0,0,.501,5.774,1.084,1.014);
  box(M.dark,0,-.667,.103,5.745,.079,.145);
  for(let i=0;i<8;i++)box(teak,0,-.602,.234+i*.101,5.777,.117,.094);
  box(0x67442e,0,0,1.043,5.865,1.284,.109);
  box(0x42332a,.327,-.291,1.281,4.051,.377,.401);
  for(const u of [-1.386,.342,1.641]){
    box(0xe0d8b4,u,-.493,1.269,.186,.035,.13);
    cyl(M.ink,u,-.16,1.563,.128,.207,10);
  }
  box(M.rail,-2.269,.038,1.417,.784,.821,.688);
  box(M.dark,-2.269,-.273,1.505,.651,.241,.341);
  box(0x594235,-2.269,-.419,1.481,.497,.108,.091);
  for(let j=0;j<7;j++)cyl(M.white,-1.171+j*.207,-.249,1.551,.056,.146,10,.081);
  const wall=f.child(0,1.638);
  wall.solid(fringe,0,0,1.543,5.797,.343,3.083);
  for(let j=0;j<5;j++){
    const x=(j-2)*1.062;
    wall.box(0x80502e,x,-.221,1.894,1.039,.111,2.294);
    for(const h of [1.093,1.713,2.327,2.961]){
      wall.box(teak,x,-.352,h,1.164,.371,.054);
      wall.box(light,x,-.499,h-.041,1.021,.047,.017);
    }
    wall.box(fringe,x-.541,-.321,1.983,.065,.351,2.008);
    if(j===2){
      wall.box(0x453d38,x,-.439,2.245,1.018,.067,1.486);
      wall.sign('附 · 时光',x,-.482,2.634,.799,.199);
      for(let n=0;n<4;n++)wall.box(0xb0aa93,x,-.481,1.843+n*.122,.798-(n%3)*.048,.013,.022);
    }else for(let i=0;i<3;i++){
      const z=[1.117,1.745,2.354][i];
      for(let k=0;k<3;k++){
        const u=x+(k-1)*.309;
        if((i+j+k)%3){
          wall.cyl((k+i)%2?0xe3dac1:0x504238,u,-.391,z+.141,.093,.282,10);
          wall.cyl(0x9d7449,u,-.391,z+.295,.096,.029,10);
        }else{
          wall.box(0xb29563,u,-.383,z+.159,.218,.167,.313);
          wall.box(cream,u,-.478,z+.171,.131,.037,.091);
        }
      }
    }
  }
  wall.solid(white,2.457,-.443,.44,.578,.478,.879);
  // A display refrigerator, with a translucent door, lit shelves and jars.
  const R=f.child(-3.463,1.213);
  R.solid(0xe3e0cd,0,0,1.098,.874,.356,2.192);
  R.box(0x445960,0,-.188,1.076,.729,.068,1.793);
  R.box(light,0,-.196,2.012,.707,.091,.129);
  for(let j=0;j<4;j++){
    const z=.281+j*.44;
    R.box(white,0,-.339,z,.721,.309,.039);
    for(const u of [-.223,0,.223]){
      R.cyl(j%2?amber:0xca7444,u,-.337,z+.134,.071,.233,8);
      R.cyl(M.white,u,-.337,z+.256,.064,.026,8);
    }
  }
  R.glass(0,-.514,1.063,.717,.035,1.669);
  R.hit(0,-.332,.998,.786,.394,1.981);
  // A service menu with two legs stands beside the counter.
  const A=f.child(2.347,-.961);
  A.solid(fringe,0,0,.476,.701,.124,.773);
  for(const s of [-1,1])A.beam(teak,[s*.311,0,.855],[s*.304,.237,.016],.033,6);
  A.box(0x3b493c,0,-.077,.503,.598,.034,.582);
  A.sign('今日特饮',0,-.101,.636,.529,.113);
  for(let i=0;i<3;i++)A.box(0xe1dac3,0,-.099,.343+i*.082,.469,.01,.013);
}

export function cafeInterior(f){
  const {cyl,box}=f;
  entryRing(f);
  f.slab('tile:#ead5ad',0,-3.936,.014,9.623,7.835,.025);
  for(const [i,local] of [[-.014,-1.273],[.254,-3.097],[-.017,-4.943],[.074,-6.819]]){
    for(const j of [-1,0,1]){
      const x=i+j*2.984,y=local+(j!==0?.116:0),r=j===0?.925:.741;
      cyl(iron,x,y,3.423,.026,.352,7);
      cyl(0x615958,x,y,3.264,r,.127,22);
      for(const d of [-.382,.382])cyl(light,x+d,y,3.193,.071,.023,8);
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<2;i++){
      const y=-1.069-1.752*i;
      sofa(f.child(s*4.128,y,0,-s*pi/2),i===0?linen:amber);
      sofa(f.child(s*2.364,y,0,s*pi/2),i===0?amber:linen);
      coffeeTable(f.child(s*3.243,y),s*i);
    }
  }
  coffeeBar(f.child(.204,-5.891,0,pi));
}
