import {profileFrom,initial,options,portraitSettings} from './profile.js';

// file:// documents may have different localStorage partitions. Only thread
// bounded outfit integers through the local fragment, never a display name.
// Keep the sequence stable. Later versions can append fields.
const keys=[...Object.keys(options),...Object.keys(portraitSettings)];
export function packWardrobe(profile){
  const p=profileFrom({...profile,name:initial.name,portrait:1});
  const fields={...portraitSettings,...p};
  return '#dress=1.'+keys.map(k=>fields[k]).join('.');
}
export function unpackWardrobe(hash,name=initial.name){
  if(!hash.startsWith('#dress=1.')||hash.length>180)return null;
  const values=hash.slice(9).split('.');
  // Only accept complete earlier layouts. Neither partial new dials nor
  // extra integer fields are valid. Never shift the index of an old field.
  if(['look','forehead'].some(last=>values.length===keys.indexOf(last)+1)){
    hash+='.0'.repeat(keys.length-values.length);
    while(values.length<keys.length)values.push('0');
  }
  if(values.length!==keys.length||values.some(t=>!/^-?\d{1,3}$/.test(t)))return null;
  const p=profileFrom({name,portrait:1,...Object.fromEntries(keys.map((k,i)=>[k,+values[i]]))});
  return p&&packWardrobe(p)===hash?p:null;
}
