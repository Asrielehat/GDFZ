import * as T from 'three';

export function seed(value){
  return ()=>((value=Math.imul(value,1664525)+1013904223>>>0)/4294967296);
}
const ta=Math.PI*2,{sin,cos}=Math;
const V=(...q)=>new T.Vector3(...q);
const C=hex=>new T.Color(hex);
const radial=(a,r,y)=>V(r*cos(a),y,r*sin(a));
const col=[
  [0x2c5947,0x639452,0x97ae63], // dark evergreen
  [0x395f47,0x83ac58,0xb4c459], // light new growth
  [0x396648,0x7fa649,0xff8559], // flowers among the foliage
  [0x306145,0x729f4f,0xb1c668],
  [0x39583c,0x82a65b,0xf5a1ce] // flowering Bauhinia
];
// Shared tree mesh builder. One metre here is one metre in the field, before
// the placement matrix applies a small change of horizontal and vertical scale.
export function treeForm(kind,level){
  const prng=seed(157+kind*1127),local=seed(6134+kind*138);
  const P=[],N=[],C0=[],U=[],indices=[];
  const [shade,light,tip]=col[kind].map(C);
  const mul=(v,s)=>v.clone().multiplyScalar(s),add=(a,b)=>a.clone().add(b);
  function vtx(p,n,c,u=.028,v=.972){
    const id=P.length/3;
    P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);C0.push(c.r,c.g,c.b);U.push(u,v);
    return id;
  }
  function pole(p,q,r,R,color,n=6){
    const aim=q.clone().sub(p).normalize();
    const u=V(0,0,1).cross(aim).normalize(),v=aim.clone().cross(u);
    const first=P.length/3;
    for(let j=0;j<n;j++){
      const a=ta*j/n,tmp=mul(u,cos(a)).addScaledVector(v,sin(a));
      const bark=mul(color,.78+local()*.32);
      vtx(add(p,mul(tmp,r)),tmp,bark);
      vtx(add(q,mul(tmp,R)),tmp,bark);
      const i=first+2*j,h=first+2*((j+1)%n);
      indices.push(i,h,h+1,h+1,i+1,i);
    }
  }
  const trunk=C(kind===3?0x998269:0x74604d);
  function spray(p,n,a,w,h,color,broad=false){
    const u=radial(a+Math.PI/2,w,0);
    const v=radial(a,h*(broad?.72:.36),-h*(broad?.68:.88));
    const d=P.length/3;
    vtx(p.clone().sub(u).sub(v),n,mul(color,.79),.023,.866);
    vtx(p.clone().add(u).sub(v),n,mul(color,.79),.977,.866);
    const bright=mul(color,1.13);
    vtx(p.clone().add(u).add(v),n,bright,.977,.013);
    vtx(p.clone().sub(u).add(v),n,bright,.023,.013);
    indices.push(d,d+1,d+2,d,d+2,d+3);
  }
  function crown(center,r,h,lum){
    const segments=[5,7,9][level],rows=[3,4,5][level],first=P.length/3;
    for(let i=0;i<=rows;i++){
      const v=i/rows,t=(v-.5)*Math.PI;
      for(let j=0;j<segments;j++){
        const a=ta*(j+.22*i)/segments;
        const normal=radial(a,cos(t),sin(t));
        const p=mul(normal,1+(local()-.5)*.29);
        const pos=V(p.x*r,p.y*h,p.z*r*.9).add(center);
        const diffuse=shade.clone().lerp(light,Math.min(1,Math.max(0,(pos.y-4.1)/5*.74+v*.22-.07)));
        const n=normal.clone().multiplyScalar(.58).add(V(pos.x*.108,.32,pos.z*.108)).normalize();
        if(kind===4&&v>.41)diffuse.lerp(tip,local()*.284);
        vtx(pos,n,mul(diffuse,(.71+.28*local())*lum));
        if(i>0){
          const b=first+i*segments+j,b2=first+i*segments+(j+1)%segments;
          indices.push(b-segments,b,b2,b-segments,b2,b2-segments);
        }
      }
    }
    // A continuous solid crown carries silhouette, colour and shadow at a
    // distance. Near the lens, layered branchlets break its outer contour.
    const count=[0,24,74][level];
    for(let j=0;j<count;j++){
      const a=2.39996*j+local()*.58,t=Math.asin(local()*2-1);
      const n=radial(a,cos(t),sin(t));
      const pos=V(n.x*r*1.075,n.y*h*1.043,n.z*r*.98).add(center);
      n.y+=.65;n.normalize();
      const c=shade.clone().lerp(light,Math.max(.035,Math.min(1,(pos.y-3.9)/4.86+local()*.31)));
      if(kind===2&&pos.y>6.58&&local()<.23)c.copy(tip);
      if(kind===4&&pos.y>4.44&&local()<.364)c.copy(tip).lerp(C(0xc84b85),local()*.77);
      const width=(level===1?.49:.29)+local()*.31;
      spray(pos,n,a,width,width*(.71+local()*.55),mul(c,lum*(1.01+local()*.44)),j%3===1);
    }
  }
  function palm(){
    const a=V(0,-.02,0),b=V(.088,3.75,-.029),c=V(.28,7.72,.12);
    pole(a,b,.257,.157,trunk,9);pole(b,c,.167,.14,trunk,9);
    if(level>0)for(let t=1;t<28;t++){
      const u=t/28,s=.209-.048*u;
      const step=b.clone().lerp(c,u);
      pole(step,add(step,V(0,.052,0)),s,s-.028,C(0x745d43),7);
    }
    for(let i=0;i<20;i++){
      const ang=2.39996*i,j=i/20,len=3.75-j*.53,slope=.34+j*.94;
      const point=t=>add(c,radial(ang,t*len,len*(slope*t-.93*t*t)));
      const count=level===0?5:9;
      for(let k=0;k<count;k++){
        const t=k/count,u=(k+1)/count,p=point(t),q=point(u),n=radial(ang,1.86*t-slope,.79).normalize();
        const bladeColor=shade.clone().lerp(light,.15+j*.73);
        const edge=(s,a,t)=>add(a,radial(ang+s*Math.PI/2,(.114+sin(t*Math.PI)*.58)*s**2,-sin(t*Math.PI)*.17));
        const id=P.length/3;
        vtx(edge(-1,p,t),n,bladeColor);vtx(edge(1,p,t),n,bladeColor);
        vtx(edge(1,q,u),n,bladeColor);vtx(edge(-1,q,u),n,bladeColor);
        indices.push(id,id+1,id+2,id,id+2,id+3);
        if(level!==0){
          pole(p,q,.047-.032*t,.045-.037*t,tip,4);
          for(const s of [-1,1]){
            const e=add(q,radial(ang+s*1.27,.29+sin(t*Math.PI)*.58,-.23));
            const x=add(p,radial(ang+s*1.12,.39+sin(t*Math.PI)*.58,-.34));
            const I=P.length/3;
            vtx(p,n,shade);vtx(e,n,bladeColor);vtx(x,n,bladeColor);
            indices.push(I,I+1,I+2);
          }
        }
      }
    }
  }
  if(kind===3)palm();
  else{
    const bend=V(prng()*.34-.13,2.3,prng()*.34-.14),fork=V(.28,4.31,-.21);
    pole(V(0,-.07,0),bend,.31,.221,trunk,level?9:6);
    pole(bend,fork,.24,.166,trunk,7);
    if(level===2){
      for(let j=0;j<6;j++)pole(radial(j*2.399,.64,-.06),V(0,.76+local()*.28,0),.165,.097,trunk,5);
    }
    const broad=kind!==1,spin=prng()*ta;
    for(let i=0;i<10;i++){
      const a=spin+i*2.39996;
      const r=(broad?2.51:2.14)*(.94+prng()*.19)*(i<6?1:i<9?.63:.06);
      const h=(i<6?5.11+prng()*.77:i<9?6.62+prng()*.38:7.4)+(kind===1?.23:0);
      const start=bend.clone().lerp(fork,.04+prng()*.86);
      const joint=radial(a+.29,r*.56,h-.98),end=radial(a,r,h);
      const rad=(broad?1.79:1.63)*(.81+prng()*.32);
      if(level>0){
        pole(start,joint,.137,.075,trunk,6);
        pole(joint,end,.085,.027,trunk,5);
        if(level===2){
          const twig=add(end,radial(a-1.3,rad*.81,.086));
          pole(joint,twig,.063,.012,trunk,5);
          pole(add(joint,V(.02,.13,0)),add(end,radial(a+1.64,rad*.8,-.54)),.043,.014,trunk,4);
        }
      }
      crown(end,rad,i===9?1.58:rad*(broad?.82:.97),.89+.21*prng());
    }
  }
  const geo=new T.BufferGeometry();
  for(const [key,data,size] of [['position',P,3],['normal',N,3],['color',C0,3],['uv',U,2]]){
    geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
  }
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  return geo;
}

export function twigs(canvas){
  // This texture contains just a short spray of small leaves, generated from
  // quadratic outlines. There is no photo or full tree painted on a board.
  canvas.width=canvas.height=384;
  const ctx=canvas.getContext('2d'),ran=seed(95162);
  ctx.fillStyle='white';ctx.fillRect(0,0,37,34);
  ctx.lineCap='round';ctx.lineWidth=3;
  function sprig(x,y,angle,len,count){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-9,.49*len,1,len);
    ctx.strokeStyle='#8f9076';ctx.stroke();
    for(let i=0;i<count;i++){
      ctx.save();
      const t=(i+.4)/count;
      ctx.translate(-4,t*len);ctx.rotate((i%2?-1:1)*(.49+ran()*.86));
      const gray=Math.round(165+90*ran()),u=6+ran()*8,v=19+ran()*22;
      ctx.fillStyle='rgb('+gray+','+gray+','+gray+')';
      ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-u,v*.28,-u*.57,v*.83,0,v);
      ctx.bezierCurveTo(u*.53,v*.88,u,v*.25,0,0);ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  sprig(192,59,0,261,27);
  for(let i=0;i<16;i++){
    const t=i/16;
    sprig(190,66+t*224,(i%2?-1:1)*(.62+ran()*.75),(1-t*.42)*(112+ran()*51),13);
  }
  return canvas;
}
