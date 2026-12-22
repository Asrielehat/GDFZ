import {chromium} from 'playwright-core';
import {existsSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {ground,move,stops} from './world.js';
import {storageKey,profileFrom,initial} from './profile.js';
import {cleanChat,joinFrom,poseFrom,chatFrom} from './protocol.js';
import {blocked} from './words.js';
import {announceFrom, clientOk} from './admin.js';
import {student} from './avatar.js';
import {Box3} from 'three';
import './routes.mjs';

assert.equal(cleanChat('  你好  '), '你好');
assert.equal(cleanChat(''), '');
assert.equal(cleanChat('操场见'), '操场见');
assert.equal(blocked('操场见'), false);
assert.equal(blocked('傻 逼'), true);
assert.equal(blocked('台独'), true);
assert.equal(chatFrom({text:'你好'}), '你好');
assert.equal(chatFrom({text:'fuck you'}), null);
assert.equal(profileFrom({name:'傻逼'}), null);
assert.equal(joinFrom({name:'小榕',outfit:2}).profile.outfit, 2);
assert.equal(poseFrom({x:0,y:-89.5,z:0,r:0,m:3.9}).m, 3.9);
assert.equal(poseFrom({x:999,y:0,z:0,r:0,m:0}), null);
assert.equal(announceFrom('  今晚集合  '), '今晚集合');
assert.equal(announceFrom(''), '');
assert.equal(clientOk('abcd1234abcd1234'), 'abcd1234abcd1234');
assert.equal(clientOk('bad id'), '');

for(const [name,x,y,,z] of stops)assert.ok(ground(x,y,z)>=0,name);
for(const [x,y] of [[-14,-69],[15,-69],[0,0],[52,12],[0,48],[-80,-45],[400,0]])assert.equal(ground(x,y),-1);
{
  const stand={x:0,y:-8.2,z:.33,vy:0,air:false,landing:0};
  for(let i=0;i<40;i++)move(stand,0,.08,.05);
  assert.ok(stand.z>.9&&stand.y>-6.9,'can walk onto the plaza platform');
  const trapped={x:0,y:-6.35,z:.33,vy:0,air:false,landing:0};
  move(trapped,0,0,.05);
  assert.ok(trapped.z>.9,'leaving the plaza platform does not stay stuck inside');
  const hall=(await import('../.work/layout.json',{with:{type:'json'}})).default.zones.find(z=>z.kind==='hall');
  const c=Math.cos(hall.a),s=Math.sin(hall.a);
  const aisle={x:hall.x+c*.9-s*2,y:hall.y+s*.9+c*2,z:1.47,vy:0,air:false,landing:0};
  assert.ok(ground(aisle.x,aisle.y,aisle.z)>0,'hall aisle beside the chairs stays walkable');
  const chair={x:hall.x+c*4.2-s*2,y:hall.y+s*4.2+c*2,z:1.47,vy:0,air:false,landing:0};
  move(chair,.04,0,.05);
  assert.ok(ground(chair.x,chair.y,chair.z)>0,'a player inside a hall chair is pushed back out');
}
const walker={x:stops[0][1],y:stops[0][2]};
move(walker,0,-21-walker.y);
move(walker,10,0);
move(walker,0,47);
move(walker,-10,0);
move(walker,0,25);
assert.ok(walker.y>43&&walker.y<44,'walk to entrance, stop at doors');
console.log('Route and collisions OK',walker);
for(const [cx,cy] of [[157,-25],[137,37]]){
  for(const sign of [-1,1])assert.equal(ground(cx+sign*18,cy),-1);
  const p={x:cx,y:cy};
  move(p,0,-23);
  assert.ok(p.y<cy-22.99,'courtyard can be exited on foot');
}
assert.equal(profileFrom({name:'    '}),null);
assert.equal(profileFrom({name:'ABC',hair:-1,outfit:999,color:'0'}).hair,initial.hair);
for(let i=0;i<5;i++){
  const model=student({...initial,outfit:i,bag:i%4,hair:i,specs:i%2});
  for(const speed of [0,3.9,8]){
    model.pose(speed,.15);
    const bounds=new Box3().setFromObject(model.body,true);
    assert.ok(bounds.max.y<2.1&&bounds.max.y>1.7&&bounds.min.y>-.05);
  }
  model.dispose();
}
console.log('Model, avatar and courtyard checks OK');
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>p&&existsSync(p));
const browser=await chromium.launch({executablePath,headless:true,args:['--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:1366,height:768},offline:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,500))}});
  page.setDefaultTimeout(12000);
  await page.goto(pathToFileURL('GDFZ_walk.html').href);
  await page.waitForSelector('#label[hidden]',{state:'attached'});
  await page.waitForSelector('#studio[open]');
  const pick=async (group,n)=>page.click('#'+group+' button:nth-child('+(n+1)+')');
  const getSave=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);
  await page.screenshot({path:'.work/character-venue.png'});
  await page.fill('#nickname','  ');
  await page.click('#save');
  assert.ok(await page.isVisible('#studio'));
  await page.fill('#nickname','0123456789中文');
  await page.click('#save');
  assert.equal(await page.getAttribute('#nickname','aria-invalid'),'true');
  await page.fill('#nickname','傻逼');
  await page.click('#save');
  assert.equal(await page.textContent('#local-note'),'这个昵称不能使用');
  assert.ok(await page.isVisible('#studio'));
  await page.fill('#nickname','小榕');
  await page.click('#shuffle');
  assert.equal(await page.inputValue('#nickname'),'小榕');
  for(let i=0;i<5;i++){
    await pick('outfit',i);await pick('hair',i);
    assert.equal(await page.locator('#outfit button[aria-pressed="true"]').count(),1);
  }
  await pick('color',1); await pick('skin',0);await pick('hair',3);
  await pick('outfit',2);
  if(!await page.isChecked('#specs'))await page.click('#eyewear span');
  await pick('bag',2);
  await page.click('#rotation button:first-child');
  await page.click('#save');
  const saved={name:'小榕',outfit:2,hair:3,color:1,skin:0,bag:2,specs:1};
  assert.deepEqual(await getSave(),saved);
  await page.reload();
  await page.waitForSelector('#label[hidden]',{state:'attached'});
  assert.equal(await page.textContent('#user'),saved.name);
  assert.equal(await page.isVisible('#studio'),false);
  await page.waitForSelector('#notice[open]');
  assert.match(await page.textContent('#notice-title'),/公告/);
  assert.equal(await page.locator('#notice .notice-box').count(),1);
  assert.match(await page.textContent('#notice'),/界面怎么用/);
  assert.match(await page.textContent('#notice'),/脏话和敏感词不能发送，也不能用作昵称/);
  assert.equal((await page.textContent('#notice')).includes('政治敏感'),false);
  assert.equal(await page.locator('#notice .notice-grid').count(),0);
  await page.click('#notice-ok');
  await page.waitForSelector('#notice',{state:'hidden'});
  await page.reload();
  await page.waitForSelector('#label[hidden]',{state:'attached'});
  await page.waitForTimeout(400);
  assert.equal(await page.locator('#notice').evaluate(el=>el.open),false);
  await page.waitForTimeout(200);
  await page.screenshot({path:'.work/gate-venue.png'});
  assert.ok(await page.locator('header .mark').evaluate(el=>el.complete&&el.naturalWidth>30));
  const jump=async touch=>{
    const ground=await page.getAttribute('#view','data-elevation');
    if(touch)await page.tap('#jump');
    else await page.keyboard.press('Space');
    await page.waitForFunction(z=>Number(document.querySelector('#view').dataset.elevation)>Number(z)+.6,ground);
    await page.waitForSelector('#view[data-air=false]',{state:'attached'});
    assert.equal(await page.getAttribute('#view','data-elevation'),ground);
  };
  await jump(false);
  await page.keyboard.press('p');
  await page.waitForSelector('#studio[open]');
  assert.equal(await page.inputValue('#nickname'),saved.name);
  assert.ok(await page.isChecked('#specs'));
  await page.fill('#nickname','');
  await page.locator('#nickname').pressSequentially('WASDpmrc');
  assert.equal(await page.inputValue('#nickname'),'WASDpmrc');
  assert.equal(await page.isVisible('#atlas'),false);
  await pick('outfit',1);
  await page.keyboard.press('Escape');
  assert.deepEqual(await getSave(),saved);
  assert.equal(await page.textContent('#user'),saved.name);
  await page.click('#wardrobe');
  await pick('hair',4);await pick('outfit',4);await pick('bag',0);
  await page.fill('#nickname','云杉');
  await page.click('#save');
  assert.equal((await getSave()).outfit,4);
  assert.equal(await page.textContent('#user'),'云杉');
  console.log('Nickname, outfits, accessories, offline reload, shortcut isolation and cancel OK');
  await page.keyboard.press('c');
  assert.equal(await page.textContent('#label'),'第一人称');
  await page.keyboard.press('m');
  await page.click('#stops button:nth-child(2)');
  await page.waitForFunction(()=>document.querySelector('#place').textContent==='圆广场');
  await page.screenshot({path:'.work/plaza.png'});
  await page.mouse.move(400,300);
  await page.mouse.down();
  await page.mouse.move(320,270);
  await page.mouse.up();
  await page.keyboard.press('r');
  await page.waitForFunction(()=>document.querySelector('#place').textContent==='国医西路正门');
  await page.keyboard.down('Shift');await page.keyboard.down('w');
  await page.waitForFunction(()=>document.querySelector('#place').textContent==='林荫大道',null,{timeout:25000});
  await page.keyboard.up('w');await page.keyboard.up('Shift');
  for(const i of [6,7,8]){
    await page.click('#map');
    await pick('stops',i);
    await page.waitForFunction(name=>document.querySelector('#place').textContent===name,stops[i][0]);
    if(i===6)await page.screenshot({path:'.work/courtyard-play.png'});
  }
  async function teleport(name){
    await page.keyboard.press('m');
    await page.click('[data-place="'+name+'"]');
    await page.waitForSelector('#atlas',{state:'hidden'});
  }
  for(const [name,indoor] of [['知味楼','知味楼 · 一楼'],['大礼堂','大礼堂 · 前厅'],
                            ['体育馆','体育馆 1F · 羽毛球馆'],['宿舍 A 一楼','公寓 A · 一楼寝室'],
                            ['宿舍 B 一楼','公寓 B · 一楼寝室']]){
    await teleport(name);
    await page.waitForFunction(()=>document.querySelector('#place').textContent.endsWith('入口'));
    await page.keyboard.down('Shift');await page.keyboard.down('w');
    await page.waitForFunction(place=>document.querySelector('#place').textContent===place,indoor,{timeout:25000});
    await page.keyboard.up('w');await page.keyboard.up('Shift');
  }
  await teleport('公寓 A 八人间');
  await page.waitForFunction(()=>document.querySelector('#place').textContent==='公寓 A · 一楼寝室');
  assert.equal(await page.getAttribute('#view','data-camera'),'eye');
  await teleport('篮球馆');
  await page.waitForFunction(()=>document.querySelector('#place').textContent.includes('3F'));
  assert.equal(await page.getAttribute('#view','data-elevation'),'12.860');
  await jump(false);
  console.log('Crest, keyboard jump, entrances, low-room camera and upper floor OK');
  await page.setViewportSize({width:390,height:844});
  await page.click('#wardrobe');
  await pick('outfit',1);
  await page.click('#save');
  assert.equal((await getSave()).outfit,1);
  await page.click('#reset');await page.waitForTimeout(350);
  await page.screenshot({path:'.work/mobile.png'});
  await jump(true);
  await page.click('#map');
  assert.ok(await page.isVisible('#atlas'));
  await page.keyboard.press('Escape');
  await page.evaluate(k=>localStorage.setItem(k,'broken'),storageKey);
  await page.reload();await page.waitForSelector('#studio[open]');
  assert.equal(await page.inputValue('#nickname'),initial.name);
  await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error('storage unavailable')}});
  await page.click('#save');
  assert.match(await page.textContent('#label'),/本次漫游/);
  assert.deepEqual(errors,[]);
  console.log('Offline launch, view switch, map, reset, running and mobile controls OK');
}finally{await browser.close()}

const port=8791;
const dataDir=mkdtempSync(join(tmpdir(),'gdfz-admin-'));
const server=spawn(process.execPath,['server/campus.mjs'],{
  env:{...process.env,HOST:'127.0.0.1',PORT:String(port),ADMIN_KEY:'test-admin-key',DATA_DIR:dataDir},
  stdio:['ignore','pipe','pipe']
});
try{
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('campus server did not start')),8000);
    server.stdout.on('data',chunk=>{
      if(String(chunk).includes('GDFZ campus')){clearTimeout(timer);resolve()}
    });
    server.stderr.on('data',chunk=>console.error(String(chunk)));
    server.on('exit',code=>{clearTimeout(timer);reject(Error('campus server exited '+code))});
  });
  const health=await fetch('http://127.0.0.1:'+port+'/health').then(r=>r.json());
  assert.equal(health.ok,true);
  const online=await chromium.launch({executablePath,headless:true,args:['--enable-unsafe-swiftshader']});
  try{
    async function guest(name){
      const context=await online.newContext({viewport:{width:1280,height:720}});
      const page=await context.newPage();
      await page.goto('http://127.0.0.1:'+port+'/');
      await page.waitForSelector('#studio[open]');
      await page.fill('#nickname',name);
      await page.click('#save');
      await page.waitForSelector('#notice[open]');
      await page.click('#notice-ok');
      await page.waitForSelector('#chat-toggle:not([hidden])');
      await page.waitForFunction(()=>document.querySelector('#online').dataset.online==='true');
      return page;
    }
    const a=await guest('阿棠');
    const b=await guest('小满');
    await a.waitForFunction(()=>document.querySelector('#online').textContent==='2 人在校园');
    await b.waitForFunction(()=>document.querySelector('#online').textContent==='2 人在校园');
    await a.waitForFunction(()=>[...document.querySelectorAll('#tags span')].some(el=>el.textContent==='小满'&&!el.hidden));
    await b.waitForFunction(()=>[...document.querySelectorAll('#tags span')].some(el=>el.textContent==='阿棠'&&!el.hidden));
    await a.click('#chat-toggle');
    await a.waitForSelector('#chat:not([hidden])');
    await a.fill('#say','操场见');
    await a.click('#chat-hide');
    await a.waitForSelector('#chat[hidden]',{state:'attached'});
    await a.click('#chat-toggle');
    await a.click('#chat-form button');
    await b.waitForFunction(()=>document.querySelector('#chat-log').textContent.includes('操场见'));
    await a.waitForTimeout(800);
    await a.fill('#say','台独');
    await a.click('#chat-form button');
    await a.waitForFunction(()=>document.querySelector('#label').textContent==='这句话不能发送');
    assert.equal(await a.locator('#chat-log').evaluate(el=>el.textContent.includes('台独')),false);
    await a.waitForTimeout(800);
    await a.fill('#say','第二句');
    await a.click('#chat-form button');
    await b.waitForFunction(()=>document.querySelectorAll('#bubbles p').length>=2);
    await a.waitForFunction(()=>document.querySelector('#bubbles').textContent.includes('操场见')&&document.querySelector('#bubbles').textContent.includes('第二句'));
    await b.waitForFunction(()=>document.querySelector('#bubbles').textContent.includes('操场见')&&document.querySelector('#bubbles').textContent.includes('第二句'));
    for(const page of [a,b]){
      const order=await page.evaluate(()=>{
        const nodes=[...document.querySelectorAll('#bubbles p')];
        const older=nodes.find(el=>el.textContent==='操场见');
        const newer=nodes.find(el=>el.textContent==='第二句');
        const log=[...document.querySelectorAll('#chat-log li')].map(el=>el.textContent);
        return {
          older:older&&{stack:Number(older.dataset.stack),top:older.getBoundingClientRect().top,rise:older.classList.contains('rise')},
          newer:newer&&{stack:Number(newer.dataset.stack),top:newer.getBoundingClientRect().top,rise:newer.classList.contains('rise')},
          log
        };
      });
      assert.equal(order.newer.stack,0);
      assert.equal(order.older.stack,1);
      assert.ok(order.newer.top>order.older.top,'newest bubble sits at the bottom');
      assert.ok(order.newer.rise&&order.older.rise,'bubbles rise into place');
      assert.ok(order.log.at(-1).includes('第二句'),'newest chat stays at the bottom of the log');
    }
    await a.evaluate(()=>{
      const log=document.querySelector('#chat-log');
      for(let i=0;i<10;i++){
        const item=document.createElement('li');
        item.textContent='更早的消息 '+i;
        log.append(item);
      }
      log.scrollTop=0;
    });
    const chatBox=await a.locator('#chat-log').boundingBox();
    await a.mouse.move(chatBox.x+24, chatBox.y+chatBox.height-16);
    await a.mouse.down();
    await a.mouse.move(chatBox.x+24, chatBox.y+16, {steps:6});
    await a.mouse.up();
    const dragged=await a.evaluate(()=>{
      const log=document.querySelector('#chat-log');
      return {top:log.scrollTop, events:getComputedStyle(log).pointerEvents, overflow:log.scrollHeight>log.clientHeight+8};
    });
    assert.equal(dragged.events,'auto');
    assert.ok(dragged.overflow,'chat log can overflow');
    assert.ok(dragged.top>8,'dragging the chat log scrolls it');
    await a.click('#chat-hide');
    await a.click('#chat-toggle');
    await a.waitForFunction(()=>{
      const log=document.querySelector('#chat-log');
      return log.scrollHeight-log.scrollTop-log.clientHeight<3;
    });
    await a.click('#admin-toggle');
    await a.waitForSelector('#admin[open]');
    await a.fill('#admin-key','wrong-key');
    await a.click('#admin-login button');
    await a.waitForFunction(()=>document.querySelector('#label').textContent==='管理口令不对');
    await a.waitForTimeout(850);
    await a.fill('#admin-key','test-admin-key');
    await a.click('#admin-login button');
    await a.waitForSelector('#admin-panel:not([hidden])');
    await a.fill('#admin-announce','今晚七点集合');
    await a.click('#admin-announce-form button');
    await b.waitForSelector('#shout[open]');
    assert.equal(await b.textContent('#shout-text'),'今晚七点集合');
    await b.click('#shout-ok');
    await a.waitForSelector('#shout[open]');
    await a.click('#shout-ok');
    await a.click('#admin-toggle');
    await a.waitForSelector('#admin[open]');
    await a.locator('#admin-players li',{hasText:'小满'}).locator('button').click();
    await a.waitForFunction(()=>document.querySelector('#admin-mutes').textContent.includes('小满'));
    await b.click('#chat-toggle');
    await b.fill('#say','还能说话吗');
    await b.click('#chat-form button');
    await b.waitForFunction(()=>document.querySelector('#label').textContent==='你已被禁言');
    assert.equal(await b.locator('#chat-log').evaluate(el=>el.textContent.includes('还能说话吗')),false);
    await a.keyboard.down('w');
    await a.waitForTimeout(700);
    await a.keyboard.up('w');
    await b.close();
    await a.waitForFunction(()=>document.querySelector('#online').textContent==='1 人在校园');
    console.log('Two browsers see each other, chat, and leave OK');
  }finally{await online.close()}
}finally{
  server.kill();
  rmSync(dataDir,{recursive:true,force:true});
}
