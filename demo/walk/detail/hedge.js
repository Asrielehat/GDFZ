// One clipped shrub in a local, Z-up unit box. Both Blender and the
// WebGL instance batches use these rings, right down to the tips of the
// outward shoots. The plan already contains the real planter collisions.
const {sin,cos,PI}=Math,tau=2*PI;
export function hedgeForm(level=2){
  const points=[],faces=[],tint=[];
  const add=(x,y,z,l)=>{
    points.push([x,y,z]);tint.push([l*(.83+.162*l),l,l*(1.127-.174*l)]);
    return points.length-1;
  };
  const steps=[6,9,12][level];
  const bottom=add(0,0,-1,.34);
  const ring=(angle,r,z,l)=>{
    const rough=.974+.044*sin(3*angle+9*z)+.047*cos(5*angle-2.6*z);
    return add(r*rough*cos(angle),r*rough*sin(angle),z+.046*cos(7*angle+3*z),l*(1+.129*cos(9*angle-z*9)));
  };
  let last;
  const rings=[[-.946,.839,.39],[-.58,.943,.563],[.068,1,.812],[.585,.973,.927],[.89,.825,1.21],[.978,.47,1.37]];
  for(const i of [[0,2,4],[0,1,3,4],[0,1,2,3,4,5]][level]){
    const [z,r,l]=rings[i];
    const start=points.length;
    for(let j=0;j<steps;j++)ring(tau*j/steps+z*.063,r,z,l);
    for(let j=0;j<steps;j++){
      const k=(j+1)%steps;
      if(!last)faces.push([bottom,start+k,start+j]);
      else faces.push([last+j,last+k,start+k,start+j]);
    }
    last=start;
  }
  const top=add(0,0,1,1.31);
  for(let j=0;j<steps;j++)faces.push([last+j,last+(j+1)%steps,top]);
  // A few folded leaves interrupt the silhouette. More foliage is resolved
  // in a mipmapped channel shared with the existing materials.
  if(level===2)for(let j=0;j<19;j++){
    const a=j*2.39996,b=cos(a),s=sin(a),slope=.112*sin(j*3.7);
    const h=j<11?.22+.694*cos(j*2.046):.92+.082*sin(j);
    const r=j<11?.973-.096*h*h:.66+.19*sin(j*1.713);
    const sprig=(x,y,z,l)=>add(b*(r+y)-s*x,s*(r+y)+b*x,h+z,l);
    const v=.981+.236*sin(j*5.197)+.24*h;
    const p=sprig(0,-.081,-.149,v*.59);
    const q=sprig(.067+slope*.5,.048,-.037,v);
    const w=sprig(slope,.115,.114,v*1.32);
    const t=sprig(-.072+slope*.5,.04,-.018,v*.84);
    const n=sprig(slope*.5,.085,-.011,v*1.2);
    faces.push([p,q,n],[q,w,n],[w,t,n],[t,p,n]);
  }
  return {points,faces,tint};
}

// Reuse the unused alpha channel of the campus pigment atlas. Stamp
// pointed pairs of leaflets with a fold and a vein across wrapping edges.
// The seed is separate so no other material changes when planting changes.
export function leafPattern(pixels,size){
  let state=112361;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  for(let k=3;k<pixels.length;k+=4)pixels[k]=35;
  for(let j=0;j<1260;j++){
    const cx=random()*size|0,cy=random()*size|0,a=random()*tau;
    const l=4.8+4.8*random(),w=l*(.36+.247*random()),d=84+129*random();
    for(const side of [-1,1]){
      const b=cos(a+side*.67),s=sin(a+side*.67);
      const x0=cx+b*l*.51,y0=cy+s*l*.51;
      for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){
        const v=(x*b+y*s)/l,u=(y*b-x*s)/w;
        if(v*v+Math.abs(u)**1.412>1)continue;
        const cell=((Math.floor(y0+y)+size)%size*size+(Math.floor(x0+x)+size)%size)*4;
        pixels[cell+3]=Math.min(255,d*(.887+.133*v+(u<0?.093:-.094))+(Math.abs(u)<.14?24:0));
      }
    }
  }
}
