import {frame,pi,tau,cos,sin,matt as M,bush,schoolLamp} from './core-parts.js';

// The photographed central sculpture is an assembly of folded metal plates.
// The back is modelled too, including returns, the central hoops and seams.
function wings(k){
  const f=frame(k),{cyl,tri,quad,beam,box}=f;
  const face=['metal:#d9e1e4','metal:#8b9ba8','metal:#c0cdd3',
    'metal:#adb8bd','metal:#d2d9db','metal:#8e9fa8','metal:#d9e0dd',
    'metal:#8b9eab','metal:#d4dfe4','metal:#a5b4bc','metal:#e0e6e5'];
  const bisect=(a,b,c,m,t=.15)=>{
    const lift=([x,y,z])=>[x,y+t,z],u=lift(a),v=lift(b),w=lift(c);
    tri(m,a,b,c);tri(m,w,v,u);
    for(const [p,q] of [[a,b],[b,c],[c,a]])quad('metal:#8d9c9b',p,lift(p),lift(q),q);
  };
  cyl('tile:#8d746b',0,0,.69,4,.751,48);
  cyl('tile:#b8b5aa',0,0,1.09,4.04,.112,48);
  cyl('tile:#62443b',0,0,1.416,2.62,.542,40);
  cyl('metal:#c2c6bd',0,0,1.683,2.65,.071,40);
  // A broken upper edge, central return and raised lower leaf are visible
  // in the close frontal view from the university-town school gallery.
  const a=[-.451,-.346,1.71],b=[-.451,-.346,10.151],c=[-3.044,-.288,10.691],
      m=[-1.761,-.551,10.203],d=[-1.441,-.447,4.489],e=[-1.862,-.376,4.701],g=[-.984,-.347,1.71];
  const facet=(u,v,w,tone)=>{
    const back=p=>[p[0],p[1]+.386,p[2]];
    tri(tone,u,v,w);tri(0xa3b2b6,back(w),back(v),back(u));
  };
  facet(m,b,a,'metal:#d2ddde');
  facet(a,d,m,'metal:#c0cdd0');
  facet(d,c,m,'metal:#d3e0e1');
  facet(g,d,a,'metal:#a6b4b5');
  for(const [u,v] of [[a,b],[b,m],[m,c],[c,d],[d,g],[g,a]]){
    quad(0x95a5ab,u,v,[v[0],v[1]+.386,v[2]],[u[0],u[1]+.386,u[2]]);
  }
  bisect(d,e,g,'metal:#d4dfe5',.153);
  for(let i=1;i<6;i++){
    const t=i/6,h=4.519+t*(10.162-4.519);
    const x=d[0]+t*(c[0]-d[0]),y=d[1]+t*(c[1]-d[1]);
    const u=m[0]+(1-t)*.327;
    beam(0x94a7ab,[x,y-.009,h],[u,-.533,h-.019],.011,6);
    beam(0xb6c2c6,[u,-.533,h-.019],[-.451,-.355,h],.011,6);
  }
  for(const h of [6.795,7.084,7.373]){
    cyl('metal:#657683',0,-.108,h,.705,.161,24);
    cyl('metal:#bfd0d6',0,-.108,h+.061,.718,.041,24);
  }
  // Coordinates use the hub as a common crease. Front and back faces share
  // their boundary vertices, eliminating cracks at grazing camera angles.
  const hub=[.248,-.37,4.514];
  const edge=[
    [.248,9.27],[1.68,8.74],[1.75,7.45],[2.45,6.91],[2.41,6.08],
    [2.91,5.24],[2.71,4.41],[2.89,3.56],[2.34,2.94],
    [1.77,2.27],[.94,1.84],[.248,1.7]
  ].map(([x,z],i)=>[x, i%2?.055:-.852,z]);
  const back=([x,y,z])=>[x,y+.265,z];
  for(let i=0;i<edge.length-1;i++){
    const p=edge[i],q=edge[i+1];
    tri(face[i],hub,q,p);tri(face[i],back(hub),back(p),back(q));
    quad('metal:#99acb6',p,q,back(q),back(p));
    beam(i%2?'metal:#b5c1c3':'metal:#d7dfe1',hub,p,.033,6);
  }
  for(const e of [edge[0],edge.at(-1)])quad('metal:#7c8d99',hub,e,back(e),back(hub));
  for(const x of [-.72,.64])box(M.rail,x,-.152,1.788,.76,1.4,.148);
  // Retain the original three dimensional I-heart-GF letters. Set them at
  // the hedge entrance and relocate all three corresponding footprints.
  const shift=-2.904,Y=-6.35+shift;
  k.shift(/^广场(?: I| GF|红心)$/,0,shift,.066);
  k.remove(/^广场字台与绿篱$/);
  // Rebuild the shared base and hedge separately. The measured red stone
  // plinth still sits beneath all three of the original metal glyphs.
  box('tile:#773e32',0,Y,.684,5.418,.8,.584);
  box('tile:#e1d7c2',0,Y,.987,5.668,.915,.098);
  box('tile:#755346',0,Y+.656,.504,8.405,.547,.31);
  box('tile:#b1a18e',0,Y+.656,.673,8.456,.579,.069);
  bush(f,0,Y+.656,.681,8.379,.54,.683,471);
  k.removeSurfaces(2728,2730);
  f.hit(0,Y,.638,5.668,.943,.73);
  f.hit(0,Y+.656,.818,8.412,.547,1.028);
  f.hit(.041,Y-.097,1.654,4.142,.332,1.382);
  box(0xdddcd3,0,Y-.037,1.032,5.581,.737,.113);
  box(0xf1eee5,0,Y-.067,.403,5.59,.904,.097);
  box(0x554946,0,Y-.422,.714,5.393,.069,.538);
  for(const h of [1.166,2.263])box(0xf3f0e9,-1.856,Y-.09,h,.651,.136,.115);
  box(0xf3f0e9,-1.856,Y-.09,1.712,.219,.099,1.19);
  for(let i=0;i<5;i++){
    const x=(i-2)*.838+.319,char=Array.from('广附欢迎你')[i];
    f.sign(char,x+.021,Y-.472,.702,.738,.518,0,'#948475');
    f.sign(char,x,Y-.486,.708,.73,.515,0,'#ffffee');
  }
  k.badge(-2.027,Y-.493,.686,.483);
}
function ring(f,r,w,z,material,n=96){
  const L=2*pi/n;
  for(let j=0;j<n;j++){
    const a=(j+.5)*L;
    f.box(material,r*sin(a),r*cos(a),z,2*(r+w/2)*Math.tan(L/2)+.016,w,.013,-a);
  }
}
function island(k){
  const f=frame(k);
  // The original grass mesh is 33.4 m across. New paving masks the excess
  // and leaves a 19.6 m island, aligned to the March 2025 overhead image.
  f.cyl('tile:#ddd2c1',0,0,.283,16.84,.126,96);
  f.cyl('tile:#cabda9',0,0,.174,18.05,.151,96);
  for(const [r,z,mat] of [[13.71,.354,0xa8675e],[14.18,.354,0x9a5948],[22.71,.129,0x99534a],[23.15,.129,0xa96856]]){
    ring(f,r,.192,z,mat);
  }
  for(let j=0;j<8;j++){
    const a=tau*(j+.5)/8;
    for(const [u,v,h] of [[9.76,16.83,.352],[16.83,18.03,.256],[18.03,26.95,.123]]){
      const r=(u+v)/2;
      f.box(0xa0624e,r*sin(a),r*cos(a),h,.227,v-u,.009,-a);
    }
  }
  // Keep the south approach to the freestanding sign walkable.
  const edge=9.086,N=52;
  f.cyl(0x74884f,0,0,.355,9.73,.014,72);
  for(let i=0;i<N;i++){
    const a=(i+.5)*tau/N,x=edge*sin(a),y=edge*cos(a);
    if(y<0&&Math.abs(x)<3.27)continue;
    const w=2*edge*Math.tan(pi/N)+.029;
    f.solid('tile:#897671',x,y,.568,w,1.127,.487,-a);
    f.box('tile:#aba398',x,y,.841,w+.019,1.165,.094,-a);
    bush(f,x,y,.863,w,1.08,.607,i,-a);
    f.hit(x,y,1.151,w,1.086,.668,-a);
  }
  // Stone stitches align the entrance to the sign without a collision lip.
  f.box('tile:#d3c1aa',0,-8.16,.371,6.66,3.294,.042);
  for(const x of [-2.88,-1.44,0,1.44,2.88])f.box(0xa49585,x,-8.121,.394,.017,3.23,.009);
  for(const s of [-1,1]){
    for(const [x,y] of [[26.21,-10.48],[28.62,2.9]])schoolLamp(f,x*s,y,s);
    for(const y of [-13,-1.5]){
      const b=f.child((y<-10?25.41:27.61)*s,y,0,-s*(y<-10?.469:.04));
      for(const t of [-1,1])b.solid(M.rail,0,t*.86,.252,.61,.09,.48);
      for(let i=0;i<5;i++)b.box(M.oak,(i-2)*.131,0,.481,.116,2.23,.055);
      for(let i=0;i<3;i++)b.box(M.timber,.32*s,0,.637+i*.131,.069,2.23,.108);
      b.hit(0,0,.461,.68,2.23,.921,0,2);
    }
  }
}

export function plaza(k){
  k.remove(/^广场雕塑/);
  island(k);wings(k);
}
