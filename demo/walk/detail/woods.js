import * as T from 'three';
import {treeForm,twigs} from './tree-form.js';

export function woodland(parent,trees){
  if(!trees?.length)return ()=>{};
  const atlas=new T.CanvasTexture(twigs(document.createElement('canvas')));
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=2;
  const mat=new T.MeshLambertMaterial({
    map:atlas,vertexColors:true,alphaTest:.28,side:T.DoubleSide,flatShading:false
  });
  mat.name='叶簇与枝干';mat.shadowSide=T.FrontSide;
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal*=faceDirection;');
  };
  const batches=new Map(),dir=new T.Vector3(0,1,0),q=new T.Quaternion();
  const fixed=trees.map(t=>{
    const p=new T.Vector3(t.x,t.base,-t.y);
    const xf=new T.Matrix4().compose(p,q.setFromAxisAngle(dir,t.a),new T.Vector3(t.r/4,t.h/9,t.r/4));
    const sphere=new T.Sphere(p.clone().addScaledVector(dir,.55*t.h),Math.hypot(t.r*1.16,t.h*.52)+4.2);
    return {...t,xf,sphere,color:new T.Color().setRGB(.81+t.seed*.37,.82+t.seed*.25,.83+t.seed*.13)};
  });
  for(let i=0;i<5;i++){
    const capacity=trees.filter(t=>t.kind===i).length;
    if(!capacity)continue;
    for(let level=0;level<=2;level++){
      const id=i*3+level;
      const mesh=new T.InstancedMesh(treeForm(i,level),mat,capacity);
      mesh.name=['常绿乔木','嫩叶乔木','花树','棕榈','紫荆'][i]+' / '+level;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.setColorAt(0,new T.Color(0xffffff));
      mesh.instanceColor.setUsage(T.DynamicDrawUsage);
      mesh.receiveShadow=level>0;mesh.frustumCulled=false;
      // Keep the visible trees at the front. A rear tree can cast shade
      // onto the path, but only the sun pass needs its branches.
      mesh.onBeforeShadow=()=>{mesh.count=mesh.userData.sunCount};
      mesh.onAfterShadow=()=>{mesh.count=mesh.userData.viewCount};
      mesh.userData.behind=[];
      mesh.count=0;parent.add(mesh);batches.set(id,mesh);
    }
  }
  let ox=Infinity,oy=Infinity,mode=-1,aspect=0;
  const forward=new T.Vector3(),last=new T.Vector3();
  const pv=new T.Matrix4(),frustum=new T.Frustum();
  function update(x,y,m,camera){
    if(camera)camera.getWorldDirection(forward);
    if(mode===m&&camera?.aspect===aspect&&(x-ox)**2+(y-oy)**2<.63&&forward.dot(last)>.99965)return;
    aspect=camera?.aspect;
    ox=x;oy=y;mode=m;last.copy(forward);
    if(camera)frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const mesh of batches.values()){mesh.count=0;mesh.userData.behind.length=0}
    const high=[24,48,74][m],medium=[61,97,146][m],max=[214,321,446][m];
    for(const t of fixed){
      const d=(t.x-x)**2+(t.y-y)**2;
      if(d>max*max)continue;
      const seen=!camera||frustum.intersectsSphere(t.sphere);
      if(!seen&&(!m||d>59*59))continue;
      const lod=d<high*high?2:d<medium*medium?1:0;
      const mesh=batches.get(t.kind*3+lod);
      if(!seen){mesh.userData.behind.push(t);continue}
      mesh.setMatrixAt(mesh.count,t.xf);mesh.setColorAt(mesh.count++,t.color);
    }
    for(const [key,mesh] of batches){
      mesh.userData.viewCount=mesh.count;
      let count=mesh.count;
      for(const t of mesh.userData.behind){
        mesh.setMatrixAt(count,t.xf);mesh.setColorAt(count++,t.color);
      }
      mesh.userData.sunCount=count;
      mesh.visible=count!==0;
      mesh.castShadow=key%3>0&&m>0;
      if(!mesh.visible)continue;
      for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
        attr.clearUpdateRanges();attr.addUpdateRange(0,attr.itemSize*count);attr.needsUpdate=true;
      }
    }
  }
  return update;
}
