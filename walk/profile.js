// The same field IDs are used by the local save, the editor and both 3D views.
import {blocked} from './words.js';
export const options={
  outfit:['夏装长裤','夏装短裤','秋冬运动服','领带礼服','领结礼服'],
  hair:['碎发','侧分','齐耳','高马尾','丸子头'],
  skin:['浅杏','蜜桃','暖棕','深棕'],
  color:['墨黑','栗棕','暖茶'],
  bag:['不背书包','深蓝书包','松绿书包','焦糖书包'],
  specs:['无眼镜','有眼镜']
};
export const colors={
  skin:[0xffd8b6,0xf4bc96,0xcc875e,0x91543d],
  color:[0x272431,0x4c2e27,0x89513a],
  bag:[null,0x243b61,0x287165,0xb3622e]
};
export const initial={name:'广小附',outfit:0,hair:1,skin:1,color:0,bag:0,specs:0};
export const storageKey='gdfz.student.v1';
export function cleanName(str){
  return typeof str==='string'?str.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/g,'').trim():'';
}
export function nameLength(name){return Array.from(name).length}
export function profileFrom(data){
  if(!data||typeof data!=='object')return null;
  const name=cleanName(data.name);
  if(!name||nameLength(name)>10||blocked(name))return null;
  const result={...initial,name};
  for(const [key,choices] of Object.entries(options)){
    const v=data[key];
    if(Number.isInteger(v)&&v>=0&&v<choices.length) result[key]=v;
  }
  return result;
}
export function readProfile(){
  try{return profileFrom(JSON.parse(localStorage.getItem(storageKey)))}catch{return null}
}
export function saveProfile(profile){
  try{localStorage.setItem(storageKey,JSON.stringify(profile));return true}catch{return false}
}
