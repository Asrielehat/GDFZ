import './prepare.mjs';
import {build} from 'esbuild';
import {readFileSync as read, writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';

const result = await build({
  entryPoints:['walk/app.js'], write:false, bundle:true, minify:true, format:'iife',
  legalComments:'inline', target:'es2022'
});
const html = read('walk/shell.html','utf8')
  .replace('/*emblem*/',read('walk/badge.png').toString('base64'))
  .replace('<!--studio-->',()=>read('walk/studio.html','utf8'))
  .replace('/*studio*/',()=>read('walk/studio.css','utf8'))
  .replace('/*demo-css*/',()=>read('walk/demo.css','utf8')+'\n'+read('walk/atlas.css','utf8'))
  .replace('<!--demo-->',()=>read('walk/demo.html','utf8'))
  .replace('<!--license-->',()=> '<!-- Three.js\n'+read('../node_modules/three/LICENSE','utf8')+' -->')
  .replace('/*campus*/',()=>gzipSync(read('.work/campus.glb')).toString('base64'))
  .replace('/*bundle*/',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
writeFileSync('GDFZ_walk.html', html);
console.log('GDFZ_walk.html', (Buffer.byteLength(html)/1048576).toFixed(2),'MiB');
