import {layout,plan} from './detail/plan.js';
import {paintPlan} from './map-paint.js';

// Coordinates in this module stay in Blender's ground plane (+Y toward the school).
const cells = new Map(), step = 5;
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
  if(height<0)indexSolid(-2,extent,points,extent<=1.05?2:0);
  else indexSolid(-2,height,points,1);
}
for(const args of layout.volumes)indexSolid(...args);
const nearby=(x,y)=>cells.get(key(x,y))||[];
const radius=.306, bodyHeight=1.944, stair=.228, climb=1.02, impulse=5.45, gravity=15.6;
// Crouching changes clearance, never the network origin. Use the live rig's
// vertical travel, including hairstyle height. Older actors keep their defaults.
const stature=p=>p.standingHeight||bodyHeight;
const clearance=p=>stature(p)-(p.drop??.52)*(p.crouch||0);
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
  let h=0;
  for(const o of nearby(x,y)){
    if(!o.type||o.high<=h||o.high>limit+.0001)continue;
    if(contains(o,x,y,o.type===1?0:r))h=o.high;
  }
  return h;
}

export function floorBelow({x,y,z}){
  return support(x,y,z);
}
function blocked(x,y,feet,head,r,camera=false){
  for(const o of nearby(x,y)){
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

// Return false when the character must stay low. Don't force a player through
// a beam or into a rescue teleport just because the crouch key was released.
export function stance(p,want,dt){
  const canRise=!blocked(p.x,p.y,p.z,p.z+stature(p),radius);
  const low=!p.air&&(want||!canRise);
  // Integrate a linear phase, then ease both the body and the camera.
  // Resuming a partially completed crouch does not cause an eye-height jump.
  const phase=p.stancePhase??(p.crouch??0);
  const next=phase+Math.min(.12,dt)*(low?1/.31:-1/.26);
  const t=p.stancePhase=Math.min(1,Math.max(0,next));
  p.crouch=t*t*(3-2*t);
  return canRise;
}

export const stops=[
  ['国医西路正门',0,-89.5,0,0,.136],['圆广场',-10,-20,.42,0,.164],['行政楼',-7,12.6,.32,.33,.27],
  ['教学区',-51,-31,-1.52,0,.16],['篮球场',-192,36.5,0],['田径场',-176,170,1.89,0,.068],
  ['公寓 A 庭院',150,-25,Math.PI/2],['公寓 B 庭院',130,37,Math.PI/2],
  ['图书馆',0,84,Math.PI,0,.26],...layout.entrances,...plan.places,
  ...plan.lifts.map(l=>[l.name,l.x,l.y,l.yaw,l.levels[0],.011])
];

export function roomAt(x,y,z){
  for(const b of layout.zones){
    const dx=x-b.x,dy=y-b.y,c=Math.cos(b.a),s=Math.sin(b.a);
    const u=dx*c+dy*s,v=dy*c-dx*s;
    if(Math.abs(u)>b.w*.5||Math.abs(v)>b.d*.5)continue;
    if(b.kind==='dorm'&&z>3.53)continue;
    let level=0;
    while(level+1<b.levels.length && z+.15>=b.levels[level+1])level++;
    return {...b,u,v,level};
  }
  return null;
}
export function zone(x,y,z=0){
  const lift=plan.lifts.find(l=>Math.hypot(x-l.x,y-l.y)<2.28);
  if(lift){
    const i=lift.levels.findIndex(height=>Math.abs(height-z)<.4);
    if(i>=0)return lift.name+' · '+(i+1)+'F';
  }
  if(x<-95&&y>80){
    const u=(x+176)*.913545-(y-170)*.406737;
    const v=(x+176)*.406737+(y-170)*.913545;
    if(u>50.5&&u<65.6&&Math.abs(v)<46.1)return '田径场看台';
    if(Math.hypot(u,Math.max(0,Math.abs(v)-42.195))<47.6)return '田径场';
  }
  const site=roomAt(x,y,z);
  if(site){
    const {kind,name,level,v}=site;
    if(kind==='food')return name+' · '+['一楼','二楼','三楼'][level];
    if(kind==='gym')return ['体育馆 1F · 羽毛球馆','体育馆 2F · 乒乓球室','体育馆 3F · 篮球馆'][level];
    if(kind==='hall')return name+(v<-17.4?' · 前厅':v>12.2?' · 舞台':' · 观众席');
    if(kind==='dorm'){
      const u=Math.abs(site.u);
      return name.replace('一楼',u<3?'一楼通道':u<7.6?'一楼盥洗室':'一楼寝室');
    }
    if(kind==='outdoor')return '篮球场';
    if(kind==='arts'){
      const u=site.u+22.8;
      const space=v>4.83?'连廊':u>=39.6?'楼梯':[
        ['美术室','小礼堂'],['音乐室','器乐排练室'],['舞蹈室','合唱室'],['作品展厅','素描室']
      ][level][u>=19.8?1:0];
      return '艺术楼 '+(level+1)+'F · '+space;
    }
    return name+(site.levels.length>1?' · '+(level+1)+'F':'');
  }
  for(const [name,a,b,,,,inside] of layout.entrances){
    if(!inside&&Math.hypot(x-a,y-b)<5.5)return name+' · 入口';
  }
  if(z>3.53){
    for(const [letter,cx,cy] of [['A',157,-25],['B',137,37]]){
      if(Math.abs(x-cx)<31&&Math.abs(y-cy)<21)
        return '公寓 '+letter+' · '+(Math.round((z-.21)/3.55)+1)+'F 连廊';
    }
  }
  if(Math.abs(x-157)<31&&Math.abs(y+25)<21)return '公寓 A 庭院';
  if(Math.abs(x-137)<31&&Math.abs(y-37)<21)return '公寓 B 庭院';
  if(y<-63) return '国医西路正门';
  if(x>45&&x<108&&y<-12&&y>=-59)return '艺术楼外';
  if(Math.hypot(x-53.29,y-12.42)<3.73)return '思源苑 · 水亭';
  if(x>41&&x<71&&y>=-2&&y<=43)return '思源苑';
  if(Math.abs(x)<40) return y<-26?'林荫大道':y<12?'筑梦扬帆广场':y<50?'行政楼':y<95?'图书馆':'生活区';
  if(x<-130) return y>84?'田径场':y>15?'篮球场':x<-193?'游泳池':'体育馆';
  if(x<-40) return y<115?'教学区':y<192?'礼堂周边':'运动区';
  return y>66?'综合楼周边':x>100?'公寓区':'校园东侧';
}

export function placePlayer(p,[,x,y,,height=0]){
  const z=ground(x,y,height);
  if(z<0)throw Error('Invalid start at '+[x,y,height]);
  Object.assign(p,{x,y,z,vy:0,air:false,landing:0,crouch:0,stancePhase:0});
}
function tryStep(p,x,y){
  if(!inside(x,y))return false;
  const h=support(x,y,p.z+(p.air?0:climb));
  const stepTo=!p.air && h>=p.z-stair?h:p.z;
  if(blocked(x,y,stepTo,stepTo+clearance(p),radius))return false;
  p.x=x;p.y=y;p.z=stepTo;
  return true;
}
function rescue(p){
  const head=clearance(p);
  if(inside(p.x,p.y) && !blocked(p.x,p.y,p.z,p.z+head,radius))return;
  const top=support(p.x,p.y,p.z+climb);
  if(top>p.z+.02 && !blocked(p.x,p.y,top,top+head,radius)){
    p.z=top;p.vy=0;p.air=false;return;
  }
  for(let r=.1;r<=2.6;r+=.1){
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;
      if(!inside(x,y))continue;
      const z=support(x,y,p.z+climb);
      if(blocked(x,y,z,z+head,radius) || Math.abs(z-p.z)>1.25)continue;
      p.x=x;p.y=y;p.z=z;p.vy=0;p.air=false;return;
    }
  }
}
// Substeps prevent tunnelling through door frames at sprint speed or low FPS.
export function move(p,dx,dy,dt=0,jump=false){
  if(!Number.isFinite(p.z))placePlayer(p,['',p.x,p.y,0]);
  rescue(p);
  if(jump&&!p.air&&!blocked(p.x,p.y,p.z,p.z+stature(p),radius)){
    p.vy=impulse;p.air=true;p.landing=0;p.crouch=0;p.stancePhase=0;
  }
  const head=clearance(p);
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
        if(o.low<p.z+head-.0001||o.low>next+head)continue;
        if(contains(o,p.x,p.y,radius)){
          next=o.low-head;p.vy=0;
        }
      }
    }
    if(next<=floor+.00001&&p.vy<=0){
      p.z=floor;p.air=false;p.landing=p.vy< -2?.14:0;p.vy=0;
    }else p.z=next;
  }
}

export function drawPlan(canvas,player,yaw,zoom){
  return paintPlan(canvas,player,yaw,roomAt(player.x,player.y,player.z),
    zoom ? null : {x:-24,y:105,zoom:1,available:new Map(stops.map(s=>[s[0],s]))});
}
