import {mkdirSync,writeFileSync} from 'node:fs';
import {portraitDefaults,options,presets,presetNames} from '../profile.js';
import {exportStudent} from './glb.js';

// Only needed to assemble binary chunks in Node. There are no textures.
globalThis.FileReader??=class {
  async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.()}
};
const out='.work/portrait';
mkdirSync(out,{recursive:true});
const requests=[];
if(process.argv.includes('--all'))options.outfit.forEach((name,outfit)=>{
  requests.push(['student-'+outfit,{...portraitDefaults,outfit}]);
});
if(process.argv.includes('--presets'))presets.slice(1).forEach((p,i)=>requests.push(['preset-'+(i+1),p]));
if(process.argv.includes('--cast')){
  const list=presets.slice(1).map((p,i)=>({
    id:i+1,name:presetNames[i+1],active:p.outfit,
    variants:options.outfit.map((label,outfit)=>{
      const stem='cast-'+(i+1)+'-'+outfit;
      requests.push([stem,{...p,outfit}]);
      return {label,stem};
    })
  }));
  writeFileSync(out+'/cast.json',JSON.stringify(list,null,2));
}
if(!requests.length)requests.push(['student-0',portraitDefaults]);
for(const [id,profile] of requests){
  const blob=Buffer.from(await exportStudent(profile));
  const file=out+'/'+id+'.glb';
  writeFileSync(file,blob);
  const doc=JSON.parse(blob.toString('utf8',20,20+blob.readUInt32LE(12)));
  console.log(file,blob.length,'bytes',doc.meshes.length,'meshes',doc.skins.length,'skin',
    doc.meshes.reduce((sum,m)=>sum+doc.accessors[m.primitives[0].indices].count/3,0),'triangles');
}
