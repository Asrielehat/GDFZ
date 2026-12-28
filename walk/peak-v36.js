import {earn,answers} from './badges-v36.js';
import {peakLayout,peakFrames,stops} from './world-v34-peak.js';
const {routes,walls,tower:X,face}=peakLayout;
const spots=[['训练壁',walls[0],239.62],['竞速壁',walls[1],239.62],['高空拓展',X+6,228],['地球仪',-224,224],['等高线',-229,220],['日晷',-219,220]];
const puzzles=[
 ['广州在赤道的哪一侧？',['北侧','南侧'],0,'广州在北纬 23° 附近。'],
 ['同一张地形图上，陡坡的等高线更密集还是更稀疏？',['稀疏','密集'],1,'等高距相同时，坡越陡，线越密。'],
 ['日晷依靠什么表示时间？',['风向','气温','日影'],2,'地球自转使晷针的影子随时间移动。']
];
const dirs=['←','↑','→'],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
export function createPeak(player,clear,reset){
 // Course physics uses local coordinates. Publish world coordinates to the rest of the campus.
 const p={};
 const frameFor=k=>peakFrames[k<2?0:k===2?1:2];
 function sync(){
   const [x,y]=frameFor(id).world(p.x,p.y);
   Object.assign(player,{...p,x,y});
 }
 const box=document.getElementById('peak'),[title,sub,bar,hint,actions]=box.children;
 let buffered=null,id=-1,mode='',stage='',elapsed=0,penalty=0,step=0,phase=0,from=0,to=0,side=0,air=0,checkpoint=232,offset=0,feedback=0,lock=0,won=false,home=null;
 const solved=new Set(answers());
 // Blender cap slab and raised front fascia in the wall's local frame.
 const deck=()=> (id===0?9.6:14.4)+.24;
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 function mantle(dt){
   phase=Math.min(1,phase+dt/2.16);
   const pull=ease(phase/.57),over=ease((phase-.48)/.27),down=ease((phase-.64)/.16);
   p.z=lerp(from,deck()+.69,pull)-.69*down;
   p.y=face-.43-.52*ease(phase/.21)+1.8*over;
   p.landing=phase>.79?Math.max(0,.14-(phase-.79)*2.16):0;
   if(phase>=1){p.z=deck();set('summit');finish()}
 }
 function onDeck(dt,dx,dy,yaw){
   const a=yaw+frameFor(id).a,s=Math.sin(a),c=Math.cos(a);
   const stride=2.45*dt/Math.max(1,Math.hypot(dx,dy));
   p.x=clamp(p.x+(dx*c+dy*s)*stride,walls[id]-3.32,walls[id]+3.32);
   p.y=clamp(p.y+(dy*c-dx*s)*stride,244.99,246.64);
   sync();
 }
 function panel(name,line,buttons,arrows=false){
   box.hidden=false;title.textContent=name;sub.textContent='';hint.textContent=line;bar.hidden=true;
   actions.className=arrows?'arrows':'';
   actions.replaceChildren(...buttons.map(([text,func])=>{const b=document.createElement('button');b.textContent=text;b.onclick=()=>{b.blur();func()};return b}));
 }
 function info(line,t,ratio){
   if(hint.textContent!==line)hint.textContent=line;
   if(sub.textContent!==t)sub.textContent=t;
   bar.hidden=false;bar.value=clamp(ratio,0,1);
 }
 function set(m){mode=m;if(m)document.body.dataset.peak=m;else delete document.body.dataset.peak}
 function cancel(){set('');box.hidden=true;id=-1;stage='';won=false;clear()}
 function exit(){const back=home;cancel();if(back)reset(back)}
 function finish(){
   const score=elapsed+penalty,key='gdfz.best.peak.'+id;
   let best=Infinity;
   try{best=Number(localStorage.getItem(key))||Infinity;if(score<best)localStorage.setItem(key,score)}catch{}
   earn('peak'+id);
   won=true;stage='finish';p.air=false;clear();
   panel(id<2?'登顶成功':'全程通过', '用时 '+score.toFixed(2)+' 秒'+(penalty?'（含罚时 '+penalty+' 秒）':'')+' · '+(score<best?'个人新纪录':'最佳 '+best.toFixed(2)+' 秒'),[['再来一次',start],['回到地面',exit]]);
 }
 function question(){
   const [q,answers,right,fact]=puzzles[id-3];
   panel(spots[id][0],q,[...answers.map((v,k)=>[v,()=>{if(k!==right){hint.textContent='再想想 · '+q;return}solved.add(id);earn('q'+id);
     panel(solved.size===3?'地理园探索完成':spots[id][0]+' · 答对了',fact,[['继续探索',()=>{set('');box.hidden=true;clear()}]]);
     sub.textContent=solved.size+' / 3';
   }]),['离开',()=>{set('');box.hidden=true;clear()}]]);
   sub.textContent=solved.size+' / 3';
 }
 function start(){
   clear();buffered=null;hint.style.color='';elapsed=penalty=step=phase=side=air=feedback=lock=offset=0;won=false;
   const [name,x,y]=spots[id];
   if(id>=3){set('quiz');question();return}
   home=stops.find(s=>s[0]===name);
   Object.assign(p,{x:id===2?X:x,y:id===2?230.24:face-.43,z:.19,air:false,vy:0,landing:0});
   sync();
   if(id<2){
     set('climb');stage='rock';
     panel(name,'沿金色岩点向上',[...dirs.map((v,i)=>[v,()=>grip(i-1)]),['退出',exit]],true);
   }else{
     set('rope');stage='up';checkpoint=232;
     panel('高空拓展','登上起点平台',[['退出',exit]]);
   }
 }
 function grip(d){
   if(won||stage!=='rock')return;
   if(phase>0||lock>0){buffered=d;return}
   const seq=routes[id];
   if(d!==seq[step+1]-seq[step]){feedback=.55;penalty++;lock=.38;return}
   feedback=0;from=p.x;to=walls[id]+seq[step+1]*.66;phase=.001;side=d;
 }
 function rock(dt){
   if(buffered!==null&&lock<=0&&!phase){const d=buffered;buffered=null;grip(d)}
   if(phase>0){
     phase=Math.min(1,phase+dt*3.3);
     const t=phase*phase*(3-2*phase);
     p.x=lerp(from,to,t);p.z=.19+(step+t)*.56;
     if(phase>=1){step++;phase=0;lock=.10;if(step===routes[id].length-1){
       stage='mantle';from=p.z;buffered=null;clear();
       panel(spots[id][0],'正在翻上墙顶',[['退出',exit]]);return
     }}
   }
   const r=routes[id],next=r.slice(step+1,step+4).map((n,k)=>dirs[n-r[step+k]+1]);
   info(feedback>0?'抓空了，罚时 1 秒':('金色岩点　'+next.join('  ·  ')+'　 A / W / D'),step+' / '+(r.length-1)+'　'+(elapsed+penalty).toFixed(1)+' s',step/(r.length-1))
 }
 function retry(){
   p.x=X;p.y=checkpoint;p.z=8;p.air=false;p.vy=0;air=0;penalty+=2;feedback=1;lock=.48;
 }
 function ropeGame(dt,dx,dy,jump){
   let line='登上 8 米平台';
   if(stage==='up'){
     phase=Math.min(1,phase+dt*.5);p.z=.19+7.81*phase;p.y=230.24+1.76*Math.max(0,(phase-.88)/.12);
     if(phase===1){stage='bridge';phase=0}
   }else if(stage==='bridge'){
     if(lock<=0){
       if(jump&&!air&&p.y<242){air=.001;p.air=true}
       p.x+=clamp(dx,-1,1)*dt*2.1;
       p.y=clamp(p.y+clamp(dy,-1,1)*dt*3.8,231.45,248);
       if(air){
         air+=dt;p.z=8+Math.max(0,5.46*air-7.8*air*air);p.vy=5.46-15.6*air;
         if(air>=.7){air=0;p.air=false;p.vy=0;p.z=8}
       }
       const y=p.y;
       const mid=y<242.1||y>246.74?0:.32*Math.sin(Math.round((y-242.4)/.59)*.84);
       if(!air&&((y>238.45&&y<240.06)||Math.abs(p.x-X-mid)>(y<233.26||y>246.74?1.24:.56)))retry();
       else if(!air&&y>=240.4)checkpoint=241;
       if(p.y>=247.65){stage='launch';p.x=X;p.y=248;phase=0}
     }
     line=feedback>0?'保护绳接住了你 · 返回检查点 +2 秒':p.y<237.5?'按住 W 或推摇杆前进 · 黄线处跳跃':p.y<238.45&&!air?'现在跳！保持向前':p.y<240.2?'越过断桥':'吊板桥 · 保持居中，左右微调';
   }else if(stage==='launch'){
     phase+=dt;const target=(1-Math.cos(phase*3.35))*.5;
     line=feedback>0?'错过了，等下一次绿灯':Math.abs(target-.5)<.22?'绿灯！按空格或点跳跃飞渡':'等绿灯再跳　'+Math.round(target*100)+'%';
     if(jump&&lock<=0){if(Math.abs(target-.5)<.22){stage='glide';phase=0;feedback=0}else{feedback=.3;lock=.25;penalty++}}
     hint.style.color=Math.abs(target-.5)<.22?'#75ffb4':'';
     bar.value=target;
   }else if(stage==='glide'){
     hint.style.color='';phase=Math.min(1,phase+dt/1.58);
     p.y=248+8*phase;p.z=8+.42*Math.sin(phase*Math.PI);line='空中飞渡';
     if(phase>=1){finish();return}
   }
   info(line,(elapsed+penalty).toFixed(1)+' s',stage==='launch'?bar.value:(p.y-230)/26)
 }
 function tick(dt,dx,dy,jump,yaw){
   if(!mode){
     let next=-1,best=Infinity;
     spots.forEach(([,x,y],k)=>{
       const [u,v]=frameFor(k).local(player.x,player.y);
       let dist=Math.hypot(x-u,y-v);
       if(k<2&&v>=239&&v<=245&&Math.abs(u-x)<3.85)dist=Math.abs(u-x);
       if(k===2&&u>X-2.6&&u<X+6.3&&v>=227.2&&v<233)dist=0;
       if(dist<(k<3?3.6:k===3?4.05:3.65)&&dist<best){best=dist;next=k}
     });
     if(next!==id){
       id=next;hint.style.color='';
       if(id<0)box.hidden=true;
       else panel(spots[id][0],id<2?'按方向抓金色岩点 · 计时攀登':id===2?'8 米断桥 · 吊板桥 · 空中飞渡':(solved.has(id)?'已完成 · 可重答':'地理园探索 · '+solved.size+' / 3'),[[id>=3?'答题  E':'开始  E',start]]);
     }
     return false
   }
   if(mode==='summit'){onDeck(dt,dx,dy,yaw);return true}
   if(stage==='mantle'){mantle(dt);sync();return true}
   if(mode==='quiz'||won)return true;
   elapsed+=dt;feedback-=dt;lock-=dt;
   if(mode==='climb')rock(dt);else ropeGame(dt,dx,dy,jump);
   sync();
   return true;
 }
 return {tick,cancel,get summit(){return mode==='summit'},get angle(){return frameFor(id).a},get active(){return !!mode},get climbing(){return mode==='climb'||stage==='up'||stage==='glide'},get elevated(){return mode==='climb'||mode==='rope'},
   key(code){
     if(code==='Escape'&&mode){if(mode==='quiz'){set('');box.hidden=true;clear()}else exit();return true}
     if(code==='KeyE'&&!box.hidden&&(!mode||won)){actions.firstElementChild?.click();return true}
     if(mode==='climb'&&!won&&['KeyA','KeyW','KeyD'].includes(code)){grip(['KeyA','KeyW','KeyD'].indexOf(code)-1);return true}
     if(mode==='quiz'&&/^Digit[123]$/.test(code)){actions.children[Number(code.at(-1))-1]?.click();return true}
     return false
   },
   pose(avatar,camera){
     if(mode!=='climb'&&mode!=='rope'){avatar.gear(false);return}
     if(stage==='mantle'){
       const f=frameFor(id),sweep=ease((phase-.45)/.55),turn=Math.PI*sweep;
       const distance=lerp(4.25,5.28,sweep);
       const [cx,cy]=f.world(p.x-Math.sin(turn)*distance,p.y-Math.cos(turn)*distance);
       avatar.body.visible=true;
       avatar.body.rotation.y=f.a-Math.PI*ease((phase-.76)/.24);
       avatar.gear(false);
       if(phase<.58)avatar.cling(step,phase*4,0,false,false);
       camera.position.set(cx,p.z+lerp(1.52,2.82,sweep),-cy);
       camera.rotation.set(lerp(.009,-.32,sweep),f.a-turn,0,'YXZ');
       return
     }
     const route=routes[id];
     avatar.gear(true,mode==='climb'?(id?14.35:9.54)-p.z:10.82-p.z,mode==='climb'?walls[id]-p.x:X-p.x,mode==='climb'&&!won?[walls[id]+route[step+1]*.66-p.x,.19+(step+1)*.56+1.57-p.z]:null);
     const f=frameFor(id);
     avatar.body.rotation.y=f.a;avatar.body.visible=true;
     if(mode==='climb'||stage==='up'||stage==='glide')avatar.cling(step,phase,side,stage==='glide',stage==='up');
     if(mode==='climb'){
       const [cx,cy]=f.world(p.x,p.y-4.25);
       camera.position.set(cx,p.z+1.52,-cy);camera.rotation.set(.009,f.a,0,'YXZ');
     }else{
       // Stay below the belay cable and clear the crossbars, even mid-jump.
       const rising=stage==='up';
       const [cx,cy]=f.world(p.x+(rising?0:.42),p.y-4.15);
       camera.position.set(cx,rising?p.z+1.9:10.42,-cy);
       camera.rotation.set(rising?0:-.276,f.a+(rising?0:.10),0,'YXZ');
     }
   }
 };
}
