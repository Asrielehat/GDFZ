import {build} from 'esbuild';
import {readFileSync as read, writeFileSync, mkdirSync, readdirSync, unlinkSync, statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync, brotliCompressSync, constants} from 'node:zlib';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const modelFile = process.argv[2] || 'model_detail/v32_mobile/campus.glb';
const result = await build({
  loader:{'.glb':'dataurl'},entryPoints: ['walk/app-v36-peak.js'], write: false, bundle: true, minify: true, format: 'iife',
  legalComments: 'inline', target: 'es2022',
  plugins: [{name:'v32-mobile', setup(build){
    build.onLoad({filter:/app-v36-peak\.js$/},({path})=>({contents:read(path,'utf8')
      .replace('2026-12-22-noticebox','v36-campus-explore')
      .replace('function showNotice(){','function showNotice(manual=false){')
      .replace('if(localStorage.getItem(noticeKey)','if(!manual && localStorage.getItem(noticeKey)')
      .replace('  notice.showModal();',"  notice.querySelector('details').open=false; notice.showModal(); notice.querySelector('.notice-box').scrollTop=0;")
      .replace("$('notice-ok').onclick","$('notice-open').onclick=()=>showNotice(true);\n  $('notice-ok').onclick")}));
    build.onResolve({filter:/world-v28-atrium\.js$/},()=>({path:resolve(root,'walk/world-v34-peak.js')}));
    build.onResolve({filter:/layout\.json$/},()=>({path:resolve(root,'model_detail/v34_peak/layout.json')}));
  }}]
});

// The release directory is separate from the offline preview and the v32 assets.
const outDir=resolve(root, 'model_detail/v36_hide/release');
const assets=resolve(outDir,'assets');
mkdirSync(assets,{recursive:true});
function hex(buffer){return createHash('sha256').update(buffer).digest('hex').slice(0,12)}
function writeAsset(base,ext,buffer){
  const hash=hex(buffer);
  const name=base+'.'+hash+'.'+ext;
  writeFileSync(resolve(assets,name),buffer);
  const result={name,bytes:buffer.length};
  if(buffer.length>4096){
    // The model is entropy-coded geometry; brotli recovers a surprising amount.
    // Both variants are written so the server can answer any Accept-Encoding.
    const br=brotliCompressSync(buffer,{params:{[constants.BROTLI_PARAM_QUALITY]:6,[constants.BROTLI_PARAM_SIZE_HINT]:buffer.length}});
    const gz=gzipSync(buffer,{level:9});
    if(br.length<buffer.length*.92){writeFileSync(resolve(assets,name+'.br'),br);result.br=br.length}
    if(gz.length<buffer.length*.92){writeFileSync(resolve(assets,name+'.gz'),gz);result.gz=gz.length}
  }
  return {...result,hash};
}


// Match Blender's relocated trees in the optimized campus. The updated trunk
// mesh is in peak.glb. Keep all optimized vertex buffers intact.
function adjustedCampus(file){
  const data=read(file),end=20+data.readUInt32LE(12);
  const json=JSON.parse(data.subarray(20,end));
  const {trees}=JSON.parse(read('model_detail/v34_peak/layout.json')).peak;
  let trunks=0,crowns=0;
  for(const n of json.nodes){
    if(n.name==='行道树 · 示意'){delete n.mesh;trunks++;continue}
    if(!n.translation||!/^行道树 · (树冠|细叶)|^V25 · 路边草丛/.test(n.name))continue;
    for(const [x,y,dx,dy] of trees){
      if(Math.hypot(n.translation[0]-x,-n.translation[2]-y)>=3.6)continue;
      n.translation[0]+=dx;n.translation[2]-=dy;
      if(n.name.includes('树冠'))crowns++;
      break;
    }
  }
  if(trunks!==1||crowns!==trees.length)throw Error('Unexpected campus tree layout');
  const body=Buffer.from(JSON.stringify(json)),pad=Buffer.alloc((4-body.length%4)%4,32);
  const out=Buffer.concat([data.subarray(0,20),body,pad,data.subarray(end)]);
  out.writeUInt32LE(out.length,8);out.writeUInt32LE(body.length+pad.length,12);
  return out;
}
const modelAsset=writeAsset('campus','glb',adjustedCampus(modelFile));
const peakAsset=writeAsset('peak','glb',read('model_detail/v34_peak/peak.glb'));
const appAsset=writeAsset('app','js',result.outputFiles[0].contents);
const [modelUrl,peakUrl,appUrl]=[modelAsset,peakAsset,appAsset].map(a=>'/assets/'+a.name);
const html=read('walk/shell.html','utf8')
  .replace('</header>','<div id="top-actions"><button type="button" id="notice-open" aria-haspopup="dialog" aria-controls="notice">公告</button><button type="button" id="feedback-btn" hidden aria-haspopup="dialog" aria-controls="feedback">反馈</button><button type="button" id="quality-btn" title="画质设置" aria-haspopup="dialog" aria-controls="quality">画质</button></div></header>')
  .replace('</style>',`
  #top-actions{position:absolute;top:calc(100% - 34px);left:30px;display:flex;gap:10px;pointer-events:none}
  #top-actions button{pointer-events:auto;background:#fffef6ed;color:#17374b;border-radius:24px;font-size:14px;font-weight:700;padding:9px 17px;box-shadow:0 2px 10px #18344922}
  #top-actions button:hover{background:#ffdf9d}
  #top-actions button[hidden]{display:none}
  #notice .notice-box{min-height:0;flex:0 1 auto}
  #notice .notice-heading{font-size:19px;margin-bottom:10px}
  #notice details{border-top:1px solid #ded6c4;padding-top:10px;margin-top:14px}
  #notice summary{font-size:14px;color:#275971;cursor:pointer;font-weight:700}
  @media(max-width:760px){#top-actions{left:14px;top:calc(100% - 24px);gap:8px}#top-actions button{padding:9px 14px;font-size:13px}}
  </style>`)
  .replace('<p class="notice-heading">界面怎么用</p>',()=>read('walk/notice-v36.html','utf8'))
  .replace('拖动画面，或用左右方向键转动镜头。滚轮可以拉近、拉远。','按 <kbd>C</kbd> 切换视角。第一人称下移动鼠标可连续转向，按 <kbd>Esc</kbd> 释放鼠标，点击画面重新锁定。第三人称下拖动转向，滚轮调整远近。')
  .replace('<p>脏话和敏感词不能发送，也不能用作昵称。</p>', '<p>脏话和敏感词不能发送，也不能用作昵称。</p></details>')
  .replace('<title>广附漫游 · 大学城校区</title>', '<title>广附漫游 · v36 · 大学城校区</title>')
  .replace('/*emblem*/', read('walk/badge.png').toString('base64'))
  .replace('<!--studio-->', () => read('walk/studio.html','utf8') + '<style>.location section:has(button:nth-child(5)){display:grid;grid-template-columns:repeat(4,1fr)}.location section:has(button:nth-child(5)) button{font-size:12px}.location section:has(button:nth-child(7)) button:nth-child(-n+4){grid-column:span 3}.location section:has(button:nth-child(7)){grid-template-columns:repeat(12,minmax(0,1fr));gap:4px}.location section:has(button:nth-child(7)) button{grid-column:span 3;padding-inline:2px}.location section:has(button:nth-child(6)):not(:has(button:nth-child(7))){grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}.location section:has(button:nth-child(6)) button{padding-inline:1px}#daytime-panel{position:fixed;right:20px;top:100px;z-index:9;background:#19313bdc;color:white;padding:10px 14px;border-radius:11px;font-size:13px;pointer-events:none}#daytime-label{font-weight:bold}@media(max-width:760px){#daytime-panel{right:10px;top:75px;padding:7px 9px}} #local-weather{font-size:12px;margin-top:3px}#weather-source{pointer-events:auto;color:#cae6f1;font-size:10px}@media(max-width:480px){header{padding:14px 12px 30px;gap:6px}.mark{width:30px;height:35px}nav{gap:5px}nav button{width:32px;height:32px}nav svg{width:18px;height:18px}h1{font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}header section{flex:1 1 auto;min-width:0}#online{position:absolute;left:14px;right:auto;top:calc(100% + 22px);margin:0;padding:9px 12px;font-size:13px;line-height:1.2;border-radius:24px}#admin-toggle{margin-right:0;padding:5px 8px;font-size:11px}} </style><aside id="daytime-panel"><div id="daytime-label">--:--</div><div id="local-weather"></div><a id="weather-source" hidden href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a></aside>')
  .replace('</aside>', () => '</aside>' + read('walk/quality.html','utf8') + read('walk/feedback.html','utf8'))
  .replace('/*studio*/', () => read('walk/studio.css','utf8'))
  .replace('<!--license-->', () => '<!-- Three.js\n' + read('node_modules/three/LICENSE','utf8') + ' -->')
  .replace('<script type="application/octet-stream" id="model">/*campus*/</script>', () => `<script>window.GDFZ_PEAK=${JSON.stringify(peakUrl)};window.GDFZ_MODEL=${JSON.stringify(modelUrl)};</script>`)
  .replace('<script>/*bundle*/</script>',()=>read('walk/peak-v35.html','utf8')+read('walk/explore.html','utf8')+`<script src="${appUrl}"></script>`);
const page='GDFZ_walk_v36_hide.html';
if(!html.includes(appUrl)||!html.includes(peakUrl)||!html.includes(modelUrl)||html.length>1000000)throw Error('Bad release HTML');
writeFileSync(resolve(outDir,page),html);
writeFileSync(resolve(assets,'manifest.json'),JSON.stringify({
  page,model:modelUrl,modelHash:modelAsset.hash,modelBytes:modelAsset.bytes,
  peak:peakUrl,peakHash:peakAsset.hash,peakBytes:peakAsset.bytes,
  app:appUrl,appHash:appAsset.hash,appBytes:appAsset.bytes,
  pageBytes:Buffer.byteLength(html)
},null,2));
const files=[page,'assets/manifest.json'];
for(const asset of [modelAsset,peakAsset,appAsset]){
  for(const ext of ['',...asset.br?['.br']:[],...asset.gz?['.gz']:[]])files.push('assets/'+asset.name+ext)
}
writeFileSync(resolve(outDir,'files.txt'),files.join('\n')+'\n');
console.log({page,appAsset,modelAsset,peakAsset});