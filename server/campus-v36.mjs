import {reservedName,verifiedName} from '../walk/names-v36.js';
import {lunchRace} from './lunch-v36.mjs';
import {titleOf} from '../walk/titles-v36.js';
import {createServer} from 'node:http';
import {readFileSync, writeFileSync, existsSync, mkdirSync, createReadStream, readdirSync, statSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes, timingSafeEqual, createHash} from 'node:crypto';
import {gzipSync, brotliCompressSync, constants} from 'node:zlib';
import {WebSocketServer} from 'ws';
import {profileFrom} from '../walk/profile.js';
import {MAX_PLAYERS, chatFrom, joinFrom, poseFrom} from '../walk/protocol-v16.js';
import {announceFrom, clientOk} from '../walk/admin.js';
import {feedbackFrom, feedbackIdOk} from '../walk/feedback.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pageFile = process.env.PAGE || 'GDFZ_walk_v36_hide.html';
const page = join(root, pageFile);
const dataDir = process.env.DATA_DIR || join(root, 'data');
const firstLunch=lunchRace(join(dataDir,'lunch-day.txt'));
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 8787);
const players = new Map();


const history = [];
const mutes = new Map();
const feedbackItems = [];
const MAX_FEEDBACK_ITEMS = 200;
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
// Only the server assigns the public identity. An admin can authenticate
// after joining, without publishing a protected name during the handshake.
function applyIdentity(p,profile){
  const wants=reservedName(profile.name);
  const busy=wants&&p.admin&&[...players.values()].some(other=>
    other!==p&&other.profile.name===verifiedName);
  p.requestedName=profile.name;
  const pending=wants&&(!p.admin||busy);
  const name=pending?(p.profile?.name||'广附同学'+p.id):wants?verifiedName:profile.name;
  p.profile={...profile,name,admin:p.admin,title:p.title||''};
  return busy?'认证昵称已在使用':pending?'该昵称已保留，请先点「管理」验证身份':''
}
function publishLook(p,profile){
  const notice=applyIdentity(p,profile);
  if(mutes.has(p.client)){
    mutes.get(p.client).name=p.profile.name;
    saveMutes()
  }
  broadcast({t:'look',id:p.id,profile:p.profile});
  if(notice)send(p.ws,{t:'error',message:notice});
  refreshAdmins()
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
  return {t:'admin', ok:true, players:roster(), mutes:muteList(), feedback:feedbackItems.slice()};
}
function saveMutes(){
  mkdirSync(dataDir, {recursive:true});
  writeFileSync(join(dataDir, 'mutes.json'), JSON.stringify(muteList()));
}
function saveFeedback(){
  mkdirSync(dataDir, {recursive:true});
  writeFileSync(join(dataDir, 'feedback.json'), JSON.stringify(feedbackItems));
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
function loadFeedback(){
  try{
    const list = JSON.parse(readFileSync(join(dataDir, 'feedback.json'), 'utf8'));
    if(!Array.isArray(list)) return;
    for(const item of list){
      const id = feedbackIdOk(item?.id);
      const clean = feedbackFrom(item);
      if(!id || clean.error) continue;
      feedbackItems.push({
        id,
        at:Number(item.at) || Date.now(),
        name:typeof item.name === 'string' ? item.name.slice(0, 10) : '未知',
        subject:clean.subject,
        content:clean.content
      });
    }
    feedbackItems.sort((a, b) => b.at - a.at);
    if(feedbackItems.length > MAX_FEEDBACK_ITEMS) feedbackItems.length = MAX_FEEDBACK_ITEMS;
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
  console.error('Missing '+pageFile+'. Run npm run build first.');
  process.exit(1);
}

mkdirSync(dataDir, {recursive:true});
adminKey = loadAdminKey();
loadMutes();
loadFeedback();

const html = readFileSync(page);
const pageEtag = '"' + createHash('sha1').update(html).digest('base64url') + '"';
const pageGz = gzipSync(html, {level:9});
const pageBr = brotliCompressSync(html, {params:{[constants.BROTLI_PARAM_QUALITY]:5}});
const assetsDir = process.env.ASSETS_DIR || join(root, 'assets');
const assets = new Map();
const assetTypes = {
  js:'text/javascript; charset=utf-8', mjs:'text/javascript; charset=utf-8',
  css:'text/css; charset=utf-8', json:'application/json; charset=utf-8',
  glb:'model/gltf-binary', gltf:'model/gltf+json', png:'image/png',
  jpg:'image/jpeg', jpeg:'image/jpeg', webp:'image/webp', svg:'image/svg+xml',
  html:'text/html; charset=utf-8', txt:'text/plain; charset=utf-8'
};
function scanAssets(){
  assets.clear();
  if(!existsSync(assetsDir)) return;
  for(const name of readdirSync(assetsDir)){
    if(name.endsWith('.br')||name.endsWith('.gz')) continue;
    const file = join(assetsDir, name);
    let stat;
    try { stat = statSync(file); } catch { continue; }
    if(!stat.isFile()) continue;
    const info = {path:file, size:stat.size, etag:'"'+createHash('sha1').update(name).digest('base64url')+'"'};
    for(const [key, suffix] of [['br','.br'],['gz','.gz']]){
      const variant = file + suffix;
      try { info[key] = {path:variant, size:statSync(variant).size}; } catch {}
    }
    assets.set(name, info);
  }
}
scanAssets();
function accepted(req, encoding){
  const header = String(req.headers['accept-encoding'] || '');
  return header.split(',').some(part => {
    const [name, ...params] = part.trim().toLowerCase().split(';');
    if(name !== encoding) return false;
    const q = params.find(p => p.trim().startsWith('q='));
    return !q || Number(q.split('=')[1]) > 0;
  });
}
function servePage(req, res, raw){
  if(req.headers['if-none-match'] === pageEtag){
    res.writeHead(304, {'etag':pageEtag, 'cache-control':'no-cache', 'vary':'Accept-Encoding'});
    res.end();
    return;
  }
  const br = accepted(req, 'br'), gzip = !br && accepted(req, 'gzip');
  const body = br ? pageBr : gzip ? pageGz : raw;
  const headers = {
    'content-type':'text/html; charset=utf-8',
    'content-length':body.length,
    'cache-control':'no-cache',
    'etag':pageEtag,
    'vary':'Accept-Encoding',
    'x-content-type-options':'nosniff'
  };
  if(br) headers['content-encoding'] = 'br';
  else if(gzip) headers['content-encoding'] = 'gzip';
  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
}
function serveAsset(req, res, name){
  const info = assets.get(name);
  if(!info){
    res.writeHead(404, {'content-type':'text/plain; charset=utf-8'});
    res.end('Not found');
    return;
  }
  const useBr = info.br && accepted(req, 'br');
  const useGz = !useBr && info.gz && accepted(req, 'gzip');
  const variant = useBr ? info.br : useGz ? info.gz : info;
  const headers = {
    'content-type': assetTypes[name.split('.').pop().toLowerCase()] || 'application/octet-stream',
    'content-length': variant.size,
    'cache-control': name === 'manifest.json' ? 'no-cache' : 'public, max-age=31536000, immutable',
    'etag': info.etag,
    'vary': 'Accept-Encoding',
    'x-content-type-options':'nosniff'
  };
  if(useBr) headers['content-encoding'] = 'br';
  else if(useGz) headers['content-encoding'] = 'gzip';
  if(req.headers['if-none-match'] === info.etag){
    res.writeHead(304, headers);
    res.end();
    return;
  }
  res.writeHead(200, headers);
  if(req.method === 'HEAD'){ res.end(); return; }
  createReadStream(variant.path).on('error', () => { res.destroy(); }).pipe(res);
}
const server = createServer((req, res) => {
  const url = req.url.split('?')[0];
  if(url === '/world-clock'){
    res.writeHead(200, {'content-type':'application/json; charset=utf-8','cache-control':'no-store'});
    res.end(JSON.stringify({now:Date.now()}));return;
  }
  if(url === '/GDFZ_room_exhibits_v15.html'){
    res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-cache','x-content-type-options':'nosniff'});
    res.end(readFileSync(join(root,'GDFZ_room_exhibits_v15.html')));return;
  }
  if(url === '/health'){
    res.writeHead(200, {'content-type':'application/json; charset=utf-8', 'cache-control':'no-store'});
    res.end(JSON.stringify({ok:true, players:players.size}));
    return;
  }
  if(url === '/favicon.ico'){
    res.writeHead(204);
    res.end();
    return;
  }
  const asset = /^\/assets\/([A-Za-z0-9._-]+)$/.exec(url);
  if(asset){
    serveAsset(req, res, asset[1]);
    return;
  }
  if(url === '/' || url === '/index.html' || url === '/GDFZ_walk.html' || url === '/'+pageFile){
    servePage(req, res, html);
    return;
  }
  res.writeHead(404, {'content-type':'text/plain; charset=utf-8'});
  res.end('Not found');
});

const wss = new WebSocketServer({
  server,
  path:'/ws',
  // Feedback may contain up to 1000 CJK characters, well above the chat cap.
  maxPayload: 16384,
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
      const player = {id, ws, client, admin:false, profile:null, pose:join.pose, chatAt:0, poseAt:0, feedbackAt:0, adminAt:0};
      player.title=titleOf(data.title)?data.title:'';
      const nameNotice=applyIdentity(player,join.profile);
      players.set(id, player);
      joined = true;
      send(ws, {
        t:'welcome',
        id,profile:player.profile,nameNotice,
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
      if(firstLunch(player.pose,pose,now))send(player.ws,{t:'lunch'});
      player.pose = pose;
      player.poseAt = now;
      broadcast({t:'pose', id:player.id, ...pose}, ws);
      return;
    }
    if(data.t === 'look'){
      const profile = profileFrom(data.profile);
      if(!profile) return;
      player.title=titleOf(data.title)?data.title:'';
      publishLook(player,profile);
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
      const entry = {t:'chat', id:player.id, name:player.profile.name, admin:player.admin, text, at:now};
      remember(entry);
      broadcast(entry);
      return;
    }
    if(data.t === 'feedback'){
      const feedback = feedbackFrom(data);
      if(feedback.error) return send(ws, {t:'error', message:feedback.error});
      const now = Date.now();
      if(now - player.feedbackAt < 5000) return send(ws, {t:'error', message:'反馈提交太快了，请稍后再试'});
      player.feedbackAt = now;
      const entry = {
        id:randomBytes(6).toString('hex'),
        at:now,
        name:player.profile.name,
        subject:feedback.subject,
        content:feedback.content
      };
      feedbackItems.unshift(entry);
      if(feedbackItems.length > MAX_FEEDBACK_ITEMS) feedbackItems.length = MAX_FEEDBACK_ITEMS;
      saveFeedback();
      send(ws, {t:'feedback', ok:true, id:entry.id});
      refreshAdmins();
      return;
    }
    if(data.t === 'admin'){
      const now = Date.now();
      if(!player.admin){
        if(now - player.adminAt < 800) return send(ws, {t:'error', message:'尝试太快了'});
        player.adminAt = now;
        if(!sameKey(data.key)) return send(ws, {t:'error', message:'管理口令不对'});
        player.admin = true;
        publishLook(player,{...player.profile,name:player.requestedName});
        return;
      }
      if(data.list){
        send(ws, adminState());
        return;
      }
      if(data.remove != null){
        const id = feedbackIdOk(data.remove);
        const index = id ? feedbackItems.findIndex(item => item.id === id) : -1;
        if(index < 0) return send(ws, {t:'error', message:'没有这条反馈'});
        feedbackItems.splice(index, 1);
        saveFeedback();
        refreshAdmins();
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
  console.log('Assets: '+assets.size+' files in '+assetsDir);
  if(!process.env.ADMIN_KEY) console.log('Admin key file: '+join(dataDir, 'admin.key'));
});