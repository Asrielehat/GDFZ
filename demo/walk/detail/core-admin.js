import {frame,pi,tau,sin,cos,noise,matt as M} from './core-parts.js';
import {upperFloors,liftWall} from './core-history.js';

const porcelain='tile:#ede8dc',ivory='tile:#f3efe6',clay='wall:#ae503d';
const frameRed='tile:#a54132',trim='metal:#d5d6cf',sash='metal:#b7bec1';
const step=3.67,top=26.02,root=46,rear=58,dy=-14;
const levels=Array.from({length:7},(_,n)=>.366+n*step);
const polar=(k,t,r=root)=>frame(k,r*sin(t),dy+r*cos(t),0,-t);

// The outer side of each chord is longer. Use real trapezoids for the
// solid portions of the arc so that no light leaks through the back wall.
function shell(f,h0,h1,span,deck=false){
  const a=root*Math.tan(span/2),b=rear*Math.tan(span/2);
  const p=[[-a,0,h0],[a,0,h0],[b,12,h0],[-b,12,h0]],q=p.map(([x,y])=>[x,y,h1]);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    f.quad(porcelain,p[i],p[j],q[j],q[i]);
  }
  f.quad(M.soffit,...p);f.quad(deck?0xcec7b8:0x9d9a91,...q);
  // Walkable chords share one planar collider between the two side walls.
  if(deck)return;
  f.hit(0,6,(h1+h0)/2,2*a,12,h1-h0);
  f.hit(0,9.44,(h1+h0)/2,1.88*b,5.14,h1-h0);
}

function compressor(f,x,z,deep){
  const Y=deep?-.997:-.557;
  f.box(M.base,x,Y+.021,z-.374,.97,.57,.065);
  f.box(0xd1ccbc,x,Y,z,.905,.49,.715);
  f.beam(0x565e61,[x-.111,Y-.214,z],[x-.111,Y-.265,z],.283,12);
  f.beam(0x919ba0,[x-.111,Y-.265,z],[x-.111,Y-.279,z],.113,8);
  for(let j=-1;j<=1;j++)f.box(0xb1b3a8,x-.111,Y-.283,z+j*.139,.545,.02,.024);
  f.box(0x788893,x+.319,Y-.255,z+.22,.136,.028,.085);
}

function windowBay(f,index,n,span){
  const {box}=f;
  const z=.3+n*step,w=2*root*Math.tan(span/2);
  const middle=Math.abs(index)<=3,wingHigh=!middle&&n>=3,lower=!middle&&n<2;
  const tone=M.panes[Math.floor(noise(118*index+n*9)*6)];
  const paneW=w-(lower?.83:middle?.312:.254);
  const paneH=wingHigh?2.9:middle&&n<=1?3.04:2.15;
  const base=z+(wingHigh?.326:middle&&n<=1?.138:.81);
  const centre=base+paneH/2;
  if(Math.abs(index)<=2){
    // True windows at the end of the public galleries, above the foyer.
    // Set the piers behind the existing outer mullions. The glass is
    // collidable even across the wide views at the top of the building.
    f.glass(0,-.018,centre,paneW,.081,paneH);
    const h=base-z,head=step-h-paneH;
    box(ivory,0,.027,z+h/2,w+.035,.269,h);
    box(ivory,0,.034,z+step-head/2,w+.035,.269,head);
    for(const s of [-1,1])box(porcelain,s*(w+paneW)/4,.051,centre,(w-paneW)/2+.052,.354,paneH);
    f.hit(0,.02,z+step/2,w+.086,.433,step);
    box(M.stone,0,.191,base-.058,w,.25,.117);
  }else box(tone,0,-.051,centre,paneW,.092,paneH);
  // Recessed sill, projecting lintel, staggered upper and lower sashes.
  for(const lift of [base-.048,base+paneH+.044]){
    box(wingHigh?porcelain:ivory,0,-.096,lift,paneW+.163,.206,.095);
  }
  for(const s of [-1,1])box(trim,s*paneW/2,-.122,centre,.067,.134,paneH+.11);
  const count=wingHigh?2:lower?3:4;
  for(let j=1;j<count;j++)box(sash,paneW*(j/count-.5),-.142,centre,.065,.089,paneH);
  for(const h of wingHigh?[.357,.68,1.04,2.03]:[paneH-.488]){
    box(h<.7?sash:trim,0,-.142,base+h,paneW,.097,.056);
  }
  if(wingHigh){
    box(0x9faeb2,0,-.105,base+.325,paneW,.043,.637);
    box(porcelain,0,-.193,z+3.406,w+.067,.433,.169);
  }else{
    box(lower?clay:porcelain,0,-.127,z+.384,w+.046,.289,.669);
    box(lower?clay:0xcac7bb,0,-.325,z+.721,w+.064,.653,.095);
    if(middle&&n>2){
      box(0x909da0,0,-.191,z+.413,paneW,.253,.568);
      for(let j=0;j<3;j++)box(sash,0,-.355,z+.193+j*.21,paneW,.065,.068);
    }
  }
  const hasAC=(!middle||n>=2)&&n>0&&noise(index*42+13*n)>(middle?.48:.584);
  if(hasAC)compressor(f,(noise(index+n*62)-.5)*(paneW-1.12),z+.427,wingHigh||lower);
  if(lower){
    box(clay,0,-.177,z+step-.227,w+.034,.41,.354);
    box(clay,0,-.524,z+.016,w+.062,1.069,.17);
  }
  // Back service windows and slab bands are visible from the library.
  const wb=2*rear*Math.tan(span/2);
  if(Math.abs(index)<=2)f.solid(ivory,0,11.834,z+step/2,wb+.045,.286,step);
  box(M.panes[(Math.abs(index)+n+1)%6],0,12.059,z+1.9,wb-.526,.103,1.943);
  box(trim,0,12.142,z+2.415,wb-.42,.128,.063);
  box(trim,0,12.142,z+1.9,.087,.128,1.954);
  box(porcelain,0,12.147,z+.819,wb-.366,.417,.229);
}
function curvedFront(k){
  for(const s of [-1,1]){
    for(let j=0;j<10;j++){
      const mid=j<3,span=mid?.096:.072;
      const a=(mid?j*.096:.288+(j-3)*span)*s;
      const t=a+s*span/2,f=polar(k,t);
      const w=2*root*Math.tan(span/2),open=j<2;
      if(open){
        for(const z of levels.slice(1))shell(f,z-.206,z,span,true);
        shell(f,top-.266,top,span);
      }else shell(f,.02,top,span);
      for(let n=open?1:0;n<7;n++)windowBay(f,s*(j+1),n,span);
      // The pierced centre is one level lower than the two wings.
      const height=mid?25.713:26.46;
      f.box(porcelain,0,-.166,height-.241,w+.045,.55,.622);
      f.box(0x8b9d9e,0,-.239,height+.075,w+.047,.423,.08);
      f.box(M.stone,0,11.9,26.014,w*1.266,.623,.427);
      const pil=polar(k,a+s*span);
      pil.box(porcelain,0,-.267,14.94,mid?.469:.296,mid?.67:.84,22.456);
      pil.box(mid?porcelain:clay,0,-.298,3.911,mid?.441:.55,mid?.72:1.19,7.822);
      if(j>1)pil.hit(0,-.368,3.899,.46,.95,7.798);
      pil.box(porcelain,0,12.049,12.96,.459,.592,25.92);
      if(j>=2)f.hit(0,-.177,1.95,w,.446,3.9);
      if(mid){
        for(const z of [26.15,26.5,26.85,27.2])f.box(M.rail,0,-.19,z,w+.05,.046,.052);
        for(const x of [-1.57,-.7,.35,1.37])f.box(sash,x,-.19,26.635,.04,.052,1.162);
      }
      const canopy=polar(k,t,45);
      canopy.box(ivory,0,0,29.272,w+.06,1.414,.659);
      canopy.box(0xb4b9b7,0,-.058,29.631,w+.102,1.479,.077);
      canopy.box(ivory,0,12.435,29.263,w*1.29,1.426,.644);
      if(j===0||j===2||j===4||j===6||j===8){
        pil.box(porcelain,0,-.443,27.582,.581,.975,3.48);
        pil.box(porcelain,0,11.583,27.582,.548,.861,3.484);
        if(j>0)pil.box(porcelain,0,5.626,28.918,.491,13.48,.495);
      }
    }
    // Vertical red end walls, reveals and shallow stacked balconies.
    const end=polar(k,s*.806);
    end.solid(clay,s*.43,5.679,14.712,1.491,13.589,29.424);
    end.box(frameRed,s*1.19,5.674,29.369,.153,13.681,.689);
    end.box(porcelain,-s*.465,5.623,29.223,2.654,13.641,.481);
    end.box(porcelain,-s*.655,-.142,14.6,.743,1.138,29.18);
    end.box(clay,-s*.501,-.914,14.633,2.216,.393,29.247);
    for(let n=0;n<7;n++){
      const z=.304+n*step;
      end.box(0x5c7985,s*1.201,3.14,z+1.377,.08,1.697,2.548);
      end.box(M.stone,s*1.865,3.14,z,1.426,2.253,.194);
      if(!n)end.hit(s*1.865,3.14,z,1.426,2.253,.194);
      for(const y of [2.06,3.14,4.22])end.box(trim,s*2.515,y,z+.592,.059,.059,1.169);
      for(const zh of [.257,.535,.863,1.161]){
        end.box(sash,s*2.515,3.14,z+zh,.072,2.24,.063);
        for(const yy of [2.06,4.22])end.box(sash,s*1.864,yy,z+zh,1.356,.056,.054);
      }
      for(const y of [5.43,6.61,8.09]){
        end.box(M.ink,s*1.175,y,z+2.5,.07,.47,.45);
        end.box(M.trim,s*1.23,y,z+2.779,.13,.62,.086);
      }
    }
    // Original GLB sculpted lettering is moved as one with this frame.
    const F=frame(k);
    F.box(frameRed,8*s,29.603,15.782,1.076,1.656,9.505);
    F.box(0x763c32,8*s,29.648,15.782,1.236,1.585,9.573);
    for(const z of [13.48,16.12,18.432])F.box(M.rail,8*s,30.619,z,.479,2.203,.196);
  }
  for(const z of [11.794,19.804]){
    k.box(frameRed,0,29.57,z,17.088,1.647,1.609);
    k.box(0x85362a,0,29.551,z-.793,17.089,1.72,.073);
    k.box(0xb6604b,0,29.55,z+.793,17.104,1.72,.061);
  }
  for(let j=0;j<8;j++){
    const t=(j-3.5)*.127,x=45*sin(t),y=dy+45*cos(t);
    for(const s of [-1,1]){
      const xx=x+s*.883;
      k.beam(sash,[xx,y+.129,29.637],[xx,y+.129,31.89],.037,6);
      k.beam(sash,[xx,y+.129,31.43],[xx,y+1.42,29.01],.042,6);
    }
    for(const z of [30.351,31.682])k.box(sash,x,y+.129,z,1.831,.065,.071);
  }
}

// Pierce a curved canopy with an elliptical opening; generate both skins
// and the returns so the aperture is visible from the plaza and the roof.
function roofLantern(k){
  const f=frame(k,0,37.308),N=48;
  const rim=(i,z)=>{
    const t=tau*i/N,dx=cos(t),dy=sin(t);
    const r=Math.min(9.175/Math.max(.0001,Math.abs(dx)),5.68/Math.max(.0001,Math.abs(dy)));
    return [[dx*7.53,dy*4.495,z],[dx*r,dy*r,z]];
  };
  for(let j=0;j<N;j++){
    const [a,b]=rim(j,29.132),[c,d]=rim(j+1,29.132);
    const [p,q]=rim(j,29.52),[r,s]=rim(j+1,29.52);
    f.quad(porcelain,b,d,c,a);f.quad(M.soffit,p,r,s,q);
    f.quad(ivory,a,c,r,p);f.quad(porcelain,b,d,s,q);
  }
  for(const x of [-9.1,9.1])f.box(porcelain,x,0,29.147,.34,11.45,.535);
}

function foyer(k){
  const f=frame(k),{slab,solid,box,glass,sign,beam,hit,cyl}=f;
  // A straight axis for third-person and keyboard navigation. Door leaves
  // fold back against the side panes, never across the threshold.
  slab('tile:#ccc5b6',0,25.614,.125,22.84,6.316,.11);
  slab('tile:#c1bcb4',0,27.682,.2,21.15,1.536,.175);
  slab('tile:#c7c2b9',0,28.457,.292,20.95,.779,.239);
  slab('tile:#b9b7ae',0,36.387,.366,19.99,15.458,.27);
  slab('tile:#c4c3b9',0,44.477,.211,19.98,.732,.17);
  slab('tile:#c4b7a4',0,46.807,.108,17.763,4.433,.105);
  box(0x99968f,0,38.175,3.838,20.04,11.527,.163);
  box(ivory,0,32.173,3.812,20.05,1.183,.151);
  hit(0,37.486,3.867,18.01,12.72,.25);
  // High central glass portico and flush return at the library end.
  for(const [y,len,front] of [[31.422,17.4,true],[43.159,19.915,false]]){
    const gap=4.88,w=(len-gap)/2,x=(w+gap)/2;
    for(const s of [-1,1]){
      glass(s*x,y,2.073,w,.068,3.348);
      hit(s*x,y,2.073,w,.133,3.348);
      for(let j=0;j<=5;j++)box(sash,s*(gap/2+j*w/5),y,2.073,.076,.171,3.396);
      for(const z of [1.253,1.931]){
        box(0xa92e24,s*x,y,z,w,.078,.068);
        box(0xc33a26,s*2.719,y+(front?.91:-.91),z,.063,1.723,.061);
      }
      glass(s*2.719,y+(front?.91:-.91),1.637,.059,1.723,2.551);
      box(M.rail,s*2.719,y+(front?1.76:-1.76),1.637,.086,.076,2.55);
      box(M.rail,s*2.636,y+(front?1.37:-1.37),1.637,.059,.041,.689);
      hit(s*2.719,y+(front?.91:-.91),1.637,.074,1.773,2.551);
      for(const z of [.401,2.94,3.74])box(sash,x*s,y,z,w,.181,.086);
    }
    glass(0,y,3.344,4.83,.066,.72);
    box(M.trim,0,y,2.981,5.343,.229,.291);
    box(M.dark,0,y+(front?-.145:.145),2.981,.549,.144,.143);
    box(M.metal,0,y,3.725,4.911,.188,.097);
    for(const s of [-1,1])box(trim,s*.969,y,3.34,.068,.107,.736);
  }
  box(M.soffit,0,29.701,3.926,19.829,4.993,.265);
  box(0xdbd9cd,0,29.701,4.067,19.974,5.054,.064);
  box(0x91432e,0,27.161,3.92,20.048,.13,.269);
  hit(0,29.7,3.918,19.974,5.054,.231);
  for(const s of [-1,1]){
    for(const x of [5.718,9.281]){
      const X=x*s;
      solid(frameRed,X,28.821,2.069,.482,.503,3.502);
      box(M.stone,X,28.821,.624,.608,.629,.649);
      beam(sash,[X,27.433,4.064],[X,31.644,8.183],.05);
      beam(trim,[X,29.421,4.067],[X,31.644,8.183],.043);
      box(M.rail,X,31.553,8.212,.22,.49,.266);
      box(M.lamp,X,27.723,3.766,1.283,.133,.038);
      // Red lanterns are visible under both ends of the glazed porch
      // in the university-town "筑梦扬帆" photograph.
      const lantern=f.child(X,27.426);
      lantern.cyl(0x4b402e,0,0,3.619,.016,.363,6);
      lantern.cyl(0xc68c36,0,0,3.461,.117,.074,12);
      lantern.oval(0xc93527,0,0,3.278,.308,.308,.197);
      lantern.cyl(0xdeac53,0,0,3.103,.106,.088,12);
      lantern.cyl(0xe09c42,0,0,2.965,.013,.233,6,.024);
      for(let j=0;j<10;j++){
        const p=(a,r,z)=>[cos(a)*r,sin(a)*r,z],a=j*tau/10;
        lantern.beam(0x952b27,p(a,.109,3.464),p(a,.306,3.279),.006,5);
        lantern.beam(0xb02a21,p(a,.306,3.279),p(a,.106,3.103),.006,5);
      }
    }
    for(const x of [1.83,4.707,8.223]){
      for(const z of [.388,.685])box(0xaa9976,x*s,36.846,z===.388?.37:3.752,.093,12.35,.019);
    }
    for(let i=0;i<6;i++){
      const y=32.976+i*1.72;
      box(M.lamp,s*2.53,y,3.738,1.347,.14,.053);
      box(M.lamp,s*6.15,y,3.738,1.148,.12,.046);
    }
    box(M.lamp,7.87*s,37.406,3.732,.093,10.634,.068);
    for(let i=0;i<16;i++)box(trim,s*(4.11+i*.241),37.521,3.683,.09,10.854,.089);
    for(const y of s>0?[32.419,42.211]:[33.74,41.09]){
      cyl('tile:#923f2f',s*7.219,y,.794,.31,.86,12,.431);
      cyl(M.stone,s*7.219,y,1.201,.45,.075,12);
      hit(s*7.219,y,1.01,.846,.846,1.344);
      for(let j=0;j<7;j++){
        const a=j*tau/7,u=s*7.219+.29*cos(a),v=y+.29*sin(a),h=1.474+noise(j-9)*.4;
        beam(0x53733b,[s*7.219,y,1.135],[u,v,h],.023,5);
        k.ellipsoid(j%2?0x3f7236:0x5e8d42,u,v,h,.208,.122,.242,a);
      }
    }
    const rear=s<0;
    const wall=f.child(s*8.403,37.266,.366,-s*pi/2);
    wall.solid(0xe2b995,0,.191,1.731,11.912,.387,3.463);
    wall.box(M.lamp,0,-.16,3.194,11.673,.074,.076);
    wall.box(0x454443,0,-.062,.043,11.91,.08,.086);
    for(let j=0;j<85;j++)wall.box(0xc89e78,(j-42)*.139,-.045,.453,.068,.071,.734);
    if(rear){
      k.badge(...wall.coords(0,-.082,2.003),1.346,pi/2);
      wall.sign('托起明天的太阳',-2.193,-.093,2.004,2.674,.478,0,'#482728');
      wall.sign('做最好的自己',2.074,-.093,2.004,2.557,.478,0,'#482728');
      const desk=wall.child(0,-2.731);
      desk.solid(M.timber,0,0,.469,5.029,.968,.935);
      desk.box(M.pale,0,0,.964,5.201,1.006,.096);
      desk.box(0x7d4b39,0,-.521,.446,3.892,.074,.532);
      desk.sign('校 园 服 务',0,-.571,.452,2.27,.284);
      for(const u of [-1.816,1.816]){
        desk.box(M.dark,u,0,1.09,.188,.248,.166);
        desk.box(M.ink,u,.041,1.316,.58,.104,.416);
      }
    }else{
      liftWall(wall,0);
    }
    // Close the two trapezoidal corners of the foyer towards the wings.
    solid(porcelain,9.4*s,41.753,2.08,2.069,2.79,3.533);
    solid(porcelain,9.101*s,32.68,2.08,1.488,2.68,3.533);
    for(const y of [41.84,32.86]){
      box(M.stone,s*8.477,y,2.036,.215,1.49,3.361);
    }
  }
  for(const i of [-2,-1,0,1,2])box(M.lamp,i*1.823,30.064,3.768,.923,.101,.039);
  sign('行政楼',0,31.234,3.415,2.28,.508,0,'#ffeab5','#773d33');
  sign('图书馆   ↑',0,43.026,3.425,2.39,.445,0,'#fff7dd','#3b6569');
  k.zone('行政楼',0,37.394,16.91,11.978,levels);
  k.stop('行政楼门厅',0,34.831,-1.009,.366,.033);
}

export function administration(k){
  k.remove(/^(?:行政楼|馆前连廊)/);
  k.removeSurfaces(104,198);k.removeSurfaces(219,230);
  k.removeVolumes(0,63);
  k.shift(/^(?:楼顶校名|楼前标语上联|校训下联)/,0,dy,0);
  curvedFront(k);roofLantern(k);foyer(k);upperFloors(k,levels);
}
