import {frame,pi,tau,sin,cos,matt as M,bush,noise} from './core-parts.js';
import {cafe} from './core-cafe.js';
import {room} from './core-rooms.js';

// The 2023 campus map supplies the sequence and names. The centres and
// lengths follow the 2025 satellite image, snapped to shared corridor axes.
const rows=[
  ['科学楼',-48,-40],['教学楼 1',-13,-54],['教学楼 2',25,-54],
  ['教学楼 3',59,-54],['信息楼',96,-44]
];
const pitch=3.74,base=.182,levels=Array.from({length:5},(_,i)=>base+i*pitch);
const west=-117.18,stair=-83.751,left=-78.606,right=-73.494,bridge=-76.05;
const roomEdge=-62.069,front=-6.895,wall=2.957,back=6.895,landing=-.883;
const porcelain='tile:#f1ebdf',brick='wall:#b85f43',red='wall:#a24c3b';
const rail='metal:#87999b',sash='metal:#b5bfbd',floorMat='tile:#c6bbae',lintel=0xd1cbbf;
const accents=[0x2f6c77,0x8f513a,0x2b6762,0x486381,0x8a5544];
const N=5,roof=base+pitch*N;
function balcony(g,length,closed=true){
  if(closed){
    g.box(porcelain,0,0,.341,length,.164,.682);
    g.box(M.stone,0,0,.705,length,.201,.065);
    g.box(rail,0,0,.899,length,.048,.052);
    g.box(rail,0,0,1.117,length,.077,.086);
    g.hit(0,0,.574,length,.177,1.148);
    const posts=Math.ceil(length/2.27);
    for(let j=1;j<posts;j++)g.box(sash,length*(j/posts-.5),0,.916,.05,.073,.405);
  }
}

// Open stairs are individual treads and landings. No invisible teleport,
// inclined plane or continuous floor across the stairwell.
function stairs(k,f,i){
  const mid=(stair+left)/2,w=left-stair,m=11,run=(wall-landing)/m,rise=pitch/(2*m);
  const F=f.child(mid,0),{box,solid}=F;
  solid(porcelain,w*.5,wall/2+front/2,roof/2,.247,wall-front,roof);
  solid(porcelain,0,front+.092,roof/2,w,.223,roof);
  solid(porcelain,0,-4.347,roof/2,w,.201,roof);
  F.slab(floorMat,0,(wall-4.241)/2,base,w,wall+4.241,.194);
  // Locked under-stair store. It also prevents a player from entering
  // the low-clearance pocket under the half landing.
  solid(0xd3d5c8,w*.247,-.674,1.065,w*.484,.241,1.875);
  box(0x96aaa3,w*.247,-.531,1.062,1.579,.101,1.696);
  box(M.rail,w*.247,-.469,1.061,.053,.049,1.716);
  for(const u of [-.095,.095])box(M.rail,w*.247+u,-.459,1.041,.048,.067,.221);
  box(brick,0,front-.12,roof/2,w+.162,.306,roof);
  box(whiteCap,0,front-.181,roof+.083,w+.689,.627,.551);
  for(let j=0;j<N;j++){
    const h=levels[j];
    const g=F.child(0,0,h);
    g.box(M.panes[(i+j)%6],0,front-.29,1.716,3.84,.118,2.187);
    for(const u of [-1.247,-.417,.417,1.247])g.box(sash,u,front-.378,1.716,.081,.144,2.235);
    g.box(sash,0,front-.388,2.217,3.957,.133,.099);
    g.box(M.trim,0,front-.518,.57,4.326,.821,.162);
    g.box(porcelain,0,-4.222,2.934,2.277,.081,.973);
    g.sign((j+1)+' F',0,-4.145,2.933,1.428,.739,pi,'#f7f2e9','#415f64');
    if(j<N-1)g.box(M.lamp,0,-2.191,5.22,1.316,.187,.055);
    if(j===N-1){
      balcony(g.child(-w/4,wall+.069),w/2);
      break;
    }
    g.slab(floorMat,0,(landing-4.283)/2,pitch/2,w-.03,4.283+landing,.189);
    g.hit(0,(wall+landing)/2,pitch/2,.137,wall-landing,pitch);
    for(const side of [-1,1]){
      const y0=side<0?wall:landing,u=side*w*.249;
      const H=side<0?0:pitch/2;
      for(let n=0;n<m;n++){
        const z=H+(n+1)*rise,y=y0+side*(n+.5)*run;
        g.slab(floorMat,u,y,z,w*.488,run+.002,rise+.032);
        g.box(0x90877c,u,y-side*.143,z+.005,w*.471,.04,.011);
      }
      for(const x of [side*.079,side*(w/2-.23)]){
        const from=[x,y0,1.084+H],to=[x,y0+side*m*run,1.084+H+pitch/2];
        g.beam(rail,from,to,.042,6);
        for(const n of [0,4,8,11]){
          const y=y0+side*n*run,z=H+rise*n;
          g.box(rail,x,y,z+.559,.051,.051,1.119);
        }
      }
    }
  }
  return levels.slice(0,-1).map((_,j)=>[mid-(west+rows[i][2])/2,(wall+landing)/2,w,wall-landing,j]);
}
const whiteCap='tile:#e1ded4';

// Corridor side of the enclosed rooms. A projecting jamb, timber door,
// glazed fanlight and sill remain readable at walking height.
function closed(f,a,b,level,section,side=0){
  const w=b-a,centre=(a+b)/2,d=wall-front;
  f.solid(porcelain,centre,(front+wall)/2,pitch/2,w,d,pitch);
  const count=Math.max(1,Math.round(w/9.865)),span=w/count;
  for(let i=0;i<count;i++){
    const x=a+(i+.5)*span;
    const g=f.child(x,wall,0,pi);
    const offset=span*.5-1.198;
    g.box('wood:#825b46',offset,-.097,1.296,1.558,.178,2.601);
    g.box('wood:#ae7453',offset,-.197,1.209,1.372,.066,2.311);
    g.box(M.panes[5],offset,-.239,1.785,.83,.028,.585);
    g.box(rail,offset-.539,-.249,1.061,.171,.089,.046);
    g.box(0x586662,offset,-.206,2.829,1.471,.073,.342);
    g.sign(String(100*(level+1)+section*10+i+1),offset,-.249,2.833,.99,.221);
    const win=span-3.504,c=-1.014;
    g.box(M.panes[(i+level+section)%6],c,-.087,1.942,win,.132,1.48);
    g.box(sash,c,-.174,2.287,win,.154,.064);
    g.box(sash,c,-.169,1.942,.086,.112,1.519);
    g.box(lintel,c,-.196,1.125,win+.235,.453,.13);
    g.box(0xb7c8c5,c,-.038,.405,win+.656,.091,.811);
  }
}
function exterior(f,a,b,j,section){
  const w=b-a,n=Math.max(1,Math.round(w/4.876)),span=w/n;
  const {box}=f.child((a+b)/2,front);
  const cladding=j===0||j===2?brick:porcelain;
  box(cladding,0,-.115,.461,w,.269,.922);
  box(M.panes[(j+section)%6],0,-.051,1.975,w-.174,.094,2.152);
  box(sash,0,-.124,2.542,w-.156,.116,.082);
  box(porcelain,0,-.249,.936,w+.048,.574,.127);
  box(cladding,0,-.272,3.416,w+.072,.649,.397);
  box(M.stone,0,-.434,3.651,w+.21,.993,.126);
  for(let q=0;q<n;q++){
    const x=(q+.5)*span-w/2;
    for(const t of [-.24,0,.24])box(sash,x+t*span,-.128,1.974,.07,.135,2.133);
    if(j>0&&(q+2*j+section)%3===0){
      // Shallow projecting louvres, like those visible beside the café.
      box(0x908c81,x+.672,-.354,.516,1.477,.581,.752);
      for(const z of [.218,.424,.635,.841])box(sash,x+.672,-.721,z,1.625,.084,.112);
    }
  }
  if(j===0){
    for(let q=0;q<=n;q++){
      const x=q*span-w/2;
      box(q%2?porcelain:brick,x,-.305,9.282,.451,.695,18.746);
    }
  }
}


// Black aluminium glazing and warm timber louvers span the bar windows on
// both sides of the café. Keep the two existing corridor piers as jambs.
function cafeBay(f,u,v,width){
  f.solid(whiteCap,u,v,.153,width,.253,.306);
  f.solid(brick,u,v,3.246,width,.288,.971);
  f.glass(u,v,1.539,width-.075,.066,2.477);
  f.hit(u,v,1.532,width,.263,2.521);
  const n=Math.ceil(width/1.31);
  for(let j=0;j<=n;j++)f.box(M.dark,u+(j/n-.5)*(width-.078),v,1.539,.084,.164,2.49);
  for(const h of [.311,2.209,2.719])f.box(M.dark,u,v,h,width,.169,.094);
  for(let j=0;j<3;j++)f.box('wood:#985d3b',u,v-.077,2.319+j*.144,width,.087,.042);
  for(const s of [-1,1])f.box(brick,u+s*(width/2-.085),v,1.829,.169,.298,3.657);
}

function hallways(k,i){
  const [name,y,east]=rows[i],f=frame(k,0,y);
  const w=east-west,X=(east+west)/2;
  const stairZones=stairs(k,f,i);
  // In the outer gallery, walking slabs, parapets, columns and cross aisles
  // share coordinates. No slab is emitted over the opening of a flight.
  for(let j=0;j<N;j++){
    const z=levels[j],g=f.child(0,0,z),{slab,box,solid}=g;
    const cafeLevel=i===2&&j===0;
    const detail=room(i,j);
    slab(floorMat,X,(back+wall)/2,0,w,back-wall,.224);
    slab(floorMat,bridge,(front+wall)/2,0,right-left,wall-front,.21);
    box(porcelain,X,back-.193,-.084,w+.302,.58,.317);
    for(const [a,b] of [[west,left],[right,east]]){
      const u=(a+b)/2;
      if(j>0)balcony(g.child(u,back-.152),b-a);
      box(lintel,u,back-.209,pitch-.29,b-a,.537,.226);
      const count=Math.round((b-a)/4.85);
      for(let p=0;p<=count;p++){
        const x=a+.214+p*(b-a-.428)/count;
        if(j===0){
          const column=p%3===0?brick:porcelain;
          solid(column,x,back-.279,(roof-base)/2,.42,.594,roof-base);
          box(M.stone,x,back-.279,.446,.504,.631,.895);
        }
        if(p<count)box(M.lamp,x+(b-a)/count*.5,wall+1.805,3.419,1.185,.152,.057);
      }
    }
    if(j>0){
      for(const x of [west+.157,east-.157])balcony(g.child(x,(wall+back)/2,0,pi/2),back-wall);
      if(i===0)balcony(g.child(bridge,front+.116),right-left);
      if(i===rows.length-1)balcony(g.child(bridge,back-.126),right-left);
    }
    closed(g,west,stair,j,0);exterior(g,west,stair,j,0);
    if(detail){
      detail(g.child((right+roomEdge)/2,(front+wall)/2),k);
    }else{
      closed(g,right,roomEdge,j,1);exterior(g,right,roomEdge,j,1);
    }
    if(cafeLevel){
      slab(floorMat,(east+roomEdge)*.5,(wall+front)*.5,0,east-roomEdge,wall-front,.209);
      solid(whiteCap,roomEdge,(wall+front)/2,pitch/2,.243,wall-front,pitch);
      cafeBay(g,(east+roomEdge)*.5,front+.039,east-roomEdge);
      for(const u of [roomEdge+1.23,east-1.5]){
        cafeBay(g,u,wall,3.11);
      }
      box(0xb97d48,east-1.494,wall+.15,1.837,2.322,.154,.481);
      g.sign('附 · 时光',east-1.491,wall+.24,1.852,1.816,.331,pi);
    }else{
      closed(g,roomEdge,east,j,2);exterior(g,roomEdge,east,j,2);
      const end=g.child(east,0,0,pi/2);
      end.box(j%2?brick:red,-1.973,-.105,1.861,9.952,.241,3.728);
      end.box(porcelain,-1.972,-.292,3.709,10.019,.496,.248);
      for(const u of [-5.412,.857]){
        end.box(M.panes[(i+j)%6],u,-.249,1.912,1.992,.197,1.991);
        end.box(M.metal,u,-.359,1.916,.065,.178,2.064);
        end.box(M.metal,u,-.359,2.337,2.066,.18,.063);
        end.box(M.trim,u,-.404,.891,2.218,.638,.164);
      }
    }
    // Direction and floor plaques are modelled at actual eye level.
    const tag=g.child(left,wall-.618,0,pi/2);
    tag.box(accents[i],0,-.18,1.894,1.851,.096,.684);
    tag.sign(name+'  '+(j+1)+'F',0,-.248,1.892,1.707,.279);
    if(j===0){
      box(0x305d68,bridge,front-.021,2.91,5.198,.328,.752);
      g.sign(name,bridge,front-.201,2.911,3.539,.532,0,'#fffef4');
      g.hit(bridge,front,2.913,5.213,.358,.769);
    }
    for(const y of [-4.668,.796]){
      box(M.lamp,bridge,y,pitch-.321,1.893,.197,.083);
    }
  }
  f.solid(M.stone,X,0,roof+.029,w+.726,14.712,.359);
  f.box(0xa79c89,X,0,roof+.249,w+.118,13.862,.109);
  for(const s of [-1,1])f.box(porcelain,X,7.143*s,roof+.443,w+1.063,.447,.542);
  for(const x of [west,east]){
    f.box(brick,x,0,roof+.386,.453,14.777,.568);
  }
  const side=f.child(east,0,0,pi/2);
  side.box(porcelain,-2.413,-.363,11.975,2.219,.426,10.854);
  side.box(accents[i],-2.414,-.621,11.975,1.963,.139,10.257);
  side.sign(name.replace(' ',''),-2.414,-.712,11.978,1.58,8.329,0,'#f7f1dc');
  const tag=f.child(east-1.104,6.102,0,pi/2);
  tag.box(0x315760,0,-.98,2.483,1.656,.152,.552);
  tag.sign('↑  教学长廊',0,-1.068,2.48,1.535,.264);
  k.zone(name,X,y,w,13.975,levels,'academic',0,stairZones);
}

function bridgeSpan(k,start,end){
  const mid=(start+end)/2,len=end-start,width=right-left;
  const f=frame(k,bridge,mid);
  for(let j=0;j<N;j++){
    const h=levels[j],g=f.child(0,0,h);
    g.slab(j===0?'tile:#bbaea1':floorMat,0,0,0,width,len,.221);
    if(j>0){
      for(const s of [-1,1]){
        const x=s*(width*.5-.133);
        balcony(g.child(x,0,0,pi/2),len);
        g.box(whiteCap,x,0,-.189,.541,len,.519);
        g.box(brick,x,0,-.188,.558,len,.179);
      }
    }
    // Odd bay counts leave the centreline of each cross path unobstructed.
    const count=Math.round(len/5.063)|1;
    for(let i=0;i<count;i++){
      const y=(i+.5-count*.5)*len/count;
      g.box(M.lamp,0,y,pitch-.289,1.139,.187,.076);
      if(i===0||j>0)continue;
      for(const s of [-1,1])f.solid(whiteCap,s*(width*.5-.194),y-len/count*.5,roof*.5,.47,.472,roof);
    }
  }
  f.solid(0xd4ccbb,0,0,roof+.013,width+.689,len+.047,.356);
  f.box(0xa46656,0,0,roof+.251,width+.279,len+.021,.138);
  for(const s of [-1,1])f.box(porcelain,s*2.714,0,roof+.298,.497,len+.042,.561);
  k.zone('教学连廊',bridge,mid,width,len,levels);
}


// The university-town album labels four red and white return walls
// "附兴楼". Their exact assignment to the parallel wings is inferred from
// the roof offsets on the field side. Keep the ground gallery continuous.
function inscribedEnd(f,i){
  const title=['','少年威武则国威武','少年进步则国进步','少年智则国智','少年强则国强'][i];
  if(!title)return;
  const redTile='tile:#b75a44',tile='tile:#efe9dc',edge=0x8d4538;
  const g=f.child(west,back);
  const face=g.child(1.128,2.188,0,pi);
  const height=roof+1.476;
  // A framed slit beside the inscription looks onto white spandrels.
  // Projections are carried down to grade and clipped to this end bay.
  g.solid(redTile,1.121,1.054,height/2,5.034,2.316,height);
  g.solid(redTile,5.984,1.061,height/2,.549,2.307,height);
  g.solid(tile,-1.174,-.583,height/2,.406,1.481,height);
  g.box(tile,-1.291,-1.761,height*.5,.254,1.605,height);
  for(let j=0;j<N;j++){
    const h=levels[j];
    g.solid(tile,4.656,1.121,h+.432,2.113,2.161,.866);
    g.box(tile,4.678,1.194,h-.101,2.117,1.952,.345);
    g.box(rail,4.696,2.078,h+1.017,2.154,.056,.057);
    g.box(tile,-1.068,-2.624,h+.496,.862,2.765,1.221);
    g.box(rail,-1.287,-2.539,h+1.203,.086,1.936,.047);
    g.box(0x536477,-1.543,-1.395,h+1.532,.334,.282,.403);
    if(j===0)continue;
    for(const dz of [-.219,.208]){
      g.box(edge,1.119,2.219,h+dz,5.041,.037,.055);
      g.box(edge,-1.41,1.058,h+dz,.035,2.314,.055);
    }
  }
  g.solid(redTile,4.72,1.089,roof+.366,2.27,2.227,2.217);
  g.box(redTile,2.411,1.05,height+.076,7.854,2.503,.211);
  g.box(tile,-1.137,-1.947,roof+.302,.771,4.014,1.422);
  g.box(tile,-1.296,-4.647,roof+.312,.536,5.414,1.399);
  const count=Array.from(title).length,step=9.401/(count-1);
  for(const [idx,character] of Array.from(title).entries()){
    const z=height-1.618-step*idx,h=count>6?1.112:1.385;
    face.sign(character,.03,-.046,z-.052,h,h,0,'#6f341e');
    face.sign(character,-.017,-.067,z,h,h,0,'#ffe1a0');
  }
}

function rooftop(k,i){
  const [,y,east]=rows[i],f=frame(k,0,y,roof);
  const {box,quad,beam}=f;
  const westEdge=west+4.883,span=east-westEdge-.916,n=Math.floor(span/7.746);
  for(let j=0;j<n;j++){
    const x=westEdge+(j+.5)*span/n,rx=span/n*.383;
    if(!(i===0&&Math.abs(x+82.984)<8)){
      box(0x8a756d,x,-2.357,.569,rx*2,5.311,.605);
      box(0xad8f7e,x,-2.357,.898,rx*2-.427,4.913,.059);
      for(const s of [-1,1])box(whiteCap,x+rx*.891*s,-2.357,.928,.122,4.815,.112);
    }
    const x0=x-rx,x1=x+rx;
    quad(0xc6c4b7,[x0,1.513,.609],[x1,1.513,.609],[x1,6.127,1.603],[x0,6.127,1.603]);
    for(const t of [0,1,2,3,4])box(M.stone,x,1.53+t*1.143,.608+t*.252,rx*2+.091,.087,.126);
    for(const u of [x0,x1]){
      box(sash,u,6.109,.955,.112,.148,1.263);
      beam(rail,[u,1.513,.619],[u,6.127,1.634],.062,5);
    }
  }
  const end=f.child(west+1.129,.483);
  end.box(brick,0,0,.873,5.456,9.431,1.485);
  end.box(0x945645,0,0,1.705,5.912,9.829,.213);
  end.box(porcelain,0,-4.711,.863,2.581,.163,.976);
  for(let j=0;j<4;j++)end.box(M.rail,0,-4.8,.617+j*.178,2.377,.118,.097);
  const tower=f.child(west-.174,0,-roof);
  tower.solid(brick,0,-2.211,9.325,2.211,10.74,18.729);
  tower.box(0xc17b65,-1.081,-2.211,9.325,.188,10.819,18.782);
  for(let j=0;j<N;j++){
    const h=levels[j]+1.83;
    tower.box(M.panes[(j+i)%6],-1.213,-1.576,h,.132,5.815,2.213);
    for(const v of [-3.362,-1.576,.21])tower.box(M.trim,-1.296,v,h,.126,.081,2.242);
    tower.box(M.trim,-1.296,-1.576,h+.423,.126,5.812,.081);
    tower.box(whiteCap,-1.328,-1.576,h-1.182,.629,6.061,.188);
  }
  if(i===0)dome(f.child(-82.6,-2.21));
  else inscribedEnd(f.child(0,0,-roof),i);
}

// A white circular rooftop feature is identifiable from above. Its dome
// profile and service hatch are artistic approximations, not a confirmed use.
function dome(f){
  const {box,cyl,quad,beam}=f;
  cyl(porcelain,0,0,1.138,4.112,1.835,32);
  cyl(0x8c9b9f,0,0,2.031,4.203,.178,32);
  cyl(M.trim,0,0,2.166,4.148,.171,32);
  const point=(a,b)=>[3.994*cos(a)*cos(b),3.994*sin(a)*cos(b),2.232+3.451*sin(b)];
  for(let j=0;j<24;j++){
    const a=tau*j/24,b=tau*(j+1)/24;
    for(let h=0;h<5;h++){
      const p=h*pi/10,q=(h+1)*pi/10;
      const x=point(a,p),y=point(b,p),z=point(b,q),w=point(a,q);
      const material=j===19&&h>0?'window:#637f91':'metal:#e3e5df';
      if(h===4)f.tri(material,x,y,z);
      else quad(material,x,y,z,w);
      if(j%3===0||j===19||j===20)beam(0x9babae,x,w,.026,6);
    }
  }
  for(let i=0;i<20;i++){
    const a=i*tau/20;
    box(0x6d7782,4.102*sin(a),4.102*cos(a),1.29,.601,.067,.446,-a);
  }
}

function canopy(k){
  const f=frame(k,-62.987,-30.591);
  const {box,solid,quad,beam,slab}=f;
  slab('tile:#a6afaf',0,0,.117,15.894,17.991,.106);
  for(const s of [-1,1]){
    const u=s*7.776;
    for(const v of [-8.335,-2.813,2.813,8.335]){
      solid('metal:#707f86',u,v,2.076,.177,.211,4.148);
      box(M.stone,u,v,.333,.397,.422,.533);
      beam(sash,[u,v,2.753],[u*.72,v,4.428],.072);
    }
    for(let j=0;j<8;j++){
      const v0=-8.764+j*2.191,v1=v0+2.191;
      quad(j%2?'window:#6eabbe':'window:#6199b7',[0,v0,4.897],[u,v0,4.021],[u,v1,4.021],[0,v1,4.897]);
      beam(0x507589,[0,v0,4.866],[u,v0,4.002],.083);
    }
    beam(0x527a8b,[0,8.764,4.866],[u,8.764,4.003],.083);
    box(0x395c6e,u,0,4.077,.185,17.704,.23);
    box(M.lamp,s*3.873,0,4.271,.144,16.92,.081);
  }
  box(0x577c8e,0,0,4.877,.174,17.723,.275);
  f.hit(0,0,4.457,15.737,17.513,1.021);
  for(let j=0;j<9;j++)box(0xece9d9,-46.65+j*3.195,3.831,.087,.094,5.924,.022);
  for(const x of [-46.681,-21.075])box(M.stone,x,3.805,.097,1.012,6.639,.177);
}

export function teaching(k){
  k.remove(/^(?:教学区排楼|教学连廊)/);
  k.removeSurfaces(231,360);
  for(let i=0;i<rows.length;i++){
    k.group(rows[i][0]);
    hallways(k,i);rooftop(k,i);
    if(i+1<rows.length)bridgeSpan(k,rows[i][1]+back,rows[i+1][1]+front);
  }
  k.group('附·时光');cafe(k);
  k.group('教学区庭院');canopy(k);
  k.stop('教学连廊',bridge,1.177,0,levels[1],.083);
  k.stop('教学楼 3',bridge,rows[3][1]+4.966,pi/2+.063,base,-.116);
}
