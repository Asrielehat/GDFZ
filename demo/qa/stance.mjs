// Local-only locomotion integration test. No deployment or remote endpoints.
import assert from 'node:assert/strict';
import {join,resolve} from 'node:path';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {mkdirSync,writeFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {launch,ready,nextFrame} from './browser.mjs';
import {poseFrom,joinFrom} from '../walk/protocol.js';
import {presets} from '../walk/profile.js';
import {move,placePlayer,stops,stance} from '../walk/world.js';

const out=resolve('.work/stance');
mkdirSync(out,{recursive:true});
const blank={x:0,y:0,z:0,r:0,m:0,a:0,v:0,l:0};
assert.deepEqual(poseFrom(blank),blank);
for(const weight of [0,.3,1,1.7,NaN,-2,'hi',true]){
  const pose=poseFrom({...blank,c:weight});
  assert.equal(pose.c??0,Number.isFinite(weight)?Math.max(0,Math.min(1,weight)):0);
}
assert(!poseFrom({...blank,c:1,a:1}).c);
for(const profile of presets)assert(joinFrom({profile,pose:blank}));
const actor={};
placePlayer(actor,stops[0]);
for(let i=0;i<30;i++)stance(actor,true,1/60);
assert.equal(actor.crouch,1);assert.equal(actor.air,false);
move(actor,0,0,.02,true);
assert.equal(actor.air,true);assert.equal(actor.crouch,0);
for(let i=0;i<60;i++)move(actor,0,0,1/60);
assert.equal(actor.air,false);
const host='127.0.0.1',port=await new Promise((resolve,reject)=>{
  const probe=createServer();probe.once('error',reject);
  probe.listen(0,host,()=>{const v=probe.address().port;probe.close(()=>resolve(v))});
});
const url='http://'+host+':'+port;
const server=spawn(process.execPath,['server/campus.mjs'],{windowsHide:true,env:{
  ...process.env,HOST:host,PORT:String(port),DATA_DIR:join(out,'local-only'),ADMIN_KEY:randomBytes(18).toString('hex')
},stdio:['ignore','pipe','inherit']});
let browser;
const log=[],errors=[],requests=new Set();
async function client(preset,mobile=false){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1024,height:640},
    hasTouch:mobile,isMobile:mobile});
  page.setDefaultTimeout(40000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,210))});
  page.on('websocket',ws=>{
    requests.add(ws.url());assert.equal(ws.url(),url.replace('http:', 'ws:')+'/ws');
  });
  await page.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.protocol==='data:'||u.protocol==='blob:')return r.continue();
    requests.add(u.origin);
    if(u.origin!==url){errors.push('unexpected request '+u.origin);return r.abort()}
    return r.continue();
  });
  await page.addInitScript(p=>{
    localStorage.setItem('gdfz.student.v1',JSON.stringify(p));
    localStorage.setItem('gdfz.view.v2',JSON.stringify({hour:0,quality:0}));
    localStorage.setItem('gdfz.notice.v1','2026-12-22-noticebox');
  },{...presets[preset],name:mobile?'小满':'校友'});
  await page.goto(url+'/#measure');
  await ready(page);await nextFrame(page,6);
  return page;
}
const dataset=page=>page.locator('#view').evaluate(c=>({...c.dataset}));
const state=async(page,field,value)=>page.waitForFunction(({field,value})=>{
  const actual=document.querySelector('#view').dataset[field];
  return actual!=null&&actual===value;
},{field,value},{timeout:7200});
const press=(page,key)=>page.keyboard.press(key);
const shot=async(p,file)=>{await nextFrame(p,4);await p.screenshot({path:join(out,file+'.png')})};
try{
  await new Promise((resolve,reject)=>{
    server.once('exit',code=>reject(Error('Server quit with '+code)));
    server.stdout.on('data',b=>{if(String(b).includes(url))resolve()});
  });
  browser=await launch();
  const a=await client(1);
  await press(a,'c');await state(a,'camera','eye');
  const standing=await dataset(a);
  await press(a,'x');await state(a,'crouch','1.000');
  const low=await dataset(a);
  assert(+standing.lens- +low.lens>.27,'insufficient eye movement');
  assert.equal(standing.elevation,low.elevation);
  await press(a,'c');await state(a,'camera','follow');await shot(a,'low');
  const y=+low.pose.split(',')[1];
  await a.keyboard.down('Shift');await a.keyboard.down('w');await a.waitForTimeout(800);
  await a.keyboard.up('w');await a.keyboard.up('Shift');
  const crouchStep=await dataset(a),delta=+crouchStep.pose.split(',')[1]-y;
  assert(delta>.35&&delta<2.3,'crouch speed '+delta);
  await press(a,'Space');await state(a,'air','true');await state(a,'crouch','0.000');await state(a,'air','false');
  log.push({test:'first person, crouch walk, jump',standing:+standing.lens,squatting:+low.lens,walk:delta});
  await a.keyboard.down('w');await a.waitForTimeout(550);await a.keyboard.up('w');
  const b=await client(5,true);
  await state(a,'nearby','0.000');await state(b,'nearby','0.000');
  await b.locator('#crouch').tap();await state(b,'crouch','1.000');await state(a,'nearby','1.000');
  await shot(b,'squat-touch');
  await press(a,'x');await state(b,'nearby','1.000');
  await shot(b,'squat-pair');
  await b.locator('#crouch').tap();await state(a,'nearby','0.000');
  await press(a,'x');await state(b,'nearby','0.000');
  await shot(b,'stand-pair');
  await b.close();
  log.push({test:'two browsers, mobile button, crouch both directions',pass:true});
  assert.deepEqual(errors,[]);
  writeFileSync(join(out,'checks.json'),JSON.stringify({log,requests:[...requests],errors},null,2));
  console.log(JSON.stringify(log));
}finally{
  if(errors.length)console.error(errors.slice(0,5));
  await browser?.close();server.kill();
}
