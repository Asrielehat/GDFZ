import {matt as M,pi,sin,cos} from './core-parts.js';
const lacquer='metal:#20232c', ebony=0x131a1c, gilt='metal:#bc9856', brass=0xe6bc75;
const seat=0x4e342d,rose=0x823d3c,frame='metal:#536068';

// A 52-white / 36-black key bed, laminated rim, three castors, soundboard,
// folded desk, brass hardware and three pedals. There is no recorded music.
function keyboard(f){
  for(let i=0;i<52;i++){
    const x=(i-25.5)*.02355;
    f.box(0xfff9e9,x,.115,.738,.02282,.181,.043);
    if(i<51&&![1,4].includes(i%7))f.box(0x151619,x+.011775,.082,.771,.0135,.107,.031);
  }
  for(const s of [-1,1])f.box(lacquer,s*.687,.102,.729,.139,.298,.154);
  f.box(lacquer,0,.124,.669,1.46,.19,.075);
  f.box(0x8d3426,0,.039,.751,1.247,.013,.041);
  f.box(gilt,0,.02,.791,1.352,.021,.013);
}
function stool(f){
  f.hit(0,0,.263,.621,.39,.526,0,2);
  f.box(lacquer,0,0,.438,.614,.378,.087);
  f.box(0x383034,0,0,.506,.638,.397,.074);
  for(const s of [-1,1]){
    for(const t of [-1,1])f.box(ebony,s*.259,t*.142,.206,.055,.057,.412);
    f.beam(gilt,[s*.292,0,.414],[s*.368,0,.414],.036);
  }
}
function piano(f,upright=false){
  keyboard(f);
  stool(f.child(0,.651));
  f.box(lacquer,0,-.023,.822,1.47,.052,.102);
  f.box(gilt,0,.007,.827,.23,.007,.034);
  for(let i=-1;i<2;i++)f.box(gilt,i*.076,.091,.084,.046,.221,.03);
  f.box(lacquer,0,-.06,.102,.299,.141,.104);
  if(upright){
    f.solid(lacquer,0,-.235,.636,1.536,.447,1.272);
    f.box(ebony,0,-.209,1.292,1.618,.533,.054);
    f.box(lacquer,0,.024,.95,1.285,.032,.18);
    f.box(gilt,0,.043,.864,1.289,.031,.015);
    for(const s of [-1,1])f.box(lacquer,s*.696,.146,.329,.083,.073,.661);
    f.hit(0,.105,.676,1.454,.226,.134);
    return;
  }
  const path=[[-.748,0],[.748,0],[.748,-1.826],[.711,-2.017],[.624,-2.131],
    [.42,-2.207],[.23,-2.199],[.063,-2.127],[-.073,-1.983],[-.161,-1.761],
    [-.23,-1.523],[-.298,-1.341],[-.442,-1.17],[-.608,-1.023],[-.718,-.876],[-.748,-.716]];
  const tip=(x,y)=>1.013+(.75-x)*.379-.022*y;
  const c=[.133,-1.02];
  for(let i=0;i<path.length;i++){
    const a=path[i],b=path[(i+1)%path.length];
    f.quad(lacquer,[...b,.652],[...a,.652],[...a,.968],[...b,.968]);
    f.quad(lacquer,[...a,.652],[...b,.652],[...b,.968],[...a,.968]);
    f.tri('wood:#b4894e',[...b,.832],[...a,.832],[...c,.832]);
    f.tri(lacquer,[...b,tip(...b)],[...a,tip(...a)],[...c,tip(...c)]);
    f.tri(0x483631,[...a,tip(...a)-.022],[...b,tip(...b)-.022],[...c,tip(...c)-.022]);
    f.beam(lacquer,[...a,tip(...a)-.01],[...b,tip(...b)-.01],.024);
    f.beam(gilt,[...a,.974],[...b,.974],.008);
  }
  for(let i=0;i<19;i++){
    const x=(i-9)*.071;
    const length=Math.min(2,1.632+x*1.271);
    f.beam(i%4===0?brass:0xd4bf93,[x,-.141,.864],[x,-length,.846],i%4===0?.019:.005,5);
  }
  f.beam(ebony,[-.46,-.925,.898],[-.653,-.681,tip(-.653,-.681)],.023);
  f.box(ebony,0,-.205,1.006,.829,.036,.288);
  f.box(ebony,0,-.164,.876,.83,.096,.032);
  for(const s of [-1,1])f.box(lacquer,s*.104,-.053,.393,.053,.057,.562);
  for(const [x,y] of [[-.632,-.097],[.646,-.099],[.39,-2.045]]){
    f.cyl(lacquer,x,y,.35,.043,.596,8,.076);
    f.cyl(gilt,x,y,.092,.055,.046,10);
    f.beam(gilt,[x-.036,y,.04],[x+.036,y,.04],.045);
    f.hit(x,y,.31,.131,.148,.62);
  }
  f.hit(0,-.458,1.023,1.536,1.335,.814);
  f.hit(.306,-1.644,1.011,.888,1.027,.794);
}

function musicDesk(f,page){
  f.hit(0,0,.596,.441,.257,1.192);
  f.cyl(frame,0,0,.565,.017,1.085,6);
  for(let i=0;i<3;i++){
    const a=i*2*pi/3;
    f.beam(frame,[0,0,.2],[.238*cos(a),.238*sin(a),.023],.018,6);
  }
  f.box(0x25323a,0,0,1.123,.539,.043,.332);
  f.box(0x26333c,0,-.04,.974,.561,.106,.035);
  if(page)for(const s of [-1,1]){
    f.box(0xfff5da,.119*s,-.029,1.124,.236,.012,.291,s*.034);
    // Short registration rules only. No notes, melody or score.
    f.box(0xadb1a8,.119*s,-.044,1.231,.109,.006,.007);
  }
}
function chair(f,colour){
  f.hit(0,0,.266,.521,.518,.524,0,2);
  for(const s of [-1,1]){
    f.box(frame,s*.21,0,.438,.04,.509,.056);
    f.box(frame,s*.209,-.212,.217,.035,.036,.435);
    f.beam(frame,[s*.21,.164,.022],[s*.21,.265,.839],.022,6);
  }
  f.box(colour,0,0,.465,.472,.444,.062);
  f.box(colour,0,.243,.786,.479,.058,.257);
  f.hit(0,.235,.701,.462,.063,.416);
}
export function practice(f,section){
  piano(f.child(2.253,-3.6,0,.637));
  f.box(0x4f5253,0,-7.169,1.773,5.856,.097,1.962);
  f.box(0x254642,0,-7.091,1.773,5.76,.079,1.852);
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
    f.box(0x9fae99,0,-7.046,2.36-.557*i-.066*j,5.391,.008,.01);
  }
  f.box(M.metal,0,-6.993,.789,5.93,.18,.047);
  for(let s of [-1,1]){
    for(let i=0;i<3;i++){
      const y=-4.517+3.712*i;
      const g=f.child(9.22*s,y,0,s*pi/2);
      if(i===1||!section)piano(g,true);
      else{
        g.solid('wood:#9e6549',0,0,.875,2.6,.569,1.75);
        for(let j=-2;j<=2;j++)g.box(0xb8855d,j*.498,.305,.875,.464,.058,1.56);
      }
    }
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const x=s*(1.02+1.758*j),y=-.074+1.952*i-.937*(j/3)**2,a=s*.152*j;
      const g=f.child(x,y,0,-a);
      chair(g,section?0x39566b:0x91524b);
      musicDesk(g.child(0,-.719),!!((i+j)%3));
    }
  }
  musicDesk(f.child(-.816,-2.763,0,pi),true);
}
export function chorus(f){
  for(let i=0;i<4;i++){
    const z=.195*(i+1);
    for(const s of [-1,1]){
      const g=f.child(s*4.093,-1.865-i*1.042,0,s*.104);
      g.slab('wood:#b97a47',0,0,z,6.931,1.061,z+.034);
      g.box(0xf4d9a3,0,.498,z+.005,6.954,.073,.01);
      for(let j=-2;j<3;j++)g.box(0x785736,j*1.304,.538,z-.111,.04,.032,.153);
    }
  }
  for(let s of [-1,1])for(let i=0;i<2;i++)musicDesk(f.child(s*(2.45+2.945*i),-1+i*.32,0,s*.13),true);
  piano(f.child(-5.93,2.98,0,-pi*.573));
  f.slab('wood:#a56646',1.534,2.457,.157,1.848,1.422,.168);
  musicDesk(f.child(1.534,1.95,.159,pi),true);
}
export function dance(f){
  // Flush wall mirrors from the material library use a cool sky response.
  for(let i=0;i<9;i++){
    const x=(i-4)*1.984;
    f.box('window:#aac2be',x,-7.036,1.586,1.965,.123,2.71);
    f.box(M.metal,x+.988,-6.97,1.586,.026,.076,2.721);
  }
  f.hit(0,-7,1.562,17.891,.153,2.744);
  for(const s of [-1,1]){
    const g=f.child(s*9.34,0,0,-s*pi/2);
    for(let i=-3;i<=3;i++){
      g.box(M.metal,i*1.934,-.132,.495,.055,.043,1.037);
      g.box(M.metal,i*1.934,-.132,.046,.101,.542,.083);
    }
    for(const z of [.813,1.012])g.beam('wood:#d5a26d',[-6.34,-.132,z],[6.34,-.132,z],.034);
    g.hit(0,-.132,.638,12.73,.146,1.067);
    g.solid(0x30363b,5.93,.116,1.967,.837,.305,1.177);
    for(const dz of [0,.714])g.box(0x254047,0,.389,.974+dz,12.3,.072,.074);
  }
  for(let i=-2;i<=2;i++)f.box(0xba844e,0,i*2.497,.004,17.927,.023,.007);
}
export function recital(f){
  f.slab('wood:#ad6748',0,-5.226,.54,18.973,4.062,.551);
  for(const s of [-1,1])for(let i=0;i<2;i++){
    f.slab('wood:#b6855a',s*7.703,-2.647-i*.365,(i+1)*.18,1.911,.397,.19);
  }
  f.solid(0x603d31,0,-7.08,1.811,18.977,.194,3.63);
  f.box(0x1a2a35,0,-6.914,1.968,7.41,.185,2.916);
  f.box(0x234b64,0,-6.811,1.975,7.158,.063,2.739);
  f.sign('广州大学附属中学',0,-6.762,2.513,4.764,.444,pi,'#f3deb4');
  f.sign('艺术楼  ·  多功能会议室',0,-6.762,1.801,4.394,.253,pi,'#e7ede9');
  for(const s of [-1,1]){
    for(let i=0;i<18;i++){
      f.cyl(i%2?0x91372d:0x702a2a,s*(3.999+.298*i),-6.785,2.038,.204,3.14,8,.166);
    }
    f.solid(0x202e38,8.54*s,-4.621,1.19,.758,.635,1.3);
    for(let i=0;i<5;i++)f.box(0x4d5256,8.54*s,-4.295,.877+.146*i,.659,.02,.065);
  }
  f.solid('wood:#753e2c',-5.499,-4.293,1.09,.96,.713,1.102);
  f.box(0x553226,-5.499,-4.293,1.661,1.136,.788,.079);
  f.beam(ebony,[-5.51,-4.162,1.69],[-5.47,-4.3,1.931],.014);
  for(let i=0;i<7;i++){
    const y=-.911+i*1.136;
    for(const s of [-1,1])for(let j=0;j<9;j++){
      const x=s*(1.386+.806*j);
      f.box(i%3?rose:0x89403d,x,y+.206,.694,.683,.163,.68);
      f.box(rose,x,y-.081,.453,.673,.474,.123);
      f.box(0xAD704E,x+.377,y-.022,.634,.073,.493,.065);
      f.box(0x393533,x,y+.063,.207,.199,.187,.418);
      f.box(0x444244,x,y,.051,.417,.363,.105);
    }
    for(const s of [-1,1])f.hit(s*4.659,y,.527,7.287,.572,1.054);
  }
}
