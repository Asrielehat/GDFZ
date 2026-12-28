import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import model from '../model_detail/v37_cafe/cafe.glb';
import layout from '../model_detail/v37_cafe/layout-cafe.json' with {type:'json'};

export async function openCafe(campus,scene){
 const remove=[];
 campus.traverse(o=>{
   const {x,y,z}=o.position;
   if(x< -81.6||x> -58.4||y<0||y>3.6||z< -31.1||z> -21.7)return;
   if(/^(V20Interior|教室外墙与两扇门|标志)/.test(o.name))remove.push(o)
 });
 for(const o of remove)o.removeFromParent();
 const cafe=(await new GLTFLoader().loadAsync(model)).scene;
 cafe.name='FuTime';
 cafe.traverse(o=>{
   if(!o.isMesh)return;
   const hex=o.material.name.slice(5,11);
   const color=new T.Color('#'+hex);
   if(hex==='b4dbe2'){
     o.material=new T.MeshBasicMaterial({color:0xb5dfe8,transparent:true,opacity:.145,depthWrite:false});
     return
   }
   o.material=new T.MeshLambertMaterial({color,emissive:color.clone().multiplyScalar(o.material.name.endsWith('ffebb3')?1.6:.12)});
   o.receiveShadow=true
 });
 function sign(w,h,x,y,z,a,paint){
   const cv=document.createElement('canvas');cv.width=1536;cv.height=Math.round(1536*h/w);
   const ctx=cv.getContext('2d');ctx.fillStyle='#1b3831';ctx.fillRect(0,0,cv.width,cv.height);
   function line(t,x,y,size,col='#fff4d4'){
     ctx.textAlign='center';ctx.fillStyle=col;ctx.font='bold '+size+'px KaiTi, STKaiti, "Microsoft YaHei", serif';ctx.fillText(t,x,y)
   }
   paint(ctx,line);
   const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
   mesh.position.set(x,z,-y);mesh.rotation.y=a;cafe.add(mesh)
 }
 sign(5.36,.77,-64.21,31.326,3.157,Math.PI,(ctx,line)=>{
   line('附 · 时 光',768,151,121);line('FU TIME',206,127,47,'#eac585');line('咖啡 / 阅读',1325,127,43,'#eac585')
 });
 sign(5.29,1.76,-58.79,26.35,2.44,-Math.PI/2,(ctx,line)=>{
   ctx.strokeStyle='#d4b67b';ctx.lineWidth=4;ctx.strokeRect(16,16,1504,479);
   line('附 · 时 光    /    今 日 特 调',768,109,68,'#ffd99b');
   for(const [i,[head,...rows]] of [['咖 啡','美式咖啡','燕麦拿铁','焦糖玛奇朵'],['茶 饮','茉莉柠檬茶','桂花乌龙','蜜桃冷泡茶'],['风 味 加 料','榛果糖浆','海盐奶盖','肉桂粉']].entries()){
    const x=289+i*479;line(head,x,221,47,'#a0debe');rows.forEach((r,j)=>line(r,x,301+68*j,44))
   }
 });
 scene.add(cafe);
 const lights=[];
 for(const x of [-78,-72,-65,-61]){
   const l=new T.PointLight(0xffcd8c,3.4,4.3,1.65);
   l.position.set(x,2.72,-26.35);lights.push(l)
 }
 const groups=[
   {x:-60.15,y:30.9,reach:1.72,leaves:[['Front0',1],['Front1',-1]]},
   {x:-71.32,y:21.81,reach:1.08,leaves:[['Rear0',-1]]}
 ].map(g=>({...g,amount:0,leaves:g.leaves.map(([n,s])=>[cafe.getObjectByName(n),s])}));
 function swing(dt,player,peers){
   let changed=false;
   for(const g of groups){
     const close=p=>p.z<2.4&&Math.abs(p.x-g.x)<g.reach&&Math.abs(p.y-g.y)<2.45;
     const want=close(player)||peers.some(close)?1:0;
     if(g.amount===want)continue;
     g.amount=want?Math.min(1,g.amount+dt*5.5):Math.max(0,g.amount-dt*2.7);
     for(const [leaf,sign] of g.leaves)leaf.rotation.y=sign*g.amount*Math.PI*.5;
     changed=true
   }
   return changed
 }
 return {lights,swing}
}
export function seating(player,busy,turn,occupied){
 const btn=document.createElement('button');
 btn.id='cafe-seat';btn.hidden=true;btn.type='button';
 btn.style.cssText='position:fixed;bottom:23%;left:50%;transform:translateX(-50%);z-index:10;color:#fff4db;background:#19483ff2;border:1px solid #eac585;padding:12px 24px;border-radius:26px;font-weight:700;box-shadow:0 4px 14px #34231640';
 document.body.append(btn);
 let origin=null;
 function nearest(){
   if(busy()||player.air||player.z>.42||Math.abs(player.x+70)>11.47||Math.abs(player.y-26.35)>4.4)return;
   let best,dist=1.32;
   for(const [x,y,a] of layout.seats){
     const d=Math.hypot(x-player.x,y-player.y);
     if(d>=dist||occupied(x,y))continue;
     if(layout.solids.some(([,,p])=>{
       const [l,b]=p[0],[r,t]=p[2];
       if(x>=l&&x<=r&&y>=b&&y<=t)return false;
       const dx=(player.x-x)||1e-8,dy=(player.y-y)||1e-8;
       return Math.max(0,Math.min((l-x)/dx,(r-x)/dx),Math.min((b-y)/dy,(t-y)/dy))<Math.min(1,Math.max((l-x)/dx,(r-x)/dx),Math.max((b-y)/dy,(t-y)/dy))
     }))continue;
     best={x,y,a};dist=d
   }
   return best
 }
 function update(){
   const show=origin||nearest();
   if(!show){if(!btn.hidden)btn.hidden=true;return}
   const text=(origin?'起身':'坐下')+(matchMedia('(pointer:coarse)').matches?'':'  ·  E');
   if(btn.textContent!==text)btn.textContent=text;
   if(btn.hidden)btn.hidden=false
 }
 function stand(){
   if(!origin)return false;
   Object.assign(player,origin,{seated:false});origin=null;btn.hidden=true;return true
 }
 function use(){
   if(stand())return true;
   const p=nearest();if(!p)return false;
   origin={x:player.x,y:player.y,z:player.z};
   Object.assign(player,{x:p.x,y:p.y,z:.14,air:false,vy:0,landing:0,seated:true});
   turn(p.a);update();return true
 }
 btn.onclick=use;
 return {update,use,stand}
}