import * as T from 'three';
import {earn} from './badges-v36.js';
import {boxes} from './hide-floor.js';

import {spots} from './phone-spots.js';
const prefix='gdfz.phone.v1.';
function found(id){try{return localStorage.getItem(prefix+id)==='1'}catch{return false}}
function model(){
 const phone=new T.Group();
 function part(w,h,d,y,z,color,glow=false){
   const Material=glow?T.MeshBasicMaterial:T.MeshStandardMaterial;
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new Material({color}));
   mesh.position.set(0,y,z);phone.add(mesh);
 }
 part(.102,.016,.2,.008,0,0x778497);
 part(.096,.003,.194,.017,0,0x071424);
 part(.085,.001,.164,.019,0,0x143453);
 part(.036,.001,.004,.020,.074,0x97f5ec,true);
 part(.021,.001,.006,.020,-.078,0x080d16);
 return phone
}
export function createPhones(scene,player,dirty,allowed){
 const button=document.getElementById('confiscate'),note=document.getElementById('phoneNote');
 const base=model(),group=new T.Group();
 group.name='DormCollectibles';scene.add(group);
 const phones=spots.map(([id,x,y,z,yaw])=>{
   const mesh=base.clone();mesh.position.set(x,z,-y);mesh.rotation.y=yaw;
   mesh.visible=!found(id);group.add(mesh);
   const walls=boxes.filter(([a,b,c,d,lo,hi])=>lo<1.4&&hi>1.3&&a<x+2&&b>x-2&&c<y+2&&d>y-2&&!(x>=a&&x<=b&&y>=c&&y<=d));
   return {id,x,y,mesh,walls}
 });
 function reachable(p){
   const dx=p.x-player.x,dy=p.y-player.y;
   if(dx*dx+dy*dy>1.65**2)return false;
   for(const [a,b,c,d] of p.walls){
     const x1=(a-player.x)/(dx||1e-9),x2=(b-player.x)/(dx||1e-9);
     const y1=(c-player.y)/(dy||1e-9),y2=(d-player.y)/(dy||1e-9);
     if(Math.max(0,Math.min(x1,x2),Math.min(y1,y2))<Math.min(1,Math.max(x1,x2),Math.max(y1,y2)))return false
   }
   return true
 }
 function update(){
   group.visible=player.z<3&&Math.abs(player.x-157)<50&&Math.abs(player.y+25)<50;
   const next=group.visible&&player.z<1.5&&phones.find(p=>p.mesh.visible&&reachable(p));
   const active=next&&allowed()?next:null;
   if(button.hidden!==!active)button.hidden=!active;
   return active
 }
 let timer,stored=true;
 function collect(){
   const p=update();if(!p)return false;
   try{localStorage.setItem(prefix+p.id,'1')}catch{stored=false}
   p.mesh.visible=false;update();dirty();
   const total=phones.filter(p=>!p.mesh.visible).length;
   clearTimeout(timer);note.hidden=true;
   if(total===phones.length)earn('director');
   else{
     note.textContent='已没收 '+total+' 部手机'+(stored?'':' · 本次有效');
     note.hidden=false;timer=setTimeout(()=>note.hidden=true,1800)
   }
   return true
 }
 button.onclick=collect;
 if(phones.every(p=>!p.mesh.visible))earn('director',true);
 window.addEventListener('storage',e=>{
   if(!e.key?.startsWith(prefix))return;
   for(const p of phones)p.mesh.visible=!found(p.id);
   dirty();update()
 });
 return {update,collect}
}