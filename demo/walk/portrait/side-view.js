import {smooth} from './surface.js';

// Lighting normals are deliberately softer than the silhouette around the
// nose and lips. Retain the actual sculpted geometry (also in GLB). This
// keeps a profile readable without printing a harsh shadow on the front.
export function faceNormals(part,profile){
  if(!part.sideLandmarks)return;
  const youth=profile.face<3;
  const [nose,lip]=part.sideLandmarks;
  const ids=[];
  for(let i=0;i<part.p.length;i+=3){
    const x=part.p[i]*1000,y=part.p[i+1]*1000,z=part.p[i+2]*1000;
    if(z<54||y<nose-160||y>nose+115||Math.abs(x)>161)continue;
    const u=Math.abs(x);
    const n=smooth(38,13,u)*smooth(37,14,Math.abs(y-nose-1.8));
    const mouth=smooth(51,9,u)*smooth(29,4,Math.abs(y-lip));
    const middle=smooth(76,16,u)*smooth(85,48,Math.abs(y-nose));
    const cheek=youth?.749*smooth(161,71,u)*smooth(60,116,z)*smooth(151,88,Math.abs(y-nose)):0;
    // Preserve the actual plane change at the lobule and the curled lip.
    const w=part.sculpted?Math.max(.241*n,.341*mouth,.182*middle,.61*cheek*(1-.507*n-.266*mouth)):
      Math.max(.932*n,.684*mouth,.348*middle,cheek);
    if(w>.005)ids.push([i/3,w,x/(youth?185:172),(y-nose-14)/(youth?294:307)]);
  }
  return mesh=>{
    const a=mesh.geometry.attributes.normal;
    for(const [i,w,x,y] of ids){
      const k=(1-w),nx=a.getX(i)*k+x*w,ny=a.getY(i)*k+y*w,nz=a.getZ(i)*k+w;
      const mag=Math.hypot(nx,ny,nz);
      if(mag>1e-5)a.setXYZ(i,nx/mag,ny/mag,nz/mag);
    }
  };
}

// Rebuild the projected line of the lips along the *actual* cheek. The
// centre of the mouth, the corners, inner mouth, teeth and tongue travel on
// the same surface. Store the two ends plus mid-arc and smile corrections.
// All keys are visible and editable in Blender, with zero values at rest.
export function mouthTurn(part,begin,front,lip,p,smile,gain=1){
  const keys=part.turn={},female=p.face>=3;
  const distance=female?(p.face===4?38.3:39.7):51.8;
  for(const s of [-1,1]){
    const side=s>0?'L':'R';
    const end=keys['Profile'+side]=[],arc=keys['Cheek'+side]=[],happy=keys['Grin'+side]=[];
    for(let i=begin;i<part.p.length;i+=3){
      const x=part.p[i]*1e3,y=part.p[i+1]*1e3;
      // At 90 degrees the mouth corner can be seen just inside the near
      // cheek. Shorten the opening across the jaw and lift the back corner.
      const move=(x,y,t)=>{
        t*=gain;
        const a=x+t*(s*distance-x*.325);
        const b=y+t*((lip-y)*.154+x*s*.061+(female?1.15:1.32));
        return [a-x,b-y,front(a,b)-front(x,y)];
      };
      const target=move(x,y,1),half=move(x,y,.5);
      const raised=move(x+(smile[i]||0)*1e3,y+(smile[i+1]||0)*1e3,1);
      for(let j=0;j<3;j++){
        end[i+j]=.001*target[j];
        arc[i+j]=.001*(half[j]-target[j]*.5);
        happy[i+j]=.001*(raised[j]-target[j]);
      }
    }
  }
}

// Use head-local sight lines. Viewports in the same frame can see different
// weights. Morphing takes place on the bound vertices before skinning.
export function profileDriver(mesh,head){
  const ids=mesh.morphTargetDictionary;
  if(ids?.ProfileL===undefined)return;
  const weights=mesh.morphTargetInfluences;
  mesh.onBeforeRender=(renderer,scene,camera)=>{
    const m=head.matrixWorld.elements,c=camera.matrixWorld.elements;
    const ortho=camera.isOrthographicCamera;
    const x=ortho?c[8]:c[12]-m[12],y=ortho?c[9]:c[13]-m[13],z=ortho?c[10]:c[14]-m[14];
    const a=Math.atan2(x*m[0]+y*m[1]+z*m[2],x*m[8]+y*m[9]+z*m[10]);
    const yaw=Math.abs(a);
    const amount=smooth(.428,1.674,yaw)*smooth(2.372,1.891,yaw);
    for(const side of ['L','R']){
      const t=(a>0)===(side==='L')?amount:0;
      weights[ids['Profile'+side]]=t;
      weights[ids['Cheek'+side]]=4*t*(1-t);
      weights[ids['Grin'+side]]=weights[ids.Smile]*t;
    }
  };
}
