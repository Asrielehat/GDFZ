import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {student} from './avatar.js';
import {initial,readProfile} from './profile.js';
import {createStudio} from './studio.js';
import {drawPlan,placePlayer,move,stops,zone,roomAt,cameraBlocked,floorBelow} from './world.js';
import {connectCampus} from './net.js';
import {createPeers} from './peers.js';

const $=id=>document.getElementById(id), view=$('view'), atlas=$('atlas');
const player={x:0,y:0}, keys=new Set(), pad=$('pad'), stick=pad.firstElementChild;
const {sin,cos,min,max,hypot,atan2}=Math;
let yaw=0,pitch=0,first=false,zoom=5.4,drag,joystick,xAxis=0,yAxis=0,timeout;
let jumpQueued=false,followZ=0;
function notify(text){
  clearTimeout(timeout); $('label').hidden=false; $('label').textContent=text;
  timeout=setTimeout(()=>$('label').hidden=true,1550);
}
function go(stop){
  const [name,,,a,,angle]=stop;
  placePlayer(player,stop);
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
  drawPlan($('plan'),player,yaw,false);
  atlas.showModal();
  atlas.scrollTop=0;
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
  return noticeOpen()||Boolean($('admin')?.open);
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
  atlas.querySelector('.close').onclick=()=>atlas.close();
  function target(parent,name,caption=name){
    const stop=stops.find(s=>s[0]===name);
    const b=document.createElement('button');b.textContent=caption;b.dataset.place=name;
    b.onclick=()=>go(stop);parent.append(b);
  }
  for(const [name] of stops.slice(0,9))target($('stops'),name);
  for(const [title,door,points] of [
    ['知味楼食堂','知味楼',[['一楼餐厅'],['二楼档口'],['三楼餐厅']]],
    ['大礼堂','大礼堂',[['礼堂观众席','直接到观众席']]],
    ['体育馆','体育馆',[['羽毛球馆','1F 羽毛球'],['乒乓球室','2F 乒乓球'],['篮球馆','3F 篮球']]],
    ['学生公寓 · 一楼',null,[['宿舍 A 一楼','A 栋门口'],['公寓 A 八人间','A 栋寝室'],['宿舍 B 一楼','B 栋门口'],['公寓 B 八人间','B 栋寝室']]]
  ]){
    const row=document.createElement('div');row.className='location';
    const top=document.createElement('div'),heading=document.createElement('b'),places=document.createElement('section');
    heading.textContent=title;top.append(heading);
    if(door)target(top,door,'前往入口 ↗');
    for(const point of points)target(places,...point);
    row.append(top,places);$('rooms').append(row);
  }
  const jump=()=>{if(!player.air&&!atlas.open&&!$('studio').open&&!modalOpen())jumpQueued=true};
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
    if(chatting()){
      if(e.code==='Escape'){$('say').blur();clearInputs()}
      return;
    }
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
    if(atlas.open)return;
    if(e.code==='Space'){
      e.preventDefault();if(!e.repeat)jump();return;
    }
    keys.add(e.code);
    if(e.repeat)return;
    if(e.code==='KeyR')$('reset').click();
    if(e.code==='KeyC')toggleView();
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

// Linked props in Blender share their geometry after GLB import. Draw identical
// seats, beds, tables and basket supports in batches instead of one draw per item.
function batchProps(root){
  const copies=new Map();
  root.updateMatrixWorld(true);
  root.traverse(o=>{
    if(!o.isMesh)return;
    const key=o.geometry.uuid+o.material.uuid;
    if(!copies.has(key))copies.set(key,[]);
    copies.get(key).push(o);
  });
  for(const nodes of copies.values()){
    if(nodes.length<3)continue;
    const a=nodes[0],instances=new T.InstancedMesh(a.geometry,a.material,nodes.length);
    instances.castShadow=a.castShadow;instances.receiveShadow=true;
    nodes.forEach((o,i)=>{instances.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});
    instances.instanceMatrix.needsUpdate=true;
    instances.computeBoundingSphere();
    root.add(instances);
  }
}

async function main(){
  const renderer = new T.WebGLRenderer({canvas:view,antialias:true,alpha:false});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(58,1,.07,660);
  scene.background=new T.Color(0x94cfee);
  scene.fog=new T.FogExp2(0xc1deed,.0037);
  const sky = new T.Mesh(new T.SphereGeometry(550,40,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 dir;
      void main(){
        vec3 v=normalize(dir);
        vec3 c=mix(vec3(.83,.93,1.),vec3(.26,.63,.92),smoothstep(.0,.82,v.y));
        c+=pow(max(0.,dot(v,normalize(vec3(-.6,.54,-.6)))),18.)*.15;
        gl_FragColor=vec4(c,1.);
      }`
  }));
  scene.add(sky);
  const hemi=new T.HemisphereLight(0xfffaff,0xd2d9e3,1.91);
  const sun=new T.DirectionalLight(0xfff0d8,2.22);
  sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-47,right:47,bottom:-47,top:47,near:1,far:235});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00024;
  sun.shadow.normalBias=.042;
  const fill=new T.PointLight(0xfff1d6,0,16,1.7);
  scene.add(hemi,sun,sun.target,avatar.body,fill);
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
    if(selfId) heads.set(selfId, {id:selfId, x:player.x, y:player.y, z:player.z});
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
      scratch.set(head.x, head.z+2.28, -head.y).project(camera);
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
    return {x:player.x,y:player.y,z:player.z,r:-avatar.body.rotation.y,m:moving,a:player.air?1:0,v:player.vy||0,l:player.landing||0};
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
  const mats=new Map();
  gltf.scene.traverse(o=>{
    if(!o.isMesh)return;
    let m=o.material;
    if(!mats.has(m)){
      const mat=new T.MeshLambertMaterial({color:m.color});
      if(m.name==='透光窗'){
        mat.transparent=true;mat.opacity=.24;mat.depthWrite=false;
      }
      if(/灯管|导光字/.test(m.name))mat.emissive.setRGB(.75,.69,.53);
      mats.set(m,mat);
    }
    o.material=mats.get(m);
    o.receiveShadow=true;
    o.castShadow=!o.material.transparent&&!/校园底板|园路|步道|田径场与足球场|篮球场组/.test(o.parent.name+o.name);
  });
  batchProps(gltf.scene);
  scene.add(gltf.scene);
  // Continue the ground and street under the chase camera.
  const land=new T.Mesh(new T.PlaneGeometry(1300,1300),new T.MeshLambertMaterial({color:0x95b886}));
  land.rotation.x=-Math.PI/2;land.position.y=-.22;scene.add(land);
  const street=new T.Mesh(new T.PlaneGeometry(460,36),new T.MeshLambertMaterial({color:0x849096}));
  street.position.set(-51,0,105);street.rotation.x=-Math.PI/2;street.receiveShadow=true;scene.add(street);
  function resize(){
    const ratio=innerWidth/innerHeight;
    renderer.setPixelRatio(min(1.6,devicePixelRatio,Math.sqrt(2400000/(innerWidth*innerHeight))));
    renderer.setSize(innerWidth,innerHeight);
    camera.aspect=ratio;camera.fov=ratio<1?75:59;camera.updateProjectionMatrix();
  }
  resize(); window.onresize=resize;
  bind();go(stops[0]);
  $('notice-ok').onclick=()=>$('notice').close();
  $('notice').addEventListener('close',rememberNotice);
  $('user').textContent=profile?.name||initial.name;
  const pressed=k=>Number(keys.has(k));
  let previous=performance.now(),mapTime=0,lastFrame='',lastMap='';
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
    const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight')?8:joystick!=null?6:3.9);
    const len=max(1,hypot(dx,dy));
    const x=player.x,y=player.y,forwardX=sin(yaw),forwardY=cos(yaw);
    move(player,(dx*forwardY+dy*forwardX)*speed*dt/len,(dy*forwardY-dx*forwardX)*speed*dt/len,dt,jumpQueued);
    jumpQueued=false;
    const moving=hypot(player.x-x,player.y-y)/max(dt,.001);
    if(moving>.1)avatar.body.rotation.y=-atan2(player.x-x,player.y-y);
    followZ+=(player.z-followZ)*(1-Math.exp(-dt*(player.air?12:18)));
    if(Math.abs(followZ-player.z)<.002)followZ=player.z;
    const state=[player.x,player.y,yaw,pitch,zoom,first,innerWidth,innerHeight,moving,player.z,player.landing,followZ].join('/');
    if(time-mapTime>80&&lastMap!==state&&innerWidth>760){
      drawPlan($('mini'),player,yaw,true);
      mapTime=time;lastMap=state;
    }
    peers.tick(dt);
    net.sendPose(poseNow(moving));
    if(state===lastFrame&&!online)return;
    lastFrame=state;
    const room=roomAt(player.x,player.y,player.z),indoor=room&&room.kind!=='outdoor';
    view.dataset.air=String(player.air);
    view.dataset.elevation=player.z.toFixed(3);
    avatar.body.position.set(player.x,player.z+.006,-player.y);
    avatar.pose(moving,dt,player.air,player.vy,player.landing);
    let distance=0;
    const heightAt=d=>max(.6,min(1.64+d*(.085+max(0,-pitch)),d*Math.tan(.38-pitch)));
    const desired=heightAt(zoom);
    const small=room?.kind==='dorm';
    const dv=small?cos(yaw+room.a):0;
    if(!first)for(let i=.11;i<=zoom+.001;i+=.11){
      const z=followZ+1.59+(desired-1.59)*i/zoom;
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
    const height=distance?1.59+(desired-1.59)*distance/zoom:1.64;
    camera.position.set(player.x-forwardX*distance,followZ+height,-player.y+forwardY*distance);
    camera.rotation.set(pitch,-yaw,0,'YXZ');
    sky.position.copy(camera.position);
    const sx=Math.round(player.x/12)*12,sz=-Math.round(player.y/12)*12;
    sun.target.position.set(sx,0,sz);sun.position.set(sx-47,90,sz+51);
    hemi.intensity=indoor?2.39:1.91;
    fill.intensity=small?1.35:indoor?5.6:0;
    if(small)fill.position.set(player.x,2.39,-player.y+.28);
    else fill.position.set(player.x+1.4,groundZ+3.08,-player.y+1.3);
    $('place').textContent=zone(player.x,player.y,player.z);
    renderer.render(scene,camera);
    if(online){paintTags();paintBubbles();}
  }
  $('label').hidden=true;
  frame(previous);
  if(!profile)openStudio();
  else showNotice();
}
main().catch(err=>{
  $('label').textContent='加载失败，请使用支持 WebGL 2 的新版 Chrome 或 Edge 打开。';
  console.error(err);
});
