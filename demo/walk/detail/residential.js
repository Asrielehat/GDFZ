import {local,paint as C,sides,PI} from './life-frame.js';
import {wall,brick,red,tile,stone,frame,dark,cap,windows,gallery} from './residential-face.js';
import {forecourt,courtyard,roof} from './residential-yard.js';
import {pavilion,link} from './residential-link.js';

// Preserve the four-storey block at its original coordinates. The aerial and
// anniversary map support the courtyard and east extension. The apartment
// façades and open ground floor are a reconstruction, not a measured survey.
const levels=[.128,3.828,7.528,11.228],upper=levels.slice(1),top=14.928;
const rise=3.7/20,run=.315,start=17.02,turn=start+run*10;

function structure(g){
  const {box,solid}=g;
  function enclosed(x0,x1,y0,y1,z){
    solid(wall,(x0+x1)*.5,(y0+y1)*.5,(top+z)*.5,x1-x0,y1-y0,top-z);
  }
  // All ground level bays of the street frontage are permeable. The back
  // and both short returns enclose utility rooms and the two public stairs.
  enclosed(-22.805,60.319,-19.332,-10.72,upper[0]);
  enclosed(-22.805,22.805,10.72,18.833,levels[0]);
  for(const s of sides)for(const t of sides){
    // The southeast return terminates behind the east gallery. Carrying
    // its wall through to the front façade would close the 2.3 m passage.
    const span=s>0&&t<0?6.205:8.60;
    solid(wall,s*19.9125,t*(2.12+span/2),(top+levels[0])/2,5.785,span,top-levels[0]);
  }
  solid(wall,60.354,-9.481,(top+upper[0])/2,.216,2.496,top-upper[0]);
  function deck(x0,x1,y0,y1,z,finish=tile){
    const x=(x0+x1)/2,y=(y0+y1)/2,w=x1-x0,d=y1-y0;
    solid(finish,x,y,z-.136,w,d,.272,0,1);
    box(C.trim,x,y,z-.272,w,d,.033);
  }
  deck(-23,60.5,-19.5,-8.325,levels[0]);
  deck(-23,23,8.325,19,levels[0]);
  for(let f=0;f<=4;f++){
    const z=levels[f]??top;
    if(f>0){
      deck(-23,60.5,-19.5,-8.325,z);
      deck(-23,23,8.325,19,z);
    }
    for(const t of sides){
      const [a,b]=t<0?[-23,-14.835]:[14.835,23];
      if(f===0||f===4)deck(a,b,-8.325,8.325,z);
      else{
        deck(a,b,-8.325,-2.12,z);
        deck(a,b,2.12,8.325,z);
        deck(t<0?-17.02:14.835,t<0?-14.835:17.02,-2.12,2.12,z);
      }
    }
  }
  // Front piloti and the recessed arcade. Cross beams are above head height.
  for(const y of [-18.806,-12.18,-8.84]){
    for(const x of [-22.438,-17.845,-13.25,-8.657,-4.063,4.063,8.657,13.25,17.845,22.438,
      27.1,31.76,36.42,41.08,45.74,50.4,55.06,59.72]){
      if(y>-13&&Math.abs(x)>16&&x<23)continue;
      solid(x===4.063||x===-4.063?brick:wall,x,y,1.94,.586,.678,3.628);
      box(0xa5a59c,x,y,.415,.671,.741,.571);
      box(C.trim,x,y,3.267,.724,.793,.278);
    }
    box(wall,18.75,y,3.397,83.48,.593,.403);
  }
  for(let j=0;j<9;j++){
    const x=18.75+(j-4)*9.22;
    box(0x60655f,x,-15.474,3.497,1.392,.383,.077);
    box(C.daylight,x,-15.474,3.456,1.313,.312,.03);
  }
}

function stair(g){
  const {box,block,solid,beam,sign}=g;
  // Inner rail 2.1 m from the access door. Two 10-rise flights with a
  // 2.47 m intermediate landing. Do not fill the stair opening on floors 2–4.
  solid(wall,18.633,0,7.403,3.234,.149,14.617);
  solid(wall,17.075,0,7.406,.384,.719,14.678);
  solid('window:#537786',22.701,0,7.413,.196,4.241,14.635);
  for(const y of [-2.17,2.17])solid(brick,22.715,y,7.643,.759,.521,15.104);
  for(const y of [-1.201,0,1.201]){
    box(frame,22.82,y,7.477,.142,.084,14.572);
    box(dark,22.539,y,7.477,.142,.084,14.572);
  }
  for(const [f,z] of levels.entries()){
    for(const h of [1.652,3.176]){
      box(cap,22.864,0,z+h,.154,4.254,.116);
      box(dark,22.556,0,z+h,.184,4.109,.098);
    }
    box(0x35454d,16.854,0,z+1.589,.073,.656,.765);
    sign((f+1)+'F',16.794,0,z+1.59,.516,.455,-PI/2);
    box(brick,16.874,0,z+.264,.083,.704,.524);
    box(0xc6c1b6,16.882,0,z+.554,.112,.728,.055);
    box(C.daylight,15.88,0,z+3.33,.206,1.71,.122);
    if(f===3||!f){
      const y=f===3?-1.078:1.078;
      solid(C.trim,17.029,y,z+.54,.162,2.071,1.086);
      box(dark,17.029,y,z+1.126,.192,2.094,.092);
    }
    if(f===3)break;
    const mid=z+10*rise;
    for(const v of [-1.076,1.076])box(C.trim,22.421,v,mid+.853,.422,2.144,.116);
    solid(tile,(turn+22.626)/2,0,mid-.106,22.626-turn,4.239,.212,0,1);
    box(C.trim,(turn+22.626)/2,0,mid-.219,22.626-turn,4.24,.04);
    if(f<2)box(C.lamp,21.475,0,mid+3.391,.189,1.46,.07);
    for(const t of sides){
      const y=1.098*t;
      for(let j=0;j<10;j++){
        const x=start+(j+.5)*run,h=z+rise*(t<0?j+1:20-j);
        solid(tile,x,y,h-.156,run+.002,2.045,.312,0,1);
        box(0xb1a58e,x+.106*t,y,h+.007,.067,2.014,.015);
        if(j===1||j===8)box(C.lamp,x+.163*t,y,h-.096,.023,.438,.041);
      }
      const z1=z+(t>0?3.7:.185),z2=mid+(t>0?.185:0);
      for(const v of [t*.16,t*2.034]){
        beam(frame,[start+.14,v,z1+.93],[turn-.145,v,z2+.93],.04);
        for(let j=0;j<3;j++){
          const x=start+.14+(turn-start-.285)*j/2;
          const h=z1+(z2-z1)*j/2;
          box(frame,x,v,h+.377,.057,.055,1.115);
        }
      }
    }
  }
}

function elevations(k){
  windows(local(k,75,79.668),45.598,10,upper,2);
  windows(local(k,116.562,79.668),37.504,8,upper,1);
  windows(local(k,75,117.833,PI),45.599,10,levels,3);
  windows(local(k,135.319,84.917,PI/2),10.46,2,upper,0);
  gallery(local(k,75,88.28,PI),30,6,upper,2.25,true);
  gallery(local(k,75,109.72),30,6,upper,2.25,true);
  gallery(local(k,116.737,88.28,PI),37.34,8,upper,2.25,true);
  for(const s of sides){
    const x=75+s*22.805;
    windows(local(k,x,109.477,PI/2*s),16.698,4,levels,1);
    const y=s<0?92.976:93.773;
    windows(local(k,x,y,PI/2*s),s<0?7.788:6.196,2,levels,3,true);
    if(s<0)windows(local(k,x,84.385,-PI/2),9.383,2,upper,1);
    const g=local(k,75+s*17.02,99,-PI/2*s);
    gallery(g,16.966,0,upper,2.016);
    // Short returns branch into the two glazed stair enclosures.
    for(const t of sides){
      const v=t*5.379;
      for(const z of upper){
        g.box(dark,v,-.073,z+1.214,1.251,.183,2.429);
        g.box('wood:#8a5c43',v,-.198,z+1.195,1.076,.081,2.328);
        g.box(cap,v+.382,-.24,z+1.078,.077,.051,.206);
      }
    }
  }
}

export function residential(k,trees){
  k.group('residential');
  k.remove(/^综合楼(?:后翼|侧翼(?:\.001)?)?$/);
  k.remove(/^公寓连接楼$/);
  k.removeSurfaces(382,430);
  k.removeSurfaces(361,368);
  const home=local(k,75,99);
  structure(home);
  elevations(k);
  for(const a of [0,PI])stair(local(k,75,99,a));
  forecourt(k,home);
  courtyard(home,trees);
  roof(home,top);
  const stairs=[];
  for(let floor=0;floor<3;floor++)for(const s of sides)stairs.push([19.78*s,.25,5.7,4.24,floor]);
  k.zone('教师公寓',75,98.75,46,38.5,levels,'residential',0,stairs);
  k.zone('教师公寓东翼',116.75,85.1,37.5,11.2,levels,'residential');
  k.stop('教师公寓',75,72.2,0,.104,.05);
  pavilion(k);
  link(k);
}
