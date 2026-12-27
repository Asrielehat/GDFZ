import {frame,matt as M,pi,tau,sin,cos,noise,bush} from './core-parts.js';
import {bench} from './grounds.js';
import {pavilion} from './east-pavilion.js';
const ponds=[[52,12,6],[56,20,5],[55,25,6],[50,31,5]];
const stone='tile:#c4baa3',slate='wall:#807b6e',oak='wood:#905935',iron='metal:#5c5141';
function path(f,points,width,z=.088){
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[u,v]=points[i];
    const len=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x);
    const g=f.child((u+x)/2,(y+v)/2,0,a);
    const h=z+.0009*(i%3);
    g.slab('paving:#d2c6ab',0,0,h,len+.388,width,.104);
    for(const s of [-1,1])g.box(0xad9e84,0,s*(width*.5-.114),h+.003,len+.226,.121,.006);
    if(i!==points.length-1)f.cyl('paving:#d3c5a9',u,v,z-.041,width/2,.081,24);
  }
}
function footbridge(f){
  const g=f.child(46,21.5);
  const elevation=i=>.189+.62*(1-((i-8.5)/8.5)**2);
  for(let i=0;i<18;i++){
    const h=elevation(i);
    g.slab('wood:#ac764d',i+.5,0,h,1.0008,2.768,.171);
    for(let j=0;j<5;j++)g.box(0x74533d,i+.086+j*.2,0,h+.003,.01,2.704,.006);
    for(const s of [-1,1]){
      g.box(slate,i+.5,s*1.324,h-.088,1.049,.161,.228);
      if(i%3===0||i===17){
        g.box(slate,i+.354,s*.949,(h-.24)/2,.326,.312,h+.24);
        g.box(stone,i+.354,s*.949,h-.216,.496,.485,.14);
      }
    }
  }
  for(const s of [-1,1]){
    const y=s*1.256;
    for(let j=0;j<=18;j++){
      const x=Math.max(.099,Math.min(17.9,j)),h=elevation(Math.max(0,j-1));
      g.box(oak,x,y,h+.548,.137,.16,1.125);
      g.box(0x5b4533,x,y,h+1.131,.187,.214,.07);
      if(j%3===0){
        g.box(iron,x,y,h+1.23,.184,.196,.223);
        g.box(M.lamp,x,y,h+1.243,.171,.204,.129);
        g.box(iron,x,y,h+1.362,.25,.26,.047);
      }
      if(j===18)continue;
      const t=elevation(j);
      for(const z of [.26,.669,1.062])g.beam(oak,[x,y,h+z],[j+1,y,t+z],z===1.062?.063:.038);
      for(let b=1;b<4;b++)g.box(oak,j+.25*b,y,.462+h+(t-h)*b*.25,.039,.052,.423);
      g.hit(j+.5,y,t+.565,1.02,.142,1.156);
    }
  }
  return elevation(8);
}
function lily(f,x,y,i){
  const g=f.child(x,y,.112,noise(i)*tau);
  for(let j=0;j<4;j++){
    const a=j*2.34,r=.065+.27*noise(i*131+j+4);
    g.oval([0x467e46,0x75a23d,0x76a954,0x377442][j],r*cos(a),r*sin(a),.008*j,.238,.147,.015,a);
  }
  if(i%3)return;
  for(let j=0;j<8;j++){
    const a=tau*j/8;
    g.oval(j%2?0xe9acc6:0xffe3ee,.073*cos(a),.073*sin(a),.116+.024*(j%2),.105,.067,.068,a);
  }
  g.cyl(0xffd36d,0,0,.174,.057,.044,8);
}
// Small warm-coloured fish at the surface are decorative geometry. No
// steering, AI, networking or additional characters.
function koi(f,x,y,a,i){
  const g=f.child(x,y,.083,a),orange=i%2?0xe67741:0xefac40;
  g.oval(i%3?0xefdfba:orange,0,0,.005,.228,.067,.049);
  g.oval(orange,.102,.007,.037,.068,.045,.017);
  g.oval(orange,-.042,-.009,.046,.046,.037,.014);
  for(const s of [-1,1]){
    g.oval(0xeec39b,-.215,s*.033,.024,.076,.02,.01,-.537*s);
    g.oval(orange,.061,s*.073,.019,.061,.018,.01,-.577*s);
    g.oval(0x493621,.165,s*.034,.036,.012,.009,.01);
  }
}
function banks(f){
  let count=1;
  for(const p of ponds){
    const [x,y,r]=p,n=Math.ceil(tau*r/.618);
    for(let i=0;i<n;i++){
      const a=tau*i/n,u=x+cos(a)*r,v=y+sin(a)*r;
      if(ponds.some(q=>q!==p&&Math.hypot(u-q[0],v-q[1])<q[2]-.1))continue;
      const bridge=Math.abs(v-21.5)<1.68;
      if(bridge||u>53&&Math.abs(v-12.42)<1.41)continue;
      const rnd=()=>noise(++count);
      const h=.203+rnd()*.205;
      const g=f.child(u,v,0,a+pi*.5);
      const c=[0x9c9684,0x9b906f,0x777562,0xb6ac91][count%4];
      g.oval(c,0,0,h*.28,.431+.125*rnd(),.33+.138*rnd(),h*.673,.36*(rnd()-.5));
      g.hit(0,0,h*.38,.576,.496,h*.86);
      if(i%3===0){
        for(let j=0;j<7;j++){
          const w=rnd()*.39-.194,t=rnd()*.42+.33;
          g.beam(0x629047,[w,.122,.119],[w+.1*cos(j),.07+.176*sin(j),t],.024,5);
          if(j%3===2)g.cyl(0x856e3d,w+.098*cos(j),.07+.176*sin(j),t,.036,.169,6);
        }
      }
      if(y!==12&&i%5===0)lily(f,u-cos(a)*1.25,v-sin(a)*1.25,count);
    }
  }
  for(let j=0;j<29;j++){
    const [cx,cy,r]=ponds[j%4],a=2.4*j+.3,t=.39*r+noise(j+771)*r*.29;
    const x=cx+t*cos(a),y=cy+t*sin(a);
    if(Math.abs(y-21.5)>1.48&&Math.hypot(x-53.29,y-12.42)>4)koi(f,x,y,a+pi/2,j);
  }
}
function swing(f){
  // A pair of empty suspended timber seats at the edge of the garden.
  for(const s of [-1,1]){
    for(const v of [-1,1])f.beam(iron,[s*2.379,v*1.02,.01],[s*2.379,0,2.898],.071);
    f.box(iron,s*2.379,0,.935,.121,1.418,.101);
    f.hit(s*2.379,0,1.503,.193,2.063,3.006);
    const g=f.child(s*1.08,0);
    for(const w of [-1,1]){
      g.beam(iron,[w*.591,0,2.875],[w*.46,.014,.551],.018);
      g.cyl(0xd99f4d,w*.46,0,.627,.039,.229);
    }
    g.solid(oak,0,0,.479,1.082,.374,.073,0,2);
  }
  f.beam(iron,[-2.551,0,2.884],[2.551,0,2.884],.094);
}
export function eastGarden(k,trees){
  k.group('思源苑 · 水岸、拱桥与步道');
  for(let i=100;i<=103;i++)k.pond(i,.119);
  const f=frame(k);
  banks(f);
  const h=footbridge(f);
  path(f,[[17.05,1.48],[37.7,1.48],[45.6,1.44],[53,1.849],[59.1,4.163],[63.4,8.192],
    [64.848,16.754],[64.724,24.515],[61.278,32.981],[58.345,37.5],[54.584,39.438],[47.54,39.78],[43.718,35.669],
    [43.21,30.082],[44.274,26.81],[45.484,21.51],[43.945,15.22],[41.94,9.632],[37.7,1.48]],2.42);
  path(f,[[64.38,21.49],[70.499,22.636],[77.48,24.24]],2.036,.099);
  path(f,[[45.599,21.49],[41.53,18.179],[35.861,8.785],[27,5.787],[15.844,7.628]],2.27,.102);
  path(f,[[52.118,39.39],[57.885,49.192],[56.5,59.426]],2.298,.104);
  f.slab(stone,45,21.5,.135,2.19,3.465,.139);
  f.slab(stone,64.647,21.5,.133,1.816,3.488,.133);
  const head=f.child(42.246,4.531,0,-.31);
  head.solid(slate,0,0,.436,3.741,.501,.872);
  head.box(stone,0,0,.931,3.82,.585,.128);
  head.sign('思 源 苑',0,-.259,.51,2.242,.528,0,'#ffe4a8');
  const rests=[[65.94,11.77,-pi/2],[65.697,26.472,-1.16],[42.118,16.08,1.324],[48.21,41.778,.083],[57.527,2.08,pi+.35]];
  for(const [x,y,a] of rests)bench(k,x,y,a);
  swing(f.child(70.57,13.071,0,.182));
  k.group('思源苑 · 紫荆与花境');
  const addTree=(x,y,i,garden=true)=>{
    const r=3.311+1.417*noise(i+404),h=7.61+1.232*noise(i+211);
    const kind=garden?4:i%2;
    trees.push({x,y,r,h,kind,seed:noise(i+33),a:tau*noise(i+799),base:0,external:false});
    k.block(x-.233,y-.233,x+.233,y+.233,0,h*.426);
  };
  const places=[[38.77,9.65],[38.77,16.58],[42.458,26.39],[43.245,7.85],[47.844,4.294],[53.7,-.42],
    [60.2,8.18],[61.8,13.85],[66.971,17.2],[66.4,31.663],[60.617,37.99],[53.229,36.849],
    [48.372,42.61],[44.728,42.952],[52.67,49.591],[69.451,7.264],[70.661,28.618],[71.567,34.987],
    [62.051,43.894],[75.941,45.716],[89.027,32.72],[86.41,19.616],[95.68,8.5],[64.887,-4.02],
    [54.335,-4.639],[45.134,-5.33],[82.84,-12.835],[88.367,-17.881],[92.885,-17.387],[98.151,-4.976]];
  places.forEach(([x,y],i)=>addTree(x,y,i,i<18&&i%4!==1));
  for(const [x,y,a] of [[49.023,-.568,0],[58.326,1.02,.291],[67.229,27.3,1.921],[43.899,13.55,1.18],[55.946,42.638,-.82]]){
    bush(f,x,y,0,3.7,.86,.571,x,a);
    for(let i=0;i<20;i++){
      const s=(noise(i+3*x)-.5)*3.74;
      f.oval(i%2?0xd8638f:0xf0c5ad,x+s*cos(a),y+s*sin(a),.579+.051*noise(i),.069,.091,.064);
    }
  }
  pavilion(k);
  k.stop('思源苑',45.154,21.53,pi/2+.351,.135,-.037);
  k.stop('观鱼台',54.55,21.51,pi+.395,h,-.079);
}
