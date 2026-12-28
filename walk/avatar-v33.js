import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {colors,initial} from './profile.js';

// Joint pivots sit at shoulders, elbows, hips and knees. Local forward is -Z.
export function student(profile=initial){
  const body = new T.Group(), navy=0x172136, white=0xf9fbff, blue=0x0a59d2, wine=0x921d3c;
  const skin=colors.skin[profile.skin],hair=colors.color[profile.color],bag=colors.bag[profile.bag];
  const shorts=profile.outfit===1,jacket=profile.outfit===2,dress=profile.outfit>=3,skirt=profile.outfit===4;
  const dark=0x29212b,shirt=jacket?blue:white,pants=dress?navy:blue;
  const mats=new Map();
  function joint(parent,x,y,z){
    const node=new T.Group(); parent.add(node); node.position.set(x,y,z); return node;
  }
  function mesh(parent,c,geometry,x,y,z){
    if(!mats.has(c)) mats.set(c,new T.MeshLambertMaterial({color:c}));
    const ob=new T.Mesh(geometry,mats.get(c));
    parent.add(ob); ob.position.set(x,y,z); ob.castShadow=ob.receiveShadow=true;
    return ob;
  }
  function shape(parent,c,x,y,z,w,h,d,r=.025){
    const geom=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d);
    return mesh(parent,c,geom,x,y,z);
  }
  function oval(parent,c,x,y,z,w,h,d){
    const ob=mesh(parent,c,new T.SphereGeometry(1,16,12),x,y,z);
    ob.scale.set(w/2,h/2,d/2);
    return ob;
  }
  function patch(parent,c,x,y,z,points,depth=.008){
    const path=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)));
    path.closePath();
    return mesh(parent,c,new T.ExtrudeGeometry(path,{depth,bevelEnabled:false}),x,y,z);
  }
  const torso=joint(body,0,.89,0);
  shape(torso,shirt,0,.26,0,.438,.585,.286,.074);
  if(!skirt)shape(torso,dress?navy:shirt,0,.014,0,.439,.081,.293,.029);
  shape(torso,skin,0,.585,0,.14,.15,.145);
  shape(torso,dress?white:blue,0,.55,.021,.241,.081,.2,.033);
  const head=joint(torso,0,.603,-.009);
  shape(head,skin,0,.157,-.018,.353,.368,.346,.136);
  shape(head,hair,0,.278,.014,.396,.219,.378,.109);
  shape(head,hair,0,.181,.106,.377,.253,.212,.083);
  // Rounded hair tufts keep a clear silhouette in front and rear views.
  if(profile.hair===0){
    for(let i=-2;i<=2;i++){
      const u=i*.073;
      oval(head,hair,u,.307-.006*i*i,-.116+.01*i*i,.14,.148,.185).rotation.z=i*.17;
      oval(head,hair,u+.008,.269-.004*i*i,-.155+.014*i*i,.067,.126,.093).rotation.z=.41;
    }
    oval(head,hair,.06,.368,-.015,.19,.087,.16).rotation.z=.22;
  }else if(profile.hair===1){
    oval(head,hair,-.044,.308,-.141,.295,.17,.153).rotation.z=.32;
    oval(head,hair,.138,.297,-.136,.118,.159,.131).rotation.z=.44;
    oval(head,hair,-.083,.295,-.147,.209,.102,.14).rotation.z=.55;
  }else{
    const bob=profile.hair===2;
    if(bob) shape(head,hair,0,.115,.105,.418,.343,.26,.082);
    for(const s of [-1,1]){
      shape(head,hair,.17*s,bob?.094:.213,.012,.079,bob?.335:.151,.259,.037);
      if(!bob) oval(head,hair,.09*s,.31,-.112,.221,.164,.145).rotation.z=-s*.36;
    }
    if(bob){
      for(let i=-2;i<=2;i++)shape(head,hair,.069*i,.277,-.17+.01*i*i,.079,.116,.069,.022);
    }else{
      oval(head,wine,0,.347,.178,.166,.123,.123);
      if(profile.hair===3){
        oval(head,hair,0,.277,.264,.19,.29,.182).rotation.x=-.41;
        oval(head,hair,0,.105,.326,.164,.312,.142).rotation.x=-.24;
      }else oval(head,hair,0,.4,.122,.222,.188,.2);
    }
  }
  for(const s of [-1,1]){
    oval(head,skin,s*.171,.132,0,.063,.096,.068);
    oval(head,dark,s*.072,.131,-.19,.032,.047,.018);
    oval(head,white,s*.072-.005,.141,-.2,.011,.013,.005);
    shape(head,hair,s*.072,.181,-.19,.055,.009,.009).rotation.z=s*.09;
    if(profile.hair!==2)oval(head,hair,s*.175,.199,-.061,.043,.141,.124);
    if(profile.specs){
      const ring=mesh(head,navy,new T.TorusGeometry(.057,.006,6,24),s*.072,.13,-.207);
      ring.scale.y=.89;
      shape(head,navy,s*.155,.148,-.103,.009,.011,.208).rotation.y=s*.26;
    }
    // Folding collar and small geometric emblem based on the school photographs.
    patch(torso,dress?0xe3ebf7:blue,0,.55,-.149,
      [[0,-.055],[s*.068,.023],[s*.129,-.019],[s*.092,-.109]],.047);
  }
  if(profile.specs)shape(head,navy,0,.143,-.208,.037,.009,.009);
  mesh(head,0x883e37,new T.TorusGeometry(.036,.0052,6,18,1.83),0,.095,-.192).rotation.z=3.795;
  if(dress){
    shape(torso,0xd6e2ed,0,.249,-.143,.017,.411,.007);
    if(skirt){
      for(const s of [-1,1]){
        shape(torso,wine,s*.051,.456,-.171,.085,.075,.044,.018).rotation.z=s*.2;
        shape(torso,wine,s*.034,.407,-.158,.038,.099,.019,.004).rotation.z=s*.4;
      }
      shape(torso,0xb63851,0,.456,-.19,.041,.048,.039);
    }else{
      patch(torso,wine,0,.464,-.168,[[-.018,0],[.018,0],[.047,-.36],[0,-.405],[-.047,-.36]],.021);
      shape(torso,wine,0,.477,-.169,.065,.061,.035,.01);
      for(let j=0;j<6;j++)shape(torso,0xfca2ad,0,.405-j*.055,-.169,.042+j*.009,.007,.004).rotation.z=-.42;
    }
  }else{
    shape(torso,jacket?0xb8cfeb:0xe4ebf5,0,jacket?.255:.411,-.145,.014,jacket?.49:.143,.005);
    for(const s of [-1,1])patch(torso,jacket?white:wine,-.103,.351,-.148,[[0,-.02],[s*.018,.019],[s*.003,.012]],.005);
    if(jacket){
      shape(torso,white,0,.013,0,.443,.01,.295,.005);
      for(const s of [-1,1]){
        for(const v of [-1,1]){
          patch(torso,0xb82138,0,0,v<0?-.144:.136,[[s*.202,.448],[s*.195,.141],[s*.143,.265]],.012);
          shape(torso,white,s*.167,.359,v*.146,.011,.216,.009).rotation.z=-s*.31;
        }
      }
    }
  }
  if(bag){
    for(const s of [-1,1])shape(torso,bag,s*.164,.329,0,.052,.472,.343,.019);
    shape(torso,bag,0,.251,.213,.366,.508,.213,.069);
    shape(torso,bag,0,.159,.315,.323,.197,.089,.037);
    shape(torso,0xf9cf83,0,.383,.324,.063,.063,.013).rotation.z=.78;
    shape(torso,0xbdd3d7,0,.219,.361,.263,.012,.006);
  }
  let pleats;
  if(skirt){
    const points=[];
    for(let i=0;i<36;i++){
      const theta=Math.PI*i/18,r=i%2?.937:1;
      points.push(new T.Vector2(.302*r*Math.cos(theta),.255*r*Math.sin(theta)));
    }
    const geom=new T.ExtrudeGeometry(new T.Shape(points),{depth:.465,bevelEnabled:false});
    const pos=geom.attributes.position;
    for(let i=0;i<pos.count;i++){
      const taper=1-pos.getZ(i)*.46;
      pos.setXY(i,pos.getX(i)*taper,pos.getY(i)*taper);
    }
    geom.computeVertexNormals();
    pleats=mesh(body,wine,geom,0,.508,0);
    pleats.rotation.x=-Math.PI/2;
    shape(torso,wine,0,.059,0,.463,.078,.36,.032);
  }
  const limbs=[];
  for(const s of [-1,1]){
    const hip=joint(body,.111*s,.878,0), knee=joint(hip,0,-.401,0);
    const arm=joint(torso,.263*s,.464,0), elbow=joint(arm,0,-.298,0);
    arm.rotation.z=s*.111;
    const bare=skirt||shorts;
    for(const seg of [hip,knee]){
      if(bare)shape(seg,skin,0,-.174,0,.148,.458,.157,.063);
      else shape(seg,pants,0,-.182,0,.204,.446,.22,.039);
    }
    if(bare){
      shape(knee,white,0,-.299,0,.155,.151,.165,.027);
      if(shorts){
        shape(hip,blue,0,-.139,0,.211,.39,.231,.031);
        shape(hip,white,s*.105,-.171,0,.009,.304,.059,.004);
      }
    }
    shape(knee,dress?dark:white,0,-.405,-.055,.193,.141,.314,.047);
    shape(knee,dress?0x15131a:navy,0,-.451,-.055,.195,.045,.318,.017);
    if(!dress)shape(knee,blue,s*.096,-.398,-.02,.008,.024,.127).rotation.x=.24;
    shape(arm,shirt,0,-.092,0,.16,.316,.216,.059);
    if(jacket){
      shape(arm,blue,0,-.24,0,.152,.234,.183,.055);
      shape(elbow,blue,0,-.135,0,.149,.352,.155,.049);
      shape(elbow,white,0,-.269,0,.147,.011,.155,.005);
      shape(arm,white,.079*s,-.148,0,.009,.153,.037,.004);
    }else{
      shape(arm,skin,0,-.264,0,.112,.168,.127,.048);
      shape(elbow,skin,0,-.132,0,.105,.311,.113,.049);
    }
    shape(elbow,skin,0,-.318,0,.117,.149,.127,.052);
    limbs.push({s,hip,knee,arm,elbow});
  }
  let phase=0;
  function pose(speed,dt,air=false,vy=0,landing=0,seated=false){
    const stride=Math.min(1,speed/4), run=Math.min(1,Math.max(0,(speed-4)/4));
    phase+=dt*(7+speed*.86);
    const tuck=air?Math.max(0,1-Math.abs(vy)/6):0;
    const crouch=Math.sin(Math.PI*landing/.14);
    torso.rotation.x=air?-.15:-run*.17-crouch*.12;
    torso.rotation.y=Math.cos(phase)*stride*.096;
    torso.position.y=.89+stride*.029*Math.abs(Math.cos(phase))-.071*crouch;
    if(seated){torso.position.y=.572;torso.rotation.x=.035}
    if(pleats){
      pleats.rotation.x=seated?-.21:-Math.PI/2;
      pleats.position.z=seated?-.205:0;
      pleats.scale.y=1+.75*Math.max(stride*Math.abs(Math.sin(phase)),tuck);
      pleats.position.y=seated?.56:.508-.06*crouch;
    }
    for(const {s,hip,knee,arm,elbow} of limbs){
      const a=Math.sin(phase)*s*stride, back=Math.max(0,-Math.cos(phase)*s)*stride;
      hip.rotation.x=a*(.51+run*.33)+back*.28;
      knee.rotation.x=-back*(.72+.58*run);
      arm.rotation.x=-a*(.41+run*.35);
      elbow.rotation.x=.13+.28*stride+run*.83;
      hip.position.y=.878-.076*crouch;
      arm.rotation.z=s*(.111+.62*tuck);
      if(seated){
        hip.position.y=.56;hip.rotation.x=1.43;knee.rotation.x=-1.48;
        arm.rotation.x=.31;elbow.rotation.x=1.05;arm.rotation.z=s*.085
      }else if(air){
        hip.rotation.x=s===1?.52+tuck*.6:.05+.31*tuck;
        knee.rotation.x=-.61-.69*tuck;
        arm.rotation.x=-s*(.38+.68*tuck);
        elbow.rotation.x=.55+.16*tuck;
      }else if(landing>0){
        hip.rotation.x+=crouch*.44;knee.rotation.x-=crouch*.88;
      }
    }
  }
  function dispose(){
    body.traverse(ob=>{if(ob.isMesh)ob.geometry.dispose()});
    for(const m of mats.values())m.dispose();
    body.removeFromParent();
  }
  pose(0,0);
  function cling(step,t,side,glide,ladder){
    const f=ladder?Math.cos(t*32):Math.cos(Math.PI*(step+t));
    torso.rotation.x=glide?-.22:-.12;
    torso.rotation.y=.095*f;
    for(const {s,hip,knee,arm,elbow} of limbs){
      const reach=(1+s*f)*.5;
      hip.rotation.x=glide?.63:.49+reach*.8;
      knee.rotation.x=glide?-.94:-.41-reach*1.12;
      arm.rotation.x=glide?2.75:1.38+.83*(1-reach);
      arm.rotation.z=glide?-s*.19:s*.24+side*Math.sin(t*Math.PI)*.29;
      elbow.rotation.x=glide?.23:.51;
    }
  }
  let harness,rope,target;
  function gear(enable,height,offset,next){
    if(enable&&!harness){
      harness=joint(body,0,0,0);
      const orange=0xff8629;
      shape(harness,navy,0,.93,0,.491,.116,.382);
      for(const s of [-1,1]){
        shape(harness,orange,s*.12,1.155,.177,.054,.498,.048,.009).rotation.z=-s*.38;
        shape(harness,orange,s*.12,.855,.15,.068,.263,.068,.012).rotation.z=s*.61;
      }
      shape(harness,navy,0,1.052,.208,.121,.159,.063);
      mesh(harness,0xffce57,new T.TorusGeometry(.053,.015,6,18),0,1.064,.25);
      rope=shape(harness,orange,0,0,0,.023,1,.023,0);
      target=mesh(harness,0xfff4af,new T.TorusGeometry(.254,.021,6,30),0,0,-.135);
      target.material.emissive.set(0xffbd29);
    }
    if(!harness)return;
    harness.visible=enable;
    if(!enable)return;
    const h=height-1.08;
    rope.position.set(offset*.5,1.08+h*.5,.25);
    rope.rotation.z=-Math.atan2(offset,h);
    rope.scale.y=Math.hypot(offset,h);
    target.visible=!!next;
    if(next)target.position.set(next[0],next[1],-.139);
  }
  function wave(t){
    limbs[1].elbow.rotation.z=torso.rotation.z=0;
    if(t<0||t>=1)return;
    const w=Math.min(1,t*6,(1-t)*6);
    const {arm,elbow}=limbs[1];
    arm.rotation.z+=w*(2.08+.26*Math.sin(t*Math.PI*6));
    arm.rotation.x+=.25*w;
    elbow.rotation.z=w*(.65+.22*Math.sin(t*Math.PI*6));
    torso.rotation.z=.075*w
  }
  return {body,pose,dispose,cling,gear,wave};
}


