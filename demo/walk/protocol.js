import {cleanName, nameLength, profileFrom, classicLengths, options} from './profile.js';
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
  if(pose.x < campus.x0 || pose.x > campus.x1) return null;
  if(pose.y < campus.y0 || pose.y > campus.y1) return null;
  if(pose.z < campus.z0 || pose.z > campus.z1) return null;
  pose.r = Math.atan2(Math.sin(pose.r), Math.cos(pose.r));
  pose.m = Math.max(0, Math.min(12, pose.m));
  pose.a = data.a ? 1 : 0;
  pose.v = typeof data.v === 'number' && Number.isFinite(data.v) ? Math.max(-20, Math.min(20, data.v)) : 0;
  pose.l = typeof data.l === 'number' && Number.isFinite(data.l) ? Math.max(0, Math.min(1, data.l)) : 0;
  // Optional stance weight. Omit the field for standing poses so their
  // serialised representation is identical to a v1 server's.
  if(!pose.a&&Number.isFinite(data.c)&&data.c>0)pose.c=Math.min(1,data.c);
  return pose;
}

// Original clients use the integer fields directly as material / mesh
// indices. Keep those in the original range, even with mixed clients.
// An unmodified relay drops the extra selection object with the portrait.
const equivalents={
  outfit:[2], hair:[0,1,2,2,3,3,3,2,2,0], skin:[0,1], color:[0,1,1], bag:[1,3,1]
};
export function wireProfile(profile){
  if(profile?.portrait!==1)return profile;
  const raw={...profile},selection={};
  for(const [k,n] of Object.entries(classicLengths)){
    if(Number.isInteger(profile[k])&&profile[k]>=n){
      selection[k]=profile[k];
      raw[k]=equivalents[k][profile[k]-n]??0;
    }
  }
  if(Object.keys(selection).length)raw.selection=selection;
  return raw;
}
export function networkProfile(data){
  if(data?.portrait!==1||!data.selection)return profileFrom(data);
  const full={...data};
  for(const [k,n] of Object.entries(classicLengths)){
    const v=data.selection[k];
    if(Number.isInteger(v)&&v>=n&&v<options[k].length)full[k]=v;
  }
  return profileFrom(full);
}

export function joinFrom(data){
  const profile = networkProfile(data?.profile || data);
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
