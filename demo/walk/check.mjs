// Run after building GDFZ_walk.html. Default: offline plus both loopback
// relays. --offline and --online isolate the browser suites. --online
// --from-patch checks the archived-source fallback for the v1 relay.
import {chromium} from 'playwright-core';
import {existsSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {prepareV1} from '../qa/legacy.mjs';
import {join,resolve} from 'node:path';
import {createServer} from 'node:net';
import {randomBytes} from 'node:crypto';
import {once} from 'node:events';
import {pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {ground,move,stops,zone} from './world.js';
import {layout,plan} from './detail/plan.js';
import {campusMarks} from './map-paint.js';
import {storageKey,profileFrom,initial,presets,presetNames} from './profile.js';
import {cleanChat,joinFrom,poseFrom,chatFrom,wireProfile,networkProfile} from './protocol.js';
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
// Test the glass partition and the science stairwell wall. The old blockers
// at (0,48) and (-80,-45) became the library walkway and the stair exit.
// The former southern water sample (52,12) is now under the pavilion deck.
for(const [x,y] of [[-14,-69],[15,-69],[0,0],[51.6,17.1],[4,43.159],[-81.2,-52.347],[400,0]])
  assert.equal(ground(x,y),-1,'blocked '+x+','+y);
assert.equal(ground(0,48),.114);
assert.equal(ground(-80,-45),.182);
{
  // The sign was moved 2.904 m south with its three collision footprints.
  // Its letters block standing on the pedestal. Test the new south edge,
  // the free surrounding ring, and rescue from a stale position inside it.
  const stand={x:0,y:-11,z:.33,vy:0,air:false,landing:0};
  for(let i=0;i<40;i++)move(stand,0,.08,.05);
  assert.ok(stand.y>=-10.12&&stand.y<=-10.024&&stand.z===.33,'stop before the sign');
  const trapped={x:0,y:-9.254,z:.33,vy:0,air:false,landing:0};
  move(trapped,0,0,.05);
  assert.ok(ground(trapped.x,trapped.y,trapped.z)>0&&Math.abs(trapped.y+9.254)>.73,'rescue from the moved sign');
  assert.equal(ground(0,-6.35),.33,'the former display no longer has an invisible platform');
  for(const side of [-1,1]){
    const ring={x:0,y:-12,z:.33,vy:0,air:false,landing:0};
    move(ring,side*11,0);move(ring,0,23);move(ring,-side*11,0);
    assert.ok(Math.abs(ring.x)<.01&&Math.abs(ring.y-11)<.01,'walk around the whole island');
  }
  const hall=layout.zones.find(z=>z.kind==='hall');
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
assert.ok(Math.abs(walker.y-51)<.006&&Math.abs(walker.z-.198)<.006,'walk through both administrative doors to the library');
const partition={x:4,y:40};
move(partition,0,7,1);
assert.ok(partition.y>42.68&&partition.y<42.83,'glass next to the open doors blocks the player');
console.log('Gate, sculpture, hall chair rescue and administrative passage OK');
for(const [cx,cy] of [[157,-25],[137,37]]){
  for(const sign of [-1,1]){
    assert.equal(ground(cx+sign*18,cy),.091,'walkable lift lobby');
    assert.equal(ground(cx+sign*20,cy),-1,'lift shaft');
    const visitor={x:cx,y:cy};
    move(visitor,sign*27,0,3.4);
    assert.ok(Math.abs(Math.abs(visitor.x-cx)-19.65)<.09,'stops at lift door');
  }
  const p={x:cx,y:cy};
  move(p,0,-23);
  assert.ok(p.y<cy-22.99,'courtyard can be exited on foot');
}
assert.equal(profileFrom({name:'    '}),null);
assert.equal(profileFrom({name:'ABC',hair:-1,outfit:999,color:'0'}).hair,initial.hair);
function validateModels(){
  for(let i=0;i<5;i++){
    const model=student({...initial,outfit:i,bag:i%4,hair:i,specs:i%2});
    for(const speed of [0,3.9,8]){
      model.pose(speed,.15);
      const bounds=new Box3().setFromObject(model.body,true);
      assert.ok(bounds.max.y<2.1&&bounds.max.y>1.7&&bounds.min.y>-.05);
    }
    model.dispose();
  }
  for(const [i,preset] of presets.entries()){
    for(const h of i?[150,preset.height??174,188]:[193]){
      const avatar=student(i?{...preset,height:h}:preset);
      assert.ok(Math.abs(avatar.height-h/100)<.084,presetNames[i]+' stature including hair');
      assert.ok(avatar.eyeY<avatar.height-.09&&avatar.eyeY>avatar.height*.8,presetNames[i]+' eye level');
      assert.ok(avatar.crouchDrop>avatar.height*.287&&avatar.crouchDrop<avatar.height*.38,presetNames[i]+' crouch');
      avatar.dispose();
    }
  }
  console.log('Model, avatar and courtyard checks OK');
}
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>p&&existsSync(p));
assert.ok(!(process.argv.includes('--online')&&process.argv.includes('--offline')),'choose one mode or neither');
const out=resolve('.work/routes');
mkdirSync(out,{recursive:true});
const launch=()=>chromium.launch({executablePath,headless:true,args:[
  '--enable-unsafe-swiftshader','--disable-background-networking','--no-proxy-server',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'
]});
const shot=(page,name)=>page.screenshot({path:join(out,name+'.png')});
async function offline(browser){
  const page=await browser.newPage({viewport:{width:1366,height:768},offline:true,hasTouch:true});
  const errors=[];
  page.on('websocket',socket=>errors.push('unexpected offline socket '+socket.url()));
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,500))}});
  page.setDefaultTimeout(35000);
  const file=pathToFileURL('GDFZ_walk.html').href+'#measure';
  await page.goto(file);
  await page.waitForSelector('#label[hidden]',{state:'attached'});
  await page.waitForSelector('#studio[open]');
  const pick=async (group,n)=>page.click('#'+group+' button:nth-child('+(n+1)+')');
  const getSave=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);
  const waitView=(field,value)=>page.waitForFunction(([field,value])=>
    document.querySelector('#view').dataset[field]===value,[field,value]);
  const visited=new Set();
  const locationAt=async(name,expected)=>{
    const stop=stops.find(s=>s[0]===name);
    assert.ok(stop,'target '+name);
    const [,x,y,yaw,z]=stop,elevation=ground(x,y,z);
    expected??=zone(x,y,elevation);
    await page.waitForFunction(({expected,x,y,yaw,elevation})=>{
      const d=document.getElementById('view').dataset;
      const [u,v,h,a]=(d.pose||'').split(',').map(Number);
      return document.getElementById('place').textContent===expected&&d.air==='false'
        &&Math.hypot(u-x,v-y)<.001&&Math.abs(h-elevation)<.001&&Math.abs(a-yaw)<.001;
    },{expected,x,y,yaw,elevation},{timeout:8000}).catch(async error=>{
      const status=await page.evaluate(()=>[document.querySelector('#place').textContent,document.querySelector('#view').dataset.pose]);
      throw Error(name+' expected '+[expected,x,y,elevation,yaw]+' got '+status,{cause:error});
    });
    visited.add(name);
  };
  const posture=async(low,touch=false)=>{
    if(touch)await page.tap('#crouch');
    else await page.keyboard.press('x');
    await waitView('crouch',low?'1.000':'0.000');
  };
  const assertEye=async(low=false)=>{
    const avatar=student(await getSave());
    const expected=avatar.eyeY-(low?avatar.crouchDrop:0);
    avatar.dispose();
    await page.waitForFunction(expected=>{
      const d=document.querySelector('#view').dataset;
      return d.camera==='eye'&&Math.abs(Number(d.lens)-Number(d.elevation)-expected)<.002;
    },expected,{timeout:7000});
  };
  await shot(page,'character-venue');
  assert.deepEqual(await page.locator('#personas button').allTextContents(),presetNames);
  assert.equal(await page.locator('#personas button:nth-child(2)').getAttribute('aria-pressed'),'true');
  await pick('personas',0);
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
  await shot(page,'gate-venue');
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
  await page.locator('#nickname').pressSequentially('WASDpmrcx');
  assert.equal(await page.inputValue('#nickname'),'WASDpmrcx');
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
  await page.click('#wardrobe');
  await pick('personas',5);
  await page.locator('#height').press('Home');
  await page.click('#save');
  assert.deepEqual(await getSave(),profileFrom({...presets[5],name:'云杉',height:150}));
  await page.reload();await page.waitForSelector('#label[hidden]',{state:'attached'});
  await locationAt('国医西路正门');
  await waitView('camera','follow');
  await page.keyboard.press('c');
  assert.equal(await page.textContent('#label'),'第一人称');
  await assertEye();await posture(true);await assertEye(true);
  await posture(false);await assertEye();
  await page.keyboard.press('p');
  assert.equal(await page.inputValue('#height'),'150');
  await page.locator('#height').press('End');
  await pick('personas',2);await pick('personas',5);
  assert.equal(await page.inputValue('#height'),'188');
  await page.click('#save');await assertEye();
  assert.deepEqual(await getSave(),profileFrom({...presets[5],name:'云杉',height:188}));
  await posture(true);await assertEye(true);
  await jump(false);await waitView('crouch','0.000');await assertEye();
  console.log('Modern saves, 150 and 188 cm eye level, crouch drop and jump transitions OK');
  await page.keyboard.press('t');
  for(const id of ['qualities','moods'])for(const i of [2,1,0]){
    await pick(id,i);
    assert.equal(await page.locator('#'+id+' button').nth(i).getAttribute('aria-pressed'),'true');
  }
  await page.click('#visual-close');
  await page.keyboard.press('h');
  await page.waitForSelector('body[data-cinema=true]',{state:'attached'});
  assert.ok(!await page.isVisible('#wardrobe'));
  await page.click('#restore-hud');
  await page.waitForSelector('body[data-cinema=false]',{state:'attached'});
  assert.ok(await page.isVisible('#wardrobe'));
  await page.keyboard.press('m');
  await page.waitForSelector('#atlas[open]');
  const mapDestinations=await page.locator('#atlas [data-place]').evaluateAll(nodes=>nodes.map(n=>n.dataset.place));
  assert.deepEqual([...mapDestinations].sort(),stops.map(s=>s[0]).sort(),'map vs source, including lift stops');
  assert.deepEqual(await page.locator('#stops [data-place]').allTextContents(),stops.slice(0,9).map(s=>s[0]));
  const scale=value=>page.waitForFunction(value=>document.getElementById('map-scale').textContent===value+'%',value,{timeout:3500});
  const colors=await page.locator('#plan').evaluate(c=>{
    const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    const colors=new Set();
    for(let i=0;i<data.length;i+=4*73)colors.add(data[i]*65536+data[i+1]*256+data[i+2]);
    return colors.size;
  });
  assert.ok(colors>12,'campus plan should contain roads and buildings');
  await shot(page,'atlas');
  await scale(100);assert.ok(await page.isDisabled('#map-out'));
  await page.click('#map-in');await scale(145);
  const mapCanvas=page.locator('#plan'),bounds=await mapCanvas.boundingBox();
  const middle=[bounds.x+bounds.width/2,bounds.y+bounds.height/2];
  const mapSample=()=>mapCanvas.evaluate(c=>{
    const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    const sample=[];
    for(let i=0;i<d.length;i+=4*1021)sample.push(d[i]);
    return sample;
  });
  const preDrag=await mapSample();
  await page.mouse.move(...middle);await page.mouse.down();
  await page.mouse.move(middle[0]+48,middle[1]+48,{steps:5});await page.mouse.up();
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assert.notDeepEqual(await mapSample(),preDrag,'drag changes visible terrain');
  assert.ok(await page.isVisible('#atlas'),'drag did not trigger a shortcut');
  await page.click('#map-me');await scale(264);await page.click('#map-full');await scale(100);
  await page.mouse.move(...middle);await page.mouse.wheel(0,-185);await scale(145);
  await page.click('#map-out');await scale(100);
  await page.locator('#map-search').pressSequentially('pmxc');
  assert.equal(await page.inputValue('#map-search'),'pmxc');
  assert.ok(await page.isVisible('#map-empty'));
  await page.keyboard.press('Escape');assert.ok(await page.isVisible('#atlas'));
  assert.equal(await page.inputValue('#map-search'),'');
  await page.fill('#map-search','咖啡');
  assert.equal(await page.textContent('#map-count'),'1 处');
  await page.keyboard.press('Enter');await locationAt('附·时光露台');
  await page.keyboard.press('m');
  // Select a label on the actual canvas, independently of the button list.
  const markerPoint=name=>mapCanvas.evaluate((c,[,u,v])=>{
    const b=c.getBoundingClientRect(),s=Math.min(c.width/558,c.height/429);
    return [b.left+b.width*(.5+(u+24)*s/c.width),b.top+b.height*(.5+(105-v)*s/c.height)];
  },campusMarks.find(m=>m[0]===name));
  await page.mouse.click(...await markerPoint('艺术楼'));await locationAt('艺术楼');
  await page.keyboard.press('m');
  await page.click('#stops [data-place="圆广场"]');
  await locationAt('圆广场','筑梦扬帆广场');
  await shot(page,'plaza');
  await page.mouse.move(400,300);
  await page.mouse.down();
  await page.mouse.move(320,270);
  await page.mouse.up();
  await page.keyboard.press('r');
  await locationAt('国医西路正门');
  await waitView('camera','follow');
  await page.keyboard.down('Shift');await page.keyboard.down('w');
  await page.waitForFunction(()=>document.querySelector('#place').textContent==='林荫大道',null,{timeout:25000});
  await page.keyboard.up('w');await page.keyboard.up('Shift');
  for(const i of [6,7,8]){
    await page.click('#map');
    await page.click('#stops [data-place="'+stops[i][0]+'"]');
    await locationAt(stops[i][0],stops[i][0]);
    if(i===6)await shot(page,'courtyard-play');
  }
  async function teleport(name,expected){
    await page.keyboard.press('m');
    await page.click('#atlas [data-place="'+name+'"]');
    await page.waitForSelector('#atlas',{state:'hidden'});
    await locationAt(name,expected);
  }
  async function approachLift(keys,name){
    await page.keyboard.down('Shift');
    for(const key of keys)await page.keyboard.down(key);
    try{
      await page.waitForSelector('#lift-prompt:not([hidden])',{timeout:18000});
      assert.ok((await page.textContent('#lift-prompt')).includes(name));
    }finally{
      for(const key of keys)await page.keyboard.up(key);
      await page.keyboard.up('Shift');
    }
  }
  async function lift(name,origin,destination,keyboard=false){
    const levels=plan.lifts.find(l=>l.name===name).levels;
    if(keyboard)await page.keyboard.press('e');else await page.click('#lift-prompt');
    await page.waitForSelector('#lift-dialog[open]');
    assert.equal(await page.textContent('#lift-title'),name);
    assert.equal(await page.locator('#floors button').count(),levels.length);
    assert.equal(await page.locator('#floors button:disabled').textContent(),origin+'F');
    await pick('floors',destination-1);
    await page.waitForSelector('#lift-dialog',{state:'hidden'});
    await waitView('elevation',levels[destination-1].toFixed(3));
    assert.equal(await page.textContent('#place'),name+' · '+destination+'F');
    assert.equal(await page.getAttribute('#view','data-air'),'false');
  }
  await teleport('行政楼门厅','行政楼 · 1F');
  await approachLift(['s','d'],'行政楼电梯');
  await lift('行政楼电梯',1,7,true);await shot(page,'museum-lift');
  await lift('行政楼电梯',7,3);await lift('行政楼电梯',3,1);
  for(const letter of ['A','B']){
    await teleport('公寓 '+letter+' 庭院');
    const name=letter+' 栋西梯';
    await approachLift(['s'],name);
    await lift(name,1,6,true);await lift(name,6,2);await lift(name,2,1);
    const east=letter+' 栋东梯';
    await teleport(east,east+' · 1F');
    await lift(east,1,5);await lift(east,5,1,true);
  }
  for(const [name,expected] of [
    ['校史馆','行政楼 · 7F'],['图书馆阅览厅','图书馆阅览厅'],['物理实验室','科学楼 · 2F'],
    ['科创体验室','科学楼 · 3F'],['普通教室','教学楼 1 · 1F'],['二楼教室','教学楼 2 · 2F'],
    ['教学连廊','教学连廊 · 2F'],['信息教室','信息楼 · 1F'],['田径场看台','田径场看台'],
    ['游泳馆','游泳池'],['一楼餐厅','知味楼 · 一楼'],['三楼餐厅','知味楼 · 三楼'],
    ['地理园'],['生物园'],['美术室','艺术楼 1F · 美术室'],['器乐排练室','艺术楼 2F · 器乐排练室'],
    ['舞蹈室','艺术楼 3F · 舞蹈室'],['素描室','艺术楼 4F · 素描室']
  ])await teleport(name,expected);
  console.log('Camera reset, map pixels, teaching destinations, science labs, administration and both dorm lifts OK');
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
  for(const [name] of stops)if(!visited.has(name))await teleport(name);
  assert.equal(visited.size,stops.length);
  console.log('All',visited.size,'destinations match the expected position, yaw, elevation and place label');
  await page.setViewportSize({width:390,height:844});
  await page.click('#wardrobe');
  await pick('outfit',1);
  await page.click('#save');
  assert.equal((await getSave()).outfit,1);
  await page.click('#reset');await page.waitForTimeout(350);
  await shot(page,'mobile');
  await jump(true);
  await posture(true,true);await posture(false,true);
  await page.click('#map');
  assert.ok(await page.isVisible('#atlas'));
  assert.equal(await page.locator('#atlas .destinations').evaluate(el=>el.scrollTop),0,'destination list resets');
  await shot(page,'mobile-atlas');
  // Two concurrently pressed fingers must zoom, without activating a place.
  const box=await mapCanvas.boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2;
  const fingers=span=>[-1,1].map((sign,i)=>({id:i+1,x:cx+sign*span,y:cy,radiusX:3,radiusY:3}));
  const touch=await page.context().newCDPSession(page);
  const send=(type,touchPoints)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints});
  try{
    await send('touchStart',fingers(32).slice(0,1));await send('touchStart',fingers(32));
    for(const span of [40,48,56,64])await send('touchMove',fingers(span));
    await send('touchEnd',[]);
  }finally{await touch.detach()}
  await scale(200);assert.ok(await page.isVisible('#atlas'));
  await page.tap('#map-full');await scale(100);
  await page.touchscreen.tap(...await markerPoint('地理园'));
  await locationAt('地理园');
  await page.tap('#map');
  await page.fill('#map-search','物理实验室');
  await page.tap('#rooms [data-place="物理实验室"]');
  await locationAt('物理实验室','科学楼 · 2F');
  await page.tap('#map');
  await page.keyboard.press('Escape');
  await page.evaluate(k=>localStorage.setItem(k,'broken'),storageKey);
  await page.reload();await page.waitForSelector('#studio[open]');
  assert.equal(await page.inputValue('#nickname'),initial.name);
  await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error('storage unavailable')}});
  await page.click('#save');
  assert.match(await page.textContent('#label'),/本次漫游/);
  assert.deepEqual(errors,[]);
  console.log('Offline launch, view switch, map, reset, running and mobile controls OK');
}

// Exercise this exact HTML against the current and the untouched v1 relay.
// Source archives can lack Git history. Only the disposable test directory
// ever receives a reversed patch. Verify the exact same v1 sources in both
// cases before starting Node. Normalise line endings for Windows checkouts.
async function relay(legacy){
  const probe=createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');
  const port=probe.address().port;
  await new Promise(done=>probe.close(done));
  const folder=mkdtempSync(join(out,'local-')),adminKey=randomBytes(18).toString('hex');
  const endpoint='http://127.0.0.1:'+port,socketUrl='ws://127.0.0.1:'+port+'/ws';
  let server;
  try{
    if(legacy)prepareV1(folder);
    server=spawn(process.execPath,['server/campus.mjs'],{
      cwd:legacy?folder:process.cwd(),windowsHide:true,
      env:{...process.env,HOST:'127.0.0.1',PORT:String(port),ADMIN_KEY:adminKey,DATA_DIR:join(folder,'data')},
      stdio:['ignore','pipe','pipe']
    });
    await clients({legacy,server,endpoint,socketUrl,adminKey});
  }finally{
    if(server&&server.exitCode==null&&server.signalCode==null){
      const exited=once(server,'exit');server.kill();await exited;
    }
    rmSync(folder,{recursive:true,force:true,maxRetries:3});
  }
}
async function clients({legacy,server,endpoint,socketUrl,adminKey}){
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('campus server did not start')),8000);
    server.stdout.on('data',chunk=>{
      if(String(chunk).includes('GDFZ campus')){clearTimeout(timer);resolve()}
    });
    server.stderr.on('data',chunk=>console.error(String(chunk)));
    server.on('exit',code=>{clearTimeout(timer);reject(Error('campus server exited '+code))});
  });
  const health=await fetch(endpoint+'/health',{redirect:'error'}).then(r=>r.json());
  assert.equal(health.ok,true);
  const online=await launch();
  try{
    const looks=[],failures=[],channels=[],positions=[];
    async function guest(name,usePortrait=false){
      const context=await online.newContext({viewport:{width:1280,height:720},serviceWorkers:'block'});
      const page=await context.newPage();
      await page.route('**/*',route=>{
        const url=new URL(route.request().url());
        if(url.origin===endpoint||['blob:','data:'].includes(url.protocol))return route.continue();
        failures.push('unexpected request '+url.origin);return route.abort();
      });
      await page.addInitScript(socketUrl=>{
        window.WebSocket=class extends WebSocket{
          constructor(url,...args){
            if(String(url)!==socketUrl)throw new Error('Only the test loopback relay is allowed');
            super(url,...args);
          }
        };
      },socketUrl);
      page.on('pageerror',e=>failures.push(e.message));
      page.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(0,250))});
      page.on('websocket',socket=>{
        channels.push(socket.url());
        socket.on('framereceived',({payload})=>{
          const message=JSON.parse(String(payload));
          if(message.t==='join'||message.t==='look')looks.push(message);
          if(message.t==='pose'&&!usePortrait)positions.push(message);
        });
      });
      await page.goto(endpoint+'/#measure');
      await page.waitForSelector('#studio[open]');
      await page.fill('#nickname',name);
      // Exercise the glasses field even if the first preset changes.
      const index=usePortrait?presets.findIndex(p=>p.portrait===1&&p.specs===1&&p.outfit!==2):0;
      assert.ok(index>=0);
      await page.locator('#personas button').nth(index).click();
      await page.click('#save');
      await page.waitForSelector('#notice[open]');
      await page.click('#notice-ok');
      await page.waitForSelector('#chat-toggle:not([hidden])');
      await page.waitForFunction(()=>document.querySelector('#online').dataset.online==='true');
      return page;
    }
    const a=await guest('阿棠');
    const b=await guest('小满',true);
    await a.waitForFunction(()=>document.querySelector('#online').textContent==='2 人在校园');
    await b.waitForFunction(()=>document.querySelector('#online').textContent==='2 人在校园');
    await a.waitForFunction(()=>[...document.querySelectorAll('#tags span')].some(el=>el.textContent==='小满'&&!el.hidden));
    await b.waitForFunction(()=>[...document.querySelectorAll('#tags span')].some(el=>el.textContent==='阿棠'&&!el.hidden));
    const expected=async()=>{
      const profile=await b.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);
      assert.equal(profile.portrait,1);assert.equal(profile.specs,1);
      return legacy?Object.fromEntries(Object.keys(initial).map(k=>[k,wireProfile(profile)[k]])):profile;
    };
    assert.deepEqual(networkProfile(looks.find(m=>m.t==='join').profile),await expected());
    await b.keyboard.press('p');
    await b.click('#outfit button:nth-child(3)');
    await b.click('#save');
    await a.waitForFunction(()=>document.getElementById('online').dataset.online==='true');
    for(let i=0;i<40&&!looks.some(m=>m.t==='look');i++)await a.waitForTimeout(100);
    const changed=looks.find(m=>m.t==='look').profile;
    assert.equal(changed.outfit,2);assert.deepEqual(networkProfile(changed),await expected());
    await b.keyboard.press('x');
    await b.waitForSelector('#view[data-crouch="1.000"]',{state:'attached'});
    await b.keyboard.down('w');
    await b.waitForFunction(()=>Number(document.querySelector('#view').dataset.pose.split(',')[1])>-89);
    await b.keyboard.up('w');
    for(let i=0;i<40&&!positions.some(p=>p.y>-89);i++)await a.waitForTimeout(100);
    assert.ok(positions.some(p=>p.y>-89&&(legacy?p.c===undefined:p.c===1)),'peer receives the expected crouch-walk protocol');
    await b.keyboard.press('x');
    await b.waitForSelector('#view[data-crouch="0.000"]',{state:'attached'});
    console.log(legacy?'Original v1':'Current','relay, roster, portrait, wardrobe and movement OK');
    if(legacy){
      await b.keyboard.press('p');
      await b.click('#personas button:nth-child(8)');
      await b.click('#outfit button:nth-child(6)');
      await b.click('#save');
      for(let i=0;i<40&&looks.filter(m=>m.t==='look').length<2;i++)await a.waitForTimeout(100);
      const remote=looks.filter(m=>m.t==='look').at(1).profile;
      assert.deepEqual(remote,await expected());
      assert.equal(remote.hair,3);assert.equal(remote.outfit,2);
      await b.close();
      await a.waitForFunction(()=>document.querySelector('#online').textContent==='1 人在校园');
      assert.deepEqual(channels,[socketUrl,socketUrl]);assert.deepEqual(failures,[]);
      console.log('v1 maps extended fields to classic indices, then leaves cleanly');return;
    }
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
    await a.fill('#admin-key',adminKey);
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
    await b.click('#chat-hide');
    await b.keyboard.press('m');
    await b.fill('#map-search','校史馆');
    await b.keyboard.press('Enter');
    await b.waitForSelector('#view[data-elevation="22.386"]',{state:'attached'});
    for(let i=0;i<40&&!positions.some(m=>Math.abs(m.z-22.386)<.001);i++)await a.waitForTimeout(100);
    assert.ok(positions.some(m=>Math.abs(m.z-22.386)<.001),'remote receives 7F elevation');
    assert.ok(!await b.isVisible('#chat'),'confirming a map search does not also open chat');
    await a.keyboard.down('w');
    await a.waitForTimeout(700);
    await a.keyboard.up('w');
    await b.close();
    await a.waitForFunction(()=>document.querySelector('#online').textContent==='1 人在校园');
    assert.deepEqual(channels,[socketUrl,socketUrl]);assert.deepEqual(failures,[]);
    console.log('Two browsers see each other, chat, and leave OK');
  }finally{await online.close()}
}
if(!process.argv.includes('--online')){
  validateModels();
  const browser=await launch();
  try{await offline(browser)}
  catch(error){
    const page=browser.contexts()[0]?.pages()[0];
    if(page&&!page.isClosed())await shot(page,'failed-state').catch(()=>{});
    throw error;
  }finally{await browser.close()}
}
if(!process.argv.includes('--offline')){
  if(!process.argv.includes('--from-patch'))await relay(false);
  await relay(true);
}
