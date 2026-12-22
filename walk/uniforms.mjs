// Serialize the same meshes and joint pivots used in the editor for Blender.
import {mkdirSync,writeFileSync} from 'node:fs';
import {student} from './avatar.js';
import {initial,options} from './profile.js';

function exportNode(obj){
  const node={matrix:obj.matrix.toArray().map(n=>+n.toFixed(7))};
  if(obj.isMesh){
    const geom=obj.geometry;
    node.rgb=obj.material.color.toArray();
    node.vertices=Array.from(geom.attributes.position.array,v=>+v.toFixed(6));
    node.normals=Array.from(geom.attributes.normal.array,v=>+v.toFixed(6));
    if(geom.index)node.indices=Array.from(geom.index.array);
  }else node.children=obj.children.map(exportNode);
  return node;
}
const figures=options.outfit.map((name,outfit)=>{
  const model=student({...initial,outfit,hair:[1,3,0,2,4][outfit],
    skin:[1,0,2,1,0][outfit],color:[0,1,0,0,1][outfit],specs:outfit===3?1:0});
  model.body.updateMatrixWorld(true);
  const geometry=exportNode(model.body);
  model.dispose();
  return {name,geometry};
});
mkdirSync('.work',{recursive:true});
writeFileSync('.work/uniforms.json',JSON.stringify(figures));
