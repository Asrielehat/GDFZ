import * as T from 'three';
import {options,colors,customize,details,presets,presetNames,faceDials} from '../profile.js';
import {cursorZoom} from './cursor-zoom.js';
import {featurePanel} from './feature-panel.js';
import {thumbnails} from './thumbnails.js';
import {icons} from './wardrobe-icons.js';
import {portrait} from './model.js';
import {illustration} from './palette-light.js';
import {exportStudent} from './glb.js';
import {packWardrobe,unpackWardrobe} from '../wardrobe-link.js';

const $=id=>document.getElementById(id);
const clamp=T.MathUtils.clamp, pi=Math.PI;
const canvas=$('figure'),scene=new T.Scene();
const camera=new T.OrthographicCamera(-1,1,1,-1,.05,18);
let active=Number(location.hash.slice(1).split('/')[0]);
if(!presets[active]||active===0)active=4;
function fresh(i){
  const saved=customize(presets[i]);
  return {...saved,smile:(saved.grin||0)/100,blink:0,lookX:0,lookY:0,parted:0};
}
let initial=fresh(active);
const slot=i=>'gdfz.showroom.v1.'+i;
const restore=i=>{
  try{
    const p=unpackWardrobe(localStorage.getItem(slot(i))||'');
    if(p&&(p.preset??1)===i)return {...customize(p),smile:(p.grin||0)/100,blink:0,lookX:0,lookY:0,parted:0};
  }catch{}
  return null;
};
const profile=restore(active)??{...initial};
const outfitCode=()=>packWardrobe({...profile,grin:Math.round(profile.smile*100)});
const status=$('status'), ready=status.textContent;
let renderer;
try{
  renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
}catch(err){
  $('fallback').hidden=false;
  throw err;
}
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.autoClear=false;
renderer.outputColorSpace=T.SRGBColorSpace;
const key=new T.DirectionalLight(0xffede0,2.03);
key.position.set(-3,4.7,4);key.target.position.y=1;
key.castShadow=true;
key.shadow.mapSize.set(2048,2048);
Object.assign(key.shadow.camera,{left:-1.55,right:1.55,bottom:-1.55,top:1.55,near:1,far:11});
key.shadow.camera.updateProjectionMatrix();
key.shadow.normalBias=.0016;key.shadow.bias=-.00024;key.shadow.radius=3;
const rim=new T.DirectionalLight(0xd7eaff,2.24);
rim.position.set(2.7,3,-4);
const fill=new T.DirectionalLight(0xe6f3ff,.83);
fill.position.set(3.4,1,3);
scene.add(new T.HemisphereLight(0xfffeff,0xffe8e0,1.45),key,key.target,rim,fill);

const deck=new T.Group();scene.add(deck);
const base=new T.Mesh(new T.CylinderGeometry(.64,.635,.045,96),
  new T.MeshStandardMaterial({color:0xdde8f3,roughness:.85}));
base.position.y=-.023;base.receiveShadow=true;
deck.add(base);
const trim=new T.Mesh(new T.CylinderGeometry(.635,.634,.008,96),
  new T.MeshStandardMaterial({color:0x6791c1,roughness:.7}));
trim.position.y=-.047;
deck.add(trim);
const ring=new T.Mesh(new T.RingGeometry(.583,.588,96),new T.MeshBasicMaterial({color:0xb8cfe5}));
ring.rotation.x=-pi/2;ring.position.y=.0002;deck.add(ring);
const floor=new T.Mesh(new T.PlaneGeometry(2.06,2.06),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 point;void main(){point=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 point;void main(){gl_FragColor=vec4(.13,.25,.43,(1.-smoothstep(.17,.49,length(point)))*.23);}'
}));
floor.rotation.x=-pi/2;floor.position.y=-.053;floor.receiveShadow=true;deck.add(floor);

const viewAngles=[0,-pi/2,-pi],views=Array.from($('views').children);
const modes=Array.from($('actions').children);
let model,helper,mixer,clips,action,mode=0,t=0,playing=false,builtHeight=1;
const crop=cursorZoom(2.3);
let angle=0,pitch=.057,auto=false,close=false,skeleton=false,wire=false;
let split=location.hash.endsWith('/3');
let compare=false;
let beforeReset;
function resetLabel(){
  const button=$('reset');
  if(beforeReset&&Object.keys(initial).some(key=>initial[key]!==profile[key]))beforeReset=null;
  button.querySelector('span').textContent=beforeReset?'撤销恢复':'恢复默认';
  button.title=beforeReset?'撤销恢复':'恢复当前角色的默认建模';
  button.setAttribute('aria-label',beforeReset?'撤销恢复':'恢复默认建模');
}
const extras=['trim','shoe','frame','pack','look','face','eyes','brow','build'];
const signed=n=>n===0?'标准':n>0?'+'+n:String(n);
const finePanel=featurePanel((key,title)=>{
  const line=document.createElement('label');
  line.innerHTML=title+' <output id="'+key+'-label"></output><input type="range" min="-10" max="10" value="0" id="'+key+'">';
  $('sculpt').appendChild(line);
  $(key).oninput=e=>{
    profile[key]=Number(e.target.value);$(key+'-label').value=signed(profile[key]);
    cancelAnimationFrame(change);change=requestAnimationFrame(updateModel);
  };
  return line;
},keys=>{
  for(const key of keys)profile[key]=0;
  cancelAnimationFrame(change);updateModel();
});
$('sculpt').appendChild(finePanel);
const chooseTab=i=>{
  for(const [j,b] of Array.from($('tabs').children).entries()){
    pressed(b,i===j);
    document.querySelectorAll('.tab-panel')[j].hidden=i!==j;
  }
  document.querySelector('.choices').scrollTop=0;
};
Array.from($('tabs').children).forEach((b,i)=>b.onclick=()=>chooseTab(i));
for(const [key,id] of [['three','三视图'],['focus','切换近景'],['bones','骨骼'],['wire','线框'],['rotate','自动旋转']]){
  $(key).title=id;$(key).setAttribute('aria-label',id);
}
let last=performance.now(),dirty=true;
const pressed=(el,val)=>el.setAttribute('aria-pressed',String(val));
const redraw=()=>{dirty=true};
function syncButtons(){
  pressed($('three'),split);
  document.body.dataset.split=String(split);
  $('angle-labels').hidden=!split;
  for(const [id,on] of [['focus',close],['bones',skeleton],['wire',wire],['rotate',auto]])pressed($(id),on);
  $('focus').querySelector('span').textContent=close?'看全身':'看近景';
  $('try-specs').textContent=profile.specs?'摘下眼镜':'戴上眼镜';
  $('try-quarter').textContent=!split&&!auto&&Math.cos(angle+pi/5)>.9999?'回到正面':'转到 36°';
  pressed($('hold-original'),compare);
  views.forEach((b,i)=>pressed(b,!split&&!auto&&Math.cos(angle-viewAngles[i])>.99999));
  modes.forEach((b,i)=>pressed(b,mode===i));
  $('playhead').hidden=mode===0;
  $('pause').textContent=playing?'Ⅱ':'▶';
  $('pause').setAttribute('aria-label',playing?'暂停':'播放');
  redraw();
}
function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
  renderer.setSize(w,h,false);
  redraw();
}
function frameCamera(azimuth,width){
  const w=width,h=canvas.clientHeight,ratio=w/h;
  const small=w<465||h<480;
  const jump=mode===4,low=mode>4;
  const size=model.body.scale.y;
  const measured=(model.height-(low?model.crouchDrop:0))*size,extra=jump?.59:0;
  // Keep the pedestal and camera stable as the height slider moves. A
  // small amount of extra room protects the tallest head and high ponytail.
  const tall=Math.max(measured*.948,measured*initial.height/profile.height);
  const startPad=small?.33:.255;
  const fullHeight=(tall+extra)*(1+startPad)+(small?.16:.052);
  const headLength=Math.max(.31,(model.height-model.eyeY)*size+.155);
  const half=Math.max(close?headLength*(small?1.29:1.18):fullHeight/2,
    (close?.295:jump?.715:low?.54:.438)/ratio)/crop.value;
  const target=new T.Vector3(0,close?model.eyeY*size-.061:(tall+extra)*.488,0);
  if(close&&mode){
    const head=model.rig.joints.Head;
    head.getWorldPosition(target);target.y+=.014;
  }
  const r=5*Math.cos(pitch);
  camera.position.set(target.x+Math.sin(azimuth)*r,target.y+Math.sin(pitch)*5,target.z+Math.cos(azimuth)*r);
  camera.lookAt(target);
  crop.frame(camera,half,ratio);
  deck.visible=!close&&!split;
}
function updateHelpers(){
  helper.visible=skeleton;
  model.rig.root.traverse(ob=>{
    if(!ob.isMesh)return;
    if(ob.name==='Contour'){ob.visible=!wire;return}
    ob.material.wireframe=wire;
    ob.material.wireframeLinewidth=1;
    ob.castShadow=!wire&&!ob.material.transparent&&!['Frames','Features'].includes(ob.name);
  });
  syncButtons();
}
function setMotion(i,resetTime=true){
  mixer.stopAllAction();
  mode=i;
  if(resetTime){t=0;playing=mode>0}
  action=i?mixer.clipAction(clips[i-1]).reset().play():null;
  if(action)mixer.setTime(t);
  else model.rig.sample(0);
  syncButtons();
}
function heightLabel(){
  $('look-name').textContent=[options.hair[profile.hair],options.outfit[profile.outfit],profile.height+' cm'].join('  ·  ');
  $('height-label').value=profile.height+' cm';
}
function updateModel(){
  // Stride periods depend on stature. Preserve the normalized playhead when
  // changing height during a paused or moving step.
  const progress=mode&&clips?t/clips[mode-1].duration:0;
  $('who').textContent=presetNames[active];
  heightLabel();
  for(const [i,b] of Array.from($('cast').children).entries())pressed(b,i+1===active);
  for(const key of extras)$(key).value=String(profile[key]);
  for(const key of Object.keys(faceDials)){
    $(key).value=profile[key];$(key+'-label').value=signed(profile[key]);
  }
  $('height').value=profile.height;
  if(model){
    scene.remove(helper);helper.dispose();
    mixer.stopAllAction();mixer.uncacheRoot(model.rig.root);
    model.dispose();
  }
  // A held comparison swaps only the mesh. Keep the dial values and the
  // export/save payload unmodified even on pointer cancellation.
  const original=compare?{...profile}:null;
  if(compare){
    for(const k of ['face','eyes','brow','look',...Object.keys(faceDials)])original[k]=initial[k];
  }
  model=portrait(original||profile);
  $('gaze-pane').hidden=!model.canLook;
  syncGaze();
  builtHeight=profile.height;
  scene.add(model.body);
  model.body.rotation.y=pi;
  const {root}=model.rig;
  clips=model.rig.clips();
  if(mode)t=progress*clips[mode-1].duration;
  illustration(model);
  mixer=new T.AnimationMixer(root);
  helper=new T.SkeletonHelper(root);
  helper.material.depthTest=false;helper.material.depthWrite=false;
  helper.renderOrder=50;helper.material.transparent=true;
  const color=helper.geometry.attributes.color;
  for(let i=0;i<color.count;i++){
    const c=new T.Color(i%2?0xff7b30:0xca223a);
    color.setXYZ(i,c.r,c.g,c.b);
  }
  scene.add(helper);
  for(const key of ['outfit','hair','skin','color','bag']){
    Array.from($(key).children).forEach((b,i)=>{
      pressed(b,profile[key]===i);
    });
  }
  $('specs').setAttribute('aria-checked',String(!!profile.specs));
  for(const key of ['smile','blink'])$(key).value=String(Math.round(profile[key]*100));
  setMotion(mode,false);
  updateHelpers();
  status.textContent='含所选造型、'+model.rig.bones.length+' 根骨骼、表情与 '+clips.length+' 段动作';
  resetLabel();
}
for(const key of extras){
  const el=$(key);
  details[key].forEach((label,i)=>el.add(new Option(label,i)));
  el.onchange=()=>{
    profile[key]=Number(el.value);
    if(key==='frame')profile.specs=1;
    if(key==='pack'&&!profile.bag)profile.bag=1;
    updateModel();
  };
}
let change=0;
$('height').oninput=e=>{
  profile.height=Number(e.target.value);
  model.body.scale.setScalar(profile.height/builtHeight);
  heightLabel();
  redraw();
};
$('height').onchange=()=>{
  if(profile.height!==builtHeight)updateModel();
};
function select(i){
  beforeReset=null;
  active=i;initial=fresh(i);crop.reset();
  for(const k of Object.keys(profile))delete profile[k];
  Object.assign(profile,restore(i)??initial);
  updateModel();
}
for(let i=1;i<presets.length;i++){
  const b=document.createElement('button'),pic=document.createElement('img');
  pic.src=thumbnails[i];pic.alt='';b.append(pic,presetNames[i]);
  b.onclick=()=>select(i);b.setAttribute('aria-label',presetNames[i]);$('cast').append(b);
}
for(const key of ['outfit','hair','skin','color','bag']){
  options[key].forEach((title,i)=>{
    const b=document.createElement('button');
    const label=key==='hair'&&i===1?'露额短发':title;
    b.title=label;b.setAttribute('aria-label',label);
    if(key==='outfit'||key==='hair'){
      const icon=document.createElement('img');
      icon.src=icons[key][i];icon.alt='';b.append(icon,label);
    }else if(colors[key][i]){
      b.style.setProperty('--tone','#'+colors[key][i].toString(16).padStart(6,'0'));
    }else b.dataset.none='';
    $(key).append(b);
    b.onclick=()=>{
      profile[key]=i;
      if(key==='bag'||key==='outfit'){close=false;crop.reset()}
      if(key==='bag'&&i){angle=-pi+.32;auto=false}
      else if(key!=='color'&&key!=='skin'&&Math.cos(angle)<-.4)angle=.18;
      updateModel();
    };
  });
}
$('specs').onclick=()=>{profile.specs=1-profile.specs;updateModel()};
$('try-specs').onclick=()=>{
  if(!close||split){close=true;split=false;crop.reset(1.25);pitch=0}
  auto=false;
  if(Math.cos(angle)<.1)angle=0;
  $('specs').onclick();
};
$('try-quarter').onclick=()=>{
  const turned=!split&&!auto&&Math.cos(angle+pi/5)>.9999;
  if(!close||split)crop.reset(1.25);
  close=true;split=auto=false;angle=turned?0:-pi/5;pitch=0;syncButtons();
};
const hold=$('hold-original');
function comparison(on){
  if(compare===on)return;
  compare=on;updateModel();
}
hold.onpointerdown=e=>{
  if(e.button!==0)return;
  e.preventDefault();hold.setPointerCapture(e.pointerId);comparison(true);
};
hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=()=>comparison(false);
hold.onkeydown=e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();comparison(true)}
};
hold.onkeyup=e=>{if(e.key===' '||e.key==='Enter')comparison(false)};
hold.onblur=()=>comparison(false);
window.addEventListener('blur',()=>comparison(false));
$('mix').onclick=()=>{
  const pick=values=>values[Math.floor(Math.random()*values.length)];
  const feminine=profile.face>=3;
  profile.hair=pick(feminine?[2,3,4,7,8,9,10,11,12,13]:[0,1,5,6,14]);
  profile.outfit=pick(feminine?[0,1,2,4,5]:[0,1,2,3,5]);
  for(const k of ['color','bag','specs','pack','frame','trim','shoe'])
    profile[k]=Math.floor(Math.random()*(options[k]??details[k]).length);
  angle=.1;close=false;crop.reset();updateModel();
};
$('pin').onclick=()=>{
  try{
    localStorage.setItem(slot(active),outfitCode());
    beforeReset=null;resetLabel();
    status.textContent=presetNames[active]+'的造型已保存在本机，切回角色即可使用';
  }catch{status.textContent='当前浏览器未允许保存，仍可导出或带入校园'}
};
$('wear').onclick=()=>{
  location.assign(new URL('../GDFZ_walk.html'+outfitCode(),location.href));
};
const gazeFields=['lookX','lookY','parted'];
function syncGaze(){
  for(const k of gazeFields){
    const slider=$(k),value=Math.round(profile[k]*100);
    slider.value=String(value);
    const label=k==='parted'?value+'%':value===0?'居中':
      (k==='lookX'?(value>0?'右':'左'):(value>0?'上':'下'))+Math.abs(value);
    slider.nextElementSibling.value=label;
    slider.setAttribute('aria-valuetext',label);
  }
}
function changeGaze(){
  resetLabel();
  model.setGaze(profile.lookX,profile.lookY,profile.parted);
  syncGaze();redraw();
}
for(const k of gazeFields)$(k).oninput=e=>{
  profile[k]=Number(e.target.value)/100;
  changeGaze();
};
$('gaze-reset').onclick=()=>{
  profile.lookX=profile.lookY=profile.parted=0;
  changeGaze();
};
for(const key of ['smile','blink']){
  $(key).oninput=e=>{
    profile[key]=Number(e.target.value)/100;
    resetLabel();
    model.expression(profile.smile,profile.blink);
    status.textContent=ready;
    redraw();
  };
}
$('bones').onclick=()=>{skeleton=!skeleton;updateHelpers()};
$('wire').onclick=()=>{wire=!wire;updateHelpers()};
$('rotate').onclick=()=>{auto=!auto;split=false;syncButtons()};
$('three').onclick=()=>{auto=false;split=!split;angle=0;pitch=0;crop.reset();syncButtons()};
$('focus').onclick=()=>{close=!close;crop.reset();pitch=close?.012:.085;syncButtons()};
canvas.ondblclick=$('focus').onclick;
$('reset').onclick=()=>{
  const undo=beforeReset;
  beforeReset=!undo&&Object.keys(initial).some(k=>profile[k]!==initial[k])?{...profile}:null;
  Object.assign(profile,undo||initial);
  angle=0;pitch=.057;crop.reset();auto=close=skeleton=wire=playing=split=false;
  mode=t=0;updateModel();
  status.textContent=undo?'已撤销恢复，保留刚才的造型':'已恢复'+presetNames[active]+'的默认建模，点击保存后写入本机';
};
views.forEach((b,i)=>b.onclick=()=>{split=false;angle=viewAngles[i];pitch=0;auto=false;crop.reset();syncButtons()});
modes.forEach((b,i)=>b.onclick=()=>setMotion(i));
$('pause').onclick=()=>{playing=!playing;syncButtons()};
$('scrub').oninput=e=>{
  playing=false;t=Number(e.target.value)/1000*clips[mode-1].duration;
  mixer.setTime(t);syncButtons();
};
$('export').onclick=async()=>{
  const button=$('export');button.disabled=true;
  try{
    const selection={...profile};
    status.textContent='正在生成带骨骼的模型…';
    const data=await exportStudent(selection);
    const url=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));
    const link=document.createElement('a');
    link.href=url;link.download='GDFZ_'+presetNames[active]+'_'+options.outfit[selection.outfit]+'.glb';
    link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
    status.textContent='模型已生成，请查看浏览器下载列表';
  }catch(e){console.error(e);status.textContent='导出失败，请重新打开本地文件再试'}
  finally{button.disabled=false}
};
const drag=new Map();
function separation(){
  const [a,b]=drag.values();return Math.hypot(a.x-b.x,a.y-b.y)||1;
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag.set(e.pointerId,{x:e.clientX,y:e.clientY});auto=false;syncButtons();
};
canvas.onpointermove=e=>{
  const p=drag.get(e.pointerId);if(!p)return;
  const old=drag.size===2?separation():1;
  if(drag.size===1){
    if(split&&Math.abs(e.clientX-p.x)>1)split=false;
    angle-=(e.clientX-p.x)*.012;
    pitch=clamp(pitch+(e.clientY-p.y)*.008,-1.17,1.29);
  }
  p.x=e.clientX;p.y=e.clientY;
  if(drag.size===2)crop.scale(separation()/old);
  syncButtons();
};
canvas.onlostpointercapture=e=>drag.delete(e.pointerId);
canvas.addEventListener('wheel',e=>{
  crop.wheel(e,canvas,close&&!split,.001);redraw();
},{passive:false});
canvas.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();auto=false;split=false;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')angle+=e.key==='ArrowLeft'?.13:-.13;
  else pitch=clamp(pitch+(e.key==='ArrowUp'?.095:-.095),-1.17,1.29);
  syncButtons();
};
function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,count=split?3:1;
  renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);renderer.clear();
  const oldShadow=renderer.shadowMap.autoUpdate;
  for(let i=0;i<count;i++){
    if(i>0)renderer.shadowMap.autoUpdate=false;
    const left=Math.round(i*w/count),width=Math.round((i+1)*w/count)-left;
    frameCamera(split?viewAngles[i]:angle,width);
    renderer.setViewport(left,0,width,h);
    renderer.render(scene,camera);
  }
  renderer.shadowMap.autoUpdate=oldShadow;
  canvas.dataset.preset=String(active);
  canvas.dataset.action=String(mode);
  canvas.dataset.ready='true';
}
$('capture').onclick=()=>{
  const old=renderer.getPixelRatio();
  renderer.setPixelRatio(Math.min(4,3000/Math.max(canvas.clientWidth,canvas.clientHeight)));
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
  // An opaque Scene.background triggers an implicit clear for every viewport.
  // Instead clear once for the entire canvas and retain all three views.
  renderer.setClearColor(0xeaf1f6,1);draw();
  const a=document.createElement('a');
  a.download=presetNames[active]+'_'+(split?'三视图':'预览')+'.png';a.href=canvas.toDataURL();a.click();
  renderer.setClearColor(0x000000,0);
  renderer.setPixelRatio(old);resize();redraw();
};
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.min(.08,(now-last)/1000);last=now;
  if(auto){angle+=dt*.58;dirty=true}
  if(playing&&action){
    t=(t+dt)%clips[mode-1].duration;
    mixer.setTime(t);$('scrub').value=String(Math.round(t/clips[mode-1].duration*1000));dirty=true;
  }
  if(!dirty)return;
  draw();dirty=false;
}
new ResizeObserver(resize).observe(canvas);
if(location.hash.endsWith('/face')){
  chooseTab(1);close=true;pitch=0;crop.reset(1.28);finePanel.open=true;
}
resize();updateModel();requestAnimationFrame(loop);
