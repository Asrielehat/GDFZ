import layout from '../model_detail/v34_peak/layout.json' with {type:'json'};

import cafeLayout from '../model_detail/v37_cafe/layout-cafe.json' with {type:'json'};
// Retain the two end walls. Blender defines the glass panels and both openings.
const oldRooms=layout.volumes.findIndex(([lo,hi,p])=>lo===.14&&hi===3.84&&p[0][0]===-79.37&&p[0][1]===30.815);
if(oldRooms<0||layout.volumes[oldRooms+59][2][0][0]!==-67.79)throw Error('Unexpected second teaching block layout');
layout.volumes.splice(oldRooms,118,layout.volumes[oldRooms+3],layout.volumes[oldRooms+59+6],...cafeLayout.solids);
const cafeZone={kind:'cafe',name:'附·时光咖啡厅',x:-70,y:26.35,w:23.16,d:9.28,a:0,levels:[.14],level:0};
export const peakLayout=layout.peak;
export const peakFrames=peakLayout.frames.map(([ox,oy,angle])=>{
  const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  return {a,world:(x,y)=>[ox+c*x-s*y,oy+s*x+c*y],local:(x,y)=>[c*(x-ox)+s*(y-oy),c*(y-oy)-s*(x-ox)]};
});
// Coordinates in this module stay in Blender's ground plane (+Y toward the school).
export const lightwell=layout.atrium.opening;
const [westEdge,eastEdge,nearEdge,farEdge]=lightwell;
export const inLightwell=(x,y)=>x>westEdge&&x<eastEdge&&y>nearEdge&&y<farEdge;
export const virtualPortals=layout.portals||[]; const cells = new Map(), step = 5;
const key = (x,y)=> Math.floor(x/step)*1000+Math.floor(y/step);
function indexSolid(low,high,points,type){
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  const edges = points.map(([x,y],i)=>{
    x0=Math.min(x,x0); x1=Math.max(x,x1); y0=Math.min(y,y0); y1=Math.max(y,y1);
    const [u,v]=points[(i+1)%points.length], l=Math.hypot(u-x,v-y);
    return [(v-y)/l,(x-u)/l,(x*v-y*u)/l];
  });
  const box={low,high,type,x0,x1,y0,y1,edges};
  for(let x=Math.floor((x0-1)/step);x<=Math.floor((x1+1)/step);x++){
    for(let y=Math.floor((y0-1)/step);y<=Math.floor((y1+1)/step);y++){
      const k=x*1000+y;
      if(!cells.has(k)) cells.set(k,[]);
      cells.get(k).push(box);
    }
  }
}
// 0 = blocking wall or overhead, 1 = floor / stair, 2 = solid with a jumpable top.
for(const [height,points,extent=99] of layout.surfaces){
  if(height<0&&extent===99&&points.length===48&&points[0][0]>39&&points[0][0]<70){
    indexSolid(-2,99,points,3);
  }else if(height<0)indexSolid(-2,extent,points,extent<=1.05?2:0);
  else indexSolid(-2,height,points,1);
}
for(const args of layout.volumes)indexSolid(...args);
const nearby=(x,y)=>cells.get(key(x,y))||[];
const radius=.306, bodyHeight=1.944, stair=.228, climb=1.02, impulse=5.45, gravity=15.6;
function contains(obj,x,y,r){
  if(x<obj.x0-r||x>obj.x1+r||y<obj.y0-r||y>obj.y1+r)return false;
  for(const edge of obj.edges)if(edge[0]*x+edge[1]*y>edge[2]+r+.00001)return false;
  return true;
}

function inside(x,y) {
  if(Math.abs(x)<=46 && y>=-91 && y<=-70) return true;
  let result=false;
  const p=layout.boundary;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i], [c,d]=p[j];
    if((b>y)!=(d>y) && x<(c-a)*(y-b)/(d-b)+a) result=!result;
  }
  return result;
}

function support(x,y,limit,r=radius){
  const [west,east,south,north,base]=layout.courtBounds;
  let h=x>west&&x<east&&y>south&&y<north?base:0;
  for(const o of nearby(x,y)){
    if(!o.type||o.type===3||o.type===4||o.high<=h||o.high>limit+.0001)continue;
    if(contains(o,x,y,o.type===1?0:r))h=o.high;
  }
  return h;
}

export function floorBelow({x,y,z}){
  return support(x,y,z);
}
// Distance along the bridge (toward dorm B), signed distance across the deck.
const [lakeX,lakeY,lakeRadius,shoreLimit,clearHalf]=layout.lake;
const {direction:[bx,by],end:deckEnd,join:approachEnd,approach}=layout.bridge;
function along(x,y){return (x-lakeX)*bx+(y-lakeY)*by}
function across(x,y){return (y-lakeY)*bx-(x-lakeX)*by}
function blocked(x,y,feet,head,r,camera=false){
  for(const o of nearby(x,y)){
    if(camera&&o.type===4)continue;
    if(o.type===3){
      if(camera||Math.hypot(x-lakeX,y-lakeY)<lakeRadius)continue;
      const t=along(x,y);
      if(t>=0&&t<=shoreLimit&&Math.abs(across(x,y))<=clearHalf)continue;
    }
    if(feet>=o.high-.0001||head<=o.low+.0001)continue;
    if(contains(o,x,y,!camera&&o.type===1?0:r))return true;
  }
  return false;
}
export function ground(x,y,z=0){
  const h=support(x,y,Math.max(.41,z+.012));
  return !inside(x,y)||blocked(x,y,h,h+bodyHeight,radius)?-1:h;
}

export function cameraBlocked(x,y,z){
  return blocked(x,y,z-.13,z+.13,.15,true);
}

const adminStops=layout.zones.some(z=>z.kind==='admin')
  ?[['行政楼门厅',0,46.8,0,.4]]
  :[];
export const stops=[
  ['国医西路正门',0,-89.5,0],['圆广场',-10,-20,.42],['行政楼',0,25,0],
  ['教学区',-29.5,-1.2,-2.21,0,.32],['篮球场',-192,36.5,0],['田径场',-176,170,-.419],
  ['公寓 A 庭院',150,-25,Math.PI/2],['公寓 B 庭院',130,37,Math.PI/2],
  ['图书馆',0,86,Math.PI],...adminStops,...layout.entrances
];

export function roomAt(x,y,z){
  if(z<3.69&&Math.abs(x+70)<=11.58&&Math.abs(y-26.35)<=4.64)return {...cafeZone,u:x+70,v:y-26.35};
  for(const b of layout.zones){
    const dx=x-b.x,dy=y-b.y,c=Math.cos(b.a),s=Math.sin(b.a);
    const u=dx*c+dy*s,v=dy*c-dx*s;
    if(Math.abs(u)>b.w*.5||Math.abs(v)>b.d*.5)continue;
    let level=0;
    while(level+1<b.levels.length && z+.15>=b.levels[level+1])level++;
    return {...b,u,v,level};
  }
  return null;
}
export const blocks=[[157,-25,'A'],[137,37,'B']];
export const levels=layout.zones.find(b=>b.kind==='dorm').levels;
export function core(x,y,z){
  for(const [cx,cy,letter] of blocks){
    const dx=x-cx,dy=y-cy,u=Math.abs(dx),v=Math.abs(dy);
    if(u>30.5||v>20.7)continue;
    const k=Math.max(0,Math.min(5,Math.round((z-.105)/3.55)));
    return {cx,cy,letter,dx,dy,u,v,k,e:Math.sign(dx),s:Math.sign(dy)||1,
      stairs:u>=21.82&&u<30.34&&v>5.12&&v<8.95,
      lift:u>=13.55&&u<19.42&&v<4.06&&Math.abs(z-levels[k])<.16};
  }
}
export function landing(c,k){
  return ['公寓 '+c.letter+' 电梯',c.cx+c.e*17.79,c.cy+c.s*2.02,-c.e*Math.PI/2,levels[k],-.035,true];
}
export const academic=layout.academic;
export function zone(x,y,z=0){
  if(x< -155&&y>197){
    const [u,v]=peakFrames[2].local(x,y);
    if(Math.abs(u+224)<8.4&&Math.abs(v-220)<8.2)return '地理园';
    const [r,t]=peakFrames[1].local(x,y);
    if(r>-215.4&&r<-204.6&&t>=227.1&&t<=258)return '高空拓展';
    const [a,b]=peakFrames[0].local(x,y);
    if(a>-230.2&&a<-213.9&&b>=238&&b<249)return a<-222?'攀岩 · 训练壁':'攀岩 · 竞速壁';
    if(a>-231&&a<-200&&b>226&&b<249)return '操场西北 · 拓展区';
  }
  if(x>29&&x<44&&y>77&&y<90&&Math.abs(y-86+.62*(x-31))<4.6)return '知味楼前 · 林荫路';
  const station=along(x,y);
  if(Math.hypot(x-lakeX,y-lakeY)<3.16)return '湖心亭';
  if(station>=3&&station<=deckEnd&&Math.abs(across(x,y))<1.26)return '湖心亭 · 木桥';
  if(station>deckEnd&&station<=approachEnd&&Math.abs(across(x,y))<1.55)return '湖心亭 · 桥头';
  if(x>=73.8&&x<76&&y>17.5&&y<24)return '湖心亭对岸';
  if(x>-117&&x<-51&&y>37&&y<46&&Math.abs(x+85)>3.55)return '第二教学楼 · 楼前步道';
  if(x>67&&x<74&&y>11&&y<24)return '湖边小径';
  if(x>-22&&x<2&&y>=87&&y<118)return '知味楼前广场';
  if(x>=85&&x<105&&y>32&&y<42)return '公寓 B · 林荫弯道';
  if(x>6&&x<22&&y>=105&&y<118)return '食堂侧 · 青春舞台';
  if(x>2&&x<26&&y>=95.4&&y<118)return z>-.86?'知味楼 · 弧形台阶':'知味楼 · 下沉广场';
  if(x>91&&x<114&&y>=-26&&y<-6)return '公寓 A · 战机展区';
  if(x>-84&&x<-51&&y>109&&y<119)return '礼堂前 · 林荫路';
  if(x>90&&x<118&&y>-28&&y<-22)return '公寓 A · 林荫路';
  if(x>68&&x<88&&y>0&&y<40)return '湖畔林荫路';
  if(Math.abs(y-86)<4&&x>-39&&x<30)return '行政楼后 · 林荫道';
  if(x>42&&x<68&&y>0&&y<41)return '池塘边';
  if(inLightwell(x,y))return '行政楼 · 天井';
  if(Math.abs(x)>=10&&Math.abs(x)<15.2&&y>nearEdge&&y<farEdge)return '行政楼 · 天井回廊';
  if(Math.abs(x)<39.5&&y>=74&&y<=82)return '行政楼 · 食堂侧';
  if(Math.abs(x)<12.4&&y>53&&y<nearEdge)return '行政楼 · 门厅侧回廊';
  if(Math.abs(x)>39.26&&Math.abs(x)<50.3&&y>=58.58&&y<65.72)return x<0?'行政楼 · 教学区侧':'行政楼 · 宿舍侧';
  const site=roomAt(x,y,z);
  if(site){
    const {kind,name,level,v}=site;
    if(kind==='cafe')return name;
    if(kind==='food')return name+' · '+['一楼','二楼','三楼'][level];
    if(kind==='classroom')return name+((level+1)*100+site.num)+' 教室';
    if(kind==='dorm'){
      const u=Math.abs(site.u);
      const num=(site.a>1?6:0)+(site.u<0?0:3)+Math.round((u-5.3)/4.6);
      const prefix=name.replace('一楼','一二三四五六'[level]+'楼');
      return prefix+(u<3?'洗衣房':u<7.6?'盥洗室':' · '+(100*(level+1)+num)+(v>2.86?' 洗漱阳台':' 寝室'));
    }
    if(kind==='elevator')return '公寓 A · 电梯厅与轿厢';
    if(kind==='pool')return '游泳馆 · 室内泳池';
    if(kind==='admin'||kind==='arcade')return name;
    if(kind==='gym')return ['体育馆 1F · 羽毛球馆','体育馆 2F · 乒乓球室','体育馆 3F · 篮球馆'][level];
    if(kind==='hall')return name+(v<-17.4?' · 前厅':v>12.2?' · 舞台':' · 观众席');
    if(kind==='outdoor')return '篮球场';

  }
  const u=x-academic.axis,k=Math.max(0,Math.min(academic.heights.length-1,Math.round((z-.14)/3.7)));
  for(const [i,[title,cy]] of academic.rows.entries()){
    if(Math.abs(y-cy)>6.52||u< -31||u>(i===1?42.5:31))continue;
    if(i===0||i===4)return title+' · 风雨长廊';
    if(Math.abs(u)<3.4&&y-cy<3)return title+' · '+(k===0?'风雨长廊':(k+1)+'F 连廊');
    return title+' · '+(k+1)+'F '+(Math.abs(u)>26.55&&Math.abs(u)<31&&y-cy<3?'楼梯':'走廊');
  }
  if(Math.abs(u)<3.5&&y>-56&&y<109)return k===0?'风雨长廊':'教学区 · '+(k+1)+'F 连廊';
  const c=core(x,y,z);
  if(c){
    const n='公寓 '+c.letter+' · '+(c.k+1)+'F ';
    if(c.stairs)return n+'楼梯';
    if(c.lift)return n+(c.u>16.4?'电梯轿厢':'电梯厅');
    if(c.k)return n+(c.v>=8.88?'寝室内廊':'连廊');
  }
  for(const [name,a,b,,,,inside] of layout.entrances){
    if(!inside&&Math.hypot(x-a,y-b)<5.5)return name.endsWith('正门')?name:name+' · 入口';
  }
  for(const [cx,cy,letter] of [[157,-25,'A'],[137,37,'B']]){
    const dx=x-cx,dy=Math.abs(y-cy);
    if(dx>=-12.1&&dx<5.15&&dy<8.2)return '公寓 '+letter+' · 羽毛球场';
    if(dx>=5.75&&dx<14&&dy<8.15)return '公寓 '+letter+' · 乒乓球区';
    if(dx< -19.45&&dx> -36&&dy<6.4)return '公寓 '+letter+' · 正门';
    if(Math.abs(dx)<21.63&&dy>8.89&&dy<11.81)return '公寓 '+letter+' · 一楼内廊';
    if(dx> -16.52&&dx< -12&&dy<4.3)return '公寓 '+letter+' · 电梯厅';
  }
  if(Math.abs(x-157)<31&&Math.abs(y+25)<21)return '公寓 A 庭院';
  if(Math.abs(x-137)<31&&Math.abs(y-37)<21)return '公寓 B 庭院';
  if(y<-63) return '国医西路正门';
  if(Math.abs(x)<40) return y<-26?'林荫大道':y<23?'圆广场':y<82?'行政楼':y<95?'图书馆':'生活区';
  if(x<-130) return y>84?'田径场':y>15?'篮球场':x<-193?'游泳池':'体育馆';
  if(x<-40) return y<115?'教学区':y<192?'礼堂周边':'运动区';
  return y>66?'综合楼周边':x>100?'公寓区':'校园东侧';
}

export function placePlayer(p,[,x,y,,height=0]){
  const z=ground(x,y,height);
  if(z===-1)throw Error('Invalid start at '+[x,y,height]);
  Object.assign(p,{x,y,z,vy:0,air:false,landing:0});
}
function tryStep(p,x,y){
  if(!inside(x,y))return false;
  const h=support(x,y,p.z+(p.air?0:climb));
  const stepTo=!p.air && h>=p.z-stair?h:p.z;
  if(blocked(x,y,stepTo,stepTo+bodyHeight,radius))return false;
  p.x=x;p.y=y;p.z=stepTo;
  return true;
}
function rescue(p){
  if(inside(p.x,p.y) && !blocked(p.x,p.y,p.z,p.z+bodyHeight,radius))return;
  const top=support(p.x,p.y,p.z+climb);
  if(top>p.z+.02 && !blocked(p.x,p.y,top,top+bodyHeight,radius)){
    p.z=top;p.vy=0;p.air=false;return;
  }
  for(let r=.1;r<=2.6;r+=.1){
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;
      if(!inside(x,y))continue;
      const z=support(x,y,p.z+climb);
      if(blocked(x,y,z,z+bodyHeight,radius) || Math.abs(z-p.z)>1.25)continue;
      p.x=x;p.y=y;p.z=z;p.vy=0;p.air=false;return;
    }
  }
}
// Substeps prevent tunnelling through door frames at sprint speed or low FPS.
export function move(p,dx,dy,dt=0,jump=false){
  if(!Number.isFinite(p.z))placePlayer(p,['',p.x,p.y,0]);
  rescue(p);
  if(jump&&!p.air){p.vy=impulse;p.air=true;p.landing=0}
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.087),Math.ceil(dt*100));
  const t=dt/n;
  for(let i=0;i<n;i++){
    if((dx||dy)&&!tryStep(p,p.x+dx/n,p.y+dy/n)){
      if(dx)tryStep(p,p.x+dx/n,p.y);
      if(dy)tryStep(p,p.x,p.y+dy/n);
    }
    const floor=support(p.x,p.y,p.z);
    p.landing=Math.max(0,p.landing-t);
    if(p.z>floor+.002)p.air=true;
    if(!p.air)continue;
    let next=p.z+p.vy*t-.5*gravity*t*t;
    p.vy-=gravity*t;
    if(next>p.z){
      for(const o of nearby(p.x,p.y)){
        if(o.low<p.z+bodyHeight-.0001||o.low>next+bodyHeight)continue;
        if(contains(o,p.x,p.y,radius)){
          next=o.low-bodyHeight;p.vy=0;
        }
      }
    }
    if(next<=floor+.00001&&p.vy<=0){
      p.z=floor;p.air=false;p.landing=p.vy< -2?.14:0;p.vy=0;
    }else p.z=next;
  }
}

let pavedPlan;
function drawPaving(ctx){
  if(!pavedPlan){
    pavedPlan=new Path2D();
    for(const rings of layout.paths){
      for(const q of rings){
        pavedPlan.moveTo(...q[0]);
        for(let i=1;i<q.length;i++)pavedPlan.lineTo(...q[i]);
        pavedPlan.closePath();
      }
    }
  }
  ctx.fillStyle='#f4ecd8';ctx.fill(pavedPlan,'evenodd');
}
export function drawPlan(canvas,player,yaw,zoom){
  const ctx=canvas.getContext('2d'), w=canvas.width, h=canvas.height;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle='#dce8e9'; ctx.fillRect(0,0,w,h);
  const current=zoom?roomAt(player.x,player.y,player.z):null;
  const exhibition=false; const scale=exhibition&&!zoom?Math.min(w/40,h/22):zoom?w/({cafe:30,exhibit:28,food:82,gym:76,classroom:21,dorm:25,hall:49,outdoor:60,admin:40,arcade:51}[current?.kind]||122):Math.min(w/552,h/420);
  ctx.translate(w*.5,h*.5);
  ctx.scale(scale,-scale);
  ctx.translate(zoom?-player.x:exhibition?-350:23,zoom?-player.y:exhibition?0:-109);
  function poly(pts,c){
    ctx.beginPath(); for(const [x,y] of pts)ctx.lineTo(x,y);
    ctx.closePath(); ctx.fillStyle=c; ctx.fill();
  }
  poly(layout.boundary,'#a1c6a4');
  ctx.fillStyle='#9ba9ad';ctx.fillRect(-282,-97,459,24);
  for(const [z,p] of layout.surfaces){
    if(z<0||z>.12||p.length>95)continue;
    poly(p,'#fbf6e9');
  }
  drawPaving(ctx);
  ctx.fillStyle='#66b4c6';ctx.fillRect(-224.5,-49,25,50);
  ctx.fillStyle='#50a693';ctx.fillRect(-238,20,92,64);
  ctx.save();ctx.translate(-176,170);ctx.rotate(-.419);
  ctx.beginPath();ctx.roundRect(-36,-87,72,174,36);
  ctx.strokeStyle='#ca795d';ctx.lineWidth=9;ctx.stroke();ctx.restore();
  for(const [z,p] of layout.surfaces){
    if(z>=0||p.length!==4)continue;
    poly(p,'#637685');
  }
  // The north bar is solid. Draw both covered routes around one planted well.
  const courtyard=layout.atrium;
  ctx.fillStyle='#637685';
  ctx.fillRect(-39,courtyard.wall,78,74-courtyard.wall);
  ctx.fillStyle='#f1dfbf';
  ctx.fillRect(-39.3,59.45,78.6,courtyard.wall-59.45);
  poly([[-25.65,59.5],[-12.5,52.92],[12.5,52.92],[25.65,59.5]],'#f1dfbf');
  ctx.save();
  ctx.strokeStyle='#fff9e7';ctx.lineWidth=2.53;ctx.lineJoin='round';
  for(const path of courtyard.paths){
    ctx.beginPath();for(const pt of path)ctx.lineTo(...pt);ctx.stroke();
  }
  ctx.fillStyle='#fff9e7';
  for(const t of [-1,1])ctx.fillRect(10.83*t-1.37,54.45,2.74,9.08);
  ctx.fillStyle='#5b9870';
  ctx.beginPath();ctx.roundRect(westEdge,nearEdge,eastEdge-westEdge,farEdge-nearEdge,1.19);ctx.fill();
  if(zoom){
    ctx.strokeStyle='#aad18d';ctx.lineWidth=.58;
    ctx.beginPath();ctx.moveTo(-8.8,59);ctx.bezierCurveTo(-5.9,61,4.1,57.1,8.8,59.4);ctx.stroke();
    ctx.fillStyle='#3d5c5c';
    for(const [x,y] of courtyard.pillars)ctx.fillRect(x-.38,y-.38,.76,.76);
  }
  ctx.restore();
  for(const [x,y,k] of layout.groves){ctx.fillStyle='#529365';ctx.beginPath();ctx.arc(x,y,k*2.6,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle='#f3e9d2';ctx.fillRect(2,97,24,21);
  for(let i=0;i<6;i++){
    ctx.beginPath();ctx.lineWidth=.26;ctx.strokeStyle='#b69670';
    ctx.arc(14,115,18-.84*i,-2.33,-.81);ctx.stroke();
  }
  ctx.fillStyle='#b8784c';ctx.fillRect(7,112,14,6);ctx.fillStyle="#486879";ctx.fillRect(95,-16,14,3);ctx.fillRect(100,-19,3,10);
  for(const [x,y,r] of layout.pond){ctx.fillStyle='#65baba';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
  poly(approach,'#f4ecd8');
  ctx.save();ctx.translate(lakeX,lakeY);ctx.rotate(Math.atan2(by,bx));
  ctx.fillStyle='#c38559';ctx.fillRect(0,-1.25,deckEnd,2.5);
  ctx.beginPath();ctx.arc(0,0,3.13,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.fillStyle='#e8daba';ctx.fillRect(academic.axis-3.36,-51.4,6.72,159.8);
  for(const [i,[title,cy]] of academic.rows.entries()){
    ctx.fillStyle='#fcf4dc';ctx.fillRect(-115.9,cy-6.3,i===1?73.4:61.8,12.7);
    if(i>0&&i<4)for(const e of [-1,1]){
      ctx.fillStyle='#477871';ctx.fillRect(academic.axis+28.72*e-2,cy-5.99,4,8.83);
    }
  }
  for(const b of layout.zones){
    if(b.kind==='outdoor'||b.kind==='arcade')continue;
    ctx.save();
    ctx.translate(b.x,b.y);
    ctx.rotate(b.a);
    ctx.fillStyle='#bf755c';
    ctx.fillRect(-b.w/2,-b.d/2,b.w,b.d);
    ctx.strokeStyle='#fff9e6';ctx.lineWidth=.74;
    ctx.strokeRect(-b.w/2,-b.d/2,b.w,b.d);
    ctx.fillStyle='#fbf6e9';
    if(b.kind==='classroom'){
      for(const t of [-1,1])ctx.fillRect(4.28*t-.695,b.d/2-.38,1.39,.855);
    }else if(b.kind==='dorm'){
      for(const x of [-19.1,-14.5,-9.9,-5.3,0,5.3,9.9,14.5,19.1])ctx.fillRect(x-.73,-b.d/2-.4,1.46,1.11);
    }else if(b.kind==='pool')ctx.fillRect(-2.92,b.d/2-1,5.84,3);else ctx.fillRect(-2,-b.d/2-2,4,4);
    ctx.restore();
  }
  for(const [cx,cy] of [[157,-25],[137,37]]){
    ctx.save();ctx.translate(cx,cy);
    for(const t of [-1,1]){
      const y=4.35*t;
      ctx.fillStyle='#388c80';ctx.fillRect(-10.17,y-3.77,14.94,7.54);
      ctx.strokeStyle='#fff';ctx.lineWidth=.21;ctx.strokeRect(-9.4,y-3.05,13.4,6.1);
      ctx.fillStyle='#fdfae9';ctx.fillRect(-2.81,y-3.24,.22,6.48);
      ctx.fillStyle='#c47b58';ctx.fillRect(5.76,t*4.25-3.66,8.18,7.32);
      ctx.fillStyle='#205caa';ctx.fillRect(8.48,t*4.25-.76,2.74,1.52);
    }
    ctx.restore();
  }
  for(const x of [-212,-165]){
    ctx.fillStyle='#f7e7c7';ctx.fillRect(x-3.68,6,7.36,14.3);
    poly([[x-2.8,12],[x,7],[x+2.8,12]],'#126074');
  }
  for(const gate of layout.portals||[]){
    if(!gate.id.endsWith('_outer'))continue;
    const x=gate.x-1,y=gate.y;
    poly([[x-6,y+4],[x,y],[x-6,y-4]],'#124f56');
  }
  ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.fillStyle='#70aa7a';ctx.fill();
  if(zoom){
    const c=core(player.x,player.y,player.z);
    if(c){
      ctx.save();ctx.translate(c.cx,c.cy);
      for(const e of [-1,1]){
        if(c.k){ctx.fillStyle='#edebdf';ctx.fillRect(e*22-8.6,-8.89,17.2,17.78)}
        ctx.fillStyle='#254761';ctx.fillRect(e*17.91-1.59,-4.1,3.18,8.2);
        for(const s of [-1,1]){
          ctx.fillStyle='#296253';ctx.fillRect(e*25.1-3.2,s*7.63-1.2,6.4,2.4);
          ctx.fillStyle='#fff';for(let i=-2;i<=2;i++)ctx.fillRect(e*25.1+i*1.09,s*7.63-.95,.22,1.9);
        }
      }
      ctx.restore()
    }
  }
  if(current&&current.kind!=='outdoor'){
    // Draw actual room outlines and furniture from the collision geometry.
    const {x,y,a,w:width,d,levels,level,kind}=current;
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    ctx.fillStyle='#fbf2dc';ctx.fillRect(-width/2,-d/2,width,d);
    ctx.beginPath();ctx.rect(-width/2,-d/2,width,d);ctx.clip();
    ctx.rotate(-a);ctx.translate(-x,-y);
    const z=levels[level];
    for(const [low,high,points,type] of layout.volumes){
      if(type===1||high<z+.23||low>z+(kind==='hall'?4.1:1.48))continue;
      if(Math.abs(points[0][0]-x)>width+d||Math.abs(points[0][1]-y)>width+d)continue;
      poly(points,high>z+2.1&&kind!=='hall'?'#677d8c':'#cf9579');
    }
    ctx.translate(x,y);ctx.rotate(a);
    for(let i=0;kind!=='classroom'&&kind!=='dorm'&&i<levels.length-1;i++){
      if(level!==i&&level!==i+1)continue;
      const u=width/2-2.75-4.32*i,run=(levels[i+1]-levels[i])*2.1;
      ctx.fillStyle='#276995';ctx.fillRect(u-1.9,-run/2,3.8,run);
      ctx.fillStyle='#fff';
      for(let j=1;j<6;j++)ctx.fillRect(u-1.65,(j/6-.5)*run,3.3,.47);
    }
    ctx.restore();
  }
  for(const [k,[ox,oy]] of peakLayout.frames.entries()){
    ctx.save();ctx.translate(ox,oy);ctx.rotate(peakFrames[k].a);
    if(k===0){
      ctx.fillStyle='#faf4df';ctx.fillRect(-224.2,223.7,4.4,11);ctx.fillRect(-230.5,234.7,28.5,4.3);
      ctx.fillStyle='#24818f';ctx.fillRect(-230,239,8,7);ctx.fillStyle='#c15c37';ctx.fillRect(-222,239,8,7);
    }else if(k===1){
      ctx.fillStyle='#b76848';ctx.fillRect(-212.4,230.6,2.8,27);
      ctx.fillStyle='#315c75';for(const y of [232,248,256])ctx.fillRect(-212.9,y-1.55,3.8,3.1);
    }else{
      ctx.fillStyle='#faf4df';ctx.fillRect(-225.8,202.95,3.6,9.8);
      ctx.fillStyle='#efce96';ctx.fillRect(-231.8,212.75,15.6,14.5);
      ctx.fillStyle='#24818f';ctx.beginPath();ctx.arc(-224,224,2.4,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  if(!zoom){
    ctx.save();ctx.scale(1,-1);
    ctx.font='bold 13px "Microsoft YaHei",sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3.6;ctx.lineJoin='round';
    for(const [text,x,y] of [['拓展区',...peakFrames[0].world(-220,248)],['地理园',...peakFrames[2].world(-224,220)],['田径场',-176,171],['篮球场',-192,52],['体育馆',-164,-24],['游泳馆',-212,-24],['礼堂',-66,158],
        ['知味楼',-3,138],['公寓 A',156,-25],['公寓 B',137,37],['实验楼',-84,-45],['一教',-84,-16],['二教',-84,28],['三教',-84,66],['科学楼',-84,102],['行政楼',0,48],['正门',0,-65]]){
      ctx.strokeStyle='#fff';ctx.fillStyle='#25425a';
      ctx.strokeText(text,x,-y);ctx.fillText(text,x,-y);
    }
    ctx.restore();
  }
  ctx.translate(player.x,player.y);ctx.rotate(-yaw);
  ctx.scale(1/scale,1/scale);
  const r=zoom?22:18;
  poly([[0,r],[-r*.72,-r*.72],[0,-r*.4],[r*.72,-r*.72]],'#c33325');
  ctx.lineWidth=4;ctx.strokeStyle='white';ctx.stroke();
}



















