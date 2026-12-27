import {build} from 'esbuild';
import {readFileSync as read,mkdirSync,writeFileSync} from 'node:fs';
const js=await build({entryPoints:['walk/portrait/preview.js'],write:false,bundle:true,minify:true,
  format:'iife',legalComments:'inline',target:'es2022'});
const page=read('walk/portrait/preview.html','utf8')
  .replace('<!--license-->',()=>'<!-- Three.js\n'+read('../node_modules/three/LICENSE','utf8')+' -->')
  .replace('/*badge*/',()=>read('walk/badge.png').toString('base64'))
  .replace('/*styles*/',()=>read('walk/portrait/preview.css','utf8'))
  .replace('/*preview*/',()=>js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
mkdirSync('character',{recursive:true});
writeFileSync('character/preview.html',page);
console.log('character/preview.html',Buffer.byteLength(page),'bytes');
