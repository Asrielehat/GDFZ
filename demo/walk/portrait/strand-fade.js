import {TAU,mix,smooth,tint,shade,section,unit,cross,add,scale} from './surface.js';

const {sin,cos,abs,min,PI}=Math;
const noise=(i,j=0)=>{const k=sin(i*12.9841+j*74.791)*43758.5134;return k-Math.floor(k)};

// Read just the actual head grid before the proportion map. The face sculpt
// changes independently of the cut. Polar samples follow this mesh to within
// a fraction of a millimetre, including the earlobe and occipital tapers.
function skinSurface(face){
  const {start,n,m}=face.grids[0],rows=[];
  for(let j=0;j<=m;j++){
    const p=(start+j*n)*3;
    const front=face.p[p+2],rear=face.p[p+3*Math.floor(n/2)+2];
    const cz=(front+rear)*.5;
    const width=abs(face.p[p+3*Math.floor(n/4)]);
    const row={height:face.p[p+1]*1000,points:[]};
    for(let i=0;i<=n;i++){
      const k=p+3*(i%n),x=face.p[k],z=face.p[k+2];
      const a=Math.atan2(x/width,(z-cz)/(front-cz));
      row.points.push([i===n?TAU:i===0?0:a<0?a+TAU:a,x*1000,z*1000]);
    }
    rows.push(row);
  }
  function between(items,condition){
    let a=0,b=items.length-1;
    while(b-a>1){
      const i=(a+b)>>1;
      if(condition(items[i]))a=i;else b=i;
    }
    return [items[a],items[b]];
  }
  function arc(row,a){
    const [lo,hi]=between(row.points,p=>p[0]<=a);
    const f=(a-lo[0])/(hi[0]-lo[0]);
    return [mix(lo[1],hi[1],f),mix(lo[2],hi[2],f)];
  }
  const top=rows.at(-1).height;
  function surface(angle,y){
    const a=(angle+TAU)%TAU;
    const [low,high]=between(rows,p=>p.height<=y);
    const [x,z]=arc(low,a),[u,v]=arc(high,a);
    const f=(y-low.height)/(high.height-low.height);
    return [mix(x,u,f),y,mix(z,v,f)];
  }
  return {surface,top};
}

const edge=[
  [0,1805],[.245,1806],[.472,1801],[.621,1789],[.785,1768],
  [.945,1732],[1.082,1674],[1.219,1628],[1.343,1625],[1.544,1636],
  [1.772,1621],[1.967,1599],[2.26,1561],[2.718,1543],[PI,1536]
];

export function closeCrop(h,hair,face,profile){
  const {surface,top}=skinSurface(face);
  const pigment=hair===0x272434?0x14141a:hair;
  const scalp=[0xbd876d,0xb88165,0x996250,0x794635,0xc69278,0xb17a5d][profile.skin];
  const level=a=>{
    const t=Math.acos(cos(a));
    return section(edge,t)[1]+1.23*sin(11*a)+.76*cos(21*a);
  };
  function normal(a,y){
    const altitude=smooth(1610,top,y)*PI*.49;
    return [sin(a)*cos(altitude),sin(altitude),cos(a)*cos(altitude)];
  }
  const thick=(a,y)=>1.49+.91*smooth(1648,1812,y)+.17*cos(14*a);
  const n=196,m=38;
  h.grid(n,m,(u,v,i,j)=>{
    const a=u*TAU+.0061*(noise(i,j)-.5);
    const y0=level(a)+1.93*(noise(i,361)-.5);
    const v0=v+(noise(i,j*13)-.5)*min(v,1-v,.021)*.57;
    const t=.961*smooth(0,1,v0)+.039*v0;
    const y=mix(y0,top,t),delta=y-y0;
    const height=.34+(thick(a,y)+.85*(noise(j,i)-.5))*smooth(0,11,delta);
    const p=add(surface(a,y),scale(normal(a,y),height));
    const close=smooth(top-1.1,top,y);
    p[0]=mix(p[0],.38*sin(a),close);
    p[1]=mix(p[1],top+2.63,close);
    p[2]=mix(p[2],-21+.42*cos(a),close);
    const edge=1-smooth(-.8,13+6*noise(j+11,i),delta);
    const low=smooth(1744,1596,y)*smooth(.6,1.33,Math.acos(cos(a)));
    const tinting=.003+(.019+.067*low)*noise(i,j+3)+.022*low+edge*(.143+.436*noise(i+136,j));
    const colour=tint(shade(pigment,.7+.82*noise(i,2*j)),scalp,tinting);
    return [p,colour];
  },{loop:true});
  // Individual stubble sits in the same rigged mesh and adds no draw calls.
  // Start inside the narrow transition, with a short grain pointing up and
  // back. The small uneven ends break the silhouette of a close-cut fade.
  for(let i=0;i<502;i++){
    const line=i<257;
    const a=TAU*(line?i/257:noise(i,7));
    const y0=level(a),y=line?y0-1.73+4.6*noise(i,14):mix(y0+8,top-2.4,noise(i,18));
    const N=normal(a,y);
    const U=unit([cos(a),0,-sin(a)]),V=unit(cross(N,U));
    const root=add(surface(a,y),scale(N,line?.54:thick(a,y)-.43));
    const angle=.41*cos(a*2)+1.23*(noise(i,23)-.5);
    const length=(line?3.16:1.77)+noise(i,31)*1.94;
    const dir=unit(add(scale(N,line?.54:.87),add(scale(U,sin(angle)),scale(V,cos(angle)))));
    const A=unit(cross(dir,N)),B=unit(cross(dir,A));
    const radius=.43+.37*noise(i,35);
    const c=shade(pigment,.61+noise(i,3)*.85);
    h.grid(3,1,(u,t)=>{
      const p=add(root,scale(dir,length*t)),a=TAU*u,r=radius*mix(1,.23,t);
      return [add(p,add(scale(A,r*cos(a)),scale(B,r*sin(a)))),c];
    },{loop:true,caps:true});
  }
}
