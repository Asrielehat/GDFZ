import {faceDials,detailDials} from '../profile.js';

// The standalone fitting room and the campus share dial order, defaults and
// a scoped reset. Keep expression, face type, accessories and wardrobe intact.
export function featurePanel(mount,reset){
  const panel=document.createElement('details');
  panel.id='fine-features';
  panel.setAttribute('data-modern','');
  panel.innerHTML='<summary>五官精调</summary><div class="fine-list"></div><button type="button" id="reset-features">还原眉、鼻、嘴</button>';
  const list=panel.querySelector('.fine-list');
  for(const [key,title] of Object.entries(faceDials)){
    const el=mount(key,title);
    if(Object.hasOwn(detailDials,key))list.append(el);
  }
  panel.querySelector('button').onclick=()=>reset(Object.keys(detailDials));
  return panel;
}
