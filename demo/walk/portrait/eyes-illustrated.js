import {mix,clamp,tint,shade,bell,smooth} from './surface.js';

// Distances are millimetres in the shared bind pose. A 3D eye is a curved
// sclera, an iris clipped to the lids, pupil, lacrimal line and silhouettes.
// No geometry here is camera-facing. The iris follows the cornea in profile.
const cuts=[
  // radius, aperture height, slant, horizontal placement, upper-arc shape
  [30.84,15.24,.019,57.7,.672],[31.25,10.91,.026,57.2,.701],
  [31.54,13.73,.046,57.33,.719],[32.12,15.18,.017,58.1,.688],
  [31.82,18.92,-.037,57.49,.605],[32.56,15.75,.089,58.9,.715]
];
const browLine=[
  [34.1,3.4,4.1,.21],[37.8,4.6,1.7,-.89],[36.9,3.4,2.7,4.87],
  [35.4,2.72,5.8,.51],[33.8,3.14,6.9,-2.03],[37.5,3.17,3.42,4.39]
];
const palettes=[
  // Limbal ring, shaded iris, body colour, lower fibres, caustic
  [0x211832,0x372c4a,0x5e5275,0xad97bf,0xffd2cd],
  [0x2d1a27,0x502b34,0xa45739,0xe39b54,0xffde8a],
  [0x281e2a,0x433338,0x936549,0xd2ac6d,0xffe9a6],
  [0x2c1e28,0x472435,0x8e4950,0xc87560,0xffbf88],
  [0x251b33,0x362441,0x6e536d,0xb188a0,0xffdbbc],
  [0x271a28,0x44232f,0x844132,0xc47849,0xffc887],
  [0x1e2029,0x302931,0x54414b,0x95716b,0xf6c8ab],
  [0x30212e,0x5a3147,0x87556a,0xcc8480,0xffceb1]
];
const softShade=(a,b,t)=>tint(a,b,clamp(t));
function colour(iris,u,v){
  const [ring,shade,mid,base,fire]=iris;
  const r=Math.hypot(u,v),a=Math.atan2(v,u);
  let c=softShade(shade,mid,smooth(.51,-.46,v));
  c=softShade(c,base,smooth(-.201,-.743,v));
  // Individual fibres and the lower reflected crescent are vertex colours
  // on the iris itself, so distant meshes retain the broad colour gradient.
  const t=smooth(-.017,-.97,v);
  const fibre=.51+.31*Math.sin(a*37)+.21*Math.sin(a*51+.4)+.08*Math.cos(a*16);
  c=softShade(c,fire,bell(r-.717,.135)*t*(.441+fibre*.63));
  c=softShade(c,ring,smooth(.803,.968,r)*.962);
  return softShade(c,ring,smooth(.118,.756,v)*.744);
}

export function eye3D(d,profile,sign,hair,skin,shape,blink){
  const {front}=shape,s=sign;
  const soft=profile.design!==2,round=profile.eyes===4,natural=profile.look===2;
  const [width,height,angle,spacing,expo]=cuts[profile.eyes];
  const slot=profile.preset>=4?profile.preset-4:profile.face-3;
  const palette=palettes[(soft&&!natural?0:4)+(slot%4)];
  const playful=profile.preset===5,braids=profile.preset===7;
  // Scale the aperture separately from the eye separation. Each outer
  // canthus follows the cheek instead of sitting in a tangent plane.
  const cx=spacing+(natural?-1.26:soft?0:-.49)+(braids?.5:0);
  const cy=1602.13+(playful?-3.74:braids?-2.61:profile.face===5?1.61:0)+(natural?1:0);
  const rx=width*(natural?.961:soft?1:.94),ry=height*(natural?.972:soft?1:.902);
  const tilt=angle+(soft?0:.017)+(braids?-.025:0);
  const base=t=>cy-1.73+tilt*rx*t+.69*t*t;
  function aperture(t){
    t=Math.max(-1,Math.min(1,t));
    const m=Math.max(.000008,1-t*t);
    const bottom=base(t)-ry*(natural?.848:.874)*m**.67*(1-.11*t);
    const top=base(t)+ry*(natural?1.212:1.216)*m**(natural?expo*.932:expo)*(1+(natural?.102:.138)*t);
    return [bottom,top];
  }
  const closed=t=>base(t)-(soft?5.1:4.13)*Math.max(0,1-t*t);
  const toX=t=>s*(cx+t*rx);
  const globe=(x,y)=>{
    const r=((Math.abs(x)-cx)/rx)**2+((y-cy+1)/(ry*1.4))**2;
    return front(x,y)+1.374+4.82*Math.exp(-r*1.4);
  };
  const start=d.p.length;
  // The pearl sclera has its own thickness profile and a cast lash shadow.
  d.grid(34,13,(u,v)=>{
    const t=(2*u-1)*.9998,x=toX(t),[a,b]=aperture(t),y=mix(a,b,v);
    let c=tint(0xfffbf5,0xb4adbd,smooth(.524,1,v)**2*.83);
    c=tint(c,0xe29d92,bell(Math.abs(t)-1,.168)*.648);
    if(natural)c=tint(c,skin,.121+.217*(1-v)**1.3);
    return [[x,y,globe(x,y)],c];
  },{flip:s<0});

  const cornea=d.p.length;
  const irisX=cx-(natural?2.14:soft?1.639:1.51),irisY=cy+(round?.331:.816);
  const irisW=rx*(round?.586:.555)*(natural?1.008:soft?1:.947);
  const irisH=Math.max(ry*(round?1.007:1.138),irisW*1.04);
  // Intersect each vertical section with both curved eyelids rather than
  // drawing a whole sphere through the upper or lower skin.
  function disk(w,h,dy,depth,tone,n,m){
    d.grid(n,m,(u,v)=>{
      const dx=(2*u-1)*.99991,ex=irisX+dx*w;
      const x=s*ex,range=aperture((ex-cx)/rx);
      const dev=Math.sqrt(1-dx*dx)*h;
      const low=Math.max(range[0]+.066,irisY+dy-dev);
      const high=Math.min(range[1]-.066,irisY+dy+dev);
      const y=mix(low,Math.max(low+.013,high),v);
      const value=(y-irisY)/irisH;
      return [[x,y,globe(x,y)+depth],tone(dx,value,v)];
    },{flip:s<0});
  }
  disk(irisW,irisH,0,.646,(x,y)=>colour(palette,x,y),36,23);
  disk(irisW*.365,irisH*.483,.88,1.197,(x,y)=>{
    const t=smooth(.106,-.673,y);
    return tint(0x17121f,palette[1],.27+.63*t);
  },24,16);
  // Rounded and tapered glints at a consistent world-space light angle.
  function glint(x,y,w,h,colour,offset=1.801){
    const X=irisX*s+x*irisW,Y=irisY+y*irisH;
    const [low,high]=aperture((Math.abs(X)-cx)/rx);
    const y0=clamp((Y-low)/(high-low))*(high-low)+low;
    const sy=Math.min(h,Math.max(.48,(high-y0)*.91),Math.max(.48,(y0-low)*.91));
    d.oval([0,0,0],[w,sy,.66],colour,12,7,([a,b,c])=>{
      const xx=X+a+.183*b,yy=y0+b;
      return [xx,yy,globe(xx,yy)+offset+c];
    });
  }
  const radius=soft?2.923:2.347;
  glint(.17,.364,radius,radius*1.182,shade(0xfffefa,1.49));
  glint(.421,.211,1.111,.959,shade(0xfffcf5,1.39));
  glint(-.478,-.351,1.193,1.236,shade(0xfffbde,1.21));
  glint(.244,-.61,1.189,.688,palette[4]);
  glint(-.547,-.423,1.452,1.851,palette[4]);
  const lashes=d.p.length;

  // Variable-width ink ribbons have a true curled tip and a separate
  // shadow underneath. The inner corners use a warm reduced weight.
  function stroke(xy,tone,n=18){
    d.grid(n,3,(u,v)=>{
      const [t,y,thick,raise=2.306]=xy(u);
      const x=toX(t),h=y+(v-.5)*Math.max(.127,thick);
      const c=typeof tone==='function'?tone(u,v):tone;
      return [[x,h,globe(x,h)+raise+.09*Math.sin(v*Math.PI)],c];
    },{flip:s<0});
  }
  const liner=tint(natural?0x3b2330:0x26192a,hair,.228);
  stroke(u=>{
    const t=mix(-.996,.984,u);
    const y=aperture(t)[1];
    return [t,y+1.16,(1.021+4.862*Math.sin(Math.PI*u*.876)**.74)*(natural?.887:soft?1.06:.943),2.314];
  },(u,v)=>tint(liner,0x5b3038,.23*(1-v)+.387*(1-u)**3),32);
  stroke(u=>{
    const t=mix(-.965,.988,u);
    return [t,aperture(t)[0]+.16,(.16+1.678*u*u+.595*(1-u)**4)*(.63+.366*Math.sin(u*2.62)),2.26];
  },(u,v)=>tint(0x9b5b57,liner,.848*u),26);
  // Two silhouette arcs at the outer canthus, plus one accent on the lower rim.
  const wingHigh=base(1)+ry*(natural?.004:.099);
  stroke(u=>{
    const t=mix(.638,natural?1.088:1.196,u),a=Math.min(t,.992);
    const h=aperture(a)[1]+.524;
    const sweep=mix(h,wingHigh+2.017,smooth(.69,1.116,t));
    return [t,sweep,Math.max(.19,Math.sin(Math.PI*u)**.766*(natural?3.92:5.221)),2.467];
  },liner,18);

  if(!natural)stroke(u=>{
    const t=mix(.918,1.091,u);
    return [t,aperture(.918)[0]+.781+3.421*u*u,1.929*(1-u)+.128,2.334];
  },0x54323a,11);
  for(const [m,tone] of [[.62,0x533039],[.796,0x4b2c35],[.924,0x512e38]]){
    stroke(u=>{
      const t=m+.102*u;
      return [t,aperture(m)[0]-.233-2.78*u+.596*u*u,1.082*(1-u)+.191,2.521];
    },tone,5);
  }
  for(const m of [.378,.577,.719]){
    stroke(u=>{
      const t=m+.176*u;
      return [t,aperture(m)[1]+.606+4.89*u*u,(1-u)*1.42+.194,2.591];
    },liner,7);
  }
  const lidEnd=d.p.length;
  // The iris, pupil and glints keep their original circles. A pair of
  // flesh-coloured lids travels over them. Each strip rests in the lash line
  // when open, then unfolds across the cornea to occlude it while closing.
  for(let i=start;i<lashes;i+=3){
    const t=(Math.abs(d.p[i]*1000)-cx)/rx;
    if(i<cornea)blink[i+1]=(closed(t)*.001-d.p[i+1])*.087;
    blink[i+2]=-.00117;
  }
  for(let i=lashes;i<lidEnd;i+=3){
    const x=d.p[i]*1000,y=d.p[i+1]*1000,z=d.p[i+2]*1000;
    const t=(Math.abs(x)-cx)/rx,arc=closed(t);
    const [low,high]=aperture(t);
    const near=Math.abs(y-low)<Math.abs(y-high)?low:high;
    let h=arc+(y-near)*.699;
    if(t>.851)h=mix(h,arc+(y-base(1))*.521,smooth(.851,1.042,t));
    const lift=1.32+.31*bell(t,.713);
    d.p[i+2]+=lift*.001;
    const goal=globe(x,h)+3.964+.181*(z-globe(x,y)-2.21);
    blink[i+1]=(h-y)*.001;blink[i+2]=(goal-z-lift)*.001;
  }
  for(const upper of [true,false]){
    const side=upper?1:-1;
    d.grid(40,7,(u,v)=>{
      const t=(2*u-1)*.99991,x=toX(t);
      const border=aperture(t)[upper?1:0],end=closed(t)-side*.41;
      const fold=upper?1-v:v;
      const y=border+side*(.18-.281*fold);
      const h=mix(border+side*.793,end,fold);
      const depth=3.11+.414*bell(t,.805);
      const z=globe(x,y)+depth;
      const goal=globe(x,h)+depth;
      const j=d.p.length;
      blink[j+1]=(h-y)*.001;blink[j+2]=(goal-z)*.001;
      const colour=shape.complexion(x,mix(y,h,.72),z);
      const tone=tint(colour,0xb5656a,(upper?.037:.023)+fold*.069);
      return [[x,y,z],shade(tone,upper?.91:.862)];
    },{flip:s<0});
  }
  // A very fine natural fold and a soft brow. Brow shapes remain editable.
  const ridge=Array.from({length:11},(_,i)=>{
    const t=mix(-.682,.659,i/10),x=toX(t);
    const y=aperture(t)[1]+8.331+1.843*t;
    return [x,y,front(x,y)+.755,.219+Math.sin(Math.PI*i/10)*.635,.459];
  });
  d.sweep(ridge,tint(skin,0xb76a64,.435),6,2);
  const [length,weight,rise,slope]=browLine[profile.brow];
  const brow=tint(hair,0x66423e,natural?.651:.5);
  const points=Array.from({length:12},(_,i)=>{
    const t=i/5.5-1;
    const x=s*(cx+1.32+t*length*.91);
    const y=cy+(profile.specs?47.2:natural?43.8:44.8)+rise*(1-t*t)+slope*t+(playful&&s===1?4.667:0)
      +.835*(profile.browHeight||0)+.59*(t+.2)*(profile.browAngle||0);
    return [x,y,front(x,y)+1.329,weight*.692*(1-.663*t*t-.239*t),1.269];
  });
  d.sweep(points,(p,t,u)=>tint(brow,skin,.186*smooth(.772,1,u)),8,2);
}
