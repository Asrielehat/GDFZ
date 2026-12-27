// Campus geometry is expressed in metres in the source Blender XY plane.
// Boxes are specified by their centre and all significant contacts use the
// same centre/angle for the rendered body and the player's footprint.
export const pi=Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos;
export const matt={
  brick:'wall:#bd6a53', tile:'tile:#bd6047', pale:'tile:#f2ebdd',
  stucco:'wall:#ebe7dd', trim:0xdedbd0, white:0xf7f5ef,
  stone:'tile:#c3bbb1', base:0x8c837c, metal:'metal:#aeb9bd', rail:'metal:#70868e',
  ink:0x304454, grey:0x83969c, dark:0x303842, timber:'wall:#bd804c',
  oak:0x995334, wood:0xd9a36a, soffit:0xb9b4ac,
  panes:['window:#293a4a','window:#355464','window:#334956','window:#2c4058','window:#527383','window:#374e5f'],
  lamp:'light:#fff3c8', print:'#2d4a58', aqua:0x277579, red:0x95392f
};
export function frame(k,cx=0,cy=0,z=0,a=0){
  const C=cos(a),S=sin(a);
  const coords=(x,y,h)=>[cx+x*C-y*S,cy+x*S+y*C,z+h];
  function box(mat,x,y,h,w,d,t,angle=0){k.box(mat,...coords(x,y,h),w,d,t,a+angle)}
  function glass(x,y,h,w,d,t,angle=0){k.glass(...coords(x,y,h),w,d,t,a+angle)}
  function beam(mat,p,q,r,n=8){k.beam(mat,coords(...p),coords(...q),r,n)}
  function cyl(mat,x,y,h,r,t,n=12,r2=r){k.cylinder(mat,...coords(x,y,h),r,t,n,r2)}
  function oval(mat,x,y,h,rx,ry,rz,angle=0){k.ellipsoid(mat,...coords(x,y,h),rx,ry,rz,a+angle)}
  function sign(text,x,y,h,w,t,angle=0,ink='#fff',bg='transparent'){
    k.sign(text,...coords(x,y,h),w,t,a+angle,ink,bg);
  }
  function hit(x,y,h,w,d,t,angle=0,type=0){
    const [X,Y,H]=coords(x,y,h);
    k.block(X-w/2,Y-d/2,X+w/2,Y+d/2,H-t/2,H+t/2,a+angle,type);
  }
  function solid(mat,x,y,h,w,d,t,angle=0,type=0){
    box(mat,x,y,h,w,d,t,angle);hit(x,y,h,w,d,t,angle,type);
  }
  function slab(mat,x,y,h,w,d,t=.16,angle=0){
    box(mat,x,y,h-t/2,w,d,t,angle);
    hit(x,y,h-t/2,w,d,t,angle,1);
  }
  function tri(mat,p,q,r){k.tri(mat,coords(...p),coords(...q),coords(...r))}
  function quad(mat,p,q,r,s){tri(mat,p,q,r);tri(mat,p,r,s)}
  function child(x,y,h=0,angle=0){return frame(k,...coords(x,y,h),a+angle)}
  return {coords,box,glass,beam,cyl,oval,sign,hit,solid,slab,tri,quad,child};
}
// Pure deterministic jitter for shades and props. Never move walls or doors.
export function noise(i){
  const n=sin(i*12.9898+78.233)*43758.5453;
  return n-Math.floor(n);
}
// A narrow extruded profile with a varying slope at its top and bottom.
// Used for the overlapping, folded stone blades at the front entrance.
export function wedge(f,mat,x0,x1,y,d,base,top0,top1){
  const u=y-d/2,v=y+d/2;
  f.quad(mat,[x0,u,base],[x1,u,base],[x1,u,top1],[x0,u,top0]);
  f.quad(mat,[x1,v,base],[x0,v,base],[x0,v,top0],[x1,v,top1]);
  f.quad(mat,[x0,v,base],[x0,u,base],[x0,u,top0],[x0,v,top0]);
  f.quad(mat,[x1,u,base],[x1,v,base],[x1,v,top1],[x1,u,top1]);
  f.quad(mat,[x0,u,top0],[x1,u,top1],[x1,v,top1],[x0,v,top0]);
  f.quad(mat,[x0,v,base],[x1,v,base],[x1,u,base],[x0,u,base]);
}
export function bush(f,x,y,z,w,d,h,seed,angle=0){
  const cols=Math.max(2,Math.ceil(w/.624)),rows=Math.max(1,Math.round(d/.988));
  const unit=w/cols,depth=d/rows;
  const hues=['hedge:#426b37','hedge:#52763a','hedge:#527e3f','hedge:#47723c','hedge:#548244'];
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const i=seed*17+row*131+col*5;
    const u=(col+.5-cols*.5)*unit,v=(row+.5-rows*.5+.04*(noise(i)-.5))*depth;
    const k=h*(.961+.094*noise(i+.31)),a=angle+.173*(noise(i-43)-.5);
    const tone=hues[Math.floor(noise(i+61)*hues.length)];
    f.oval(tone,x+cos(angle)*u-sin(angle)*v,y+sin(angle)*u+cos(angle)*v,
      z+.469*k,unit*(.685+.04*noise(i+21)),depth*(rows>1?.641:.517),.524*k,a);
  }
}
export function schoolLamp(f,x,y,s){
  const {solid,box,cyl,beam}=f;
  solid(matt.rail,x,y,.43,.29,.29,.86);
  cyl(matt.metal,x,y,3.15,.085,5.86,10,.052);
  beam(matt.rail,[x,y,4.51],[x-.84*s,y,5.69],.032);
  beam(matt.metal,[x,y,5.45],[x-1.12*s,y,5.82],.045);
  box(matt.rail,x-1.09*s,y,5.84,.54,.28,.10);
  box(matt.lamp,x-1.09*s,y,5.78,.42,.22,.034);
  beam(matt.rail,[x,y,5.31],[x-.59*s,y,5.31],.025);
  for(let n=0;n<4;n++){
    const z=5.14-n*.293;
    cyl(0xb61f20,x-.52*s,y,z+.064,.163,.137,9,.091);
    cyl(0xd73730,x-.52*s,y,z-.064,.091,.137,9,.163);
    cyl(0xe1ae47,x-.52*s,y,z-.14,.058,.034,9);
  }
  cyl(0xd98c35,x-.52*s,y,4.02,.028,.198,8);
}
