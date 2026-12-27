// Modelling coordinates in mm. Keep each eye, the brow ridge, temples and
// jaw fixed while moving the upper scalp and every attached part together.
// The height lost here is restored by the shared leg and joint proportion map.
export function crownShift(p){
  return nominalShift(p)-1.8*(p.forehead||0);
}
function nominalShift(p){
  if(p.face<3)return p.look===2?[22,23.5,13][p.face]:0;
  if(p.preset===5&&p.face===4)return 8.4;
  if(p.preset===7)return 20;
  return p.face===3?18:p.face===4?12:16;
}
export function fitCrown(part,p){
  if((p.cheekWidth||p.chinLength)&&(part.name==='Features'||part.name==='Face')){
    fitMandible(part,p);
  }
  const shift=crownShift(p);
  if(!shift)return;
  // A smooth shoulder at either end preserves the slope of fine stray
  // hairs at the crown and the original curvature at the brow.
  const y0=p.face<3?1662:1653;
  const v=part.p;
  const lift=y=>{
    const t=Math.min(1,Math.max(0,(1000*y-y0)/(1874-y0)));
    return .001*shift*t*t*(3-2*t);
  };
  for(let i=1;i<v.length;i+=3){
    if(v[i]<=y0*.001)continue;
    const h=v[i],d=lift(h);
    for(const morph of Object.values(part.shapes||{})){
      if(morph[i])morph[i]+=d-lift(h+morph[i]);
    }
    v[i]-=d;
  }
}

function fitMandible(part,p){
  const width=(p.cheekWidth||0)*.01,length=(p.chinLength||0)*.00135;
  const curve=(a,b,x)=>{
    const t=Math.min(1,Math.max(0,(x-a)/(b-a)));
    return t*t*(3-2*t);
  };
  const volume=(x,y,z)=>{
    const w=curve(1.43,1.49,y)*curve(1.617,1.55,y);
    const l=curve(1.408,1.443,y)*curve(1.521,1.448,y)*curve(.008,.085,z);
    return [x*(1+w*width),y-l*length];
  };
  const a=part.p,targets=Object.values(part.shapes||{});
  for(let i=0;i<a.length;i+=3){
    const x=a[i],y=a[i+1],z=a[i+2];
    if(y<1.408||y>1.641)continue;
    const [X,Y]=volume(x,y,z);
    for(const m of targets){
      if(m[i]||m[i+1]||m[i+2]){
        const [u,v]=volume(x+(m[i]||0),y+(m[i+1]||0),z+(m[i+2]||0));
        m[i]=u-X;m[i+1]=v-Y;
      }
    }
    a[i]=X;a[i+1]=Y;
  }
}
