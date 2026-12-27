import {pi,tau,sin,cos,matt as M} from './core-parts.js';

const ceramic=0xe9e8de,steel='metal:#acb1b7',graphite=0x363c42,onyx=0x20232b;
const lime=0x9bca48,orange=0xf07936;

// Photographs of the EV display in 2024 and 2025 show a white front fascia,
// lime bonnet border, open equipment bay and a pierced bonnet. This mesh is
// a cutaway for a school exhibit. Its internals are visual approximations.
function bonnet(car){
  const {beam,quad}=car;
  // A tapered, slightly crowned skin. Each cell covers its entire patch
  // except for the actual aperture. No opaque decal is used for a hole.
  const panel=(u,v)=>[u*(.786-.083*v-.035*v**5),-1.135-.612*v+.025*u*u,
    .967+.876*v-.039*u*u-.058*v**6];
  for(let j=0;j<3;j++){
    for(let i=0;i<6;i++){
      const u=(i-2.5)/3,v=(j+.5)/3;
      const ring=n=>{
        const t=(n+.5)*tau/12,a=cos(t),b=sin(t),step=1/(6*Math.max(Math.abs(a),Math.abs(b)));
        const rx=(j===1?.116:.087)*(i%2?.983:1);
        const ry=(i===1||i===4)&&j===2?.11:j===1?.091:.072;
        return [panel(u+a*step,v+b*step),panel(u+a*rx,v+b*ry)];
      };
      for(let n=0;n<12;n++){
        const [a,b]=ring(n),[c,d]=ring(n+1);
        quad(ceramic,a,c,d,b);
      }
    }
  }
  for(const s of [-1,1]){
    for(let j=0;j<8;j++){
      const a=j/8,b=(j+1)/8;
      quad(lime,panel(s,a),panel(s*1.084,a),panel(s*1.084,b),panel(s,b));
      beam(steel,panel(s,a),panel(s,b),.016,6);
    }
    const [x,y,z]=panel(s*.948,.324);
    beam(graphite,[s*.702,-1.218,.794],[x,y,z],.024,7);
    beam(onyx,[s*.73,-1.715,.862],panel(.984*s,.739),.012,6);
    car.box(0x303840,s*.654,-1.14,.942,.107,.086,.098);
  }
  for(let i=0;i<10;i++){
    const a=-1+.2*i,b=a+.2;
    quad(lime,panel(a,1),panel(a,1.061),panel(b,1.061),panel(b,1));
    beam(steel,panel(a,0),panel(b,0),.022,6);
    beam(0x737f83,panel(a,.328),panel(b,.328),.011,5);
  }
}

function equipment(car){
  const {box,cyl,beam}=car;
  box(0x343b3e,0,-1.575,.621,1.537,.911,.224);
  box(onyx,0,-1.193,.784,1.457,.141,.259);
  box(0x242b30,0,-2.032,.714,1.303,.221,.091);
  for(const s of [-1,1]){
    const x=s*.578;
    box(0xa33e4b,x,-1.517,.808,.137,.162,.148);
    box(0xe98893,x,-1.517,.867,.139,.163,.095);
    box(0xd5dbd5,x,-1.517,.944,.153,.163,.063);
    cyl(0x4d9bc4,x,-1.525,.988,.047,.044,8);
    beam(onyx,[x,-1.622,.807],[s*.43,-1.87,.783],.022,6);
    beam(onyx,[s*.43,-1.87,.783],[s*.314,-1.733,.688],.019,6);
    box(onyx,s*.68,-1.708,.766,.141,.282,.157);
  }
  box(steel,-.213,-1.551,.821,.367,.366,.191);
  box(0x73797d,-.212,-1.552,.942,.386,.357,.064);
  for(let j=0;j<7;j++)box(steel,-.354+j*.049,-1.552,.982,.027,.264,.022);
  box(0xf5dc70,-.154,-1.683,1.001,.068,.051,.01);
  box(0x465159,.143,-1.558,.865,.181,.454,.259);
  box(steel,.143,-1.721,.995,.104,.084,.015);
  box(onyx,.369,-1.57,.845,.196,.345,.252);
  box(0x6d7578,.372,-1.62,.973,.107,.112,.01);
  for(let j=0;j<3;j++){
    const y=-1.389-j*.117;
    beam(orange,[-.073,y,.872],[.024,y-.023,.915],.019,6);
    beam(orange,[.024,y-.023,.915],[.086,y-.012,.883],.021,6);
  }
  for(const x of [.091,.168]){
    beam(orange,[x,-1.79,.83],[x,-1.901,.772],.026,6);
    beam(graphite,[x,-1.889,.781],[x-.112,-1.89,.708],.028,6);
  }
  for(const x of [-.474,-.275,.331])box(0xd0d2cc,x,-2.013,.763,.124,.059,.009);
  box(0x151a21,0,-2.127,.746,.153,.061,.052);
}

export function evDisplay(car){
  bonnet(car);
  equipment(car);
  const {box,beam}=car;
  box(onyx,0,-2.242,.281,1.303,.049,.174);
  box(0x282c30,0,-2.243,.668,1.57,.042,.061);
  for(const s of [-1,1]){
    box(graphite,.606*s,-2.253,.478,.285,.045,.164);
    box(0x898f92,.608*s,-2.278,.485,.21,.025,.108);
    for(let i=0;i<3;i++)box(onyx,(.534+.074*i)*s,-2.296,.485,.027,.012,.119);
    box(0x152632,.656*s,-2.266,.607,.283,.028,.084);
    box(M.lamp,.659*s,-2.29,.633,.242,.022,.028);
    box(onyx,.78*s,-2.229,.466,.047,.088,.286);
    box(0xa43e34,.645*s,2.212,.721,.47,.039,.126);
    box(0xb9463b,.646*s,2.235,.737,.397,.011,.051);
    for(const y of [-.357,.714]){
      box(0xbabdb5,.963*s,y,.683,.034,.167,.027);
      beam(0x475761,[.966*s,y-.234,.344],[.971*s,y-.234,.754],.009,5);
    }
    for(const y of [-1.438,1.469])beam(steel,[1.023*s,y,.404],[1.038*s,y,.404],.066,8);
    beam(steel,[.934*s,-.38,.924],[1.038*s,-.509,1.027],.03,7);
  }
  for(let j=0;j<5;j++)box(0x3c4144,0,-2.269,.215+j*.033,1.222,.012,.013);
  box(0x305360,0,-2.268,.472,.468,.035,.143);
  box(0xcdd7d4,0,-2.287,.472,.45,.011,.121);
  car.sign('新 能 源',0,-2.298,.471,.397,.095,0,'#316270');
  box(0x343e43,0,2.231,.521,.561,.021,.19);
  box(0xbed1cf,0,2.255,.521,.447,.033,.136);
  car.hit(0,-1.45,1.284,1.672,.726,1.046);
}

// The May 2025 school exhibition shows lines of stationary white
// educational robots with black joints against a yellow display wall.
// These are small unpowered models on a common plinth, never actors.
function robot(f,row,index){
  const {box,oval,beam,cyl}=f;
  const blue=0x285b89,joint=0x34414c;
  const angles=[.52,.05,.21,1.11];
  for(const s of [-1,1]){
    const x=s*.065;
    box(ceramic,x,-.02,.036,.103,.139,.059);
    box(joint,x,-.025,.009,.103,.144,.016);
    beam(ceramic,[x,0,.049],[x,-.017,.158],.042,8);
    beam(ceramic,[x,-.011,.155],[s*.049,0,.236],.045,8);
    for(const [y,z] of [[-.012,.153],[0,.238]]){
      beam(joint,[x-.038,y,z],[x+.038,y,z],.036,8);
      beam(blue,[x+.039*s,y,z],[x+.046*s,y,z],.014,7);
    }
    const angle=angles[index]+row*.188;
    const elbow=[s*(.131+.112*cos(angle)),-.013+.01*row,.39+.112*sin(angle)];
    const hand=[elbow[0]+s*.107*cos(angle+.273*s),elbow[1]-.057,elbow[2]+.107*sin(angle+.273*s)];
    beam(joint,[s*.08,0,.39],[s*.147,0,.39],.048,9);
    beam(ceramic,[s*.108,0,.39],elbow,.041,8);
    oval(joint,...elbow,.043,.037,.036);
    beam(ceramic,elbow,hand,.035,8);
    oval(ceramic,...hand,.036,.043,.043);
  }
  box(joint,0,0,.247,.149,.104,.084);
  oval(ceramic,0,-.011,.343,.105,.078,.124);
  box(blue,0,-.088,.365,.068,.012,.036);
  cyl(onyx,0,0,.458,.048,.082,9);
  oval(ceramic,0,0,.525,.098,.087,.097);
  oval(0x2b3f50,0,-.058,.536,.087,.042,.052);
  box(0x83ced2,0,-.099,.535,.086,.006,.014);
}

// The bench hardware is visual only. The black articulated hose, white
// console, teal mat and stools follow the observed colour blocks.
function workstation(f){
  const {solid,box,cyl,oval,beam}=f;
  solid(0x947051,0,0,.745,3.081,1.462,.093);
  box(0xe5d7b8,0,0,.802,3.172,1.478,.052);
  for(const x of [-1.357,1.357]){
    box(ceramic,x,0,.37,.244,1.172,.739);
    box(0x859097,x,0,.036,.288,1.192,.063);
    box(0xa8afaf,x,-.599,.444,.149,.051,.041);
    for(const z of [.202,.496])box(0x94a7a5,x,-.591,z,.221,.026,.012);
  }
  // Keep the long under-table rail and the tucked-in round seats inside
  // the same footprint so the display can be approached from both ends.
  box(0xaca799,0,.213,.598,2.91,.094,.199);
  f.hit(0,0,.375,3.069,1.441,.75);
  for(const s of [-1,1]){
    const x=.698*s;
    cyl(0xb49267,x,-.866,.455,.194,.064,12);
    cyl(steel,x,-.866,.221,.046,.412,8);
    cyl(0x50606a,x,-.866,.043,.152,.067,10);
    f.hit(x,-.866,.244,.391,.388,.488,0,2);
    box(0x147575,x,-.311,.838,.883,.673,.016);
    box(onyx,x,-.334,.853,.267,.157,.022);
    box(0xa2baab,x-.02,-.332,.871,.123,.092,.016);
    box(ceramic,x,.318,1.011,.537,.452,.366);
    box(0x60676b,x,.088,1.076,.375,.042,.105);
    for(let j=0;j<5;j++)box(0x808383,x,.551,.937+j*.036,.363,.015,.011);
    box(0xb59749,x,.552,1.145,.147,.011,.051);
    for(const dx of [-.133,0,.133])box(dx===0?0x7aafbc:0xc38844,x+dx,.063,1.081,.062,.016,.051);
    f.hit(x,.288,1.009,.576,.546,.405);
    // A segmented curved forearm over each item on display.
    const path=t=>[x+.271*t*s,.286-t*.736,1.143+.477*sin(pi*t)+.013*t];
    for(let j=0;j<11;j++){
      const a=path(j/11),b=path((j+1)/11);
      beam(j%2?0x2f393c:onyx,a,b,.054,8);
      oval(graphite,...a,.053,.053,.06);
    }
    const p=path(1);
    cyl(graphite,p[0],p[1],p[2]-.047,.106,.122,9,.067);
    box(0xc0c4b7,x-.294,-.233,.861,.096,.157,.033);
    for(const dx of [-.239,0,.239])beam(0x293e4c,[x+dx,.146,.851],[x+dx+.046,-.161,.866],.013,6);
  }
}

export function technologyLab(f){
  const left=f.child(-5.451,0,0,pi/2);
  left.box(0xf1ece2,0,-.07,1.814,9.379,.099,3.301);
  left.box(0x2e606f,0,-.153,2.451,7.643,.099,.899);
  left.sign('少年科学院    ·    机器人展示',0,-.214,2.559,6.53,.411);
  left.sign('电 子 实 践      /      机 器 人      /      工 程 设 计',0,-.214,2.183,5.791,.172,0,'#b2e8e7');
  // The last cabinet stops short of the open door on the gallery side.
  left.solid(0xbb8234,-.544,-.312,.728,7.728,.626,1.456);
  left.box(0xd9c7a4,-.544,-.302,1.459,7.761,.713,.049);
  left.box(M.lamp,-.544,-.618,1.398,7.688,.036,.045);
  for(let j=-5;j<=3;j++){
    const x=.843*(j+1)-.544;
    left.box(0xe2ac42,x,-.631,.729,.77,.044,1.324);
    left.box(0x967134,x+.264,-.657,.818,.026,.029,.192);
    if(j%2===0){
      left.box(ceramic,x,-.287,1.533,.383,.316,.076);
      left.oval(j%3?0x4587a1:0xbf7445,x,-.287,1.688,.167,.144,.149);
    }
  }
  const stand=f.child(-2.211,0,0,pi/2);
  stand.solid(0x6b747a,0,0,.064,5.143,2.749,.128);
  stand.box(M.lamp,0,0,.137,5.121,2.732,.041);
  stand.box(0xbfc8be,0,0,.169,5.05,2.619,.039);
  stand.hit(0,0,.511,5.073,2.65,1.021);
  for(let row=0;row<2;row++)for(let i=0;i<4;i++){
    robot(stand.child((i-1.5)*1.115,(row-.5)*1.193,.189),row,i);
  }
  for(const s of [-1,1])workstation(f.child(2.506,2.323*s,0,-pi/2));
  const right=f.child(5.466,0,0,-pi/2);
  right.hit(0,-.105,1.944,8.108,.261,1.149);
  right.box(0x2c636d,0,-.049,1.961,4.545,.118,.879);
  right.sign('芯 片 技 术 实 践',0,-.119,1.974,3.738,.442);
  for(const s of [-1,1]){
    const p=right.child(s*3.26,-.117,0);
    p.box(0x748888,0,0,1.943,1.547,.057,1.135);
    p.box(0xcee0d9,0,-.043,1.944,1.416,.056,1.057);
    p.box(0x335467,0,-.093,1.944,.443,.038,.433);
    for(let n=-2;n<=2;n++)for(const j of [-1,1]){
      p.box(0x54847a,.438*j,-.083,1.946+n*.093,.448,.012,.017);
      p.box(0x54847a,n*.09,-.083,1.946+.334*j,.023,.012,.228);
    }
  }
}
