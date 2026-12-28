import {local,paint as C,PI,sides} from './life-frame.js';

// Campus gallery 211 and the small white roof opposite the grandstand.
// No climbing action. The track apron remains open on the spectator side.
const colours=[0xbc4438,0x278db0,0xecad4b,0x36987d,0xc24c37,0x407897];
const pipe=0x408695,steel='metal:#435361';
function roof(k,g,material,x0,x1,y0,y1,height,n){
  const {pos,beam}=g;
  const at=(u,v)=>[x0+(x1-x0)*u/n,y0+(y1-y0)*v,height(u,v)];
  for(let i=0;i<n;i++){
    const a=at(i,0),b=at(i+1,0),c=at(i+1,1),d=at(i,1);
    k.tri(material,pos(...a),pos(...b),pos(...c));
    k.tri(material,pos(...c),pos(...d),pos(...a));
    beam(steel,a,b,.052);beam(steel,d,c,.049);
    if(i%4===0)beam(steel,a,d,.064);
    if(i===n-1)beam(steel,b,c,.064);
  }
}

function tower(k,g){
  const {box,solid,beam,oval,pos,disc}=g;
  const width=8.79,depth=3.51,front=1.523,centre=front+.5*depth,h=14.119;
  solid(0xb6b6a6,0,centre,h/2,width,depth,h);
  box(C.trim,0,front-.061,h+.053,width+.147,depth*.084,.148);
  // Two parallel sport routes share a flush modular climbing wall.
  for(let i=0;i<4;i++)for(let row=0;row<9;row++){
    const x=-3.651+i*1.456,z=.087+1.557*(row+.5);
    box(row<3?0x79bfdb:i%2?0xc6e1e0:0xe8ede5,x,front-.061,z,1.447,.111,1.549);
    for(const s of sides)box(0x8b9996,x+s*.637,front-.123,z+.68,.071,.034,.071);
  }
  function rock(i,j){
    const x=1.463+i*2.927/5,z=.063+j*14.646/16;
    const r=Math.sin(2.736*i+1.656*j)+Math.cos(i*1.792-j*2.618);
    const edge=i===0||i===5||j===0||j===16;
    return [x+(edge?0:.19*Math.sin(r*3)),front-.348+(edge?0:.149*r),z+(edge?0:.142*r)];
  }
  // A faceted, asymmetric rock wall occupies the right-hand third.
  for(let j=0;j<16;j++)for(let i=0;i<5;i++){
    const a=rock(i,j),b=rock(i+1,j),c=rock(i+1,j+1),d=rock(i,j+1);
    const clay=[0xcab393,0xcdb492,0xbca182,0xc4aa87,0xd1b79a];
    k.tri(clay[(i+2*j)%5],pos(...a),pos(...b),pos(...c));
    k.tri(clay[(i+3*j+1)%5],pos(...a),pos(...c),pos(...d));
    if((i+j)%3===0)oval(0x836750,a[0]+.07,a[1]-.04,a[2]+.216,.074,.062,.055);
    if((i+3*j)%5===0)oval(0xaf8967,c[0]-.05,c[1]-.11,c[2]-.182,.172,.177,.127);
  }
  box(0x977961,2.915,front+.075,7.394,2.939,.127,14.677);
  g.block(2.915,front-.279,2.947,.596,.076,14.696);
  // Cap both edges of the irregular face, without cutting across the folds.
  for(const edge of [0,5])for(let j=0;j<16;j++){
    const a=rock(edge,j),b=rock(edge,j+1);
    const c=[b[0],front+.111,b[2]],d=[a[0],front+.111,a[2]];
    k.tri(0xb08f6b,pos(...a),pos(...b),pos(...c));
    k.tri(0xb08f6b,pos(...c),pos(...d),pos(...a));
  }
  box(0xc6ab86,2.915,3.162,14.354,2.955,3.66,.764);
  for(let route=0;route<3;route++){
    const x=-3.404+route*1.875;
    for(let j=0;j<23;j++){
      const xx=x+.275*Math.sin(j*.834)+.313*(j%2?1:-1),z=.741+j*.551;
      const tone=route===2?0x3493a4:j%2?0xd45c3d:0xe27942;
      oval(tone,xx,front-.19,z,.142,.127,.092,j*.856);
      oval(tone,xx+.068,front-.207,z+.08,.075,.096,.093);
      if(j%2===0)oval(0x526e65,x-.379,front-.162,z-.341,.061,.084,.058);
    }
  }
  const cap=(n,v)=>15.567+.263*n/12+.395*Math.pow(Math.cos(n*PI/4),2)-.31*v;
  roof(k,g,0xb8b29a,-4.563,4.563,.357,5.638,cap,12);
  for(const i of [0,4,8,12]){
    const x=-4.563+9.126*i/12;
    for(const v of [0,1]){
      const y=1.623+3.365*v;
      beam(steel,[x,y,13.485],[x,y,cap(i,v)-.029],.077);
    }
  }
  for(const z of [14.41,14.755,15.1])box(steel,0,1.668,z,8.982,.072,.061);
  for(const x of [-3.632,-1.455]){
    beam(steel,[x,.41,15.671],[x,.638,14.981],.022);
    disc(0xd54a36,x,.636,14.975,.113,.391,8,.163);
    beam(steel,[x,.641,14.786],[x,.721,1.422],.014,5);
  }
  const x=4.341;
  box(C.charcoal,x,.943,9.644,.653,.251,.461);
  box(C.daylight,x,.808,9.643,.568,.027,.344);
}

function boulders(k,g){
  const {box,solid,beam,oval}=g;
  roof(k,g,0x939589,-19.85,-5.612,.185,5.362,(n,v)=>6.22-.572*v+.028*(n%2),20);
  for(const x of [-19.72,-12.714,-5.737]){
    solid(steel,x,.422,3.116,.123,.122,6.214);
    solid(steel,x,5.19,2.845,.119,.137,5.62);
    beam(steel,[x,.424,5.006],[x,1.339,6.056],.053);
    beam(steel,[x,.395,6.061],[x,5.279,5.539],.073);
  }
  for(let i=0;i<7;i++){
    const x=-18.67+i*1.974;
    solid(i%3===2?0xdec99a:0xebe7d5,x,4.609,2.449,1.962,.45,4.869);
    for(let j=0;j<12;j++){
      const z=.58+.331*j,X=x+.562*Math.sin(i*1.3+j*2.05);
      const colour=colours[(i+j*3)%6];
      if((j+i)%4===1)box(colour,X,4.249,z,.458,.387,.271,.376*(i%2?1:-1));
      else oval(colour,X,4.272,z,.14,.178,.126,j);
    }
    box(i%2?0x28445b:0x247b96,x,3.049,.203,1.956,2.631,.255);
  }
  for(let i=0;i<3;i++){
    const x=-19.198+i*.202;
    box(i%2?0xaeb8bb:0xbcc9cf,x,.579,3.357,.267,.244,5.429,.11*i);
  }
  g.block(-19,.579,.729,.264,.174,6.07);
  g.floor(-12.748,3.016,13.85,2.69,.331);
}

function ropes(g){
  const {box,solid,beam,disc}=g;
  const xs=[6.405,11.665,16.925,22.185],ys=[.736,5.06];
  for(const x of xs){
    for(const y of ys){
      solid(pipe,x,y,6.07,.148,.146,12.032);
      box(0x6ea4a8,x,y,.461,.318,.296,.758);
      disc(C.steel,x,y,12.131,.119,.083);
      box(pipe,x+.391,y,6.087,.057,.059,12.042);
      for(let j=1;j<=31;j++)beam(pipe,[x,y,j*.375],[x+.391,y,j*.375],.024,5);
    }
    beam(pipe,[x,.734,12.074],[x,5.061,12.074],.072);
    beam(steel,[x,.734,11.765],[x,5.061,11.765],.019,5);
  }
  for(const y of ys){
    box(pipe,14.291,y,12.067,15.992,.141,.122);
    box(steel,14.291,y,11.742,15.992,.033,.026);
  }
  for(let i=0;i<3;i++){
    const a=xs[i],b=xs[i+1],y=2.752;
    beam(pipe,[a,y,12.074],[b,y,12.074],.062);
    for(let j=0;j<4;j++){
      const x=a+1.073+j*1.045,z=7.239+.341*(j%2)+i*.588;
      for(const t of sides)beam(steel,[x+t*.369,y,12.067],[x+t*.369,y,z],.022,5);
      box('wood:#875535',x,y,z,.881,.202,.149);
    }
    for(const t of sides){
      beam(steel,[a,ys[0],5.4+t*.821],[b,ys[0],5.4+t*.821],.021);
      beam(steel,[a,ys[1],5.4+t*.821],[b,ys[1],5.4+t*.821],.021);
    }
    box('wood:#795445',(a+b)*.5,ys[1],4.42,b-a,.204,.268);
  }
}

export function challenge(k,track,angle){
  const g=local(k,...track.xy(-48.786,-7.822),angle+PI/2);
  g.solid('court:#4c8566',1.501,2.598,.038,43.80,6.62,.076,0,1);
  for(const [x,length] of [[-12.722,14.602],[0,8.91],[14.42,16.291]]){
    g.block(x,-.437,length,.085,.069,2.85);
    for(const s of sides)g.box(0x356762,x+s*length*.5,-.437,1.434,.082,.07,2.85);
    for(const z of [.188,1.243,2.83])g.box(0x28594b,x,-.437,z,length,.047,.061);
    const count=Math.ceil(length/.269);
    for(let j=1;j<count;j++){
      g.box(j%9===0?0x346d5c:0x709781,x+length*(j/count-.5),-.437,1.495,
        j%9===0?.067:.016,.02,2.642);
    }
  }
  for(const [name,x,ink] of [['有 本 事',-11,'#f9e6b5'],['有 血 性',12.5,'#e34332']]){
    g.box(0xe3e1cf,x,-.509,2.194,5.397,.091,.097);
    g.box(0xe3e1cf,x,-.509,2.728,5.397,.091,.097);
    g.sign(name,x,-.603,2.451,5.138,1.104,0,ink);
  }
  tower(k,g);boulders(k,g);ropes(g);
}
