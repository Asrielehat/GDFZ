import * as T from 'three';
import {hedgeForm} from './hedge.js';
import {woodland} from './woods.js';

const up=new T.Vector3(0,1,0);
const css=c=>typeof c==='number'?'#'+c.toString(16).padStart(6,'0'):c;

// Draw all lettering on a small number of atlas pages. Repeated signs and the
// school emblem use a single painted tile and do not add separate draw calls.
async function captions(group,items){
  if(!items.length)return;
  const mark=document.querySelector('header .mark');
  if(mark&&!mark.complete)await mark.decode().catch(()=>{});
  const placed=new Map(),max=2048;
  let canvas,ctx,ox=0,oy=0,rh=0;
  const pages=[];
  for(const s of items){
    const id=[s.text,s.ink,s.background,Math.round(10*s.w/s.h)].join('/');
    if(!placed.has(id)){
      const badge=s.text==='@badge';
      const h=badge?192:Math.min(225,Math.max(54,Math.round(640*s.h/s.w)));
      const w=badge?192:Math.min(896,Math.max(60,Math.round(h*s.w/s.h)));
      if(ox+w+8>max){ox=0;oy+=rh+8;rh=0}
      if(!canvas||oy+h+8>max){
        canvas=document.createElement('canvas');canvas.width=canvas.height=max;
        ctx=canvas.getContext('2d');ox=oy=rh=0;pages.push({canvas,p:[],uv:[],ids:[]});
      }
      const x=ox+4,y=oy+4;
      const region={page:pages.at(-1),x,y,w,h};
      placed.set(id,region);
      ox+=w+8;rh=Math.max(rh,h);
      if(badge){
        if(mark?.naturalWidth)ctx.drawImage(mark,x,y,w,h);
      }else{
        if(s.background&&s.background!=='transparent'){
          ctx.fillStyle=css(s.background);ctx.fillRect(x,y,w,h);
        }
        ctx.fillStyle=css(s.ink);
        ctx.textBaseline='middle';ctx.textAlign='center';
        const chars=Array.from(s.text);
        if(h>w*1.65&&chars.length>1){
          const row=h/chars.length;
          ctx.font='bold '+Math.floor(Math.min(row*.88,w*.90))+'px "Microsoft YaHei",sans-serif';
          chars.forEach((ch,i)=>ctx.fillText(ch,x+w/2,y+row*(i+.49)));
        }else{
          ctx.font='bold '+Math.round(h*.78)+'px "Microsoft YaHei",sans-serif';
          ctx.fillText(s.text,x+w*.5,y+h*.51,w*.94);
        }
      }
    }
    const {page,x,y,w,h}=placed.get(id),i=page.p.length/3;
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      page.p.push(s.x+Math.cos(s.a)*(u-.5)*s.w,s.z+(v-.5)*s.h,-s.y-Math.sin(s.a)*(u-.5)*s.w);
      page.uv.push((x+u*w)/max,1-(y+(1-v)*h)/max);
    }
    page.ids.push(i,i+1,i+2,i,i+2,i+3);
  }
  for(const [i,page] of pages.entries()){
    const ge=new T.BufferGeometry();
    ge.setAttribute('position',new T.Float32BufferAttribute(page.p,3));
    ge.setAttribute('uv',new T.Float32BufferAttribute(page.uv,2));
    ge.setIndex(page.ids);
    const map=new T.CanvasTexture(page.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const mat=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.22,depthWrite:true,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,toneMapped:false});
    const mesh=new T.Mesh(ge,mat);mesh.name='标识图集 '+(i+1);mesh.renderOrder=2;
    group.add(mesh);
  }
}

function processOriginal(gltf,plan,art){
  const {scene:root}=gltf,removed=[],retained=new Map(),baseNodes=new Set();
  root.traverse(o=>{
    const index=gltf.parser.associations.get(o)?.nodes;
    if(index==null)return;
    const name=gltf.parser.json.nodes[index].name||o.name;
    baseNodes.add(name);
    if(plan.omit.some(re=>re.test(name))){removed.push(o);return}
    for(const [re,dx,dy,dz] of plan.shifts){
      if(re.test(name)){o.position.x+=dx;o.position.y+=dz;o.position.z-=dy}
    }
  });
  for(const o of removed)o.removeFromParent();
  for(const re of plan.omit){
    if(!Array.from(baseNodes).some(n=>re.test(n)))console.warn('No matching campus node',re);
  }
  root.updateMatrixWorld(true);
  // The same piece of furniture can occur in several buildings. A single
  // campus-wide bounding sphere keeps all of those beds, taps and trays
  // in both render passes even when standing at the front gate.
  const furnishing=/黑框木纹双层床|木色双门衣柜|可折叠座椅|保温餐盘与菜品|一楼盥洗台|标志_·_(寝_室|盥洗室|餐_具_回_收)/;
  const furniture=[],centre=new T.Vector3();
  function remember(mesh){
    if(!furnishing.test(mesh.name))return;
    const b=new T.Box3().setFromObject(mesh);
    if(!b.isEmpty())furniture.push({mesh,b});
  }
  root.traverse(o=>{
    if(!o.isMesh)return;
    const src=o.material;
    const name=o.parent.name+o.name;
    o.material=/门柱校名|楼顶校名|校训下联|楼前标语/.test(name)?
      art.make('inscription',/楼顶校名/.test(name)?0xab584e:0xf3c675):art.base(src);
    o.receiveShadow=true;
    o.castShadow=!o.material.transparent&&!/校园底板|园路|步道|田径场与足球场|篮球场组|校外路面/.test(o.parent.name+o.name)
      &&!/灯管|路灯罩|导光字|水面/.test(src.name);
    let id=o.geometry.uuid+o.material.uuid;
    if(furnishing.test(o.name)){
      if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
      centre.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);
      id+='/'+Math.floor(centre.x/42)+'/'+Math.floor(centre.z/42);
    }
    if(!retained.has(id))retained.set(id,[]);
    retained.get(id).push(o);
  });
  for(const set of retained.values()){
    if(set.length<3){for(const o of set)remember(o);continue}
    const first=set[0],mesh=new T.InstancedMesh(first.geometry,first.material,set.length);
    mesh.name='原模型 · '+first.name;
    mesh.castShadow=first.castShadow;mesh.receiveShadow=true;
    set.forEach((o,i)=>{mesh.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});
    mesh.computeBoundingSphere();root.add(mesh);remember(mesh);
  }
  function fitOut(x,y,mode){
    const reach=[35,55,83][mode];
    for(const {mesh,b} of furniture){
      const dx=Math.max(b.min.x-x,0,x-b.max.x),dz=Math.max(b.min.z+y,0,-y-b.max.z);
      mesh.visible=dx*dx+dz*dz<reach*reach;
    }
  }
  return {root,omitted:removed.length,fitOut};
}

function clippedShrub(level){
  const {points,faces,tint}=hedgeForm(level),geo=new T.BufferGeometry(),indices=[];
  for(const f of faces)for(let j=1;j<f.length-1;j++)indices.push(f[0],f[j],f[j+1]);
  geo.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,y,z])=>[x,z,-y]),3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tint.flat(),3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function structures(group,plan,art){
  const blocks=new Map(),shapes=new Map(),triangles=new Map(),lod=[];
  const hedges=[0,1,2].map(clippedShrub);
  const dir=new T.Vector3(),p=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(),matrix=new T.Matrix4();
  function shape(tag,fn){
    if(!shapes.has(tag))shapes.set(tag,fn());
    return shapes.get(tag);
  }
  for(const a of plan.draw){
    const [kind,paint,,x,y,z,w,d,h,r,sides]=a;
    const {kind:finish,color}=art.paint(paint);
    if(kind==='tri'){
      if(!triangles.has(finish))triangles.set(finish,{v:[],c:[]});
      const {v,c}=triangles.get(finish);
      for(let i=3;i<12;i+=3){v.push(a[i],a[i+2],-a[i+1]);c.push(color.r,color.g,color.b)}
      continue;
    }
    let geo,tag,major,minor;
    if(kind==='beam'){
      dir.set(w-x,h-z,y-d);
      major=dir.length();minor=2*r;
      if(major<.00001)continue;
      p.set((x+w)/2,(h+z)/2,-(y+d)/2);
      q.setFromUnitVectors(up,dir.normalize());scale.set(r,major,r);
      const n=sides<=8?6:sides<=14?10:16;
      tag='c'+n+'-1';
      geo=shape(tag,()=>new T.CylinderGeometry(1,1,1,n));
    }else{
      p.set(x,z,-y);
      if(kind==='cylinder'){
        const ratio=Math.round(r/w*1000)/1000;
        const n=h<=8?8:h<=16?12:h<=28?24:h<=48?40:h;
        tag='c'+n+'-'+ratio;
        geo=shape(tag,()=>new T.CylinderGeometry(ratio,1,1,n));
        q.identity();scale.set(w,d,w);
        major=Math.max(w*2,d);minor=Math.min(w*2,d);
      }else{
        tag=kind;
        q.setFromAxisAngle(up,r);
        if(finish==='hedge'){
          tag='hedge';
          geo=hedges[2];
          scale.set(w,h,d);
        }else if(kind==='box'){
          geo=shape(tag,()=>new T.BoxGeometry());
          scale.set(w,h,d);
        }else{
          geo=shape(tag,()=>new T.SphereGeometry(1,9,6));
          scale.set(w,h,d);
        }
        major=Math.max(w,h,d);minor=Math.min(w,h,d);
      }
    }
    if(minor<=0||major<=0)continue;
    let tier=major>3.5||major>1.45&&minor>.18?2:major>1.05||minor>.11?1:0;
    if(kind==='beam'&&minor<.076&&major<5)tier=0;
    if(finish==='light'&&major>.3)tier=Math.max(tier,1);
    const size=finish==='hedge'?18:[38,55,90][tier];
    const key=[tag,finish,tier,Math.floor((p.x+size/2)/size),Math.floor((p.z+size/2)/size)].join('/');
    if(!blocks.has(key))blocks.set(key,{geo,finish,tier,matrices:[],colors:[]});
    const block=blocks.get(key);
    matrix.compose(p,q,scale);
    matrix.toArray(block.matrices,block.matrices.length);
    block.colors.push(color.r,color.g,color.b);
  }
  for(const [key,b] of blocks){
    const mat=art.make(b.finish);
    const ob=new T.InstancedMesh(b.geo,mat,b.colors.length/3);
    ob.name='构件 / '+key;
    ob.instanceMatrix.array.set(b.matrices);
    ob.instanceColor=new T.InstancedBufferAttribute(new Float32Array(b.colors),3);
    ob.computeBoundingSphere();
    ob.castShadow=!mat.transparent&&b.finish!=='light'&&b.tier>0;
    ob.receiveShadow=true;
    group.add(ob);
    const {center,radius}=ob.boundingSphere;
    lod.push({ob,x:center.x,y:-center.z,radius,tier:b.tier,cast:ob.castShadow,hedge:b.finish==='hedge'});
  }
  for(const [finish,{v,c}] of triangles){
    const ge=new T.BufferGeometry();
    ge.setAttribute('position',new T.Float32BufferAttribute(v,3));
    ge.setAttribute('color',new T.Float32BufferAttribute(c,3));ge.computeVertexNormals();
    const base=art.make(finish,0xffffff,true);
    base.vertexColors=true;
    const ob=new T.Mesh(ge,base);ob.name='自由曲面 / '+finish;
    ob.castShadow=!base.transparent;ob.receiveShadow=true;group.add(ob);
  }
  const ranges=[[25,60,167],[47,100,265],[76,156,400]];
  let lastX=Infinity,lastY=Infinity,lastMode=-1;
  function refresh(x,y,mode){
    if(lastMode===mode&&(x-lastX)**2+(y-lastY)**2<.24)return;
    lastX=x;lastY=y;lastMode=mode;
    for(const b of lod){
      const d=(b.x-x)**2+(b.y-y)**2;
      b.ob.visible=d<(b.radius+ranges[mode][b.tier])**2;
      b.ob.castShadow=b.cast&&mode>0&&d<(b.radius+(mode===2?75:51))**2;
      if(b.hedge&&b.ob.visible){
        const near=b.radius+[9,17,27][mode],mid=b.radius+[23,39,59][mode];
        b.ob.geometry=hedges[d<near*near?2:d<mid*mid?1:0];
      }
    }
  }
  return {refresh,groups:blocks.size};
}

export async function architecture(scene,gltf,plan,art){
  const {root,omitted,fitOut}=processOriginal(gltf,plan,art);
  const group=new T.Group();group.name='大学城校区 · 可编辑构件';
  const result=structures(group,plan,art);
  const forest=woodland(group,plan.trees);
  await captions(group,plan.signs);
  scene.add(root,group);
  return {...result,omitted,group,root,refresh(x,y,quality,camera){
    fitOut(x,y,quality);result.refresh(x,y,quality);forest(x,y,quality,camera);
  }};
}
