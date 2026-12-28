import {mix,tint,shade,smooth} from './surface.js';
import {eye3D} from './eyes-illustrated.js';
import {drawHead} from './oval-face.js';
import {mouthTurn} from './side-view.js';

function expression(d,p,{front,lipH},smile){
  const begin=d.p.length;
  const cheerful=p.face===4,active=p.face===5,soft=p.look===2,quiet=p.look===1;
  const open=cheerful&&!quiet,grin=active&&!quiet;
  const width=(open?30.23:grin?31.23:p.preset===7?23.46:24.48)*(soft?.947:1);
  const rise=(open?4.95:grin?4.26:cheerful?4.45:3.21)*(quiet?.81:1);
  const skew=grin?2.47:open?1.86:.809;
  function at(t){
    const x=t*width,m=Math.max(0,1-t*t);
    const y=lipH+rise*(t*t-.347)+skew*t;
    const top=y+(open?11.1:grin?4.27:.068)*m**.615;
    const bottom=y-(open?26.72:grin?12.75:.186)*m**.808;
    return {x,y,top,bottom,m};
  }
  if(open||grin){
    d.grid(34,14,(u,v)=>{
      const t=(2*u-1)*.998;
      const {x,top,bottom}=at(t),y=mix(bottom,top,v);
      const c=tint(0x713545,0x461f30,smooth(.35,1,Math.abs(t)));
      return [[x,y,front(x,y)+1.287],c];
    });
    if(open){
      d.grid(24,6,(u,v)=>{
        const t=(2*u-1)*.921,{x,top,bottom}=at(t);
        const y=mix(bottom,bottom+Math.max(.1,(top-bottom)*(.763-.24*(t+.071)**2)),v);
        return [[x,y,front(x,y)+1.888],tint(0xffac9f,0xd46871,.055+.79*v)];
      });
    }
    d.grid(32,7,(u,v)=>{
      const t=(2*u-1)*(open?.85:.921),{x,top,bottom,m}=at(t);
      const h=grin?top-bottom-(.277+1.34*m):5.68*m;
      const y=top+.234-(1-v)*Math.max(.1,h);
      return [[x,y,front(x,y)+2.393],tint(0xfffafa,0xf1c7c6,smooth(.54,.99,Math.abs(t))*.79+.11*v)];
    });
  }
  // Fine coloured ink along the corners and soft lower-lip bounce. The
  // width varies over the arc instead of using a constant-radius tube.
  const lip=(upper,tone)=>{
    d.grid(34,3,(u,v)=>{
      const t=u*2-1,{x,top,bottom,m}=at(t),y0=upper?top:bottom;
      const radius=upper?.131+.89*m**.5+.55*(1-m):.116+.694*m**.512;
      const y=y0+(2*v-1)*radius;
      return [[x,y,front(x,y)+(upper?2.93:2.613)+.116*(1-t*t)],tint(tone,0x6d3236,.9*(1-m)**2)];
    });
  };
  lip(true,open||grin?0x673242:0xa34c49);
  if(grin||open)lip(false,0xcf7975);
  d.grid(22,5,(u,v)=>{
    const t=(u*2-1)*.628,{x,bottom,m}=at(t);
    const y=bottom-1.566-(1-v)*(open||grin?1.37:3.19)*Math.max(.003,Math.sin(Math.PI*u))**.78;
    return [[x,y,front(x,y)+.793],tint(0xffb3a3,0xff887b,v*.67)];
  });
  const shine=Array.from({length:7},(_,i)=>{
    const t=.108+i*.033,{x,bottom}=at(t),y=bottom-(open?3.2:4.6);
    return [x,y,front(x,y)+1.15,.088+.705*Math.sin(i*Math.PI/6),.4];
  });
  d.sweep(shine,shade(0xfff2e7,1.079),6,1);
  for(let i=begin;i<d.p.length;i+=3){
    const x=d.p[i]*1000,y=d.p[i+1]*1000;
    const a=x*(open?1.042:grin?1.067:1.127);
    const h=y+(x/width)**2*(open?2.02:grin?2.38:3.82)+.027*(y-lipH)+.426;
    smile[i]=(a-x)*.001;smile[i+1]=(h-y)*.001;
    smile[i+2]=(front(a,h)-front(x,y))*.001;
  }
  mouthTurn(d,begin,front,lipH,p,smile);
}
export function feminine(face,details,skin,hair,profile,blink,grin){
  const shape=drawHead(face,skin,profile);
  face.sideLandmarks=[shape.noseH,shape.lipH];
  for(const s of [-1,1])eye3D(details,profile,s,hair,skin,shape,blink);
  expression(details,profile,shape,grin);
}
