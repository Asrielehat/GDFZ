import {pi,tau,sin,cos,matt as M,noise} from './core-parts.js';
import {evDisplay,technologyLab} from './core-experiments.js';
import {labEquipment} from './core-lab-fixtures.js';
import {smartLesson} from './core-smart.js';

const wood='wood:#dca679',stool='wood:#bc7950',oak='wood:#a56745';
const pipe='metal:#858e92',steel='metal:#b4bdbf',white='tile:#f0eee5';
const tiles='tile:#c1c2ba',ink=0x33495b;
const w=11.425,d=9.852,C=w/2,Y=d/2,h=3.74;
const book=[0x568488,0x385f7d,0xc75542,0xd1a144,0xceb189,0x738295,0x668e72];
const hues=[0x9fbcb3,0xa5babb,0xc5af97,0xb1bdc5,0x94a7bc];

function lights(f,variant){
  const {box,cyl}=f;
  for(const x of [-3.644,-1.326,1.31,3.646])for(const y of [-2.477,0,2.477]){
    box(0xd5d8d4,x,y,3.363,.287,1.368,.099);
    box(M.lamp,x,y,3.305,.224,1.277,.025);
    for(const v of [-.414,.414])box(pipe,x,y+v,3.431,.029,.03,.143);
  }
  for(const x of [-2.392,2.363])for(const y of [-1.427,1.427]){
    cyl(pipe,x,y,3.179,.031,.653,7);
    cyl(0xe8e9e2,x,y,2.968,.13,.139,10);
    for(let t=0;t<3;t++){
      const a=t*tau/3+.774*variant+noise(x+y);
      box(0xe0e6e7,x+.367*cos(a),y+.367*sin(a),2.968,.639,.144,.037,a);
    }
  }
}
function enclosure(f,title,variant,showcase,customLights){
  const {solid,box,slab,glass,hit,sign}=f;
  slab(showcase?'tile:#a0a5ab':tiles,0,0,0,w,d,.212);
  solid(0xe6e2d6,0,0,3.557,w-.138,d-.138,.146);
  for(const s of [-1,1]){
    solid(0xefe9de,s*(C-.057),0,h*.5,.114,d,h);
    box(hues[variant],s*(C-.147),0,.439,.138,d,.877);
    box(M.base,s*(C-.218),0,.062,.072,d,.124);
    box(0xb7a288,s*(C-.183),0,.88,.087,d,.055);
  }
  // Sills are low enough for the seated eye line. Glass and aluminium
  // are separate surfaces; the view into the real courtyard remains open.
  solid(white,0,-Y+.071,.429,w,.184,.858);
  solid('wall:#ab583f',0,-Y+.021,3.318,w,.373,.616);
  box(white,0,-Y-.221,3.582,w,.731,.213);
  for(const x of [-5.487,0,5.487])solid(white,x,-Y+.073,1.934,.43,.512,2.222);
  glass(0,-Y+.074,1.941,w-.306,.055,2.197);
  hit(0,-Y+.073,1.927,w-.183,.083,2.154);
  box(steel,0,-Y+.075,2.539,w,.152,.086);
  box(0xd3d0c5,0,-Y+.024,.868,w,.643,.116);
  for(let j=-5;j<=5;j++)box(pipe,j*.938,-Y+.077,1.965,.079,.137,2.231);
  f.beam(pipe,[-C+.12,-Y+.36,3.191],[C-.12,-Y+.36,3.191],.032,7);
  for(const a of [-4.884,-.318,.317,4.884]){
    for(let j=0;j<5;j++){
      const x=a+(j-2)*.139;
      box(j%2?0x819fa3:0x6b8991,x,-Y+.37+j%2*.071,1.812,.145,.124,2.677);
    }
    box(0xd4c498,a,-Y+.472,1.397,.724,.132,.087);
  }
  // Twin open entrances, glazed corridor windows and overhead name plates.
  for(const s of [-1,1]){
    solid(white,s*5.299,Y,.5*h,.827,.214,h);
    solid(white,s*3.206,Y,1.897,.286,.24,3.75);
    const u=s*4.105;
    for(const q of [-1,1])box(oak,u+q*.767,Y,1.248,.098,.304,2.496);
    box(oak,u,Y,2.538,1.63,.309,.156);
    glass(u,Y,2.882,1.484,.077,.56);
    box(0x40686c,u,Y+.098,2.918,1.49,.103,.412);
    sign(title,u,Y+.173,2.923,1.409,.238,pi);
    // Folded door leaves stand against the inner corner, away from traffic.
    const x=s*4.939;
    solid(stool,x,Y-.813,1.217,.082,1.398,2.437);
    box('window:#5e7984',x,Y-1.158,1.824,.122,.467,.729);
    box(pipe,x,Y-1.369,1.029,.17,.174,.058);
  }
  solid(white,0,Y,3.414,w,.194,.591);
  solid(white,0,Y,.596,6.29,.218,1.191);
  box(hues[variant],0,Y-.145,.452,6.282,.099,.905);
  box(0x9fa99f,0,Y+.008,1.193,6.383,.415,.103);
  glass(0,Y,2.167,6.261,.063,1.91);
  hit(0,Y,2.167,6.261,.154,1.91);
  for(const z of [1.266,2.518,3.067])box(steel,0,Y,z,6.316,.127,.087);
  for(let j=-3;j<=3;j++)box(pipe,j*.963,Y,2.168,.064,.121,1.912);
  box(0xf0ede6,0,Y+.167,.689,2.652,.127,.773);
  box(0xab4130,0,Y+.246,.931,2.549,.058,.189);
  sign('学习园地',0,Y+.289,.926,1.842,.164,pi);
  for(let j=0;j<3;j++){
    const x=(j-1)*.736;
    box(0xe2dfd2,x,Y+.247,.571,.639,.04,.399);
    for(let a=0;a<4;a++)box(0x919992,x,Y+.274,.466+a*.069,.496,.028,.013);
  }
  if(!showcase&&!customLights)lights(f,variant);
}

function classroomBoard(f,variant){
  const g=f.child(-C+.12,0,0,pi/2),{box,sign,beam}=g;
  // Keep the follow camera clear of both the board and the chalk tray.
  g.hit(0,-.245,1.829,7.977,.538,1.989);
  box(0xb5ac97,0,-.071,1.82,7.948,.21,1.964);
  box(0x344e45,0,-.209,1.822,7.781,.131,1.808);
  for(const z of [.93,2.722])box(steel,0,-.299,z,7.863,.089,.047);
  for(const x of [-3.872,-1.521,1.521,3.872])box(steel,x,-.303,1.827,.076,.085,1.831);
  box(M.base,0,-.361,.921,7.977,.273,.093);
  box(0xf3f0e7,.81,-.401,.988,.145,.028,.026);
  box(0xb1966d,-.132,-.407,1.021,.227,.116,.102);
  const lessons=[
    ['实验观察','光的传播','入射角与反射角相等'],
    ['几何与测量','相似三角形','对应边的比相等'],
    ['物理课堂','匀变速直线运动','v = v₀ + at'],
    ['函数与图像','二次函数','y = ax² + bx + c'],
    ['信息技术','计算机图形学','坐标与变换']
  ][variant];
  sign(lessons[0],-2.744,-.29,2.354,1.676,.198,0,'#e9ecc6');
  sign(lessons[1],-.046,-.29,2.339,2.725,.251,0,'#f4f0d2');
  sign(lessons[2],-.058,-.29,1.766,2.696,.235,0,'#d8ebdf');
  for(let i=0;i<3;i++)box(0xb1c8ae,-2.72+.076*i,-.296,1.42+i*.249,1.731-.122*i,.029,.018);
  const chalk=(a,b,color=0xf2f5e2)=>beam(color,[a[0],-.309,a[1]],[b[0],-.309,b[1]],.015,6);
  chalk([1.942,1.247],[3.571,1.247]);
  chalk([1.996,1.153],[1.996,2.411]);
  if(variant===0){
    chalk([1.969,2.144],[2.716,1.436],0xffd686);
    chalk([2.716,1.436],[3.481,2.144],0xffd686);
    chalk([1.973,1.436],[3.521,1.436]);
    chalk([2.716,1.436],[2.716,2.356],0xb3d7d5);
  }else if(variant===1||variant===2){
    chalk([1.996,1.247],[3.42,2.308],0xf2d499);
    chalk([3.42,1.247],[3.42,2.308],0xf2d499);
    chalk([2.34,1.247],[3.419,2.051]);
  }else{
    for(let i=0;i<14;i++){
      const y=q=>[2.113+q*.097,1.352+.0195*(q-7)**2];
      chalk(y(i),y(i+1),0xf2d499);
    }
  }
  sign('做 最 好 的 自 己',0,-.075,3.151,5.149,.386,0,'#9f362c');
  const podium=g.child(0,-1.388);
  podium.solid(0xcba57c,0,0,.113,6.511,1.812,.227,0,1);
  podium.solid(stool,0,.266,.76,1.468,.747,1.041);
  podium.box(wood,0,.263,1.296,1.62,.881,.117);
  podium.box(M.white,.328,.074,1.369,.411,.288,.039);
  podium.box(M.ink,-.249,.192,1.409,.473,.267,.063);
  podium.box(M.rail,-.249,.374,1.523,.467,.058,.29);
  podium.box(0x5c7886,-.249,.34,1.524,.42,.028,.237);
  // Clock and wall speaker.
  g.beam(0x364449,[4.629,-.087,2.783],[4.629,-.168,2.783],.29,18);
  g.beam(0xf3f0dc,[4.629,-.169,2.783],[4.629,-.188,2.783],.257,18);
  box(0x313936,4.627,-.204,2.852,.025,.026,.161);
  box(0x313936,4.552,-.204,2.78,.169,.026,.025);
  box(0x424447,-4.583,-.221,2.796,.428,.32,.718);
  for(let j=0;j<5;j++)box(0x7e8585,-4.583,-.381,2.609+j*.079,.311,.024,.026);
}

function lockers(f){
  const {box,sign,hit}=f.child(C-.115,0,0,-pi/2);
  box(0x95a8a4,0,-.346,.664,6.504,.697,1.329);
  hit(0,-.346,.664,6.549,.713,1.342);
  for(let j=0;j<12;j++){
    const u=(j-5.5)*.534;
    for(let i=0;i<2;i++){
      const z=.384+i*.62;
      box(0xd5ded8,u,-.719,z,.505,.075,.588);
      box(0x617f83,u-.153,-.761,z,.042,.034,.11);
      box(M.rail,u,-.76,z+.205,.267,.031,.027);
    }
  }
  box(stool,0,-.293,2.288,7.157,.18,1.611);
  box(0x446f68,0,-.407,2.287,6.946,.081,1.492);
  // The locker below is too low to stop a raised follow camera. Account
  // for the projecting bulletin board, papers and trim at lens height.
  hit(0,-.309,2.255,7.168,.494,1.71);
  sign('读 书   ·   思 考   ·   求 真',0,-.484,2.728,4.566,.293,0,'#f7eed4');
  for(let j=-4;j<=4;j++){
    const x=j*.751;
    box(j%2?0xe8dfcd:0xb1ced5,x,-.483,2.074,.51,.039,.672);
    for(const t of [0,1,2])box(0x758386,x,-.509,1.96+t*.097,.311,.02,.019);
  }
}

function studentDesk(f,x,y,seed){
  const {box,hit}=f;
  box(wood,x,y,.764,.538,.813,.062);
  box(0xa0aba9,x,y,.611,.431,.734,.053);
  for(const s of [-1,1]){
    const v=y+.322*s;
    box(pipe,x,v,.379,.063,.047,.749);
    box(pipe,x,v,.057,.479,.046,.054);
    box(pipe,x+.48,v-.112*s,.243,.051,.044,.47);
  }
  box(stool,x+.486,y,.461,.43,.447,.062);
  box(pipe,x+.678,y,.602,.051,.415,.299);
  box(wood,x+.682,y,.789,.065,.468,.192);
  // One footprint per paired seat and desk, leaving the two side aisles
  // and the middle aisle at least an adult shoulder width clear.
  hit(x+.214,y,.427,.989,.791,.856,0,2);
  if(noise(seed)<.44){
    box(book[seed%book.length],x-.041,y-.134,.826,.267,.201,.058,.13);
    box(0xf5ead4,x-.03,y-.115,.853,.236,.189,.028,.177);
    if(seed%3===0)box(0x7f939e,x+.114,y+.129,.821,.158,.06,.032);
  }
}

function classroom(f,variant){
  classroomBoard(f,variant);lockers(f);
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const x=-2.407+i*1.069,v=(j<3?j-2:j-3)*1.205+(j<3?-.964:.964);
    studentDesk(f,x,v,variant*113+7*i+j);
  }
}

function smartClass(f,variant){
  classroomBoard(f,variant);smartLesson(f);
}

// Two kinds of experimental stations, with a standing instructor station.
function physicsLab(f){
  labEquipment(f);
}

function computing(f){
  classroomBoard(f,4);
  for(let i=0;i<4;i++)for(const t of [-1,1]){
    // Match the student access aisle on both sides of every workstation.
    const v=t*2.349;
    const row=f.child(-2.552+i*1.758,v),{box,hit}=row;
    box('wood:#d2b388',0,0,.768,.843,3.014,.075);
    hit(0,0,.708,.868,3.017,1.416);
    for(const y of [-1.429,0,1.429])box(0xa2b0b0,0,y,.368,.776,.077,.737);
    for(const y of [-1.006,0,1.006]){
      box(M.ink,-.221,y,.927,.147,.215,.248);
      box(M.dark,-.239,y,1.193,.105,.697,.444);
      box((i+t)%2?0x28475b:0x3d748a,-.181,y,1.193,.034,.634,.388);
      box(0x356377,-.157,y+.189,1.194,.014,.131,.344);
      for(let u=0;u<5;u++)box(u%2?0xda9c62:0xaad2c4,-.152,y-.043,1.078+.053*u,.01,.219+.075*sin(y+u),.014);
      box(0x3f464f,.208,y,.826,.177,.461,.038);
      box(0x444a4c,.252,y+.326,.821,.107,.068,.037);
      box(0x7e91a3,.692,y,.446,.455,.458,.081);
      box(M.dark,.921,y,.741,.091,.433,.529);
      box(M.dark,.693,y,.207,.18,.167,.409);
      box(M.rail,.693,y,.06,.461,.438,.089);
      hit(.702,y,.491,.512,.485,.981,0,2);
    }
  }
  lockers(f);
}

// Educational cutaway based on the university-town open-day photographs.
// The vehicle, exposed motor and display cases are all editable meshes.
function driveUnit(f){
  const {box,cyl,beam}=f;
  for(let j=0;j<10;j++){
    const a=-.414+j*.083,r=.174+.022*cos(j*5);
    beam(j%2?pipe:steel,[a,0,0],[a+.086,0,0],r,12);
  }
  for(const t of [-1,1]){
    beam(ink,[t*.42,0,0],[t*.556,0,0],.086,9);
    beam(M.metal,[t*.557,0,0],[t*.603,0,0],.042,8);
  }
  box(steel,-.057,0,.181,.391,.314,.194);
  box(M.rail,-.056,0,.277,.401,.332,.033);
  for(let j=0;j<5;j++)box(M.dark,-.192+j*.069,0,.298,.017,.287,.023);
  for(const t of [-1,1])beam(0xe3632b,[.15,.042*t,.253],[.293,.144*t,.195],.026,6);
}
function scienceExhibit(f){
  const g=f.child(-C+.147,0,0,pi/2);
  g.box(0x163b82,0,-.177,1.693,9.394,.399,3.354);
  g.box(0x1747ad,0,-.433,2.043,5.432,.182,2.328);
  g.hit(0,-.17,1.695,9.405,.816,3.359);
  g.sign('埃安新能源汽车馆',0,-.543,2.81,4.736,.481);
  g.sign('电 驱 动    ·    结 构    ·    能 量',0,-.543,2.392,4.22,.177,0,'#d1e8ff');
  g.box(M.lamp,0,-.275,3.377,9.191,.087,.048);
  for(const s of [-1,1]){
    const cabinet=g.child(3.398*s,-2.546),{box,solid,glass,sign}=cabinet;
    solid(M.pale,0,0,.438,2.127,1.011,.876);
    box(M.lamp,0,0,.912,2.147,1.016,.055);
    for(const u of [-1,1]){
      glass(1.047*u,0,1.464,.021,1.006,1.136);
      glass(0,.497*u,1.464,2.104,.02,1.136);
      box(steel,1.04*u,-.499,1.461,.023,.031,1.136);
    }
    glass(0,0,2.04,2.146,1.028,.024);
    cabinet.hit(0,0,1.478,2.147,1.026,1.117);
    box(0x264788,0,-.523,.611,1.687,.048,.268);
    sign(s<0?'电  驱  单  元':'动  力  总  成',0,-.559,.612,1.649,.189);
    driveUnit(cabinet.child(0,0,1.439));
    for(const x of [-.34,.34])box(0x42596c,x,0,1.104,.095,.085,.346);
  }
  const car=f.child(-.639,-.228,.072,pi/2);
  const {box,quad,tri,hit,beam,oval}=car;
  car.slab('tile:#82919f',0,0,.008,2.719,5.104,.081);
  // Half widths and upper profile at each longitudinal station.
  const stations=[
    [-2.227,.823,.684,.548],[-1.961,.899,.884,.713],[-1.125,.966,.982,.799],
    [-.306,.971,1.544,.711],[.801,.968,1.585,.727],[1.442,.954,1.448,.723],
    [2.078,.905,1.115,.742],[2.214,.865,.901,.735]
  ];
  const paint=0xd8ddd5,accent=0x88b43c;
  const row=([y,width,z,shoulder],s)=>{
    const w=width*s;
    return [[0,y,.18],[w*.925,y,.241],[w,y,shoulder],[w*.975,y,Math.min(.963,z*.923)],[w*.807,y,z-.032],[0,y,z]];
  };
  const last=stations.length-1;
  for(const s of [-1,1]){
    const sections=stations.map(v=>row(v,s));
    for(let j=0;j<last;j++){
      const a=sections[j],b=sections[j+1];
      for(let n=0;n<5;n++){
        if(n===4&&j<2)continue;
        const glazing=(n===3&&j>=2&&j<=5)||(n===4&&(j===2||j===5));
        const coat=glazing?'window:#38515f':n===0?0x393e43:n===3&&j<2?accent:paint;
        quad(coat,a[n],a[n+1],b[n+1],b[n]);
      }
      if(j===2||j===3||j===5)beam(M.dark,a[3],a[4],.041,6);
    }
    for(const i of [0,last]){
      const q=sections[i];for(let n=0;n<q.length-2;n++)tri(paint,q[0],q[n+1],q[n+2]);
    }
    for(const y of [-1.438,1.469]){
      beam(0x202833,[.778*s,y,.404],[1.002*s,y,.404],.399,16);
      beam(0x5a676b,[1.003*s,y,.404],[1.019*s,y,.404],.271,14);
      for(let i=0;i<7;i++){
        const a=i*tau/7;
        beam(steel,[1.024*s,y,.404],[1.025*s,y+.238*sin(a),.404+.238*cos(a)],.038,5);
      }
    }
    oval(0xe2e2d0,s*1.037,-.493,.983,.179,.097,.099);
  }
  evDisplay(car);
  hit(0,0,.774,2.027,4.507,1.562);
  for(const y of [-2.68,2.68]){
    box(M.lamp,0,y,-.061,1.237,.112,.023);
    box(M.lamp,0,y+.109,-.061,.685,.113,.023);
  }
  const roof=f.child(0,0,3.358);
  roof.cyl(0x3e5785,0,0,0,2.941,.134,36);
  roof.cyl(M.lamp,0,0,-.048,2.646,.167,36);
  for(let j=0;j<24;j++){
    const a=j*tau/24;
    roof.cyl(M.lamp,4.484*sin(a),3.719*cos(a),.051,.076,.118,8);
  }
  kDisplay(f);
}
function kDisplay(f){
  // Short row of accessible demonstration tables and glass dioramas.
  for(const side of [-1,1]){
    const c=f.child(3.215,2.51*side,0,-pi/2);
    c.solid(0x94a5a8,0,0,.454,1.837,.787,.911);
    c.box(M.pale,0,0,.936,1.996,.849,.132);
    c.box(0x275892,0,-.419,.742,1.778,.084,.238);
    c.sign(side===-1?'底 盘 构 造':'车 身 结 构',0,-.481,.736,1.302,.167);
    c.box(0x4c585f,0,0,1.091,1.346,.587,.137);
    for(const x of [-.463,.463]){
      c.beam(0x282b31,[x,-.348,1.116],[x,.359,1.116],.119,10);
      c.box(M.metal,x,0,1.226,.207,.311,.081);
    }
    if(side>0)c.oval(0x9ec1c3,0,0,1.294,.51,.28,.194);
  }
}

const samples=[
  [0,0,'新能源展区','新能源汽车展区',scienceExhibit],
  [0,1,'物理实验室','物理实验室',physicsLab],
  [0,2,'科创体验室','科创体验室',technologyLab],
  [1,0,'数学教室','普通教室',classroom],
  [1,1,'数学教室','',classroom],
  [2,0,'物理教室','',classroom],
  [2,1,'智慧课室','二楼教室',smartClass],
  [3,0,'数学教室','',classroom],
  [3,1,'数学教室','',classroom],
  [4,0,'信息技术','信息教室',computing]
];
export function room(i,level){
  const spec=samples.find(([block,storey])=>block===i&&level===storey);
  if(!spec)return null;
  const [,,name,stop,build]=spec;
  return (f,k)=>{
    enclosure(f,name,i,build===scienceExhibit,build===physicsLab||build===smartClass);
    build(f,i);
    if(stop){
      const ev=build===scienceExhibit;
      const lab=build===technologyLab;
      const [x,y,z]=f.coords(ev?4.37:lab?2.648:-.819,ev?-.268:0,0);
      k.stop(stop,x,y,-pi/2,z,ev?-.135:lab?-.193:-.136);
    }
  };
}
