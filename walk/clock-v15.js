// Authoritative server clock. Monotonic time prevents client clock drift between syncs.
export function worldClock(){
 let anchor=null, refreshing=false;
 async function sync(){
   if(location.protocol==='file:'||refreshing)return;
   refreshing=true;
   try{
     const start=performance.now();
     const r=await fetch('/world-clock',{cache:'no-store'});
     if(!r.ok)throw Error('clock unavailable');
     const data=await r.json(),end=performance.now();
     if(!Number.isFinite(data.now))throw Error('invalid clock');
     anchor={ms:data.now+(end-start)/2,at:end};
   }catch{}finally{refreshing=false}
 }
 sync();setInterval(sync,30000);
 return {
   synced:()=>anchor!==null,
   minute:()=>{const now=anchor?anchor.ms+performance.now()-anchor.at:Date.now();const d=new Date(now+8*3600000);return d.getUTCHours()*60+d.getUTCMinutes();}
 };
}
