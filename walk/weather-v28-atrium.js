// Fixed Guangzhou University Town location. No player information goes into this request.
export const weatherUrl='https://api.open-meteo.com/v1/forecast?latitude=23.04&longitude=113.39&current=temperature_2m,weather_code,cloud_cover,precipitation,wind_speed_10m&timeformat=unixtime&timezone=Asia%2FShanghai';
const key='gdfz.weather.panyu.v1',interval=15*60*1000;
export function conditions(data,now=Date.now()){
  if(!data)return null;
  const {time,temperature_2m:t,weather_code:c,cloud_cover:cloud,precipitation:mm,wind_speed_10m:wind}=data;
  if(![time,t,c,cloud,mm,wind].every(Number.isFinite)||now-time*1000>2*3600000||time*1000>now+900000||cloud<0||cloud>100||mm<0||c<0||c>99)return null;
  const fog=c===45||c===48,storm=c>=95;
  const rain=storm||mm>.01||(c>=51&&c<=67)||(c>=80&&c<=82);
  const label=storm?'雷雨':fog?'有雾':rain?(mm>=2||[65,82].includes(c)?'大雨':c>=80?'阵雨':mm>=.6?'中雨':'小雨'):c===3?'阴':c===2?'多云':c===1?'晴间多云':'晴';
  return {label,temp:Math.round(t),cloud:Math.max(cloud/100,rain?.86:fog?.8:c===3?.93:0),
    rain:rain?Math.min(1,.22+mm*.33+(storm?.32:0)):0,fog,wind:Math.min(1,wind/45),time};
}
export function startWeather(show){
  let recent,last=0,busy=false;
  function restore(){
    try{
      const saved=JSON.parse(localStorage.getItem(key));
      if(saved?.savedAt>last&&saved.savedAt<=Date.now()&&conditions(saved.data)){
        recent=saved.data;last=saved.savedAt;
      }
    }catch{}
  }
  async function refresh(){
    if(busy||document.hidden)return;
    restore();
    if(Date.now()-last<interval&&conditions(recent)){show(conditions(recent),'cache');return}
    busy=true;
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
    try{
      const response=await fetch(weatherUrl,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
      if(!response.ok)throw Error('weather unavailable');
      const data=(await response.json()).current,value=conditions(data);
      if(!value)throw Error('weather expired');
      recent=data;last=Date.now();
      try{localStorage.setItem(key,JSON.stringify({data,savedAt:last}))}catch{}
      show(value,'live');
    }catch{
      const value=conditions(recent);
      show(value,value?'cache':'offline');
    }finally{busy=false;clearTimeout(timer)}
  }
  restore();
  if(recent)show(conditions(recent),'cache');
  refresh();setInterval(refresh,interval);
  document.addEventListener('visibilitychange',()=>{if(Date.now()-last>=interval)refresh()});
}


