// Measure presented updates in a real browser while orbiting. An offline
// stationary view intentionally sleeps between blinks and is not a benchmark.
import {launch,openFile,ready,nextFrame,go,graphics} from './browser.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const args=Object.fromEntries(process.argv.slice(2).map(a=>a.replace(/^--/,'').split('=')));
const size=(args.size||'1440x900').split('x').map(Number),duration=+(args.ms||4300);
const file=args.label||'current';
const walking=args.walk==='1';
if(!/^[a-zA-Z0-9_-]+$/.test(file))throw Error('bad performance report name');
mkdirSync('.work/performance',{recursive:true});
const browser=await launch();
try{
  const start=performance.now();
  const p=await openFile(browser,'GDFZ_walk.html',...size,()=>{
    localStorage.setItem('gdfz.notice.v1','2026-12-22-noticebox');
    location.hash='measure';
  });
  await ready(p);await p.waitForSelector('#studio[open]');
  const result={browser:browser.version(),viewport:size,driver:await graphics(p),ms:duration,action:walking?'walk':'turn',
    startupMs:Math.round(performance.now()-start),sites:[]};
  const persona=Number(args.persona||5);
  assert(Number.isInteger(persona)&&persona>=0&&persona<=7);
  const button=p.locator('#personas button').nth(persona);
  await button.click();
  result.persona=persona;
  await p.click('#save');await nextFrame(p,8);
  for(const quality of [0,1,2]){
    await p.click('#visual-toggle');
    const option=p.locator('#qualities button').nth(quality);
    await option.click();await p.click('#visual-close');
    const {width,height}=await graphics(p);
    for(const site of (args.sites?args.sites.split(','):['国医西路正门','圆广场','一楼餐厅'])){
      await go(p,site);await nextFrame(p,6);
      // Warm shadows and all camera quadrants before beginning the test.
      await p.keyboard.down('ArrowRight');await p.waitForTimeout(3390);
      if(walking){
        await p.keyboard.up('ArrowRight');
        await go(p,site);await nextFrame(p,4);
        await p.keyboard.down('w');
      }
      const run=await p.evaluate(async duration=>{
        const d=document.getElementById('view').dataset;
        const samples=[],tri=[],draw=[],begin=performance.now();
        const start=d.pose.split(',').map(Number);
        let last=+d.drawTime;
        while(performance.now()-begin<duration){
          await new Promise(requestAnimationFrame);
          const now=+d.drawTime;
          if(now<=last)continue;
          samples.push(now-last);last=now;tri.push(+d.triangles);draw.push(+d.calls);
        }
        samples.sort((a,b)=>a-b);
        const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
        const end=d.pose.split(',').map(Number);
        return {frames:samples.length,fps:+(1000/mean(samples)).toFixed(1),
          metres:+Math.hypot(start[0]-end[0],start[1]-end[1]).toFixed(2),
          medianMs:+samples[samples.length>>1].toFixed(2),p95ms:+samples[Math.floor(samples.length*.95)].toFixed(2),
          avgCalls:Math.round(mean(draw)),avgTriangles:Math.round(mean(tri)),peakTriangles:Math.max(...tri)};
      },duration);
      await p.keyboard.up(walking?'w':'ArrowRight');
      console.log(site,quality,width,height,run.fps,run.p95ms,run.avgCalls,run.avgTriangles,run.metres);
      if(walking)assert(run.metres>1,'movement blocked during the walking test');
      assert(run.frames>3&&run.avgCalls>2&&run.avgTriangles>12000);
      result.sites.push({quality,site,width,height,...run});
      writeFileSync('.work/performance/'+file+'.json',JSON.stringify(result,null,2)+'\n');
    }
  }
  assert.deepEqual(p.errors,[]);console.log(result.driver);
}finally{await browser.close()}
