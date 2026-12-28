import {titles,titleOf} from './titles-v36.js';
const entries=[
 ["study","偷偷内卷","凌晨五点前还在教室里学习。","M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14"],
 ["lunch","干饭皇帝","午饭时间，第一个冲进了知味楼。","M3 11h18a9 9 0 0 1-18 0M8 21h8M8 7V4m4 3V2m4 5V4"],
 ["warden","宿管阿姨","两栋公寓，十二层楼，一层都没落下。","M3 21V4h8v17m2 0V4h8v17M1 21h22M6 8h2m8 0h2M6 13h2m8 0h2"],
 ["late","迟到惯犯","早读已经开始，你才从正门进校。","M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 6v6l4 2"],
 ["nightwalk","广附夜行者","深夜沿着校园外围走完了一圈。","M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12zM17 3v6m-3-3h6"],
 ["rain","淋成落汤鸡","在广州的雨里足足淋了五分钟。","M6 14a5 5 0 0 1 0-10 7 7 0 0 1 12 3 4 4 0 0 1 0 8M8 14l-2 5m7-5-2 7m7-4-1 3"],
 ["backrow","最后一排的王","在同一间教室的最后一排待满十分钟。","M3 6l5 5 4-8 4 8 5-5-2 12H5zM5 21h14"],
 ["runner","体育特长生","沿田径场跑道累计完成十圈。","M7 8l5-2 4 5 5-1M13 8l-4 6 6 2 2 5M9 14l-4 5H2M15 4a1.5 1.5 0 1 0 0-3 1.5 1.5 0 1 0 0 3"],
 ["graduate","毕业快乐","在广附度过了一百个小时。常回来看看。","M2 8l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 8v9"],
 ['lake','湖心小憩','走进湖心亭','M3 18h18M6 17V9m12 8V9M2 9h20L12 3 2 9M4 21q2-2 4 0t4 0t4 0t4 0'],
 ['jet','航迹','到公寓 A 旁的战机展区','M10 9V5q2-6 4 0v4l8 6v2l-8-3v4l2 3-4-1-4 1 2-3v-4l-8 3v-2z'],
 ['places','校园足迹','到访教室、食堂、礼堂和游泳馆','M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16'],
 ['peak0','初登岩顶','登上训练壁顶端','M2 20L12 4l10 16zM7 12l3 1 2-2 3 3 2-2'],
 ['peak1','争分夺秒','登上竞速壁顶端','M9 2h6m-3 0v3m6 2 2-2m-8 8 3-4M12 5a8 8 0 1 0 .01 0'],
 ['peak2','云端漫步','完成高空拓展全程','M3 4v16m18 0V4M3 6q9 12 18 0M2 17h20M8 11v6m8-6v6m-4-5v5'],
 ['geo','地理通','答对地理园的 3 道题','M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20'],
 ['director','德育主任','「同学，把你的手机交出来。」公寓 A 一楼的手机已全部没收。','M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM8 12l3 3 5-6'],
 ['hit','眼疾手快','曾在躲猫猫中命中手机','M12 4a8 8 0 1 0 .01 0M12 2v5m0 10v5M2 12h5m10 0h5M11 12h2'],
 ['escape','藏得漂亮','曾在躲猫猫中藏到最后','M8 2h8q3 0 3 3v14q0 3-3 3H8q-3 0-3-3V5q0-3 3-3M10 18h4M9 9l2 2 4-4'],
 ['sweep','一个不漏','曾在躲猫猫中找齐所有手机','M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-5 1h10']
];
const key='gdfz.badges.1';
const areas=['教室','食堂','礼堂','游泳馆'];
const $=id=>document.getElementById(id);
function read(k){try{return localStorage.getItem(k)}catch{return null}}
function saved(){
 try{return JSON.parse(read(key))||{}}catch{return {}}
}
let state=saved(),persistent=true;
const count=k=>k==='geo'?[3,4,5].filter(i=>state['q'+i]).length:k==='places'?areas.filter(a=>state[a]).length:0;
const achieved=k=>!!state[k]||k==='geo'&&count(k)===3||k==='places'&&count(k)===4;
const wearKey='gdfz.wearing.v1';
let current=read(wearKey)||'',change=()=>{};
export function wearing(){return titleOf(current)&&achieved(current)?current:''}
export function onTitle(fn){change=fn}
function wear(k){
 current=k;
 try{localStorage.setItem(wearKey,k)}catch{persistent=false}
 change()
}
const emblem=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
export const answers=()=>[3,4,5].filter(i=>state['q'+i]);
let timer;
export function earn(id,silent=false){
 if(state[id])return;
 const prior=entries.filter(([k])=>!achieved(k));
 state={...saved(),...state,[id]:Date.now()};
 try{localStorage.setItem(key,JSON.stringify(state))}catch{persistent=false}
 const item=prior.find(([k])=>achieved(k));
 if(id==='director')wear(id);
 if(!item||silent)return;
 const toast=$('badgeToast');
 toast.innerHTML=emblem(item[3])+'<div>隐藏成就解锁<b>'+item[1]+'</b>'+(id==='director'?'「同学，把你的手机交出来。」':'')+'</div>';
 toast.hidden=false;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,3200)
}
let lastPlace;
export function visit(place,kind){
 if(lastPlace===place)return;
 lastPlace=place;
 if(place==='湖心亭')earn('lake');
 if(place.includes('战机展区'))earn('jet');
 const area={food:'食堂',classroom:'教室',hall:'礼堂',pool:'游泳馆'}[kind];
 if(area)earn(area)
}
function paint(){
 const list=entries.filter(([k])=>achieved(k)).sort(([a],[b])=>(Number(state[b])||0)-(Number(state[a])||0));
 $('badgeNote').textContent=persistent?'仅展示已获得的成就 · 保存在此浏览器':'进度仅本次有效';
 $('badgeItems').innerHTML=list.map(([k,title,hint,path])=>{
   const time=k.startsWith('peak')?Number(read('gdfz.best.peak.'+k.slice(4))):0;
   const extra=time>0&&Number.isFinite(time)?'<em>最佳 '+time.toFixed(2)+' 秒</em>':'';
   return '<li class="lit"><i>'+emblem(path)+'</i><div><b>'+titles[k]+'</b><small>'+hint+'</small>'+extra+'</div><button type="button" data-wear="'+k+'" aria-pressed="'+(wearing()===k)+'">'+(wearing()===k?'卸下':'佩戴')+'</button></li>'
 }).join('')||'<li class="emptyBook">'+emblem('M4 5h16v15H4zM8 2v6M16 2v6M8 13h8')+'<b>第一枚印章，等你发现</b><small>在校园里走走吧，解锁后就能在这里佩戴称号。</small></li>';
}
export function bindBadges(clear){
 document.body.insertAdjacentHTML('beforeend',`<style>
#badgeBook{width:min(510px,94vw);max-height:min(87dvh,715px);padding:0;background:#faf8ed;color:#133c3f;border-radius:21px;border:0;overflow:hidden}
#badgeBook[open]{display:flex;flex-direction:column}
#badgeBook .bookCover{padding:22px 24px 18px;background:linear-gradient(120deg,#0d4746,#116563);color:white}
#badgeBook .bookCover small{color:#bde8d9;letter-spacing:2px;font-weight:bold}
#badgeBook h2{font-size:26px;margin:7px 0 13px}
#badgeBook .close{color:white;background:#ffffff24;border-radius:50%}
#badgeItems button{margin-left:auto;flex:none;border-radius:14px;background:#d9ece2;color:#144b43;font-weight:bold;padding:7px 13px;font-size:13px}
#badgeItems button[aria-pressed=true]{background:#165852;color:white}
#badgeItems .emptyBook{flex-direction:column;text-align:center;padding:35px 0;gap:6px}
#badgeItems{margin:0;padding:0 20px;list-style:none;overflow:auto;touch-action:pan-y;overscroll-behavior:contain}
#badgeItems li{border-bottom:1px dashed #cfd6ca;display:flex;align-items:center;gap:14px;padding:13px 0}
#badgeItems i{background:#e8ece4;color:#6f8680;display:grid;place-items:center;width:47px;height:47px;border-radius:50%;outline:1px solid #b2c1b9;outline-offset:-4px;flex:none}
#badgeItems svg,#badgeToast svg{width:25px;height:25px}
#badgeItems small,#badgeItems em{display:block;color:#59716c;line-height:1.45;font-size:13px;font-style:normal;margin-top:4px}
#badgeItems strong{margin-left:auto;font-size:12px;white-space:nowrap;color:#647c76}
#badgeItems .lit i{background:#ffdb83;color:#724104;outline-color:#ce9132}
#badgeItems .lit strong{color:#087568}
#badgeNote{text-align:center;padding:10px;color:#61736d;font-size:12px}
body #badgeToast:not([hidden]){position:fixed;display:flex!important;gap:12px;align-items:center;top:14%;left:50%;transform:translateX(-50%);border-radius:15px;padding:10px 22px;background:#103f3ef5;color:#ffda83;box-shadow:0 6px 20px #0003;z-index:55;font-size:12px;pointer-events:none;white-space:nowrap}
#badgeToast b{display:block;color:white;font-size:16px;margin-top:2px}
@media(max-width:480px){#badgeTabs{padding:10px 9px 4px}#badgeTabs button{font-size:12px;padding:7px 5px}#badgeItems{padding:0 13px}#badgeItems li{gap:9px}#top-actions{gap:4px!important}#top-actions button{padding-inline:7px!important}}
</style>
<dialog id="badgeBook" aria-labelledby="bookTitle">
<div class="bookCover"><button class="close" aria-label="关闭成就册">×</button><small>广附 · 大学城校区</small><h2 id="bookTitle">校园成就册</h2></div>
<ul id="badgeItems"></ul><div id="badgeNote"></div>
</dialog>
<div id="badgeToast" hidden role="status"></div>
`);
 for(let i=0;i<3;i++)if(Number(read('gdfz.best.peak.'+i))>0)earn('peak'+i,true);
 const dialog=$('badgeBook');
 const button=document.createElement('button');
 button.id='badgeOpen';button.textContent='成就';button.setAttribute('aria-haspopup','dialog');
 $('top-actions').append(button);
 button.onclick=()=>{clear();paint();dialog.showModal()};
 dialog.querySelector('button').onclick=()=>dialog.close();
 $('badgeItems').onclick=e=>{
   const k=e.target.dataset.wear;
   if(titleOf(k)&&achieved(k)){wear(k===wearing()?'':k);paint()}
 };
 window.addEventListener('storage',e=>{
   if(e.key===key||e.key===wearKey){
     state={...state,...saved()};current=read(wearKey)||'';change();if(dialog.open)paint()
   }
 })
}