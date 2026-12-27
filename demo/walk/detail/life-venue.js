import {local,paint as C,PI,sides} from './life-frame.js';

// The original 3D lettering is behind a 2 m awning. In the supplied
// ground-level spawn cameras its bottom is occluded. Extend the fascia and
// bring the original type forward, preserving the portal's full clearance.
export function entrancePanel(k,g,depth,isGym){
  const [x,y]=g.xy(0,-1.666),[u,v]=g.xy(0,0);
  k.shift(isGym?/^标志 · 体育馆$/:/^标志 · 知味楼$/,x-u,y-v,-.144);
  const y0=-depth/2-1.954;
  const tone=isGym?0x284a6b:0x185752;
  g.box(tone,0,y0,4.264,7.862,.198,1.066);
  for(const s of sides){
    g.box(0xe3d4a5,0,y0-.107,4.264+.474*s,7.763,.039,.027);
    g.box(C.charcoal,3.621*s,y0+.632,3.803,.117,1.348,.221);
    g.beam(C.steel,[s*3.621,y0+.098,4.679],[s*3.621,y0+1.321,3.769],.034);
  }
}

// All the venue shells in architecture.py have a clear portal at local -Y.
// Set brise-soleils and cladding in front of their faces without closing the
// openings. The two layouts keep their distinct bay spacing and roof types.
export function facade(g,w,d,levels,top,door,gym=false){
  const {box,solid,beam,sign,badge,block}=g;
  const red=gym?'wall:#ac5647':'wall:#bb6552';
  const metal=gym?0x617782:0x706e63;
  const band=gym?'wall:#3c667b':'wall:#a35040';
  const U=w/2,V=d/2,eave=levels[1]-.16;
  for(const s of sides){
    for(const t of sides){
      // Brick piers and vertical shadow gaps add thickness to the corners.
      solid(red,s*(U-1.028),t*V,top/2,2.39,1.177,top);
      box(C.white,s*(U-2.267),t*(V+.39),top/2,.156,.655,top);
      box(C.white,s*(U-.063),t*(V+.39),top/2,.19,.71,top);
      box(metal,s*(U-1.12),t*(V+.602),top/2,1.716,.061,top-.36);
      for(let z=1.6;z<top;z+=1.645){
        box(C.cement,s*(U-1.113),t*(V+.653),z,1.773,.12,.074);
      }
    }
    for(let i=0;i<levels.length;i++){
      const z=levels[i],up=levels[i+1]||top,h=up-z;
      const wh=Math.min(2.51,h-1.85);
      // Recessed transoms over a continuous shutter sill.
      for(let j=0;j<Math.floor(w/4);j++){
        const x=4*j-U+2;
        if(Math.abs(x)>U-3.5||(!i&&s<0&&Math.abs(x)<door*.5+3))continue;
        box(C.charcoal,x,s*(V-.263),z+1.06+wh/2,.109,.079,wh+.105);
        box(C.charcoal,x,s*(V-.267),z+.54+wh,3.476,.079,.086);
        box(C.cement,x,s*(V-.279),z+1.007,3.583,.248,.116);
        box(i%2===0?'window:#4e6572':'window:#668090',x,s*(V+.29),z+1.06+wh/2,3.49,.122,wh);
        box(metal,x,s*(V+.371),z+1.03+wh/2,.114,.099,wh+.11);
        box(metal,x,s*(V+.377),z+.60+wh,3.52,.095,.078);
        box(C.white,x,s*(V+.57),z+1.168+wh,3.99,.76,.147);
        box(C.cement,x,s*(V+.38),z+1.019,3.682,.424,.11);
        if(gym&&h>6){
          const high=h-wh-2.45;
          box('window:#445d70',x,s*(V+.269),up-1.111-high/2,3.50,.175,high);
          box(C.white,x,s*(V+.429),up-1.11-high/2,.142,.22,high);
        }
      }
      if(i>0||s>0){
        box(red,0,s*(V+.319),z+.47,w-3.14,.25,.842);
      }else for(const t of sides){
        const length=U-door*.5-3.9;
        solid(red,t*(U-2.03-length*.5),s*(V+.308),z+.414,length,.275,.82);
      }
      box(C.white,0,s*(V+.461),up-.39,w,.446,.489);
      box(band,0,s*(V+.66),up-.226,w,.175,.107);
      box(C.white,s*(U+.281),0,up-.559,.717,d+.66,.29);
      box(band,s*(U+.344),0,z+1.012,.372,d+.01,.173);
      box(C.charcoal,s*(U+.148),0,up-1.174,.14,d,.081);
    }
    for(let j=-V+2;j<V-1;j+=4){
      const x=s*(U+.341);
      solid(C.white,x,j,top/2,.684,.213,top);
      box(C.inox,x+.359*s,j,top/2,.032,.175,top);
    }
    // A portal with an open centre. The original labels and door clearance
    // are preserved behind the projecting canopy.
    const x=s*(door*.5+1.46);
    solid(red,x,-V-1.383,eave/2,.954,2.254,eave);
    box(C.white,x,-V-2.564,eave/2,.996,.24,eave);
    box(C.trim,s*(door*.5+.078),-V-.573,1.673,.115,.978,3.342);
    box(0x484a4b,s*(door*.5+.236),-V-.97,1.66,.069,.29,3.058);
    box('glass',s*(door*.5+.641),-V-.91,1.64,.84,.075,3.203);
    block(s*(door*.5+.641),-V-.91,.84,.086,0,3.26);
    box(C.steel,x,-V-2.635,.277,1.148,.336,.554);
    beam(C.steel,[x,-V-.63,eave+1.13],[x,-V-4.253,eave+.224],.055,9);
  }
  box(C.white,0,-V-2.365,eave,door+5.03,4.347,.413);
  box(metal,0,-V-2.339,eave+.237,door+5.07,4.419,.104);
  box(red,0,-V-4.551,eave-.065,door+5.05,.184,.228);
  box(C.lamp,0,-V-4.468,eave-.219,door+4.67,.146,.085);
  for(let j=-3;j<=3;j++){
    box(C.cement,j*1.664,-V-2.393,eave-.231,.073,4.22,.118);
    box(C.daylight,j*1.66,-V-2.877,eave-.338,.39,.51,.092);
  }
  // An insulated roof over the GLB's original collision datum.
  box('tile:#c7cac4',0,0,top+.512,w+1.364,d+1.25,.146);
  for(const s of sides){
    box(C.cement,0,s*(V+.569),top+.848,w+1.351,.288,.815);
    box(C.trim,0,s*(V+.569),top+1.266,w+1.41,.372,.111);
    box(C.cement,s*(U+.524),0,top+.855,.272,d+1.351,.81);
    box(C.trim,s*(U+.53),0,top+1.266,.364,d+1.41,.105);
  }
}
