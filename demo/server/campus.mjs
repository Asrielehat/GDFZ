import {createServer} from 'node:http';
import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes, timingSafeEqual} from 'node:crypto';
import {WebSocketServer} from 'ws';
import {MAX_PLAYERS, chatFrom, joinFrom, poseFrom, networkProfile, wireProfile} from '../walk/protocol.js';
import {announceFrom, clientOk} from '../walk/admin.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const page = join(root, 'GDFZ_walk.html');
const dataDir = process.env.DATA_DIR || join(root, 'data');
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 8787);
const players = new Map();
const history = [];
const mutes = new Map();
let nextId = 1;
let adminKey = '';

function send(ws, data){
  if(ws.readyState === 1) ws.send(JSON.stringify(data));
}
function broadcast(data, except){
  const raw = JSON.stringify(data);
  for(const peer of players.values()){
    if(peer.ws !== except && peer.ws.readyState === 1) peer.ws.send(raw);
  }
}
function snapshot(){
  return [...players.values()].map(({id, profile, pose}) => ({id, profile, pose}));
}
function remember(entry){
  history.push(entry);
  if(history.length > 30) history.shift();
}
function drop(ws){
  const player = [...players.values()].find(p => p.ws === ws);
  if(!player) return;
  players.delete(player.id);
  broadcast({t:'leave', id:player.id});
}
function sameKey(given){
  const left = Buffer.from(String(given || ''));
  const right = Buffer.from(adminKey);
  return left.length === right.length && left.length > 0 && timingSafeEqual(left, right);
}
function muteList(){
  return [...mutes.values()].sort((a, b) => b.at - a.at);
}
function roster(){
  return [...players.values()].map(player => ({
    id: player.id,
    name: player.profile.name,
    client: player.client,
    muted: mutes.has(player.client)
  }));
}
function adminState(){
  return {t:'admin', ok:true, players:roster(), mutes:muteList()};
}
function saveMutes(){
  mkdirSync(dataDir, {recursive:true});
  writeFileSync(join(dataDir, 'mutes.json'), JSON.stringify(muteList()));
}
function loadMutes(){
  try{
    const list = JSON.parse(readFileSync(join(dataDir, 'mutes.json'), 'utf8'));
    if(!Array.isArray(list)) return;
    for(const item of list){
      const client = clientOk(item?.client);
      if(!client) continue;
      mutes.set(client, {
        client,
        name: typeof item.name === 'string' ? item.name.slice(0, 10) : '未知',
        at: Number(item.at) || Date.now()
      });
    }
  }catch{}
}
function loadAdminKey(){
  if(process.env.ADMIN_KEY) return process.env.ADMIN_KEY;
  mkdirSync(dataDir, {recursive:true});
  const file = join(dataDir, 'admin.key');
  if(existsSync(file)) return readFileSync(file, 'utf8').trim();
  const key = randomBytes(9).toString('base64url');
  writeFileSync(file, key + '\n', {mode:0o600});
  return key;
}
function tellMuted(client, on){
  for(const player of players.values()){
    if(player.client === client) send(player.ws, {t:'muted', on});
  }
}
function refreshAdmins(){
  const state = adminState();
  for(const player of players.values()){
    if(player.admin) send(player.ws, state);
  }
}

if(!existsSync(page)){
  console.error('Missing GDFZ_walk.html. Run npm run build first.');
  process.exit(1);
}

mkdirSync(dataDir, {recursive:true});
adminKey = loadAdminKey();
loadMutes();

const html = readFileSync(page);
const server = createServer((req, res) => {
  const url = req.url.split('?')[0];
  if(url === '/health'){
    res.writeHead(200, {'content-type':'application/json; charset=utf-8', 'cache-control':'no-store'});
    res.end(JSON.stringify({ok:true, players:players.size}));
    return;
  }
  if(url === '/' || url === '/index.html' || url === '/GDFZ_walk.html'){
    res.writeHead(200, {
      'content-type':'text/html; charset=utf-8',
      'cache-control':'no-cache',
      'x-content-type-options':'nosniff'
    });
    res.end(html);
    return;
  }
  res.writeHead(404, {'content-type':'text/plain; charset=utf-8'});
  res.end('Not found');
});

const wss = new WebSocketServer({
  server,
  path:'/ws',
  maxPayload: 2048,
  perMessageDeflate: false
});

wss.on('connection', ws => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  let joined = false;
  ws.on('message', raw => {
    let data;
    try { data = JSON.parse(String(raw)); }
    catch { return send(ws, {t:'error', message:'消息格式无效'}); }
    if(!data || typeof data !== 'object') return;
    if(data.t === 'join'){
      if(joined) return;
      if(players.size >= MAX_PLAYERS) return send(ws, {t:'error', message:'校园人数已满，请稍后再来'});
      const join = joinFrom(data);
      if(!join) return send(ws, {t:'error', message:'角色资料无效'});
      const id = String(nextId++);
      const client = clientOk(data.client) || ('s' + id.padStart(15, '0'));
      const player = {id, ws, client, admin:false, profile:wireProfile(join.profile), pose:join.pose, chatAt:0, poseAt:0, adminAt:0};
      players.set(id, player);
      joined = true;
      send(ws, {
        t:'welcome',
        id,
        peers:snapshot().filter(p => p.id !== id),
        chat:history.filter(entry => chatFrom(entry)),
        muted: mutes.has(client)
      });
      broadcast({t:'join', id, profile:player.profile, pose:player.pose}, ws);
      refreshAdmins();
      return;
    }
    const player = [...players.values()].find(p => p.ws === ws);
    if(!player) return;
    if(data.t === 'pose'){
      const now = Date.now();
      if(now - player.poseAt < 40) return;
      const pose = poseFrom(data);
      if(!pose) return;
      player.pose = pose;
      player.poseAt = now;
      broadcast({t:'pose', id:player.id, ...pose}, ws);
      return;
    }
    if(data.t === 'look'){
      const profile = wireProfile(networkProfile(data.profile));
      if(!profile) return;
      player.profile = profile;
      if(mutes.has(player.client)){
        mutes.get(player.client).name = profile.name;
        saveMutes();
      }
      broadcast({t:'look', id:player.id, profile}, ws);
      refreshAdmins();
      return;
    }
    if(data.t === 'chat'){
      if(mutes.has(player.client)) return send(ws, {t:'error', message:'你已被禁言'});
      const text = chatFrom(data);
      if(text === null) return send(ws, {t:'error', message:'这句话不能发送'});
      if(!text) return;
      const now = Date.now();
      if(now - player.chatAt < 700) return send(ws, {t:'error', message:'说话太快了'});
      player.chatAt = now;
      const entry = {t:'chat', id:player.id, name:player.profile.name, text, at:now};
      remember(entry);
      broadcast(entry);
      return;
    }
    if(data.t === 'admin'){
      const now = Date.now();
      if(!player.admin){
        if(now - player.adminAt < 800) return send(ws, {t:'error', message:'尝试太快了'});
        player.adminAt = now;
        if(!sameKey(data.key)) return send(ws, {t:'error', message:'管理口令不对'});
        player.admin = true;
        send(ws, adminState());
        return;
      }
      if(data.list){
        send(ws, adminState());
        return;
      }
      if(data.announce != null){
        const text = announceFrom(data.announce);
        if(!text) return send(ws, {t:'error', message:'通知内容无效'});
        broadcast({t:'announce', text});
        return;
      }
      const target = clientOk(data.mute || data.unmute);
      if(data.mute){
        if(!target) return send(ws, {t:'error', message:'禁言对象无效'});
        const named = [...players.values()].find(p => p.client === target);
        mutes.set(target, {client:target, name:named?.profile.name || mutes.get(target)?.name || '未知', at:Date.now()});
        saveMutes();
        tellMuted(target, true);
        refreshAdmins();
        return;
      }
      if(data.unmute){
        if(!target || !mutes.has(target)) return send(ws, {t:'error', message:'没有这条禁言'});
        mutes.delete(target);
        saveMutes();
        tellMuted(target, false);
        refreshAdmins();
      }
    }
  });
  ws.on('close', () => {
    drop(ws);
    refreshAdmins();
  });
  ws.on('error', () => drop(ws));
});

setInterval(() => {
  for(const ws of wss.clients){
    if(!ws.isAlive){ ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 30000).unref();

server.listen(port, host, () => {
  console.log('GDFZ campus http://'+host+':'+port);
  if(!process.env.ADMIN_KEY) console.log('Admin key file: '+join(dataDir, 'admin.key'));
});
