import {plan,layout} from './detail/plan.js';
const PI=Math.PI,TAU=2*PI;
const water='#86cad9',paper='#fef8ec',green='#9ec7a1';
const terra='#c47a5e',sand='#efd4a4',ink='#234357';
// XY coordinates use exactly the same canvas transform for geometry,
// clickable labels and the player marker. +Y points from the gate to campus.
const sheet={x:-320,y:332,w:592,h:464,ppm:4};
let base;
function rect(c,colour,x,y,w,h,a=0,r=0){
  c.save();c.translate(x,y);c.rotate(a);c.fillStyle=colour;
  c.beginPath();if(r)c.roundRect(-w/2,-h/2,w,h,r);else c.rect(-w/2,-h/2,w,h);
  c.fill();c.restore();
}
function disk(c,x,y,r,colour){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=colour;c.fill();
}
function line(c,points,color,width=1,closed=false,fill){
  c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  if(closed)c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
}
function box(c,x,y,w,d,a,colour){
  rect(c,'#617a7138',x+1.21,y-1.85,w+1.2,d+1.2,a,1.61);
  rect(c,'#fff8e7',x,y,w+.92,d+.92,a,1.28);
  rect(c,colour,x,y,w,d,a,1.16);
  if(d>6&&w>6)rect(c,'#ffffff37',x,y,w-3.2,d-2.9,a,.77);
}
function track(c){
  c.save();c.translate(-176,170);c.rotate(-.41887902);
  rect(c,'#abcba5',0,0,105,189,0,52);
  rect(c,'#cb785d',0,0,92.52,176.91,0,46.26);
  for(let i=0;i<=8;i++){
    const r=36.5+i*1.22;
    c.beginPath();c.roundRect(-r,-42.195-r,r*2,84.39+r*2,r);c.strokeStyle='#ffeade';c.lineWidth=i%2?.159:.239;c.stroke();
  }
  rect(c,'#67a98e',0,0,72.86,157.25,0,36.43);
  for(let j=-2;j<3;j++)rect(c,'#70b097',0,j*21,68,10.5);
  const stripe='#ffffffdc';
  line(c,[[-34,-52.5],[34,-52.5],[34,52.5],[-34,52.5]],stripe,.58,true);
  line(c,[[-34,0],[34,0]],stripe,.46);
  for(const s of [-1,1]){
    line(c,[[-20,52.5*s],[-20,36*s],[20,36*s],[20,52.5*s]],stripe,.43);
    line(c,[[-9.13,52.5*s],[-9.13,47*s],[9.13,47*s],[9.13,52.5*s]],stripe,.42);
  }
  c.beginPath();c.arc(0,0,9.15,0,TAU);c.lineWidth=.51;c.strokeStyle=stripe;c.stroke();
  box(c,57.02,0,14.15,89.42,0,'#cdb495');
  for(let i=0;i<5;i++)rect(c,'#ae8e78',53+i*2,0,.44,84);
  c.restore();
}
function courts(c){
  rect(c,'#6fac9f',-192,52,93,64,0,1.82);
  for(const a of plan.draw){
    if(a[0]!=='box'||a[3]<-241||a[3]>-145||a[4]<18||a[4]>86||a[5]>.201)continue;
    if(Math.max(a[6],a[7])>12&&Math.min(a[6],a[7])>2)rect(c,'#6ba89d',a[3],a[4],a[6],a[7],a[9]);
  }
  for(const side of [-1,1])for(let j=-2;j<=2;j++){
    const x=-192+j*18,y=52+side*15.5;
    rect(c,'#77b2a5',x,y,15.5,28.4,0,.43);
    line(c,[[x-7.5,y-14],[x+7.5,y-14],[x+7.5,y+14],[x-7.5,y+14]],paper,.31,true);
    line(c,[[x-7.5,y],[x+7.5,y]],paper,.28);
    c.beginPath();c.arc(x,y,2.36,0,TAU);c.strokeStyle=paper;c.lineWidth=.33;c.stroke();
    for(const s of [-1,1])rect(c,'#abd4c2',x,y+s*10.92,4.82,5.76);
  }
  box(c,-212,-24,28.2,53.4,0,water);
  for(let x=-222;x<=-202;x+=2.5)rect(c,'#e0f5f5',x,-24,.33,48);
}
function paperMap(){
  const p=document.createElement('canvas'),s=sheet.ppm;
  p.width=sheet.w*s;p.height=sheet.h*s;
  const c=p.getContext('2d');
  c.setTransform(s,0,0,-s,-sheet.x*s,sheet.y*s);
  c.lineJoin=c.lineCap='round';
  rect(c,'#e5eee7',-24,100,594,465);
  for(let x=-320;x<=277;x+=20)rect(c,'#99b3a52d',x,100,.29,465);
  for(let y=-140;y<=333;y+=20)rect(c,'#99b3a52d',-24,y,594,.29);
  line(c,layout.boundary,'#77a692',1.27,true,'#c2dbb5');
  for(const [z,p] of layout.surfaces){
    if(z<0||z>.12||p.length>94)continue;
    line(c,p,'',0,true,paper);
  }
  for(const [lo,hi,p,t] of layout.volumes){
    if(t!==1||hi<.026||hi>.218)continue;
    const major=Math.hypot(p[0][0]-p[2][0],p[0][1]-p[2][1]);
    if(major>1.8&&major<105)line(c,p,'',0,true,paper);
  }
  rect(c,'#afbfc0',-37,-87,532,24.63);
  for(let x=-297;x<226;x+=8)rect(c,'#f9f5e2',x,-87,4.681,.57);
  rect(c,'#f5e6cd',0,-40,24.1,63.05);
  rect(c,'#f6ebd6',0,1,42.5,39.6,0,18.1);
  disk(c,0,0,11.15,'#dbad90');disk(c,0,0,10.18,'#74a376');
  disk(c,0,0,6.71,'#e4d7b6');
  for(const [x,y,r] of [[52,12,6],[56,20,5],[55,25,6],[50,31,5]])disk(c,x,y,r,water);
  rect(c,'#c0a580',55,21.5,18,2.54);
  rect(c,'#ebd4ac',59.11,12.42,11.5,1.85);
  disk(c,53.29,12.42,3.67,'#70965a');disk(c,53.29,12.42,2.91,'#ab5041');
  for(const t of plan.trees){
    if(t.external)continue;
    const r=t.r*.71;
    disk(c,t.x+.462,t.y-.476,r,'#679875aa');
    disk(c,t.x,t.y,r,'#8ab885');
    disk(c,t.x-r*.24,t.y+r*.267,r*.71,'#a4c987');
  }
  courts(c);track(c);
  for(const b of layout.zones){
    if(['outdoor','garden'].includes(b.kind)||b.name==='行政楼')continue;
    const col=b.kind==='academic'?(b.name==='教学连廊'?'#d5ab8a':terra):
      ['dorm','residential'].includes(b.kind)?'#c89470':b.kind==='arts'?'#d8845c':'#bd8369';
    box(c,b.x,b.y,b.w,b.d,b.a,col);
  }
  for(const [x,y] of [[157,-25],[137,37]]){
    for(const s of [-1,1])box(c,x+26.33*s,y,8.527,25.114,0,'#bc7f62');
    rect(c,'#dfcdad',x,y,27.92,13.97,0,1.18);
    rect(c,'#95c89a',x,y,22,10.8,0,1.28);
    for(const s of [-1,1])rect(c,'#91664d',x+21.7*s,y,3.05,8.23);
  }
  rect(c,'#b9d6aa',75,98.7,24.91,17.92,0,2.12);
  disk(c,54.98,-50.39,6.56,'#aa654d');
  for(const s of [-1,1]){
    box(c,24.15*s,34.6,36.24,12.12,-.277*s,terra);
    box(c,14.34*s,46.53,6.34,13.7,0,sand);
  }
  box(c,0,37.53,17,12.45,0,terra);
  box(c,12.94,-66.4,12.622,6.1,0,'#a45a46');
  box(c,-14.6,-65.6,6.376,3.176,0,'#a84137');
  for(const p of plan.lifts){rect(c,'#356f79',p.x,p.y,3.18,3.18,0,.4)}
  return p;
}
const markers=[
  ['生物园',-218,252],['地理园',-170,276],['田径场',-176,180],['田径场看台',-115,137,'看台'],
  ['大礼堂',-62,162],['知味楼',-2,140],['教师公寓',74,95],['篮球场',-195,52],
  ['游泳馆',-220,-25],['体育馆',-162,-25],['新能源汽车展区',-83,-48,'科学楼'],
  ['普通教室',-87,-13,'教学楼 1'],['二楼教室',-87,25,'教学楼 2'],
  ['教学楼 3',-86,59],['信息教室',-81,96,'信息楼'],
  ['图书馆阅览厅',0,66,'图书馆'],['行政楼门厅',-3,35,'行政楼'],
  ['圆广场',0,0],['国医西路正门',0,-63,'正门'],['艺术楼',82,-44],
  ['公寓 A 庭院',158,-24,'A 栋'],['公寓 B 庭院',139,39,'B 栋'],
  ['学子亭',104,8],['思源苑',55,23]
];
export const campusMarks=markers;
function floor(c,b){
  const {x,y,a,w,d,level,levels,kind}=b,z=levels[level];
  c.save();c.translate(x,y);c.rotate(a);
  c.fillStyle='#fff3da';c.fillRect(-w/2,-d/2,w,d);
  c.beginPath();c.rect(-w/2,-d/2,w,d);c.clip();
  c.rotate(-a);c.translate(-x,-y);
  for(const [low,high,points,type] of layout.volumes){
    if(type===1||high<z+.181||low>z+(kind==='hall'?4.1:1.648))continue;
    if(Math.abs(points[0][0]-x)>w+d||Math.abs(points[0][1]-y)>w+d)continue;
    line(c,points,'',0,true,high>z+2.1&&kind!=='hall'?'#416475':'#c99679');
  }
  c.translate(x,y);c.rotate(a);
  const stairs=[...(b.stairs||[])];
  if(kind==='arts')for(let i=0;i<3;i++)stairs.push([19.8,2.66,5.755,4.46,i]);
  for(const [u,v,l,h,i] of stairs){
    if(i!==level&&i+1!==level)continue;
    rect(c,'#317d8b',u,v,l,h);
    for(let j=1;j<6;j++)rect(c,'#f8f8e7',u,v+(j/6-.5)*h,l*.84,h*.047);
  }
  c.restore();
}
const font='"Microsoft YaHei",sans-serif';
function tag(c,x,y,text,size,active){
  c.font='600 '+size+'px '+font;
  const w=c.measureText(text).width+size*1.03,h=size*1.48;
  rect(c,'#163c4836',x,y+2.25,w,h,0,h/2);
  rect(c,active?'#0b5a62':'#fffdf4f7',x,y,w,h,0,h/2);
  c.fillStyle=active?'white':ink;c.textAlign='center';c.textBaseline='middle';
  c.fillText(text,x,y+.6);
  return {x:x-w/2,y:y-h/2,w,h};
}
export function paintPlan(canvas,player,yaw,current,opt=null){
  base??=paperMap();
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const mini=!opt,small=mini&&current&&!['outdoor','garden'].includes(current.kind);
  const unit=small?({gym:61,dorm:25,food:67,hall:49,arts:47,residential:55}[current.kind]||45):103;
  const s=mini?w/unit:Math.min(w/558,h/429)*opt.zoom;
  const x=mini?player.x:opt.x,y=mini?player.y:opt.y;
  const X=a=>w/2+(a-x)*s,Y=b=>h/2+(y-b)*s;
  c.resetTransform();c.fillStyle='#e5eee7';c.fillRect(0,0,w,h);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality=mini?'low':'high';
  c.drawImage(base,X(sheet.x),Y(sheet.y),sheet.w*s,sheet.h*s);
  if(small){
    c.save();c.translate(X(0),Y(0));c.scale(s,-s);floor(c,current);c.restore();
  }
  const hit=[];
  if(!mini){
    for(const [id,u,v,label=id] of markers){
      if(!opt.available.has(id))continue;
      const active=opt.hover===id||opt.highlight===id;
      const r=tag(c,X(u),Y(v),label,26.5,active);
      hit.push({...r,id});
    }
    if(opt.highlight){
      const stop=opt.available.get(opt.highlight);
      if(stop){
        const [name,u,v]=stop,a=X(u),b=Y(v);
        c.beginPath();c.arc(a,b,15,0,TAU);c.lineWidth=6;c.strokeStyle='#fff';c.fillStyle='#106d74';c.fill();c.stroke();
        const size=24;
        c.font='600 '+size+'px '+font;
        const m=c.measureText(name).width/2+26;
        tag(c,Math.max(m,Math.min(w-m,a)),Math.max(26,Math.min(h-28,b-44)),name,size,true);
      }
    }
    // The survey is rotated. True north points down and to the left.
    c.save();c.translate(w-66,72);disk(c,0,0,43,'#fffefaee');
    c.rotate(-2.467);line(c,[[0,-23],[-10,14],[0,8],[10,14]],'#fff',2,true,'#ae513b');
    c.restore();c.fillStyle=ink;c.font='bold 21px '+font;c.fillText('北',w-101,117);
    const metres=opt.zoom<1.74?50:20;
    const len=s*metres;
    c.textAlign='right';c.textBaseline='bottom';c.font='600 22px '+font;
    c.fillStyle=ink;c.fillText(metres+' m',w-49,h-58);
    line(c,[[w-49-len,h-56],[w-49-len,h-44],[w-49,h-44],[w-49,h-56]],ink,3.5);
  }
  c.save();c.translate(X(player.x),Y(player.y));c.rotate(yaw);
  const r=mini?21:18;
  c.beginPath();c.moveTo(0,0);c.arc(0,0,r*2.97,-2.08,-1.06);c.closePath();
  const beam=c.createRadialGradient(0,0,0,0,0,r*2.88);
  beam.addColorStop(0,'#f38458a5');beam.addColorStop(1,'#f3845811');c.fillStyle=beam;c.fill();
  line(c,[[0,-r],[-r*.73,r*.739],[0,r*.501],[r*.73,r*.739]],'#fff',4.1,true,'#d0412e');
  c.restore();
  return {hit,s};
}
