import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {student} from './avatar.js';
import {initial,readProfile} from './profile.js';
import {unpackWardrobe} from './wardrobe-link.js';
import {createStudio} from './studio.js';
import {drawPlan,placePlayer,move,stance,stops,zone,roomAt,cameraBlocked,floorBelow} from './world.js';
import {connectCampus} from './net.js';
import {createPeers,crownHeight} from './peers.js';
import {plan} from './detail/plan.js';
import {finishes} from './detail/finishes.js';
import {architecture} from './detail/render.js';
import {atmosphere} from './detail/sky.js';
import {localReflections} from './detail/reflections.js';
import {contactPass} from './detail/occlusion.js';
import {settings} from './settings.js';
import {createAtlas} from './atlas.js';

const $=id=>document.getElementById(id), view=$('view'), atlas=$('atlas');
const player={x:0,y:0}, keys=new Set(), pad=$('pad'), stick=pad.firstElementChild;
const {sin,cos,min,max,hypot,atan2}=Math;
let yaw=0,pitch=0,first=false,zoom=5.4,drag,joystick,xAxis=0,yAxis=0,timeout;
let jumpQueued=false,followZ=0,preferences,showAtlas;
let crouchOn=false,needsSpace=false;
function showStance(on,lowCeiling=false){
  crouchOn=on;
  needsSpace=lowCeiling;
  const el=$('crouch');
  const text=lowCeiling?'空间不足':on?'起身':'蹲下';
  el.setAttribute('aria-pressed',String(on||lowCeiling));
  $('crouch-text').textContent=$('crouch-key').textContent=text;
  el.setAttribute('aria-label',text);
  document.body.dataset.low=String(on||lowCeiling);
}
function toggleCrouch(){
  if(player.air||modalOpen()||atlas.open||$('studio').open)return;
  if(needsSpace){notify('请先挪到开阔处再起身');return}
  showStance(!crouchOn);
}
function notify(text){
  clearTimeout(timeout); $('label').hidden=false; $('label').textContent=text;
  timeout=setTimeout(()=>$('label').hidden=true,1550);
}
function go(stop){
  const [name,,,a,,angle]=stop;
  placePlayer(player,stop);
  showStance(false);
  followZ=player.z;
  yaw=a;
  pitch=angle??(name==='行政楼'?.14:name==='圆广场'?.10:name.startsWith('公寓')?.12:.052);
  zoom=name==='行政楼'||name.startsWith('公寓')?7.95:6.15;
  avatar.body.rotation.y=-a;
  $('label').hidden=true;
  if(atlas.open) atlas.close();
  clearInputs();
}
function toggleMap(){
  if(atlas.open){atlas.close();return;}
  clearInputs();
  showAtlas();
}
function toggleView(){
  first=!first;
  notify(first?'第一人称':'第三人称');
}
function clearInputs(){
  keys.clear();jumpQueued=false;drag=joystick=null;xAxis=yAxis=0;stick.style.transform='';
}
function chatting(){
  const el=document.activeElement;
  return el===$('say')||el===$('admin-key')||el===$('admin-announce');
}
const noticeKey='gdfz.notice.v1', noticeVersion='2026-12-22-noticebox';
function noticeOpen(){
  return Boolean($('notice')?.open);
}
function modalOpen(){
  return noticeOpen()||Boolean($('admin')?.open)||Boolean($('lift-dialog')?.open);
}
function rememberNotice(){
  try{localStorage.setItem(noticeKey,noticeVersion)}catch{}
}
function showNotice(){
  const notice=$('notice');
  if(!notice||notice.open||$('studio').open)return;
  try{if(localStorage.getItem(noticeKey)===noticeVersion)return}catch{}
  clearInputs();
  notice.showModal();
  document.querySelector('#notice .notice-box')?.focus();
}
function bind(){
  $('map').onclick=$('radar').onclick=toggleMap;
  $('person').onclick=toggleView;
  $('reset').onclick=()=>{first=false;go(stops[0]);notify('已回到正门')};
  showAtlas=createAtlas(stops,go,player,()=>yaw);
  const jump=()=>{
    if(player.air||atlas.open||$('studio').open||modalOpen())return;
    if(needsSpace){notify('上方空间不足');return}
    showStance(false);jumpQueued=true;
  };
  $('crouch').onclick=toggleCrouch;
  $('jump').onpointerdown=e=>{e.preventDefault();jump()};
  $('jump').onclick=e=>{if(e.detail===0)jump()};
  window.onkeydown=e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||$('studio').open||e.isComposing)return;
    if(noticeOpen()){
      if(e.code==='Escape'){
        e.preventDefault();
        $('notice').close();
      }
      return;
    }
    if($('admin')?.open)return;
    if(atlas.open){
      if(e.code==='KeyM'&&!e.repeat&&document.activeElement!==$('map-search'))toggleMap();
      return;
    }
    if(chatting()){
      if(e.code==='Escape'){$('say').blur();clearInputs()}
      return;
    }
    if(!atlas.open&&preferences?.key(e))return;
    if(e.code==='Escape'&&!$('chat').hidden){
      $('chat-hide').click();return;
    }
    if(e.code==='Enter'&&(!$('chat').hidden||!$('chat-toggle').hidden)){
      e.preventDefault();
      if($('chat').hidden)$('chat-toggle').click();
      $('say').focus();
      return;
    }
    if(e.code==='KeyM'&&!e.repeat){toggleMap();return}
    if(e.code==='Space'){
      e.preventDefault();if(!e.repeat)jump();return;
    }
    keys.add(e.code);
    if(e.repeat)return;
    if(e.code==='KeyR')$('reset').click();
    if(e.code==='KeyC')toggleView();
    if(e.code==='KeyX')toggleCrouch();
    if(e.code==='KeyP')$('wardrobe').click();
  };
  window.onkeyup=e=>keys.delete(e.code);
  window.onblur=clearInputs;
  view.onpointerdown=e=>{
    if(drag)return;
    drag={x:e.clientX,y:e.clientY,id:e.pointerId};view.setPointerCapture(e.pointerId);
  };
  view.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    yaw+=(e.clientX-drag.x)*.005;
    pitch=max(-.94,min(1.28,pitch-(e.clientY-drag.y)*.004));
    drag.x=e.clientX;drag.y=e.clientY;
  };
  view.onlostpointercapture=()=>drag=null;
  view.onwheel=e=>zoom=max(2.8,min(8,zoom+e.deltaY*.004));
  pad.onpointerdown=e=>{
    joystick=e.pointerId;pad.setPointerCapture(joystick);pad.onpointermove(e);
  };
  pad.onpointermove=e=>{
    if(e.pointerId!==joystick)return;
    const rect=pad.getBoundingClientRect(),x=e.clientX-rect.left-56,y=e.clientY-rect.top-56;
    const factor=max(35,hypot(x,y));xAxis=x/factor;yAxis=-y/factor;
    stick.style.transform='translate('+xAxis*34+'px,'+(-yAxis*34)+'px)';
  };
  pad.onlostpointercapture=()=>{xAxis=yAxis=0;joystick=null;stick.style.transform=''};
}

const profile=readProfile();
let avatar=student(profile||initial);

async function main(){
  const renderer = new T.WebGLRenderer({canvas:view,antialias:true,alpha:false});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.065,500);
  const renderCampus=contactPass(renderer);
  const art=finishes(plan),env=atmosphere(scene,camera,renderer,art);
  scene.add(avatar.body);
  preferences=settings(env,player,go,clearInputs,notify);
  const peers=createPeers(scene);
  const tags=$('tags'), bubblesEl=$('bubbles'), chat=$('chat'), log=$('chat-log'), say=$('say'), chatToggle=$('chat-toggle');
  let online=false, selfId='', chatOpen=false, unread=0, muted=false, adminOn=false;
  const bubbles=[], bubbleNodes=new Map();
  const bubbleLife=10000, bubbleCap=4;
  let bubbleSeq=0;
  function dropBubble(bubble){
    const node=bubbleNodes.get(bubble.key);
    if(node) node.remove();
    bubbleNodes.delete(bubble.key);
  }
  function addBubble(id, text){
    bubbles.push({key:++bubbleSeq, id:String(id), text, until:performance.now()+bubbleLife});
    const mine=bubbles.filter(item=>item.id===String(id));
    if(mine.length>bubbleCap){
      const drop=mine[0];
      bubbles.splice(bubbles.indexOf(drop),1);
      dropBubble(drop);
    }
  }
  function paintBubbles(){
    const now=performance.now();
    for(let i=bubbles.length-1;i>=0;i--) if(bubbles[i].until<=now){
      dropBubble(bubbles[i]);
      bubbles.splice(i,1);
    }
    bubblesEl.hidden=!online || !bubbles.length;
    if(bubblesEl.hidden){
      bubblesEl.replaceChildren();
      bubbleNodes.clear();
      return;
    }
    const heads=new Map(peers.heads().map(head=>[head.id, head]));
    if(selfId) heads.set(selfId,{id:selfId,x:player.x,y:player.y,z:player.z,height:crownHeight(avatar,player.crouch)});
    const grouped=new Map();
    for(const bubble of bubbles){
      if(!grouped.has(bubble.id)) grouped.set(bubble.id, []);
      grouped.get(bubble.id).push(bubble);
    }
    const seen=new Set();
    const scratch=new T.Vector3();
    for(const [id, list] of grouped){
      if(id===selfId && first) continue;
      const head=heads.get(id);
      if(!head) continue;
      const near=id===selfId || hypot(head.x-player.x, head.y-player.y, head.z-player.z)<18;
      scratch.set(head.x,head.z+head.height+.395,-head.y).project(camera);
      const visible=near && scratch.z>-1 && scratch.z<1 && scratch.x>-1.05 && scratch.x<1.05 && scratch.y>-1.05 && scratch.y<1.05;
      if(!visible) continue;
      const x=(scratch.x*.5+.5)*innerWidth, y=(-scratch.y*.5+.5)*innerHeight;
      list.forEach((bubble, index)=>{
        const stack=list.length-1-index;
        let el=bubbleNodes.get(bubble.key);
        if(!el){
          el=document.createElement('p');
          el.textContent=bubble.text;
          el.className='rise';
          bubbleNodes.set(bubble.key, el);
          bubblesEl.append(el);
        }
        el.hidden=false;
        el.dataset.stack=String(stack);
        el.style.left=x+'px';
        el.style.top=y+'px';
        el.style.setProperty('--stack', String(stack));
        seen.add(bubble.key);
      });
    }
    for(const [key, el] of bubbleNodes) if(!seen.has(key)) el.hidden=true;
  }
  function pinChat(){
    log.scrollTop=log.scrollHeight;
  }
  function setChat(open){
    chatOpen=!!open && online;
    chat.hidden=!chatOpen;
    chatToggle.hidden=!online || chatOpen;
    if(chatOpen){
      unread=0;
      chatToggle.dataset.unread='0';
      pinChat();
      requestAnimationFrame(()=>requestAnimationFrame(pinChat));
    }else say.blur();
  }
  function poseNow(moving=0){
    const pose={x:player.x,y:player.y,z:player.z,r:-avatar.body.rotation.y,m:moving,a:player.air?1:0,v:player.vy||0,l:player.landing||0};
    if(player.crouch&&!player.air)pose.c=+player.crouch.toFixed(3);
    return pose;
  }
  function showCount(){
    if($('online').hidden)return;
    $('online').textContent=(peers.size()+(online?1:0))+' 人在校园';
  }
  function addChat(entry, bubble=true){
    const item=document.createElement('li');
    const name=document.createElement('b');
    name.textContent=entry.name;
    item.append(name, document.createTextNode(entry.text));
    log.append(item);
    while(log.children.length>30)log.firstElementChild.remove();
    pinChat();
    requestAnimationFrame(pinChat);
    if(bubble) addBubble(entry.id, entry.text);
    if(!chatOpen){
      unread=Math.min(9,unread+1);
      chatToggle.dataset.unread=String(unread);
    }
  }
  function paintTags(){
    const marks=peers.tags(camera,innerWidth,innerHeight,player);
    tags.hidden=!marks.length;
    tags.replaceChildren(...marks.map(mark=>{
      const el=document.createElement('span');
      el.textContent=mark.name;
      el.hidden=!mark.visible;
      el.style.left=mark.x+'px';
      el.style.top=mark.y+'px';
      return el;
    }));
  }
  const net=connectCampus({
    status({online:live,text}){
      online=live;
      $('online').hidden=location.protocol==='file:';
      $('online').dataset.online=String(live);
      $('online').textContent=text;
      tags.hidden=!live;
      $('admin-toggle').hidden=!live;
      if(!live){
        adminOn=false;
        $('admin-login').hidden=false;
        $('admin-panel').hidden=true;
      }
      setChat(false);
    },
    welcome(data){
      selfId=data.id;
      muted=Boolean(data.muted);
      peers.clear();
      peers.welcome(data.peers);
      log.replaceChildren();
      for(const entry of data.chat||[])addChat(entry, false);
      showCount();
      if(muted)notify('你已被禁言');
    },
    join(data){if(data.id!==selfId)peers.join(data);showCount()},
    pose(data){peers.pose(data)},
    look(data){peers.look(data)},
    chat:addChat,
    announce(data){showShout(data.text)},
    muted(data){
      muted=Boolean(data.on);
      notify(muted?'你已被禁言':'禁言已解除');
    },
    admin(data){
      if(!data?.ok)return;
      adminOn=true;
      $('admin-login').hidden=true;
      $('admin-panel').hidden=false;
      paintAdmin(data);
    },
    leave(data){peers.leave(data.id);showCount()},
    reset(){peers.clear();tags.hidden=true;showCount()},
    count:showCount,
    error:notify
  });
  function showShout(text){
    if(!text)return;
    if($('admin')?.open)$('admin').close();
    if(noticeOpen()||$('studio').open)return;
    $('shout-text').textContent=text;
    if(!$('shout').open)$('shout').show();
  }
  function paintAdmin(data){
    const players=$('admin-players'), mutes=$('admin-mutes');
    players.replaceChildren();
    mutes.replaceChildren();
    for(const person of data.players||[]){
      const item=document.createElement('li');
      const name=document.createElement('span');
      name.textContent=person.name+(person.muted?' · 已禁言':'');
      const button=document.createElement('button');
      button.type='button';
      button.textContent=person.muted?'解除':'禁言';
      button.onclick=()=>net.sendAdmin(person.muted?{unmute:person.client}:{mute:person.client});
      item.append(name,button);
      players.append(item);
    }
    if(!players.children.length){
      const empty=document.createElement('li');
      empty.className='empty';
      empty.textContent='现在没有其他人';
      players.append(empty);
    }
    for(const person of data.mutes||[]){
      const item=document.createElement('li');
      const name=document.createElement('span');
      name.textContent=person.name;
      const button=document.createElement('button');
      button.type='button';
      button.textContent='解除';
      button.onclick=()=>net.sendAdmin({unmute:person.client});
      item.append(name,button);
      mutes.append(item);
    }
    if(!mutes.children.length){
      const empty=document.createElement('li');
      empty.className='empty';
      empty.textContent='现在没有禁言';
      mutes.append(empty);
    }
  }
  $('admin-toggle').onclick=()=>{
    clearInputs();
    if(!$('admin').open)$('admin').showModal();
    if(adminOn)net.sendAdmin({list:true});
    (adminOn?$('admin-announce'):$('admin-key')).focus();
  };
  $('admin').querySelector('.close').onclick=()=>$('admin').close();
  $('admin-login').onsubmit=e=>{
    e.preventDefault();
    net.sendAdmin({key:$('admin-key').value});
  };
  $('admin-announce-form').onsubmit=e=>{
    e.preventDefault();
    if(net.sendAdmin({announce:$('admin-announce').value}))$('admin-announce').value='';
  };
  $('shout-ok').onclick=()=>$('shout').close();
  function enterCampus(next=profile||initial){
    net.enter(next, poseNow());
  }
  chatToggle.onclick=()=>setChat(true);
  $('chat-hide').onclick=()=>setChat(false);
  log.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    if(e.offsetX>=log.clientWidth)return;
    const drag={id:e.pointerId,y:e.clientY,top:log.scrollTop,moved:false};
    try{log.setPointerCapture(e.pointerId)}catch{}
    const move=ev=>{
      if(ev.pointerId!==drag.id)return;
      const dy=ev.clientY-drag.y;
      if(!drag.moved&&Math.abs(dy)<4)return;
      drag.moved=true;
      log.scrollTop=drag.top-dy;
    };
    const stop=ev=>{
      if(ev.pointerId!==drag.id)return;
      log.removeEventListener('pointermove',move);
      log.removeEventListener('pointerup',stop);
      log.removeEventListener('pointercancel',stop);
    };
    log.addEventListener('pointermove',move);
    log.addEventListener('pointerup',stop);
    log.addEventListener('pointercancel',stop);
  });
  log.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
  $('chat-form').onsubmit=e=>{
    e.preventDefault();
    if(muted){notify('你已被禁言');return}
    if(net.sendChat(say.value))say.value='';
    say.blur();
  };
  // A soft contact shadow gives a height cue under the roofs, out of the sun.
  const shade=new T.Mesh(new T.PlaneGeometry(1.42,1.04),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{strength:{value:.33}},
    vertexShader:'varying vec2 v; void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v; uniform float strength; void main(){gl_FragColor=vec4(.08,.055,.045,strength*pow(max(0.,1.-dot(v,v)),2.));}'
  }));
  shade.rotation.x=-Math.PI/2;scene.add(shade);
  const packed=Uint8Array.from(atob($('model').textContent),c=>c.charCodeAt(0));
  const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'));
  const gltf=await new GLTFLoader().parseAsync(await new Response(stream).arrayBuffer(),'');
  const built=await architecture(scene,gltf,plan,art);
  const reflections=localReflections(scene,renderer,art.uniforms,()=>avatar.body);
  const street=new T.Mesh(new T.PlaneGeometry(462,37),art.make('asphalt',0x697177));
  street.position.set(-51,-.009,105);street.rotation.x=-Math.PI/2;street.receiveShadow=true;scene.add(street);
  window.onresize=env.resize;
  view.dataset.parts=String(plan.draw.length);view.dataset.groups=String(built.groups);
  view.dataset.removed=String(built.omitted);
  bind();go(stops[0]);
  $('notice-ok').onclick=()=>$('notice').close();
  $('notice').addEventListener('close',rememberNotice);
  $('user').textContent=profile?.name||initial.name;
  const pressed=k=>Number(keys.has(k));
  let previous=performance.now(),mapTime=0,lastFrame='',lastMap='',drawn=0;
  const openStudio=createStudio(profile,(next,saved)=>{
    const heading=avatar.body.rotation.y;
    avatar.dispose();
    avatar=student(next);
    avatar.body.rotation.y=heading;
    scene.add(avatar.body);
    $('user').textContent=next.name;
    lastFrame='';
    net.sendLook(next);
    enterCampus(next);
    notify(saved?'角色已保存':'浏览器未允许保存，本次漫游仍可使用');
    showNotice();
  });
  $('wardrobe').onclick=()=>{clearInputs();openStudio()};
  if(profile)enterCampus(profile);
  function frame(time){
    requestAnimationFrame(frame);
    const dt=min(.09,(time-previous)/1000); previous=time;
    if(atlas.open||$('studio').open||modalOpen()||document.hidden)return;
    const talking=chatting();
    yaw+=dt*1.9*(talking?0:pressed('ArrowRight')-pressed('ArrowLeft'));
    let dx=talking?0:pressed('KeyD')-pressed('KeyA')+xAxis;
    let dy=talking?0:pressed('KeyW')-pressed('KeyS')+pressed('ArrowUp')-pressed('ArrowDown')+yAxis;
    player.drop=avatar.crouchDrop??.52;
    player.standingHeight=crownHeight(avatar)+.034;
    const canRise=stance(player,crouchOn,dt);
    const trapped=!canRise&&!crouchOn&&!player.air;
    if(trapped!==needsSpace)showStance(crouchOn,trapped);
    const speed=crouchOn||player.crouch>.06?1.52:keys.has('ShiftLeft')||keys.has('ShiftRight')?8:joystick!=null?6:3.9;
    const len=max(1,hypot(dx,dy));
    const x=player.x,y=player.y,forwardX=sin(yaw),forwardY=cos(yaw);
    move(player,(dx*forwardY+dy*forwardX)*speed*dt/len,(dy*forwardY-dx*forwardX)*speed*dt/len,dt,jumpQueued);
    jumpQueued=false;
    const moving=hypot(player.x-x,player.y-y)/max(dt,.001);
    if(moving>.1)avatar.body.rotation.y=-atan2(player.x-x,player.y-y);
    followZ+=(player.z-followZ)*(1-Math.exp(-dt*(player.air?12:18)));
    if(Math.abs(followZ-player.z)<.002)followZ=player.z;
    const state=[player.x,player.y,yaw,pitch,zoom,first,innerWidth,innerHeight,moving,player.z,player.landing,player.crouch,followZ,env.time,env.quality].join('/');
    if(time-mapTime>80&&lastMap!==state&&innerWidth>760){
      drawPlan($('mini'),player,yaw,true);
      mapTime=time;lastMap=state;
    }
    peers.tick(dt);
    net.sendPose(poseNow(moving));
    preferences.tick();
    // Give idle characters their breathing and blink cycles without pinning the
    // GPU at display refresh when no one moves.
    if(state===lastFrame&&!online&&time-drawn<(first?180:67))return;
    const animDt=Math.min(.22,(time-drawn)/1000);
    lastFrame=state;drawn=time;
    const room=roomAt(player.x,player.y,player.z),indoor=room&&!['outdoor','garden'].includes(room.kind);
    view.dataset.air=String(player.air);
    view.dataset.elevation=player.z.toFixed(3);
    avatar.body.position.set(player.x,player.z+.006,-player.y);
    avatar.pose(moving,animDt,player.air,player.vy,player.landing,player.crouch);
    view.dataset.crouch=player.crouch.toFixed(3);
    let distance=0;
    const eye=(avatar.eyeY??1.64)-player.drop*player.crouch,focus=eye-.05;
    const heightAt=d=>max(.6,min(eye+d*(.085+max(0,-pitch)),d*Math.tan(.38-pitch)));
    const desired=max(.51,heightAt(zoom)-player.crouch*.19*max(0,1-Math.abs(pitch)/.3));
    const small=room?.kind==='dorm';
    const dv=small?cos(yaw+room.a):0;
    if(!first)for(let i=.11;i<=zoom+.001;i+=.11){
      const z=followZ+focus+(desired-focus)*i/zoom;
      // Keep the lens in the same room even if the door is open.
      if(small&&Math.abs(room.v-dv*i)>room.d/2-.28)break;
      if(cameraBlocked(player.x-forwardX*i,player.y-forwardY*i,z))break;
      distance=i;
    }
    if(distance<(small?3.1:1.8))distance=0;
    avatar.body.visible=distance>0;
    view.dataset.camera=distance?'follow':'eye';
    shade.visible=avatar.body.visible;
    const groundZ=floorBelow(player),gap=max(0,player.z-groundZ);
    shade.position.set(player.x,groundZ+.027,-player.y);
    shade.material.uniforms.strength.value=(indoor?.38:.23)/(1+gap*1.5);
    shade.scale.setScalar(1+gap*.2);
    const height=distance?focus+(desired-focus)*distance/zoom:eye;
    camera.position.set(player.x-forwardX*distance,followZ+height,-player.y+forwardY*distance);
    camera.rotation.set(pitch,-yaw,0,'YXZ');
    built.refresh(player.x,player.y,env.quality,camera);
    env.update(player,room,groundZ,time,avatar.body.visible?avatar.body:null,online);
    reflections(player,env.quality);
    $('place').textContent=zone(player.x,player.y,player.z);
    renderCampus(scene,camera,env.quality);
    if(location.hash==='#measure'){
      view.dataset.drawTime=time.toFixed(2);
      view.dataset.calls=renderer.info.render.calls;
      view.dataset.triangles=renderer.info.render.triangles;
      view.dataset.pose=[player.x,player.y,player.z,yaw,pitch].map(n=>n.toFixed(3)).join(',');
      view.dataset.lens=camera.position.y.toFixed(3);
      view.dataset.nearby=peers.heads().map(h=>h.c.toFixed(3)).join(',');
    }
    if(online){paintTags();paintBubbles();}
  }
  $('label').hidden=true;
  frame(previous);
  const fitting=unpackWardrobe(location.hash,profile?.name);
  if(fitting){
    try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
    openStudio(fitting);
  }else if(!profile)openStudio();
  else showNotice();
}
main().catch(err=>{
  $('label').textContent='加载失败，请使用支持 WebGL 2 的新版 Chrome 或 Edge 打开。';
  console.error(err);
});
