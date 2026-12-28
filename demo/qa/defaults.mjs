// Defaults must be per persona. Check all live fields including the v1
// implicit preset, not just the selected card or the nickname.
import assert from 'node:assert/strict';
import {mkdirSync,copyFileSync} from 'node:fs';
import {launch,openFile,nextFrame,ready} from './browser.mjs';
import {presets,presetNames,customize,details,options,faceDials,profileFrom,storageKey} from '../walk/profile.js';
const dir='.work/restore';
mkdirSync(dir,{recursive:true});
const browser=await launch();
const fields=Object.keys({...details,...options}).filter(k=>k!=='specs');
const sliders=['height','grin',...Object.keys(faceDials)];
try{
  const page=await openFile(browser,'GDFZ_walk.html',1456,924);
  page.setDefaultTimeout(55000);
  const at=k=>page.locator('#'+k);
  const pick=(key,id)=>at(key).locator('button').nth(id).click();
  const undo=at('restore-persona');
  const shot=async key=>{
    await nextFrame(page,3);
    await page.screenshot({path:dir+'/'+key+'.png'});
  };
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);
  await ready(page);await at('studio').waitFor();
  const nickname='试衣同学';
  await at('nickname').fill(nickname);
  const read=()=>page.evaluate(([fields,sliders])=>{
    const el=k=>document.getElementById(k);
    const selected=k=>Array.from(el(k).children).findIndex(e=>e.getAttribute('aria-pressed')==='true');
    const id=selected('personas');
    const values={name:el('nickname').value,specs:Number(el('specs').checked)};
    if(id){values.portrait=1;values.preset=id}
    for(const key of fields){
      if(id||['outfit','hair','bag','color','skin'].includes(key))values[key]=selected(key);
    }
    if(id)for(const key of sliders)values[key]=Number(el(key).value);
    return values;
  },[fields,sliders]);
  for(const id of [1,2,3,4,5,6,7,0]){
    await pick('personas',id);
    await nextFrame(page);
    const base={...customize(presets[id]),name:nickname};
    assert.deepEqual(await read(),base);
    assert.ok(await undo.isDisabled());
    // Go through the public controls. Change several unambiguously
    // non-default parameters in addition to the random wardrobe.
    await at('shuffle').click();
    await pick('hair',base.hair===0?1:0);
    if(id){
      await at('height').fill('183');await at('grin').fill('67');
      if(!await page.locator('#fine-features').evaluate(e=>e.open))await page.click('#fine-features summary');
      await at('noseWidth').fill('6');
    }
    await nextFrame(page,3);
    const custom=await read();
    assert.notDeepEqual(custom,base);
    await pick('studio-links',0);await nextFrame(page,2);
    assert.ok(await undo.isEnabled());
    if(id===2)await shot('edited');
    await undo.click();await nextFrame(page);
    assert.equal(await undo.innerText(),'撤销恢复');
    assert.deepEqual(await read(),base);
    if(id===2){
      await shot('restored');
      await pick('personas',3);await pick('personas',2);await nextFrame(page);
      assert.equal(await undo.innerText(),'撤销恢复');
    }
    await undo.click();await nextFrame(page);
    assert.deepEqual(await read(),custom);
    await undo.click();await nextFrame(page);assert.deepEqual(await read(),base);
    assert.equal(await saved(),null);
    console.log('Restored and reversed all fields for',presetNames[id]);
  }
  await pick('personas',2);
  await at('save').click();await at('studio').waitFor({state:'hidden'});
  assert.deepEqual(await saved(),profileFrom({...presets[2],name:nickname}));
  await page.reload();await ready(page);await page.keyboard.press('Escape');await page.keyboard.press('p');
  await at('studio').waitFor();
  assert.deepEqual(await read(),{...customize(presets[2]),name:nickname});
  assert.ok(await undo.isDisabled());
  assert.deepEqual(page.errors,[]);
  await page.close();
  const preview=await openFile(browser,'character/preview.html',1380,930);
  const item=k=>preview.locator('#'+k);
  await preview.waitForSelector('#figure[data-ready=true]');
  await item('cast').locator('button').nth(0).click();
  await item('tabs').locator('button').nth(1).click();
  await item('height').fill('182');await nextFrame(preview);
  await item('pin').click();await item('reset').click();
  assert.equal(await item('height').inputValue(),'174');
  assert.equal(await item('reset').getAttribute('aria-label'),'撤销恢复');
  await item('reset').click();
  assert.equal(await item('height').inputValue(),'182');
  await item('reset').click();await item('pin').click();
  await preview.reload();
  await preview.waitForSelector('#figure[data-ready=true]');
  await item('cast').locator('button').nth(0).click();
  assert.equal(await item('height').inputValue(),'174');
  assert.deepEqual(preview.errors,[]);
  if(process.argv.includes('--publish'))for(const k of ['edited','restored'])
    copyFileSync(dir+'/'+k+'.png','character/views/defaults-'+k+'.png');
  console.log('Browser persistence, nickname and showroom reset / undo / pin OK');
}finally{await browser.close()}
