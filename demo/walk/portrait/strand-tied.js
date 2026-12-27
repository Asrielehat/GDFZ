import {TAU,add,sub,scale,cross,unit,smooth,shade,spline} from './surface.js';
import {blend} from './rig.js';
import {sides,flow,follow} from './strand-surface.js';

const {cos,sin,PI}=Math;

function topknot(h,c,paint){
  h.oval([0,1857,-107],[77,32,72],0x9a3852,18,10);
  const center=[-5,1904,-121];
  h.oval(center,[83,65,77],shade(c,.87),22,14);
  // Turn each coil by a little more than a right angle between base and top.
  for(let j=0;j<9;j++){
    const angle=TAU*j/9;
    const path=Array.from({length:13},(_,i)=>{
      const t=i/12,b=sin(PI*t);
      const a=angle+2.12*t+.22*sin(2*PI*t);
      const f=(22+66*b)*(.93+.04*sin(2*a));
      return [center[0]+f*sin(a),center[1]-60*cos(PI*t)+5*b*sin(a),center[2]+.91*f*cos(a),
        5.3+24.1*b,4.1+11.8*b];
    });
    h.sweep(path,(p,a)=>paint(p[1]-161,cos(a),j,.67+.39*sin(a),1+.134*sin(j),.57),
      8,2,[sin(angle),0,cos(angle)]);
  }
  h.sweep([[-63,1862,-45,6,4],[-94,1891,-76,5,2],[-92,1948,-131,2.7,2],
    [-41,1964,-148,.6,.6]],(p,a)=>paint(p[1],cos(a),.24,.93,1.18),6,4,[-1,0,1]);
}

function doubleBraid(h,c,paint,bag){
  for(const s of sides){
    const anchor=bag?17:0;
    const line=[[s*116,1575,-111],[s*164,1528,-48],[s*176,1487,43],
      [s*166,1444,111+anchor],[s*148,1401,154+anchor],[s*134,1342,159+anchor],
      [s*142,1277,147+anchor],[s*133,1218,151+anchor]];
    const count=83;
    // Obtain a local braid frame by fitting the tangent at the current
    // sample. A phase-shifted figure of eight gives a real over/under plait.
    const stations=Array.from({length:count},(_,i)=>{
      const t=i/(count-1);
      const p=spline(line,t),a=unit(sub(spline(line,t+.012),spline(line,t-.012)));
      const back=unit(cross([1,0,0],a));
      return [p,back,unit(cross(a,back)),t];
    });
    for(let j=0;j<3;j++){
      const path=stations.map(([p,b,d,t])=>{
        const angle=TAU*(3.78*t+.416*t*t+j/3);
        const radius=1-.395*t;
        const twist=.41+.32*sin(7.24*t+s);
        const width=22.1*radius*sin(angle),depth=12.9*radius*sin(2*angle);
        const x=s*(width*cos(twist)+depth*sin(twist)),z=depth*cos(twist)-width*sin(twist);
        const center=add(p,add(scale(b,z),scale(d,x)));
        return [...center,19.3*radius,15.8*radius];
      });
      h.sweep(path,(p,a,t)=>paint(p[1],cos(a),j+s*3,.826+.354*sin(a),.92+j*.145,.49),
        10,1,[0,.71,.73],follow);
    }
    const [x,y,z]=line.at(-1);
    h.oval([x,y,z],[28.3,13,23.4],0xa92e4d,16,9,null,follow);
    h.oval([x,y+7,z],[28.7,3.6,22.4],0xe99585,14,6,null,follow);
    h.oval([x+s*9,y,z+22],[7,7,5],0xffd889,10,6,null,follow);
    for(let j=-1;j<=1;j++){
      const path=[[x+j*5,y+4,z,8,8,.04],[x+j*11,y-19,z+j*4,12,11,.14],
        [x+j*16-s*4,y-44,z+5+j*5,12,9,.26],
        [x+j*17-s*15,y-68,z+12,8.1,6,.34],
        [x+j*18-s*19,y-82+j*9,z+18,.74,.74,.42]];
      flow(h,paint,path,j+.8,{n:8,steps:3,gain:.99+.084*j});
    }
  }
}

// Produce a spread, tapered tail in a moving local frame. Each outer lock
// has its own angular offset, hem length and tip direction. Keeping the
// longitudinal parameter common prevents roots from floating off the core.
function tail(h,paint,path,opt){
  const {axis,drape,side}=opt;
  const n=38;
  const frames=Array.from({length:n+1},(_,i)=>{
    const t=i/n;
    const [x,y,z,w,d]=spline(path,t);
    const tangent=unit(sub(spline(path,t+.005).slice(0,3),spline(path,t-.005)));
    const normal=unit(cross(axis,tangent)),width=unit(cross(tangent,normal));
    return [[x,y,z],width,normal,w,d];
  });
  function place([p,u,v,w,d],a,h,spread=0,down=0,bend=0){
    const S=(w+h+spread)*cos(a)+bend,U=(d+h+spread*.71)*sin(a);
    return [p[0]+u[0]*S+v[0]*U,p[1]+u[1]*S+v[1]*U-down,p[2]+u[2]*S+v[2]*U];
  }
  h.grid(24,n,(u,t,i,j)=>{
    const a=TAU*u,q=sin(a*7-.93*t);
    const p=place(frames[j],a,1.28*q*sin(t*PI));
    return [p,paint(p[1],q,a*.16,.91,.85,.68),drape];
  },{loop:true,flip:true,caps:true});
  const count=11;
  for(let k=0;k<count;k++){
    const seed=1.76*k+.8,angle=TAU*k/count-.34;
    const fine=k===0||k===5||k===8;
    const reach=(fine?14:37)+26*sin(seed*3.68);
    h.grid(8,n,(u,t,i,j)=>{
      const a=TAU*u,s=-cos(a),c=sin(a),end=smooth(.654,1,t);
      const fade=smooth(.71,1,t);
      const shift=.29*sin(t*5.47+seed*.17)+.296*t;
      const breadth=.009+(.35+.11*cos(seed))*(1-fade)*(fine?.48:1);
      const layer=sin(PI*t)**.5;
      const depth=c*(.63+(fine?3.1:5.91)*layer)+2.6*layer+(fine?8*end:0);
      const spread=(16+13*sin(seed))*(1+.22*sin(seed*4))*end;
      const bend=(side?16:28)*sin(seed+1)*fade;
      const p=place(frames[j],angle+shift+s*breadth,depth,spread,reach*end,bend);
      return [p,paint(p[1],s,seed,.87+.21*c,1+.17*cos(seed),.89),drape];
    },{loop:true,flip:true,caps:true});
  }
}

function pony(h,paint,cut,bag){
  const high=cut===3,side=cut===9;
  const end=bag?-413:-281;
  const path=high?
    [[5,1841,-122,22,25],[25,1908,-178,45,39],[72,1914,-229,65,46],
      [117,1834,-271,74,59],[127,1716,-297,69,55],[112,1586,bag?-349:-287,61,47],
      [91,1463,end-1,47,35],[96,1342,end-19,32,22],[133,1246,end-36,1.6,1.2]]:
    side?
    [[143,1654,-86,28,31],[194,1665,-98,42,41],[237,1618,-68,63,51],
      [250,1536,12,63,55],[231,1459,101,57,46],[216,1388,165,48,31],
      [229,1318,181,26,24],[205,1269,183,1.6,1.2]]:
    [[0,1578,-154,29,25],[-8,1555,-216,42,37],[-6,1492,bag?-318:-254,57,54],
      [5,1415,end+12,63,51],[9,1327,end-15,59,41],[-4,1223,end-17,47,30],
      [-5,1135,end,26,19],[26,1096,end-12,1.6,1.2]];
  const drape=side?follow:(x,y)=>blend('Chest','Head',smooth(bag?1100:963,high?1727:1639,y));
  tail(h,paint,path,{axis:side?[.71,0,-.71]:[1,0,0],drape,side});
  if(high)return;
  const point=side?[174,1662,-89]:[0,1567,-183];
  h.oval(point,[54,51,44],0x9e324e,20,12,null,drape);
}

export function gathered(h,c,paint,cut,profile){
  const bag=profile.bag>0&&profile.pack!==2;
  if(cut===4)topknot(h,c,paint);
  else if(cut===10)doubleBraid(h,c,paint,bag);
  else pony(h,paint,cut,bag);
}
