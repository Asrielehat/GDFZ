// Cut two armholes in the front and back panels. The last sleeve ring
// shares the actual vertices of the opening, including both shoulder
// transitions and skin weights. Coordinates are in the rig's rest frame.
import {pow,TAU,mix,bell,smooth,spline,shade,tint} from './surface.js';
import {torsoSkin,side,armSkin} from './rig.js';

const {PI,cos,sin,abs,max}=Math;
const steps=16,around=steps*2;
const knot=(patch,i,j)=>patch.indices?.[j*(patch.n+1)+i]??patch.start+j*(patch.n+1)+i;
const point=(part,i)=>part.p.slice(3*i,3*i+3).map(v=>1000*v);
function fitRow(rows,h){
  let a=0,b=1;
  for(let i=0;i<23;i++){
    const t=(a+b)/2;
    if(spline(rows,t)[0]<h)a=t;else b=t;
  }
  return (a+b)/2;
}

function shoulder(s,y,distance){
  const reach=smooth(82,0,distance)*smooth(1150,1274,y);
  const clavicle=reach*(.135+.517*smooth(1272,1431,y));
  const arm=reach*(.113+.045*bell(y-1327,59));
  const spine=(1-arm-clavicle)*(1-smooth(1110,1330,y));
  return [['Spine',spine],['Chest',1-spine-clavicle-arm],['Clavicle'+side(s),clavicle],['UpperArm'+side(s),arm]];
}

export function bodice(top,rows,cut,colour,folds,slim,long){
  const low=slim?28:22,high=low+steps,full=high+(slim?10:8);
  const n=slim?42:36,edge=PI/2;
  const under=fitRow(rows,slim?1201:1196),crest=fitRow(rows,slim?1429:1424);
  // Cosine spacing gives the cap density at the two tangencies without
  // adding rows to the rest of the shirt.
  const lines=Array.from({length:full+1},(_,j)=>{
    if(j<=low)return [under*j/low,edge];
    if(j>=high)return [mix(crest,1,(j-high)/(full-high)),edge];
    const q=(j-low)/steps,angle=q*PI;
    const depth=(slim?.586:.621)+(long?.014:0)+.035*cos(angle);
    return [fitRow(rows,mix(slim?1201:1196,slim?1429:1424,.5-.5*cos(angle))),edge-depth*sin(angle)];
  });
  function panel(back,other){
    return top.grid(n,full,(u,v,i,j)=>{
      const [t,extent]=lines[j],a=(back?PI:0)+(2*u-1)*extent;
      const pt=cut(a/TAU,t),[x,y]=pt;
      const s=x>0?1:-1;
      const detail=folds?folds(pt):0;
      pt[2]+=detail*Math.sign(pt[2]);
      const edgeDistance=(1-abs(2*u-1))*extent*177;
      const joined=j>=low&&j<=high;
      const dark=joined?.137*bell(edgeDistance,2.75)+.099*bell(edgeDistance,21)*bell(y-1236,64):0;
      const light=1-.095*bell(y-919,17)-.084*bell(y-1300,140)*abs(sin(a))**7
        -.13*bell(y-1390,72)*bell(x,98)+detail*.011-dark;
      const distance=edgeDistance*1.08+max(0,y-1423)*2.44;
      const weights=y>=1150&&abs(x)>62?shoulder(s,y,distance):torsoSkin(...pt);
      return [pt,shade(colour,light),weights];
    },{join:back?(i,j)=>{
      if((i===0||i===n)&&(j<=low||j>=high))return knot(other,n-i,j);
    }:null});
  }
  const front=panel(false),back=panel(true,front);
  return s=>Array.from({length:around},(_,i)=>{
    const k=(i+steps/2)%around;
    const isFront=k<=steps;
    const j=low+(isFront?k:around-k);
    return knot(isFront?front:back,(s>0)===isFront?n:0,j);
  });
}

function cubic(p,q,r,t,x){
  const k=1-x;
  return p*k*k*k+3*q*x*k*k+3*r*x*x*k+t*x*x*x;
}

// The folded hem is a continuation of the cloth. The opening follows the
// centre of the humerus, with a short dark return up into the sleeve.
// Six millimetres of ease remain at the front rather than a solid end cap.
function hem(s,a,slim,formal){
  const x=sin(a),z=cos(a);
  const y=(slim?1167:1155)+(formal?7:0);
  const cx=253-(y-1140)*.112,cz=-17+(y-1140)*.058;
  const wr=(slim?64.2:66.5)+(formal?-.45:0),dr=slim?68.3:70.3;
  const wave=1.626*sin(3*a+.47*s)+.791*cos(5*a-.29*s);
  const slack=1.411*sin(4*a-.72*s)+.981*cos(3*a+.69*s);
  const du=(wr+slack)*pow(x,.923),dv=(dr+slack)*pow(z,.94);
  const height=y+.112*du-.061*dv+wave+1.467*z*z;
  return [cx+du,height,cz+dv];
}

export function setSleeve(part,seam,s,colour,slim,formal,long,lower){
  const k=side(s),skin=armSkin(s);
  // The jacket body starts at the last ring of the fitted forearm.
  const rim=long?0:13,sections=long?21:34;
  const paths=seam.map((id,i)=>{
    const a=TAU*i/around,x=sin(a),z=cos(a);
    const outer=max(x,0),inner=max(-x,0);
    const end=point(part,id);end[0]*=s;
    const start=long?point(part,lower[i]):hem(s,a,slim,formal);
    if(long)start[0]*=s;
    const opening=start.slice();
    if(!long){start[0]-=1.829;start[1]+=16.45;start[2]+=.973}
    const length=end[1]-start[1];
    const thickness=long?5:0;
    const q=[239+(65+thickness-(slim?3.22:0))*pow(x,.955)+13.174*inner**3,
      start[1]+length*(.552+.074*outer),-11+(83.7+thickness-(slim?3.811:0))*pow(z,.923)];
    const r=[end[0]+mix(37.294+64.1*outer,5.68,inner**2),
      end[1]-mix(14.1+13.452*outer,4.7,inner*inner),end[2]*(.943+.028*outer)-1.35];
    const anchors=part.w.slice(4*id,4*id+4);
    const names=part.j.slice(4*id,4*id+4);
    return {a,x,z,start,opening,end,q,r,anchors,names};
  });
  // The first courses turn the edge underneath and roll it around a
  // small radius. The two fine rows above it read as a sewn cotton hem.
  const edge=[[27,-(slim?4.58:5.63),.396],[16,-4.02,.501],[7,-3.84,.596],[2.47,-3.4,.683],
    [.19,-2.87,.754],[-.412,-1.61,.87],[.049,-.628,.913],[.892,-.098,.945],
    [3.15,.209,.963],[10.31,.39,.965],[12.33,.193,.924],[13.326,-.179,.803],
    [14.82,-.031,.958],[16.45,0,.984]];
  part.grid(around,sections,(u,v,i,j)=>{
    const {a,x,z,start,opening,end,q,r,anchors,names}=paths[i];
    if(!long&&j<=rim){
      const [h,offset,light]=edge[j];
      const p=[s*(opening[0]+x*offset-h*.111),opening[1]+h,opening[2]+z*offset+h*.059];
      return [p,shade(colour,light),skin];
    }
    const t=(j-rim)/(sections-rim);
    const p=start.map((v,i)=>cubic(v,q[i],r[i],end[i],t));
    const cap=sin(PI*t);
    const under=smooth(-.21,-.992,x),outside=smooth(-.13,.92,x);
    const ripple=sin(5*a+1.24*s+3.72*t)*1.187+cos(7*a-2.55*t+.56*s)*.641;
    const line=t-.535+.39*x+.038*z;
    const drag=2.828*bell(line,.079)-2.656*bell(line+.104,.078);
    const fold=cap*(ripple+drag*(1-outside)*abs(z));
    p[0]=s*(p[0]+fold*x);
    p[1]+=fold*t*.72;
    p[2]+=fold*z;
    const w=smooth(.061+.194*outside,1,t);
    // Carry the exact shoulder distribution into the cap, blending to
    // a rigid cuff while retaining a maximum of four joint influences.
    const weights=names.map((name,l)=>[name,anchors[l]*w]);
    const arm=weights.find(pair=>pair[0]==='UpperArm'+k);
    if(arm)arm[1]+=1-w;
    else weights[weights.findIndex(pair=>!pair[1])]=['UpperArm'+k,1-w];
    const light=.991-.235*under*cap-.08*under-.056*bell(t-.977,.032)
      +.011*fold;
    return [p,shade(colour,light),weights];
  },{loop:true,flip:s<0,join:(i,j)=>j===sections?seam[i]:long&&j===0?lower[i]:null});
}
