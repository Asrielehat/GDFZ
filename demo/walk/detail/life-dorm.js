import {local,paint as C,sides,PI} from './life-frame.js';

// Preserve the entrances and furnished ground-floor rooms of the source GLB.
// The two 3.00 x 8.20 m double shafts are spaced 43.40 m on centre, estimated
// with the scale bar in the July 2023 A-block lift approval. B mirrors A.
const levels=[.091,3.76,7.31,10.86,14.41,17.96];
const glass='window:#496779', shade='window:#577789', clay='wall:#c57562';
const deck='tile:#d8d6c9', darkDoor='wood:#533b36', architrave=0x3d3534;
const coreWhite='wall:#f2f2ee';
const H=21.30;
function slab(g,x,y,z,w,d,h=.21){
  g.solid(deck,x,y,z-h/2,w,d,h,0,1);
  g.box(C.white,x,y,z-h+.013,w+.012,d+.012,.042);
}

// Two rectangular landings, two treads per 35.5 cm and a wall separating the
// flights. The first rise is a little taller to meet the existing court datum.
function stair(g){
  const {box,solid,beam,block,sign}=g;
  const y1=6.82,y2=9.30, start=23.42, tread=.365, end=start+tread*10;
  solid(coreWhite,26.23,4.79,H*.5,8.44,1.38,H);
  solid(coreWhite,26.23,11.22,H*.5,8.44,1.16,H);
  solid(coreWhite,30.24,8.06,H*.5,.42,5.30,H);
  solid(0xe4e3da,(start+end)*.5,8.06,H*.5,end-start,.14,H);
  box(deck,25.83,8.06,.084,8.36,5.16,.014);
  for(let f=0;f<6;f++){
    const z=levels[f];
    if(f>0)slab(g,21.81,8.06,z,3.22,5.16);
    const lintel=z+3.07;
    box(coreWhite,21.76,8.06,lintel,.32,5.15,.36);
    box(C.daylight,21.76,8.06,lintel-.204,.14,2.25,.065);
    box(C.charcoal,23.35,8.06,z+1.72,.10,1.18,1.01);
    sign((f+1)+'F',23.285,8.06,z+1.72,.818,.69,-PI/2);
    // Watch the last flight from above through a guard at the open edge.
    if(f===5){
      solid(0xe1e2da,start,6.73,z+.536,.17,2.45,1.08);
      box(C.inox,start,6.73,z+1.115,.23,2.50,.073);
      continue;
    }
    if(f===0){
      solid(0xe1e2da,start,9.36,z+.536,.17,2.56,1.08);
      box(C.inox,start,9.36,z+1.115,.23,2.55,.073);
    }
    const dz=(levels[f+1]-z)/20,mid=z+dz*10;
    slab(g,(30.04+end)/2,8.06,mid,30.04-end,5.16,.18);
    box(C.daylight,28.55,8.1,mid+2.86,1.12,.166,.060);
    for(let run=0;run<2;run++){
      const x0=run?end:start,y=run?y2:y1,signX=run?-1:1,base=run?mid:z;
      for(let i=0;i<10;i++){
        const x=x0+signX*(i+.5)*tread,top=base+dz*(i+1);
        solid(0xd6d2c5,x,y,top-.168,tread+.0005,2.545,.336,0,1);
        box(0xa7a194,x-signX*.149,y,top+.003,.044,2.53,.006);
      }
      const ry=y+(run?1.06:-1.06);
      beam(C.steel,[x0,ry,base+1.01],[x0+signX*10*tread,ry,base+1.01+10*dz],.046,9);
      for(const i of [1,5,9]){
        const x=x0+i*tread*signX;
        box(C.steel,x,ry,base+dz*i+.56,.048,.048,.95);
      }
    }
  }
}
function lift(k,g,letter,side){
  const {box,beam,block,sign,xy}=g;
  block(21.61,0,3.18,8.2,.065,22.05);
  // Side cabs and central dark curtain wall, as seen from the courtyard
  // in the permit illustration. A shallow canopy is supported at both ends.
  box(0x334350,23.14,0,10.94,.12,8.2,21.88);
  box(0x52616a,21.44,0,10.94,.14,2.89,21.88);
  box(glass,20.216,0,10.97,.03,2.87,21.82);
  for(const y of [-4.05,-1.48,-.51,.51,1.48,4.05]){
    box(Math.abs(y)<1.5?C.charcoal:C.inox,20.186,y,10.95,.114,.069,21.79);
  }
  for(const s of sides){
    const y=2.75*s;
    for(const u of [20.46,21.92,23.04]){
      box(C.steel,u,y+1.025*s,10.99,.115,.091,21.94);
      box(C.inox,u,y-1.005*s,10.99,.105,.089,21.94);
    }
    box('glass',21.75,s*4.067,10.938,2.91,.051,21.73);
    box('glass',20.226,y,10.976,.044,2.48,21.84);
    // The guide rails are set behind the glass, leaving a visible gap.
    box(C.charcoal,22.64,y-.42*s,10.98,.109,.075,21.87);
    box(C.charcoal,22.64,y+.42*s,10.98,.109,.075,21.87);
    for(let i=1;i<=12;i++){
      const z=i*1.775;
      box(C.steel,20.20,y,z,.10,2.56,.087);
      box(C.steel,21.72,4.09*s,z,3.02,.091,.092);
      if(i%2===0)box(C.steel,21.72,y,z,2.99,2.28,.143);
    }
    box(clay,20.136,y,.417,.163,2.60,.717);
    beam(C.steel,[20.15,s*3.94,3.36],[18.7,s*3.94,3.15],.043);
  }
  for(let f=0;f<6;f++){
    const z=levels[f];
    box(C.charcoal,20.099,0,z+2.99,.139,3.06,.35);
    box(C.charcoal,20.144,0,z+1.76,.061,3.06,.097);
    sign((f+1)+'F',20.012,0,z+2.981,.582,.249,-PI/2,'#ffdb95');
    for(const s of sides){
      const y=s*2.74;
      box(0x445864,20.161,y,z+1.273,.113,1.78,2.535);
      box('metal:#bdc8cd',20.079,y,z+1.165,.101,1.528,2.29);
      box(0x46595c,20.020,y,z+1.166,.009,.023,2.29);
      box(C.steel,20.055,y,z+2.401,.118,1.726,.134);
      box(C.lamp,20.096,y,z+2.713,.04,.565,.076);
      box(C.inox,20.02,y,z+.022,.394,1.859,.033);
    }
      box(C.inox,20.079,0,z+1.344,.103,.336,.931);
      box(0x263940,20.014,0,z+1.648,.046,.266,.232);
      sign((f+1)+' F',19.987,0,z+1.654,.187,.114,-PI/2,'#ffd88a');
      for(const v of [-1,1]){
        const h=z+1.19+v*.118;
        beam(C.graphite,[20.004,0,h],[20.033,0,h],.078,10);
        beam(C.inox,[19.994,0,h],[20.009,0,h],.062,10);
        sign(v===1?'▲':'▼',19.982,0,h,.081,.074,-PI/2,'#2a444a');
      }
      sign(letter+' 栋',20.122,-.934,z+1.621,.523,.241,-PI/2,'#faf0dc');
      sign('E  选楼层',20.122,-.934,z+1.401,.655,.134,-PI/2,'#faf0dc');
  }
  box(C.inox,19.353,0,3.402,1.682,8.75,.132);
  box('glass',19.38,0,3.326,1.51,8.475,.036);
  // An enclosed glass lobby keeps the shafts readable over the full six
  // storeys from the courtyard. The corridor passes behind this curtain wall.
  block(17.06,0,.14,8.19,3.56,21.95);
  for(const s of sides){
    box('glass',17.066,s*2.785,12.426,.05,2.663,18.85);
    for(const u of [1.42,4.061]){
      box(C.inox,17.041,s*u,12.58,.123,.093,18.72);
      box(C.inox,18.625,s*u,21.75,3.22,.12,.109);
    }
    for(let i=2;i<=12;i++){
      const z=i*1.775+.127;
      box(C.inox,17.066,s*2.761,z,.119,2.673,.089);
    }
  }
  box('glass',17.023,0,12.596,.049,2.86,18.59);
  for(const y of [-1.422,-.473,.473,1.422]){
    box(C.charcoal,16.968,y,12.596,.073,.062,18.59);
  }
  for(let i=2;i<=12;i++){
    const z=i*1.775+.081;
    box(i%2?C.charcoal:0x39424a,16.968,0,z,.114,2.93,i%2?.085:.391);
  }
  box(C.inox,16.81,0,3.437,1.29,9.08,.172);
  box('glass',16.965,0,3.323,1.501,9.258,.049);
  box(clay,18.477,0,21.818,3.424,8.54,.337);
  box(C.white,18.477,0,22.004,3.43,8.65,.092);
  box(clay,21.68,0,21.783,3.28,8.54,.394);
  box(C.white,21.68,0,22.004,3.39,8.65,.092);
  k.lift(letter+' 栋'+(side===1?'东':'西')+'梯',...xy(18.85,0),side*PI/2,levels);
}

// Rounded parapet, soffit and the inward edge of the slab share an arc.
// Small stepped fans under the rail fill the inside corner of the walkway.
function terrace(g,z,roof=false){
  const {box,solid,block}=g;
  const r=1.75, cx=15.44,cy=7.34;
  function rail(x,y,len,a){
    if(!roof){
      solid(clay,x,y,z+.542,len,.224,1.087,a);
      box(0xa34f44,x,y,z+1.09,len,.25,.039,a);
      box(0xe1e0d9,x,y,z+1.133,len,.271,.047,a);
    }
    box(C.milk,x,y,z-.088,len,.29,.215,a);
  }
  rail(0,cy+r,cx*2+.025,0);
  for(const t of sides)rail(cx+r,t*(cy+4.09)*.5,cy-4.08,PI/2);
  for(const s of sides){
    for(let j=0;j<6;j++){
      const a=(j+.5)*PI/12,x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);
      rail(x,s*y,.49,s*a+PI/2);
      const a1=j*PI/12,a2=(j+1)*PI/12;
      const x0=cx+r*Math.cos(a1)-.08,w=17.27-x0;
      const y0=cy+r*Math.sin(a1)-.03,d=r*(Math.sin(a2)-Math.sin(a1))+.095;
      box(C.white,x0+w*.5,s*(y0+d*.5),z-.103,w,d,.19);
    }
  }
  if(!roof){
    slab(g,0,10.40,z,40.40,2.805);
    slab(g,18.673,0,z,3.054,17.993);
    // Support the inside curve without overextending the floor into the void.
    for(const t of sides)block(16.57,8.57*t,1.69,.46,z-.20,z,t*PI/4,1);
  }
}

function wing(g,letter){
  const {box,solid,block,sign,disc,oval}=g;
  // One long side and its adjoining short end. Rotate by 180 degrees for
  // the second pass. Keep the 6 m passage and all doors into the bedrooms.
  solid(coreWhite,0,16.20,12.425,61,8.80,17.75);
  solid(coreWhite,26.79,0,H*.5,6.52,8.21,H);
  solid(coreWhite,23.39,0,H*.5,.38,8.21,H);
  solid(coreWhite,26.25,-7.95,H*.5,8.50,7.70,H);
  for(const s of sides){
    // Return slabs to the lift lobbies, then narrow the end wall near
    // the stair entrance. Two full-height joints line the passage.
    solid(coreWhite,21.16,s*4.784,H*.5,1.92,1.368,H);
    solid(coreWhite,21.16,s*11.225,H*.5,1.92,1.15,H);
  }
  solid(coreWhite,21.16,-8.06,H*.5,1.92,5.21,H);
  box(0xd4d6cb,30.206,-3.16,H*.5,.45,17.28,H);
  block(30.205,-3.16,.45,17.28,0,H);
  for(const x of [-29.89,29.89]){
    box(C.brick,x,16.22,H*.5,1.48,9.13,H);
    box(0xe0e1d8,x,20.90,H*.5,1.60,.28,H);
  }
  for(const n of [-2,-1,1,2]){
    const x=7.6*n;
    solid(C.white,x,9.30,H*.5,.315,.34,H);
    for(let i=1;i<=5;i++)box(C.white,x,10.6,levels[i]-.328,.315,2.65,.25);
  }
  for(const side of sides){
    // A pair of low trees stands in the back corners of the lift rendering.
    const x=17.856,y=side*6.64;
    solid(0xeeebe3,x,y,.278,1.16,1.88,.394);
    box(0x705e46,x,y,.47,1.07,1.79,.076);
    disc('wood:#8c6246',x,y,1.41,.078,1.87,8,.041);
    for(let i=0;i<6;i++){
      const a=i*2.40,dx=.41*Math.cos(a),dy=.41*Math.sin(a);
      g.beam(0x614c35,[x,y,1.46],[x+dx,y+dy,2.25],.032,6);
      oval(i%2?'leaf:#476e4f':'leaf:#608452',x+dx,y+dy,2.164+.165*(i%3),.432,.374,.507,a);
    }
  }
  box(C.white,0,20.766,3.55,61.5,.573,.278);
  box(C.brick,0,20.84,2.76,6.32,.42,1.19);
  sign('学生公寓   '+letter+'  栋',0,21.066,2.78,4.72,.591,PI);
  for(const s of sides){
    // Porch soffit, fascia and two external tie rods. No pier on the route.
    g.beam(C.steel,[s*2.82,20.85,4.42],[s*2.82,22.76,3.535],.057,8);
    box(C.lamp,s*1.879,21.723,3.315,.228,1.296,.079);
  }
  box(C.trim,0,21.845,3.463,6.69,2.4,.211);
  box(C.steel,0,23.035,3.461,6.75,.127,.244);
  for(let i=0;i<6;i++){
    const z=levels[i];
    if(i>0){
      terrace(g,z);
      for(const n of [-4,-3,-2,-1,0,1,2,3,4]){
        const x=4.60*n;
        box(architrave,x,11.751,z+1.196,1.395,.106,2.392);
        box(darkDoor,x,11.684,z+1.14,1.196,.065,2.196);
        box(0xccbf9e,x+.436,11.64,z+1.19,.084,.075,.298);
        for(const s of sides){
          box(0x483533,x+s*1.405,11.749,z+2.123,.846,.105,.682);
          box(i%3===0?0x683833:0x664144,x+s*1.405,11.681,z+2.128,.685,.054,.493);
        }
      }
      for(const x of [-13,-7,0,7,13])box(C.daylight,x,10.44,z+3.281,1.646,.184,.106);
      for(const y of [-7,-1,4])box(C.daylight,18.55,y,z+3.28,.188,1.49,.112);
    }
    for(const y of [-8,-5.1]){
      box(C.charcoal,20.164,y,z+2.062,.137,1.153,.75);
      box(0x674144,20.091,y,z+2.065,.067,.953,.56);
    }
    // Two rows of external shading, window recesses and running sill joints.
    box(C.trim,0,20.756,z+2.864,60.23,.45,.143);
    box(0x97a299,0,20.957,z+2.819,60.23,.071,.085);
    box(C.white,0,20.702,z+.704,60.23,.306,.132);
    for(let j=-6;j<=6;j++){
      if(!i&&!j)continue;
      const x=j*4.398;
      box((j+i)%3===0?shade:glass,x,20.674,z+1.79,3.61,.15,1.93);
      box(C.inox,x,20.768,z+1.795,.083,.088,1.994);
      box(C.inox,x,20.775,z+2.298,3.631,.082,.072);
      box(C.white,x+1.95,20.863,z+1.771,.155,.543,3.41);
      if((j+i)%2===0){
        box(0xc7d0c9,x+1.305,21.02,z+.509,.923,.606,.590);
        box(0x879393,x+1.31,21.335,z+.511,.76,.043,.403);
      }
    }
    // Short facade, with a brighter stair window and vertical red end fins.
    for(const y of [-8.75,-5.25,-1.75,1.75,5.25,8.75]){
      box(y>5?shade:glass,30.477,y,z+1.84,.12,3.02,1.704);
      box(C.white,30.649,y,z+1.837,.27,.093,1.712);
      box(C.white,30.612,y,z+2.258,.164,3.025,.069);
    }
    box(C.white,30.637,0,z+2.78,.433,22.907,.121);
    box(C.brick,30.492,0,z+.634,.24,22.714,.582);
  }
  for(const y of [-19,-14.5,-11.3,-3.5,3.5,11.3,14.5,19]){
    box(C.brick,30.563,y,H*.5,.742,1.086,H+.13);
  }
  for(const y of [-16.27,16.27]){
    box(glass,30.645,y,H*.5,.20,3.29,H-.76);
    for(let i=1;i<=6;i++)box(C.trim,30.795,y,i*3.55-.354,.29,3.38,.504);
    for(const s of sides)box(C.inox,30.816,y+.67*s,H*.5,.157,.105,H-.63);
  }
  // Roof, drip band and insulation kerb.
  slab(g,0,15.006,H+.205,61.82,12.08,.35);
  slab(g,24.044,0,H+.205,13.722,17.946,.35);
  terrace(g,H+.205,true);
  box(clay,0,20.794,H+.527,61.814,.336,.921);
  box(C.white,0,20.794,H+1.012,61.906,.427,.066);
  box(clay,30.72,0,H+.512,.344,41.51,.908);
  box(C.white,30.72,0,H+.998,.427,41.67,.067);
}

// Only the ground-floor bedrooms are enterable. New details stay inside
// the existing bedside / washstand collision and leave the central aisle open.
function rooms(g,b){
  const {box,disc,beam}=g;
  for(const j of [1,2,3,4])for(const s of sides){
    const x=s*(.70+j*4.60);
    box(C.daylight,x,16.21,3.337,.215,4.636,.043);
    box(C.daylight,x,10.31,3.461,2.12,.221,.043);
    box(0x8b8881,x,11.73,.116,1.538,.132,.025);
    for(const t of sides){
      // High-level red sashes facing the courtyard.
      box(0x543437,x+t*1.48,11.739,1.817,1.076,.071,.899);
      box(0x693e41,x+t*1.48,11.69,1.817,.873,.056,.728);
      box(C.cement,x+t*1.48,11.68,1.331,1.162,.24,.07);
      if(j===1){
        // Each basin has an individual mirror in the source model. Add the
        // appliances and low lighting shown/described in the renovation report.
        const u=x+t*2.006;
        box(C.daylight,u,15.56,2.57,.084,3.752,.091);
        box(0x748589,u,18.11,1.942,.151,.379,.528);
        box(C.white,u-t*.122,18.134,1.914,.174,.123,.412);
        beam(C.white,[u,18.019,2.157],[u-.169*t,18.212,2.157],.085,9);
        beam(C.graphite,[u-.149*t,18.165,1.75],[u-.128*t,18.092,1.431],.012,5);
        beam(C.graphite,[u-.128*t,18.092,1.431],[u,18.015,1.774],.012,5);
        for(const v of [-1.35,-.45,.45,1.35]){
          box(0xfbf5ed,x+t*1.746,15.56+v,.973,.604,.755,.064);
          disc(C.steel,x+t*1.746,15.56+v,1.084,.047,.021);
        }
      }else{
        const u=x+t*1.522;
        for(const v of [13.725,17.887]){
          const z=2.29,shade=((v>16?1:0)+j+(b?1:0)+t)%2?0x536d84:0x718d93;
          // A tied-back cloth at the head of a bunk and a small bookshelf.
          box(shade,u+t*.405,v-t*.743,z-.338,.164,.494,.791);
          box(0xe9dac0,u+t*.41,v-t*.753,z-.408,.177,.532,.091);
          box(C.steel,u+t*.49,v,z,.052,2.109,.052);
          for(const h of [.601,1.891]){
            box(shade,u,v+t*.673,h+.058,.806,.528,.092);
            box(0xe9e2d2,u,v+t*.652,h+.111,.799,.078,.015);
          }
        }
        box('wood:#bd885b',u,15.803,2.777,1.16,1.40,.111);
        box(t<0?0xc3925e:0x577794,u,15.81,2.955,.854,.835,.334);
        box(0xd7cebe,u,15.81,3.131,.886,.882,.057);
      }
    }
    box(C.white,x,20.18,2.864,1.322,.432,.478);
    box(0x475450,x,19.956,2.74,1.152,.064,.102);
    box(0x7dbb75,x+.462,19.95,2.922,.083,.05,.034);
  }
}
export function residences(k){
  k.remove(/^学生公寓 [AB] · (排楼|端部连廊|双梯组 [12])(?:\.\d+)?$/);
  k.removeSurfaces(2589,2652);
  k.removeSurfaces(2664,2727);
  k.removeVolumes(419,610); // Original upper storeys and lift profiles.
  for(const i of [1791,1876,1961,2046])k.removeVolumes(i); // Rebuilt with stair openings.
  for(const [letter,x,y] of [['A',157,-25],['B',137,37]]){
    for(const side of sides){
      const g=local(k,x,y,side<0?PI:0);
      wing(g,letter);
      lift(k,g,letter,side);
      stair(g);
      rooms(g,letter==='B');
    }
  }
}
