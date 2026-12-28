import * as T from 'three';
import {student} from '../avatar.js';
import {presets,options,details,presetNames,customize} from '../profile.js';
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.02,15);
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
const key=new T.DirectionalLight(0xffefe6,1.96);
key.position.set(-2.7,4.8,4);
const rim=new T.DirectionalLight(0xdceeff,2.26);rim.position.set(2.75,3,-4);
const fill=new T.DirectionalLight(0xe0ebff,.78);fill.position.set(3.4,1,3);
scene.add(new T.HemisphereLight(0xfffeff,0xffebdf,1.30),key,rim,fill);
const out={};
function draw(p,w,h,az=0,focus='head',phase=0,elev=0){
  const avatar=student(p);
  scene.add(avatar.body);
  avatar.body.rotation.y=Math.PI+az*Math.PI/180;
  if(phase){
    const args=Array.isArray(phase)?phase:[phase,7.6];
    if(avatar.rig)avatar.rig.sample(...args);
    else avatar.pose(args[1],args[0]/(7+args[1]*.86),args[2],args[3],args[4],args[6]);
  }
  const head=focus==='head',entire=focus==='full';
  const collar=focus==='collar';
  const center=collar?avatar.eyeY-.121-(phase?.[6]??0)*avatar.crouchDrop:
    head?(avatar.focusY??1.57):entire?(avatar.height??1.84)*.5:focus[0];
  const half=collar?.29:head?(p.portrait?.31:.35):entire?1.00:focus[1];
  renderer.setSize(w,h,false);
  Object.assign(camera,{left:-half*w/h,right:half*w/h,bottom:-half,top:half});
  const shift=Array.isArray(focus)?focus[2]??0:0;
  camera.position.set(shift,center+elev,4);camera.lookAt(shift,center,0);
  camera.updateProjectionMatrix();
  renderer.render(scene,camera);
  avatar.dispose();
  return renderer.domElement;
}
function panel(name,items,cols,w,h){
  const target=document.createElement('canvas'),g=target.getContext('2d');
  target.width=w*cols;target.height=(h+38)*Math.ceil(items.length/cols);
  g.fillStyle='#f3f6fa';g.fillRect(0,0,target.width,target.height);
  items.forEach(([label,...entry],i)=>{
    const x=w*(i%cols),y=Math.floor(i/cols)*(h+38);
    const bg=g.createLinearGradient(x,y,x,y+h);
    bg.addColorStop(0,'#d8e5ee');bg.addColorStop(1,'#f5f7fa');
    g.fillStyle=bg;g.fillRect(x,y,w,h);
    const [p,...args]=entry;
    g.drawImage(draw(p,w,h,...args),x,y);
    g.fillStyle='#233d61';g.textAlign='center';g.font='bold 18px "Microsoft YaHei"';
    g.fillText(label,x+w*.5,y+h+23);
  });
  out[name]=target.toDataURL();
}
window.contact=task=>{
  for(const k in out)delete out[k];
  const all=presets.slice(1);
  if(task==='limits'){
    for(const [outfit,sign] of [[5,1],[2,-1],[4,1]]){
      const views=[[0,0],[-79,0],[0,1],[-84,1]];
      const frames=views.flatMap(([angle,low])=>all.map((p,index)=>{
        const next={...p,height:sign<0?150:188,build:sign<0?3:4,outfit,cheekWidth:10*sign,
          chinLength:10*sign,forehead:-10*sign,bag:4,pack:1};
        return [presetNames[index+1]+'  '+(low?'俯':'立')+' '+angle,next,angle,'collar',
          [1.57,low?1.52:0,false,0,0,sign,low]];
      }));
      panel(task+'-'+outfit,frames,7,300,328);
    }
  }
  if(task==='rise'){
    const levels=[0,.08,.19,.43,.69,.9,1];
    for(const speed of [0,1.52]){
      const frames=[1,4,6].flatMap(i=>levels.map(depth=>[
        presetNames[i]+'  '+depth,presets[i],-72,[.86,.942],[1.57,speed,false,0,0,.57,depth]
      ]));
      panel(speed?'rise-walk':'rise',frames,7,314,577);
    }
  }
  if(task==='layers'){
    for(const [name,phase] of [['stand',0],['backpack',[1.57,8]],['bend',[1.57,1.52,false,0,0,0,1]]]){
      const cases=[7,9,10,11,13].flatMap(hair=>[-38,-90,-148,164].map(angle=>{
        const p={...presets[6],hair,pack:1,bag:4,build:4,outfit:5};
        return [options.hair[hair]+'  '+angle,p,angle,name==='bend'?[.825,.447]:[1.262,.45],phase];
      }));
      panel(task+'-'+name,cases,4,414,443);
    }
  }
  if(task==='hem'){
    for(const [piece,outfit] of [['summer',1],['gown',4],['winter',5]]){
      const frames=[0,-52,-85,142,180].flatMap(angle=>Array.from({length:6},(_,i)=>{
        const phase=i*Math.PI/3;
        return [i+'  '+angle,{...presets[4],outfit},angle,[.665,.36],[phase,8]];
      }));
      panel(task+'-'+piece,frames,6,333,374);
    }
  }
  if(task==='gait'){
    const phase=Array.from({length:8},(_,i)=>Math.PI*(i-2)/4);
    for(const [name,speed,crouch] of [['walk',3.9,0],['run',8,0],['duck',1.52,1]]){
      const frames=[1,4,6].flatMap(id=>phase.map((t,i)=>[
        presetNames[id]+' · '+i,presets[id],-90,crouch?[.64,.74]:[.89,.97],
        [t,speed,false,0,0,0,crouch]
      ]));
      panel(task+'-'+name,frames,phase.length,298,460);
    }
  }
  if(task==='fall'){
    for(const [label,speed,crouch] of [['stand',0,0],['dash',8,0],['low',1.52,1]]){
      const entries=[7,10,3,9,11,13].flatMap(hair=>[0,-54,-90,-135,180].map((angle,i)=>{
        const p={...presets[hair===10?7:hair===7?4:6],hair,bag:hair===10?4:0};
        return [options.hair[hair]+'  '+angle,p,angle,crouch?[.84,.403]:[1.29,.443],
          [(1+(i%2)*2)*Math.PI/2,speed,false,0,0,0,crouch]];
      }));
      panel(task+'-'+label,entries,5,399,430);
    }
  }
  if(task==='waist'){
    const entries=[1,0,2].flatMap(outfit=>[0,-30,-90,180].map(angle=>[
      options.outfit[outfit]+' '+angle,{...presets[1],outfit},angle,[.746,.226]
    ]));
    panel(task,entries,4,390,345);
  }
  if(task==='shorts'){
    const boys=presets[1],girls=presets[6];
    for(const [key,p] of [['shorts-boys',boys],['shorts-girls',girls]]){
      const angles=[0,-41,-90,-150,180];
      const cases=[
        ['站立',0,[.664,.337]],['走路',[1.58,3.9],[.65,.373]],
        ['蹲下',[0,0,false,0,0,0,1],[.371,.375]],['蹲走',[1.57,2.1,false,0,0,0,1],[.379,.398]],
        ['跳跃',[0,0,true,0],[.688,.408]]
      ];
      panel(key,cases.flatMap(([name,phase,crop])=>angles.map(angle=>[
        name+' '+angle+'°',{...p,outfit:1,bag:0},angle,crop,phase
      ])),5,345,373);
    }
  }
  if(task==='before-fit'||task==='after-fit'){
    const team=all.map((p,i)=>({...p,look:i<3?2:p.look}));
    for(const [label,outfit] of [['preset',-1],['shorts',1],['trousers',0]]){
      const clothed=team.map(p=>outfit<0?p:{...p,outfit,bag:0,shoe:0,trim:0});
      const views=[0,-90,180];
      panel(task+'-'+label,views.flatMap(angle=>clothed.map((p,i)=>[
        presetNames[i+1]+'  '+angle+'°',p,angle,'full'
      ])),7,310,718);
    }
  }
  if(task==='cast'){
    const team=all.map((p,i)=>i<3?{...p,look:2}:p);
    const names=team.map((p,i)=>presetNames[i+1]);
    panel('cast',team.map((p,i)=>[names[i],p,0,'full']),7,312,736);
    panel('cast-angle',[0,-50,-90,180].flatMap(turn=>team.map((p,i)=>[
      names[i]+'  '+turn+'°',p,turn,'head'])),7,325,334);
    panel('cast-compare',[0,1,2].flatMap(look=>team.slice(0,3).flatMap((p,i)=>[0,-48].map(turn=>[
      details.look[look]+'  '+names[i],{...p,look},turn,'full']))),6,300,690);
  }
  if(task==='cycle'){
    for(const [name,s,fly] of [['walk',3.9,0],['run',8,0],['jump',0,1]]){
      const angles=[0,-37,-90,156,180];
      const cases=[1,3,4,6,7];
      const capture=cases.flatMap(n=>angles.map((angle,i)=>{
        const phase=fly?[0,0,true,(i%2)*2]:[(i%3)*1.57+1.57,s];
        return [presetNames[n]+'  '+angle+'°',presets[n],angle,'full',phase];
      }));
      panel('cycle-'+name,capture,5,316,560);
    }
  }
  if(task==='girls'){
    const girls=all.slice(3);
    for(const focus of ['face','shape','uniform']){
      const angles=focus==='shape'?[0,-32,-90,180]:[0,-27,-90];
      const capture=angles.flatMap(turn=>girls.map((p,i)=>{
        const h=customize(p).height/188;
        const crop=focus==='shape'?'full':focus==='face'?[1.609*h,.309*h]:[1.286*h,.397*h];
        return [presetNames[i+4]+'  '+turn+'°',p,turn,crop];
      }));
      panel('girls-'+focus,capture,4,438,focus==='shape'?840:490);
    }
  }
  if(task==='cloth'){
    const looks=[0,.25,.5,.75,1];
    const angles=[0,-38,-90,-155,180];
    for(const gait of [false,true]){
      const entries=looks.flatMap(c=>angles.map(angle=>{
        const p=presets[4];
        const y=.586-.26*c;
        return ['蹲姿 '+c.toFixed(2)+' / '+angle,p,angle,[y,.365],[gait?1.57:0,gait?2.1:0,false,0,0,0,c]];
      }));
      panel(gait?'fabricwalk':'fabric',entries,5,350,397);
    }
  }
  if(task==='crouch'||task==='classic'){
    for(const wear of [false,true]){
      const angles=wear?[0,-40,-90,-153,180]:[0,-46,-90,128,180];
      const cases=task==='classic'?[0,4]:[1,3,4,6,7];
      const capture=cases.flatMap(j=>angles.map((turn,i)=>{
        const time=wear?(i%2?4.72:1.57):0;
        const p=task==='classic'?{...presets[0],outfit:j}:presets[j];
        return [presetNames[j]+'  '+turn+'°',p,turn,[.645,.72],[time,wear?2.1:0,false,0,0,0,1]];
      }));
      panel(task+(wear?'-walk':''),capture,5,375,500);
    }
  }
  if(task==='proportions'){
    const entries=[0,1].flatMap(proportion=>all.slice(3).flatMap((p,i)=>[0,-84].map(turn=>[
      presetNames[i+4]+'  '+(proportion?'新比例':'对照'),{...p,proportion},turn,'full'
    ])));
    panel(task,entries,8,272,650);
  }
  if(task==='styles'){
    const cases=all.filter((p,i)=>[0,1,2,3,4,5].includes(i));
    for(const [name,turn,focus] of [['styles',0,'head'],['turned',-45,'head'],['shapes',8,'full']]){
      panel(name,[0,1,2].flatMap(k=>cases.map((p,i)=>[
        'ABC'[k]+'   '+presetNames[i+1],{...p,design:k},turn,focus])),6,350,focus==='head'?332:635);
    }
  }
  if(task==='icons'){
    return presets.map((p,i)=>draw(p,160,160,(i%2?-.8:1)*8,'head').toDataURL('image/webp',.925));
  }
  if(task==='gallery'||task==='head'){
    const angles=task==='head'?[0]:[0,-47,-90,180];
    panel('heads',angles.flatMap(angle=>all.map((p,i)=>[presetNames[i+1]+'  '+angle+'°',p,angle,'head'])),7,350,365);
  }
  if(task==='gallery'||task==='full')panel('full',all.map((p,i)=>[presetNames[i+1],p,9,'full']),7,340,790);
  if(task==='hair'||task==='back'){
    const entries=options.hair.map((label,i)=>{
      const p={...presets[[3,1,5,6,4,2,3,4,5,6,7,4,5,4,3][i]],hair:i,bag:0,trim:0};
      return [i+' '+label,p,task==='hair'?-11:142,[customize(p).height/100-.302,.38]];
    });
    panel(task,entries,5,320,385);
  }
  if(task==='outfit'){
    const entries=[];
    for(const j of [0,1,2,3,4,5])for(const [angle,phase] of [[0,0],[180,0],[-50,1.4]]){
      const p={...presets[j===4?4:j+1],outfit:j,shoe:j,trim:j,bag:j,pack:j%3};
      entries.push([options.outfit[j]+'  '+angle,p,angle,'full',phase]);
    }
    panel('outfit',entries,3,410,760);
  }
  if(task==='arms'){
    panel('finger-c',[0,-40,-90,-131,161].map(t=>
      ['C  连续掌指  '+t+'°',presets[1],t,
        [.681,.117,.254*Math.cos(t*Math.PI/180)-.038*Math.sin(-t*Math.PI/180)]]),5,347,350);
    const outfit=[0,2,5];
    const pics=(label,turn,p)=>[label,p,turn,[1.013,.458]];
    panel('arms',outfit.flatMap(j=>[0,-40,-90,180].map(t=>
      pics(options.outfit[j]+'  '+t+'°',t,{...presets[1],outfit:j}))),4,470,578);
    panel('hands',outfit.flatMap(j=>[0,-40,-90,161].map(t=>
      [options.outfit[j]+'  '+t+'°',{...presets[1],outfit:j},t,[.734,.161,.257*Math.cos(t*Math.PI/180)-.038*Math.sin(-t*Math.PI/180)]])),4,420,391);
    const poses=[['行走',0,[1.58,3.9]],['行走',-87,[4.67,3.9]],
      ['跑步',-35,[1.58,8]],['跑步',-90,[4.74,8]],['跳跃',-18,[0,0,true,.05]]];
    panel('motion',outfit.flatMap(j=>poses.map(([name,t,phase])=>
      [options.outfit[j]+'  '+name,{...presets[1],outfit:j},t,[1.018,.603],phase])),5,416,450);
  }
  if(task==='accessories'){
    panel('footwear',details.shoe.flatMap((label,i)=>[0,65].map(a=>[label,{...presets[6],shoe:i},a,[.146,.174],0,.4])),2,480,260);
    panel('bags',details.pack.flatMap((label,i)=>[10,160,270].map(a=>[label,{...presets[1],bag:i+1,pack:i},a,[1.12,.44]])),3,420,370);
    panel('extras',details.trim.map((label,i)=>[label,{...presets[6],trim:i},-20,[1.34,.44]]),3,340,390);
  }
  if(task==='expressions'){
    panel('expressions',[0,1].flatMap(v=>all.map((p,i)=>[presetNames[i+1],{...p,blink:v,smile:v},-.5,'head'])),7,350,365);
  }
  return out;
};
