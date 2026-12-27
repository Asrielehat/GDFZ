import {local,paint as C,sides,PI} from './life-frame.js';
import {wall,brick,red,tile,stone,frame,dark,cap,timber,windows,gallery} from './residential-face.js';

// The event map locates 学子亭 on the approach between the two student
// blocks. Tree cover hides its construction. This octagonal timber pavilion
// is an interpretation with an accessible platform and a swept tiled roof.
function tiledRoof(k,g){
  const {pos,beam}=g;
  const cornice=0x824534,tileA=0x415a60,tileB=0x476568,bronze='metal:#b89962';
  const phi=PI/4,point=(i,t,r,z,lift=0)=>{
    const a=(i-.5)*phi,b=a+phi;
    return [(Math.cos(a)*(1-t)+Math.cos(b)*t)*r,
      (Math.sin(a)*(1-t)+Math.sin(b)*t)*r,z+lift*Math.abs(2*t-1)**3];
  };
  const surface=(m,a,b,c,d)=>{
    const v=pos(...a),w=pos(...b),x=pos(...c),y=pos(...d);
    k.tri(m,v,w,x);k.tri(m,v,x,y);
  };
  const rows=[[4.428,3.381,.364],[3.113,3.579,.164],[1.913,3.954,.047],
    [.928,4.469,.024],[.166,5.261,0]];
  for(let i=0;i<8;i++){
    for(let j=1;j<rows.length;j++){
      const p=t=>point(i,t,...rows[j-1]),q=t=>point(i,t,...rows[j]);
      for(let b=0;b<8;b++){
        const u=b/8,v=(b+1)/8;
        surface((b+i)%2?tileA:tileB,p(u),p(v),q(v),q(u));
        if(b%2===0||j===1)beam(b===0?0x668287:0x516e72,p(u),q(u),b===0?.086:.032,6);
        if(j===1){
          beam(cornice,p(u),p(v),.084,7);
          const lower=t=>point(i,t,4.38,3.232,.354);
          surface(cornice,lower(u),lower(v),p(v),p(u));
        }
      }
      beam(timber,p(.5).map((v,l)=>l===2?v-.125:v),q(.5).map((v,l)=>l===2?v-.125:v),.095);
    }
    const e=point(i,0,...rows[0]),r=point(i,0,4.765,3.968,.01);
    beam(0x536c72,e,r,.081,7);
    beam(bronze,[r[0],r[1],3.969],[r[0],r[1],4.094],.072);
  }
  g.disc(bronze,0,0,5.267,.228,.146,12,.153);
  g.oval(0xd2b16b,0,0,5.482,.132,.132,.198);
  g.disc(bronze,0,0,5.694,.064,.169,9,.014);
  g.disc(0x995f44,0,0,4.811,.382,.141,12,.214);
  g.disc(dark,0,0,4.374,.024,.826,7);
  g.disc(C.lamp,0,0,3.819,.269,.369,8,.213);
  for(const h of [3.631,4.017])g.disc(0x583c2c,0,0,h,.287,.061,8);
}

export function pavilion(k){
  const g=local(k,104,10.81);
  // Extend the students' east-west avenue from its old dead end into the
  // crossing beside the arts building. Keep the original lamp at y=9.
  k.box(stone,78.687,5,.047,6.752,4.998,.094);
  k.surface(75.311,2.501,82.063,7.499,.094);
  const {box,beam,solid,sign}=g;
  // One step above the east-west avenue, no rail across the four entrances.
  const R=4.011;
  g.disc(0xadaba2,0,0,.084,R,.164,8);
  g.disc(0xe4e0cf,0,0,.168,R-.062,.075,8);
  for(let j=0;j<4;j++)g.floor(0,0,2*(R-.07)*Math.cos(PI/8),2*(R-.07)*Math.sin(PI/8),.2055,j*PI/4+PI/8);
  for(let j=0;j<8;j++){
    const a=j*PI/4,c=Math.cos(a),s=Math.sin(a);
    const loc=(u,v,z)=>[u*c-v*s,u*s+v*c,z];
    const pillar=loc(2.993,-1.24,0);
    const [x,y]=pillar;
    solid(0x97543a,x,y,1.684,.236,.236,2.946,a);
    g.disc(0xbbb7a7,x,y,.429,.251,.447,8,.208);
    g.disc(0x62392d,x,y,.683,.18,.092,8);
    const band=(m,u,v,z,w,d,h)=>box(m,...loc(u,v,z),w,d,h,a);
    band(timber,2.993,0,3.023,.24,2.559,.294);
    band(0xc68a57,2.993,0,3.169,.264,2.561,.058);
    for(const t of sides){
      beam(0x7f4333,loc(2.993,t*1.23,2.496),loc(2.993,t*.687,2.928),.079,6);
      band(0xb37448,2.993,1.143*t,2.872,.281,.42,.177);
    }
    beam(0x864936,loc(2.993,-1.239,3.184),loc(4.019,-1.664,3.523),.101);
    if(j%2===1){
      const [u,v]=loc(2.807,0,0);
      g.block(u,v,.539,2.173,.187,.666,a,2);
      for(let q=-2;q<=2;q++)band(timber,2.807+.109*q,0,.642,.097,2.218,.081);
      for(const t of sides)band(0x744432,2.813,t*.837,.401,.324,.12,.397);
      band(0x894a32,3.003,0,1.013,.124,2.371,.122);
      for(let q=-4;q<=4;q++)band(0xb17743,2.992,.223*q,.83,.049,.054,.287);
      g.block(...loc(3.004,0,0).slice(0,2),.095,2.369,.665,1.038,a,2);
    }
  }
  // The octagonal cylinder has vertices on axes. Corner posts are inset.
  box(0xbc8753,0,-3.161,2.949,1.911,.114,.611);
  box(0x65402e,0,-3.227,2.953,1.824,.077,.539);
  sign('学 子 亭',0,-3.282,2.951,1.422,.403,0,'#ffe6aa');
  tiledRoof(k,g);
  k.stop('学子亭',104,4.1,0,.072,.08);
}

// Current global extent x=174.5..183.5, y=-3.75..15.75. The original solid
// closed the avenue. Keep the east-west axis open under the three upper bays.
export function link(k){
  const g=local(k,179,6,-PI/2);
  const {box,solid,sign,beam}=g;
  const levels=[3.828,7.528,11.228],top=14.928;
  solid(wall,0,1.09,(3.828+top)/2,19.151,6.484,top-3.828);
  for(const z of [...levels,top]){
    solid(tile,0,0,z-.134,19.5,9,.268,0,1);
    box(C.trim,0,0,z-.278,19.542,9.086,.057);
  }
  gallery(local(k,176.85,6,-PI/2),19.186,4,levels,2.207,true);
  windows(local(k,183.333,6,PI/2),19.15,4,levels,0);
  for(const t of sides){
    solid(wall,9.479*t,-3.196,(3.828+top)/2,.191,2.118,top-3.828);
    windows(local(k,179,6-9.574*t,t>0?0:PI),8.593,2,levels,2,true);
    // Glazed communal rooms flank the path. The original road spans y=2.5..7.5.
    const x=t<0?-6.338:7.079,w=t<0?6.41:4.918;
    solid(wall,x,.878,1.826,w,6.242,3.459);
    box(brick,x,-2.274,1.858,w,.208,3.431);
    for(const u of sides){
      box('window:#466875',x+u*w*.211,-2.384,1.816,w*.398,.143,1.958);
      box(cap,x+u*w*.211,-2.479,1.816,.087,.089,1.982);
      box(C.trim,x+u*w*.211,-2.51,.795,w*.431,.389,.129);
    }
    for(const u of [-9.496,-3.122,4.591,9.416]){
      solid(red,u,t*3.942,1.841,.551,.614,3.531);
      box(C.trim,u,t*3.942,.358,.669,.709,.497);
      box(C.trim,u,t*3.942,3.222,.729,.736,.222);
    }
    box(frame,0,t*3.879,3.389,19.413,.611,.307);
    box(C.lamp,.744,2.71*t,3.474,3.885,.276,.122);
    box(brick,0,4.462*t,15.344,19.692,.221,.891);
    box(C.trim,0,4.462*t,15.84,19.741,.323,.139);
    box(brick,t*9.699,0,15.344,.214,8.755,.891);
    box(C.trim,t*9.699,0,15.828,.304,8.764,.135);
  }
  solid(stone,.842,0,.059,7.447,9.108,.118,0,1);
  box(0x72513b,.85,-4.636,3.019,5.66,.205,.879);
  sign('学 生 公 寓',.85,-4.761,3.037,3.459,.506,0,'#fff2d6');
  // Return towards the corner of block B, stopping short of its apartment
  // walls. A covered footpath remains available on the lower level.
  const side=local(k,171.112,15.811);
  side.solid(stone,0,0,.062,6.892,4.081,.124,0,1);
  for(const s of sides){
    side.solid(brick,2.97*s,1.647,1.721,.284,.316,3.224);
    side.beam(cap,[s*2.972,1.657,2.35],[s*2.972,-1.736,3.413],.061);
  }
  side.box(C.trim,0,0,3.454,6.935,4.227,.159);
  side.box(red,0,0,3.589,6.971,4.256,.139);
  for(const s of sides)side.box(C.daylight,s*2.249,0,3.316,.161,2.625,.106);
}
