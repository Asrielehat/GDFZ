// Read the real orthographic matrices sent to WebGL. No production hooks
// and no overrides of wheel input, animation timing or camera transformations.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {launch,nextFrame,ready} from './browser.mjs';

const out='.work/cursor-zoom';
mkdirSync(out,{recursive:true});
const browser=await launch(),report=[];
async function test(studio,scale){
  const title=(studio?'studio':'preview')+'-'+scale,id=studio?'doll':'figure';
  const page=await browser.newPage({viewport:scale===1?{width:1536,height:938}:{width:1011,height:764},
    deviceScaleFactor:scale,offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,190))});
  await page.addInitScript(id=>{
    const gl=WebGL2RenderingContext.prototype;
    const original=gl.uniformMatrix4fv,locate=gl.getUniformLocation,projections=new WeakSet();
    gl.getUniformLocation=function(program,key){
      const handle=locate.apply(this,arguments);
      if(handle&&key==='projectionMatrix'&&this.canvas.id===id)projections.add(handle);
      return handle;
    };
    gl.uniformMatrix4fv=function(location,transpose,m){
      if(projections.has(location)&&m[15]===1&&!this.getParameter(this.FRAMEBUFFER_BINDING)){
        window.lastOrtho=[m[0],m[5],m[12],m[13]];
      }
      return original.apply(this,arguments);
    };
    window.wheelCounter=0;
    addEventListener('wheel',e=>{
      if(e.target.id!==id)return;
      window.wheelCounter++;window.lastEvent=[e.clientX,e.clientY,e.defaultPrevented];
    },{passive:true});
  },id);
  const url=pathToFileURL(resolve(studio?'GDFZ_walk.html':'character/preview.html')).href;
  await page.goto(url+(studio?'':'#1/face'));
  if(studio){await ready(page);await page.click('#focus-face')}
  const canvas=page.locator('#'+id),focus=page.locator(studio?'#focus-face':'#focus');
  await page.waitForFunction(()=>window.lastOrtho);
  await nextFrame(page,4);
  const read=()=>page.evaluate(()=>({m:window.lastOrtho,e:window.lastEvent,n:window.wheelCounter}));
  const shot=async k=>{
    if(scale===1)await page.screenshot({path:out+'/'+title+'-'+k+'.png'});
  };
  const center=async()=>{
    const {m}=await read();assert.ok(Math.hypot(m[2],m[3])<.00001,'stale offset '+m);
  };
  const box=await canvas.boundingBox();
  const aim=(a,b)=>page.mouse.move(Math.round(box.x+a*box.width),Math.round(box.y+b*box.height));
  const step=async(a,b,deltaY,kind)=>{
    await aim(a,b);
    const before=await read();
    await page.mouse.wheel(0,deltaY);
    await page.waitForFunction(n=>window.wheelCounter>n,before.n);
    await nextFrame(page,3);
    const {e:[px,py,blocked],m}=await read(),from=before.m;
    assert.ok(blocked);
    const x=(px-box.x)/box.width*2-1,y=1-(py-box.y)/box.height*2;
    const dx=((x-from[2])*m[0]/from[0]+m[2]-x)*box.width*.5;
    const dy=((y-from[3])*m[1]/from[1]+m[3]-y)*box.height*.5;
    const error=Math.hypot(dx,dy);
    assert.ok(error<.05,title+' '+kind+' cursor slip '+error+'px');
    if(kind==='capped')assert.deepEqual(m,from);
    else assert.ok(deltaY<0?m[0]>from[0]:m[0]<from[0]);
    report.push({view:title,kind,pointer:[px,py],deltaY,scale:+(m[0]/from[0]).toFixed(4),errorPx:+error.toFixed(6)});
  };
  await center();await shot('before');
  // Start at 1.28 in the showroom. Stay below its 2.3 cap for the
  // inverse-wheel test. The next sequence explicitly reaches both limits.
  await step(.709,.424,-546,'temple');await shot('temple');
  await step(.709,.424,546,'return');await center();
  await aim(.53,.46);await page.mouse.down();await page.mouse.move(box.x+box.width*.467,box.y+box.height*.526,{steps:4});await page.mouse.up();
  await step(.34,.584,-280,'turn');
  await step(.611,.393,-2980,'max');
  await step(.35,.38,-240,'capped');
  await step(.68,.519,416,'back');
  await step(.68,.519,2740,'min');
  await step(.4,.39,270,'capped');
  await focus.click();await nextFrame(page);await center();
  await focus.click();await nextFrame(page);await center();
  await step(.586,.38,-390,'after reset');
  await page.locator(studio?'#personas button':'#cast button').filter({hasText:'子墨'}).first().click();
  await nextFrame(page,4);await center();
  assert.deepEqual(errors,[]);
  console.log(title,'actual wheel inputs and resets OK');
  await page.close();
}
try{
  for(const scale of [1,2])for(const studio of [true,false])await test(studio,scale);
  writeFileSync(out+'/checks.json',JSON.stringify(report,null,2)+'\n');
  console.log(report.length,'wheel events, maximum drift',Math.max(...report.map(item=>item.errorPx)),'CSS px');
}finally{await browser.close()}
