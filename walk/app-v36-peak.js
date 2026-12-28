import {reservedName} from './names-v36.js';
import {mouseLook} from './mouse-look.js';
import {createPhones} from './phones-v36.js';
import {titleOf} from './titles-v36.js';
import {openCafe,seating} from './cafe-v37.js';
let pickups,chairs;
import {createPeak} from './peak-v36.js';
import {explorer} from './explorer-v36.js';
import {core as dormCore} from './world-v28-atrium.js';
import {earn,bindBadges,visit,onTitle,wearing} from './badges-v36.js';
import {eveningLights} from './lights-v28.js';
import {startWeather} from './weather-v28-atrium.js';
import {addLifts} from './lift-v28-atrium.js';import {worldClock} from './clock-v15.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {student} from './avatar-v33.js';
import {initial,readProfile} from './profile.js';
import {createStudio} from './studio.js';
import {drawPlan,placePlayer,move,stops,zone,roomAt,lightwell,inLightwell,cameraBlocked,floorBelow,virtualPortals} from './world-v28-atrium.js';
import {connectCampus} from './net-v36.js';
import {createPeers} from './peers-v36.js';
import {feedbackFrom} from './feedback.js';

const $=id=>document.getElementById(id), view=$('view'), atlas=$('atlas');
// Pick a render budget from the device instead of running the desktop scene on
// every phone. Add ?quality=high / ?quality=low to override for testing.
const requestedQuality=new URLSearchParams(location.search).get('quality');
const qualityKey='gdfz.quality';
let storedQuality='';
try{storedQuality=localStorage.getItem(qualityKey)||''}catch{}
const qualityTiers=['high','mobile','low','performance'];
const touchDevice=matchMedia('(pointer: coarse)').matches||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
const lowEnd=(navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2);
const tier=qualityTiers.includes(requestedQuality)?requestedQuality:qualityTiers.includes(storedQuality)?storedQuality:!touchDevice?'high':lowEnd?'low':'mobile';
const QUALITY={
  high:{antialias:true,shadows:true,pixelRatio:1.6,pixels:2400000,minScale:.85,lights:8,anisotropy:4,sky:1,map:true,split:false},
  mobile:{antialias:true,shadows:false,pixelRatio:1,pixels:1100000,minScale:.7,lights:4,anisotropy:2,sky:0,map:false,split:true},
  low:{antialias:true,shadows:false,pixelRatio:.9,pixels:900000,minScale:.65,lights:3,anisotropy:1,sky:0,map:false,split:true},
  performance:{antialias:false,shadows:false,pixelRatio:.9,pixels:800000,minScale:.6,lights:3,anisotropy:1,sky:0,map:false,split:true},
}[tier];
const qualityNames={low:'低（省电）',mobile:'中（均衡）',high:'高（画质）',performance:'极限性能（无抗锯齿）'};
view.dataset.quality=tier;
const player={x:0,y:0}, keys=new Set(), pad=$('pad'), stick=pad.firstElementChild;
const {sin,cos,min,max,hypot,atan2}=Math;
let yaw=0,pitch=0,first=false,zoom=5.4,drag,joystick,xAxis=0,yAxis=0,timeout;
let jumpQueued=false,followZ=0;
function notify(text){
  clearTimeout(timeout); $('label').hidden=false; $('label').textContent=text;
  timeout=setTimeout(()=>$('label').hidden=true,1550);
}
const adventure=createPeak(player,clearInputs,go);
function go(stop){
  chairs?.stand();
  adventure.cancel();
  const [name,,,a,,angle]=stop;
    placePlayer(player,stop);
  if(['教学楼 1F 教室','行政楼中庭','行政楼中庭北侧','行政楼西廊','行政楼东廊','行政楼内廊','行政楼食堂侧','公寓 A 一楼外廊入口','公寓 A 一楼宿舍房间','公寓 A 一楼洗漱阳台','公寓 A 电梯厅','礼堂观众席','一楼餐厅','二楼档口','三楼餐厅','游泳馆池畔','行政楼门厅'].includes(name))first=true;
  if(/行政楼后林荫道|榕树下|科学楼旁|湖心亭|亭内|食堂弧形台阶|食堂侧小舞台|战机展区|公寓 A 林荫路|湖畔树影|礼堂前林荫路|知味楼前广场|湖边小径|湖畔夜灯|湖心亭对岸|知味楼夜路/.test(name))first=true;
  if(/教学楼|风雨长廊/.test(name))first=true;
  if(/游泳馆|体育馆|篮球馆|羽毛球馆|乒乓球室/.test(name))first=true;
  if(name.startsWith('公寓 '))first=!name.endsWith('庭院');
  
  if(/训练壁|竞速壁|高空拓展|地理园/.test(name))first=true;
  if(name==='西北拓展区')first=false;
  followZ=player.z;
  yaw=a;
  pitch=name==='食堂弧形台阶'?-.214:angle??(name==='行政楼'||name.startsWith('行政楼')?.14:name==='圆广场'?.10:name.startsWith('公寓')?.12:.052);
  zoom=name==='行政楼'||name.startsWith('行政楼')||name.startsWith('公寓')?7.95:6.15;
  avatar.body.rotation.y=-a;
  $('label').hidden=true;
  if(atlas.open) atlas.close();
  clearInputs();
  if(name==='地理园')notify('走近地球仪、等高线模型和日晷，点按答题');
}
const lifts=addLifts(player,go,clearInputs,notify);function toggleMap(){
  if(atlas.open){atlas.close();return;}
  clearInputs();
  drawPlan($('plan'),player,yaw,false);
  atlas.showModal();
  atlas.scrollTop=0;
}
const mouse=mouseLook(view,(dx,dy)=>{
  yaw+=dx*.0026;
  pitch=max(-.94,min(1.28,pitch-dy*.0024))
},clearInputs,notify);
const turnHint=document.querySelector('footer span:nth-child(4)');
function captureFirst(){
  if(first&&!touchDevice&&!adventure.elevated&&!lifts.blocked())mouse.request()
}
function toggleView(){
  first=!first;
  drag=null;
  if(first)captureFirst();else mouse.release();
  notify(first&&!touchDevice?'第一人称 · Esc 释放鼠标':first?'第一人称':'第三人称');
}
function clearInputs(){
  mouse.release();
  keys.clear();jumpQueued=false;drag=joystick=null;xAxis=yAxis=0;stick.style.transform='';
}
function chatting(){
  const el=document.activeElement;
  return el===$('say')||el===$('admin-key')||el===$('admin-announce')||el===$('feedback-subject')||el===$('feedback-content');
}
const noticeKey='gdfz.notice.v1', noticeVersion='2026-12-22-noticebox';
function noticeOpen(){
  return Boolean($('notice')?.open);
}
function qualityOpen(){
  return Boolean($('quality')?.open);
}
function feedbackOpen(){
  return Boolean($('feedback')?.open);
}
function modalOpen(){
  return $('badgeBook')?.open||noticeOpen()||qualityOpen()||feedbackOpen()||Boolean($('admin')?.open);
}
function feedbackNote(text='',bad=false){
  const note=$('feedback-note');
  if(!note)return;
  note.textContent=text;
  note.classList.toggle('bad',bad);
  note.hidden=!text;
}
function feedbackTime(at){
  const d=new Date(Number(at));
  if(Number.isNaN(d.getTime()))return '';
  const pad=n=>String(n).padStart(2,'0');
  return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes());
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
  bindBadges(clearInputs);
  $('map').onclick=$('radar').onclick=toggleMap;
  $('person').onclick=toggleView;
  $('reset').onclick=()=>{first=false;go(stops[0]);notify('已回到正门')};
  atlas.querySelector('.close').onclick=()=>atlas.close();
  const qualityDialog=$('quality');
  $('quality-btn').onclick=()=>{
    clearInputs();
    for(const b of qualityDialog.querySelectorAll('[data-quality]')){
      const active=b.dataset.quality===tier;
      b.classList.toggle('active',active);
      b.setAttribute('aria-pressed',String(active));
    }
    $('quality-current').textContent='当前：'+(qualityNames[tier]||tier);
    qualityDialog.showModal();
    (qualityDialog.querySelector('.quality-option.active')||qualityDialog.querySelector('.close'))?.focus();
  };
  qualityDialog.querySelector('.close').onclick=()=>qualityDialog.close();
  for(const b of qualityDialog.querySelectorAll('[data-quality]')){
    b.onclick=()=>{
      const next=b.dataset.quality;
      if(next===tier){
        try{localStorage.setItem(qualityKey,next)}catch{}
        qualityDialog.close();
        return;
      }
      let saved=false;
      try{localStorage.setItem(qualityKey,next);saved=true}catch{}
      try{
        if(player.seated||lifts.blocked()||adventure.elevated||adventure.summit)sessionStorage.removeItem('gdfz.resume');
        else sessionStorage.setItem('gdfz.resume',JSON.stringify({x:player.x,y:player.y,z:player.z,yaw,pitch,first,zoom}));
      }catch{}
      const url=new URL(location.href);
      if(saved)url.searchParams.delete('quality');else url.searchParams.set('quality',next);
      location.href=url.href;
    };
  }
  function target(parent,name,caption=name){
    const stop=stops.find(s=>s[0]===name); if(!stop)return;
    const b=document.createElement('button');b.textContent=caption;b.dataset.place=name;
    b.onclick=()=>{go(stop);captureFirst()};parent.append(b);
  }
  for(const [name] of stops.slice(0,9))target($('stops'),name);
  for(const [title,door,points] of [

  ['操场西北 · 探索','西北拓展区',[['训练壁'],['竞速壁'],['高空拓展'],['地理园']]],
  ['湖畔夜路',null,[['公寓 A 林荫路','公寓 A'],['湖畔夜灯','林荫路'],['湖心亭对岸','看湖心亭'],['知味楼夜路','往食堂']]],
  ['校园漫步',null,[['行政楼后林荫道','林荫道'],['科学楼旁','科学楼旁'],['榕树下','榕树下'],['湖心亭','湖心亭'],['食堂弧形台阶','弧形台阶'],['食堂侧小舞台','小舞台'],['战机展区','战机展区'],['湖畔树影','湖畔树影'],['礼堂前林荫路','礼堂前'],['公寓 B 弯道','公寓弯道'],['知味楼前广场','饭堂前'],['湖边小径','湖边小径'],['教学楼间','教学小径']]],
  ['教学区 · 风雨长廊','风雨长廊',[['教学楼 1F 教室','第一教学楼 · 105 教室']]],
  ...['第一教学楼','第二教学楼','第三教学楼'].map(t=>[t,t+' 走廊',[...[1,2,3,4,5].map(f=>[t+' '+f+'F',t==='第二教学楼'&&f===1?'1F · 附时光':f+'F']),[t+' 楼梯','楼梯']]]),
  ['行政楼 · 一楼天井','行政楼',[['行政楼西廊','教学区侧'],['行政楼中庭','天井'],['行政楼内廊','南廊'],['行政楼中庭北侧','北廊'],['行政楼门厅','门厅'],['行政楼东廊','宿舍侧'],['行政楼食堂侧','食堂侧']]],
  ['知味楼食堂','知味楼',[['一楼餐厅'],['二楼档口'],['三楼餐厅']]],
  ['大礼堂','大礼堂',[['礼堂观众席','直接到观众席']]],
  ...['A','B'].map(letter=>{
    const n='公寓 '+letter+' ';
    return ['公寓 '+letter+' · 1–6F',n+'正门',[[n+'一楼外廊入口','内廊'],[n+'一楼宿舍房间','寝室'],[n+'一楼洗漱阳台','洗漱区'],[n+'一楼洗衣房','洗衣房'],[n+'电梯厅','电梯厅'],[n+'羽毛球场','羽毛球场'],[n+'乒乓球台','乒乓球台'],[n+'楼梯','楼梯']]];
  }),
  ['游泳馆','游泳馆',[['篮球场去游泳馆','从篮球场出发'],['游泳馆池畔','泳池边']]],
  ['体育馆','体育馆',[['篮球场去体育馆','篮球场出发'],['羽毛球馆','1F 羽毛球'],['乒乓球室','2F 乒乓球'],['篮球馆','3F 篮球']]],
]){
    const row=document.createElement('div');row.className='location';
    const top=document.createElement('div'),heading=document.createElement('b'),places=document.createElement('section');
    heading.textContent=title;top.append(heading);
    if(door)target(top,door,/^(游泳馆|体育馆)$/.test(door)?'篮球场侧正门 ↗':door.endsWith('走廊')?'一楼走廊 ↗':door.endsWith('正门')?'电梯后方正门 ↗':'前往入口 ↗');
    for(const point of points)target(places,...point);
    row.append(top,places);$('rooms').append(row);
  }
  const jump=()=>{if(!lifts.blocked()&&!player.air&&!atlas.open&&!$('studio').open&&!modalOpen())jumpQueued=true};
  $('jump').onpointerdown=e=>{e.preventDefault();jump()};
  $('jump').onclick=e=>{if(e.detail===0)jump()};
  window.onkeydown=e=>{
    if(lifts.blocked())return;if(e.altKey||e.metaKey||e.ctrlKey||$('studio').open||e.isComposing)return;
    if(noticeOpen()){
      if(e.code==='Escape'){
        e.preventDefault();
        $('notice').close();
      }
      return;
    }
    if(feedbackOpen()){
      if(e.code==='Escape'){
        e.preventDefault();
        $('feedback').close();
      }
      return;
    }
    if($('badgeBook').open||$('admin')?.open||qualityOpen())return;
    if(chatting()){
      if(e.code==='Escape'){$('say').blur();clearInputs()}
      return;
    }
    if(e.code==='Escape'&&(mouse.locked()||mouse.pending||mouse.justReleased)){
      clearInputs();return
    }
    if(e.code==='Escape'&&!$('chat').hidden){
      $('chat-hide').click();return;
    }
    if(e.code==='Enter'&&(!$('chat').hidden||!$('chat-toggle').hidden)){
      e.preventDefault();
      if($('chat').hidden)$('chat-toggle').click();
      clearInputs();$('say').focus();
      return;
    }
    if(e.code==='KeyM'&&!e.repeat){toggleMap();return}
    if(atlas.open)return;
    if(e.code==='KeyE'&&!e.repeat&&(chairs?.use()||pickups?.collect())){e.preventDefault();return}
    if(!e.repeat&&adventure.key(e.code)){e.preventDefault();return}
    if(e.code==='KeyE'&&lifts.available()){e.preventDefault();lifts.open();return}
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
    if(drag||mouse.locked())return;
    if(e.pointerType==='mouse'&&(first||view.dataset.camera==='eye')&&!adventure.elevated){
      if(e.button!==0)return;
      if(!first)first=true;
      if(chatting())document.activeElement.blur();
      mouse.request();
      if(!mouse.denied)return
    }
    drag={x:e.clientX,y:e.clientY,id:e.pointerId};view.setPointerCapture(e.pointerId);
  };
  view.onpointermove=e=>{
    if(mouse.locked()||e.pointerId!==drag?.id)return;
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
let requestedLook=profile||initial;
const localLook=p=>({...p,name:reservedName(p.name)?'广附同学':p.name,admin:false});
let matchLook=localLook(requestedLook);
let avatar=student(profile||initial);

// Linked props in Blender share their geometry after GLB import. Draw identical
// seats, beds, tables and basket supports in batches instead of one draw per item.
const floorBatches=[],farBatches=[];
// Small or seasonal details can disappear beyond their useful viewing range;
// split their instanced batches into cells so off-screen and far cells are not
// drawn at all. Values are distances in metres from the camera.
function detailRange(name){
  if(/V25.*(草丛|草叶|野花)/.test(name))return 55;
  if(/林下/.test(name))return 85;
  if(/可折叠座椅|保温餐盘与菜品|餐桌与四人座|一人餐与汤碗|取餐档|后厨|虎仔布偶/.test(name))return 80;
  if(/篮球架/.test(name))return 160;
  // Trees stay in one batch: they read clearly at long range, so splitting
  // them saves few triangles while adding many draw calls.
  return 0;
}
function batchProps(root){
  const copies=new Map();
  root.updateMatrixWorld(true);
  root.traverse(o=>{
    if(!o.isMesh)return;
    let part=o,local=false,teaching=false;
    while(part&&part!==root){
      if(part.name.startsWith('V20Interior')||/学习园地|广_?州_?大_?学_?附_?属_?中_?学/.test(part.name)){teaching=true;break}
      if(/双层床|衣柜|虎仔|盥洗台|寝室|公共盥洗室|洗衣房/.test(part.name)){local=true;break}
      part=part.parent;
    }
    const v=o.matrixWorld.elements;
    if(teaching&&v[12]<-40){
      const row=v[14]>0?1:v[14]>-44?2:3;
      o.userData.groupKey='T'+row+'_'+Math.floor((v[13]+.05)/3.7);
    }
    if(local&&v[12]>100&&v[12]<190&&Math.abs(v[14])<60){
      o.userData.groupKey=(v[14]>0?'A':'B')+Math.max(0,Math.floor((v[13]+.03)/3.55));
    }
    const key=o.geometry.uuid+o.material.uuid+(o.userData.groupKey||'');
    if(!copies.has(key))copies.set(key,[]);
    copies.get(key).push(o);
  });
  for(const nodes of copies.values()){
    const key=nodes[0].userData.groupKey;
    if(nodes.length<3){
      if(key)for(const n of nodes)floorBatches.push([key,n]);
      continue;
    }
    const a=nodes[0],range=!key&&QUALITY.split?detailRange(a.name):0;
    if(range>0){
      const cells=new Map();
      for(const o of nodes){
        const v=o.matrixWorld.elements;
        const cell=Math.floor(v[12]/120)+','+Math.floor(v[14]/120);
        if(!cells.has(cell))cells.set(cell,[]);
        cells.get(cell).push(o);
      }
      for(const list of cells.values()){
        const instances=new T.InstancedMesh(a.geometry,a.material,list.length);
        instances.castShadow=a.castShadow;instances.receiveShadow=true;
        list.forEach((o,i)=>{instances.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});
        instances.instanceMatrix.needsUpdate=true;
        instances.computeBoundingSphere();
        root.add(instances);
        farBatches.push([instances,range]);
      }
      continue;
    }
    const instances=new T.InstancedMesh(a.geometry,a.material,nodes.length);
    instances.castShadow=a.castShadow;instances.receiveShadow=true;
    nodes.forEach((o,i)=>{instances.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});
    instances.instanceMatrix.needsUpdate=true;
    instances.computeBoundingSphere();
    root.add(instances);if(key)floorBatches.push([key,instances]);
  }
}

async function main(){
  const renderer = new T.WebGLRenderer({canvas:view,antialias:QUALITY.antialias,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=QUALITY.shadows;
  if(QUALITY.shadows)renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(58,1,.115,660);
  scene.background=new T.Color(0x94cfee);
  scene.fog=new T.FogExp2(0xc1deed,.0037);
  const defaultSky={cloud:.43,wind:.14,rain:0,fog:false};
  let weather=defaultSky,weatherVersion=0;
  startWeather((data,status)=>{
    weather=data||defaultSky;weatherVersion++;
    view.dataset.weather=status;
    view.dataset.sky=data?.label||'default';
    $('local-weather').textContent=data?'广州 · '+data.label+' '+data.temp+'°C'+(status==='cache'?'（缓存）':''):'默认天空';
    $('weather-source').hidden=!data;
  });
  const sky = new T.Mesh(new T.SphereGeometry(550,40,24),new T.ShaderMaterial({
    uniforms:{cover:{value:.43},shower:{value:0},mist:{value:0},hours:{value:0},day:{value:1},twilight:{value:0},sunDir:{value:new T.Vector3(0,1,0)},skyDetail:{value:QUALITY.sky}},
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 dir; uniform float day; uniform float twilight; uniform vec3 sunDir;
      uniform float cover, shower, mist, hours, skyDetail;
      float hash(vec2 p){
        vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      float noise2(vec2 p){
        vec2 q=floor(p),a=fract(p);a=a*a*(3.-2.*a);
        return mix(mix(hash(q),hash(q+vec2(1,0)),a.x),mix(hash(q+vec2(0,1)),hash(q+vec2(1,1)),a.x),a.y);
      }
      float field(vec2 p){
        mat2 r=mat2(1.77,1.04,-1.04,1.77);
        float t=.52*noise2(p);
        p=r*p;t+=.27*noise2(p);
        if(skyDetail>.5){p=r*p;t+=.14*noise2(p);p=r*p;t+=.07*noise2(p);}
        return t;
      }
      void main(){
        vec3 v=normalize(dir);
        float h=smoothstep(-.09,.92,v.y),high=smoothstep(.0,.21,v.y);
        vec3 light=mix(vec3(.79,.93,.996),vec3(.14,.53,.94),sqrt(h));
        vec3 dark=mix(vec3(.235,.35,.51),vec3(.028,.075,.22),sqrt(h));
        vec3 c=mix(dark,light,day);
        c=mix(c,mix(vec3(.99,.69,.51),vec3(.36,.32,.65),h),twilight*(1.-.5*h));
        float sunDot=max(0.,dot(v,normalize(sunDir)));
        c+=vec3(1.,.82,.54)*pow(sunDot,52.)*day*.59;
        c+=vec3(1.,.94,.79)*smoothstep(.9991,.9996,sunDot)*day;
        vec2 star=v.xz/max(.23,v.y+.21)*126.;
        c+=vec3(.87,.92,1.)*(1.-day)*high*step(.992,hash(floor(star)))*(1.-smoothstep(.015,.21,length(fract(star)-.5)));
        float moon=max(0.,dot(v,normalize(vec3(-.76,.45,-.41))));
        c+=vec3(.87,.93,1.)*(1.-day)*(.18*pow(moon,41.)+smoothstep(.9984,.9988,moon));
        vec2 uv=v.xz/(max(0.,v.y)+.17)*1.85+vec2(.011*hours,.03);
        float n=field(uv);
        float threshold=mix(.78,.19,cover);
        float mask=smoothstep(threshold-.07,threshold+.08,n)*smoothstep(-.04,.18,v.y);
        float rim=smoothstep(threshold+.01,threshold+.41,n);
        vec3 lit=mix(vec3(1.,.997,.975),vec3(.76,.85,.93),rim);
        lit=mix(lit,vec3(.57,.69,.79),.5*shower+.21*cover);
        lit=mix(lit,vec3(1.,.78,.69),twilight*.63);
        c=mix(c,mix(vec3(.28,.37,.53)-.087*rim,lit,day),mask*.95);
        c=mix(c,mix(vec3(.32,.4,.53),vec3(.8,.86,.91),day),mist*.69);
        gl_FragColor=vec4(c,1.);
      }`
  }));
  scene.add(sky);
  const hemi=new T.HemisphereLight(0xfffaff,0xd2d9e3,1.91);
  const sun=new T.DirectionalLight(0xfff0d8,2.22);
  sun.castShadow=QUALITY.shadows;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-47,right:47,bottom:-47,top:47,near:1,far:235});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00024;
  sun.shadow.normalBias=.042;
  scene.add(hemi,sun,sun.target,avatar.body);
  const evening=eveningLights(scene);
  evening.avatar(avatar.body);
  const courtLights=[[14,3,-115],[53,2.45,-21]].map(([x,y,z])=>{
    const light=new T.PointLight(0xffdfaf,0,12,1.8);
    light.position.set(x,y,z);return light;
  });
  // A stylized time-of-day cycle. Window light is decorative, not a real timetable.
  const clockText=document.getElementById("daytime-label"),worldTime=worldClock();
  const clamp01=v=>Math.min(1,Math.max(0,v));
  const streetLights=[],classLights=[],v17Lights=[],lampMats=new Set(),windowMats=new Set(),roomMats=new Set();
  function setTimeOfDay(minute,indoor,sx,sz){
    const h=minute/60,solar=Math.sin((h-6)*Math.PI/12);
    const day=clamp01((solar+.12)/.38), dusk=clamp01(1-Math.abs(solar)/.28)*.78,night=1-day;
    const angle=(h-6)*Math.PI/12;
    const dir=new T.Vector3(-Math.cos(angle),Math.max(.025,solar),.37).normalize();
    const skyU=sky.material.uniforms;
    skyU.day.value=day;skyU.cover.value=weather.cloud;skyU.shower.value=weather.rain;
    skyU.mist.value=weather.fog?1:0;skyU.hours.value=minute;
    scene.fog.density=weather.fog?.021:.00325+.0025*weather.rain;
    sky.material.uniforms.twilight.value=dusk;
    sky.material.uniforms.sunDir.value.copy(dir);
    scene.fog.color.set(0x344c70).lerp(new T.Color(0xc1deed),day);
    hemi.color.set(0x9fb9e3).lerp(new T.Color(0xfffaff),day);
    hemi.groundColor.set(0x778bb0).lerp(new T.Color(0xd2d9e3),day);
    hemi.intensity=1.16+day*1.00+.18*day*weather.cloud;
    evening.update(night);
    for(const l of courtLights)l.intensity=night*5.1;
    sun.intensity=2.12*Math.max(0,solar)*(1-.7*weather.cloud)*(1-.63*weather.rain);
    sun.color.set(0xffa36a).lerp(new T.Color(0xfff0d8),clamp01(solar*2.5));
    sun.target.position.set(sx,0,sz);
    sun.position.set(sx+dir.x*115,dir.y*115,sz+dir.z*115);
    for(const l of streetLights)l.intensity=night*48; for(const l of classLights)l.intensity=2+night*3; for(const l of v17Lights)l.intensity=l.userData.dorm?1.08+night*.66:3+night*3;
    for(const m of lampMats)m.emissiveIntensity=night*1.4;
    for(const m of windowMats)m.emissiveIntensity=night*.112;
    for(const m of roomMats)m.emissiveIntensity=.14+night*.68;
    view.dataset.daylight=day.toFixed(3);view.dataset.streetlight=night.toFixed(3);
    view.dataset.clockSynced=String(worldTime.synced());
    view.dataset.worldMinute=String(minute);
    clockText.textContent=String(Math.floor(h)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0')+(worldTime.synced()?' 校园时间':' 北京时间');
  }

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
      if(id===selfId && !avatar.body.visible) continue;
      const head=heads.get(id);
      if(!head) continue;
      const near=id===selfId || (!nearApartment(player)||Math.abs(head.z-player.z)<2.25)&&hypot(head.x-player.x, head.y-player.y, head.z-player.z)<18;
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
    return {x:player.x,y:player.y,z:player.z,r:-avatar.body.rotation.y,sit:!!player.seated,m:player.seated?0:moving,a:player.air?1:0,v:player.vy||0,l:player.landing||0};
  }
  function showCount(){
    if($('online').hidden)return;
    $('online').textContent=(peers.size()+(online?1:0))+' 人在校园';
  }
  function addChat(entry, bubble=true){
    const item=document.createElement('li');
    const name=document.createElement('b');
    name.textContent=entry.name;
    name.classList.toggle("admin-name",entry.admin===true);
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
  const tagNodes=new Map();
  const ownHead=new T.Vector3();
  function displayLook(p){
    matchLook=p;
    $('user').textContent=p.name;
    $('user').classList.toggle('admin-name',p.admin===true)
  }
  function nearApartment(p){return (Math.abs(p.x-157)<31&&Math.abs(p.y+25)<21)||(Math.abs(p.x-137)<31&&Math.abs(p.y-37)<21)}function paintTags(){
    const marks=peers.tags(camera,innerWidth,innerHeight,player);
    const heads=peers.heads();
    if(nearApartment(player)||roomAt(player.x,player.y,player.z)?.kind==='classroom')for(const mark of marks){
      const h=heads.find(h=>h.id===mark.id);
      if(h&&Math.abs(h.z-player.z)>2.25)mark.visible=false;
    }
    if(avatar.body.visible){
      const v=ownHead.copy(avatar.body.position);
      v.y+=player.seated?1.81:2.12;
      v.project(camera);
      if(v.z>-1&&v.z<1){
        marks.unshift({id:'self',name:matchLook.name,admin:matchLook.admin,title:wearing(),
          x:(v.x*.5+.5)*innerWidth,y:(.5-v.y*.5)*innerHeight,visible:true})
      }
    }
    const placed=[];
    for(const m of marks){
      if(!m.visible)continue;
      while(placed.some(n=>Math.abs(n.x-m.x)<(n.name.length+m.name.length)*6+16&&Math.abs(n.y-m.y)<(n.title||m.title?40:24)))m.y+=-41;
      if(m.y<24)m.visible=false;
      else placed.push(m)
    }
    tags.hidden=!marks.length;
    for(const [id,node] of tagNodes)if(!marks.some(m=>m.id===id)){
      node.remove();tagNodes.delete(id)
    }
    for(const m of marks){
      let node=tagNodes.get(m.id);
      if(!node){
        node=document.createElement('span');node.append(document.createElement('b'));
        if(m.id==='self')node.className='self-name';
        tags.append(node);tagNodes.set(m.id,node)
      }
      node.hidden=!m.visible;
      const title=titleOf(m.title);
      if(title){if(node.dataset.title!==title)node.dataset.title=title}else if(node.dataset.title)delete node.dataset.title;
      if(!m.visible)continue;
      const label=node.firstChild;
      if(label.textContent!==m.name)label.textContent=m.name;
      label.classList.toggle('admin-name',m.admin===true);
      node.style.left=m.x+'px';node.style.top=m.y+'px'
    }
  }

  const net=connectCampus({

    status({online:live,text}){
      online=live;
      $('online').hidden=location.protocol==='file:';
      $('online').dataset.online=String(live);
      $('online').textContent=text;
      tags.hidden=!live;
      $('admin-toggle').hidden=!live;
      $('feedback-btn').hidden=!live;
      if(!live){
        if(feedbackOpen())$('feedback').close();
        adminOn=false;
        displayLook(localLook(requestedLook));
        $('admin-login').hidden=false;
        $('admin-panel').hidden=true;
      }
      setChat(false);
    },
    welcome(data){
      selfId=data.id;
      displayLook(data.profile||localLook(requestedLook));
      if(data.nameNotice)notify(data.nameNotice);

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
    look(data){if(data.id===selfId)displayLook(data.profile);else peers.look(data)},
    chat:addChat,
    announce(data){showShout(data.text)},
    muted(data){
      muted=Boolean(data.on);
      notify(muted?'你已被禁言':'禁言已解除');
    },
    admin(data){
      if(!data?.ok)return;
      adminOn=true;
      $('admin-key').value='';
      $('admin-login').hidden=true;
      $('admin-panel').hidden=false;
      paintAdmin(data);
    },
    feedback(data){
      if(!data?.ok)return;
      $('feedback-form').reset();
      $('feedback-submit').disabled=false;
      $('feedback').close();
      notify('反馈已提交，谢谢');
    },
    leave(data){peers.leave(data.id);showCount()},
    reset(){peers.clear();tags.hidden=true;showCount()},
    count:showCount,
    error(message){
      if(feedbackOpen()){
        $('feedback-submit').disabled=false;
        feedbackNote(message,true);
      }
      notify(message);
    }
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
    const feedback=$('admin-feedback');
    feedback.replaceChildren();
    const list=data.feedback||[];
    $('admin-feedback-count').textContent=list.length?'（'+list.length+'）':'';
    for(const entry of list){
      const item=document.createElement('li');
      const head=document.createElement('div');
      head.className='feedback-head';
      const subject=document.createElement('b');
      subject.textContent=entry.subject;
      const time=document.createElement('time');
      time.textContent=feedbackTime(entry.at);
      head.append(subject,time);
      const content=document.createElement('p');
      content.className='feedback-content';
      content.textContent=entry.content;
      const meta=document.createElement('div');
      meta.className='feedback-meta';
      const who=document.createElement('span');
      who.textContent='来自 '+(entry.name||'未知');
      const remove=document.createElement('button');
      remove.type='button';
      remove.textContent='删除';
      remove.onclick=()=>net.sendAdmin({remove:entry.id});
      meta.append(who,remove);
      item.append(head,content,meta);
      feedback.append(item);
    }
    if(!list.length){
      const empty=document.createElement('li');
      empty.className='empty';
      empty.textContent='还没有收到反馈';
      feedback.append(empty);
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
  const feedbackDialog=$('feedback');
  $('feedback-btn').onclick=()=>{
    clearInputs();
    feedbackNote('');
    if(!feedbackDialog.open)feedbackDialog.showModal();
    $('feedback-subject').focus();
  };
  feedbackDialog.querySelector('.close').onclick=()=>feedbackDialog.close();
  feedbackDialog.addEventListener('close',()=>{
    $('feedback-submit').disabled=false;
  });
  $('feedback-form').onsubmit=e=>{
    e.preventDefault();
    const feedback=feedbackFrom({subject:$('feedback-subject').value, content:$('feedback-content').value});
    if(feedback.error){
      feedbackNote(feedback.error,true);
      return;
    }
    if(!net.sendFeedback(feedback.subject, feedback.content)){
      feedbackNote('当前未连接校园服务器，请稍后再试',true);
      return;
    }
    $('feedback-submit').disabled=true;
    feedbackNote('正在提交…');
  };
  $('shout-ok').onclick=()=>$('shout').close();
  function enterCampus(next=profile||initial){
    requestedLook=next;
    if(!online)displayLook(localLook(next));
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
  // The model is a separate, meshopt-compressed, cacheable asset. Streaming it
  // instead of base64-decoding 20MB inside the HTML removes the long stall
  // before the first frame and lets repeat visits skip the download entirely.
  const modelUrl=new URLSearchParams(location.search).get('model')||window.GDFZ_MODEL||'/assets/campus.glb';
  let loadPercent=-1;
  const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(modelUrl,event=>{
    if(!event.total)return;
    const percent=Math.min(100,Math.round(event.loaded/event.total*100));
    if(percent===loadPercent)return;
    loadPercent=percent;
    const label=$('label');
    if(label)label.textContent='正在载入校园… '+percent+'%';
  });
  const peak=await new GLTFLoader().loadAsync(window.GDFZ_PEAK);
  gltf.scene.add(peak.scene);
  const {lights:cafeLights,swing}=await openCafe(gltf.scene,scene);
  // The lawn texture covers 528 x 384 m. Blend two scales of real turf grain into
  // the ground colour near the camera so that dirt, gravel and moss remain distinct.
  let grassDetail;
  const rainOnStone={value:0};
  gltf.scene.traverse(o=>{if(o.isMesh&&o.material.name==='V25_turf')grassDetail=o.material.map});
  const mats=new Map();
  gltf.scene.traverse(o=>{
    if(!o.isMesh)return;
    let m=o.material;
    let academic=false,dining=false,ancestor=o;
    while(ancestor){if(/知味楼/.test(ancestor.name))dining=true;if(/教学区排楼|教室外墙与两扇门|实验楼|科学楼/.test(ancestor.name))academic=true;ancestor=ancestor.parent;}
    const kind=/V14暖色灯罩/.test(m.name)?'lamp':dining&&/窗带|透光窗/.test(m.name)?'dining':academic&&m.name==='窗带'?'window':/灯管|导光字|V14教室灯罩/.test(m.name)?'room':'normal';
    const key=m.uuid+'-'+kind;
    if(!mats.has(key)){
      const mat=new T.MeshLambertMaterial({color:m.color});
      if(m.name.startsWith('V25_')&&m.map){
        mat.map=m.map;
        mat.map.anisotropy=QUALITY.anisotropy;
        const lawn=m.name==='V25_lawn';
        if(lawn&&grassDetail){
          mat.customProgramCacheKey=()=> 'ground-grain-25';
          mat.onBeforeCompile=shader=>{
            shader.uniforms.grassDetail={value:grassDetail};
            shader.uniforms.rainOnStone=rainOnStone;
            shader.fragmentShader='uniform sampler2D grassDetail; uniform float rainOnStone;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
              #include <map_fragment>
              vec2 field=vMapUv*vec2(528.,384.);
              float s=texture2D(grassDetail,field/3.4).g;
              float t=texture2D(grassDetail,mat2(.86,-.51,.51,.86)*field/1.28).g;
              float living=smoothstep(-.02,.08,diffuseColor.g-diffuseColor.r);
              float grain=clamp(1.+(s-.474)*.78+(t-.474)*.47,.69,1.32);
              diffuseColor.rgb*=mix(vec3(.99,.995,1.),vec3(.95,1.04,.91),living)*grain*(1.-rainOnStone*.19);
            `);
          };
        }else {
          mat.customProgramCacheKey=()=> 'pavement-rain-25';
          mat.onBeforeCompile=shader=>{
            shader.uniforms.rainOnStone=rainOnStone;
            shader.fragmentShader='uniform float rainOnStone;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
              #include <map_fragment>
              diffuseColor.rgb*=mix(vec3(1.),vec3(.71,.75,.8),rainOnStone);
            `);
          };
        }
      }
      if(/^V25(草叶|野花)/.test(m.name))mat.side=T.DoubleSide;
      if(m.name==='透光窗'){
        mat.transparent=true;mat.opacity=.24;mat.depthWrite=false;
      }
      if(kind==='lamp'){mat.emissive.set(0xffd693);lampMats.add(mat);}
      if(kind==='window'){mat.emissive.set(0xffd392);windowMats.add(mat);}
      if(kind==='room'){mat.emissive.setRGB(.75,.69,.53);roomMats.add(mat);}
      evening.apply(mat,m,kind);
      mats.set(key,mat);
    }
    o.material=mats.get(key);

    o.receiveShadow=true;
    o.castShadow=QUALITY.shadows&&!o.material.transparent&&!/^V25/.test(m.name)&&!/校园底板|园路|步道|田径场与足球场|篮球场组/.test(o.parent.name+o.name);
  });
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(o=>{
    if(!/^V14LampGlow_/.test(o.name))return;
    const light=new T.PointLight(0xffcf86,0,15,2);
    o.getWorldPosition(light.position); light.position.y-=.13;
    streetLights.push(light);
  });
  gltf.scene.traverse(o=>{
    if(/^V17Light_/.test(o.name)){const vl=new T.PointLight(0xfff4e0,14,18,1.5);o.getWorldPosition(vl.position);vl.position.y-=.15;vl.userData.dorm=/^V17Light_(dorm|elev)/.test(o.name);v17Lights.push(vl);o.visible=false;return;}
    if(!/^V16Exhibit_V14ClassLight_/.test(o.name))return;
    const l=new T.PointLight(0xf5f9ff,0,7,2);o.getWorldPosition(l.position);l.position.y-=.12;classLights.push(l);
  });
  // The file contains dozens of interior/street point lights. Putting all of
  // them in the scene makes every fragment shader loop over ~30 lights, which
  // is a major mobile GPU cost. Keep a small fixed pool and move it to the
  // lights nearest the player; a fixed count avoids shader recompiles.
  const lightSources=[...cafeLights,...streetLights,...v17Lights,...classLights,...courtLights];
  const lightPool=Array.from({length:QUALITY.lights},()=>{
    const light=new T.PointLight(0xffffff,0);
    scene.add(light);return light;
  });
  view.dataset.pointLights=String(lightPool.length);
  view.dataset.lightSources=String(lightSources.length);
  function updateLights(){
    const px=player.x,py=player.z+1.2,pz=-player.y;
    const nearest=lightSources
      .filter(l=>l.intensity>.02)
      .map(l=>{const dx=l.position.x-px,dy=l.position.y-py,dz=l.position.z-pz;return [dx*dx+dy*dy+dz*dz,l]})
      .sort((a,b)=>a[0]-b[0]);
    for(let i=0;i<lightPool.length;i++){
      const target=lightPool[i],source=nearest[i]?.[1];
      if(!source){target.intensity=0;continue}
      target.position.copy(source.position);target.color.copy(source.color);
      target.intensity=source.intensity;target.distance=source.distance;target.decay=source.decay;
    }
  }
  view.dataset.interiorLights=String(classLights.length+v17Lights.length);
  view.dataset.lampCount=String(streetLights.length+evening.count);
  view.dataset.windowMaterials=String(windowMats.size);
  batchProps(gltf.scene);

  scene.add(gltf.scene);
  const falling=new T.InstancedMesh(new T.SphereGeometry(1,5,3),new T.MeshLambertMaterial({color:0xffd885}),30);
  const twig=new T.Object3D();
  falling.frustumCulled=false;falling.visible=false;scene.add(falling);
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rainMesh=new T.InstancedMesh(new T.SphereGeometry(1,4,3),new T.MeshLambertMaterial({color:0xc7e6fc,transparent:true,opacity:.51}),360);
  rainMesh.frustumCulled=false;rainMesh.visible=false;scene.add(rainMesh);
  let rainTick=-1,overGarden=false,drenched=false;
  const journal=explorer(earn,{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
  window.addEventListener('pagehide',journal.reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)journal.reset()});
  function rainFrame(time){
    const x=player.x,y=player.y;
    const roof=roomAt(x,y,player.z)||nearApartment(player)||
      (x>-120&&x< -41&&[-45,-16,28,66,102].some(t=>Math.abs(y-t)<6.85&&(t!==66||x< -53.5)))||
      (Math.abs(x+85)<3.64&&y>-51&&y<108)||hypot(x-55,y-21)<3.85;
    // The storm is visible through the lightwell even when the player stands below the eaves.
    const wasGarden=overGarden;
    overGarden=Boolean((roof||inLightwell(x,y))&&Math.abs(x)<23&&y>43&&y<66);
    drenched=Boolean(weather.rain&&(!roof||inLightwell(x,y)));
    if(!weather.rain||(roof&&!overGarden)||still){const was=rainMesh.visible;rainMesh.visible=false;return was}
    const tick=Math.floor(time/45);
    if(rainTick===tick&&rainMesh.visible&&overGarden===wasGarden)return false;
    rainTick=tick;rainMesh.visible=true;
    rainMesh.count=Math.floor((overGarden?152:360)*weather.rain);
    const dx=.06+.23*weather.wind;
    for(let i=0;i<rainMesh.count;i++){
      const h=8-(tick*.51+i*2.747)%8;
      const xx=(i*7.911+10000-x)%18-9+x, yy=(i*11.173+10000-y)%18-9+y;
      if(overGarden){
        const [l,r,b,t]=lightwell;
        const rx=l+.26+((i*7.911+3.8)%(r-l-.52));
        const ry=b+.24+((i*11.173+2.73)%(t-b-.48));
        twig.position.set(rx-.019*h,h+.38,-ry);
      }else twig.position.set(xx-h*dx,h+player.z,-yy);
      twig.rotation.set(0,0,overGarden?.019:dx);twig.scale.set(.008,.085+.09*weather.rain,.008);
      twig.updateMatrix();rainMesh.setMatrixAt(i,twig.matrix);
    }
    rainMesh.instanceMatrix.needsUpdate=true;return true;
  }
  let leafFrame=-1;
  function drift(time){
    const active=!still&&player.x>-42&&player.x<32&&Math.abs(player.y-86)<8;
    const tick=Math.floor(time/72);
    if(!active){const was=falling.visible;falling.visible=false;return was}
    if(tick===leafFrame&&falling.visible)return false;
    leafFrame=tick;falling.visible=true;
    for(let i=0;i<30;i++){
      const t=(time*(.00013+.000009*(i%6))+i*.618)%1,a=6.283*t+i*2.36;
      twig.position.set(-34+i*1.99+.78*sin(a)+1.28*t,4.18-4.04*t,-86+1.95*sin(i*9.03)+.57*cos(a*1.48));
      twig.rotation.set(.35*sin(a*3),a*.9,a*2.3);
      const k=.079*min(1,12*t,12*(1-t));
      twig.scale.set(k,k*.068,k*.41);twig.updateMatrix();
      falling.setMatrixAt(i,twig.matrix);
    }
    falling.instanceMatrix.needsUpdate=true;return true;
  }
  // Continue the ground and street under the chase camera.
  const land=new T.Mesh(new T.PlaneGeometry(1300,1300),new T.MeshLambertMaterial({color:0x95b886}));
  land.rotation.x=-Math.PI/2;land.position.y=-1.45;scene.add(land);
  const street=new T.Mesh(new T.PlaneGeometry(460,36),new T.MeshLambertMaterial({color:0x849096}));
  street.position.set(-51,0,105);street.rotation.x=-Math.PI/2;street.receiveShadow=true;scene.add(street);
  let baseRatio=1,renderScale=1;
  function applyResolution(){
    renderer.setPixelRatio(baseRatio*renderScale);
    renderer.setSize(innerWidth,innerHeight);
    view.dataset.pixelRatio=renderer.getPixelRatio().toFixed(2);
    view.dataset.renderScale=renderScale.toFixed(2);
  }
  function resize(){
    const ratio=innerWidth/innerHeight;
    baseRatio=min(QUALITY.pixelRatio,devicePixelRatio||1,Math.sqrt(QUALITY.pixels/(innerWidth*innerHeight)));
    applyResolution();
    camera.aspect=ratio;camera.fov=ratio<1?75:59;camera.updateProjectionMatrix();
  }
  resize(); window.onresize=resize;
  bind();go(stops[0]);
  $('notice-ok').onclick=()=>$('notice').close();
  $('notice').addEventListener('close',rememberNotice);
  displayLook(matchLook);
  const pressed=k=>Number(keys.has(k));
  let portalCrossings=0;view.dataset.portalCrossings="0"; let previous=performance.now(),mapTime=0,lastFrame='',lastMap='';
  // Drop resolution when a phone cannot hold ~30fps. Only the canvas backing
  // buffer changes; CSS layout and input stay the same.
  let perfMs=16,perfFrames=-40;
  const openStudio=createStudio(profile,(next,saved)=>{
    const heading=avatar.body.rotation.y;
    avatar.dispose();
    avatar=student(next);
    avatar.body.rotation.y=heading;
    evening.avatar(avatar.body);
    scene.add(avatar.body);

    lastFrame='';
    net.sendLook(next);
    enterCampus(next);
    notify(saved?'角色已保存':'浏览器未允许保存，本次漫游仍可使用');
    showNotice();
  });
  function nameHint(){
    if(!adminOn&&reservedName($('nickname').value)&&$('nickname').getAttribute('aria-invalid')!=='true'){
      $('local-note').textContent='专属昵称，进入后请点「管理」验证。验证前使用普通昵称。'
    }
  }
  $('nickname').addEventListener('input',nameHint);
  $('wardrobe').onclick=()=>{clearInputs();openStudio();nameHint()};
  try{
    const resume=JSON.parse(sessionStorage.getItem('gdfz.resume')||'null');
    sessionStorage.removeItem('gdfz.resume');
    if(resume&&!(resume.x< -195&&resume.y>201&&resume.z>1)&&[resume.x,resume.y,resume.z,resume.yaw,resume.pitch,resume.zoom].every(Number.isFinite)){
      player.x=resume.x;player.y=resume.y;player.z=resume.z;followZ=resume.z;
      yaw=resume.yaw;pitch=resume.pitch;first=Boolean(resume.first);zoom=Math.max(2.8,Math.min(8,resume.zoom));
      avatar.body.rotation.y=-yaw;
    }
  }catch{}
  chairs=seating(player,()=>lifts.blocked()||modalOpen()||atlas.open||$('studio').open,
    a=>{clearInputs();yaw=a;pitch=-.1;avatar.body.rotation.y=-a;lastFrame=''},
    (x,y)=>peers.occupied(x,y));
  pickups=createPhones(scene,player,()=>{lastFrame=''},()=>!lifts.blocked()&&!lifts.available()&&!modalOpen()&&!$('studio').open&&!atlas.open);
  onTitle(()=>{lastFrame='';if(online)net.sendLook(requestedLook)});
  if(profile)enterCampus(profile);
  function frame(time){
    requestAnimationFrame(frame);
    const elapsed=time-previous;previous=time;
    const dt=min(.09,elapsed/1000);
    if(atlas.open||$('studio').open||modalOpen()||document.hidden)return;
    pickups.update();chairs.update();
    if(turnHint&&!touchDevice){
      const hint=mouse.locked()?'Esc 释放鼠标':first?'点击画面锁定鼠标':'拖动转向';
      if(turnHint.textContent!==hint)turnHint.textContent=hint
    }
    const talking=chatting();
    yaw+=dt*1.9*(talking?0:pressed('ArrowRight')-pressed('ArrowLeft'));
    let dx=talking?0:pressed('KeyD')-pressed('KeyA')+xAxis;
    let dy=talking?0:pressed('KeyW')-pressed('KeyS')+pressed('ArrowUp')-pressed('ArrowDown')+yAxis;
    if(player.seated&&(dx||dy||jumpQueued)){chairs.stand();jumpQueued=false}
    const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight')?8:joystick!=null?6:3.9);
    const len=max(1,hypot(dx,dy));
    const x=player.x,y=player.y,forwardX=sin(yaw),forwardY=cos(yaw);
    const wasOnDeck=adventure.summit;
    const inGame=adventure.tick(dt,dx,dy,jumpQueued,yaw);
    if(adventure.summit&&!wasOnDeck){
      mouse.release();yaw=Math.PI-adventure.angle;pitch=-.32;first=false;zoom=5.3;
      followZ=player.z;avatar.body.rotation.y=-yaw;
    }
    if(adventure.summit)pitch=max(-.86,min(.18,pitch));
    if(!player.seated&&!inGame&&!lifts.tick(time))move(player,(dx*forwardY+dy*forwardX)*speed*dt/len,(dy*forwardY-dx*forwardX)*speed*dt/len,dt,jumpQueued);
    for(const d of virtualPortals)if((x-d.x)*(player.x-d.x)<0 && Math.abs(player.y-d.y)<d.width/2 && player.z<d.height)portalCrossings++;
    view.dataset.portalCrossings=String(portalCrossings);
    jumpQueued=false;
    const moving=player.seated?0:Math.min(8,hypot(player.x-x,player.y-y)/max(dt,.001));
    if(adventure.elevated){avatar.body.rotation.y=adventure.angle;yaw=-adventure.angle}
    else if(moving>.1)avatar.body.rotation.y=-atan2(player.x-x,player.y-y);
    followZ+=(player.z-followZ)*(1-Math.exp(-dt*(player.air?12:18)));
    if(Math.abs(followZ-player.z)<.002)followZ=player.z;
    const sceneMinute=worldTime.minute();
    const state=[worldTime.synced(),sceneMinute,weatherVersion,player.x,player.y,yaw,pitch,zoom,first,innerWidth,innerHeight,moving,player.z,player.landing,followZ].join('/');
    if(time-mapTime>80&&lastMap!==state&&QUALITY.map&&innerWidth>760){
      drawPlan($('mini'),player,yaw,true);
      mapTime=time;lastMap=state;
    }
    peers.tick(dt);
    net.sendPose(poseNow(moving));
    const drifted=drift(time);
    const raining=rainFrame(time);
    const room=roomAt(player.x,player.y,player.z);
    journal.sample(time,sceneMinute,player,room,dormCore(player.x,player.y,player.z),drenched);
    const doorsMoving=swing(dt,player,peers.size()?peers.heads():[]);
    if(!doorsMoving&&!inGame&&state===lastFrame&&!online&&!drifted&&!raining)return;
    lastFrame=state;
    if(elapsed>0&&elapsed<300){
      perfMs=perfMs*.92+elapsed*.08;
      if(++perfFrames>90&&perfMs>30&&renderScale>QUALITY.minScale)reduceResolution();
    }else{perfFrames=0;perfMs=16}
    function reduceResolution(){
      renderScale=max(QUALITY.minScale,renderScale-.12);
      applyResolution();
      perfMs=16;perfFrames=0;
    }
    const indoor=room&&room.kind!=='outdoor';
    view.dataset.air=String(player.air);
    view.dataset.elevation=player.z.toFixed(3);
    avatar.body.position.set(player.x,player.z+.006,-player.y);
    avatar.pose(moving,dt,player.air,player.vy,player.landing,player.seated);
    let distance=0;
    const heightAt=d=>max(.6,min(1.64+d*(.085+max(0,-pitch)),d*Math.tan(.38-pitch)));
    const desired=adventure.summit?Math.max(1.23,1.06-zoom*Math.tan(pitch)):heightAt(zoom);
    const small=room?.kind==='cafe'||room?.kind==='classroom'||room?.kind==='dorm'||room?.kind==='admin';
    view.dataset.playerX=player.x.toFixed(2); view.dataset.playerY=player.y.toFixed(2);
    const dv=small?cos(yaw+room.a):0;
    if(!first)for(let i=.11;i<=zoom+.001;i+=.11){
      const z=followZ+1.59+(desired-1.59)*i/zoom;
      // Keep the lens in the same room even if the door is open.
      if(small&&Math.abs(room.v-dv*i)>room.d/2-.28)break;
      if(cameraBlocked(player.x-forwardX*i,player.y-forwardY*i,z))break;
      distance=i;
    }
    if(distance<(player.seated?1.08:small?3.1:1.8))distance=0;
    avatar.body.visible=distance>0;
    view.dataset.camera=distance?'follow':'eye';
    shade.visible=avatar.body.visible;
    const groundZ=adventure.summit?player.z:floorBelow(player),gap=max(0,player.z-groundZ);
    shade.position.set(player.x,groundZ+.027,-player.y);
    shade.material.uniforms.strength.value=(indoor?.38:.23)/(1+gap*1.5);
    shade.scale.setScalar(1+gap*.2);
    const height=distance?1.59+(desired-1.59)*distance/zoom:1.64;
    camera.position.set(player.x-forwardX*distance,followZ+height-(player.seated?.296:0),-player.y+forwardY*distance);
    camera.rotation.set(pitch,-yaw,0,'YXZ');
    adventure.pose(avatar,camera);
    if(adventure.elevated){shade.visible=false;view.dataset.camera='challenge'}
    sky.position.copy(camera.position);
    const sx=Math.round(player.x/12)*12,sz=-Math.round(player.y/12)*12;
    setTimeOfDay(sceneMinute,indoor,sx,sz);
    updateLights();
    rainOnStone.value=weather.rain;
    const nearDorm=(Math.abs(player.x-157)<41&&Math.abs(player.y+25)<21)||(Math.abs(player.x-137)<41&&Math.abs(player.y-37)<21);
    const teachRow=[-16,28,66].findIndex(cy=>Math.abs(player.y-cy)<19);
    const inCampusRow=player.x>-130&&player.x< -35&&teachRow>=0;
    const locationName=zone(player.x,player.y,player.z);
    if($('place').textContent!==locationName)$('place').textContent=locationName;
    visit(locationName,room?.kind);
    const key=(player.y<4?'A':'B')+Math.max(0,Math.min(5,Math.floor((player.z+.35)/3.55)));
    const teachKey='T'+(teachRow+1)+'_'+Math.floor((player.z+.35)/3.7);
    for(const [id,node] of floorBatches)node.visible=(nearDorm&&id===key)||(inCampusRow&&id===teachKey);
    for(const [node,range] of farBatches){
      const sphere=node.boundingSphere;
      if(!sphere)continue;
      const dx=sphere.center.x-camera.position.x,dy=sphere.center.y-camera.position.y,dz=sphere.center.z-camera.position.z;
      node.visible=hypot(dx,dy,dz)-sphere.radius<range;
    }
    view.dataset.raining=String(rainMesh.visible&&(!overGarden||inLightwell(player.x,player.y)));
    view.dataset.gardenRain=String(rainMesh.visible&&overGarden);
    renderer.render(scene,camera);
    view.dataset.calls=String(renderer.info.render.calls);
    view.dataset.triangles=String(renderer.info.render.triangles);
    view.dataset.programs=String(renderer.info.programs?.length||0);
    paintTags();if(online)paintBubbles();
  }
  $('label').hidden=true;
  if(new URLSearchParams(location.search).has('debug'))window.__gdfz={scene,camera,renderer,player};
  frame(previous);
  if(!profile)openStudio();
  else showNotice();
}
main().catch(err=>{
  $('label').textContent='加载失败，请使用支持 WebGL 2 的新版 Chrome 或 Edge 打开。';
  console.error(err);
});