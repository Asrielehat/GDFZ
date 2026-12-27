// All source coordinates use the Blender XY ground plane and Z in metres.
// The same recipe feeds rendering, physics, the map and the offline exporter.
export function makeKit(base){
  const draw=[],signs=[],volumes=[],zones=[],places=[],lifts=[],omit=[],shifts=[];
  const hiddenSurfaces=new Set(),hiddenVolumes=new Set();
  const finite=(...numbers)=>numbers.every(Number.isFinite);
  const rect=(x0,y0,x1,y1,a)=>{
    if(!finite(x0,y0,x1,y1,a)||x0===x1||y0===y1)throw Error('Empty rectangle '+[x0,y0,x1,y1,a]);
    const c=Math.cos(a),s=Math.sin(a),x=(x0+x1)/2,y=(y0+y1)/2;
    const dx=Math.abs(x1-x0)/2,dy=Math.abs(y1-y0)/2;
    return [[-dx,-dy],[dx,-dy],[dx,dy],[-dx,dy]].map(([u,v])=>[x+u*c-v*s,y+u*s+v*c]);
  };
  function range(set,limit,a,b=a){
    if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<a||b>=limit)throw Error('Base layout range '+[a,b]);
    for(let i=a;i<=b;i++)set.add(i);
  }
  let group='campus';
  // Keep primitive records compact. The renderer buckets by region and size,
  // then instances common geometry with per-instance colours and transforms.
  const emit=(type,mat,...args)=>draw.push([type,mat,group,...args]);
  const box=(mat,x,y,z,w,d,h,a=0)=>emit('box',mat,x,y,z,w,d,h,a);
  const sign=(text,x,y,z,w,h,a=0,ink='#fff',background='transparent')=>
    signs.push({text:String(text),x,y,z,w,h,a,ink,background,group});
  function block(x0,y0,x1,y1,z0,z1,a=0,type=0){
    if(!finite(z0,z1)||z0>=z1)throw Error('Invalid blocker '+[x0,y0,x1,y1,z0,z1]);
    volumes.push([z0,z1,rect(x0,y0,x1,y1,a),type]);
  }
  const api={
    group(label){group=label},box,sign,block,
    glass:(x,y,z,w,d,h,a=0)=>box('glass',x,y,z,w,d,h,a),
    badge:(x,y,z,size,a=0)=>sign('@badge',x,y,z,size,size,a),
    beam:(mat,p,q,radius,sides=8)=>emit('beam',mat,...p,...q,radius,sides),
    cylinder:(mat,x,y,z,r,h,sides=12,rt=r)=>emit('cylinder',mat,x,y,z,r,h,sides,rt),
    ellipsoid:(mat,x,y,z,rx,ry,rz,a=0)=>emit('ellipsoid',mat,x,y,z,rx,ry,rz,a),
    tri:(mat,p,q,r)=>emit('tri',mat,...p,...q,...r),
    surface:(x0,y0,x1,y1,z,a=0)=>block(x0,y0,x1,y1,z-.12,z,a,1),
    zone:(name,x,y,w,d,levels,kind='academic',a=0,stairs=[])=>zones.push({name,x,y,w,d,levels,kind,a,stairs}),
    stop:(name,x,y,yaw,z=0,pitch=.06)=>places.push([name,x,y,yaw,z,pitch]),
    lift:(name,x,y,yaw,levels)=>lifts.push({name,x,y,yaw,levels}),
    remove:pattern=>omit.push(pattern),
    shift:(pattern,dx,dy,dz)=>shifts.push([pattern,dx,dy,dz]),
    removeSurfaces:(a,b)=>range(hiddenSurfaces,base.surfaces.length,a,b),
    // Water stays solid to walking at its bank but is open to a camera
    // or a pedestrian using a bridge over it. Retain the outline from GLB.
    pond(index,level){
      const [z,p]=base.surfaces[index];
      if(z>=0||p.length<12||!finite(level))throw Error('Expected original pond');
      range(hiddenSurfaces,base.surfaces.length,index);
      volumes.push([-1,level,p,0]);
    },
    removeVolumes:(a,b)=>range(hiddenVolumes,base.volumes.length,a,b)
  };
  function finish(){
    for(const d of draw){
      if(d[1]==null||!d.slice(3).every(Number.isFinite))throw Error('Invalid primitive '+d.join(' '));
    }
    for(const s of signs)if(!finite(s.x,s.y,s.z,s.w,s.h,s.a))throw Error('Invalid sign '+JSON.stringify(s));
    const layout={...base,
      surfaces:base.surfaces.filter((_,i)=>!hiddenSurfaces.has(i)),
      volumes:base.volumes.filter((_,i)=>!hiddenVolumes.has(i)).concat(volumes),
      zones:[...base.zones,...zones]};
    return {draw,signs,places,lifts,omit,shifts,layout,
      changes:{surfaces:hiddenSurfaces.size,volumes:hiddenVolumes.size,inserted:volumes.length}};
  }
  return {api,finish};
}
