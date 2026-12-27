import {TAU,clamp,mix,smooth} from './surface.js';

// Campus motion has fixed world speeds. The step runs on elapsed distance in
// metres, while the foot targets below are in the rig's unscaled metre frame.
export const crouchPace=1.52;
export function gait(speed,low,scale){
  const pace=Math.max(0,Math.min(speed,mix(8,crouchPace,low)));
  const amount=clamp(pace/mix(3.9,crouchPace,low));
  const run=(1-low)*smooth(3.9,8,pace);
  const tempo=mix(mix(1.04,.636,amount)-.109*run,mix(.89,.552,amount),low)*Math.sqrt(scale/.91);
  const cadence=Math.min(1,(pace/.81)**.27)/tempo;
  const period=cadence?1/cadence:tempo;
  const distance=(pace||0)/(Math.max(cadence,.001)*scale);
  // At a sprint the foot is loaded for only a small part of the cycle.
  // At a shuffle one heel is always grounded and there is no flight phase.
  const width=mix(.693,.585,run);
  const support=mix(Math.min(.5,width/(distance||1)),.5,low);
  const reach=Math.max(amount,smooth(.093,.68,distance*support));
  return {amount,reach,run,low,period,cadence,distance,support};
}

function hermite(a,b,start,end,t){
  const k=t*(1-t);
  return mix(a,b,t*t*(3-2*t))+k*((1-t)*start-t*end);
}

// Produce sagittal ankle displacement and foot angles. A fixed point under
// the sole travels backwards at the root's speed until it leaves the ground.
// The axis then changes to the toe joint, and the heel rolls up around it.
export function step(phase,sign,g,pivots){
  const {distance,support,run,low}=g;
  const active=Math.min(1,Math.max(g.reach,g.amount*1.45));
  const u=(phase/TAU+(sign>0?0:1.5)+10)%1-.5;
  const span=distance*support;
  const rear=span*mix(.577+.003*run,.355,low);
  const front=span-rear,half=support*.5;
  const takeoff=active*mix(.543+.151*run,.061,low);
  const touch=active*mix(-.23+.152*run,-.055,low);
  let z,pitch,toe,air=0,roll=1;
  if(Math.abs(u)<=half){
    const t=.5+u/support;
    z=front-t*span;
    pitch=touch*(1-smooth(0,.361,t))+takeoff*smooth(.202,1,t);
    toe=-Math.max(0,pitch);
  }else{
    const free=1-support;
    const t=((u+1.0-half)%1)/free;
    const slope=-distance*free;
    const ra=rear+active*mix(.033+.084*run,.019,low);
    const fa=front+active*mix(.024+.054*run,.012,low);
    const rearTime=.152+.039*run,frontTime=.839+.049*run;
    if(t<rearTime)z=hermite(-rear,-ra,slope*rearTime,0,t/rearTime);
    else if(t<frontTime)z=mix(-ra,fa,smooth(rearTime,frontTime,t));
    else z=hermite(fa,front,0,slope*(1-frontTime),(t-frontTime)/(1-frontTime));
    const apex=active*mix(.795+.524*run,.138,low);
    pitch=mix(takeoff,apex,smooth(0,.21,t))+(touch-apex)*smooth(.26,.81,t);
    toe=-takeoff*(1-smooth(0,.258,t));
    const stride=active*mix(.082+.246*run,.051,low);
    const top=.417-.079*run;
    air=stride*(t<top?smooth(0,top,t):1-smooth(top,1,t));
    roll=1-smooth(0,.492,t)+smooth(.52,1,t);
  }
  const down=pitch>0;
  const hingeY=down?pivots.ballY:pivots.heelY,hingeZ=down?pivots.ballZ:pivots.heelZ;
  const sn=Math.sin(pitch),one=1-Math.cos(pitch);
  z+=roll*(hingeY*sn+hingeZ*one);
  const ball=hingeZ*sn-hingeY*one;
  // When the toe flex releases, keep the front of the shoe off the floor.
  const clearance=down?.058*Math.sin(pitch+toe)-.039*(1-Math.cos(pitch+toe)):0;
  const lift=air+ball+clearance;
  return {z,lift,pitch,toe,u};
}
