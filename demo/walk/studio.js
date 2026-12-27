import * as T from 'three';
import {student} from './avatar.js';
import {
  cleanName,nameLength,profileFrom,saveProfile,options,colors,portraitDefaults,
  presets,presetNames,presetNotes,details,customize,classicLengths,faceDials
} from './profile.js';
import {blocked} from './words.js';
import {cursorZoom} from './portrait/cursor-zoom.js';
import {featurePanel} from './portrait/feature-panel.js';
import {thumbnails} from './portrait/thumbnails.js';
import {icons} from './portrait/wardrobe-icons.js';
import {crouchPace} from './portrait/stride.js';

const $=id=>document.getElementById(id);
const hex=n=>'#'+n.toString(16).padStart(6,'0');
const portraitId=draft=>draft.portrait===1?draft.preset:0;
const select=(box,index)=>Array.from(box.children).forEach((item,i)=>{
  item.setAttribute('aria-pressed',String(i===index));
});
const actions=['待机','走路','跑步','跳跃','蹲下','蹲走'];
const fields={...options,...details};
const named=(label,callback)=>{
  const button=document.createElement('button');
  button.type='button';
  button.title=label;
  button.setAttribute('aria-label',label);
  button.onclick=callback;
  return button;
};
function art(button,url,label){
  const img=document.createElement('img');
  img.src=url;img.draggable=false;img.alt='';
  const span=document.createElement('span');
  span.textContent=label;
  button.append(img,span);
}
// For pages that still import the old wardrobe helper. Thumbnails are
// snapshots of the generated 3D meshes, never used on the characters.
export function swatch(key,index){
  const url=icons[key]?.[index];
  return url?'<image href="'+url+'" width="48" height="48"/>':'';
}

export function createStudio(profile,apply){
  const dialog=$('studio'),canvas=$('doll'),input=$('nickname'),note=$('local-note');
  const scroll=dialog.querySelector('.fields'),focus=$('focus-face');
  const contact=dialog.querySelector('.contact'),links=$('studio-links');
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,18);
  const key=new T.DirectionalLight(0xffefe6,1.96),rim=new T.DirectionalLight(0xdceeff,2.26);
  const fill=new T.DirectionalLight(0xe0ebff,.78);
  key.position.set(-2.7,4.8,4);rim.position.set(2.75,3,-4);fill.position.set(3.4,1,3);
  scene.add(new T.HemisphereLight(0xfffeff,0xffebdf,1.30),key,rim,fill);
  let draft,renderer,model,angle,frame=0,last=0,closeUp=false,pitch=0;
  const crop=cursorZoom(2.35);
  let looks=[],motion=0,elapsed=0,rebuild=false,low=0,builtHeight=1;
  const restore=$('restore-persona');
  const previousLooks=new Map();
  // v1 omits the default preset number and can also omit the style ID.
  // Retain the old style until the user explicitly asks for the new preset.
  function paintRestore(){
    const id=portraitId(draft),base=customize(presets[id]);
    const changed=Object.keys(base).some(k=>k!=='name'&&base[k]!==draft[k]);
    if(changed)previousLooks.delete(id);
    const undo=previousLooks.has(id);
    restore.disabled=!changed&&!undo;
    restore.querySelector('span').textContent=undo?'撤销恢复':'恢复默认建模';
    restore.title=undo?'恢复刚才的自定义造型':changed?
      '恢复'+presetNames[id]+'的默认外貌、身形和穿着，保留昵称':'当前已经是'+presetNames[id]+'的默认建模';
    $('persona-state').textContent=changed?'已自定义':undo?'已恢复默认':'';
  }
  restore.onclick=()=>{
    const id=portraitId(draft),undo=previousLooks.get(id);
    if(undo)previousLooks.delete(id);
    else previousLooks.set(id,{...draft});
    draft=customize({...(undo||presets[id]),name:input.value});
    refresh();
  };
  const pointers=new Map();
  function move(dt){
    elapsed+=dt;
    const go=[0,3.9,8,0,0,crouchPace][motion];
    low=motion>=4?1:0;
    const t=motion===3?elapsed%1.62:0;
    const flying=t>.168&&t<.768,u=T.MathUtils.clamp((t-.168)/.6,0,1);
    const impact=motion===3?t<=.168?t/1.2:t>=.768&&t<.936?(t-.768)/1.2:0:0;
    model.pose(go,dt,flying,5.45*(1-2*u),impact,low);
    model.body.position.y=flying?.58*4*u*(1-u):0;
    model.body.rotation.y=angle;
    contact.style.opacity=String(.82-model.body.position.y*.82);
  }
  function compose(){
    const w=canvas.clientWidth||1,h=canvas.clientHeight||1;
    const size=model.body.scale.y;
    const drop=(model.crouchDrop??0)*size*low;
    const ceiling=Math.max(1.77,model.height*.95*size)-drop+(motion===3?.56:0);
    const center=(model.focusY||model.eyeY)*size-drop;
    const compact=w<355||h<430;
    const small=h<=344;
    const margin=small?.69:.73;
    const zoom=crop.value;
    const half=closeUp?
      Math.max(.362*model.headSize,.311*model.headSize*h/w)*size/zoom:
      Math.max(ceiling/(2*margin),.48*h/w)/zoom;
    const base=closeUp?center-.043+model.body.position.y:
      ceiling*.5-half*(small?.076:.067);
    const tilt=pitch*.004;
    camera.position.set(0,base+Math.sin(tilt)*4,Math.cos(tilt)*4);
    camera.lookAt(0,base,0);
    crop.frame(camera,half,w/h);
    contact.style.top=(50+50*base*Math.cos(tilt)/half)+'%';
    contact.style.width=Math.min(65,33.5*h/(w*half))+'%';
    $('portrait').dataset.zoom=String(closeUp||zoom>1.25);
    focus.setAttribute('aria-pressed',String(closeUp));
    focus.textContent=closeUp?'看全身':'看近景';
    $('portrait').classList.toggle('compact',compact);
  }
  function draw(dt=0){
    if(!dialog.open||!model)return;
    move(dt);
    compose();
    renderer.render(scene,camera);
  }
  function resize(){
    if(!dialog.open||!renderer)return;
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
    renderer.setSize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight),false);
    draw();
  }
  function animate(time){
    if(!dialog.open)return;
    frame=requestAnimationFrame(animate);
    if(document.hidden)return;
    if(rebuild){refresh();return}
    if(time-last<(motion===0?32:16))return;
    const dt=last?Math.min(.1,(time-last)/1000):0;
    last=time;
    draw(dt);
  }
  function updateDial(id){
    const elem=$(id);
    elem.value=draft[id];
    elem.parentElement.querySelector('output').textContent=Object.hasOwn(faceDials,id)
      ?(draft[id]===0?'标准':draft[id]>0?'+'+draft[id]:String(draft[id]))
      :draft[id]+(id==='height'?' cm':'%');
    elem.style.setProperty('--progress',((draft[id]-Number(elem.min))/(Number(elem.max)-Number(elem.min))*100)+'%');
  }
  function paintSelection(){
    const modern=Boolean(draft.portrait);
    dialog.dataset.modern=String(modern);
    select($('personas'),portraitId(draft));
    paintRestore();
    for(const key of Object.keys(fields)){
      if(key==='specs')continue;
      const box=$(key);
      if(!box)continue;
      const count=modern?fields[key].length:classicLengths[key]??fields[key].length;
      for(const [i,b] of Array.from(box.children).entries())b.hidden=i>=count;
      select(box,draft[key]);
    }
    $('specs').checked=Boolean(draft.specs);
    const cut=$('hair').children[1],label=modern?options.hair[1]:'侧分';
    cut.title=label;cut.setAttribute('aria-label',label);
    cut.lastChild.textContent=label;
    if(modern){
      updateDial('grin');updateDial('height');
      for(const id of Object.keys(faceDials))updateDial(id);
      $('frame').classList.toggle('dormant',!draft.specs);
      $('pack').classList.toggle('dormant',!draft.bag);
    }
  }
  function refresh(){
    rebuild=false;
    paintSelection();
    const next=student(draft,false,true);
    builtHeight=draft.height||1;
    if(next.rig&&model?.rig)Object.assign(next.rig.timing,model.rig.timing);
    model?.dispose();model=next;
    scene.add(model.body);
    draw();
  }
  function resetView(){
    closeUp=false;angle=Math.PI-.12;pitch=0;crop.reset();
  }
  function setMotion(index){
    motion=index;elapsed=0;
    select($('studio-motion'),motion);
    if(motion!==0&&closeUp)resetView();
    draw();
  }
  actions.forEach((label,i)=>{
    const b=named(label,()=>setMotion(i));
    b.textContent=label;
    $('studio-motion').append(b);
  });
  presets.forEach((p,i)=>{
    const b=named(presetNames[i],()=>{
      const current=portraitId(draft);
      if(current===i)return;
      looks[current]={...draft};
      draft=customize({...(looks[i]||p),name:input.value});
      resetView();
      refresh();
    });
    art(b,thumbnails[i],presetNames[i]);
    b.title=presetNames[i]+' · '+presetNotes[i];
    $('personas').append(b);
  });
  function change(key,i){
    draft[key]=i;
    if(key==='frame')draft.specs=1;
    if(key==='pack'&&!draft.bag)draft.bag=1;
    if(key==='bag'||key==='pack'){
      resetView();if(draft.bag)angle=-.52;
    }else if(['outfit','shoe','trim','build'].includes(key)){
      resetView();
      if(key==='shoe')angle=Math.PI-.51;
      if(key==='trim'&&[2,3,4,6].includes(i))closeUp=true;
    }else if(['face','eyes','brow','frame','look'].includes(key)){
      resetView();angle=Math.PI;closeUp=true;
    }else angle=Math.PI-.17;
    refresh();
  }
  for(const [key,items] of Object.entries(fields)){
    if(key==='specs'||!$(key))continue;
    items.forEach((label,i)=>{
      const b=named(label,()=>change(key,i));
      if(icons[key])art(b,icons[key][i],label);
      else if(colors[key]){
        if(colors[key][i])b.style.setProperty('--chip',hex(colors[key][i]));
        else b.dataset.empty='';
      }else b.textContent=label;
      $(key).append(b);
    });
  }
  $('specs').onchange=e=>{draft.specs=Number(e.target.checked);angle=Math.PI;refresh()};
  const finePanel=featurePanel((key,title)=>{
    const label=document.createElement('label');label.className='dial';
    label.setAttribute('data-modern','');
    label.innerHTML='<span>'+title+' <output for="'+key+'"></output></span><input id="'+key+'" type="range" min="-10" max="10" value="0">';
    $('grin').parentElement.before(label);
    return label;
  },keys=>{
    for(const key of keys)draft[key]=0;
    refresh();
  });
  $('grin').parentElement.before(finePanel);
  for(const id of ['height','grin',...Object.keys(faceDials)]){
    $(id).oninput=e=>{
      draft[id]=Number(e.target.value);
      updateDial(id);paintRestore();
      // The height map scales geometry, bind positions and pose targets
      // uniformly. Drag the existing rig and only rebuild it on release.
      if(id==='height')model.body.scale.setScalar(draft.height/builtHeight);
      else if(id==='grin')model.setSmile?.(draft.grin/100);
      else rebuild=true;
    };
    $(id).onchange=()=>{
      if(rebuild||id==='height'&&builtHeight!==draft.height)refresh();
    };
  }
  $('shuffle').onclick=()=>{
    const random=n=>Math.floor(Math.random()*n);
    for(const [key,values] of Object.entries(fields)){
      if(!draft.portrait&&details[key])continue;
      draft[key]=random(draft.portrait?values.length:classicLengths[key]??values.length);
    }
    if(draft.portrait){
      draft.height=156+random(29);
      draft.grin=random(75);
      if(draft.face>=3){
        draft.eyes=3+random(3);draft.brow=3+random(3);
      }
    }
    resetView();refresh();
  };
  function scaleView(factor){
    crop.scale(factor);
    draw();
  }
  focus.onclick=()=>{
    closeUp=!closeUp;crop.reset();pitch=0;
    draw();
  };
  $('doll-larger').onclick=()=>scaleView(1.14);
  $('doll-smaller').onclick=()=>scaleView(1/1.14);
  canvas.addEventListener('wheel',e=>{
    crop.wheel(e,canvas,closeUp,.00088);
    draw();
  },{passive:false});
  const distance=()=>{
    const [p,q]=Array.from(pointers.values());
    return p&&q?Math.max(1,Math.hypot(p.x-q.x,p.y-q.y)):0;
  };
  canvas.onpointerdown=e=>{
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    const p=pointers.get(e.pointerId);
    if(!p)return;
    const d=distance(),dx=e.clientX-p.x,dy=e.clientY-p.y;
    p.x=e.clientX;p.y=e.clientY;
    if(d){scaleView(distance()/d);return}
    angle+=dx*.013;
    pitch=T.MathUtils.clamp(pitch+dy,-53,68);
    draw();
  };
  canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
  const spin=sign=>{angle+=sign*Math.PI/2;draw()};
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','0'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='0'){resetView();draw()}
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')spin(e.key==='ArrowRight'?1:-1);
    else scaleView(e.key==='ArrowUp'||e.key==='+'?1.14:1/1.14);
  };
  $('rotation').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>spin(2*i-1));
  const visibleLinks=()=>Array.from(links.children).filter(b=>$(b.dataset.group).offsetHeight);
  function updateLinks(){
    const list=visibleLinks();
    const top=scroll.getBoundingClientRect().top;
    const active=scroll.scrollTop>=scroll.scrollHeight-scroll.clientHeight-2?
      list.at(-1):list.findLast(b=>$(b.dataset.group).getBoundingClientRect().top<=top+23);
    for(const b of links.children)b.setAttribute('aria-pressed',String(b===(active||list[0])));
  }
  for(const b of links.children){
    b.onclick=()=>{
      const group=$(b.dataset.group);
      scroll.scrollTop+=group.getBoundingClientRect().top-scroll.getBoundingClientRect().top-3;
      updateLinks();
    };
  }
  scroll.addEventListener('scroll',updateLinks,{passive:true});
  function checkName(){
    const name=cleanName(input.value),n=nameLength(name);
    $('name-count').textContent=n+' / 10';
    const msg=n===0?'先给角色取个昵称吧':n>10?'昵称最多 10 个字符':blocked(name)?'这个昵称不能使用':'';
    input.setAttribute('aria-invalid',String(Boolean(msg)));
    note.classList.toggle('invalid',Boolean(msg));
    note.textContent=msg||'角色保存在当前浏览器';
    return !msg;
  }
  input.oninput=checkName;
  $('editing').onsubmit=e=>{
    e.preventDefault();
    if(!checkName()){input.focus();return}
    profile=profileFrom({...draft,name:input.value});
    const saved=saveProfile(profile);
    dialog.close();
    apply(profile,saved);
  };
  $('dismiss').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    cancelAnimationFrame(frame);frame=0;
    model?.dispose();model=null;
    pointers.clear();rebuild=false;
  };
  $('schoolmark').append(document.querySelector('header .mark').cloneNode(true));
  new ResizeObserver(()=>{resize();if(dialog.open)updateLinks()}).observe($('portrait'));
  return function open(fitting=null){
    if(dialog.open)return;
    draft=customize(fitting||profile||portraitDefaults);
    looks=[];previousLooks.clear();motion=0;elapsed=0;last=0;
    input.value=draft.name;
    $('studio-title').textContent=fitting?'试穿展台造型':profile?'编辑角色':'创建角色';
    $('save').textContent=profile?'保存修改':'保存并进入校园';
    $('dismiss').hidden=!profile;
    resetView();
    renderer??=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
    dialog.showModal();
    scroll.scrollTop=0;
    checkName();resize();refresh();updateLinks();
    select($('studio-motion'),motion);
    frame=requestAnimationFrame(animate);
  };
}
