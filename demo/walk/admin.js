import {cleanName} from './profile.js';

export const MAX_ANNOUNCE = 80;
const clientKey = 'gdfz.client.v1';

export function clientOk(id){
  return typeof id === 'string' && /^[a-z0-9]{16,40}$/.test(id) ? id : '';
}

export function announceFrom(str){
  const text = cleanName(str).replace(/\s+/g, ' ');
  return text && Array.from(text).length <= MAX_ANNOUNCE ? text : '';
}

export function clientId(){
  try{
    let id = clientOk(localStorage.getItem(clientKey));
    if(!id){
      id = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(clientKey, id);
    }
    return id;
  }catch{
    return '';
  }
}
