// Campus uses metres, ground X/Y and vertical Z. Local +Y goes into the building.
// Put decoration and collision through the same transform, including rotated venues.
export const PI=Math.PI, TAU=2*PI, sides=[-1,1];
export const paint={
  milk:0xfff9eb, cement:0xd5d3c6, trim:0xf0ece0, graphite:0x323e47,
  window:0x496879, dark:0x222e36, white:0xf8f5e9, teak:0xb57953,
  brick:'wall:#bc6150', coral:'wall:#c97261', clay:'wall:#a64e41', plaster:'wall:#f3efe3',
  steel:'metal:#939fa4', inox:'metal:#d3d9d9', charcoal:'metal:#3e4b54',
  lamp:'light:#fff3cf', daylight:'light:#f4fcff', cream:0xffeed2, cobalt:0x345f89
};
export function local(k,cx,cy,a=0){
  const c=Math.cos(a),s=Math.sin(a);
  const xy=(x,y)=>[cx+x*c-y*s,cy+x*s+y*c];
  const pos=(x,y,z)=>[...xy(x,y),z];
  function rect(x,y,w,d){
    const [u,v]=xy(x,y);
    return [u-w*.5,v-d*.5,u+w*.5,v+d*.5];
  }
  const box=(m,x,y,z,w,d,h,t=0)=>k.box(m,...pos(x,y,z),w,d,h,a+t);
  const beam=(m,p,q,r,n=7)=>k.beam(m,pos(...p),pos(...q),r,n);
  const disc=(m,x,y,z,r,h,n=12,cap=r)=>k.cylinder(m,...pos(x,y,z),r,h,n,cap);
  const oval=(m,x,y,z,rx,ry,rz,t=0)=>k.ellipsoid(m,...pos(x,y,z),rx,ry,rz,a+t);
  const sign=(txt,x,y,z,w,h,t=0,ink='#fff',bg='transparent')=>k.sign(txt,...pos(x,y,z),w,h,a+t,ink,bg);
  const badge=(x,y,z,d,t=0)=>k.badge(...pos(x,y,z),d,a+t);
  const block=(x,y,w,d,bottom,top,t=0,type=0)=>k.block(...rect(x,y,w,d),bottom,top,a+t,type);
  const floor=(x,y,w,d,z,t=0)=>k.surface(...rect(x,y,w,d),z,a+t);
  const stop=(name,x,y,yaw=0,z=0,pitch=.06)=>k.stop(name,...xy(x,y),yaw-a,z,pitch);
  const solid=(m,x,y,z,w,d,h,t=0,type=0)=>{
    box(m,x,y,z,w,d,h,t);block(x,y,w,d,z-.5*h,z+.5*h,t,type);
  };
  function line(m,[x1,y1],[x2,y2],z,w=.07,h=.006){
    // Painted lines use two coplanar triangles. Keeping the curves in one
    // merged surface avoids alternate track segments vanishing at LOD cuts.
    const dx=x2-x1,dy=y2-y1,r=w/(2*Math.hypot(dx,dy)),u=-dy*r,v=dx*r;
    const pp=(x,y,s,t)=>pos(x+s*u+t*v*.14,y+s*v-t*u*.14,z+h*.5);
    const a=pp(x1,y1,-1,-1), b=pp(x2,y2,-1,1),c=pp(x2,y2,1,1),d=pp(x1,y1,1,-1);
    k.tri(m,a,b,c);k.tri(m,a,c,d);
  }
  function arc(m,x,y,r,z,start,end,n,w=.07,h=.006){
    const pt=i=>[x+r*Math.cos(i),y+r*Math.sin(i)];
    for(let j=0;j<n;j++) line(m,pt(start+(end-start)*j/n),pt(start+(end-start)*(j+1)/n),z,w,h);
  }
  return {xy,pos,box,beam,disc,oval,sign,badge,block,floor,solid,stop,line,arc};
}

// Foliage silhouettes at the edges of the two forecourts. The low stone lip
// can be stepped onto, the clipped planting is a single jumpable obstacle.
export function entryBed(g,x,y,length,angle=0){
  const c=Math.cos(angle),s=Math.sin(angle);
  g.solid('wall:#b7b1a3',x,y,.123,length,1.30,.246,angle,1);
  g.box(0xd1ccbf,x,y,.249,length+.046,1.36,.088,angle);
  g.box(0x765442,x,y,.301,length-.24,1.083,.032,angle);
  g.block(x,y,length-.24,1.084,.25,.771,angle,1);
  const n=Math.round(length/.61);
  const colours=['leaf:#496e40','leaf:#628242','leaf:#53794d','leaf:#678743'];
  for(let i=0;i<n;i++){
    const u=(i+.5-n/2)*(length-.2)/n;
    for(const t of sides){
      const v=.237*t+.035*Math.sin(i*5+t),r=.04*Math.sin(i*1.74+t*.832);
      g.oval(colours[(i*3+(t+1))%4],x+u*c-v*s,y+u*s+v*c,.51+r,
        .49+r,.379-r,.307+r,angle+.226*t);
    }
  }
}
