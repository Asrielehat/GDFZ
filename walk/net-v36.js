import {wearing,earn} from './badges-v36.js';
import {POSE_HZ_MS, cleanChat} from './protocol.js';
import {blocked} from './words.js';
import {announceFrom, clientId} from './admin.js';

export function connectCampus(handlers){
  if(location.protocol === 'file:'){
    handlers.status?.({online:false, text:'单机漫游'});
    return {enter(){}, sendPose(){}, sendLook(){}, sendChat(){return false}, sendFeedback(){return false}, sendAdmin(){return false}, close(){}};
  }
  const url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
  let ws, closed=false, joined=false, wait=600, lastPose=0, profile, pose;
  function status(online, text){ handlers.status?.({online, text}); }
  function open(){
    if(closed) return;
    status(false, '正在连接校园…');
    ws = new WebSocket(url);
    ws.onopen = () => {
      wait = 600;
      if(profile) ws.send(JSON.stringify({t:'join', title:wearing(), profile, pose, client:clientId()}));
    };
    ws.onmessage = event => {
      let data;
      try { data = JSON.parse(event.data); } catch { return; }
      if(data.t === 'welcome'){
        joined = true;
        status(true, (data.peers.length + 1) + ' 人在校园');
        handlers.welcome?.(data);
      } else if(data.t === 'join'){
        handlers.join?.(data);
        handlers.count?.();
      } else if(data.t === 'pose') handlers.pose?.(data);
      else if(data.t==='lunch')earn('lunch');
      else if(data.t === 'look') handlers.look?.(data);
      else if(data.t === 'chat') handlers.chat?.(data);
      else if(data.t === 'announce') handlers.announce?.(data);
      else if(data.t === 'muted') handlers.muted?.(data);
      else if(data.t === 'admin') handlers.admin?.(data);
      else if(data.t === 'feedback') handlers.feedback?.(data);
      else if(data.t === 'leave'){
        handlers.leave?.(data);
        handlers.count?.();
      } else if(data.t === 'error') handlers.error?.(data.message);
    };
    ws.onclose = () => {
      joined = false;
      handlers.reset?.();
      if(closed) return;
      status(false, '连接断开，正在重试…');
      setTimeout(open, wait);
      wait = Math.min(8000, wait * 1.6);
    };
  }
  open();
  return {
    enter(nextProfile, nextPose){
      profile = nextProfile;
      pose = nextPose;
      if(ws?.readyState === 1) ws.send(JSON.stringify({t:'join', title:wearing(), profile, pose, client:clientId()}));
    },
    sendPose(next){
      pose = next;
      const now = performance.now();
      if(!joined || now - lastPose < POSE_HZ_MS) return;
      lastPose = now;
      ws.send(JSON.stringify({t:'pose', ...next}));
    },
    sendLook(next){
      profile = next;
      if(joined) ws.send(JSON.stringify({t:'look', title:wearing(), profile}));
    },
    sendChat(text){
      const clean = cleanChat(text);
      if(!clean || !joined) return false;
      if(blocked(clean)){
        handlers.error?.('这句话不能发送');
        return false;
      }
      ws.send(JSON.stringify({t:'chat', text:clean}));
      return true;
    },
    sendFeedback(subject, content){
      if(!joined) return false;
      ws.send(JSON.stringify({t:'feedback', subject, content}));
      return true;
    },
    sendAdmin(payload){
      if(!joined) return false;
      if(payload?.announce != null){
        const text = announceFrom(payload.announce);
        if(!text){
          handlers.error?.('通知内容无效');
          return false;
        }
        ws.send(JSON.stringify({t:'admin', announce:text}));
        return true;
      }
      ws.send(JSON.stringify({t:'admin', ...payload}));
      return true;
    },
    close(){
      closed = true;
      ws?.close();
    }
  };
}