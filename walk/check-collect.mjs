import assert from 'node:assert/strict';import {stops,peakLayout,peakFrames} from './world-v34-peak.js';
import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking','--disable-crash-reporter']});
const page=await browser.newPage({viewport:process.argv.includes('--mobile')?{width:390,height:820}:{width:1024,height:620},hasTouch:process.argv.includes('--mobile'),offline:false});
const errors=[];
page.on('console',m=>{if(m.type()==='error'&&!/ERR_INTERNET_DISCONNECTED/.test(m.text()))errors.push(m.text().slice(0,480))});
page.on('pageerror',e=>{console.error(e.message.slice(0,180));errors.push(e.message)});
page.setDefaultTimeout(16000);

import {spots} from './phone-spots.js';
const here='http://127.0.0.1:8937/?debug';
async function enter(p,n){
 await p.goto(here);
 await p.fill('#nickname',n);await p.click('#save');await p.click('#notice-ok');
 await p.waitForSelector('#view[data-player-x]');
 await p.waitForFunction(()=>window.__gdfz);
}
const near=[[146.5,-11.3],[138.5,-7],[170.5,-7.2],[176.8,-38.6],[141.6,-43],[167.5,-42.8],[142.5,-9.2],[171.5,-40.8],[155.6,-9.36],[158.5,-40.64],[167.51,-19.5],[166.4,-28.8],[154.75,-23],[145.2,-27],[151,-9]];
async function go(p,i){
 await p.evaluate(([x,y])=>Object.assign(window.__gdfz.player,{x,y,z:.115,air:false}),near[i]);
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
}
try{
 await enter(page,'榕树');
 await page.click('#badgeOpen');assert.equal(await page.locator('#badgeItems [data-wear]').count(),0);await page.keyboard.press('Escape');
 for(let i=0;i<spots.length;i++){
   await go(page,i);
   if(!await page.isVisible('#confiscate')){console.log('blocked',i,await page.evaluate(()=>window.__gdfz.player));continue}
   if(i===0)await page.click('#confiscate');else await page.keyboard.press('e');
   assert.equal(await page.evaluate(id=>localStorage.getItem('gdfz.phone.v1.'+id),spots[i][0]),'1','phone '+i);
   if(i===1){
    await page.reload();await page.waitForSelector('#view[data-player-x]');await go(page,0);assert(!await page.isVisible('#confiscate'));console.log('reload passed')
   }
 }
 console.log('collected',await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('gdfz.phone')).length));
 await page.waitForSelector('#tags .self-name[data-title="德育主任"]',{timeout:3500});
 const peer=await browser.newPage({viewport:{width:720,height:480},hasTouch:true});
 await enter(peer,'小河');await go(peer,0);assert(await peer.isVisible('#confiscate'));await peer.tap('#confiscate');
 await go(peer,14);await peer.waitForTimeout(900);
 await peer.waitForSelector('#tags span[data-title="德育主任"]:not(.self-name)',{state:'attached',timeout:5000});
 await page.click('#badgeOpen');await page.click('[data-wear="director"]');assert.equal(await page.textContent('[data-wear="director"]'),'佩戴');
 await page.keyboard.press('Escape');
 await peer.waitForSelector('#tags span[data-title="德育主任"]',{state:'detached',timeout:5000});
 assert.deepEqual(errors,[]);console.log('titles and independent saves passed');
}finally{await browser.close()}
