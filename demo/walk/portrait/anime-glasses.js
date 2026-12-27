import * as T from 'three';
import {Part,TAU,pow,tint,smooth} from './surface.js';

// The narrow temples of the new head require their own bridge and nose pads.
// The frame has a genuine wall thickness, hinge return and two curved lenses.
const shapes=[
  [0x413645,0x877071,44.4,33.6,1.81,.91],
  [0x73727f,0xf4d6aa,44.5,35.2,1.51,.999],
  [0x302e3d,0x67565b,44,30.7,3.14,.67],
  [0x7d5a53,0xedbb9b,44.8,35.1,1.96,.942]
];
export function animeGlasses(parts,p){
  const [steel,gold,rx,ry,gauge,cross]=shapes[p.frame];
  const rim=new Part('Frames','Head',{roughness:.284,metalness:.34});
  const glass=new Part('Lenses','Head',{roughness:.32,depthWrite:false,transparent:true,opacity:.039,side:T.DoubleSide});
  for(const s of [-1,1]){
    const point=(a,r)=>{
      const u=pow(Math.cos(a),cross),v=pow(Math.sin(a),cross);
      const x=57.1+r*(rx+v*.9)*u;
      return [x*s,1596.8+r*(ry*v+2.85*u),158.4-15.37*(x*.0093)**2-1.243*r*r];
    };
    const loop=Array.from({length:65},(_,i)=>[...point(i*TAU/64,1),gauge+.42*Math.sin(i*TAU/64)]);
    rim.sweep(loop,(p,a,t)=>tint(steel,gold,.63*smooth(.2,-.6,Math.sin(t*TAU))),8,1);
    glass.grid(52,5,(u,v)=>[point(TAU*u,.002+v*.998),0xb4e1ff],{loop:true,flip:s===1});
    const [x,y,z]=point(.265,1);
    rim.sweep([[x,y,z,gauge],[109*s,y+.1,z-1,2.26],[114*s,1611,126,1.7],
      [122*s,1615,77,1.524],[126*s,1614,13,1.752],[125*s,1609,-10,2.541],[118*s,1596,-24,2.336]],steel,8,3);
    rim.oval([s*107,y+.1,z],[1.85,2.691,1.876],gold,12,7);
    rim.oval([s*14.2,1586.6,150.3],[2.1,5.886,2.48],0xe5cec0,10,6);
    rim.sweep([[13.3*s,1590,156,1.112],[14*s,1586.3,152,1.01]],gold,6,2);
  }
  rim.sweep([[-13.8,1597,156.7,1.9],[-7.1,1600,157.3,1.66],[0,1601.5,157.7,1.5],[7.1,1600,157.3,1.66],[13.8,1597,156.7,1.9]],steel,8,3);
  parts.push(rim,glass);
}
