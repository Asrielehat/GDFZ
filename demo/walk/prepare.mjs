import {existsSync as has,mkdirSync,writeFileSync as write,readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
// The original release embeds the base scene and its unminified polygon arrays.
// Parse data only; never execute the reference bundle. Preserve fresh Blender exports.
const target='.work';
mkdirSync(target,{recursive:true});
if(!has(target+'/campus.glb')||!has(target+'/layout.json')){
  const html=read('../GDFZ_walk.html','utf8');
  const model=html.match(/id="model">([a-zA-Z0-9+/=]+)<\/script>/)?.[1];
  const raw=html.match(/\{boundary:\[\[.*?entrances:\[\[.*?\]\]\}/)?.[0];
  if(!model||!raw)throw Error('Expected the original GDFZ reference page.');
  const glb=gunzipSync(Buffer.from(model,'base64'));
  const obj=JSON.parse(raw.replace(/([,{])(\w+):/g,'$1"$2":').replace(/([[,:\-])\.(\d+)/g,'$10.$2')
    .replace(/!0/g,'true').replace(/!1/g,'false').replace(/\\x([a-f0-9]{2})/gi,'\\u00$1'));
  if(glb.toString('ascii',0,4)!=='glTF'||obj.surfaces.length!==2731||obj.volumes.length!==2129)
    throw Error('Base data do not match the campus overlay revision.');
  if(!has(target+'/campus.glb'))write(target+'/campus.glb',glb);
  if(!has(target+'/layout.json'))write(target+'/layout.json',JSON.stringify(obj));
  console.log('Restored local campus mesh and collision data.');
}
