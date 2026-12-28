import {core,levels,landing} from './world-v28-atrium.js';
export function addLifts(player,go,reset,notify){
  const holder=document.createElement('div');
  holder.innerHTML=`<style>
  #rideButton{position:fixed;z-index:8;bottom:max(22%,110px);left:50%;transform:translateX(-50%);border-radius:28px;padding:12px 20px;background:#ffe1a3;color:#143746;font-weight:bold;box-shadow:0 4px 18px #092b3b44;white-space:nowrap}
  #liftPanel{width:min(356px,91vw);padding:25px;background:#f6f4ec}
  #liftPanel h2{margin-bottom:8px}#liftPanel p{color:#496272;margin:4px 0 18px;font-size:14px}
  #liftGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
  #liftGrid button{border-radius:12px;background:#e0e7e6;padding:12px 0;font-size:20px;font-weight:bold;color:#153a44}
  #liftGrid button:disabled{background:#145b56;color:white;cursor:default}
  #liftGrid button:hover:not(:disabled){background:#ffda91}
  #rideMask{position:fixed;inset:0;z-index:1000;background:linear-gradient(90deg,#183544,#315260 49.8%,#142f39 50%,#315260 50.2%,#183544);color:#fff;text-align:center;padding-top:36vh;letter-spacing:2px;font-size:17px}
  #rideMask strong{display:block;font-size:52px;color:#ffe1a3;margin:12px}
  </style><button hidden id="rideButton">乘电梯</button>
  <dialog id="liftPanel"><button class="close" aria-label="关闭">×</button><h2>选择楼层</h2><p></p><div id="liftGrid"></div></dialog>
  <div hidden id="rideMask"></div>`;
  document.body.append(holder);
  const panel=holder.querySelector('dialog'),btn=holder.querySelector('#rideButton'),mask=holder.querySelector('#rideMask'),grid=holder.querySelector('#liftGrid');
  panel.querySelector('.close').onclick=()=>panel.close();
  let here,trip;
  const floorBtns=levels.map((_,i)=>{
    const b=document.createElement('button');b.textContent=(i+1)+'F';b.dataset.level=i+1;grid.append(b);
    b.onclick=()=>{
      if(!here||i===here.k||trip)return;
      panel.close();reset();btn.hidden=true;
      trip={start:performance.now(),time:540+Math.abs(i-here.k)*420,i,c:here};
      mask.hidden=false;
      mask.innerHTML='学生公寓 '+here.letter+' 栋<strong></strong>前往 '+(i+1)+'F';
      player.x=here.cx+here.e*17.79;player.y=here.cy+here.s*2.02;
      player.vy=0;player.air=false;
    };
    return b;
  });
  function open(){
    if(!here?.lift||trip||panel.open)return;
    reset();panel.querySelector('p').textContent='公寓 '+here.letter+' · '+(here.e<0?'正门侧':'对面')+'电梯　当前 '+(here.k+1)+'F';
    floorBtns.forEach((b,i)=>b.disabled=i===here.k);
    panel.showModal();
  }
  btn.onclick=open;
  return {open,blocked:()=>!!trip||panel.open,available:()=>!btn.hidden,
    tick(time){
      if(trip){
        const {start,time:duration,i,c}=trip,t=Math.min(1,Math.max(0,(time-start)/duration));
        const f=c.k+(i-c.k)*t*t*(3-2*t);
        player.z=.105+f*3.55;
        mask.firstElementChild.textContent=(i>c.k?'↑ ':'↓ ')+(1+Math.round(f))+'F';
        if(t===1){
          trip=null;go(landing(c,i));mask.hidden=true;
          notify('公寓 '+c.letter+' · 已到达 '+(i+1)+'F');
        }
        return true;
      }
      here=core(player.x,player.y,player.z);
      btn.hidden=!here?.lift||player.air;
      if(!btn.hidden)btn.textContent='↕  乘电梯  ·  '+(here.k+1)+'F   [E]';
      return false;
    }
  };
}










