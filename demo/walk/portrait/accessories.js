import {Part,section,mix,tint,shade,smooth,pow} from './surface.js';
import {legSkin,armSkin,torsoSkin} from './rig.js';

const cream=0xfffcf4,leather=0x935f42,nickel=0xc9d4e1;
// The campus shoe, canvas shoe, running shoe, high top and loafer share a
// flexible last. A cut changes its sole profile, upper, heel tab and closures.
export function footwear(shoes,s,dress,index=0){
  const cut=index|| (dress?4:0);
  const oxford=cut===4,hi=cut===3,trainer=cut===2,canvas=cut===1;
  const base=[0xf6f3e9,0xffffff,0xe6ebef,0x303949,0x2b2730][cut];
  const edge=[0xe3dfd5,0xf9f4e7,0xfcfbef,0xfaf8f7,0x25212a][cut];
  const outsole=[0xba8e61,0xb98c62,0x344466,0x191926,0x19171e][cut];
  const accent=[0x29446e,0x4182b7,0x234671,0xcf5240,0x46414d][cut];
  const flex=legSkin(s),lift=trainer?12:hi?6:0;
  const last=([x,y,z])=>{
    const toe=(trainer?15:oxford?5:9)*smooth(111,201,z);
    return [x+s*(109+.064*z),y+toe+lift*smooth(6,39,y),z];
  };
  function sew(rows,c){
    shoes.loft(rows.map(row=>[...row,.668]),c,32,2,last,flex);
  }
  const seam=(p,c,r=3.5,guide=[0,1,0])=>{
    shoes.sweep(p.map(row=>[...last(row),r]),c,7,2,guide,flex);
  };
  sew([[0,66,128,0,49],[4,74,135,0,51],[11,75,137,0,52],[15,74,137,0,53]],outsole);
  sew([[10,74,136,0,53],[16,77,139,0,53],[28,77,139,0,53],[34,75,137,0,53]],edge);
  if(hi||canvas)sew([[17,77.8,139.8,0,53],[21,77.8,139.8,0,53]],accent);
  const rows=[[27,73,136,0,53],[36,75,137,0,53],[51,73,134,0,52],
    [64,70,126,0,46],[73,66,108,0,32],[92,60,84,0,14],[106,57,71,0,0],[110,54,65,0,-1]];
  sew(rows,base);
  const upper=(u,v,side)=>{
    const y=mix(40,76,v),[,w,d,,z]=section(rows,y);
    const a=mix(1.024,2.094,u);
    return last([side*(w+2)*pow(Math.sin(a),.668),y,z+(d+2)*pow(Math.cos(a),.668)]);
  };
  if(hi){
    sew([[80,62,78,0,3],[112,64,72,0,-3],[133,64,67,0,-4],[162,61,63,0,-5],[166,59,61,0,-5]],base);
    sew([[152,63,67,0,-5],[161,62,66,0,-5]],accent);
    shoes.oval(last([s*65,124,0]),[3,18,18],cream,16,10,null,flex);
    shoes.oval(last([s*67,124,0]),[2,9,9],accent,12,9,null,flex);
  }else{
    sew([[94,59,74,0,-1],[102,60,73,0,-3],[112,56,69,0,-5],[117,51,64,0,-4]],accent);
  }
  if(hi||canvas){
    seam([[-70,45,141],[-59,63,129],[-28,74,125],[0,78,123],[28,74,125],[59,63,129],[70,45,141]],edge,3.8);
    if(hi){
      shoes.grid(24,7,(u,v)=>{
        const a=mix(-1.22,1.22,u);
        const y=mix(32,73,v),[,w,d,,z]=section(rows,y);
        const point=last([(w+1.2)*pow(Math.sin(a),.668),y,z+(d+1.2)*pow(Math.cos(a),.668)]);
        return [point,edge,flex];
      });
    }
  }
  if(oxford){
    seam([[-64,52,55],[-61,72,69],[-26,91,83],[0,95,86],[26,91,83],[61,72,69],[64,52,55]],accent,9);
    seam([[-61,61,121],[-49,73,142],[0,78,143],[49,73,142],[61,61,121]],accent,2.2);
    seam([[-18,106,83],[-17,110,65],[17,110,65],[18,106,83],[-18,106,83]],0xc9aa6e,2.45);
    return;
  }
  for(const k of [-1,1]){
    if(trainer){
      shoes.grid(15,7,(u,v)=>{
        const t=.38+.135*Math.sin(u*6.31)+v*.49;
        return [upper(u,t,k),accent,flex];
      },{flip:k<0});
      seam([[k*73,38,90],[k*68,46,93],[k*68,62,65],[k*60,79,49]],0xdd5e4d,5.8);
      seam([[k*74,42,61],[k*72,50,60],[k*68,68,34],[k*61,78,17]],0xf39c5c,4.9);
    }
    if(!canvas&&!hi&&!trainer){
      seam([[k*71,47,110],[k*70,59,89],[k*66,68,54],[k*64,75,11],[k*65,75,-22]],accent,3.8);
      seam([[k*69,48,-31],[k*62,66,-44],[k*52,89,-51],[k*36,106,-60]],edge,5.7);
    }
    seam([[k*61,45,141],[k*57,58,132],[k*39,73,114],[k*32,95,73],[k*32,107,45]],trainer?nickel:edge,4.6);
  }
  const count=hi?7:trainer?4:5;
  for(let j=0;j<count;j++){
    const z=117-Math.min(j,4)*13,y=79+j*(hi?8.5:6.51),x=36-Math.min(j,4)*1.27;
    const q=j%2?1:-1;
    seam([[-x,y-4,z+4*q],[0,y+5,z+2],[x,y-4,z-4*q]],cream,4.18);
  }
  shoes.oval(last([0,108,-70]),[17,14,6],accent,14,8,null,flex);
}
// Only the portion of the webbing which touches the chest follows the
// jacket. Cross-fade into the pack at both anchors as the torso bends.
function strapSkin(x,y,z){
  const latch=1-smooth(-144,-42,z);
  const skin=torsoSkin(x,y,z);
  if(skin.length===4){
    skin[0][1]+=skin[2][1]+skin[3][1];
    skin.length=2;
  }
  if(!latch)return skin;
  const joint=skin.find(pair=>pair[0]==='Chest');
  for(const pair of skin)pair[1]*=1-latch;
  if(joint)joint[1]+=latch;
  else skin.unshift(['Chest',latch]);
  return skin;
}
function straps(bag,c,trim){
  for(const s of [-1,1]){
    const path=[
      [s*137,1344,-155,21,9],[s*139,1413,-92,21,9],[s*141,1442,-41,22,8],
      [s*142,1446,3,22,9],[s*142,1430,61,23,9],[s*144,1385,91,23,8],
      [s*144,1300,100,23,8],[s*148,1210,88,22,8],[s*158,1141,70,20,8],
      [s*180,1081,36,17,7],[s*182,1036,-38,15,7],[s*160,1003,-111,14,7],
      [s*131,992,-159,13,7]
    ];
    bag.sweep(path,c,14,3,[0,1,-1],strapSkin);
    bag.sweep([[s*126,1244,97,5],[s*148,1243,105,5],[s*170,1241,98,5]],trim,7,2,[0,1,0],strapSkin);
    bag.sweep([[s*130,1202,90,4],[s*150,1201,97,4],[s*171,1200,89,4]],trim,7,2,[0,1,0],strapSkin);
    bag.sweep([[s*153,1195,93,11,5],[s*157,1153,91,11,5],[s*163,1123,89,10,5]],shade(c,.64),9,3,[0,1,0],strapSkin);
  }
}
export function backpack(parts,c,style=0,padded=false){
  const bag=new Part('Backpack','Chest',{roughness:.88});
  const trim=shade(c,.48),lining=tint(c,cream,.18);
  if(style===2){
    // Cross-body strap and a shallow, soft satchel resting above the hip.
    const path=[
      [-105,1092,-179,19,7],[-129,1298,-123,20,7],[-137,1413,-94,20,7],
      [-132,1450,-29,20,7],[-128,1450,31,20,7],[-118,1412,94,21,7],
      [-95,1359,114,21,7],[-47,1282,126,20,7],[26,1189,125,20,7],
      [100,1097,112,19,7],[154,1030,84,19,7],[187,997,37,19,7],
      [190,970,-17,19,6],[183,949,-105,19,7],[170,955,-170,18,7]
    ];
    // The padded jacket bulges over the hip pocket. Allow extra webbing
    // along the turn under the arm so a running torso cannot hide the strap.
    if(padded){
      for(const [i,dx,dz] of [[7,0,8],[8,0,10],[9,1,17],[10,8,25],[11,12,17],[12,8,3]]){
        path[i][0]+=dx;path[i][2]+=dz;
      }
    }
    bag.sweep(path,trim,12,4,[0,1,-1],strapSkin);
    bag.sweep([[-86,1350,119,5],[-70,1363,125,5],[-53,1372,131,5]],nickel,7,2,[0,1,0],strapSkin);
    const tilt=([x,y,z])=>[x+54,y-x*.18,z];
    const box=(rows,col)=>bag.loft(rows.map(r=>[...r,.57]),col,36,2,tilt);
    box([[851,124,40,0,-178],[868,150,62,0,-178],[901,158,69,0,-178],
      [1062,155,66,0,-177],[1098,144,59,0,-176],[1106,113,38,0,-175]],c);
    box([[950,126,13,0,-241],[963,144,23,0,-241],[1075,147,27,0,-235],
      [1105,143,45,0,-206],[1114,102,32,0,-202]],tint(c,cream,.08));
    for(const x of [-76,76]){
      bag.sweep([[x,1000,-267],[x,955,-268],[x,928,-247]].map(p=>[...tilt(p),16,6]),leather,10,3);
      bag.oval(tilt([x,958,-274]),[6,6,2],0xe8aa53,11,7);
    }
  }else{
    straps(bag,c,trim);
    bag.sweep([[-48,1355,-172,8],[-39,1406,-174,9],[0,1414,-177,9],
      [39,1406,-174,9],[48,1355,-172,8]],trim);
    bag.loft([[905,117,55,0,-198,.61],[922,156,78,0,-201,.61],[979,172,86,0,-201,.6],
      [1295,165,79,0,-201,.65],[1355,146,68,0,-190,.71],[1378,79,45,0,-187,.7]],c,32,3);
    if(style===1){
      bag.loft([[1108,108,18,0,-273,.55],[1129,149,32,0,-269,.55],
        [1301,154,34,0,-266,.61],[1357,139,58,0,-223,.69],[1370,96,41,0,-221,.74]],lining,28,3);
      for(const s of [-1,1]){
        bag.loft([[951,44,12,s*81,-278,.51],[962,62,27,s*81,-279,.61],
          [1061,63,31,s*81,-278,.67],[1085,55,17,s*81,-276,.63]],shade(c,.79),22,3);
        bag.sweep([[s*87,1202,-306,16,5],[s*87,1145,-306,16,5],[s*87,1097,-302,16,5],
          [s*87,1040,-311,14,6]],leather,12,3);
        bag.oval([s*87,1110,-312],[8,8,3],0xf1bb69,12,7);
      }
    }else{
      bag.loft([[947,111,28,0,-280,.58],[972,145,46,0,-280,.58],
        [1097,143,43,0,-279,.58],[1128,105,31,0,-278,.71]],shade(c,.79),28,3);
      bag.sweep([[-126,1081,-311,3],[-85,1087,-323,3],[0,1089,-327,3],
        [85,1087,-323,3],[126,1081,-311,3]],nickel);
      bag.sweep([[91,1086,-324,6,3],[89,1057,-336,7,4],[82,1043,-336,5,3]],leather,8,2);
      bag.oval([0,1253,-284],[29,29,5],0xf6c079,16,10);
      bag.sweep([[-16,1249,-290,3],[0,1259,-290,3],[16,1249,-290,3]],cream,6,2);
    }
  }
  parts.push(bag);
}
export function accessory(parts,profile){
  const key=profile.trim;
  if(![1,4,5].includes(key))return;
  const item=new Part('Accessory','Head',{roughness:.58});
  if(key===1){
    const sleeve=armSkin(1),long=[2,5].includes(profile.outfit);
    const x=long?269:271,y=long?890:842,z=long?8:16,r=long?72:49;
    const wrap=(v,offset=0)=>[y+v,r+offset,r+2+offset,x,z-.178*v,.88];
    item.loft([wrap(-16,-1),wrap(-13),wrap(13),wrap(16,-1)],0x24334c,28,2,null,sleeve);
    item.oval([x+r+2,y,z],[8,24,24],0x1a1d29,20,13,null,sleeve);
    item.oval([x+r+8,y,z],[3,17.9,17.9],0x658caf,20,13,null,sleeve);
    item.sweep([[x+r+12,y+13,z,1.8],[x+r+12,y,z,2],[x+r+12,y-5,z+9,2]],cream,7,1,[1,0,0],sleeve);
  }else if(key===4){
    for(const s of [-1,1]){
      item.oval([s*200,1598,19],[14,16,13],cream,14,10);
      item.sweep([[s*204,1599,22,7],[s*206,1582,25,6],[s*204,1560,28,5]],cream,9,3);
      item.oval([s*213,1600,21],[3,6,4],0x3f4960,12,7);
    }
  }else{
    for(const s of [-1,1]){
      item.sweep([[s*66,1451,61,6],[s*80,1420,99,7],[s*71,1351,136,7],
        [s*27,1204,147,7],[s*8,1160,138,6]],0x1a4e94,9,3,[0,0,1],torsoSkin);
    }
    item.loft([[1047,32,4,0,137,.39],[1051,43,6,0,138,.39],
      [1147,43,6,0,138,.4],[1153,33,4,0,137,.45]],cream,22,2,null,torsoSkin);
    item.loft([[1128,42,6,0,140,.42],[1148,42,6,0,140,.42]],0x1a4e94,22,1,null,torsoSkin);
    item.oval([0,1106,146],[13,13,3],0xffb54b,11,8,null,torsoSkin);
    for(const y of [1082,1071])item.sweep([[-22,y,146,2.4],[22,y,146,2.4]],nickel,6,1,[0,0,1],torsoSkin);
  }
  parts.push(item);
}
