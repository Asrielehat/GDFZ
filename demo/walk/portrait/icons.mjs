// Render the actual hair geometry and uniform mesh from an offline WebGL scene.
import {writeFileSync} from 'node:fs';
import {build} from 'esbuild';
import {launch} from '../../qa/browser.mjs';
const bundle=await build({write:false,target:'es2022',format:'iife',bundle:true,
  stdin:{resolveDir:process.cwd(),contents:`
  import * as T from 'three';
  import {options,presets} from './walk/profile.js';
  import {portrait} from './walk/portrait/model.js';
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.055,22);
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  const key=new T.DirectionalLight(0xffeee3,1.72),rim=new T.DirectionalLight(0xb4dbff,2.38);
  key.position.set(3,4,5);rim.position.set(-2,3,-4);
  scene.add(new T.HemisphereLight(0xfffeff,0xffe8da,1.83),key,rim);
  const render=(field,i)=>{
    const head=field==='hair';
    const boy=[0,1,5,6,14].includes(i);
    const p=head?{...presets[boy?1:4],hair:i,outfit:0,specs:0,trim:0,bag:0,color:0}
      :{...presets[i===4?4:1],outfit:i,specs:0,trim:0,bag:0};
    const student=portrait(p);scene.add(student.body);
    const angle=head?([3,4,9,11].includes(i)?-1.09:i===10?-.13:-.39):-.13;
    student.body.rotation.y=Math.PI+angle;
    if(!head)student.body.traverse(o=>{if(o.isMesh&&!['Top','Bottom','Pleats'].includes(o.name))o.visible=false});
    const focus=head?student.eyeY-.047:student.height*.461;
    const size=head?(boy?.331:[3,4,9,11].includes(i)?.322:.281):.701;
    renderer.setSize(152,152,false);
    Object.assign(camera,{top:size,bottom:-size,left:-size,right:size});
    camera.position.set(0,focus+.154,5);camera.lookAt(0,focus,0);camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    const url=renderer.domElement.toDataURL('image/webp',.945);
    student.dispose();
    return url;
  };
  window.make=()=>Object.fromEntries(['hair','outfit'].map(key=>[key,options[key].map((_,i)=>render(key,i))]));
  `}});
const browser=await launch();
try{
  const p=await browser.newPage({offline:true});
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({content:bundle.outputFiles[0].text});
  const result=await p.evaluate(()=>window.make());
  writeFileSync('walk/portrait/wardrobe-icons.js','// Generated locally by node walk/portrait/icons.mjs\nexport const icons='+JSON.stringify(result,null,2)+';\n');
  console.log(result.hair.length,'hairstyles',result.outfit.length,'outfits');
}finally{await browser.close()}
