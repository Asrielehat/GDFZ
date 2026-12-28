import {paintPlan} from './map-paint.js';

// Match destinations by stable display name, never by the index of a
// generated room. The legacy nine targets retain their original order.
const districts=[
  ['中轴与图书馆','行政楼门厅','广场观景窗','校史馆','行政楼电梯','图书馆阅览厅','思源苑','观鱼台'],
  ['教学与科学','普通教室','二楼教室','教学楼 3','教学连廊','附·时光露台','信息教室','物理实验室','科创体验室','新能源汽车展区'],
  ['艺术楼','艺术楼','美术室','小礼堂','音乐室','器乐排练室','舞蹈室','合唱室','作品展厅','素描室'],
  ['体育场馆','体育馆','羽毛球馆','乒乓球室','篮球馆','游泳馆','田径场看台','足球场边'],
  ['食堂与礼堂','知味楼','一楼餐厅','二楼档口','三楼餐厅','知味楼小舞台','大礼堂','礼堂观众席'],
  ['学生公寓','宿舍 A 一楼','公寓 A 八人间','A 栋西梯','A 栋东梯','宿舍 B 一楼','公寓 B 八人间','B 栋西梯','B 栋东梯'],
  ['校园生活','学子亭','教师公寓','生物园','地理园']
];
const findWords=new Map([
  ['国医西路正门','校门 大门'],['圆广场','筑梦扬帆 风帆 雕塑'],['图书馆阅览厅','图书室'],
  ['新能源汽车展区','科学楼 埃安 汽车馆'],['科创体验室','科学楼 机器人 芯片'],['物理实验室','科学楼'],
  ['广场观景窗','行政楼 3f'],['校史馆','行政楼 7f'],['附·时光露台','咖啡 咖啡厅 教学楼'],
  ['普通教室','教学楼1 一楼'],['二楼教室','教学楼2'],['信息教室','信息楼 机房 电脑房'],
  ['小礼堂','多功能会议室'],['音乐室','钢琴'],['田径场','运动场 足球 操场 跑道'],
  ['公寓 A 庭院','a栋宿舍'],['公寓 B 庭院','b栋宿舍'],['思源苑','湖 景观 紫荆 锦鲤'],
  ['游泳馆','游泳池 泳池'],['学生公寓','宿舍 寝室 电梯'],['艺术楼','艺体楼']
]);
const simplify=v=>v.normalize('NFKC').toLowerCase().replace(/[\s·（）()]/g,'');
export function createAtlas(stops,go,player,yaw){
  const $=s=>document.getElementById(s),modal=$('atlas'),canvas=$('plan'),list=$('rooms');
  const quick=$('stops'),search=$('map-search');
  const available=new Map(stops.map(s=>[s[0],s]));
  const opt={available,hover:'',highlight:'',zoom:1,x:-24,y:105};
  const all=[],groups=[],used=new Set();
  const scrollPane=list.parentElement;
  let map,drag,raf=0;
  function render(){
    if(raf)return;
    raf=requestAnimationFrame(()=>{raf=0;draw()});
  }
  function draw(){
    const rect=canvas.getBoundingClientRect();
    if(rect.width>1&&rect.height>1){
      const ratio=rect.width/rect.height;
      const w=Math.round(Math.min(2450,Math.max(1480,1180*ratio))),h=Math.round(w/ratio);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    }
    map=paintPlan(canvas,player,yaw(),null,opt);
    $('map-out').disabled=opt.zoom<=1;
    $('map-in').disabled=opt.zoom>=4.5;
    $('map-scale').textContent=Math.round(opt.zoom*100)+'%';
  }
  function center(){
    Object.assign(opt,{x:-24,y:105,zoom:1,hover:'',highlight:''});
    render();
  }
  function add(parent,name,category=''){
    const stop=available.get(name);
    if(!stop||used.has(name))return;
    used.add(name);
    const [,,y,,z=0]=stop;
    const button=document.createElement('button');
    const dist=()=>Math.round(Math.hypot(player.x-stop[1],player.y-y));
    button.textContent=name;
    button.dataset.place=name;
    const words=simplify([category,name,findWords.get(name)||'',findWords.get(category)||'',
      name.includes('梯')?'电梯 升降梯':'',category==='艺术楼'?Math.round((z-.206)/3.84)+1+'f':''].join(' '));
    const enter=()=>{
      opt.highlight=name;
      $('map-current').textContent=name+'  ·  平面距离 '+dist()+' m';
      render();
    };
    const leave=()=>{
      if(opt.highlight===name){opt.highlight='';current();render()}
    };
    button.onpointerenter=enter;button.onpointerleave=leave;
    button.onfocus=enter;button.onblur=leave;
    button.onclick=()=>go(stop);
    parent.append(button);all.push({button,words,stop});
  }
  function current(){
    $('map-current').textContent='当前位置  ·  '+$('place').textContent;
  }
  function group([caption,...destinations]){
    const row=document.createElement('section'),h=document.createElement('h3'),buttons=document.createElement('div');
    row.className='map-group';h.textContent=caption;
    for(const name of destinations)add(buttons,name,caption);
    if(!buttons.childElementCount)return;
    row.append(h,buttons);list.append(row);groups.push(row);
  }
  for(const [name] of stops.slice(0,9))add(quick,name);
  for(const set of districts)group(set);
  group(['其他地点',...available.keys()]);
  function filter(){
    const q=simplify(search.value);let count=0,match;
    for(const {button,words,stop} of all){
      button.hidden=!words.includes(q);
      if(!button.hidden){count++;match=stop}
    }
    for(const g of groups)g.hidden=!g.querySelector('button:not([hidden])');
    quick.hidden=!quick.querySelector('button:not([hidden])');
    $('map-empty').hidden=count!==0;
    $('map-count').textContent=count+' 处';
    opt.highlight=count===1?match[0]:'';
    scrollPane.scrollTop=0;render();
  }
  search.addEventListener('input',filter);
  search.addEventListener('keydown',event=>{
    if(event.isComposing)return;
    if(event.key==='Enter'){
      event.preventDefault();event.stopPropagation();
      const first=all.find(o=>!o.button.hidden);
      if(first)go(first.stop);
    }else if(event.key==='Escape'&&search.value){
      event.preventDefault();event.stopPropagation();search.value='';filter();
    }
  });
  const point=e=>{
    const b=canvas.getBoundingClientRect();
    return {x:(e.clientX-b.left)*canvas.width/b.width,y:(e.clientY-b.top)*canvas.height/b.height};
  };
  function hovered(p){
    return map.hit.find(b=>p.x>=b.x-4&&p.x<=b.x+b.w+4&&p.y>=b.y-5&&p.y<=b.y+b.h+5)?.id||'';
  }
  function bound(){
    if(opt.zoom===1){center();return}
    const span=1-1/opt.zoom;
    opt.x=Math.max(-24-279*span,Math.min(-24+279*span,opt.x));
    opt.y=Math.max(105-215*span,Math.min(105+215*span,opt.y));
    render();
  }
  function change(scale,x=canvas.width/2,y=canvas.height/2){
    const prev=opt.zoom;
    opt.zoom=Math.max(1,Math.min(4.5,prev*scale));
    const step=(1-prev/opt.zoom)/map.s;
    opt.x+=(x-canvas.width/2)*step;opt.y-=(y-canvas.height/2)*step;bound();
  }
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    const p=point(e);change(Math.exp(-Math.max(-.37,Math.min(.37,e.deltaY*.002))),p.x,p.y);
  },{passive:false});
  const touches=new Map();
  let pinch=null;
  const pair=()=>{
    const [a,b]=touches.values();
    return {d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  };
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    const p=point(e);
    canvas.setPointerCapture(e.pointerId);
    if(e.pointerType==='touch'){
      touches.set(e.pointerId,p);
      if(touches.size>1){
        drag=null;
        const m=pair();
        pinch={...m,s:map.s,zoom:opt.zoom,cx:opt.x+(m.x-canvas.width/2)/map.s,
          cy:opt.y-(m.y-canvas.height/2)/map.s};
        return;
      }
    }
    drag={id:e.pointerId,start:p,x:opt.x,y:opt.y,click:!e.ctrlKey};
  };
  canvas.onpointermove=e=>{
    const p=point(e);
    if(touches.has(e.pointerId))touches.set(e.pointerId,p);
    if(pinch&&touches.size>=2){
      const m=pair();
      opt.zoom=Math.min(4.5,Math.max(1,pinch.zoom*m.d/Math.max(1,pinch.d)));
      const s=pinch.s*opt.zoom/pinch.zoom;
      opt.x=pinch.cx-(m.x-canvas.width/2)/s;
      opt.y=pinch.cy+(m.y-canvas.height/2)/s;
      bound();return;
    }
    if(!drag){
      const name=hovered(p);canvas.style.cursor=name?'pointer':opt.zoom>1?'grab':'default';
      if(name!==opt.hover){opt.hover=name;render()}
      return;
    }
    if(e.pointerId!==drag.id)return;
    const dx=p.x-drag.start.x,dy=p.y-drag.start.y;
    if(Math.hypot(dx,dy)>12)drag.click=false;
    if(!drag.click){
      canvas.style.cursor='grabbing';
      opt.x=drag.x-dx/map.s;opt.y=drag.y+dy/map.s;bound();
    }
  };
  canvas.onpointerleave=()=>{if(!drag){opt.hover='';render()}};
  canvas.onpointerup=e=>{
    if(e.pointerId!==drag?.id)return;
    const mark=drag.click?hovered(point(e)):'';
    drag=null;
    if(mark)go(available.get(mark));
  };
  canvas.onlostpointercapture=e=>{
    touches.delete(e.pointerId);
    if(touches.size<2)pinch=null;
    if(drag?.id===e.pointerId)drag=null;
  };
  $('map-in').onclick=()=>change(1.45);$('map-out').onclick=()=>change(1/1.45);
  $('map-full').onclick=center;
  $('map-me').onclick=()=>{opt.zoom=2.64;opt.x=player.x;opt.y=player.y;bound()};
  modal.querySelector('.close').onclick=()=>modal.close();
  new ResizeObserver(()=>{if(modal.open)render()}).observe(canvas);
  return ()=>{
    search.value='';filter();center();current();
    modal.showModal();draw();modal.scrollTop=scrollPane.scrollTop=0;
  };
}
