import {frame,pi,tau,sin,cos,matt as M,noise} from './core-parts.js';
import {museumDetails} from './core-museum.js';

// The 2023 university-town alumni programme places the collection on 7F.
// This is a designed interior, with an orientation table, a period school
// desk and a four-date timeline. See research/core.md for the evidence.
const ochre='metal:#be925a',burgundy='wall:#8e312d',leaf='metal:#e1b86e';
const brass='metal:#a98049',paper=0xece0c8,cedar='wall:#8e553c';
const panel=0xf3ecdc,shadow=0x493934,silver='metal:#a7abb0';
const axis=37.266;

function cabinet(f){
  const {box,solid,cyl,glass,hit}=f;
  solid(cedar,0,-.418,.479,2.92,.794,.958);
  box(M.oak,0,-.376,2.868,2.958,.796,.164);
  glass(0,-.746,1.844,2.911,.036,1.831);
  hit(0,-.381,1.943,2.93,.773,2.076);
  for(const h of [.936,1.863,2.769]){
    box(paper,0,-.382,h,2.931,.807,.047);
    box(M.lamp,0,-.661,h-.041,2.864,.066,.033);
  }
  for(const x of [-1.427,0,1.427])box(brass,x,-.405,1.866,.066,.749,1.922);
  for(const x of [-1.027,-.343,.343,1.027]){
    box(M.oak,x,-.366,1.341,.561,.09,.588);
    box(0xdbb77a,x,-.416,1.341,.497,.028,.527);
    for(const y of [.103,-.089])box(0x915d38,x,-.443,1.34+y,.301,.029,.032);
    box(0x743828,x,-.449,1.938,.309,.246,.094);
    cyl(ochre,x,-.449,2.08,.122,.208,10,.037);
    cyl(leaf,x,-.449,2.316,.041,.286,10,.16);
    cyl(ochre,x,-.449,2.466,.166,.036,10);
  }
}

export function liftWall(f,n){
  const {box,sign,hit}=f;
  box('tile:#685855',0,-.156,1.637,2.843,.273,3.274);
  box(0x26292c,0,-.304,1.166,1.982,.089,2.332);
  hit(0,-.196,1.579,2.853,.388,3.158);
  for(const s of [-1,1]){
    box('metal:#969997',s*.434,-.368,1.14,.843,.065,2.281);
    box(silver,s*.521,-.406,1.14,.286,.019,2.256);
    box('metal:#626665',s*.983,-.381,1.188,.181,.134,2.376);
    box(ochre,s*1.347,-.313,1.648,.027,.02,3.237);
    if(!n)cabinet(f.child(s*3.192,0));
  }
  box('metal:#656969',0,-.383,2.349,2.147,.131,.148);
  box(M.metal,0,-.487,.025,2.12,.302,.047);
  box(0x252525,0,-.314,2.691,.88,.081,.39);
  sign((n+1)+' F',0,-.36,2.69,.631,.27,0,'#ffb155');
  sign(n===6?'校史馆':'7F   校史馆',0,-.336,3.053,1.672,.248,0,'#ffe5a4');
  box(M.dark,1.22,-.337,1.257,.166,.091,.577);
  for(const z of [1.147,1.353])box(M.lamp,1.219,-.391,z,.067,.034,.071);
  for(const h of [.078,2.914])box(ochre,0,-.326,h,2.716,.037,.017);
}

function indoorPlant(f){
  const {cyl,beam,oval,hit}=f;
  cyl(0x775039,0,0,.322,.268,.644,11,.365);
  cyl(0xc49e72,0,0,.639,.394,.089,12);
  cyl(0x49372e,0,0,.688,.333,.03,11);
  hit(0,0,.741,.667,.674,1.483);
  for(let j=0;j<7;j++){
    const t=j*tau/7,x=.309*cos(t),y=.311*sin(t),z=1.271+.381*noise(j);
    beam(0x527751,[0,0,.701],[x,y,z],.019,5);
    oval(j%2?0x45664a:0x597b4b,x,y,z,.181,.098,.28,t);
  }
}

// The five intermediate storeys provide a window gallery and a lift lobby.
// Office doors are visual only; their walls retain full collision.
function gallery(f,n){
  const {box,sign,solid,glass,hit}=f;
  const colour=[0,0x50746f,0x916a4e,0x5a6c85,0x9b5043,0x476f77][n];
  solid(panel,0,3.596,1.741,16.768,.219,3.482);
  box(0x9e7255,0,3.452,.467,16.647,.092,.927);
  box(brass,0,3.371,.951,16.703,.061,.042);
  box(colour,0,3.382,2.048,4.475,.167,1.061);
  sign('行政楼     '+(n+1)+' F',0,3.291,2.052,3.427,.516);
  for(const s of [-1,1]){
    const x=s*5.342;
    box(cedar,x,3.339,1.29,1.734,.162,2.582);
    for(const t of [-1,1]){
      box(M.timber,x+t*.399,3.239,1.249,.779,.059,2.42);
      box(0x869292,x+t*.399,3.186,1.709,.571,.076,.982);
      box(M.metal,x+t*.108,3.157,1.117,.034,.069,.327);
      box(M.pale,x+t*1.683,3.377,1.896,.903,.113,1.146);
      box(colour,x+t*1.683,3.31,2.215,.769,.054,.336);
    }
    sign((n+1)+'0'+(s===1?2:1),x,3.214,2.808,1.091,.343,0,'#fff',M.print);
    const b=f.child(3.24*s,2.566);
    for(const t of [-1,1])b.box(M.rail,t*.912,0,.226,.132,.576,.463);
    for(let j=0;j<5;j++)b.box(cedar,0,(j-2)*.131,.486,2.391,.109,.064);
    b.hit(0,0,.256,2.39,.647,.512,0,2);
    for(const x of [1.101,3.433,5.855])box(M.lamp,x*s,.854,3.397,1.193,.173,.058);
  }
  // Centre glazed partition with two open doorways into the window bay.
  for(const [x,w] of [[0,7.657],[-7.178,2.427],[7.178,2.427]]){
    solid(0xc4beb6,x,-2.015,.467,w,.145,.937);
    glass(x,-2.015,1.96,w,.072,2.089);
    hit(x,-2.015,2,w,.112,2.149);
    for(const t of [-1,1])box(0x8e958f,x+t*w/2,-2.015,1.618,.108,.179,3.227);
    box(M.oak,x,-2.015,.937,w,.212,.087);
  }
  for(const x of [-1.914,0,1.914])box(silver,x,-2.015,1.951,.066,.079,2.128);
  box(panel,0,-2.015,3.204,16.696,.186,.504);
  for(const y of [-3.242,0,2.826])box(brass,0,y,.012,16.472,.065,.019);
  for(const x of [-6.41,-2.18,2.18,6.41])box(M.lamp,x,-3.716,3.398,1.471,.148,.054);
  const west=f.child(-8.267,0,0,pi/2);
  west.box(colour,0,-.082,1.809,3.145,.089,2.81);
  west.sign((n+1)+' F',0,-.14,1.917,2.026,.827);
  indoorPlant(f.child(-7.485,-1.239));
}

// A 1:100 model of the current campus geometry. Site coordinates are taken
// from the same local frames as the buildings, with XY preserved at the table.
function maquette(f){
  const {box,solid,glass,sign,hit}=f;
  solid(cedar,0,0,.341,5.114,3.696,.682);
  box(shadow,0,0,.056,5.282,3.728,.107);
  box(leaf,0,0,.59,5.231,3.71,.044);
  box(M.oak,0,0,.702,5.516,3.911,.163);
  box(ochre,0,0,.778,5.467,3.886,.035);
  box(M.lamp,0,0,.811,5.373,3.842,.036);
  box(0x93a272,0,0,.829,5.174,3.711,.04);
  for(const s of [-1,1]){
    box(0x72332e,0,1.851*s,.362,2.986,.058,.364);
    sign('大学城校区    ／    1 : 100',0,1.886*s,.363,2.368,.224,s===1?pi:0,'#f8db9e');
    // The low, open-topped guard leaves the miniature roof planes clear.
    glass(s*2.634,0,.912,.018,3.743,.184);
    glass(0,1.868*s,.912,5.289,.018,.184);
    box(brass,0,1.87*s,1.006,5.313,.021,.02);
    box(brass,2.642*s,0,1.006,.021,3.749,.02);
    for(const t of [-1,1])box(ochre,s*2.641,t*1.87,.928,.026,.027,.189);
  }
  hit(0,0,.556,5.481,3.902,1.11);
  const mini=f.child(.3,-.902,.852);
  const b=(mat,x,y,w,d,z,h,a=0)=>mini.box(mat,x*.01,y*.01,(z+h/2)*.01,w*.01,d*.01,h*.01,a);
  const dot=(mat,x,y,r,h,z=0)=>mini.cyl(mat,x*.01,y*.01,(z+h/2)*.01,r*.01,h*.01,20);
  const path=0xe7d9bb,roof=0xc16f4f,ice=0x84adbc;
  for(const [x,y,w,d] of [[0,-43,22,52],[0,-78,468,10],[-128,25,11,163],
    [-104,114,137,11],[-42,46,9,137],[44,58,9,115],[106,24,8,173],[116,4,148,8],
    [0,96,82,17],[-179,13,84,7],[13,122,79,7],[-81,-32,91,5]])b(path,x,y,w,d,-.318,.846);
  dot(path,0,0,26,.51);dot(0x678253,0,0,10,.92);dot(0x8c8076,0,0,4.2,1.37);
  // Give even the two sails and the projecting motto frame a silhouette.
  mini.tri(leaf,[-.004,-.004,.012],[-.004,-.004,.099],[-.03,-.004,.108]);
  mini.tri(leaf,[.004,-.005,.012],[.004,-.005,.097],[.032,-.005,.058]);
  b(leaf,0,0,1.9,1.6,6,1.5);
  for(let j=0;j<14;j++){
    const a=(j-6.5)*.113;
    const arc=(colour,r,w,d,z,h)=>b(colour,r*sin(a),r*cos(a)-14,w,d,z,h,-a);
    arc(panel,52,5.934,12,0,26);
    arc(roof,52,6.15,12.37,26,1.6);
    for(const z of [1,4.65,8.3,11.95,15.6,19.25,22.9])arc(ice,45.91,4.29,.44,z,2.357);
    if(j%2===1)arc(paper,45.93,.585,.809,26,3.249);
    arc(panel,45.78,5.951,1.161,29,1.236);
  }
  for(const s of [-1,1])b(0xa03f2a,s*7.993,29.69,1.352,2.63,11.22,8.64);
  for(const z of [11.23,19.117])b(0xa03f2a,0,29.69,17.12,2.63,z,1.61);
  for(const [x,y,w,d,h,col,a=0] of [[-21,-65,26,6,4,roof],[-14,-65,6,6,13,roof],[13,-65,8,7,4],
    [0,61,76,22,16],[-76,25,5,158,17],[61,-46,42,22,13],[-3,138,68,34,13,roof,-pi/36],
    [-66,158,39,55,18,0x989693,-pi/7.5],[-165,-24,51,60,17,0x788f9b],[-212,-24,28,58,9,ice],
    [138,96,62,19,22],[84,26,15,17,7]]){
    b(y===-65?roof:paper,x,y,w,d,0,h,a);
    b(col||roof,x,y,w+.64,d+.64,h,1.303,a);
    if(w>27&&h>7)for(let z=1;z<h-1;z+=4.2){
      const r=d/2+.124;
      b(ice,x+sin(a)*r,y-cos(a)*r,w-3.192,.496,z,2.324,a);
    }
  }
  for(const [y,east] of [[-48,-40],[-13,-54],[25,-54],[59,-54],[96,-44]]){
    const x=(east-117.18)/2,w=east+117.18;
    b(0xf4eee1,x,y,w,14,0,18.7);b(roof,x,y,w+.4,14.25,18.7,1.12);
    for(const z of [1,4.74,8.48,12.22,15.96])b(ice,x,y-7,w-4,.52,z,1.91);
    b(0xa84f39,east-.884,y,1.827,14.27,0,19.84);
  }
  for(const [x,y] of [[157,-25],[137,37]])for(const s of [-1,1]){
    const q=y+s*16.2;
    b(panel,x,q,61,8.8,0,25);b(roof,x,q,62,9.2,25,1.45);
    b(panel,x+s*27,y,6,29,0,25);b(roof,x+s*27,y,6,29,25,1.21);
    for(let z=1;z<24;z+=3.57)b(ice,x,q-4.439,58,.463,z,1.67);
  }
  b(0x3d898e,-192,52,93,64,.224,.449);
  for(const y of [36.5,67.5])for(const x of [-228,-210,-192,-174,-156]){
    b(0x3b6884,x,y,16,28,.675,.374);
    dot(0xc56f54,x,y,2.177,.247,1.06);
    b(0xe5d1aa,x,y,15.2,.627,1.308,.256);
    for(const s of [-1,1])b(0xc56f54,x,y+s*10.72,5.06,5.63,1.077,.253);
  }
  dot(ice,61,46,14,.833);dot(ice,61,28,10.3,.829);
  const sport=mini.child(-1.76,1.7,0,-pi/7.5);
  for(const [r,y,c] of [[.463,.006,0xbe6048],[.365,.011,0x4e9163]]){
    sport.box(c,0,0,y,r*2,.852,.004);
    for(const s of [-1,1])sport.cyl(c,0,s*.426,y,r,.004,32);
  }
  for(const s of [-1,1]){
    sport.box(paper,.34*s,0,.014,.014,1.05,.004);
    sport.box(paper,0,.525*s,.014,.685,.014,.004);
    sport.box(paper,0,.454*s,.014,.327,.009,.004);
  }
  sport.box(0x5f8495,.578,0,.098,.194,.92,.031);
  sport.box(0xa19384,.572,0,.035,.167,.90,.066);
  sport.cyl(paper,0,0,.015,.095,.004,24);
  sport.cyl(0x4e9163,0,0,.018,.084,.004,24);
  sport.box(paper,0,0,.022,.671,.012,.004);
  // Goal mouths and six bench rows under the grandstand canopy.
  for(const s of [-1,1]){
    sport.box(paper,0,s*.524,.037,.079,.009,.044);
    for(const q of [-1,1]){
      sport.box(paper,.164*q,s*.49,.014,.009,.072,.004);
      sport.box(paper,.202*q,s*.44,.014,.009,.165,.004);
    }
    sport.box(paper,0,s*.358,.014,.413,.012,.004);
  }
  for(let i=0;i<6;i++){
    sport.box(0x91abc8,.487+i*.022,0,.012+i*.009,.021,.873,.011);
  }
  for(const [x,y,count,dx,dy] of [[-19,-56,5,0,8.39],[19,-56,5,0,8.39],[-112,-26,8,9.6,0],
    [-94,10,6,8.93,0],[48,33,6,0,9.3],[88,-12,7,0,11.139],[-119,7,9,0,9.4],[-39,91,7,10.082,0],
    [61,70,7,5.639,0],[-79,205,11,7.24,0],[-224,195,8,0,7.6]]){
    for(let j=0;j<count;j++){
      const r=.022+.014*noise(j+x-y);
      mini.oval(j%3?0x58794a:0x3d6540,(x+dx*j)*.01,(y+dy*j)*.01,.052,r,r,r*1.56);
    }
  }
}

function timeline(f){
  const {box,solid,sign}=f;
  solid(burgundy,0,0,1.612,15.91,.237,3.224);
  for(const h of [.113,.719,2.561,3.046])box(leaf,0,-.135,h,15.86,.032,.046);
  box(M.lamp,0,-.241,3.063,15.841,.144,.041);
  sign('广 附 校 史',0,-.156,2.791,3.132,.357,0,'#f8e5b4');
  const dates=[
    ['1948','创校于哈尔滨','东北民主联军南岗干部子弟学校'],
    ['2010','大学城校区启用','国医西路 31 号'],
    ['2012','开办高中国防班','国防教育'],
    ['2023','建校七十五周年','校友回家日']
  ];
  for(let i=0;i<dates.length;i++){
    const x=(i-1.5)*3.799,g=f.child(x,-.17);
    const [date,title,sub]=dates[i];
    g.box(paper,0,0,1.605,3.331,.071,1.519);
    g.box(0x93472d,0,-.049,1.626,2.568,.026,.022);
    g.sign(date,0,-.08,2.002,1.586,.512,0,'#943327');
    g.sign(title,0,-.08,1.427,2.116,.289,0,'#432f2a');
    g.sign(sub,0,-.08,1.103,2.996,.189,0,'#6a3a2c');
    g.beam(ochre,[0,-.126,.769],[0,-.117,.391],.015,6);
    g.beam(leaf,[0,-.108,.382],[0,-.155,.382],.124,16);
  }
  box(ochre,0,-.227,.382,14.921,.026,.032);
}

// Abstract study display. None of the props claims to be an accessioned
// historical object. Even chalked lettering and book spines are local meshes.
function study(f){
  const {solid,box,glass,hit,cyl,beam,oval,sign}=f;
  const varnish='wood:#a1693e',edge='wood:#754829';
  solid(cedar,0,.118,1.537,5.274,.259,3.073);
  box(0x274844,0,-.082,1.925,4.773,.075,1.857);
  box(0x395c53,0,-.118,1.925,4.678,.036,1.787);
  for(const h of [.984,2.826])box(edge,0,-.111,h,4.822,.151,.085);
  for(const s of [-1,1])box(edge,s*2.394,-.111,1.901,.088,.153,1.868);
  box(varnish,0,-.223,.97,4.91,.316,.066);
  for(let i=0;i<7;i++)box(i%3?paper:0xe3b6b1,i*.078-.416,-.288,1.043,.077,.023,.026,.13*i);
  box(0x7d6354,1.37,-.274,1.038,.227,.118,.081);
  sign('做 最 好 的 自 己',-.393,-.149,2.16,2.777,.444,0,'#f8eed7');
  sign('广州大学附属中学',.579,-.148,1.64,1.886,.211,0,'#deece2');
  box(paper,-.39,-.151,1.884,2.293,.009,.012);
  solid(0x604733,0,-1.081,.117,5.292,2.18,.234);
  box(0xba9270,0,-1.095,.24,5.294,2.183,.025);
  box(leaf,0,-2.19,.196,5.27,.025,.024);
  hit(0,-1.082,.719,5.29,2.176,1.438);
  // Paired school desks, joined benches, a pen stand and a small globe.
  for(const s of [-1,1]){
    const g=f.child(s*1.012,-1.319,.265);
    for(const a of [-1,1]){
      for(const t of [-1,1])g.box(edge,a*.654,t*.198,.365,.063,.071,.735);
      g.box(edge,.655*a,0,.219,.068,.467,.055);
      g.box(varnish,a*.537,.592,.211,.128,.272,.413);
      g.box(varnish,a*.546,.756,.552,.052,.052,.323);
    }
    g.box(varnish,0,.663,.456,1.375,.279,.085);
    g.box(varnish,0,.78,.713,1.372,.079,.215);
    g.box(edge,0,0,.589,1.411,.491,.19);
    g.box(varnish,0,0,.743,1.508,.609,.094);
    for(const a of [-1,1])g.box(0xc38d64,a*.381,-.267,.577,.665,.041,.158);
    for(let j=0;j<4;j++){
      const x=(s===1?.383:-.413)+.012*j,z=.811+j*.048;
      g.box(j%2?0x743937:0x496a5e,x,0,z,.344,.236,.049,.11*j);
      g.box(paper,x,-.012,z,.322,.231,.034,.11*j);
    }
    if(s===1){
      for(const t of [-1,1])g.box(paper,t*.111-.253,-.04,.817,.207,.237,.021);
      g.box(0xb0a089,-.251,-.04,.823,.015,.211,.023);
      for(let j=0;j<4;j++)g.box(0x93928a,-.142,-.129+j*.051,.835,.124,.007,.006);
      g.cyl(cedar,-.618,.16,.869,.068,.173,9);
      for(let i=-1;i<=1;i++)g.beam(0x323538,[-.618,.16,.908],[-.618+.067*i,.16,1.087],.011,6);
    }else{
      g.cyl(brass,.198,.02,.84,.174,.097,11,.091);
      g.cyl(brass,.198,.02,.976,.022,.229,8);
      g.oval(0x639192,.198,.02,1.316,.241,.241,.241);
      for(const [x,z,rx,rz] of [[.123,1.418,.13,.081],[.276,1.261,.068,.113],[.088,1.223,.039,.059]]){
        g.oval(0xabb476,x,-.178,z,rx,.034,rz);
      }
      const hoop=i=>[.198+.28*cos(i*pi/12),.02,1.316+.28*sin(i*pi/12)];
      for(let i=0;i<24;i++)g.beam(ochre,hoop(i),hoop(i+1),.011,5);
    }
  }
  for(const x of [-2.499,-.889,.889,2.499]){
    cyl(ochre,x,-2.072,.519,.027,.918,7);
    cyl(brass,x,-2.072,.255,.138,.067,10,.078);
  }
  box(ochre,0,-2.069,.996,5.138,.045,.056);
  glass(0,-2.069,.65,4.968,.019,.697);
  box(burgundy,0,-2.108,.674,1.694,.039,.399);
  sign('旧 日 课 堂',0,-2.135,.676,1.256,.228,0,'#ffe5b7');
}

function museum(k,f){
  const {box,sign,beam,cyl}=f;
  museumDetails(f);
  // The front gallery overlooks the real sculpture at the centre of the
  // site. Keep the sightline clear and put the exhibits behind that walk.
  const wall=f.child(-8.236,.004,0,pi/2);
  study(wall);
  for(const s of [-1,1]){
    const x=s*6.492;
    box(ochre,x,-3.548,.017,2.761,.05,.015);
    const high=f.child(s*8.239,-3.813,0,-s*pi/2);
    high.box(burgundy,0,-.057,1.628,1.916,.106,3.21);
    k.badge(...high.coords(0,-.136,2.289),.993,-s*pi/2);
    high.sign('校 史 馆',0,-.133,1.411,1.434,.346,0,'#ffe4ab');
    high.sign('1948',0,-.134,.938,.938,.312,0,'#ffe4ab');
  }
  indoorPlant(f.child(-7.362,3.627));
  indoorPlant(f.child(7.378,3.715));
  timeline(f.child(0,5.016));
  f.hit(0,5.592,1.618,16.732,1.111,3.236);
  const model=f.child(-.657,-.159);
  maquette(model);
  const ceil=model.child(0,0,3.291);
  // A slim, double racetrack of lights suspended above the display.
  for(const radius of [2.271,2.453]){
    const vec=i=>[radius*cos(i*tau/40),radius*.713*sin(i*tau/40),-.312];
    for(let i=0;i<40;i++){
      const p=vec(i),q=vec(i+1);
      ceil.beam(radius>2.4?brass:M.lamp,p,q,.042,7);
      if(i%5===0)ceil.beam(brass,p,[p[0],p[1],.093],.012,5);
    }
  }
  for(const y of [-3.619,3.527]){
    box(shadow,0,y,3.259,15.936,.106,.072);
    for(let j=-4;j<=4;j++){
      const x=1.838*j;
      cyl(M.rail,x,y,3.15,.078,.211,9);
      const q=[x,y+(y>0?.111:-.093),3.031];
      beam(shadow,[x,y,3.143],q,.114,10);
      beam(M.lamp,q,[x,y+(y>0?.139:-.116),3.009],.102,10);
    }
  }
  for(const x of [-5.12,4.19])box(M.lamp,x,0,3.291,.089,5.798,.043);
  box(panel,0,-4.918,.542,4.982,.131,.434);
  sign('大学城校区    ·    筑梦扬帆广场',0,-4.836,.542,4.519,.228,pi,'#76553b');
  for(const y of [-3.476,3.865])box(brass,0,y,.013,15.976,.031,.013);
}

export function upperFloors(k,levels){
  const f=frame(k,0,axis);
  const top=25.754,start=levels[1],height=top-start;
  // The vertical walls close the web between the public spine and the
  // solid wings. Their backs run parallel to the straight lift shaft.
  for(const s of [-1,1]){
    f.solid(panel,s*8.451,.067,start+height/2,.319,12.089,height);
    f.box(cedar,s*8.263,.066,start+.408,.073,11.981,.848);
  }
  for(let n=1;n<levels.length;n++){
    const z=levels[n],g=f.child(0,0,z);
    // Wedge-shaped slabs in core-admin share this level floor collider.
    // The curved window rows on both ends close the two short edges.
    g.hit(0,.154,-.107,16.925,12.94,.214,0,1);
    for(const s of [-1,1]){
      g.box(brass,s*8.261,.061,.068,.087,11.961,.126);
      g.box(0x745849,s*8.266,.061,3.246,.053,11.96,.092);
    }
    liftWall(g.child(8.297,0,0,-pi/2),n);
    if(n<6)gallery(g,n);
    else museum(k,g);
  }
  k.lift('行政楼电梯',6.24,axis,pi/2,levels);
  k.stop('广场观景窗',-1.665,32.714,pi-.05,levels[2],-.146);
  k.stop('校史馆',4.229,axis-2.621,-1.041,levels.at(-1),-.112);
}
