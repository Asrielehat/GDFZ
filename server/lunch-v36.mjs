import {existsSync,readFileSync,writeFileSync} from 'node:fs';
// Ground-floor footprint of 知味楼 in v28_atrium/layout.json.
const c=Math.cos(Math.PI/36),s=Math.sin(Math.PI/36);
function inside({x,y,z}){
 const dx=x+3,dy=y-138;
 return Math.abs(dx*c-dy*s)<=34&&Math.abs(dx*s+dy*c)<=17&&z<3
}
export function lunchRace(file){
 let claimed=existsSync(file)?readFileSync(file,'utf8').trim():'';
 return (before,after,now)=>{
   if(Math.abs(after.x+3)>36||Math.abs(after.y-138)>21||!inside(after)||inside(before))return false;
   if(Math.hypot(after.x-before.x,after.y-before.y)>3)return false;
   const local=now+28800000,day=String(Math.floor(local/86400000)),minute=Math.floor(local/60000)%1440;
   if(claimed===day||minute<720||minute>=780)return false;
   try{writeFileSync(file,day)}catch(e){console.warn('Lunch record unavailable',e.code);return false}
   claimed=day;return true
 }
}