import {pi,tau,cos,sin,noise,matt as M} from './core-parts.js';

// Two landmarks from the university-town photo catalogue (204 and 212).
// The ground cover and their exact positions within each plot are inferred.
const stone='tile:#ccb891',limestone='tile:#d9c7a7';
const leaf=[0x48754b,0x598447,0x6e9a49,0x4f7c3b,0x3d663b];
function tuft(f,x,y,r,seed){
  const z=.015;
  for(let j=0;j<6;j++){
    const a=tau*j/6+seed,h=r*(.66+noise(97*seed+j)),d=r*(.39+noise(j+seed));
    const u=d*cos(a),v=d*sin(a);
    const left=[x+.19*v,y-.19*u,z],right=[x-.19*v,y+.19*u,z];
    const elbow=[x+u*.441,y+v*.441,z+h*.68];
    const tip=[x+u,y+v,z+h];
    f.tri(leaf[j%5],left,right,elbow);f.tri(leaf[(j+1)%5],elbow,right,tip);
  }
}

function shrub(f,x,y,r,h,seed){
  f.oval(leaf[seed%5],x,y,h*.264,r,r*.93,h*.375,seed);
  for(let i=0;i<5;i++){
    const t=i*tau/5+seed;
    f.oval(leaf[(seed+i)%5],x+r*.52*cos(t),y+r*.53*sin(t),h*(.345+.258*noise(i+seed)),
      .63*r,.569*r,h*.407,t*.438);
  }
}

// Three hand-modelled stone letterforms. Unlike vertical signs these sit
// on the camber of each page and follow the sloping face of the book.
const glyphs=[
  [[[.02,.57],[.33,.57]],[[.17,.92],[.17,.205]],[[.014,.157],[.331,.302]],
    [[.296,.476],[.92,.79],[.91,.432],[.861,.385],[.798,.423]],
    [[.469,.848],[.46,.194],[.505,.096],[.852,.079],[.969,.188],[.949,.267]],
    [[.681,.987],[.672,.226]]],
  [[[.045,.856],[.336,.872]],[[.047,.543],[.319,.564]],[[.183,.862],[.177,.209]],
    [[.031,.167],[.351,.294]],[[.417,.941],[.406,.487]],[[.41,.916],[.898,.928],[.892,.464]],
    [[.431,.718],[.886,.736]],[[.424,.493],[.89,.511]],[[.647,.921],[.649,.112]],
    [[.424,.297],[.889,.317]],[[.295,.077],[.963,.099]]],
  [[[.079,.955],[.088,.068]],[[.075,.923],[.897,.942],[.881,.061]],
    [[.087,.097],[.879,.119]],[[.272,.741],[.722,.753]],[[.193,.587],[.797,.601]],
    [[.386,.574],[.365,.416],[.303,.301],[.212,.232]],[[.579,.583],[.57,.321],[.629,.248],[.754,.26],[.785,.382]]]
];

function stoneBook(f){
  const {quad,beam,hit,box}=f;
  const h=(x,y)=>.823+.485*y+.082*sin(pi*Math.abs(x)/1.182);
  const top=(x,y,dz=0)=>[x,y,h(x,y)+dz];
  const width=1.181,front=-.698,back=.698,thickness=.274;
  const sloped=(x,y,z)=>top(x,y,z-thickness);
  box('wall:#79664c',0,.146,.24,1.727,.911,.47);
  f.box('tile:#a38c65',0,-.042,.112,2.232,1.301,.212);
  for(const s of [-1,1]){
    for(let j=0;j<7;j++){
      const a=width*s*j/7,b=width*s*(j+1)/7;
      quad(limestone,top(a,front),top(b,front),top(b,back),top(a,back));
      quad(stone,sloped(a,front,0),sloped(b,front,0),sloped(b,back,0),sloped(a,back,0));
      for(const v of [front,back])quad(stone,top(a,v),top(b,v),sloped(b,v,0),sloped(a,v,0));
      for(const dz of [-.223,-.196])beam(0xab9276,top(a,front-.006,dz),top(b,front-.006,dz),.006,5);
    }
    const x=width*s;
    quad(stone,top(x,front),top(x,back),sloped(x,back,0),sloped(x,front,0));
    for(const dz of [-.223,-.196])beam(0xab9276,top(x+s*.003,front,dz),top(x+s*.003,back,dz),.007,5);
  }
  for(let k=0;k<3;k++){
    const point=([u,v])=>top(-.765+.326*u,.245-k*.389+.344*v,.014);
    for(const path of glyphs[k])for(let j=1;j<path.length;j++){
      beam(0x363839,point(path[j-1]),point(path[j]),.0135,6);
    }
  }
  // Short inlaid lines describe the scale of the fine print. The actual
  // inscription is unreadable in the public image, so it is not invented.
  for(let j=0;j<12;j++){
    const y=.55-.098*j;
    for(let i=0;i<6;i++){
      if((j===0||j===6)&&!i)continue;
      const u=.099+i*.168,d=.108+.041*noise(i+j*.771);
      beam(j%3?0x6e6859:0x686053,top(u,y,.007),top(u+d,y,.007),.007,5);
    }
  }
  hit(0,-.34,.357,2.363,.716,.716);
  hit(0,.364,.636,2.364,.679,1.256);
  hit(0,.012,.528,2.366,.573,1.043);
}

export function geographyEntrance(f){
  const {cyl,box,oval}=f;
  // Stone pavers and shaggy grass beside the model, leaving the axial
  // walk and both approaches to the contour table free.
  for(let i=0;i<9;i++){
    const x=(i%2?-.166:.176)+.093*sin(i),y=-8.684+i*.711;
    for(const s of [-1,1]){
      oval(i%3?'tile:#a0957f':'tile:#b2a68d',x+s*.408,y,.001,.491,.301,.027,s*.137);
    }
  }
  for(let i=0;i<13;i++){
    const x=(i%2?1:-1)*(1.314+.259*noise(i*15)),y=-8.566+.476*i;
    tuft(f,x,y,.173+.114*noise(i),i);
  }
  const book=f.child(-2.558,-5.482,.015,.362);
  stoneBook(book);
  for(let i=0;i<12;i++){
    const s=i%2?1:-1,x=(1.357+.224*noise(i))*s,y=-.895+.118*i;
    tuft(book,x,y,.232,i+57);
  }
  for(const [x,y,r,h,s] of [[-4.13,-5.664,.623,.776,1],[-3.659,-4.795,.387,.651,2],[-1.692,-4.55,.434,.481,7],
    [-5.53,-5.195,.894,1.261,8],[4.646,-5.964,.852,1.284,6],[5.762,-4.941,1.003,1.212,5],[3.842,-6.284,.64,.731,9],
    [-6.591,-3.226,.596,.833,6],[-6.462,3.657,.72,.866,2],[6.417,3.316,.572,.831,1]]){
    shrub(f,x,y,r,h,s);
    if(h>.76)f.hit(x,y,h*.379,r*1.647,r*1.568,h*.749);
  }
  for(const [x,y,r] of [[2.433,-6.654,.586],[2.999,-6.094,.416],[3.815,-5.371,.536]]){
    oval('tile:#ad895a',x,y,.164,r,r*.817,r*.642,.474);
    f.hit(x,y,.193,1.604*r,1.23*r,.491);
    tuft(f,x-.467,y+.036,.189,x*4);
  }
  cyl(0x8c9695,-4.758,-4.791,.269,.13,.527,10);
  cyl(M.lamp,-4.758,-4.791,.635,.125,.24,10);
  cyl(M.rail,-4.758,-4.791,.787,.155,.064,10);
  f.hit(-4.758,-4.791,.412,.28,.28,.829);
}

function bamboo(f,angle,h,index){
  const {beam,tri}=f;
  const x=h*.143*cos(angle),y=h*.16*sin(angle);
  const p=t=>[x*t*t,y*t*t,h*t];
  for(let i=0;i<7;i++){
    const a=i/7,b=(i+1)/7,r=.054-i*.004;
    beam(i%2?0x6b7e3b:0x768949,p(a),p(b),r,6);
    beam(0x425c37,p(b-.009),p(b+.004),r+.009,6);
    if(i<3)continue;
    const A=p(b),u=angle+i*2.397;
    const branch=[A[0]+.371*cos(u),A[1]+.371*sin(u),A[2]+.052];
    beam(0x456336,A,branch,.017,5);
    for(let t=0;t<5;t++){
      const a=u+(t-2)*.61,X=cos(a),Y=sin(a);
      const m=[branch[0]+.201*X,branch[1]+.201*Y,branch[2]-.058];
      const b=[branch[0]+.492*X,branch[1]+.487*Y,branch[2]-.281+.124*noise(i*7+t+index)];
      for(const q of [-1,1]){
        const v=[m[0]+q*.056*Y,m[1]-q*.056*X,m[2]-.013];
        tri(leaf[(i+t)%5],branch,v,m);
        tri(leaf[(t+index)%5],v,m,b);
      }
    }
  }
}

function panda(f){
  const {oval,beam,tri}=f,black=0x272c2b,ivory=0xe2ded0;
  oval(black,0,.042,.368,.517,.367,.372);
  oval(ivory,0,-.121,.459,.405,.338,.413);
  oval(black,0,.045,.777,.481,.352,.313);
  for(const s of [-1,1]){
    oval(black,.421*s,-.242,.223,.209,.348,.206,s*.293);
    oval(0x373e39,.447*s,-.504,.254,.145,.12,.153);
    for(let i=0;i<3;i++)oval(0xa69a7d,.448*s+.061*(i-1),-.594,.309,.019,.024,.018);
    oval(black,s*.341,-.217,.68,.181,.237,.237);
    beam(black,[s*.345,-.311,.659],[s*.141,-.482,.839],.128,10);
    oval(black,s*.128,-.475,.842,.113,.119,.122);
    oval(black,s*.291,.014,1.345,.128,.093,.137,.341*s);
  }
  oval(ivory,0,-.122,1.123,.408,.359,.368);
  oval(0xe6dbbd,0,-.408,1.032,.216,.115,.114);
  for(const s of [-1,1]){
    oval(black,.166*s,-.438,1.152,.089,.048,.114,.312*s);
    oval(0x343735,.151*s,-.475,1.148,.053,.034,.055);
    oval(0xe6eee9,.139*s,-.503,1.168,.015,.009,.017);
  }
  oval(0x252926,0,-.512,1.051,.057,.034,.036);
  beam(0x766957,[0,-.533,1.04],[0,-.531,.989],.011,5);
  for(const s of [-1,1])beam(0x534a42,[0,-.522,.979],[.078*s,-.514,.997],.008,5);
  beam(0x708b2c,[-.216,-.495,.792],[.162,-.548,.998],.019,7);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.136;
    tri(0x457834,[.049,-.544,.967],[x-.016,-.552,.941],[x+.131,-.607,.814]);
    tri(0x639649,[.049,-.544,.967],[x+.131,-.607,.814],[x+.061,-.584,.962]);
  }
  f.hit(0,-.121,.727,1.249,1.032,1.457);
}

export function bambooCorner(f){
  f.oval('grass:#647748',-7.944,-1.989,.019,2.083,1.013,.103);
  f.oval('grass:#677944',-8.423,-3.722,.018,1.442,2.693,.091,-.27);
  for(let j=0;j<6;j++){
    const x=-9.494+j*.484,y=-2.569+.184*cos(2*j);
    bamboo(f.child(x,y),j*1.947,2.603+1.191*noise(j+78),j);
    f.hit(x,y,1.299,.204,.205,2.592);
  }
  for(let i=0;i<8;i++)tuft(f,-9.762+i*.469,-1.651+.24*sin(i),.226,i);
  shrub(f,-9.315,-1.803,.518,.697,4);
  panda(f.child(-7.934,-1.721,.108,2.694));
}
