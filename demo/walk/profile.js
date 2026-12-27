// The same field IDs are used by the local save, the editor and both 3D views.
import {blocked} from './words.js';
export const options={
  outfit:['夏装长裤','夏装短裤','冬季运动服','领带礼服','领结礼服','红白棉衣'],
  hair:['碎发','露额短发','齐耳短发','高马尾','丸子头','利落寸头','微卷偏分','长直发',
    '内扣短发','侧马尾','双编辫','低马尾','锁骨发','自然长卷','运动短发'],
  skin:['浅杏','蜜桃','暖棕','深棕','瓷白','小麦'],
  color:['墨黑','栗棕','暖茶','冷黑','深咖','深栗红'],
  bag:['不背书包','深蓝','松绿','焦糖','云灰','藕粉','墨黑'],
  specs:['无眼镜','有眼镜']
};
// Additional selections are integers, never user-supplied mesh names or URLs.
export const details={
  face:['自然','明朗','棱角','鹅蛋','圆润','清秀'],
  eyes:['自然','笑眼','内双','杏眼','圆眼','上挑'],
  brow:['自然','粗平','剑眉','柳叶','弯眉','清平'],
  frame:['细圆框','银丝圈','黑方框','玫瑰金'],
  shoe:['随校服','帆布鞋','复古跑鞋','高帮鞋','小皮鞋'],
  build:['匀称','清瘦','运动','轻巧','厚实'],
  trim:['不佩戴','运动表','星星夹','发带','耳机','胸卡','金丝夹'],
  pack:['双肩包','翻盖包','斜挎包'],
  look:['圆润','清秀','自然']
};
export const colors={
  skin:[0xffd8b6,0xf4bc96,0xcc875e,0x91543d,0xffdfc8,0xd79772],
  color:[0x272431,0x4c2e27,0x89513a,0x191f31,0x35252b,0x61313b],
  bag:[null,0x243b61,0x287165,0xb3622e,0x9fadb9,0xdd96a0,0x252632]
};
export const initial={name:'广小附',outfit:0,hair:1,skin:1,color:0,bag:0,specs:0};
// The optional portrait is selected explicitly. A classic save has no extra key.
export const portraitDefaults={...initial,portrait:1,hair:0,color:1,specs:0,skin:1,look:2};
export const detailDials={
  browHeight:'眉毛高度',browAngle:'眉尾倾角',noseWidth:'鼻翼宽度',noseDepth:'鼻尖高度',
  mouthWidth:'嘴巴宽度',lipVolume:'嘴唇厚度',mouthLevel:'嘴巴位置'
};
export const portraitSettings={
  preset:1,face:0,eyes:0,brow:0,frame:0,shoe:0,build:0,trim:0,pack:0,height:174,grin:0,look:0,
  cheekWidth:0,chinLength:0,forehead:0,
  ...Object.fromEntries(Object.keys(detailDials).map(key=>[key,0]))
};
export const faceDials={cheekWidth:'脸颊宽度',chinLength:'下巴长度',forehead:'额头高度',...detailDials};
export const classicLengths={outfit:5,hair:5,skin:4,color:3,bag:4};
export const presetNames=['经典','向阳','子墨','阿澈','清禾','小满','晴川','秋棠'];
export const presetNotes=['经典造型','栗色碎发 · 运动装','方框 · 偏分','直眉 · 短寸',
  '黑长直 · 领结礼服','内扣短发 · 金丝夹','高马尾 · 运动表','双编辫 · 翻盖包'];
export const presets=[
  initial,portraitDefaults,
  {...portraitDefaults,preset:2,face:1,eyes:2,brow:3,hair:6,frame:2,specs:1,color:3,skin:0,height:172,build:1,shoe:4,outfit:3},
  {...portraitDefaults,preset:3,face:2,eyes:0,brow:1,hair:5,specs:0,color:0,skin:5,height:178,build:2,shoe:2,outfit:1,trim:1},
  {...portraitDefaults,look:0,preset:4,face:3,eyes:3,brow:3,hair:7,specs:0,color:0,skin:4,height:164,build:3,shoe:4,outfit:4},
  {...portraitDefaults,look:0,preset:5,face:4,eyes:4,brow:4,hair:8,specs:0,skin:0,color:4,height:160,build:3,shoe:1,trim:6,outfit:0},
  {...portraitDefaults,look:0,preset:6,face:5,eyes:5,brow:5,hair:3,specs:0,skin:1,color:3,height:169,build:1,shoe:2,trim:1,outfit:1},
  {...portraitDefaults,look:0,preset:7,face:3,eyes:4,brow:3,hair:10,frame:3,specs:1,skin:0,color:1,height:163,build:3,shoe:3,outfit:4,pack:1,bag:4}
];
export function customize(profile){
  // Legacy portraits did not store a style. Their implicit value remains 0.
  return profile?.portrait===1?{...portraitDefaults,...portraitSettings,...profile}:{...initial,...profile};
}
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
  if(data.portrait===1)result.portrait=1;
  for(const [key,choices] of Object.entries(options)){
    const v=data[key],count=result.portrait?choices.length:(classicLengths[key]??choices.length);
    if(Number.isInteger(v)&&v>=0&&v<count) result[key]=v;
  }
  if(result.portrait){
    for(const [key,base] of Object.entries(portraitSettings)){
      const value=data[key];
      if(!Number.isInteger(value)||value===base)continue;
      const dial=Object.hasOwn(faceDials,key);
      const low=dial?-10:key==='height'?150:key==='preset'?1:0;
      const high=dial?10:key==='height'?188:key==='grin'?100:key==='preset'?presets.length-1:details[key].length-1;
      if(value>=low&&value<=high)result[key]=value;
    }
  }
  return result;
}
export function readProfile(){
  try{return profileFrom(JSON.parse(localStorage.getItem(storageKey)))}catch{return null}
}
export function saveProfile(profile){
  try{localStorage.setItem(storageKey,JSON.stringify(profile));return true}catch{return false}
}
