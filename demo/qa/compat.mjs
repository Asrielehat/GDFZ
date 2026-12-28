// Compare the immutable public revision with the independent working copy.
// This is a loopback-only contract test. Neither process opens a public port.
import {once} from 'node:events';
import {spawn,execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createServer} from 'node:net';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {WebSocket} from 'ws';
import {wireProfile,networkProfile,joinFrom,poseFrom} from '../walk/protocol.js';
import {presets,profileFrom,options,classicLengths} from '../walk/profile.js';

import {base,prepareV1} from './legacy.mjs';
const host='127.0.0.1';
const cache=resolve('.work/compat');
const legacy=join(cache,'legacy');
const history=prepareV1(legacy);
const git=(...a)=>execFileSync('git',['-c','safe.directory='+process.cwd().replaceAll('\\','/'),...a],{windowsHide:true});
const modules=['walk/profile.js','walk/protocol.js','walk/words.js','walk/admin.js','server/campus.mjs'];
execFileSync('git',['init','--quiet'],{cwd:legacy,windowsHide:true});
writeFileSync(join(legacy,'GDFZ_walk.html'),'<!doctype html><title>Local relay test</title>');
const old=await import(pathToFileURL(join(legacy,'walk/protocol.js')));
const classic=await import(pathToFileURL(join(legacy,'walk/profile.js')));
const standing={x:4.21,y:-67,z:0,r:.21,m:1.38,a:0,v:0,l:0},low={...standing,c:.84};
const all=presets.map(p=>profileFrom(p));
const extra={...all[4],outfit:5,hair:14,skin:5,color:5,bag:6,grin:100,trim:6,height:188,
  browHeight:8,browAngle:-8,noseWidth:5,noseDepth:-4,mouthWidth:-3,mouthLevel:1,lipVolume:7};
all.push(extra);
const strictOld=p=>{
  for(const [k,a] of Object.entries(classic.options)){
    assert.ok(Number.isInteger(p[k])&&p[k]>=0&&p[k]<a.length,k+' overflow');
  }
};
for(const [k,n] of Object.entries(classicLengths))assert.equal(classic.options[k].length,n);
assert.deepEqual(wireProfile(all[0]),all[0]);
assert.equal(JSON.stringify(joinFrom({profile:all[0],pose:standing})),JSON.stringify(old.joinFrom({profile:all[0],pose:standing})));
for(const p of all){
  for(const [key,list] of Object.entries(options)){
    for(let v=0;v<list.length;v++){
      const canonical=profileFrom({...p,[key]:v}),packed=wireProfile(canonical);
      strictOld(packed);
      assert.deepEqual(networkProfile(packed),canonical);
      assert.ok(Buffer.byteLength(JSON.stringify({t:'join',profile:packed,pose:low}))<2048);
      assert.deepEqual(old.joinFrom({profile:packed,pose:low}).pose,poseFrom(standing));
    }
  }
}
const rejected={...all[3],selection:{name:'overwrite',skin:1e6,hair:-1,bag:'6',specs:4,grin:999}};
assert.deepEqual(networkProfile(rejected),all[3]);
async function relay(isLegacy,patched=false){
  const probe=createServer();probe.listen(0,host);await once(probe,'listening');
  const port=probe.address().port;
  await new Promise(done=>probe.close(done));
  const folder=isLegacy||patched?legacy:process.cwd();
  const child=spawn(process.execPath,['server/campus.mjs'],{cwd:folder,windowsHide:true,
    env:{...process.env,HOST:host,PORT:String(port),ADMIN_KEY:randomBytes(20).toString('hex'),DATA_DIR:join(cache,'local')},
    stdio:['ignore','pipe','inherit']});
  const sockets=[];
  const type=(ws,name)=>new Promise((accept,reject)=>{
    const clear=()=>{clearTimeout(timer);ws.off('message',handler)};
    const timer=setTimeout(()=>{clear();reject(Error('Missing '+name))},5000);
    const handler=raw=>{
      const p=JSON.parse(raw.toString());
      if(p.t==='error'){clear();reject(Error(p.message))}
      if(p.t===name){clear();accept(p)}
    };
    ws.on('message',handler);
  });
  async function connect(profile,pose=standing){
    const ws=new WebSocket('ws://'+host+':'+port+'/ws');
    sockets.push(ws);
    await once(ws,'open');
    const welcome=type(ws,'welcome');
    ws.send(JSON.stringify({t:'join',profile,pose}));
    return [ws,await welcome];
  }
  try{
    await new Promise((done,reject)=>{
      const timer=setTimeout(()=>reject(Error('Local startup timeout')),7000);
      child.stdout.on('data',b=>{if(String(b).includes(host+':'+port)){clearTimeout(timer);done()}});
      child.once('exit',c=>{clearTimeout(timer);reject(Error('Relay quit '+c))});
    });
    const [a]=await connect(all[0]);
    const newArrival=type(a,'join');
    const [b,hello]=await connect(wireProfile(all[7]),low);
    assert.deepEqual(hello.peers[0].profile,all[0]);
    const arrival=await newArrival;
    strictOld(arrival.profile);
    const projected=p=>isLegacy?classic.profileFrom(wireProfile(p)):p;
    assert.deepEqual(networkProfile(arrival.profile),projected(all[7]));
    assert.equal(arrival.pose.c,isLegacy?undefined:low.c);
    const look=type(a,'look');b.send(JSON.stringify({t:'look',profile:wireProfile(extra)}));
    const change=await look;
    strictOld(change.profile);assert.deepEqual(networkProfile(change.profile),projected(extra));
    const pos=type(a,'pose');b.send(JSON.stringify({t:'pose',...low}));
    const step=await pos;
    assert.equal(step.c,isLegacy?undefined:low.c);assert.equal(step.x,standing.x);
    const [,snapshot]=await connect(wireProfile(all[5]));
    assert.deepEqual(networkProfile(snapshot.peers[1].profile),projected(extra));
    const chat=type(b,'chat');a.send(JSON.stringify({t:'chat',text:'操场见'}));
    assert.equal((await chat).text,'操场见');
    const left=type(a,'leave');b.close();assert.equal((await left).id,hello.id);
    console.log(isLegacy?'Original':patched?'Patched copy':'Enhanced','relay OK: join / look / pose / snapshot / chat / leave');
  }finally{
    sockets.forEach(ws=>ws.terminate());
    child.kill();
  }
}
await relay(true);
await relay(false);
if(process.argv.includes('--patch')){
  const dir=resolve('optional');
  mkdirSync(dir,{recursive:true});
  if(history){
    const patch=git('diff','--no-color','--no-ext-diff',base,'--','walk/profile.js','walk/protocol.js','server/campus.mjs');
    writeFileSync(join(dir,'portrait-relay.patch'),patch);
  }
  const apply=(...flags)=>execFileSync('git',['-c','safe.directory='+legacy.replaceAll('\\','/'),'apply',...flags,join(dir,'portrait-relay.patch')],{cwd:legacy,windowsHide:true});
  apply('--check');apply();
  for(const name of modules){
    const read=file=>readFileSync(file,'utf8').replaceAll('\r\n','\n');
    assert.ok(read(join(legacy,name))===read(name),'Patch output differs in '+name);
  }
  await relay(false,true);
  console.log('Checked optional relay patch against',base);
}
