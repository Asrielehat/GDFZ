const tau=Math.PI*2,c=Math.cos(Math.PI*24/180),s=Math.sin(Math.PI*24/180);
const key='gdfz.exploration.1';
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function onTrack(x,y){
 const u=(x+176)*c-(y-170)*s,v=(x+176)*s+(y-170)*c;
 const radius=Math.hypot(u,Math.max(0,Math.abs(v)-51));
 return radius>=30.65&&radius<=40.9
}
export function explorer(earn,storage){
 let total=0,floors=0,laps=0,dirty=false,lastSave=0;
 try{
   const data=JSON.parse(storage.getItem(key));
   total=Number(data?.total)||0;floors=data?.floors|0;laps=data?.laps|0
 }catch{}
 function save(){
   if(!dirty)return;
   try{storage.setItem(key,JSON.stringify({total,floors,laps}));dirty=false}catch{}
 }
 let prev,wet=0,row=0,roomId='',turn=0,night=0,edges=0;
 function reset(){prev=null;wet=row=turn=night=edges=0;save()}
 function sample(time,minute,{x,y,z},room,dorm,drenched){
   const elapsed=prev?(time-prev.time)/1000:0;
   const dt=elapsed>0&&elapsed<=2?elapsed:0;
   const walking=dt>0&&Math.hypot(x-prev.x,y-prev.y)<=dt*9+.45;
   if(!walking){turn=night=edges=row=wet=0}
   if(total<360000&&dt){total+=dt;dirty=true}
   if(total>=360000)earn('graduate');
   if(time-lastSave>=10000){save();lastSave=time}
   const classroom=room?.kind==='classroom';
   if(classroom&&minute<300)earn('study');
   const seat=classroom&&room.u>=2.25&&room.u<=3.92&&Math.abs(room.v)<4.12?
     room.x+'/'+room.y+'/'+room.level:'';
   row=seat&&seat===roomId&&walking?row+dt:0;
   roomId=seat;
   if(row>=600)earn('backrow');
   wet=drenched&&walking&&prev.drenched?wet+dt:0;
   if(wet>=300)earn('rain');
   if(dorm&&!dorm.stairs&&Math.abs(z-(.105+3.55*dorm.k))<.24){
     const bit=1<<(dorm.k+(dorm.letter==='B'?6:0));
     if(!(floors&bit)){floors|=bit;dirty=true;save()}
   }
   if(floors===4095)earn('warden');
   if(walking&&minute>=450&&minute<510&&Math.abs(x)<10&&prev.y< -69&&y>=-69)earn('late');
   const track=onTrack(x,y),angle=Math.atan2(y-170,x+176);
   if(track&&walking&&prev.track){
     turn+=delta(angle,prev.angle);
     if(Math.abs(turn)>=tau-1e-6){turn-=Math.sign(turn)*tau;laps++;dirty=true;save()}
   }else turn=0;
   if(laps>=10)earn('runner');
   // Wind around campus in either direction, passing all four outer districts.
   const bearing=Math.atan2(y-40,x+20);
   if((minute>=1320||minute<300)&&Math.hypot(x+20,y-40)>52){
     if(walking&&prev.nighttime)night+=delta(bearing,prev.bearing);
     edges|=(y< -40?1:0)|(x< -130?2:0)|(y>115?4:0)|(x>104?8:0);
     if(edges===15&&Math.abs(night)>=tau-1e-6)earn('nightwalk')
   }else night=edges=0;
   prev={time,x,y,track,angle,bearing,drenched,nighttime:!!edges}
 }
 return {sample,save,reset}
}