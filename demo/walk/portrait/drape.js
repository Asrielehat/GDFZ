import * as T from 'three';
import {Part,TAU,pow,mix,clamp,smooth,spline,shade} from './surface.js';

// Skirt silhouettes in the sagittal plane, relative to the pelvis. Each row
// describes half width, front Y/Z and back Y/Z. The fabric rides over BOTH
// knees on descent instead of inheriting each thigh's independent rotation.
const profiles=[
  [[188,20,134,20,-134],[193,-47,150,-47,-151],[205,-117,163,-117,-162],
   [219,-192,176,-192,-174],[231,-270,190,-270,-190],[241,-343,199,-343,-199],[249,-416,207,-416,-207]],
  [[188,20,134,20,-134],[198,-39,197,-39,-194],[214,-100,273,-100,-231],
   [230,-164,351,-164,-264],[244,-234,425,-234,-304],[250,-306,483,-306,-334],[256,-380,536,-380,-357]],
  [[196,25,145,25,-160],[208,45,217,-37,-171],[223,36,324,-97,-173],
   [239,-7,437,-147,-156],[249,-75,524,-186,-125],[252,-172,550,-230,-90],[251,-280,528,-275,-57]],
  [[196,25,145,25,-160],[206,108,209,-12,-164],[215,211,293,-53,-149],
   [222,279,393,-87,-121],[227,255,496,-127,-83],[233,119,534,-154,-13],[231,-55,509,-151,69]]
];
function drapePose(u,t,index,classic){
  const a=u*TAU,stance=index<2;
  const [w,fy,fz,by,bz]=spline(profiles[index],t);
  const radius=(stance?.043:.032)*smooth(.015,.72,t)*Math.cos(20*a);
  const x=w*pow(Math.sin(a),stance?.94:.793)*(1+radius);
  const angle=pow(Math.cos(a),stance?.94:.56);
  const ripple=(index===3?1:index===2?.49:.18)*smooth(.55,1,t);
  const raise=classic?0:74*(1-smooth(.025,.69,t));
  const y=mix(by,fy,.5+.5*angle)+raise-25*(1-smooth(0,.21,t))+
    ripple*(22*Math.cos(3*a)+9*Math.sin(5*a)-6*Math.cos(10*a));
  const z=mix(bz,fz,.5+.5*angle*(1+radius));
  return classic?[x*1.09,y*1.035,z*1.04]:[x,y,z];
}
export function drapeWeights(low,swing){
  const second=clamp(2*low),third=clamp(2*low-1);
  return [clamp((Math.abs(swing)-.149)*1.31)*(1-second),second-third,third];
}
export function schoolSkirt(parts,fit){
  const fabric=new Part('Pleats','Hips',{side:T.DoubleSide,roughness:.87});
  const shapes={Step:[],Bend:[],Squat:[],LiftL:[],LiftR:[],KneeL:[],KneeR:[]};
  const targets=Object.values(shapes);
  const waist=fit.point(0,903,0)[1]/fit.scale;
  const scaleX=fit.point(181,840,0)[0]/(181*fit.scale);
  fabric.grid(80,24,(u,v)=>{
    const t=1-v;
    const [x,y,z]=drapePose(u,t,0,false);
    for(let i=1;i<=3;i++){
      const [dx,dy,dz]=drapePose(u,t,i,false);
      // Invert the pelvis tilt; the skinned bind transform applies it again.
      const theta=(i-1)*.1145,c=Math.cos(theta),s=Math.sin(theta);
      const widen=mix(scaleX,Math.max(.899,scaleX),t);
      const depth=mix(fit.point(0,853,100)[2]/(100*fit.scale),1,smooth(0,.35,t));
      targets[i-1].push(dx*widen*.001,(waist+c*dy+s*dz*depth)*.001,
        (c*dz*depth-s*dy)*.001);
    }
    // The hem follows the leading knee on its side. Most of the opposite
    // panel drops back against the supporting leg. Keep both deformations
    // separate from the broad shared drape over the knees in a crouch.
    const base=fit.point(x,903+y,z).map(value=>value/fit.scale);
    const phase=TAU*u,front=smooth(-.04,.58,Math.cos(phase));
    const edge=smooth(.14,1,t),ripple=6.5*Math.cos(5*phase)+4.5*Math.cos(11*phase);
    for(const s of [-1,1]){
      const lead=smooth(-.51,.412,s*Math.sin(phase));
      const up=mix(17*(1-lead),mix(-9,33,lead),front)+ripple;
      const out=mix(-34*(1-lead),mix(-74,43,lead),front);
      const index=s>0?3:4;
      targets[index].push((base[0]+s*4*edge)*.001,
        (base[1]+up*edge)*.001,(base[2]+out*edge)*.001);
      // The shin travels beyond the edge during a low step. Roll the front
      // of the leading fold out and up, leaving the waist and back untouched.
      // These offsets include the inverse of the typical crouched hip tilt.
      const knee=smooth(.46,.89,t)*smooth(.43,.865,Math.cos(phase))
        *smooth(-.36,.195,s*Math.sin(phase));
      targets[index+2].push(base[0]*.001,(base[1]+49*knee)*.001,(base[2]+89*knee)*.001);
    }
    return [[x,903+y,z],shade(0x922345,.892+.082*Math.cos(20*TAU*u))];
  },{loop:true});
  fabric.shapes=shapes;
  fabric.absoluteDrape=true;
  parts.push(fabric);
}

// The original rigid avatar faces -Z. Its old extruded skirt is replaced by
// the same pose silhouettes in the original local frame, without a new rig.
export function classicSkirt(body,material){
  const geo=new T.BufferGeometry(),profiles=[[],[],[],[]],tris=[];
  const n=72,m=20;
  for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
    profiles.forEach((out,k)=>{
      const [x,y,z]=drapePose(i/n,j/m,k,true);
      out.push(.001*x,.001*y,-.001*z);
    });
    if(j<m){
      const a=j*n+i,b=j*n+(i+1)%n;
      tris.push(a,b,a+n,b,b+n,a+n);
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(profiles[0],3));
  geo.morphAttributes.position=profiles.slice(1).map(vertices=>new T.Float32BufferAttribute(vertices,3));
  geo.setIndex(tris);geo.computeVertexNormals();
  const skirt=new T.Mesh(geo,material);
  skirt.name='ClassicPleats';
  skirt.castShadow=true;skirt.receiveShadow=true;
  body.add(skirt);
  return skirt;
}
