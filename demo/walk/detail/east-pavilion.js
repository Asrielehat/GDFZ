import {frame,pi,tau,cos,sin,noise} from './core-parts.js';

// South basin. The circular roof is about 6 m across in the March imagery.
// The pavilion and twin spillways follow the red cap, open underside,
// stepped cream eaves and stone-lined channels in the school's 2024 album.
export const island=[53.29,12.42],jetEnds=[];
const cream='wall:#e5dbc1',porcelain='tile:#e9dec7',dark='metal:#4f5150';
const stone='paving:#c2b093',granite='wall:#a59987',base='tile:#857665';
const xyz=(r,a,z)=>[r*cos(a),r*sin(a),z];
function ring(f,r1,r2,h1,h2,col,N=60){
  for(let i=0;i<N;i++){
    const a=tau*i/N,b=tau*(i+1)/N;
    f.quad(col,xyz(r1,a,h1),xyz(r1,b,h1),xyz(r2,b,h2),xyz(r2,a,h2));
  }
}
function rotunda(f){
  // No solid ceiling disc. There is a visible gap between the round
  // soffit and the curved inner surface of the roof.
  f.cyl(base,0,0,.092,3.72,.302,60);
  f.cyl(0xa8957d,0,0,.273,3.68,.079,60);
  f.cyl(stone,0,0,.313,3.166,.077,60);
  for(let i=0;i<6;i++)f.hit(0,0,.259,6.089,1.639,.186,i*pi/6,1);
  ring(f,2.658,2.746,.355,.355,0x8c7a62);
  ring(f,1.335,1.413,.355,.355,0xb29576);
  f.cyl(0xcfc0a9,0,0,.355,1.308,.003,36);
  for(let j=0;j<6;j++){
    const a=(j+.5)*tau/6;
    const c=f.child(2.32*cos(a),2.32*sin(a),0,a);
    c.cyl(cream,0,0,1.876,.196,3.053,20,.173);
    c.hit(0,0,1.877,.37,.37,3.05);
    for(const [h,r,z] of [[.4,.277,.111],[.519,.216,.156],[1.242,.195,.018],[2.45,.188,.023],
      [3.19,.196,.066],[3.271,.232,.088],[3.367,.286,.112]])c.cyl(h===2.45||h===1.242?0xbaaf9a:cream,0,0,h,r,z,20);
    if(j===5)continue;
    const chair=f.child(0,0,0,a+pi/6);
    for(let i=0;i<3;i++)chair.box('wood:#98704a',2.39+i*.139,0,.804,.133,1.696,.057);
    for(const s of [-1,1])chair.box(0x85796a,2.527,.647*s,.536,.352,.12,.422);
    chair.hit(2.53,0,.583,.422,1.645,.462,0,2);
  }
  const layers=[[2.057,3.416],[2.726,3.416],[2.769,3.53],[2.89,3.53],[2.899,3.673],
    [3.024,3.673],[3.024,3.804],[3.126,3.804],[3.126,3.931],[2.096,3.931],[2.057,3.416]];
  for(let i=0;i<layers.length-1;i++){
    const [r,z]=layers[i],[R,Z]=layers[i+1];
    ring(f,r,R,z,Z,i===7?dark:i===0?0xcaba99:cream);
  }
  f.hit(0,0,3.691,5.17,5.17,.532,0);
  const at=(a,t,r=0)=>xyz((2.886+r)*cos(t),a,3.916+(2.544+r)*sin(t));
  for(let i=0;i<60;i++){
    const a=i*tau/60,b=(i+1)*tau/60,part=Math.floor(i/5);
    const tone=['canopy:#b42a2b','canopy:#aa2a30','canopy:#ac3136'][part%3];
    for(let j=0;j<12;j++){
      const t=j*pi/24,u=(j+1)*pi/24;
      const r=at(a,t),s=at(b,t);
      if(j<11)f.quad(tone,r,s,at(b,u),at(a,u));
      else f.tri(tone,r,s,[0,0,6.46]);
      if(i%5===0)f.beam('metal:#b2afb0',at(a,t,.016),at(a,u,.016),.028,6);
    }
  }
  f.cyl(dark,0,0,6.464,.146,.048,24);
  f.cyl('light:#fff0ce',0,0,5.852,.24,.071,16);
  f.beam(dark,[0,0,5.836],[0,0,6.448],.017);
  // Hedge with a gap at the east causeway. Limestone coping follows the
  // exterior radius. The stem guards and benches are collidable.
  for(let j=0;j<46;j++){
    const a=tau*(j+.5)/46;
    if(cos(a)>.925)continue;
    const g=f.child(3.383*cos(a),3.383*sin(a),0,a);
    g.cyl('grass:#315d34',0,0,.594,.349,.584,8);
    g.hit(0,0,.586,.566,.516,.778);
    for(let k=0;k<3;k++){
      const x=(noise(j*27+k)-.5)*.32,y=k*.223-.223;
      g.oval(k%2?0x42723b:0x326440,x,y,.799+noise(31+k*j)*.08,.335,.238,.224);
      if((j+k)%3)g.oval((j+k)%2?0xe6a7bc:0xf0d3d1,x,y,1.026+noise(j+k*222)*.084,.062,.065,.052);
    }
  }
  for(const s of [-1,1]){
    f.beam('metal:#aca185',[.51*s,3.972,.052],[.51*s,3.972,.833],.028,6);
    f.beam('metal:#aca185',[.51*s,3.972,.833],[.51*s,3.81,.833],.028,6);
  }
}
function causeway(f){
  f.slab('paving:#c1b395',7.415,0,.166,7.746,2.149,.137);
  f.slab('paving:#b6a993',3.381,0,.341,1.427,2.116,.221);
  for(let j=0;j<5;j++){
    f.box(0xa3917f,4.352+.804*j,0,.169,.031,2.15,.007);
  }
  for(const s of [-1,1]){
    f.box(0x867f6d,4.534,s*1.098,.136,2.27,.173,.292);
    for(let j=0;j<4;j++){
      f.oval(j%2?0x5c8037:0x4f7445,4.018+j*.517,s*1.226,.317,.413,.43,.316);
    }
  }
}
// Tapered, panelled piers, edge coping and a single return channel.
function chute(f,length,height,seed){
  const end=length*.5;
  const face=(h,u,v)=>[u*(.32+h*.183),v*(.457+h*.286),h];
  for(const x of [-end+.577,end-.819]){
    const g=f.child(x,0);
    const H=height-.413;
    for(let i=0;i<4;i++){
      const h=H*i*.25,k=h+H*.25;
      for(const [t,z,color] of [[h,h+.028,0x8e8267],[h+.028,k,granite]]){
        for(const s of [-1,1]){
          g.quad(color,face(t,-1,s),face(t,1,s),face(z,1,s),face(z,-1,s));
          g.quad(color,face(t,s,-1),face(t,s,1),face(z,s,1),face(z,s,-1));
        }
      }
    }
    g.hit(0,0,H/2,1.057,1.445,H);
  }
  f.solid('wall:#807665',0,0,height-.327,length,1.189,.186);
  for(let j=0;j<10;j++){
    const x=-end+length*.1*(j+.5);
    for(const s of [-1,1])f.box(['wall:#887f70','wall:#7d7568','wall:#90897b'][(j+seed)%3],x,s*.424,height-.142,
      length*.1-.009,.342,.308);
  }
  f.box('water:#6299a1',0,0,height-.167,length+.014,.532,.055);
  const origin=[end,0,height-.148];
  // Narrow the falling sheet according to its speed. The channel mouth
  // projects outward before gravity curves the water back toward the pond.
  const jet=(t,u)=>[origin[0]+.41*t,.002*sin(17*t)+u*.201/(1+1.3*t),origin[2]-(origin[2]-.103)*t*t];
  const water='stream:#c6e4e7';
  for(let j=0;j<12;j++){
    const a=j/12,b=(j+1)/12;
    f.quad(water,jet(a,-1),jet(a,1),jet(b,1),jet(b,-1));
    for(const s of [-1,1])f.beam(water,jet(a,s),jet(b,s),.019,5);
  }
  const [x,y]=jet(1,0);
  for(let i=0;i<26;i++){
    const angle=i*2.4,r=.081+.184*noise(seed*44+i*27);
    f.oval('stream:#e0eeed',x+r*cos(angle),y+r*sin(angle),.114+.033*noise(seed*20+i),.101,.057,.049,angle);
  }
  return f.coords(x,y,0);
}
export function pavilion(k){
  k.group('思源苑 · 圆顶水亭');
  const f=frame(k,...island);
  rotunda(f);causeway(f);
  k.group('思源苑 · 石槽跌水');
  jetEnds.length=0;
  jetEnds.push(chute(frame(k,46.33,14.82,0,.349),4.07,2.34,2));
  jetEnds.push(chute(frame(k,49.673,18.334,0,.349),4.93,2.767,5));
  for(const [x,y,h] of [[48.76,16.12,.624],[48.04,16.63,.391],[50.737,18.781,.389],
    [50.638,19.399,.273],[56.673,16.153,.716],[56.022,16.329,.363]]){
    f.oval('wall:#a69475',x-island[0],y-island[1],h*.28,h*1.34,h*.847,h,-x);
  }
}
