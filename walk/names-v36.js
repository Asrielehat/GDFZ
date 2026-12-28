export const verifiedName='欧卫国（唯一认证版）';
export function reservedName(name){
  const plain=name.normalize('NFKC').replace(/[\p{Default_Ignorable_Code_Point}\p{M}\p{P}\p{Z}\s]/gu,'')
    .replace(/歐/g,'欧').replace(/[衛衞]/g,'卫').replace(/國/g,'国').replace(/認/g,'认').replace(/證/g,'证');
  return plain==='欧卫国'||plain==='欧卫国唯一认证版'
}