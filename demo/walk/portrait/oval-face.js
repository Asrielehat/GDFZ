import {mix,clamp,tint,shade,bell,smooth,pow,TAU} from './surface.js';
import {blend} from './rig.js';

// The chin, mouth, nose, canthi and hairline were laid out against the
// original front-view design in research/design. Section dimensions are mm in
// the modelling frame. The forehead and neck are independently weighted.
const skull=[
  // Y, radii X/Z, Z centre, frontal curvature
  [1453,3.5,5.1,105,.985],[1456,13.1,13.8,100,.952],
  [1466,28.9,30.2,88.7,.971],[1481,49.4,54,70.2,.966],
  [1494,66.7,76.3,51.5,.968],[1503,76.6,89.1,39.2,.974],
  [1512,84.3,98.9,29.7,.975],[1524,92.8,111.3,19,.974],
  [1541,101.6,123.4,8.3,.953],[1554,106.8,130.1,1.49,.926],
  [1566,110.8,132.4,-1.64,.899],[1579,113.8,133.1,-3.92,.866],
  [1601,117.5,135.4,-5.92,.829],[1620,120,139.6,-7.4,.836],
  [1650,125,146.1,-9,.863],[1700,132,147,-15,.899],
  [1750,136,137,-17,.93],[1790,121,122,-19,.953],
  [1821,93,97,-20,.969],[1845,56,58,-22,.985],[1855,22,24,-21,.996],[1857,4,5,-21,1]
];

export function headShape(p){
  const bob=p.face===4,sport=p.face===5,braid=p.preset===7;
  const long=p.look===1,round=p.look===2;
  const narrow=(sport?-.049:bob?.02:braid?.018:-.011)+(long?-.044:round?.016:0);
  const lift=(bob?6.1:braid?3.8:sport?-2.1:0)+(long?-4.1:round?1.5:0);
  const noseH=1557.5+lift*.52+(sport?1.39:0);
  const lipH=1512.7+lift*.72+(bob?4.05:sport?2.48:braid?-1.02:0);
  const rings=skull.map(([y,w,d,z,k])=>{
    const jaw=bell(y-1504,43),cheek=bell(y-1545,49);
    const swell=(bob?.074:braid?.045:sport?-.024:0)+(round?.027:0);
    // Increase the radius, not just the width of the entire head. The
    // lower arc meets the mouth and cheek planes with a softer tangent.
    const pad=(bob?10.82:braid?7.21:sport?5.18:6.38)*bell(y-1477,25.4)*smooth(1453,1465,y);
    const tip=(bob?6.77:braid?4.8:sport?3.44:4.26)*bell(y-1459,8.58)*smooth(1453,1456,y);
    const cheekPad=(bob?4.03:braid?2.1:sport?1.15:1.63)*bell(y-1511,36.8);
    return [y+lift*smooth(1610,1453,y),w*(1+narrow*cheek+swell*jaw)+pad+tip+cheekPad,d,z,k];
  });
  // Hermite slopes in actual metres, including the tighter turn under the chin.
  function section(y){
    let i=0;
    while(i<rings.length-2&&y>rings[i+1][0])i++;
    const a=rings[Math.max(0,i-1)],b=rings[i],c=rings[i+1],d=rings[Math.min(rings.length-1,i+2)];
    const dy=c[0]-b[0],t=clamp((y-b[0])/dy),s=1-t;
    return b.map((v,j)=>v*s*s*(1+2*t)+c[j]*t*t*(1+2*s)+dy*(
      s*s*t*(c[j]-a[j])/(c[0]-a[0])-s*t*t*(d[j]-v)/(d[0]-b[0])));
  }
  function relief(x,y){
    const u=Math.abs(x);
    const h=y-noseH;
    // A concave nasal root, projected tip and sloping underside should
    // read as a single contour, even in an orthographic 90 degree view.
    const bridge=bell(x,21.8)*bell(h-6.3,22.6);
    const a=Math.hypot(x/16.6,h/(h>0?18.9:13.4));
    const tip=Math.exp(-.841*a-.571*a*a);
    const wings=bell(u-8.43,7.6)*bell(h+5.94,6.79);
    const cheeks=bell(u-69.2,30.4)*bell(y-1555,25.62);
    const sockets=bell(u-57.4,35.6)*bell(y-1605,29.43);
    const lip=bell(x,24.6)*bell(y-lipH-3.54,6.92);
    const divot=bell(x,14.2)*bell(y-lipH+3.94,4.79);
    const chin=bell(x,22.7)*bell(y-lipH+14.11,7.41);
    return 9.39*bridge+(long?16.32:14.98)*tip+1.47*wings+3.42*cheeks
      -9.44*sockets+3.63*lip-1.37*divot+1.16*chin;
  }
  function front(x,y){
    const [,w,d,z,e]=section(y);
    return z+d*(1-clamp(Math.abs(x)/w)**(2/e))**(e*.5)+relief(x,y);
  }
  return {section,rings,relief,front,noseH,lipH};
}
export function drawHead(part,skin,profile){
  const shape=headShape(profile),{noseH,lipH,front,relief,rings,section}=shape;
  const warm=tint(skin,0xffdfda,profile.skin===4?.252:.079);
  function complexion(x,y,z){
    const u=Math.abs(x),show=smooth(29,110,z);
    const rose=bell(u-80,33.86)*bell(y-1565.24,18.21);
    const cheeks=bell(u-68,42.73)*bell(y-1566.4,32.609);
    const lid=bell(u-64.17,37.1)*bell(y-1624,14.2);
    const nose=bell(x-1.872,14.6)*bell(y-noseH+1.861,10.84);
    const lip=bell(x,17.6)*bell(y-lipH+4.6,4.2);
    let c=tint(warm,0xff7a70,show*(.25*rose+.091*cheeks+.059*nose));
    c=tint(c,0xae535a,.185*lid*show);
    c=tint(c,0xff817c,.263*lip*show);
    return shade(c,1-.11*smooth(1670,1748,y)*show+.08*show*bell(x,15)*bell(y-noseH-6,7));
  }
  part.grid(122,96,(s,t)=>{
    const l=t*(rings.length-1),i=Math.min(rings.length-2,Math.floor(l));
    const y=mix(rings[i][0],rings[i+1][0],l-i);
    const [,w,d,cz,k]=section(y);
    let a=s*TAU;
    a-=.399*Math.sin(a)+.105*Math.sin(2*a);
    const c=Math.cos(a),e=mix(.985,k,smooth(-.19,.41,c));
    const x=w*pow(Math.sin(a),e),z=cz+d*pow(c,e)+relief(x,y)*smooth(.04,.39,c);
    return [[x,y,z],complexion(x,y,z)];
  },{loop:true,caps:true});
  part.loft([[1305,91,83,0,0],[1360,73.8,69.6,0,0],[1390,53.1,54.1,0,0],
      [1440,46.6,51,0,0],[1475,46.1,53.7,0,-2.6],[1516,52,57.5,0,-5],[1553,65.84,71,0,-10]],
    ([x,y,z])=>tint(warm,tint(skin,0x923f4d,.37),(.17+.729*smooth(1407,1464,y+z*.35+x*.46))*smooth(0,47,z)),32,4,null,
    (x,y)=>y<1470?blend('Chest','Neck',smooth(1400,1470,y)):blend('Neck','Head',smooth(1471,1540,y)));
  for(const s of [-1,1]){
    const x=117.4*s;
    part.oval([x,1580.8,7.51],[18.62,34.97,19.679],tint(warm,0xd97671,.221),24,14,
      ([x,y,z])=>[x+(y-1573.8)*.142*s,y,z]);
    part.oval([x+4.98*s,1582.2,20.5],[10.43,21.16,6.266],tint(skin,0xb7605f,.476),15,10);
    const ridge=Array.from({length:13},(_,i)=>{
      const a=mix(-1.741,2.214,i/12);
      return [x+s*(6.5+10.8*Math.cos(a)+Math.sin(a)*3.74),1583+Math.sin(a)*23.41,23.06,1.292+.882*Math.sin(a),1.406];
    });
    part.sweep(ridge,tint(skin,0xdf8b83,.356),7,2);
    part.sweep([[x,1564,23.6,.56],[x+s*4,1575.6,27.7,2.9],[x+s*3.5,1584,26.8,1.4],[x+s*9,1591.6,26.2,.36]],warm,7,2);
    for(let j=0;j<5;j++){
      const pts=[0,1,2].map(i=>{
        const x=(64+j*4.63)*s+2.42*i;
        const y=1562.45+i*(4.24+j*.302)-j*.235;
        return [x,y,front(x,y)+.57,i===1?.464:.221,.359];
      });
      part.sweep(pts,tint(warm,0xeb8073,.612),5,1);
    }
  }
  const dash=[[-1.6,-2.1,.2],[-1.59,-4.7,.94],[-.816,-7.52,.71],[.42,-8.91,.12]];
  part.sweep(dash.map(([x,v,r])=>[x,noseH+v,front(x,noseH+v)+.797,r,.49]),tint(skin,0x743a3a,.594),7,2);
  // A tiny, asymmetrical patch of reflected sky on the sloping nose.
  part.grid(7,6,(u,v)=>{
    const x=.3+u*6.45,y=noseH+3.19+(v-.5)*10.72*Math.max(.003,Math.sin(Math.PI*u))**.72;
    return [[x,y,front(x,y)+.621],tint(warm,0xfffcf6,.615)];
  });
  shape.complexion=complexion;
  return shape;
}
