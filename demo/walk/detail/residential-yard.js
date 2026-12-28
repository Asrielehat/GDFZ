import {local,paint as C,sides,PI,entryBed} from './life-frame.js';
import {wall,brick,red,tile,stone,frame,dark,cap,timber} from './residential-face.js';

function seat(g,x,y,angle=0){
  g.block(x,y,2.698,.571,.118,.575,angle,2);
  const c=Math.cos(angle),s=Math.sin(angle);
  const box=(m,u,v,z,w,d,h)=>g.box(m,x+u*c-v*s,y+u*s+v*c,z,w,d,h,angle);
  for(const t of sides){
    box(dark,t*1.084,0,.342,.079,.483,.418);
    box(cap,t*1.084,0,.171,.128,.52,.063);
  }
  for(let j=-2;j<=2;j++)box('wood:#aa6842',0,j*.115,.541,2.717,.101,.072);
}

function shadeTree(g,x,y,seed,trees){
  g.solid(0xb5b3a6,x,y,.312,2.582,2.441,.417,0,2);
  g.box(C.trim,x,y,.532,2.68,2.537,.092);
  g.box(0x685a43,x,y,.587,2.353,2.241,.039);
  g.block(x,y,.325,.346,.549,4.48);
  if(trees){
    const [u,v]=g.xy(x,y);
    trees.push({x:u,y:v,r:2.882,h:7.304,kind:seed>0?0:1,external:false,base:.601,
      a:seed*.542,seed:seed>0?.344:.823});
    return;
  }
  // Standalone mesh export can also be run without the foliage generator.
  g.disc('wood:#74553d',x,y,2.219,.193,3.325,9,.112);
  // The court is only 16.65 m deep. Keep foliage clear of open galleries.
  for(let n=0;n<8;n++){
    const a=n*2.39989+seed,u=Math.cos(a),v=Math.sin(a);
    const z=3.727+n*.282,r=1.38-.072*n;
    g.beam('wood:#76553b',[x,y,2.03+n*.202],[x+u*r,y+v*r,z],.065);
    g.oval(n%2?'leaf:#588248':'leaf:#486f3e',x+u*r,y+v*r,z+.619,1.74,1.474,1.24,a);
    g.oval('leaf:#78994b',x+u*(r+1.257),y+v*(r+1.257),z+.489,.913,.708,.862,a);
  }
  g.oval('leaf:#668944',x,y,6.856,1.912,1.855,1.337);
}

export function courtyard(g,trees){
  const {box,solid,sign,disc}=g;
  solid('paving:#c9c4b7',0,0,.061,29.68,16.652,.122,0,1);
  // A quiet courtyard. Two crossing paths stay on the centre lines of the
  // original courtyard and of the two stair doors.
  for(const t of sides){
    const x=t*8.546;
    shadeTree(g,x,t*4.817,t*.778,trees);
    entryBed(g,x,-t*4.77,5.323);
    seat(g,x,t*3.088);
    seat(g,x,-t*3.66);
    box(0x9e9385,t*3.07,0,.126,.176,16.593,.009);
    for(const s of sides)box(0x9e9385,x,s*2.179,.126,11.672,.146,.009);
    // Ground floor lobby glazing and a simple illuminated estate noticeboard.
    for(const s of sides){
      const u=x+s*2.197;
      box('window:#5e7881',u,10.628,1.802,4.117,.213,2.397);
      box(frame,u,10.482,1.806,.088,.122,2.46);
      box(frame,u,10.455,2.433,4.136,.128,.094);
      box(wall,u,10.493,.548,4.245,.384,.144);
    }
    for(const s of sides){
      const v=s*5.568;
      box(red,t*16.982,v,1.929,.171,5.72,3.462);
      box('window:#5e7981',t*16.891,v,1.78,.187,4.838,1.88);
      box(frame,t*16.768,v,1.774,.096,.087,1.909);
      box(cap,t*16.748,v,.813,.273,5.007,.117);
    }
    for(const y of [-5.6,5.6]){
      disc(dark,t*11.947,y,.596,.084,.885);
      disc(C.lamp,t*11.947,y,1.049,.108,.23);
      disc(dark,t*11.947,y,1.195,.118,.057);
    }
  }
  box(0x354a4a,0,10.585,1.768,6.239,.369,2.354);
  for(let i=-2;i<=2;i++){
    box(0xe5d8b5,i*1.14,10.377,1.518,1.024,.083,1.467);
    for(let j=0;j<5;j++)box(j?0xa5a291:0x8c5342,i*1.14,10.308,2.001-.166*j,j?.77:.491,.059,j?.029:.088);
  }
  sign('公   告   栏',0,10.373,2.611,2.039,.365);
  box(C.trim,0,10.177,3.076,6.619,.822,.158);
  box(C.daylight,0,9.849,2.957,5.74,.134,.073);
}

export function forecourt(k,g){
  const {box,solid,sign,beam}=g;
  const path=local(k,0,0);
  // Two approaches from the avenue by B block and the existing west fork.
  path.solid(stone,71.113,74.64,.052,51.91,3.882,.104,0,1);
  path.solid(stone,95,70.357,.052,4.134,4.685,.104,0,1);
  path.solid(stone,75,78.146,.052,9.34,3.133,.104,0,1);
  path.solid(stone,75,70.967,.052,8.264,3.464,.104,0,1);
  path.solid(stone,115.188,77.999,.054,48.497,2.97,.108,0,1);
  path.solid(stone,137.361,72.227,.054,4.144,8.589,.108,0,1);
  // End the B block's front and rear aprons at the actual avenue edges.
  for(const [y,d] of [[8.544,2.276],[65.024,2.21]]){
    path.solid(stone,137,y,.049,4.799,d,.098,0,1);
  }
  const trim=0x998c78;
  for(const s of sides){
    const u=4.063*s;
    solid(brick,u,-20.478,5.476,.596,2.772,10.89);
    box(C.trim,u,-21.879,5.623,.281,.112,10.799);
    box(wall,u,-21.112,.461,.786,1.613,.923);
    for(const h of [4.852,8.552])box(C.trim,u,-20.53,h,.731,2.716,.126);
    beam(dark,[u,-21.962,6.112],[u,-24.13,3.781],.048);
    box(C.lamp,u*.66,-21.774,3.369,.236,2.489,.098);
    path.box(trim,75+u,70.989,.109,.107,3.388,.011);
    entryBed(path,75+12.46*s,78.035,9.434);
  }
  box(wall,0,-21.796,3.589,10.262,5.089,.259);
  box(0x5c6d71,0,-21.787,3.759,10.373,5.141,.101);
  box(0x744438,0,-24.346,3.462,7.836,.226,1.184);
  sign('教　师　公　寓',0,-24.476,3.473,5.516,.686,0,'#fff1ca');
  for(let j=-3;j<=3;j++)box(C.trim,j*1.37,-21.862,3.346,.112,4.622,.274);
  // Vertical strips above the canopy, ground floor open all the way through.
  for(let j=-3;j<=3;j++){
    const x=j*1.072;
    box('window:#516e7c',x,-20.222,9.013,1.056,.141,10.017);
    box(cap,x+.513,-20.342,9.019,.068,.19,10.072);
  }
  for(const z of [4.418,7.522,11.228,14.469])box(wall,0,-20.453,z,7.592,.697,.225);
}

export function roof(g,z){
  const {box,beam}=g;
  const clay='tile:#aa765e',pale='tile:#c19379';
  box(clay,0,-13.925,z+.056,45.741,10.816,.113);
  box(pale,0,13.661,z+.061,45.754,10.336,.122);
  box(clay,41.722,-13.925,z+.063,37.098,10.791,.126);
  for(const u of [-19.359,18.88])box(brick,0,u,z+.412,46.184,.207,.845);
  for(const t of sides){
    box(clay,t*18.894,0,z+.054,7.724,16.536,.107);
    box(C.trim,t*18.887,0,z+.658,7.952,4.718,1.148);
    box(red,t*18.887,0,z+1.244,8.132,4.871,.163);
    box(C.trim,0,t*8.395,z+.358,30.153,.179,.719);
    box(C.trim,t*14.982,0,z+.366,.179,16.785,.731);
    for(let j=0;j<6;j++)box(cap,t*15.303,-16.782+j*1.261,z+.654,11.82,.204,.111);
    for(const v of [-16.782,-10.472])box(C.trim,t*15.303,v,z+.385,12.22,.312,.544);
  }
  for(const [x,y,d] of [[-22.938,-.245,38.55],[22.938,5.287,27.456],[60.377,-13.927,11.161]]){
    box(brick,x,y,z+.412,.206,d,.841);
    box(C.trim,x,y,z+.864,.302,d+.105,.107);
  }
  for(const v of [-19.36,-8.456]){
    box(brick,41.721,v,z+.418,37.516,.214,.848);
    box(C.trim,41.721,v,z+.867,37.551,.318,.117);
  }
  // Light ladder-like structures and a narrow central rooflet are visible
  // from above. The model deliberately leaves their technical use unspecified.
  for(const [cx,y,w,n] of [[0,16.763,44.1,22],[41.9,-10.728,33.5,18]]){
    for(let i=0;i<=n;i++){
      const x=cx-w*.5+i*w/n;
      box(C.white,x,y,z+.846,.159,3.397,.147);
      if(!(i%3))for(const t of sides)box(C.white,x,y+t*1.453,z+.462,.152,.152,.872);
    }
    for(const t of [-1.45,0,1.45])box(C.white,cx,y+t,z+.904,w+.397,.113,.13);
  }
  beam(red,[0,-18.618,z+2.026],[0,-10.436,z+2.026],.116);
  for(const t of sides){
    for(let j=0;j<12;j++){
      const x=t*(j+.5)*.379;
      box(red,x,-14.53,z+1.957-.178*Math.abs(x),.382,8.047,.153);
    }
    box(wall,t*4.173,-14.53,z+.748,.25,7.93,1.325);
  }
  box(brick,0,-18.594,z+.812,8.463,.183,1.478);
  box(brick,0,-10.467,z+.812,8.463,.183,1.478);
}
