import {matt as M,pi} from './core-parts.js';

// The 2024 university-town catalogue distinguishes this room from a
// normal classroom. Preserve the shared envelope and both entrances.
const ash='wood:#d9af77',steel='metal:#c4c9c7',white=0xecece6,pearl=0xf2ebe2;
const black=0x2e4050,blue=0x6785c1,light='light:#fff9e9';

function desk(f,i,j){
  const {box,beam,hit}=f;
  box('wood:#e9c888',0,0,.764,.542,.805,.058);
  box(0xd4aa75,0,0,.731,.522,.792,.027);
  box(white,-.193,0,.598,.035,.712,.268);
  box(white,-.011,0,.532,.425,.704,.035);
  for(const s of [-1,1]){
    const v=s*.336;
    box(white,-.026,v,.38,.101,.058,.716);
    box(steel,-.026,v,.296,.075,.061,.318);
    box(white,-.02,v,.049,.447,.059,.048);
    for(const q of [-1,1])box(black,.162*q,v,.023,.081,.061,.036);
    const x=.479;
    beam(white,[x-.168,.175*s,.027],[x-.128,.158*s,.447],.019,6);
    beam(white,[x+.171,.186*s,.027],[x+.129,.17*s,.467],.019,6);
    beam(white,[x+.13,.163*s,.437],[x+.176,.181*s,.702],.018,6);
  }
  // White curved shell, orange upholstered insert, powder-coated legs.
  box(white,.469,0,.442,.422,.442,.058);
  box(0xea8a4c,.47,0,.477,.407,.429,.057);
  box(white,.677,0,.697,.056,.371,.332);
  for(const s of [-1,1]){
    box(pearl,.663,s*.197,.702,.05,.084,.284,.32*s);
    f.oval(white,.669,.179*s,.81,.031,.054,.055);
  }
  hit(.214,0,.432,.989,.791,.865,0,2);
  if((i+3*j)%8===2){
    box(0x52828b,-.04,-.137,.814,.256,.193,.039,.18);
    box(pearl,-.038,-.133,.84,.254,.178,.015,.18);
  }
}

function mural(f){
  const {box,beam,hit,sign}=f;
  box(ash,0,0,1.731,2.779,.146,3.398);
  for(let i=0;i<57;i++)box(0xac804d,0,-.081,.071+i*.059,2.783,.018,.011);
  sign('科 技',0,-.124,1.923,1.427,.583,0,'#e8e9ee');
  sign('科 技',.026,-.137,1.953,1.426,.58,0,'#5972bd');
  // Relief silhouettes including an industrial arm and a quadrotor.
  const arm=[[-.979,1.01],[-.74,1.257],[-.974,1.536],[-.607,1.551]];
  box(black,-.974,-.132,.978,.343,.116,.061);
  for(let i=0;i<arm.length;i++){
    const [x,y]=arm[i],p=arm[i-1];
    if(p)beam(i===1?blue:steel,[p[0],-.139,p[1]],[x,-.139,y],.055,7);
    beam(black,[x,-.143,y],[x,-.202,y],.062,9);
    beam(white,[x,-.202,y],[x,-.214,y],.036,8);
  }
  for(const s of [-1,1]){
    beam(black,[.828,-.153,2.534],[.825+s*.269,-.153,2.56+s*.157],.038,5);
    box(blue,.825+s*.276,-.154,2.591+s*.157,.321,.027,.033);
  }
  box(blue,.828,-.156,2.534,.217,.086,.161);
  box(black,.857,-.213,2.526,.059,.041,.051);
  hit(0,-.057,1.711,2.788,.32,3.447);
}

function observationWall(f){
  const {box,hit,glass}=f;
  box(ash,0,-.275,1.735,9.342,.464,3.427);
  hit(0,-.269,1.749,9.322,.537,3.493);
  for(let j=0;j<56;j++){
    const z=.097+.059*j;
    if(z<.941||z>3.06)box(0xb78a5b,0,-.517,z,9.292,.022,.01);
    else for(const s of [-1,1])box(0xb78a5b,s*3.952,-.517,z,1.398,.022,.01);
  }
  // Bronze glazing in a timber reveal, with recording head and its cable
  // suspended from a real ceiling bracket rather than a printed image.
  box('wood:#97603d',0,-.543,1.957,6.646,.139,2.234);
  box('window:#768783',0,-.609,1.961,6.413,.055,2.034);
  glass(0,-.654,1.961,6.393,.036,2.011);
  for(const v of [-1.578,0,1.578])box(steel,v,-.676,1.963,.021,.039,2.036);
  for(const s of [-1,1])box(white,s*1.59,-.678,2.815,2.867,.015,.017);
  box(0xc4ae89,0,-.614,.901,6.822,.239,.096);
  const camera=f.child(1.223,0);
  camera.box(steel,0,-.812,3.097,.078,.078,.726);
  camera.box(black,0,-.808,2.788,.473,.306,.092);
  camera.box(steel,.017,-.831,2.929,.304,.25,.143);
  camera.beam(black,[0,-.903,2.93],[0,-1.087,2.93],.076,10);
  camera.beam(0x56789b,[0,-1.085,2.93],[0,-1.118,2.93],.054,10);
  camera.hit(0,-.798,2.988,.526,.677,.723);
  hit(0,-.307,1.969,6.705,.786,2.257);
}

export function smartLesson(f){
  const {box,cyl}=f;
  observationWall(f.child(5.589,0,0,-pi/2));
  mural(f.child(0,4.763));
  for(const s of [-1,1]){
    for(const x of [s*1.612,s*2.861]){
      for(let j=-2;j<=2;j++)box(j%2?0xa57643:0xd2ad7c,x+.107*j,4.592+j%2*.038,2.126,.133,.115,1.944);
      box(0xbaa07b,x,4.488,1.608,.566,.115,.063);
    }
    for(const y of [4.206,1.411]){
      box(0xcab496,0,y*s,3.334,10.841,1.457,.303);
      for(const i of [-3.88,-1.31,1.31,3.88]){
        cyl(white,i,y*s,3.163,.107,.034,10);
        cyl(light,i,y*s,3.141,.078,.023,10);
      }
    }
    box(light,0,2.818*s,3.397,10.861,1.223,.117);
  }
  box(light,0,0,3.394,10.88,1.19,.117);
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const v=(j<3?j-2:j-3)*1.205+(j<3?-.964:.964);
    desk(f.child(-2.407+i*1.069,v),i,j);
  }
  // Floor standing white air conditioner in the unused rear corner.
  const unit=f.child(4.712,-4.269,0,-pi/2);
  unit.solid(0xebe9e1,0,0,1.044,.583,.391,2.088);
  for(let i=0;i<8;i++)unit.box(0x66797d,0,-.211,1.739+.03*i,.497,.031,.015);
  unit.box(M.ink,0,-.206,1.489,.242,.04,.117);
}
