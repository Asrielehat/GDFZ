import * as T from 'three';
import {student} from './avatar.js';
import {cleanName,nameLength,profileFrom,saveProfile,options,colors,initial} from './profile.js';
import {blocked} from './words.js';

const $=id=>document.getElementById(id);
const hex=n=>'#'+n.toString(16).padStart(6,'0');

// Hand-drawn wardrobe icons mirror the shapes and colours of the 3D outfits.
function swatch(key,i,p){
  if(key==='hair'){
    const cuts=[
      'M7 26 4 17 9 18 7 10 14 12 19 4 23 8 33 4 33 9 42 12 39 26 34 21 32 16 27 21 23 16 18 21 15 16 10 25Z',
      'M7 26Q0 7 19 5Q40 0 41 20L38 27 31 14Q26 20 13 19L10 27Z',
      'M4 39Q2 23 7 14Q10 4 24 4Q44 4 44 39L34 40 36 22H12L14 40Z',
      'M9 32Q2 15 11 10Q8 1 25 1Q38 1 36 10Q45 18 39 30L34 21 25 13Q15 21 12 20ZM36 12Q46 14 45 29L47 39Q36 37 38 27Z',
      'M9 28Q1 14 16 10Q12 0 24 0Q35 0 33 10Q45 17 39 28L35 22 24 14Q18 22 12 22Z'
    ];
    return '<circle cx="24" cy="25" r="16" fill="'+hex(colors.skin[p.skin])+'"/><path fill="'+hex(colors.color[p.color])+'" d="'+cuts[i]+'"/><path d="M18 27v2m12-2v2" stroke-width="2.5" stroke-linecap="round" stroke="#292433"/><path d="M21 34q3 3 6 0" stroke-width="1.6" fill="none" stroke="#b36149"/>';
  }
  const legs=i===4?'<path fill="#992243" d="M13 26H35L41 45H7Z"/><path stroke="#c65c7b" stroke-width="2" d="M20 29l-2 16m10-16 2 16"/>':
    '<path fill="'+(i===3?'#263249':'#1159c2')+'" d="M13 25H35V'+(i===1?'37H26L24 30 22 37H13':'46H26L24 31 22 46H13')+'Z"/>';
  const cut=i===2?'M17 4L7 9 2 28 9 30 13 17V29H35V17L39 30 46 28 41 9 31 4Z':'M17 4L6 8 1 18 9 22 13 16V29H35V16L39 22 47 18 42 8 31 4Z';
  const detail=[
    'M12 9 16 4 24 9 32 4 36 9 31 13 24 10 17 13Z',
    'M12 9 16 4 24 9 32 4 36 9 31 13 24 10 17 13Z',
    'M12 10 19 16 14 24ZM36 10 29 16 34 24Z',
    'M20 6H28L26 11 28 23 24 27 20 23 22 11Z',
    'M16 6 24 9 32 6V15L26 12 30 18 26 19 24 13 22 19 18 18 22 12 16 15Z'
  ];
  return legs+'<path d="'+cut+'" fill="'+(i===2?'#1762d1':'#fff')+'" stroke="#a7b8d1" stroke-width="1.2"/><path fill="'+(i<2?'#1762d1':'#ae2545')+'" d="'+detail[i]+'"/>'+(i===2?'<path d="M24 8V29M16 4L24 9 32 4" stroke="#c7e0ff" stroke-width="1.5" fill="none"/>':'');
}

export function createStudio(profile,apply){
  const dialog=$('studio'),canvas=$('doll'),input=$('nickname'),note=$('local-note');
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.01,18);
  const light=new T.DirectionalLight(0xfff4dc,1.96);
  light.position.set(-4,6,6);
  const rim=new T.DirectionalLight(0xaccfee,1.45);
  rim.position.set(3,2,-4);
  scene.add(new T.HemisphereLight(0xf8fbff,0xfff0e8,1.92),light,rim);
  camera.position.set(0,.94,5);
  let draft,renderer,model,angle,drag;
  function draw(){
    if(!dialog.open||!model)return;
    model.body.rotation.y=angle;
    renderer.render(scene,camera);
  }
  function resize(){
    if(!dialog.open||!renderer)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const half=Math.max(h<340?1.2:1.38,.66*h/w);
    camera.left=-half*w/h;camera.right=-camera.left;
    camera.top=half;camera.bottom=-half;
    camera.position.y=half*(h<340?.70:.622);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
    renderer.setSize(w,h,false);
    draw();
  }
  function update(){
    for(const key of Object.keys(options)){
      if(key==='specs')continue;
      Array.from($(key).children).forEach((button,i)=>{
        button.setAttribute('aria-pressed',String(draft[key]===i));
        if(key==='hair'||key==='outfit'){
          button.querySelector('svg').innerHTML=swatch(key,i,draft);
        }
      });
    }
    $('specs').checked=Boolean(draft.specs);
    model?.dispose();
    model=student(draft);
    scene.add(model.body);
    draw();
  }
  for(const [key,items] of Object.entries(options)){
    if(key==='specs')continue;
    items.forEach((label,i)=>{
      const b=document.createElement('button');
      b.type='button';b.title=label;b.setAttribute('aria-label',label);
      if(key==='outfit'||key==='hair'){
        b.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"></svg>'+label;
      }else if(colors[key][i]){
        b.style.setProperty('--chip',hex(colors[key][i]));
      }else b.dataset.empty='';
      b.onclick=()=>{
        draft[key]=i;
        if(key==='bag'&&i)angle=-.45;
        else if(['outfit','hair','skin','bag'].includes(key))angle=Math.PI-.19;
        update();
      };
      $(key).append(b);
    });
  }
  $('specs').onchange=e=>{draft.specs=Number(e.target.checked);angle=Math.PI-.1;update()};
  $('shuffle').onclick=()=>{
    for(const [key,v] of Object.entries(options))draft[key]=Math.floor(Math.random()*v.length);
    angle=Math.PI-.19;
    update();
  };
  canvas.onpointerdown=e=>{
    drag={x:e.clientX,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    angle+=(e.clientX-drag.x)*.015;drag.x=e.clientX;draw();
  };
  canvas.onlostpointercapture=()=>drag=null;
  const spin=direction=>{angle+=direction*Math.PI/2;draw()};
  canvas.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();spin(e.key==='ArrowRight'?1:-1);
    }
  };
  $('rotation').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>spin(2*i-1));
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
  dialog.onclose=()=>{model?.dispose();model=null;drag=null};
  $('schoolmark').append(document.querySelector('header .mark').cloneNode(true));
  new ResizeObserver(resize).observe($('portrait'));
  return function open(){
    if(dialog.open)return;
    draft={...(profile||initial)};
    input.value=draft.name;
    $('studio-title').textContent=profile?'编辑角色':'创建角色';
    $('save').textContent=profile?'保存修改':'保存并进入校园';
    $('dismiss').hidden=!profile;
    angle=Math.PI-.19;
    renderer??=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
    dialog.showModal();
    dialog.querySelector('.fields').scrollTop=0;
    checkName();resize();update();
  };
}
