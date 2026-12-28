import {Scene} from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {portrait} from './model.js';

export async function exportStudent(profile){
  // Use an independent bind pose. Exporting while running must not bake the
  // current step or the campus heading into the file.
  const {rig,dispose}=portrait(profile);
  const {root,clips}=rig;
  const scene=new Scene();
  scene.name=root.name;
  try{
    const animations=clips();
    rig.bindPose();
    // Keep skinned nodes at scene level. Only the joints transform them.
    scene.add(...root.children);
    scene.updateMatrixWorld(true);
    const writer=new GLTFExporter();
    // All parts have the same skeleton and an identity bind matrix. Keep one
    // glTF skin instead of emitting duplicate inverse-bind accessors per part.
    writer.register(io=>({
      writeNode(ob,node){
        if(!ob.isSkinnedMesh)return;
        if(io.skins.length>1){
          if(io.skins.pop()!==ob)throw Error('Unexpected glTF skin order');
          node.skin=0;
        }
      }
    }));
    return await writer.parseAsync(scene,{binary:true,animations,trs:true});
  }finally{
    root.add(...scene.children);dispose();
  }
}
