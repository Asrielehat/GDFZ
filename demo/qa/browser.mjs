import {chromium} from 'playwright-core';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
export async function launch(){
  const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(x=>x&&existsSync(x));
  return chromium.launch({executablePath,headless:true,args:['--enable-gpu','--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-background-networking']});
}
export async function openFile(browser,path='GDFZ_walk.html',width=1440,height=900,setup=undefined){
  const page=await browser.newPage({viewport:{width,height},offline:true});
  page.errors=[];page.on('pageerror',e=>{page.errors.push(e.message);console.error(e)});
  page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,360));page.errors.push(m.text().slice(0,260))}});
  page.setDefaultTimeout(35000);
  if(setup)await page.addInitScript(setup);
  await page.goto(pathToFileURL(resolve(path)).href);
  return page;
}
export const ready=page=>page.waitForSelector('#label[hidden]',{state:'attached'});
export const nextFrame=(page,n=3)=>page.evaluate(async count=>{
  while(count-->0)await new Promise(requestAnimationFrame);
},n);
export async function go(page,title){
  await page.keyboard.press('m');
  const b=page.locator('[data-place="'+title+'"]').first();
  await b.click();
  await page.waitForSelector('#atlas',{state:'hidden'});
  await page.mouse.move(2,2);
  await nextFrame(page);
}
export function graphics(page){
  return page.locator('#view').evaluate(canvas=>{
    const gl=canvas.getContext('webgl2'),dbg=gl.getExtension('WEBGL_debug_renderer_info');
    return {device:dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
      width:gl.drawingBufferWidth,height:gl.drawingBufferHeight};
  });
}
