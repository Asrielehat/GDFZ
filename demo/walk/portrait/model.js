import * as T from 'three';
import {colors,portraitDefaults,customize} from '../profile.js';
import {proportions} from './proportions.js';
import {fitCrown} from './cranium.js';
import {faceNormals,profileDriver} from './side-view.js';
import {createRig} from './rig.js';
import {makeFace} from './face.js';
import {refineFeatures} from './fine-shape.js';
import {makeHair} from './hair.js';
import {makeUniform} from './uniform.js';

export {portraitDefaults};
export function portrait(profile=portraitDefaults,remote=false){
  profile=customize({...profile,portrait:1});
  profile.design??=profile.look===2?1:1+profile.look;
  const skin=[0xffd7b9,0xf5bd97,0xc98662,0x8d543f,0xffddcb,0xde9f7d][profile.skin];
  const hair=[0x272434,0x563335,0x884b31,0x20273b,0x412931,0x603139][profile.color];
  const fit=proportions(profile);
  const parts=[],body=new T.Group(),rig=createRig(profile.outfit===4,fit);
  const head=makeFace(parts,skin,hair,profile.specs,profile);
  makeHair(parts,hair,profile.hair,profile);
  // The buzz cut derives polar coordinates from the unedited head grid.
  // Keep its registration stable when the nose or lips are adjusted.
  refineFeatures(head.face,head.details,profile);
  makeUniform(parts,skin,profile.outfit,colors.bag[profile.bag],profile,fit);
  const near=new T.Group(),far=new T.Group();
  let features,cheeks,height=0;
  for(const part of parts){
    fitCrown(part,profile);
    const shade=faceNormals(part,profile);
    height=Math.max(height,fit.bake(part));
    const mesh=part.mesh(rig);
    if(part.name==='Face'&&part.sculpted)mesh.userData.sculpted=true;
    shade?.(mesh);
    if(mesh.name==='Face'&&mesh.morphTargetDictionary?.Smile!==undefined)cheeks=mesh;
    if(mesh.name==='Features'){
      features=mesh;
      profileDriver(mesh,rig.joints.Head);
    }
    rig.attach(mesh);
    if(remote){
      near.add(mesh);
      const distant=part.distant(mesh);
      if(mesh.name==='Features')distant.onBeforeRender=mesh.onBeforeRender;
      far.add(distant);
    }
  }
  if(remote){
    const levels=new T.LOD();
    levels.addLevel(near,0);levels.addLevel(far,10,.15);
    rig.root.add(levels);
  }
  // Only the campus wrapper turns the glTF +Z front to the game's -Z front.
  const heading=new T.Group();
  heading.rotation.y=Math.PI;
  heading.add(rig.root);body.add(heading);
  let lookX=profile.lookX??0,lookY=profile.lookY??0,parted=profile.parted??0;
  let smile=profile.smile??profile.grin/100;
  let currentSmile=0,currentBlink=0;
  const saturate=v=>T.MathUtils.clamp(v,0,1);
  function expression(wide=0,blink=0){
    currentSmile=saturate(wide);
    currentBlink=saturate(blink);
    const ids=features.morphTargetDictionary,w=features.morphTargetInfluences;
    w[ids.Smile]=currentSmile;
    w[ids.Blink]=currentBlink;
    if(!cheeks)return;
    cheeks.morphTargetInfluences[cheeks.morphTargetDictionary.Smile]=currentSmile;
    // Blink takes precedence over gaze. A smile very slightly narrows
    // the opening without replacing the eyes by crescent-shaped strokes.
    w[ids.Blink]+=currentSmile*(1-currentBlink)*(profile.eyes===0?.235:.136);
    const visible=(1-w[ids.Blink])**1.81;
    const up=visible*(1-.573*Math.abs(lookX));
    w[ids.LookL]=saturate(lookX)*visible;
    w[ids.LookR]=saturate(-lookX)*visible;
    w[ids.LookUp]=saturate(lookY)*up;
    w[ids.LookDown]=saturate(-lookY)*up;
    w[ids.PartedLips]=saturate(parted)*(1-currentSmile);
  }
  function setGaze(x=0,y=0,opening=0){
    lookX=T.MathUtils.clamp(x,-1,1);lookY=T.MathUtils.clamp(y,-1,1);parted=saturate(opening);
    expression(currentSmile,currentBlink);
  }
  function setSmile(next){smile=saturate(next)}
  expression(smile,profile.blink);
  let elapsed=0;
  function pose(speed,dt,air,vy,landing,crouch=0){
    rig.pose(speed,dt,air,vy,landing,crouch);
    elapsed+=dt;
    const phase=elapsed%3.78;
    const close=T.MathUtils.smoothstep(phase,2.13,2.206);
    const open=T.MathUtils.smoothstep(phase,2.22,2.33);
    expression(smile,close-open);
  }
  function dispose(){
    const materials=new Set();
    body.traverse(ob=>{if(ob.isMesh){ob.geometry.dispose();materials.add(ob.material)}});
    for(const material of materials)material.dispose();
    rig.skeleton.dispose();
    body.removeFromParent();
  }
  return {body,rig,pose,expression,setGaze,setSmile,canLook:!!cheeks,dispose,height,eyeY:fit.eyeY,focusY:fit.focusY,
    headSize:fit.headSize,crouchDrop:rig.crouchDrop};
}
