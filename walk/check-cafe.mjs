import assert from 'node:assert/strict';import {stops,peakLayout,peakFrames} from './world-v34-peak.js';
import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking','--disable-crash-reporter']});
const page=await browser.newPage({viewport:process.argv.includes('--mobile')?{width:390,height:820}:{width:1024,height:620},hasTouch:true,offline:false});
const errors=[];
page.on('console',m=>{if(m.type()==='error'&&!/ERR_INTERNET_DISCONNECTED/.test(m.text()))errors.push(m.text().slice(0,480))});
page.on('pageerror',e=>{console.error(e.message.slice(0,180));errors.push(e.message)});
page.setDefaultTimeout(16000);

const here='http://127.0.0.1:8937/?debug';
async function enter(p,n){
 await p.goto(here);
 await p.fill('#nickname',n);await p.click('#save');await p.click('#notice-ok');
 await p.waitForSelector('#view[data-player-x]');
 await p.waitForFunction(()=>window.__gdfz);
}

import {writeFileSync} from 'node:fs';
import {ground,zone,move} from './world-v34-peak.js';
import layout from '../model_detail/v37_cafe/layout-cafe.json' with {type:'json'};
const seats=layout.seats;
for(const x of [-80.07,-71.51,-68.49,-64.21,-59.93,-60.75]){
 const p={x,y:32,z:.14,air:false,landing:0};move(p,0,-2.4,.4);assert.equal(p.y<30,x>-61.33,'front '+x);
 if(x>-61.33){move(p,0,2.4,.4);assert(p.y>31.7)}
}
for(const x of [-71.32,-73,-63]){
 const p={x,y:20.6,z:0,air:false,landing:0};move(p,0,2.5,.5);
 assert.equal(p.y>22.3,x===-71.32,'rear '+x);
 if(x===-71.32){move(p,0,-2.5,.5);assert(p.y<21)}
}
const places=seats.map(([x,y,a],i)=>{
 for(const r of [.69,.78,.85,.95,1.1,1.27]){
  for(let j=0;j<48;j++){
    const u=x+r*Math.cos(j*Math.PI/24),v=y+r*Math.sin(j*Math.PI/24);
    if(ground(u,v)<0||seats.some(([xx,yy],k)=>k!==i&&Math.hypot(xx-u,yy-v)<r+.01))continue;
    return [u,v]
  }
 }
 console.log('no access',i);return null
});
try{
 await enter(page,'小榕');
 async function shot(name,from,to){
 const url=await page.evaluate(([from,to])=>{
 const {scene,camera,renderer}=window.__gdfz;
 const cam=camera.clone();cam.position.set(from[0],from[2],-from[1]);cam.lookAt(to[0],to[2],-to[1]);
 renderer.render(scene,cam);return renderer.domElement.toDataURL()
 },[from,to]);
 writeFileSync('model_detail/v37_cafe/'+name+'.png',Buffer.from(url.split(',')[1],'base64'))
 }
 async function place([x,y]){
 await page.evaluate(([x,y])=>Object.assign(window.__gdfz.player,{x,y,z:.14,air:false,vy:0}),[x,y]);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 }
 await place([-71.5,28]);await shot('front',[-70,44,2.5],[-70,30,2.15]);
 await shot('rear',[-71,10,2.1],[-71,23,1.65]);
 async function leaf(name,open){
  await page.waitForFunction(([name,open])=>Math.abs(window.__gdfz.scene.getObjectByName(name).rotation.y)>(open?1.55:-1)&& (open||Math.abs(window.__gdfz.scene.getObjectByName(name).rotation.y)<.01),[name,open],{timeout:3500});
 }
 await place([-60.15,29.7]);await leaf('Front0',true);await leaf('Front1',true);
 await shot('entry',[-60.15,36,1.72],[-60.15,30,1.57]);
 await place([-71.32,22.56]);await leaf('Rear0',true);await leaf('Front1',false);await leaf('Front0',false);
 await place([-71.5,28]);await leaf('Rear0',false);console.log('glass, doors passed');
 await shot('room',[-77.6,26.35,1.93],[-63.5,26.35,1.2]);
 await shot('counter',[-66,25.6,1.85],[-59,26.35,1.67]);
 await shot('reading',[-72.85,26.06,1.98],[-79,26.35,1.45]);
 console.log('old meshes',await page.evaluate(()=>{let a=[];window.__gdfz.scene.traverse(o=>{if(/V20Interior|教室外墙与两扇门|标志/.test(o.name)&&o.position.x> -81.6&&o.position.x< -58.4&&o.position.y<3.6&&Math.abs(o.position.z+26.35)<5)a.push(o.name)});return a.slice(0,8)}));
 for(let i=0;i<places.length;i++){
   assert(places[i]);
   await place(places[i]);
   if(i===0)await page.tap('#cafe-seat');else await page.keyboard.press('e');
   const p=await page.evaluate(()=>window.__gdfz.player);
   assert(p.seated&&p.x===seats[i][0]&&p.y===seats[i][1]);
   if(i===0||i===9)await shot('seat'+i,[p.x+1.76,p.y+1.3,1.41],[p.x,p.y,.98]);
   if(p.seated){
     await page.keyboard.press('e');
     assert(!await page.evaluate(()=>window.__gdfz.player.seated))
   }
 }
 await place(places[0]);await page.keyboard.press('e');
 const peer=await browser.newPage({viewport:{width:800,height:500}});
 await enter(peer,'小叶');
 await peer.evaluate(([x,y])=>Object.assign(window.__gdfz.player,{x,y,z:.14,air:false,vy:0}),places[0]);
 await peer.waitForTimeout(850);
 assert(!await peer.isVisible('#cafe-seat'));
 await page.keyboard.down('w');await page.waitForFunction(()=>!window.__gdfz.player.seated);await page.keyboard.up('w');await peer.waitForSelector('#cafe-seat',{timeout:5000});
 await peer.keyboard.press('e');assert(await peer.evaluate(()=>window.__gdfz.player.seated));
 await peer.keyboard.press('Space');await peer.waitForFunction(()=>!window.__gdfz.player.seated);assert(!await peer.evaluate(()=>window.__gdfz.player.seated));
 console.log('peer seat availability passed');
 console.log('checked seats',places.filter(Boolean).length,errors.slice(0,2))
} finally{await browser.close()}