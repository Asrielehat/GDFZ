import {TAU,spline,smooth} from './surface.js';
import {blend} from './rig.js';

export const sides=[-1,1];
// Rear strands take a longer, gentler transition. A narrow blend at the
// shoulder can pinch the silhouette when the player crouches with a bag.
export const follow=(x,y,z)=>blend('Chest','Head',z<0?smooth(1184,1622,y):smooth(1275,1553,y));

export function flow(h,paint,rows,seed,{n=8,steps=3,gain=1}={}){
  const span=(rows.length-1)*steps;
  const curves=Array.from({length:span+1},(_,i)=>spline(rows,i/span));
  h.grid(n,span,(u,v,i,j)=>{
    const [x,y,z,w,d,angle=0]=curves[j];
    const a=TAU*u,dx=-Math.cos(a),out=Math.sin(a);
    const r=Math.max(w,.53)*dx,b=Math.max(d,.54)*out;
    const p=[x+r*Math.cos(angle)+b*Math.sin(angle),y,z-r*Math.sin(angle)+b*Math.cos(angle)];
    const light=.31+.77*(out+1)*.5;
    return [p,paint(y,dx,seed,light,gain*(.95+.07*v),1),follow];
  },{loop:true,flip:true,caps:true});
}
