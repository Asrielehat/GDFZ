import {cleanName, nameLength, profileFrom} from './profile.js';
import {blocked} from './words.js';

export const MAX_PLAYERS = 32;
export const MAX_CHAT = 60;
export const POSE_HZ_MS = 80;

const campus = {x0:-300, x1:260, y0:-110, y1:330, z0:-2, z1:24};

export function cleanChat(str){
  const text = cleanName(str).replace(/\s+/g, ' ');
  return text && Array.from(text).length <= MAX_CHAT ? text : '';
}

export function poseFrom(data){
  if(!data || typeof data !== 'object') return null;
  const pose = {};
  for(const key of ['x','y','z','r','m']){
    const v = data[key];
    if(typeof v !== 'number' || !Number.isFinite(v)) return null;
    pose[key] = v;
  }
  if(!(pose.x>=333&&pose.x<=367&&Math.abs(pose.y)<=8.5) && (pose.x<campus.x0||pose.x>campus.x1||pose.y<campus.y0||pose.y>campus.y1))return null;
  if(pose.z < campus.z0 || pose.z > campus.z1) return null;
  pose.r = Math.atan2(Math.sin(pose.r), Math.cos(pose.r));
  pose.m = Math.max(0, Math.min(12, pose.m));
  pose.sit=data.sit===true&&Math.abs(pose.x+70)<11.5&&Math.abs(pose.y-26.35)<4.4&&pose.z<.42;
  pose.a = data.a ? 1 : 0;
  pose.v = typeof data.v === 'number' && Number.isFinite(data.v) ? Math.max(-20, Math.min(20, data.v)) : 0;
  pose.l = typeof data.l === 'number' && Number.isFinite(data.l) ? Math.max(0, Math.min(1, data.l)) : 0;
  return pose;
}

export function joinFrom(data){
  const profile = profileFrom(data?.profile || data);
  if(!profile) return null;
  const pose = poseFrom(data?.pose) || {x:0,y:-89.5,z:0,r:0,m:0,a:0,v:0,l:0};
  return {profile, pose};
}

export function chatFrom(data){
  const text = cleanChat(data?.text);
  if(!text) return '';
  return blocked(text) ? null : text;
}

export function nameOk(name){
  const text = cleanName(name);
  return text && nameLength(text) <= 10 ? text : '';
}
