import * as T from 'three';

// The modelling frame is in millimetres. X goes right in a front view,
// Y is height and Z points towards the viewer. The rig uses metres.
export const TAU = 2*Math.PI;
export const mix=(a,b,t)=>a+(b-a)*t;
export const clamp=x=>Math.min(1,Math.max(0,x));
export const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
export const bell=(v,r)=>Math.exp(-(v*v)/(r*r));
export const pow=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k);
export const add=(a,b)=>a.map((v,i)=>v+b[i]);
export const sub=(a,b)=>a.map((v,i)=>v-b[i]);
export const scale=(a,s)=>a.map(v=>v*s);
export const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
export const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
export const unit=a=>scale(a,1/(Math.hypot(...a)||1));
const palette=new Map();
export function rgb(hex){
  if(Array.isArray(hex))return hex;
  if(!palette.has(hex))palette.set(hex,new T.Color(hex).toArray());
  return palette.get(hex);
}
export const tint=(a,b,t)=>{const end=rgb(b);return rgb(a).map((v,i)=>mix(v,end[i],t))};
export const shade=(a,k)=>scale(rgb(a),k);

// Interpolate explicit control points, including their cross-section radii.
export function spline(rows,t){
  const n=rows.length-1,x=clamp(t)*n,i=Math.min(n-1,Math.floor(x)),f=x-i;
  const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(n,i+2)];
  return b.map((v,j)=>v+.5*f*((c[j]-a[j])+f*((2*a[j]-5*v+4*c[j]-d[j])+
    f*(3*(v-c[j])+d[j]-a[j]))));
}
export function section(rows,y){
  let i=0;
  while(i<rows.length-2 && y>rows[i+1][0])i++;
  const f=clamp((y-rows[i][0])/(rows[i+1][0]-rows[i][0]));
  return spline(rows,(i+f)/(rows.length-1));
}

// Weld grid seams, interpolate vertex colours and assign up to four influences.
// A part uses one draw call even when composed of many disconnected surfaces.
export class Part{
  constructor(name,skin,material={}){
    this.name=name;this.skin=skin;this.material=material;
    this.p=[];this.c=[];this.f=[];this.j=[];this.w=[];this.grids=[];
  }
  vertex(p,colour,bind=this.skin){
    const id=this.p.length/3;
    this.p.push(p[0]*.001,p[1]*.001,p[2]*.001);
    this.c.push(...rgb(colour));
    const skin=typeof bind==='function'?bind(...p):bind;
    if(typeof skin==='string'){
      this.j.push(skin,'Root','Root','Root');this.w.push(1,0,0,0);
    }else{
      const total=skin.reduce((s,[,w])=>s+w,0);
      for(let i=0;i<4;i++){
        const weight=(skin[i]?.[1]??0)/total;
        this.j.push(weight>0?skin[i][0]:'Root');this.w.push(weight);
      }
    }
    return id;
  }
  // Winding follows du cross dv. Wrap only along the first coordinate.
  grid(n,m,fn,{loop=false,flip=false,caps=false,farStep=2,join=null}={}){
    const start=this.p.length/3, stride=loop?n:n+1;
    // A stitched patch may reuse existing edge vertices. Both LODs then
    // resolve to the same skin weights and normals along a moving seam.
    const indices=join?new Uint32Array(stride*(m+1)):null;
    const grid={start,n,m,loop,flip,caps,farStep,indices};
    this.grids.push(grid);
    for(let j=0;j<=m;j++){
      for(let i=0;i<stride;i++){
        if(join){
          const shared=join(i,j);
          if(shared!=null){indices[j*stride+i]=shared;continue}
          indices[j*stride+i]=this.p.length/3;
        }
        const [v,c,b]=fn(i/n,j/m,i,j);
        this.vertex(v,c,b);
      }
    }
    this.triangles(this.f,grid,false);
    return grid;
  }
  // The distant version addresses a subset of the same vertices, including
  // endpoints and seams. The GPU buffers for colour, normals and skin are shared.
  triangles(index,{start,n,m,loop,flip,caps,farStep=2,indices},far){
    // Sub-pixel fibres vanish beyond the high-detail range. The coloured
    // scalp or underlying brow already contains the corresponding tone.
    if(far&&farStep===0)return;
    const stride=loop?n:n+1;
    const cols=far&&n>5?Math.max(4,Math.round(n/farStep)):n;
    const rows=far&&m>4?Math.ceil(m/farStep):m;
    const at=(i,j)=>{
      const k=Math.round(j*m/rows)*stride+Math.round(i*n/cols)%stride;
      return indices?indices[k]:start+k;
    };
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);
      if(flip)index.push(a,d,b,b,d,c);
      else index.push(a,b,d,b,c,d);
    }
    if(caps){
      for(let i=1;i<cols-1;i++){
        const a=at(0,0),b=at(0,rows),p=at(i,0),q=at(i+1,0),r=at(i,rows),t=at(i+1,rows);
        if(flip)index.push(a,p,q,b,t,r);
        else index.push(a,q,p,b,r,t);
      }
    }
  }
  distant(mesh){
    const faces=[];
    for(const grid of this.grids)this.triangles(faces,grid,true);
    const geo=new T.BufferGeometry();
    for(const [k,attribute] of Object.entries(mesh.geometry.attributes))geo.setAttribute(k,attribute);
    geo.morphAttributes=mesh.geometry.morphAttributes;
    geo.morphTargetsRelative=mesh.geometry.morphTargetsRelative;
    geo.setIndex(faces);
    const ob=mesh.clone(false);
    ob.geometry=geo;
    if(mesh.morphTargetInfluences)ob.morphTargetInfluences=mesh.morphTargetInfluences;
    return ob;
  }
  // A stack of elliptical sections. Rows are [height, width radius,
  // depth radius, centre X, centre Z, optional superellipse exponent].
  loft(rows,colour,n=28,steps=2,warp=null,skin=this.skin,caps=true){
    const size=(rows.length-1)*steps;
    const rings=Array.from({length:size+1},(_,i)=>spline(rows,i/size));
    this.grid(n,size,(u,v,i,j)=>{
      const [y,rx,rz,x=0,z=0,p=1]=rings[j],a=u*TAU;
      const pt=[x+rx*pow(Math.sin(a),p),y,z+rz*pow(Math.cos(a),p)];
      const out=warp?warp(pt,a,v):pt;
      return [out,typeof colour==='function'?colour(out,a,v):colour,skin];
    },{loop:true,caps});
  }
  oval([x,y,z],[rx,ry,rz],colour,n=16,m=10,transform=null,skin=this.skin){
    this.grid(n,m,(u,v)=>{
      const a=u*TAU,b=(v-.5)*(Math.PI-.002),r=Math.cos(b);
      let p=[x+rx*r*Math.sin(a),y+ry*Math.sin(b),z+rz*r*Math.cos(a)];
      if(transform)p=transform(p,u,v);
      return [p,typeof colour==='function'?colour(p,u,v):colour,skin];
    },{loop:true,caps:true});
  }
  // Parallel transport prevents twists in a swept, tapered elliptical tube.
  // The guide points along the thin, front-facing axis of a ribbon.
  sweep(rows,colour,n=8,steps=3,guide=[0,0,1],skin=this.skin){
    const count=(rows.length-1)*steps;
    const rings=Array.from({length:count+1},(_,i)=>spline(rows,i/count));
    let normal=guide;
    const frames=rings.map((_,j)=>{
      const tangent=unit(sub(rings[Math.min(count,j+1)].slice(0,3),rings[Math.max(0,j-1)]));
      if(Math.abs(dot(normal,tangent))>.997)normal=Math.abs(tangent[0])<.8?[1,0,0]:[0,1,0];
      const side=unit(cross(tangent,normal));normal=unit(cross(side,tangent));
      return [side,normal];
    });
    this.grid(n,count,(u,v,i,j)=>{
      const [x,y,z,r,h=r]=rings[j],a=u*TAU,[side,out]=frames[j];
      const pt=add([x,y,z],add(scale(side,r*Math.cos(a)),scale(out,h*Math.sin(a))));
      return [pt,typeof colour==='function'?colour(pt,a,v):colour,skin];
    },{loop:true,caps:true,flip:true});
  }
  mesh(rig){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    if(this.shapes){
      geo.morphTargetsRelative=true;
      geo.morphAttributes.position=Object.entries(this.shapes).map(([name,delta])=>{
        const values=new Float32Array(this.p.length);
        delta.forEach((value,i)=>{values[i]=value});
        const shape=new T.BufferAttribute(values,3);
        shape.name=name;
        return shape;
      });
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.j.map(k=>{
      if(!rig.ids.has(k))throw Error('Unbound bone '+k);
      return rig.ids.get(k);
    }),4));
    geo.setAttribute('skinWeight',new T.Float32BufferAttribute(this.w,4));
    geo.setIndex(this.f);geo.computeVertexNormals();
    if(this.normalHints){
      const normals=geo.getAttribute('normal');
      for(const [index,hint] of this.normalHints){
        const fallback=hint.slice(0,3),amount=hint[3];
        const current=[normals.getX(index),normals.getY(index),normals.getZ(index)];
        const value=unit(current.map((v,i)=>mix(v,fallback[i],amount)));
        normals.setXYZ(index,...value);
      }
    }
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.74,...this.material});
    mat.name=this.name;
    const ob=new T.SkinnedMesh(geo,mat);
    ob.name=this.name;ob.castShadow=!mat.transparent;ob.receiveShadow=true;
    ob.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.35);
    return ob;
  }
}
