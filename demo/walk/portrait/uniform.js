import * as T from 'three';
import {Part,TAU,shade,tint,pow,mix,clamp,smooth,bell,spline,section} from './surface.js';
import {armSkin,legSkin,side,torsoSkin} from './rig.js';
import {footwear,backpack,accessory} from './accessories.js';
import {schoolSkirt} from './drape.js';
import {bodice,setSleeve} from './sleeves.js';

const chalk=0xf5f6f6, pearl=0xd9e2ef, blue=0x165bc4, collarBlue=0x163e96,
      stripe=0xf7f8f8, wine=0x922345, ink=0x1c293e, red=0xe52431, crimson=0x98223a;
const torso=[
  [855,184,133,0,-1,.78],[861,189,138,0,-2,.78],[876,190,139,0,-3,.78],
  [909,188,132,0,-2,.8],[950,188,128,0,0,.82],[1005,181,119,0,1,.84],
  [1088,174,114,0,1,.88],[1170,178,117,0,1,.87],[1248,188,122,0,1,.87],
  [1316,196,122,0,0,.85],[1369,206,114,0,0,.86],[1402,211,100,0,-2,.91],
  [1425,189,89,0,-5,.93],[1443,132,78,0,-6,.95],[1454,80,68,0,-5,1]
];
function cloth([x,y,z],a){
  // Shallow side folds gather above the hem. Their height varies round the body.
  const fold=4.5*bell(y-970,123)*Math.sin(10*a+y*.012)+
    3.6*bell(y-921-30*Math.sin(3*a),16)+2.7*bell(y-1300,90)*Math.sin(a*14)*Math.abs(Math.sin(a));
  const wave=bell(y-855,87)*(5*Math.sin(a*3)+2*Math.sin(a*7));
  return [x+Math.sin(a)*fold,y+wave,z+Math.cos(a)*fold];
}
function front(x,y){
  const [,w,d,,z,p]=section(torso,y);
  const a=Math.asin(Math.max(-.9999,Math.min(.9999,pow(x/w,1/p))));
  return cloth([x,y,z+d*Math.cos(a)**p],a)[2];
}
function line(part,coords,r,colour,offset=2,skin=torsoSkin){
  part.sweep(coords.map(([x,y])=>[x,y,front(x,y)+offset,r]),colour,7,3,[0,0,1],skin);
}
function panel(part,low,high,colour,s=1,rise=0,m=7,n=10){
  part.grid(n,m,(u,v)=>{
    const a=spline(low,u),b=spline(high,u);
    return [[s*mix(a[0],b[0],v),mix(a[1],b[1],v),
      mix(a[2],b[2],v)+rise*Math.sin(Math.PI*v)],colour];
  },{flip:s<0});
}
// The 2026 school sheet specifies a 30 mm embroidered sail, on the
// wearer's left, 17 cm below the shoulder. All strokes are mesh geometry.
function insignia(shirt){
  const gold=0xffb522,light=0xffdc68,red=0xd61d30;
  const xy=(x,y)=>[89+(x-255)*.162,1269+(265-y)*.162];
  function mark(path,r,c,z){
    line(shirt,path.map(([x,y])=>xy(x,y)),r,c,z);
  }
  const sail=[[189,169],[213,179],[239,181],[245,197],[262,181],[284,185],
    [297,197],[300,211],[317,225],[321,241],[320,258],[329,273],[326,286],
    [316,295],[312,310],[302,320],[281,328],[242,331],[231,300],[220,287],
    [238,270],[215,243],[197,202],[189,169]];
  shirt.grid(sail.length-1,3,(u,v,i)=>{
    const [xx,yy]=sail[i],t=.02+.98*v;
    const [x,y]=xy(mix(251,xx,t),mix(270,yy,t));
    return [[x,y,front(x,y)+4.5],tint(gold,light,.75*t)];
  },{flip:false});
  mark(sail,.61,gold,5);
  for(const q of [6,8,10,12,14,16])mark([[251,270],sail[q]],.49,gold,5);
  mark([[250,193],[251,260],[252,340]],1,red,6.1);
  for(const y of [210,223,235])mark([[235,y],[266,y-1]],.68,red,6.1);
  mark([[217,328],[171,321],[151,328],[175,352],[248,362]],1.35,red,5.2);
  mark([[217,326],[217,303]],1.13,red,5.2);
  mark([[170,341],[246,338],[365,331],[308,345],[262,356]],.95,red,5.3);
  mark([[252,339],[262,352],[260,364]],1.16,red,5.3);
}
function ribbing(part,padded){
  const base=padded?crimson:blue;
  const rows=[[849,179,134,0,-1,.75],[856,183,136,0,-1,.75],
    [872,184,136,0,-1,.75],[900,187,138,0,-1,.75],[911,186,136,0,-1,.75]];
  const warp=([x,y,z],a)=>{
    const bump=1.4*Math.cos(54*a);
    return [x+Math.sin(a)*bump,y,z+Math.cos(a)*bump];
  };
  part.loft(rows,shade(base,.86),108,1,warp);
  for(const y of (padded?[861,882]:[866])){
    part.loft([[y,187,139,0,-1,.75],[y+6,188,141,0,-1,.75]],stripe,64,1);
  }
}
function cottonDetails(shirt){
  // Raised knitted collar and two narrow bands. The small chest ornament
  // uses the sail as a simplified substitute for the illustrated patch.
  const wrap=(y,rx,rz)=>[y,rx,rz,0,-5,.93];
  // Lower the front of the knit so an extended chin can clear it. Roll the
  // top edge back inside and leave the centre open for the neck.
  const scoop=([x,y,z])=>[x,y-8*smooth(-61,64,z)*smooth(1429,1468,y),z];
  shirt.loft([wrap(1424,99,86),wrap(1445,90,83),wrap(1464,80,76),wrap(1470,76,73),
    wrap(1472,73,70),wrap(1471,66,64),wrap(1463,61,58)],crimson,40,2,scoop,torsoSkin,false);
  for(const y of [1451,1462]){
    const r=1470-y;
    shirt.loft([wrap(y,79+r*.51,76+r*.38),wrap(y+3.2,78+r*.51,75+r*.38)],stripe,40,1,scoop,torsoSkin,false);
  }
  line(shirt,torso.slice(1,-1).map(([y])=>[0,y]),5.7,shade(crimson,.66),4.3);
  for(const y of [864,894,995,1097,1199,1301,1402]){
    const z=front(6,y)+12;
    shirt.oval([6,y,z],[5.6,5.6,3],0xe8d8bf,12,6);
    shirt.oval([6,y,z+2],[3.8,3.8,1.6],chalk,12,6);
  }
  for(const s of [-1,1]){
    line(shirt,[[s*133,963],[s*122,1035],[s*113,1102]],5.2,shade(crimson,.76),4);
    line(shirt,[[s*128,963],[s*117,1035],[s*108,1102]],1.5,shade(crimson,1.19),6.3);
  }
  const x=89,y=1269,z=front(x,y);
  shirt.oval([x,y,z],[29,38,4],0xfff5e5,20,8);
  insignia(shirt);
}
// Slim fabric ribbons with a turned-over loop, pointed tails and a small
// wrapped knot, made from the same surface sections as the surrounding shirt.
function silkBow(shirt){
  const satin=0x862341,hem=0x641d33;
  function ribbon(path,mirror,twist){
    const point=(u,v)=>{
      const [x,y,z,w]=spline(path,u);
      const t=v*2-1,depth=z+2.45*(1-t*t)+twist*t*(u-.5);
      return [mirror*(x+(twist>0?w*t:0)),y+(twist>0?-w*t*.31:w*t),depth];
    };
    shirt.grid(16,6,(u,v)=>[point(u,v),shade(satin,
      .84+.16*Math.sin(v*3.14)+.064*Math.sin(2.43*Math.PI*u))],{flip:mirror<0});
    for(const v of [0,1]){
      const edge=Array.from({length:11},(_,i)=>[...point(i/10,v),1.1]);
      shirt.sweep(edge,v===1?hem:0xab3653,6,1);
    }
    return point;
  }
  for(const s of [-1,1]){
    // Lateral tails tuck just under the knot, then turn out over the placket.
    const tail=ribbon([[2,1389,143,6],[10,1369,149,8.5],[26,1336,148,10.3],
      [40,1308+s*4,143,11.1]],s,5);
    shirt.sweep([[...tail(1,0),1],[...tail(1,.5),1],[...tail(1,1),1]],hem,6,2);
    ribbon([[4,1392,142,4],[26,1384,149,8.7],[49,1371,139,9.7],[64,1362,127,9]],s,-6);
    shirt.sweep([[s*5,1394,140,4,3],[s*22,1401,121,5,3],[s*49,1417,95,5,3]],satin,9,4);
    shirt.sweep([[s*60,1364,129,6,3],[s*67,1365,124,7,3],[s*63,1369,121,4,4]],hem,8,3);
  }
  shirt.loft([[1379,5,5,0,148,.73],[1381,10,8,0,148,.73],
    [1399,10,8,0,148,.7],[1401,6,5,0,147,.73]],0x9c2b46,14,2);
  shirt.sweep([[-7,1399,154,1.5],[2,1395,158,2],[8,1387,155,1.4]],0xb94860,7,2);
}
function shirtStud(shirt,y){
  const z=front(0,y)+7;
  shirt.oval([0,y,z],[6,6,2.8],0xc6d1e4,13,8);
  shirt.oval([0,y,z+1.89],[4.8,4.8,1.77],chalk,12,7);
  for(const x of [-1.3,1.3])shirt.oval([x,y,z+3.11],[.72,.96,.64],0xb1bdcc,7,4);
}
// Low-relief creases radiating away from the shoulder and the elastic waist.
function shirtFolds([x,y,z]){
  const q=Math.abs(x);
  const side=smooth(57,140,q)*smooth(196,153,q);
  const cuff=smooth(1180,1260,y)*smooth(1431,1357,y);
  const shoulder=side*cuff*(bell(y-1275-(q-130)*1.32,13)-.43*bell(y-1258-(q-130)*1.32,11));
  const tuck=bell(y-957,93)*smooth(31,127,q);
  const lower=2.32*Math.sin(y*.052+x*.022)+1.35*Math.cos(x*.108+y*.014);
  const pinch=1.84*Math.cos(q*.158+y*.0093)*bell(q-132,37)*bell(y-1327,61);
  return (shoulder*4.9+pinch+tuck*lower)*smooth(9,76,Math.abs(z));
}
function polo(shirt,skin,dress,jacket,skirt,padded,girl){
  const cotton=padded?crimson:jacket?blue:chalk,lapel=dress?pearl:collarBlue;
  const open=!dress&&!padded;
  // Cut the placket out of the last rings so the neck stays a continuous mesh.
  function poloPoint(u,v){
    const [y,w,d,,z,p]=spline(torso,v),a=u*TAU;
    const x=w*pow(Math.sin(a),p);
    if(jacket&&y<929){
      const k=1-.092*smooth(927,892,y);
      return cloth([x*k,y,z+k*d*pow(Math.cos(a),p)],a);
    }
    if(open&&y>1316&&Math.cos(a)>.74){
      const h=y-(girl&&!jacket?69:95)*clamp(1-Math.abs(Math.sin(a))/.6726)*((y-1316)/138);
      return [x,h,front(x,h)];
    }
    return cloth([x,y,z+d*pow(Math.cos(a),p)],a);
  }
  const opening=bodice(shirt,torso,poloPoint,cotton,girl&&!jacket?shirtFolds:null,girl,jacket);
  if(!padded)for(const s of [-1,1]){
    const inner=girl?[[open?27:7,1404,123],[32,1433,101],[53,1464,60],[64,1470,16],
      [62,1471,-26],[44,1472,-55],[0,1472,-67]]:
      [[open?22:5,1388,119],[36,1421,99],[54,1452,63],[68,1470,15],
      [66,1473,-29],[45,1473,-60],[0,1473,-74]];
    const outer=girl?[[open?103:96,open?1354:1365,116],[116,1408,98],[101,1436,74],
      [86,1452,24],[81,1451,-36],[54,1444,-81],[0,1443,-91]]:
      [[106,1360,110],[113,1401,95],[109,1433,72],[101,1452,20],
      [97,1450,-43],[67,1440,-85],[0,1437,-94]];
    function leaf(u,v){
      const a=spline(inner,v),b=spline(outer,v);
      const x=s*mix(a[0],b[0],u),y=mix(a[1],b[1],u);
      let z=mix(a[2],b[2],u)+Math.sin(Math.PI*u)*4;
      if(y<1453&&v<.43)z=Math.max(z,front(x,y)+5);
      if(y<1453&&z<0)z=Math.min(z,-front(x,y)-17);
      return [x,y,z];
    }
    shirt.grid(10,30,(u,v)=>[leaf(u,v),shade(lapel,.92+.08*Math.sin(u*Math.PI))],{flip:s<0});
    const outerRow=Array.from({length:25},(_,j)=>[...leaf(1,j/24),1.75]);
    shirt.sweep(outerRow,shade(lapel,.9),7,2);
    shirt.sweep(Array.from({length:8},(_,j)=>[...leaf(j/7,0),1.75]),shade(lapel,.85),7,2);
    shirt.sweep(Array.from({length:25},(_,j)=>[...leaf(0,j/24),2.3]),shade(lapel,.8),7,2);
  }
  if(open&&!jacket){
    for(const s of [-1,1]){
      const row=Array.from({length:9},(_,i)=>{
        const [x,y,z]=poloPoint(s*i/72,1);
        return [x,y,z,3,2.3];
      });
      shirt.sweep(row,pearl,7,2);
    }
    // Buttonless opening with twin pale topstitches, as on the 2026 summer shirt.
    const extra=girl?43:0;
    for(const s of [-1,1]){
      line(shirt,[[8*s,1279+extra],[8*s,1300+extra],[8*s,1333+extra]],1.04,pearl,2.5);
    }
    line(shirt,[[-9,1279+extra],[0,1277+extra],[9,1279+extra]],1.5,pearl,2.8);
  }else if(padded){
    cottonDetails(shirt);
  }else if(jacket){
    // A visible undershirt fills the open V of the track jacket.
    shirt.grid(24,13,(u,v)=>{
      const x=(u-.5)*116,y=1347+87*v;
      return [[x,y,front(x,y)-6],shade(chalk,.94-.08*v)];
    });
    const zip=torso.slice(1,-5).map(([y])=>[0,y]);
    zip.push([0,1343],[0,1358]);
    line(shirt,zip,3.8,shade(blue,.52),3.25);
    line(shirt,zip,1.48,0xcad9ee,6.3);
    shirt.oval([0,1346,front(0,1346)+9],[5.4,12,3.4],0xc3cddb);
    for(const s of [-1,1]){
      const edge=Array.from({length:8},(_,i)=>[...poloPoint(s*i/72,1),2.22]);
      shirt.sweep(edge,collarBlue,8,3);
      for(const face of [-1,1]){
        // White yoke above an inverted scarlet triangle, front and back.
        const insert=(u,v,w)=>{
          const y=1050+v*253+38*w;
          const [,rx,rz,,z,p]=section(torso,y);
          const a=s*mix(.573+(1-v)*.358,.935+.313*v,u);
          const pt=[(rx+2.94)*pow(Math.sin(a),p),y,z+face*(rz+2.94)*pow(Math.cos(a),p)];
          return cloth(pt,face<0?Math.PI-a:a);
        };
        shirt.grid(12,22,(u,v)=>[insert(u,v,u*v),red],{flip:s*face<0});
        shirt.grid(8,4,(u,v)=>{
          const p=insert(u,1,u),q=insert(u,1,1);
          return [[p[0],mix(p[1],q[1]+3,v),mix(p[2],q[2],v)],stripe];
        },{flip:s*face<0});
      }
      line(shirt,[[s*143,958],[s*141,1015],[s*138,1075]],4.6,collarBlue,3.5);
      line(shirt,[[s*141,958],[s*139,1015],[s*136,1075]],1.9,shade(blue,1.16),7);
    }
  }else{
    if(girl){
      for(const x of [-8,8])line(shirt,torso.slice(1,-2).map(([y])=>[x,y]),1.14,pearl,3);
      for(const y of [951,1046,1140,1234,1329,1423])shirtStud(shirt,y);
    }else line(shirt,torso.slice(1,-2).map(([y])=>[0,y]),4,pearl,4);
    // A short gusset under the knot fixes each ribbon to the collar.
    shirt.loft([[1368,8,12,0,116],[1378,13,18,0,117],
      [1393,15,17,0,116],[1400,8,10,0,111]],wine,16,3);
    if(skirt&&girl)silkBow(shirt);
    else if(skirt){
      for(const s of [-1,1]){
        shirt.sweep([[s*3,1385,129,5,4],[s*25,1396,115,6,4],[s*47,1418,89,4,2]],wine,8,4);
        shirt.sweep([[s*7,1379,131,14,11],[s*29,1383,138,22,14],[s*52,1386,132,26,11],[s*60,1389,130,20,7]],wine,12,3);
        shirt.sweep([[s*6,1377,136,14,4],[s*19,1340,141,17,5],[s*38,1302,132,17,3]],wine,10,4);
      }
      shirt.oval([0,1379,143],[16,20,9],0xb93550);
    }else{
      shirt.loft([[1008,1,1,0,130],[1047,39,5,0,130],[1242,26,6,0,136],
        [1347,17,6,0,130],[1370,18,5,0,129]],wine,20,4);
      for(let i=0;i<5;i++){
        const y=1072+i*53,r=35-i*3;
        shirt.sweep([[-r,y-11,135,2.4],[0,y,142,2.5],[r,y+11,136,2.4]],0xffadc1);
      }
      shirt.loft([[1353,13,9,0,131],[1365,21,12,0,134],[1393,26,11,0,133],[1397,20,8,0,130]],wine,16,2);
    }
  }
  if(!dress&&!padded)insignia(shirt);
  if(jacket)ribbing(shirt,padded);
  else shirt.loft([[856,186,135,0,-1,.78],[860,190,139,0,-1,.78],[869,191,141,0,-2,.78]],
    shade(cotton,.92),52,2,cloth);
  return opening;
}

// The upper sleeve terminates at the cut edge of the torso. The bare
// humerus extends above the folded cloth, including during a full reach.
function arms(shirt,bare,skin,s,jacket,padded,girl,dress,opening){
  const sleeve=armSkin(s),hand='Hand'+side(s);
  const cotton=padded?0xfffbf0:jacket?blue:chalk;
  const bend=([x,y,z],a)=>{
    const fold=2.32*bell(y-1060,42)*Math.cos(5*a+.058*y);
    const cuff=(z-24)*.11*smooth(976,842,y);
    return [x+fold*Math.sin(a),y+cuff,z+fold*Math.cos(a)];
  };
  const exposed=[
    [857,46,47,s*270,14,.91],[912,49,52,s*268,3,.92],
    [967,53,56,s*265,-8,.94],[1018,52,54,s*264,-18,.97],
    [1053,50,51,s*263,-23,1],[1090,53,53,s*259,-21,.98],
    [1140,55,56,s*253,-17,.93],[1195,57,60,s*247,-13,.92]
  ];
  if(jacket){
    const long=[
      [795,49,51,s*272,25,.93],[801,52,54,s*272,24,.93],
      [838,53,54,s*271,17,.93],[847,54,56,s*271,15,.94],
      [858,62,66,s*270,13,.9],[881,67,69,s*269,9,.88],
      [929,65,69,s*267,0,.87],[996,68,70,s*265,-14,.87],
      [1046,67,72,s*263,-22,.88],[1083,68,72,s*259,-19,.9],
      [1124,71,77,s*255,-18,.89],[1145,girl?66:71,girl?74:78,s*252,-16,.903]
    ];
    const first=shirt.p.length/3;
    shirt.loft(long,([,y])=>shade(y<852?(padded?crimson:blue):cotton,
      1-.14*bell(y-844,14)-.041*bell(y-1065,22)),32,3,bend,sleeve,false);
    const last=first+32*3*(long.length-1);
    const join=Array.from({length:32},(_,i)=>last+(32+i*s)%32);
    setSleeve(shirt,opening(s),s,cotton,girl,dress,true,join);
    for(const y of (padded?[808,827]:[813])){
      const z=24.8-.188*(y-797);
      shirt.loft([[y,53.7,55.7,s*271.5,z,.92],[y+7,54.1,56,s*271.4,z-1.4,.92]],
        stripe,32,1,bend,sleeve,false);
    }
    if(!padded)for(const f of [-1,1]){
      shirt.grid(5,10,(u,v)=>{
        const y=mix(1042,1144,v),[,w,d,x,z,p]=section(long,y);
        const a=s*(-.37+.63*v+(u-.5)*(.018+.478*v));
        const pt=[x+(w+3.2)*pow(Math.sin(a),p),y,z+f*(d+3.2)*pow(Math.cos(a),p)];
        return [bend(pt,f<0?Math.PI-a:a),stripe,sleeve];
      },{flip:f*s<0});
    }
    if(padded&&s===1){
      [0x24457e,0x7bb4a4,0xffbc40,0xbf2043].forEach((col,i)=>{
        const y=932+i*10;
        shirt.sweep([[327,y+6,-38,4.7],[334,y+4,-15,4.7],[334,y-1,12,4.7],[329,y-4,32,4.7]],
          col,6,2,[1,0,0],sleeve);
      });
    }
  }else{
    setSleeve(shirt,opening(s),s,cotton,girl,dress,false);
  }
  // The four digit strips share both the dorsal and the palmar arc up to
  // their webbing. Towards the fingertips the common profile smoothly becomes
  // four separate elliptic ones, closing at the ends without intersecting
  // the palm. The thumb is turned in against the index finger.
  const palmRings=[
    // height, width, depth, centre, exponent, finger radii and blend.
    [670, 1,44,s*243,43,.96,.05,.05,0],
    [672, 6,44,s*244,43,.93, 8,6.3,0],
    [678,14,44,s*248,43,.92,14,9.7,0],
    [686,22,44,s*254,42,.88,21,10.6,0],
    [691,25,44,s*259,41,.82,24,11,0],
    [694,27,44,s*262,41,.76,25,11,.25],
    [699,30,45,s*266,40,.72,28,11.25,.57],
    [708,34,49,s*271,39,.72,32,12.25,.85],
    [724,38,52,s*274,37,.76,31,13,1],
    [748,41,54,s*274,33,.86,33,13.5,1],
    [771,41,50,s*274,29,.91,37,12.5,1],
    [793,41,45,s*273,26,.95,39,11.25,1],
    [810,42,44,s*272,22,.96,40,11,1],
    [831,43,45,s*271,18,.94,40,11.25,1]
  ];
  if(!jacket)for(const row of exposed)palmRings.push([...row,row[1],row[2]*.25,1]);
  const rows=(palmRings.length-1)*2;
  const samples=Array.from({length:rows+1},(_,j)=>spline(palmRings,j/rows));
  const arc=(t,p)=>Math.max(0,1-Math.abs(t)**(2/p))**(p*.5);
  for(let i=0;i<4;i++)for(const sign of [-1,1]){
    bare.grid(10,rows,(u,v,k,j)=>{
      const [y,w,d,cx,cz,e,r,q,f]=samples[j];
      const combine=f,separate=smooth(691,683,y);
      const local=Math.sin((u-.5)*Math.PI),middle=(i-1.5)*.5;
      const global=middle+local*.25;
      const slope=13.2*global*global-4.3*global;
      const offset=mix(slope*smooth(724,689,y),[12,3,0,6][i],smooth(691,670,y));
      const z=middle*d+Math.max(0,mix(q,d*.25,1-separate))*local;
      const x=sign*mix(r*arc(local,e)*arc(middle,e),w*arc(global,e),combine);
      const twist=.115*smooth(800,709,y);
      const pos=[cx+x-s*z*twist,y+offset,cz+z+s*x*twist];
      const occlusion=.17*(1-smooth(689,719,y))*Math.abs(local)**6;
      const tone=.995-.16*smooth(1100,1156,y)-.027*bell(y-1056,21)-occlusion;
      return [pos,shade(skin,tone),sleeve];
    },{flip:sign>0});
  }
  const thumb=[
    [s*269,780,45,16,20],[s*262,759,64,24,21],
    [s*251,741,78,21,19],[s*240,725,81,17,16],
    [s*237,713,77,15,15],[s*240,706,73,9,9],[s*242,704,71,3,3]
  ];
  bare.sweep(thumb,skin,14,3,[1,0,0],hand);
}
function trousers(pants,bare,skin,s,shorts,skirt,dress,jacket){
  const weight=legSkin(s),main=dress?ink:blue;
  const rows=[
    [116,57,62,s*109,-6],[128,61,66,s*108,-5],[149,63,68,s*108,-5],
    [164,72,79,s*106,-6],[185,77,81,s*107,-5],[206,74,79,s*108,-4],
    [234,76,78,s*108,-2],[278,74,79,s*108,0],[375,76,81,s*106,4],
    [456,77,84,s*103,9],[492,79,86,s*101,10],[539,79,85,s*100,7],
    [605,83,92,s*98,4],[708,88,99,s*94,1],[790,92,104,s*88,-2],
    [827,91,104,s*86,-3],[881,90,102,s*84,-3],[927,87,101,s*82,-3],
    [968,84,99,s*79,-2],[1006,82,95,s*78,-2]];
  function fold([x,y,z],a){
    const k=Math.sin(3*a+y*.034);
    const wrinkle=bell(y-190,57)*(5.3*k+2.4*Math.sin(y*.16+a*3))+
      bell(y-480,62)*3.6*Math.sin(2*a+y*.075)+1.8*Math.sin(a*6+y*.01);
    return [x+wrinkle*Math.sin(a),y+bell(y-170,47)*8*Math.sin(a*2),z+wrinkle*Math.cos(a)];
  }
  if(shorts||skirt){
    // End covered skin inside the garment. A dark sports lining follows the
    // thighs independently when the pleated hem opens up during a jump.
    const covered=skirt?[[547,59,63,s*99,6],[587,53,56,s*99,5]]:
      [[603,67,74,s*98,3],[729,72,81,s*94,1],[894,64,78,s*77,-1]];
    bare.loft([[112,38,42,s*109,0],[183,39,45,s*110,-2],
      [264,48,56,s*109,-9],[330,57,64,s*109,-8],[408,55,58,s*105,4],
      [461,52,54,s*103,9],[496,55,60,s*101,9],...covered],
      ([,y])=>shade(skin,1-.21*smooth(480,579,y)),24,3,null,weight);
    pants.loft([[85,43,49,s*109,0],[153,43,48,s*109,-1],[194,44,49,s*110,-3],
      [206,46,50,s*110,-4],[213,45,49,s*110,-4]],chalk,24,2,null,weight);
    pants.loft([[189,45,49,s*110,-3],[196,46,50,s*110,-3]],main,24,1,null,weight);
    if(skirt){
      pants.loft([[539,64,71,s*99,5],[568,66,72,s*99,5],[671,70,77,s*94,3],
        [746,71,81,s*91,1],[828,78,83,s*84,0],[899,74,84,s*74,-2]],0x631a36,24,3,null,weight);
      return;
    }
  }else{
    pants.loft([[75,46,50,s*109,0],[133,46,51,s*109,-2],[173,51,59,s*109,-4]],ink,24,2,null,weight);
  }
  // The hem sits 152 modelling millimetres above the knee pivot. At the
  // preset statures this clears the top of the kneecap by about 8–11 cm.
  const cuts=shorts?[[639,89,99,s*103,5],[651,89,99,s*103,5],
    [681,87,99,s*99,3],...rows.slice(13)]:rows;
  const extended=cuts.map(([y,w,d,x,z])=>{
    const broad=1.026+.09*smooth(139,290,y)*smooth(811,632,y);
    return [y,w*broad,d*(1+(broad-1)*.68),x,z,.768];
  });
  // One continuous fly and seat. The inner seam of each trouser leg opens
  // into half a common ellipse. The shared edge uses identical skin weights
  // on both halves, including while crossing a step or sitting on the heels.
  function textileSkin(x,y,z){
    if(y<683)return weight(x,y,z);
    const hip=smooth(766,942,y);
    const left=mix(s>0?1:0,smooth(-54,54,x),smooth(681,718,y));
    return [['Hips',hip],['ThighL',(1-hip)*left],['ThighR',(1-hip)*(1-left)]];
  }
  function surface(u,row,offset=0){
    const [y,w,d,x,z,p]=row,merge=smooth(718,849,y);
    const k=TAU*(u-.25);
    // Inner selvages separate softly below the gusset into independent hems.
    const gap=(shorts?6.6:3.2)*(1-smooth(638,718,y));
    const inner=smooth(614,710,y);
    const rx=mix(w,Math.abs(x)-gap,inner);
    const edge=Math.min(u,1-u);
    const inside=(1-smooth(.035,.242,edge))*smooth(499,715,y);
    const medial=mix(p,.375,inside);
    const lower=fold([x+s*rx*pow(Math.sin(k),p),y,z+d*pow(Math.cos(k),medial)],s*k);
    const along=pow(Math.sin(Math.PI*u),.789);
    const q=pow(Math.cos(Math.PI*u),.782);
    const radius=mix(179,163,smooth(817,994,y));
    const gather=bell(y-865,64)*smooth(23,90,Math.abs(x))*smooth(.02,.32,along);
    const crease=1.8*Math.sin(18.4*u+.045*y)+1.1*Math.sin(y*.071+36*u);
    const waisted=[s*(radius+gather*1.85*Math.cos(u*13))*along,
      y,z+(105+gather*crease)*q];
    const join=smooth(698,718,y)*(1-smooth(0,.024,edge));
    const x0=mix(lower[0]*(1-join),waisted[0],merge**1.65);
    const z0=mix(mix(lower[2],z,join),waisted[2],merge);
    const drift=bell(y-714,94)*(2.3*Math.sin(14*k+.019*y)+1.8*Math.cos(9*k+.06*y));
    const foldAway=smooth(28,122,Math.abs(x0))*(1-merge);
    return [x0+foldAway*drift*s*Math.sin(k)+s*offset,
      mix(lower[1],y,merge),z0+foldAway*drift*Math.cos(k)];
  }
  const divisions=(extended.length-1)*4;
  const rings=Array.from({length:divisions+1},(_,j)=>spline(extended,j/divisions));
  pants.grid(40,divisions,(u,v,i,j)=>{
    const p=surface(u,rings[j]),y=p[1];
    // At the saddle the two open patch boundaries otherwise shade like
    // separate trouser cuffs. Interpolate the unified fabric tangent across
    // that transition, fading back to the measured normals on the folds.
    const seam=smooth(691,761,y)*smooth(882,818,y)*smooth(47,11,Math.abs(p[0]));
    if(seam>0){
      pants.normalHints??=new Map();
      pants.normalHints.set(pants.p.length/3,[p[0]*.002,-.027,u<.5?1:-1,.947*seam]);
    }
    const tone=1-.096*bell(y-150,8)-.133*smooth(906,970,y)
      -.039*bell(y-469,14)-.037*Math.cos(8*TAU*u+y*.002);
    return [p,shade(main,tone),textileSkin];
  },{flip:s<0});
  if(shorts){
    // Turned fabric at the opening, with enough space around a flexed thigh.
    pants.grid(40,4,(u,v)=>{
      const [y,w,d,x,z,e]=extended[0],a=TAU*(u-.25);
      const r=1-.173*v;
      const p=fold([x+s*w*r*pow(Math.sin(a),e),y+14*v*v,z+d*r*pow(Math.cos(a),e)],s*a);
      return [p,shade(main,.86-.18*v),textileSkin];
    },{flip:s>0});
    pants.grid(40,2,(u,v)=>{
      const r=spline(extended,v/(extended.length-1)),p=surface(u,r);
      const a=TAU*(u-.25);
      p[0]+=s*1.38*Math.sin(a);p[2]+=1.38*Math.cos(a);
      return [p,shade(main,.902),textileSkin];
    },{flip:s<0});
  }
  if(!dress&&!jacket){
    const from=shorts?0:8;
    pants.grid(6,divisions-from,(u,v,i,j)=>{
      const ring=rings[j+from],margin=.050+.049*smooth(747,832,ring[0]);
      const point=surface(.5+(u-.5)*margin,ring,2.11);
      return [point,u<.16||u>.85?pearl:stripe,textileSkin];
    },{flip:s<0});
  }
  if(jacket){
    pants.loft([[127,63,68,s*108,-5,.768],[135,65,70,s*108,-5,.768]],stripe,28,1,fold,weight,false);
    if(s===1){
      // The winter pants have a narrow vertical GUANG FU mark in place of
      // the summer side stripe. All strokes share the thigh skin weights.
      const glyphs={
        G:[[10,2],[7,0],[2,0],[0,3],[0,12],[2,15],[9,15],[10,12],[10,8],[6,8]],
        U:[[0,0],[0,11],[2,15],[8,15],[10,11],[10,0]],
        A:[[0,15],[5,0],[10,15],[8,9],[2,9]],
        N:[[0,15],[0,0],[10,15],[10,0]],
        F:[[10,0],[0,0],[0,15],[0,7],[7,7]]
      };
      const points=(u,v,i)=>{
        const y=710-(i*15+u)*1.24;
        const [,w,d,x,z,p]=section(extended,y);
        const a=Math.PI/2-(v-7.5)*.0106;
        const xyz=fold([x+(w+2.4)*pow(Math.sin(a),p),y,z+(d+2.4)*pow(Math.cos(a),p)],a);
        return [...xyz,1.16];
      };
      [...'GUANG FU'].forEach((letter,i)=>{
        const path=glyphs[letter];
        if(path)pants.sweep(path.map(([u,v])=>points(u,v,i)),stripe,6,1,[1,0,0],weight);
      });
    }
  }
  const pocket=[[.224,943],[.285,902],[.364,843]].map(([u,y])=>{
    const [x,h,z]=surface(u,section(extended,y));
    return [x+s*1.44,h,z+1.87,1.63];
  });
  pants.sweep(pocket,shade(main,.75),6,3,[0,0,1],textileSkin);
}

function band(pants){
  pants.loft([[907,204,154,0,0,.74],[918,205,155,0,0,.74],[979,202,153,0,0,.74],
    [992,199,149,0,0,.74]],wine,48,2);
}
export function makeUniform(parts,skin,outfit,bag,profile,fit){
  const padded=outfit===5,jacket=outfit===2||padded,dress=outfit===3||outfit===4,skirt=outfit===4;
  const shirt=new Part('Top',torsoSkin,{side:T.DoubleSide});
  const pants=new Part('Bottom','Hips',{side:T.DoubleSide});
  const bare=new Part('Limbs','Hips');
  const shoes=new Part('Footwear','Hips');
  const opening=polo(shirt,skin,dress,jacket,skirt,padded,fit.stylized);
  // Shorten only the torso pieces. The collar, upper chest, arms and cuffs
  // remain registered to their own shoulder, elbow and wrist anchors.
  for(let j=1;j<shirt.p.length;j+=3){
    const y=shirt.p[j];
    shirt.p[j]+=(skirt?.082:.094)*(1-smooth(.912,1.261,y));
  }
  for(const s of [-1,1]){
    arms(shirt,bare,skin,s,jacket,padded,fit.stylized,dress,opening);
    trousers(pants,bare,skin,s,outfit===1,skirt,dress,jacket);
    footwear(shoes,s,dress,profile.shoe);
  }
  if(skirt){band(pants);schoolSkirt(parts,fit)}
  parts.push(shirt,pants,bare,shoes);
  accessory(parts,profile);
  if(bag)backpack(parts,bag,profile.pack,padded);
}
