import * as T from 'three';
import {mix,smooth,clamp,TAU} from './surface.js';
import {drapeWeights} from './drape.js';
import {gait,step,crouchPace} from './stride.js';
import {secondary} from './secondary.js';

export const side=s=>s>0?'L':'R';
export const blend=(a,b,t)=>[[a,1-t],[b,t]];
export function torsoSkin(x,y,z){
  // Lift the lower edge on the stepping side without pulling the whole trunk.
  if(y<1060){
    const lift=.135*smooth(1020,846,y)*smooth(-87,80,z);
    const left=smooth(-88,88,x),spine=smooth(910,1105,y);
    return [['Hips',(1-lift)*(1-spine)],['Spine',(1-lift)*spine],
      ['ThighL',lift*left],['ThighR',lift*(1-left)]];
  }
  if(y<1110)return blend('Hips','Spine',smooth(910,1105,y));
  return blend('Spine','Chest',smooth(1110,1330,y));
}
export function armSkin(s){
  const k=side(s);
  return (x,y)=>{
    if(y>=1220){
      const pull=smooth(1437,1220,y);
      const outside=smooth(157,265,Math.abs(x));
      return blend('Clavicle'+k,'UpperArm'+k,pull+(1-pull)*outside*.91);
    }
    if(y>=930)return blend('UpperArm'+k,'ForeArm'+k,smooth(1124,982,y));
    return blend('ForeArm'+k,'Hand'+k,smooth(839,765,y));
  };
}
export function legSkin(s){
  const k=side(s);
  return (x,y,z)=>{
    if(y>658)return blend('Hips','Thigh'+k,smooth(930,749,y));
    if(y>256)return blend('Thigh'+k,'Shin'+k,smooth(574,399,y));
    if(y>97)return blend('Shin'+k,'Foot'+k,smooth(152,97,y));
    return blend('Foot'+k,'Toe'+k,smooth(78,118,z));
  };
}

export function createRig(skirt=false,fit={point:(...xyz)=>xyz,scale:1}){
  const root=new T.Group(),bones=[],ids=new Map(),rest={},joints={};
  root.name='CampusPortrait';
  function bone(name,parent,x,y,z){
    const b=new T.Bone(),p=new T.Vector3(...fit.point(x,y,z)).multiplyScalar(.001);
    rest[name]=p;b.name=name;b.position.copy(p);
    if(parent)b.position.sub(rest[parent]);
    (joints[parent]||root).add(b);
    ids.set(name,bones.length);bones.push(b);joints[name]=b;
  }
  bone('Root',null,0,0,0);
  bone('Hips','Root',0,903,0);
  bone('Spine','Hips',0,1100,0);
  bone('Chest','Spine',0,1290,0);
  bone('Neck','Chest',0,1440,-8);
  bone('Head','Neck',0,1550,-7);
  for(const s of [-1,1]){
    const k=side(s);
    bone('Clavicle'+k,'Chest',s*60,1412,-9);
    bone('UpperArm'+k,'Clavicle'+k,s*226,1338,-3);
    bone('ForeArm'+k,'UpperArm'+k,s*263,1053,-23);
    bone('Hand'+k,'ForeArm'+k,s*272,801,24);
    bone('Thigh'+k,'Hips',s*90,898,0);
    bone('Shin'+k,'Thigh'+k,s*102,487,9);
    bone('Foot'+k,'Shin'+k,s*109,104,0);
    bone('Toe'+k,'Foot'+k,s*117,43,120);
  }
  root.updateMatrixWorld(true);
  const skeleton=new T.Skeleton(bones);
  let drape;
  const animated=[],effects=[];
  function attach(mesh){
    if(mesh.name==='Pleats')drape=mesh;
    const update=secondary(mesh,fit,{rest,ids});
    if(update)effects.push(update);
    if(update||mesh===drape)animated.push(mesh);
    root.add(mesh);
    mesh.bind(skeleton,new T.Matrix4());
  }
  const {Hips,Spine,Chest,Head,Neck}=joints;
  const scale=fit.scale;
  const chestRest=Chest.position.clone();
  const segment=(a,b)=>rest[a].clone().sub(rest[b]).divideScalar(scale);
  const thighVector=segment('ThighL','ShinL'),calfVector=segment('ShinL','FootL');
  const l1=Math.hypot(thighVector.y,thighVector.z);
  const l2=Math.hypot(calfVector.y,calfVector.z);
  const restUpper=Math.atan2(-thighVector.z,thighVector.y);
  const restLower=Math.atan2(-calfVector.z,calfVector.y);
  const standing=rest.Hips.y/scale;
  const socket=segment('ThighL','Hips');
  const ankle=rest.FootL.y/scale;
  const toes=segment('ToeL','FootL');
  const pivots={ballY:-toes.y,ballZ:toes.z,heelY:ankle,heelZ:fit.point(109,0,-79)[2]*.001/scale};
  const radial=rest.FootL.x/scale;
  const lateral=radial-socket.x;
  const ankleTarget=new T.Vector3(),inverseHip=new T.Quaternion(),legRotation=new T.Quaternion();
  const shoeTilt=new T.Euler(),shoeRotation=new T.Quaternion();
  // Phase is in radians. Exported clips and live movement sample the same pose.
  function sample(phase,speed=0,air=false,vy=0,landing=0,breath=0,crouch=0){
    const low=air?0:clamp(crouch);
    const cycle=gait(speed,low,scale);
    const {run,amount:stride}=cycle;
    // Blend the tuck in while rising, and return to the current stride just
    // before touchdown. A squared compression keeps the IK knee from snapping.
    const float=air?clamp(1-(vy/5.45)**2):0;
    const gather=smooth(0,.655,float);
    const impact=(1-low)*Math.sin(Math.PI*clamp(landing/.14))**2;
    const bounce=Math.cos(phase)**2;
    const swing=stride*Math.sin(phase);
    const sink=cycle.reach*mix(mix(.078,.011,run),mix(.028,.051,run),bounce);
    const hipHeight=mix(standing-sink-.079*impact,.386-.013*stride*(1-bounce),low);
    const shift=(.196+.043*stride)*low;
    const lean=.229*low;
    const relax=(fit.stylized?1:fit.natural?.53:0)*(1-smooth(0,.65,speed))*(1-low)*(1-gather)*(1-impact);
    const roll=.027*stride*Math.cos(phase)*(1-.58*low)+.034*relax;
    Hips.position.set(scale*(-.022*stride*Math.cos(phase)+.026*relax),scale*(hipHeight-.007*relax),-scale*shift);
    Hips.rotation.set(lean,-.066*swing*(1-.57*low)+.049*relax,roll);
    inverseHip.copy(Hips.quaternion).invert();
    const twist=swing*(1-.62*low);
    const inhale=breath*(1-.53*gather-.25*low);
    const recoil=stride*(1-low)*Math.cos(2*phase-.68);
    Chest.position.y=chestRest.y+scale*(.0043*inhale-.0032*recoil);
    Chest.position.z=chestRest.z+scale*(.0019*inhale+.0024*run*recoil);
    Spine.rotation.set(.086*run+.082*impact+.058*gather+.229*low,.106*twist-.058*relax,-roll*.84-.025*relax);
    Chest.rotation.set(.076*run+.054*impact+.009*breath+.113*low,.095*twist-.055*relax,.009*breath-.013*relax);
    Neck.rotation.x=-.032*run-.012*breath-.24*low;
    Head.rotation.set(-.092*run+.05*impact+.016*breath-.257*low,-.112*twist+.028*breath+.066*relax,-.014*breath+.02*relax);
    let kneeL=0,kneeR=0;
    for(const s of [-1,1]){
      const k=side(s),a=swing*s;
      const thigh=joints['Thigh'+k],shin=joints['Shin'+k],foot=joints['Foot'+k];
      const upper=joints['UpperArm'+k],fore=joints['ForeArm'+k],hand=joints['Hand'+k];
      // Put the world ankle target in pelvis space before the leg solve. This
      // cancels yaw and lateral weight shift instead of dragging planted feet.
      const {z,lift,pitch,toe}=step(phase,s,cycle,pivots);
      if(drape){
        const knee=smooth(.38,.735,low)*smooth(.048,.264,z);
        if(s>0)kneeL=knee;else kneeR=knee;
      }
      ankleTarget.set(s*radial,ankle+lift,z+(.017-.042*s)*relax)
        .multiplyScalar(scale).sub(Hips.position).divideScalar(scale).applyQuaternion(inverseHip);
      const localX=ankleTarget.x-s*socket.x,localY=ankleTarget.y-socket.y;
      const dz=ankleTarget.z-socket.z;
      const dy=Math.sqrt(Math.max(0,localY*localY+localX*localX-lateral*lateral));
      const bank=Math.atan2(localX,-localY)-Math.atan2(s*lateral,dy);
      const limit=l1+l2-.0062*stride;
      const gap=limit-Math.hypot(dy,dz);
      const band=.021*stride;
      const r=gap>=band?limit-gap:band?limit-band*(1-Math.tanh(1-gap/band)):limit;
      const bend=Math.acos(T.MathUtils.clamp((r*r-l1*l1-l2*l2)/(2*l1*l2),-1,1));
      const hip=-Math.atan2(dz,dy)-Math.atan2(l2*Math.sin(bend),l1+l2*Math.cos(bend));
      thigh.rotation.set(hip+restUpper,0,bank,'ZXY');
      shin.rotation.x=bend+restLower-restUpper;
      legRotation.copy(Hips.quaternion).multiply(thigh.quaternion).multiply(shin.quaternion);
      shoeRotation.setFromEuler(shoeTilt.set(pitch,s*.124*relax,0));
      foot.quaternion.copy(legRotation.invert()).multiply(shoeRotation);
      joints['Toe'+k].rotation.x=toe;
      const pump=s*stride*Math.sin(phase-.17);
      const arm=pump*(.371+run*.251)+stride*(.095+.157*run);
      joints['Clavicle'+k].rotation.set(.008*stride,.022*twist,s*(.018*run+.009*twist+.012*inhale));
      const spread=skirt?.153*Math.sin(Math.PI*low)+.056*low:0;
      upper.rotation.set(mix(arm+(s*.074+.022)*relax,skirt?-1.523+.04*a:-1.377+.108*a,low),
        s*.026,s*(.009*breath+.025*stride+.051*run-.009*low+.006*relax+spread));
      const elbow=-.16*stride-1.068*run+pump*(.092+.127*run)-.054*impact-.037*relax;
      fore.rotation.set(mix(elbow,-.317-.1*a,low),-s*.055*run,-s*(skirt?.215:.316)*low);
      hand.rotation.set(.043*a+.062*run+.887*low,-s*(.032+.08*run),-s*(.024+.038*stride+.048*low));
      if(gather){
        const knee=.53+.69*float;
        const tuck=s===1?-(skirt?.26+.33*float:.41+.59*float):.13+.1*float;
        thigh.rotation.x=mix(thigh.rotation.x,tuck,gather);
        shin.rotation.x=mix(shin.rotation.x,knee,gather);
        foot.rotation.x=mix(foot.rotation.x,.3-knee*.45,gather);
        upper.rotation.x=mix(upper.rotation.x,s*(.42+.54*float),gather);
        upper.rotation.z=mix(upper.rotation.z,s*(.29+.47*float),gather);
        fore.rotation.x=mix(fore.rotation.x,-.5-.2*float,gather);
      }
    }
    if(drape){
      const maximum=Math.max(...['L','R'].map(k=>Math.abs(joints['Thigh'+k].rotation.x+lean)));
      const values=drapeWeights(low,maximum);
      const lead=smooth(-.502,.502,joints.ThighR.rotation.x-joints.ThighL.rotation.x);
      values.push(values[0]*lead,values[0]*(1-lead),kneeL,kneeR);
      values.forEach((v,i)=>{drape.morphTargetInfluences[i]=v});
    }
    const motion={stride,run,low,gather,phase,breath,impact};
    for(const update of effects)update(motion);
  }
  const timing={phase:0,breath:0,velocity:0};
  function pose(speed,dt,air=false,vy=0,landing=0,crouch=0){
    // Smooth key-down/key-up impulses without easing the player's world position.
    timing.velocity+=(speed-timing.velocity)*(1-Math.exp(-dt*17));
    if(Math.abs(timing.velocity-speed)<.004)timing.velocity=speed;
    const {cadence,run,amount}=gait(timing.velocity,clamp(crouch),scale);
    const breathPeriod=3.2-.53*amount-.79*run;
    timing.breath=(timing.breath+dt*TAU/breathPeriod)%TAU;
    timing.phase=(timing.phase+dt*TAU*cadence)%TAU;
    sample(timing.phase,timing.velocity,air,vy,landing,Math.sin(timing.breath),crouch);
  }
  function clip(type,duration,frames){
    const times=[],weights=animated.map(()=>[]),data=bones.map(()=>({p:[],q:[]}));
    for(let i=0;i<=frames;i++){
      const t=i/frames;
      if(type==='Jump'){
        const a=clamp((t-.175)/.625);
        sample(0,0,t>.175&&t<.8,5.45*(1-2*a),
          t<=.175?.14*t/.175:t>=.8?.14*(1-t)/.2:0);
        // Campus physics supplies elevation live. A standalone clip needs it here.
        Hips.position.y+=.58*4*a*(1-a);
      }else{
        const speed=type==='Walk'?3.9:type==='Run'?8:type==='CrouchWalk'?crouchPace:0;
        sample(t*TAU,speed,false,0,0,speed?0:Math.sin(TAU*t),type.startsWith('Crouch')?1:0);
      }
      times.push(duration*t);
      animated.forEach((mesh,j)=>weights[j].push(...mesh.morphTargetInfluences));
      bones.forEach((b,j)=>{
        b.position.toArray(data[j].p,i*3);b.quaternion.toArray(data[j].q,i*4);
      });
    }
    const tracks=[];
    for(const [j,b] of bones.entries()){
      const {p,q}=data[j];
      if(b===Hips||b===Chest)tracks.push(new T.VectorKeyframeTrack(b.name+'.position',times,p));
      if(q.some((x,i)=>Math.abs(x-(i%4===3?1:0))>1e-6))
        tracks.push(new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,q));
    }
    animated.forEach((mesh,j)=>{
      tracks.push(new T.NumberKeyframeTrack(mesh.name+'.morphTargetInfluences',times,weights[j]));
    });
    sample(0);
    return new T.AnimationClip(type,duration,tracks);
  }
  function clips(){
    return [clip('Idle',3.2,48),clip('Walk',gait(3.9,0,scale).period,60),
      clip('Run',gait(8,0,scale).period,60),clip('Jump',.96,80),
      clip('Crouch',3.2,48),clip('CrouchWalk',gait(crouchPace,1,scale).period,60)];
  }
  // Derive the camera drop from the very same rig. Alternate head proportions
  // and a saved stature therefore do not need separate camera constants.
  const eyeY=fit.eyeY??1.606*fit.scale;
  const eye=new T.Vector3(0,eyeY,0).sub(rest.Head);
  sample(0,0,false,0,0,0,1);
  root.updateMatrixWorld(true);
  const crouchDrop=eyeY-eye.applyMatrix4(Head.matrixWorld).y;
  sample(0);
  root.updateMatrixWorld(true);
  function bindPose(){
    for(const b of bones)b.quaternion.identity();
    Hips.position.copy(rest.Hips);
    Chest.position.copy(chestRest);
    for(const mesh of animated)mesh.morphTargetInfluences.fill(0);
    root.updateMatrixWorld(true);
  }
  return {root,bones,ids,joints,skeleton,attach,sample,pose,clips,crouchDrop,bindPose,timing};
}
