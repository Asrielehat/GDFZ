import {lifts} from './detail/plan.js';
import {ground} from './world.js';

const $=id=>document.getElementById(id);
export function settings(env,player,travel,reset,notify){
  const panel=$('visual'),toggle=$('visual-toggle'),film=$('restore-hud');
  const moods=$('moods'),modes=$('qualities'),prompt=$('lift-prompt'),floors=$('floors');
  const liftDialog=$('lift-dialog');
  function select(el,k){Array.from(el.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)))}
  function refresh(){
    select(moods,env.time);select(modes,env.quality);
    const names=['减少远处小构件，保留接触阴影','动态阴影及局部反射，适合日常漫游','远景细节、高分辨率阴影和环境光遮蔽'];
    $('pixel-hint').textContent=names[env.quality];
  }
  for(const [i,b] of Array.from(moods.children).entries())b.onclick=()=>{env.set(i);refresh()};
  for(const [i,b] of Array.from(modes.children).entries())b.onclick=()=>{env.set(env.time,i);refresh()};
  function open(on){
    panel.hidden=!on;toggle.setAttribute('aria-expanded',String(on));
    if(on)refresh();
  }
  toggle.onclick=()=>open(panel.hidden);
  $('visual-close').onclick=()=>open(false);
  document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target)&&!toggle.contains(e.target))open(false)});
  function cinema(){
    const enter=film.hidden;document.body.dataset.cinema=String(enter);film.hidden=!enter;open(false);
  }
  $('cinema').onclick=film.onclick=cinema;
  function closeLift(){if(liftDialog.open)liftDialog.close()}
  liftDialog.querySelector('.close').onclick=closeLift;
  let current=null,floor=-1;
  function choose(){
    if(!current||player.air||liftDialog.open)return;
    reset();
    const lift=current;
    $('lift-title').textContent=lift.name;
    $('lift-text').textContent='当前在 '+(floor+1)+' 层，请选择目的楼层。';
    floors.replaceChildren();
    for(const [i,z] of lift.levels.entries()){
      const b=document.createElement('button');
      b.textContent=(i+1)+'F';b.disabled=i===floor;b.type='button';
      b.onclick=()=>{
        if(ground(lift.x,lift.y,z)<0){notify('该楼层目前无法到达');closeLift();return}
        closeLift();
        travel([lift.name,lift.x,lift.y,lift.yaw+Math.PI,z,.025]);
        notify(lift.name+' · '+(i+1)+' 层');
      };
      floors.append(b);
    }
    liftDialog.showModal();
  }
  prompt.onclick=choose;
  function tick(){
    const lift=lifts.find(l=>Math.hypot(player.x-l.x,player.y-l.y)<2.28);
    const i=lift&&!player.air?lift.levels.findIndex(z=>Math.abs(player.z-z)<.35):-1;
    if(current===lift&&i===floor)return;
    current=lift;floor=i;prompt.hidden=i<0;
    if(i>=0)prompt.textContent='E　搭乘电梯　·　'+lift.name+' '+(i+1)+'F';
  }
  function key(e){
    if(liftDialog.open)return true;
    if(e.repeat)return false;
    if(e.code==='KeyT'){open(panel.hidden);return true}
    if(e.code==='KeyH'){cinema();return true}
    if(e.code==='KeyE'&&floor>=0){choose();return true}
    if(e.code==='Escape'){
      if(!panel.hidden){open(false);return true}
      if(!film.hidden){cinema();return true}
    }
    return false;
  }
  return {tick,key};
}
