import {matt as M,pi,sin,cos,noise} from './core-parts.js';
import {practice,dance,chorus,recital} from './east-music.js';
import {ceramics} from './east-ceramics.js';

const wood='wood:#bb8353',bone=0xfff6df,umber=0x6d4837,ivory=0xfffbec;
const tones=[
  [0xe6ae83,0xffdb93,0x8b5050,0x5a3545,0x432d39],
  [0xb5ddd6,0xf8e285,0x519c8a,0x316878,0x334c65],
  [0xcbdfea,0xfbdfbf,0x839bc1,0x586497,0x253359],
  [0xffdfad,0xea905e,0xa94c44,0x599374,0x31535d],
  [0xe4ded4,0xfaf7e7,0xa5a49c,0x777572,0x453f42]
];
// Original cut-paper landscapes made of coloured geometry. Each frame is
// placed on a wall or an easel, with no photo, decal or image dependency.
function study(f,w,h,index){
  const [sky,sun,far,hill,ink]=tones[index%tones.length];
  f.box(umber,0,0,0,w+.085,.055,h+.085);
  f.box(bone,0,.031,0,w,.014,h);
  const g=f.child(0,.043);
  const W=w*.855,H=h*.871;
  g.box(sky,0,0,0,W,.012,H);
  g.oval(sun,W*(.081+.217*noise(index)),.011,H*.217,H*.107,.008,H*.107);
  // Profile in the +Y direction, with a second, near ridge.
  for(let i=0;i<2;i++){
    const y=.022+i*.009;
    const ridge=j=>(.034-.199*i+.067*sin((j+index)*1.131)+noise(j-index)*.149)*H;
    for(let j=0;j<7;j++){
      const x=W*(j/7-.5),X=x+W/7;
      g.quad(i?hill:far,[x,y,-H*.494],[x,y,ridge(j)],[X,y,ridge(j+1)],[X,y,-H*.494]);
    }
  }
  for(let j=0;j<4;j++){
    const x=(-.366+.071*j)*W,h=(.21+noise(j+index)*.247)*H;
    g.tri(ink,[x-W*.058,.044,-H*.328],[x,.044,h-H*.328],[x+W*.055,.044,-H*.328]);
    g.box(ink,x,.046,-H*.379,W*.011,.008,H*.173);
  }
  for(let j=0;j<3;j++)g.box(sun,W*(.255-.029*j),.054,-H*(.18+.075*j),W*(.148-.03*j),.008,H*.013);
}
function easel(f,seed,finished){
  const {beam,box,hit,cyl}=f;
  hit(0,0,.849,.855,.757,1.698);
  for(const s of [-1,1])beam(wood,[s*.407,.231,.021],[s*.103,.066,1.788],.031,6);
  beam(wood,[0,-.406,.014],[0,.083,1.538],.035,6);
  box(wood,0,.111,1.234,.071,.067,1.477);
  box(wood,0,.166,.768,.991,.155,.069);
  box(wood,0,.122,1.63,.722,.055,.058);
  if(finished)study(f.child(0,.164,1.192),.647,.741,seed);
  else{
    box(0xd0a777,0,.147,1.206,.717,.043,.838);
    box(ivory,0,.171,1.206,.602,.012,.787);
    for(const s of [-1,1])box(0x515253,s*.21,.192,1.59,.062,.017,.057);
  }
  box(0xe3dbb6,-.231,.266,.844,.392,.146,.024);
  for(let i=0;i<4;i++)cyl([0xcc583e,0xe4af39,0x487f9f,0x336750][i],-.337+i*.071,.289,.867,.029,.019,7);
  cyl(0x3e7772,.331,.225,.908,.069,.237,10,.085);
  for(let i=-1;i<2;i++)beam(umber,[.331,.224,.911],[.331+i*.081,.247,1.116+noise(seed+i)*.127],.01,5);
  const seat=f.child(0,.892);
  seat.cyl(wood,0,0,.501,.253,.091,14);
  seat.hit(0,0,.272,.473,.47,.544,0,2);
  for(let i=0;i<3;i++){
    const a=2*pi*i/3;
    seat.beam(wood,[.23*cos(a),.23*sin(a),.02],[.142*cos(a),.142*sin(a),.476],.027);
  }
}
function plaster(f,kind){
  if(kind===0){
    f.box(bone,0,0,.176,.328,.328,.352,.466);
    f.oval(ivory,0,0,.546,.187,.187,.194);
  }else if(kind===1){
    f.cyl(bone,0,0,.042,.137,.084,20);
    f.cyl(bone,0,0,.166,.138,.176,20,.255);
    f.cyl(bone,0,0,.323,.255,.149,20,.203);
    f.cyl(bone,0,0,.481,.203,.17,20,.092);
    f.cyl(bone,0,0,.657,.092,.192,20,.131);
    f.cyl(bone,0,0,.771,.152,.064,20);
    f.cyl(0x9b907d,0,0,.805,.11,.008,20);
  }else{
    f.cyl(bone,0,0,.261,.215,.522,10,.012);
    f.oval(0xd8794b,.229,.148,.107,.106,.097,.105);
  }
}
function drawing(f,sketch){
  const paint=sketch?4:0;
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const g=f.child(s*(1.856+i*2.289),-1.866+j*3.709-i*.234,0,-s*(i+1)*.137);
      easel(g,sketch?4:i+j,!(i===1&&j==1));
    }
    const shelf=f.child(9.365*s,0,0,s*pi/2);
    shelf.hit(0,0,1.138,11.789,.565,2.276);
    if(!sketch&&s===1)ceramics(shelf);
    else {
      for(let i=0;i<6;i++){
        shelf.box('wood:#976441',-5.831+i*2.327,0,1.136,.096,.53,2.27);
        if(i===5)break;
        for(let j=0;j<3;j++)plaster(shelf.child(-5.493+i*2.328+j*.724,0,.992),j);
        for(let j=0;j<4;j++)shelf.box(j%2?0x8e9fa0:0xc3bdb2,-5.55+i*2.328+j*.531,.033,.288,.484,.456,.342);
      }
      for(const z of [.078,.956,1.98,2.228])shelf.box(wood,0,0,z,11.806,.59,.071);
    }
    study(f.child(5.138*s,-6.962,1.991),2.821,1.791,paint+(s>0?0:1));
  }
  f.solid('wood:#946449',0,-4.918,.444,4.591,1.427,.888);
  f.box(sketch?0x85827b:0x385c63,0,-4.887,.951,4.672,1.483,.136);
  for(let i=-2;i<=2;i++)plaster(f.child(.872*i,-4.967,1.023),(i+4)%3);
}
function gallery(f){
  for(const s of [-1,1]){
    const side=f.child(9.544*s,0,0,s*pi/2);
    side.solid('wall:#f2ebd9',0,0,1.824,14.397,.216,3.648);
    for(let i=-2;i<=2;i++)study(side.child(i*2.791,.106,1.693),2.083,1.536,Math.abs(i+s*2));
    for(let j=0;j<2;j++){
      const v=f.child(s*5.33,2.808-j*5.789,0,-s*.141);
      v.solid('wall:#eee6d5',0,0,1.33,5.55,.213,2.66);
      for(const t of [-1,1]){
        for(const u of [-1,1])study(v.child(u*1.39,t*.109,1.582,t<0?pi:0),1.967,1.473,Math.abs(j*2+t+s+u));
      }
      v.box(0x473d38,0,0,.12,5.651,.56,.24);
    }
    f.solid(shellBlock,s*1.716,.557,.503,.863,.863,1.006);
    plaster(f.child(s*1.716,.557,1.007),s>0?1:0);
  }
  f.box(0x435855,0,-6.986,1.694,6.194,.16,2.418);
  f.sign('风物 · 校园写生展',0,-6.894,1.948,4.345,.484,pi,'#fff1d2');
  f.sign('学生美术作品',0,-6.894,1.313,2.553,.244,pi,'#edd2a9');
}
const shellBlock='tile:#dbd9d2';
export function artRoom(f,j,k){
  for(const y of [-4.814,0,4.817]){
    f.box(0xc6c4bc,0,y,3.496,19.665,.281,.213);
    for(const x of [-7.52,-3.76,0,3.76,7.52]){
      f.box(0x897b6d,x,y,3.366,1.89,.345,.072);
      f.box(M.lamp,x,y,3.313,1.822,.298,.054);
    }
  }
  if(j===0&&k===1)return recital(f);
  if(j===1)return practice(f,k);
  if(j===2)return k?chorus(f):dance(f);
  if(j===3&&k===0)return gallery(f);
  drawing(f,j===3);
}
