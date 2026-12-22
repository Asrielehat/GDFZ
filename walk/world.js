import layout from '../.work/layout.json' with {type:'json'};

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

export const stops=[
  ['国医西路正门',0,-89.5,0],['圆广场',-10,-20,.42],['行政楼',0,25,0],
  ['教学区',-52,-30,-1.55],['篮球场',-192,36.5,0],['田径场',-176,170,-.419],
  ['公寓 A 庭院',150,-25,Math.PI/2],['公寓 B 庭院',130,37,Math.PI/2],
  ['图书馆',0,86,Math.PI],...layout.entrances
];

export function roomAt(x,y,z){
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
export function zone(x,y,z=0){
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
  }
  for(const [name,a,b,,,,inside] of layout.entrances){
    if(!inside&&Math.hypot(x-a,y-b)<5.5)return name+' · 入口';
  }
  if(Math.abs(x-157)<31&&Math.abs(y+25)<21)return '公寓 A 庭院';
  if(Math.abs(x-137)<31&&Math.abs(y-37)<21)return '公寓 B 庭院';
  if(y<-63) return '国医西路正门';
  if(Math.abs(x)<40) return y<-26?'林荫大道':y<23?'圆广场':y<60?'行政楼':y<95?'图书馆':'生活区';
  if(x<-130) return y>84?'田径场':y>15?'篮球场':x<-193?'游泳池':'体育馆';
  if(x<-40) return y<115?'教学区':y<192?'礼堂周边':'运动区';
  return y>66?'综合楼周边':x>100?'公寓区':'校园东侧';
}

export function placePlayer(p,[,x,y,,height=0]){
  const z=ground(x,y,height);
  if(z<0)throw Error('Invalid start at '+[x,y,height]);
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

export function drawPlan(canvas,player,yaw,zoom){
  const ctx=canvas.getContext('2d'), w=canvas.width, h=canvas.height;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle='#dce8e9'; ctx.fillRect(0,0,w,h);
  const current=zoom?roomAt(player.x,player.y,player.z):null;
  const scale=zoom?w/({food:82,gym:76,dorm:25,hall:49,outdoor:60}[current?.kind]||122):Math.min(w/552,h/420);
  ctx.translate(w*.5,h*.5);
  ctx.scale(scale,-scale);
  ctx.translate(zoom?-player.x:23,zoom?-player.y:-109);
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
  ctx.fillStyle='#66b4c6';ctx.fillRect(-224.5,-49,25,50);
  ctx.fillStyle='#50a693';ctx.fillRect(-238,20,92,64);
  ctx.save();ctx.translate(-176,170);ctx.rotate(-.419);
  ctx.beginPath();ctx.roundRect(-36,-87,72,174,36);
  ctx.strokeStyle='#ca795d';ctx.lineWidth=9;ctx.stroke();ctx.restore();
  for(const [z,p] of layout.surfaces){
    if(z>=0||p.length!==4)continue;
    poly(p,'#637685');
  }
  for(const b of layout.zones){
    if(b.kind==='outdoor')continue;
    ctx.save();
    ctx.translate(b.x,b.y);
    ctx.rotate(b.a);
    ctx.fillStyle='#bf755c';
    ctx.fillRect(-b.w/2,-b.d/2,b.w,b.d);
    ctx.strokeStyle='#fff9e6';ctx.lineWidth=.74;
    ctx.strokeRect(-b.w/2,-b.d/2,b.w,b.d);
    ctx.fillStyle='#fbf6e9';
    ctx.fillRect(-2,-b.d/2-2,4,4);
    ctx.restore();
  }
  ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.fillStyle='#70aa7a';ctx.fill();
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
    for(let i=0;i<levels.length-1;i++){
      if(level!==i&&level!==i+1)continue;
      const u=width/2-2.75-4.32*i,run=(levels[i+1]-levels[i])*2.1;
      ctx.fillStyle='#276995';ctx.fillRect(u-1.9,-run/2,3.8,run);
      ctx.fillStyle='#fff';
      for(let j=1;j<6;j++)ctx.fillRect(u-1.65,(j/6-.5)*run,3.3,.47);
    }
    ctx.restore();
  }
  if(!zoom){
    ctx.save();ctx.scale(1,-1);
    ctx.font='bold 13px "Microsoft YaHei",sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3.6;ctx.lineJoin='round';
    for(const [text,x,y] of [['田径场',-176,171],['篮球场',-192,52],['体育馆',-164,-24],['礼堂',-66,158],
        ['知味楼',-3,138],['公寓 A',156,-25],['公寓 B',137,37],['教学区',-84,30],['行政楼',0,48],['正门',0,-65]]){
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
