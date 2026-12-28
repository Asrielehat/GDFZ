import {local,paint as C,sides,PI} from './life-frame.js';
import {facade,entrancePanel} from './life-venue.js';

// Three existing storeys, the stairs, 12 badminton nets, 24 tables, the three
// basketball courts and all basket heights stay registered to sports.py.
const levels=[.14,7.96,12.86],top=22.7;
const blue=0x315d81, pale=0xe8ece3, navy=0x1b395e, coral=0xb54637;
function steelwork(g){
  const {box,beam,sign,badge}=g;
  // Seven roof seams and two lengthwise service strips on the silver roof.
  box(0xbcbbbb,0,0,23.73,51.655,60.73,.36);
  for(let j=-3;j<=3;j++)box(C.steel,0,j*8.425,23.976,51.943,.142,.154);
  for(const t of sides){
    box(0x919aa1,0,t*3.411,24.091,42.355,.562,.207);
    box(C.inox,0,t*3.422,24.188,40.134,.293,.098);
    box(C.white,t*25.52,0,22.086,1.141,60.62,.524);
    for(let j=-3;j<=3;j++){
      const y=j*8.27;
      const x=t*24.987;
      box(0x8f9da2,x,y,17.91,.367,.309,9.343);
      beam(C.inox,[x,y,18.078],[x-3*t,y,21.787],.109,7);
      beam(C.steel,[x,y,19.771],[x-1.61*t,y,20.078],.073,7);
    }
  }
  for(const s of sides){
    // Continuous reflective glazing and a shield on the upper storeys.
    box('window:#3e6072',0,s*30.581,15.121,12.514,.325,14.055);
    for(const n of [-3,-2,-1,0,1,2,3])box(C.inox,n*2.036,s*30.794,15.16,.079,.13,14.082);
    for(const q of [10.21,12.76,15.31,17.86,20.41]){
      box(C.inox,0,s*30.866,q,12.31,.158,.096);
    }
    for(const t of sides){
      box('wall:#a95746',t*6.642,s*30.782,15.131,1.025,1.104,14.131);
      box(C.white,t*6.642,s*31.349,15.132,.325,.118,14.132);
    }
    box(navy,0,s*31.01,12.858,12.354,.387,1.423);
    sign('广 州 大 学 附 属 中 学',0,s*31.224,12.853,9.783,.919,s>0?PI:0);
    badge(0,s*31.046,17.99,5.36,s>0?PI:0);
    // Acoustic screens close off the otherwise transparent upper side panel.
    for(let j=-3;j<=3;j++){
      const y=8.27*j;
      box(0x81939a,s*25.01,y,17.89,.079,7.911,.112);
      box(blue,s*25.01,y,19.706,.091,7.911,.277);
      for(let v=0;v<3;v++)box(C.inox,s*24.934,y,20.044+v*.296,.168,7.91,.096);
    }
  }
  {
    // Cover the bottom of the basketball level, leaving the stair shaft open.
    const h=12.86,end=16.50,mid=(-25.218+end)/2;
    box(0xccd3d3,mid,0,h-.318,end+25.218,59.681,.142);
    for(const x of [-20,-12,-4,4,12]){
      box(0xbbc1bc,x,0,h-.434,.632,59.65,.109);
      for(let j=0;j<10;j++){
        const y=-27+j*6;
        box(C.trim,x,y,h-1.143,2.95,.543,.092);
        box(C.daylight,x,y,h-1.214,2.86,.453,.057);
      }
    }
  }
}

// University Town gallery 216. Build the open-cell ceiling and its beams as
// continuous lengths, leaving the east stair shaft outside the soffit.
function gymCeiling(g){
  const {box,beam,solid,disc}=g;
  const x0=-25.25,x1=20.81,cx=(x0+x1)*.5,span=x1-x0;
  box(0x626c78,cx,0,7.602,span,59.686,.159);
  const lattice=0xc9d2da;
  for(let j=0;j<=100;j++) box(lattice,x0+span*j/100,0,7.33,.047,59.486,.144);
  for(let j=-65;j<=65;j++) box(lattice,cx,j*.453,7.332,span,.045,.149);
  // Deep paired beams over the court buffers. The thinner secondary ribs
  // are halfway between them. Padded columns do not intrude on play lines.
  for(let j=0;j<7;j++){
    const y=(j-3)*8.50;
    box(0xe6ecf1,cx,y,7.248,span,.338,.427);
    box(0xb3c0cd,cx,y-.178,7.212,span,.027,.177);
  }
  for(const x of [-23.5,-14.5,-5.5,3.5,12.5,20.59]){
    box(0xe0e7ed,x,0,7.177,.415,59.58,.548);
    if(x===20.59||x===-23.5)continue;
    for(const y of [-8.5,8.5]){
      solid(0x92bbdf,x,y,3.549,.796,.827,6.883);
      box(0x354b7a,x,y,1.186,.854,.871,2.123);
      box(0x244068,x,y,.227,.887,.884,.169);
      box(0x5c78a2,x,y,2.213,.868,.887,.11);
      box(0x456790,x-.412,y,4.591,.044,.027,4.679);
      box(C.milk,x,y-.435,2.344,.225,.037,.194);
      box('light:#9cebc8',x,y+.451,.391,.292,.017,.119);
    }
  }
  // Vented services and short pendants, clear of the shuttles.
  for(const y of [-28.012,27.972])for(const x of [-14.5,3.5]){
    box(0xc3cecf,x,y,6.914,9.042,.958,.716);
    box(0x60707c,x,y-.503*Math.sign(y),6.906,8.852,.091,.581);
    for(let i=-30;i<=30;i++)box(0xdee3dc,x+i*.143,y-.57*Math.sign(y),6.912,.051,.118,.623);
  }
  for(const x of [-19,-10,-1,8,17]){
    for(let j=-3;j<=3;j++){
      const y=8.5*j;
      beam(C.steel,[x,y,7.081],[x,y,6.76],.027,6);
      disc(0x98a6af,x,y,6.735,.119,.298);
      disc(C.inox,x,y,6.458,.372,.261,14,.122);
      box(C.daylight,x,y,6.347,.351,.345,.022);
      disc(C.daylight,x,y,6.309,.328,.036,14);
    }
  }
  const spanWall=(s,x,length,y,d)=>{
    box(0x314369,x,y,1.169,length,d,2.095);
    box(0x52749a,x,y,2.221,length,d+.03,.106);
    box(0x92bade,x,y,3.483,length,d,2.421);
    box(0x80a9d2,x,y,6.108,length,d,2.82);
    const yy=y-s*(d*.5+.136);
    beam(0x98494b,[x-length*.5,yy,3.55],[x+length*.5,yy,3.55],.068,8);
    box(0x567a9f,x,y-s*.1,4.352,length,.278,.162);
    for(let x0=x-length/2+.72;x0<x+length/2;x0+=4){
      box(C.steel,x0,yy,3.404,.047,.174,.338);
      box(0x3e546f,x0,y-s*.089,1.191,.034,.049,2.038);
    }
    for(let q=0;q<4;q++){
      const X=x+length*(q-1.5)*.216;
      box(C.trim,X,y-s*.17,5.982,1.157,.088,1.994);
      box('light:#c9e9ff',X,y-s*.226,5.98,1.004,.052,1.869);
      box(0x7592a5,X,y-s*.259,5.98,1.062,.028,.055);
    }
  };
  // Preserve the seven metre entry and the wall edge of the stairwell.
  for(const s of sides) spanWall(-1,s*14.321,21.234,-29.595,.177);
  spanWall(1,0,49.846,29.692,.154);
  for(const s of sides){
    const X=s*25.025;
    box(0x35476d,X,0,1.074,.217,59.32,1.92);
    box(0x8ab7da,X,0,6.361,.216,59.32,2.185);
    box(0x86afcf,X,0,4.773,.224,59.32,.754);
    beam(0x9b4e50,[X-s*.248,-29.411,4.568],[X-s*.248,29.32,4.568],.068,8);
  }
}

function bench(g,x,y,z){
  const {box,solid}=g;
  solid(blue,x,y,z+.239,.59,3.6,.468,0,2);
  box(C.trim,x,y,z+.483,.625,3.711,.085);
  for(const t of [-1.46,0,1.46]){
    box(C.charcoal,x,y+t,z+.208,.079,.144,.351);
    box(0xaab2ae,x,y+t,z+.046,.631,.173,.091);
  }
}

function badminton(g){
  const {box,block,solid,sign,oval,beam,disc}=g;
  const z=levels[0];
  box('court:#65a46d',-1.156,0,z+.001,47.953,58.897,.0016);
  for(const [j,x] of [-19,-10,-1,8].entries()){
    for(const [k,y] of [-17,0,17].entries()){
      box('court:#466daf',x,y,z+.0039,6.764,14.2,.0034);
      for(const side of sides){
        // A soft sleeve, tension knob and the wheels on each net base.
        const u=x+side*3.138;
        box(navy,u,y,z+.352,.167,.162,.42);
        box(C.inox,u,y,z+1.37,.155,.147,.222);
        for(const n of sides)box(C.graphite,u,y+.204*n,z+.067,.387,.084,.106);
      }
    }
    box(navy,x,29.376,4.578,4.781,.421,1.068);
    sign('羽毛球    0'+(j+1),x,29.149,4.577,3.744,.684);
    box(C.white,x,29.132,3.962,4.76,.093,.074);
  }
  for(const y of [-19.31,-7.93,8.63,19.86]){
    bench(g,-24.49,y,z);
    bench(g,14.63,y,z);
  }
  // An equipment cabinet with a row of racked training racquets, visible
  // through the mesh face. No obstruction of the stair or entrance route.
  for(const x of [-16,-8,4]){
    solid(navy,x,28.84,1.411,3.63,1.36,2.541);
    box(0x445b63,x,28.051,1.44,3.38,.249,2.25);
    for(let j=-2;j<=2;j++){
      const xx=x+j*.57;
      box(C.inox,xx,27.884,1.328,.041,.055,.719);
      box(j%2?coral:0x3992a7,xx,27.868,1.037,.091,.087,.294);
      oval(C.trim,xx,27.851,1.907,.195,.034,.288);
      oval(0x7b8c90,xx,27.821,1.907,.161,.033,.249);
    }
    box('glass',x,27.719,1.413,3.466,.057,2.27);
    box(C.inox,x,27.683,1.409,.053,.075,2.29);
    block(x,27.918,3.535,.561,.141,2.73);
  }
  gymCeiling(g);
}

function tableTennis(g){
  const {box,solid,disc,oval,sign}=g;
  const z=levels[1];
  box('court:#944d46',-4.163,1,z+.004,38.482,32.673,.007);
  for(const y of [-11,-3,5,13]){
    for(const x of [-22,-16,-10,-4,2,8,14]){
      // Separate the tables with open aisle ends. Barriers are jumpable.
      solid(0x285184,x,y,z+.422,.069,5.267,.718,0,2);
      box(0x83a6be,x,y,z+.789,.105,5.368,.107);
      for(const s of sides){
        box(C.inox,x,y+2.576*s,z+.415,.076,.063,.828);
        box(C.inox,x,y+2.576*s,z+.079,.55,.093,.077);
      }
    }
    for(const x of [-19,-13,-7,-1,5,11]){
      oval(0xfff7de,x-.317,y+.799,z+.786,.022,.022,.022);
      disc(0x171c21,x-.302,y-.927,z+.791,.097,.022,16);
      box(0xc4804d,x-.302,y-1.047,z+.795,.04,.152,.024);
    }
  }
  for(const y of [-11,-3,5,13])bench(g,-24.419,y,z);
  box(blue,-24.925,-22.61,z+1.93,.296,7.172,.927);
  sign('体 能 训 练',-24.755,-22.64,z+1.945,4.915,.707,PI/2);
  for(const s of sides){
    const x=s*12.773;
    box(navy,x,29.692,z+1.873,6.581,.284,1.293);
    sign('做 最 好 的 自 己',x,29.521,z+1.872,5.12,.757);
  }
}

function basketball(g){
  const {box,solid,block,sign,beam,disc}=g;
  const z=levels[2];
  // A walkable central slot and cross aisles at six metre intervals.
  for(let i=0;i<3;i++){
    const x=-24.37+.77*i,h=z+.29*(4-i);
    for(let n=-3;n<=3;n++){
      const y=n*6.384;
      box(0xe8e5d7,x,y,h+.034,.751,5.45,.069);
      box(0x2b5371,x,y,h+.226,.481,5.332,.356);
      block(x,y,.511,5.36,h,h+.82,0,2);
      for(let j=-4;j<=4;j++){
        const Y=y+j*.587,c=(j+i+n)%3===0?0x6790a6:0x36658c;
        box(c,x,Y,h+.426,.543,.563,.079);
        box(c,x-.241,Y,h+.603,.094,.554,.361);
      }
    }
  }
  // Light bridges and timing units above each basket. The source 3.05 m
  // scoring plane remains untouched, including the original player collider.
  for(const y of [-18,0,18]){
    for(const s of sides){
      const x=-1.7+s*12.83;
      box(C.charcoal,x,y,z+4.302,.164,1.122,.702);
      sign('24',x-s*.093,y,z+4.3,.755,.592,-s*PI/2,'#ffad5b');
      beam(C.steel,[x+s*.91,y,z+3.516],[x,y,z+4.122],.063,7);
    }
    box(C.steel,-25.107,y,18.571,.38,4.803,.204);
    box(0x873733,-25.071,y,18.934,.518,4.84,.626);
    sign('比 赛 计 时',-24.778,y,18.933,3.668,.504,PI/2);
  }
  for(let j=-2;j<=2;j++){
    const x=j*8.801;
    box(C.inox,x,0,21.896,.197,59.626,.29);
    for(let k=-4;k<=4;k++){
      const y=6.004*k;
      box(C.charcoal,x,y,20.932,1.871,.382,.205);
      box(C.daylight,x,y,20.811,1.792,.376,.106);
      beam(C.steel,[x,y,21.948],[x,y,21.029],.029,6);
    }
  }
  // Backstop colour bands and the three warm-up areas at the east end.
  for(const x of [-18.22,-10.7,-3.2,4.33,11.82,19.35]){
    box(blue,x,-29.576,z+.666,7.274,.237,1.256);
    box(pale,x,-29.481,z+1.306,7.274,.099,.114);
  }
}

export function gymnasium(k){
  const g=local(k,-165,-24);
  facade(g,51,60,levels,top,7,true);
  entrancePanel(k,g,60,true);
  steelwork(g);
  badminton(g);
  tableTennis(g);
  basketball(g);
}
