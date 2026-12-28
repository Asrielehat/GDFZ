// One mouse owner at a time. A late browser grant must not capture a menu.
export function mouseLook(surface,turn,reset,message){
  let pending=false,active=false,denied=false,unlockedAt=-Infinity;
  const locked=()=>document.pointerLockElement===surface;
  function fail(){
    if(!pending||locked())return;
    pending=false;denied=true;
    message('鼠标未锁定。请再点画面，或在独立浏览器中打开。')
  }
  function request(){
    if(pending||document.pointerLockElement||document.hidden)return;
    pending=true;
    try{surface.requestPointerLock()?.catch(fail)}catch{fail()}
  }
  function release(){
    pending=false;
    if(locked())document.exitPointerLock()
  }
  document.addEventListener('pointerlockerror',fail);
  document.addEventListener('pointerlockchange',()=>{
    if(locked()){
      if(!pending&&!active){release();return}
      active=true;pending=denied=false;
      surface.dataset.captured='true'
    }else if(active){
      active=false;unlockedAt=performance.now();
      delete surface.dataset.captured;
      reset()
    }
  });
  document.addEventListener('mousemove',e=>{
    if(active&&locked())turn(e.movementX,e.movementY)
  });
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
  return {request,release,locked,get pending(){return pending},get denied(){return denied},
    get justReleased(){return performance.now()-unlockedAt<350}}
}
