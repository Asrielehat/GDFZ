import * as T from 'three';
import {leafPattern} from './hedge.js';
import {floorLight} from './floor-light.js';
import {sportsLight} from './life-field.js';

// Tileable noise: coarse and fine grass variation, stone aggregate and sky vapour
// share one mipmapped texture. Generated locally and independent of external images.
function pigment(){
  let seed=35941;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const size=256,pixels=new Uint8Array(size*size*4);
  function band(n){
    const samples=Float32Array.from({length:n*n},random);
    const at=(x,y)=>samples[x%n+(y%n)*n];
    const fade=t=>t*t*(3-2*t);
    return (x,y)=>{
      x*=n/size;y*=n/size;
      const i=x|0,j=y|0,u=fade(x-i),v=fade(y-j);
      return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v;
    };
  }
  const [a,b,c,d,e,f]=[4,8,16,32,64,128].map(band);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const p=(y*size+x)*4;
    pixels[p]=255*random();
    pixels[p+1]=255*(.45*c(x,y)+.26*d(x,y)+.19*e(x,y)+.1*f(x,y));
    pixels[p+2]=255*(.43*a(x,y)+.24*b(x,y)+.15*c(x,y)+.09*d(x,y)+.06*e(x,y)+.03*f(x,y));
    pixels[p+3]=255;
  }
  leafPattern(pixels,size);
  const tex=new T.DataTexture(pixels,size,size,T.RGBAFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
}

// A campus-sized contact and irradiance map, generated from the same solids
// as the controller. R stores static visibility, G warm ground-level lamp
// spill, and B the broad cool pools under sports floodlights.
function lightMap(plan){
  const c=document.createElement('canvas'),size=1536;
  c.width=c.height=size;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.fillStyle='black';g.fillRect(0,0,size,size);
  const s=size/576;
  g.setTransform(s,0,0,-s,309*s,363*s);
  g.lineJoin='round';
  function border(points){
    g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.closePath();
  }
  for(const [z,p,h] of plan.layout.surfaces){
    if(z>=0||h<.35||h>90)continue;
    border(p);g.lineWidth=h>3?3.6:1.1;g.strokeStyle=h>3?'#991900':'#761000';g.stroke();
    g.fillStyle='#a51600';g.fill();
  }
  for(const [lo,hi,p,type] of plan.layout.volumes){
    if(lo>.6||hi<.38||type===1)continue;
    border(p);g.lineWidth=hi>2?1.95:.68;g.strokeStyle='#a61400';g.stroke();
    g.fillStyle='#b91800';g.fill();
  }
  function spot(x,y,r,col,opacity){
    const grd=g.createRadialGradient(x,y,0,x,y,r);
    grd.addColorStop(0,'rgba('+col+','+opacity+')');
    grd.addColorStop(.42,'rgba('+col+','+(opacity*.58)+')');
    grd.addColorStop(1,'rgba('+col+',0)');
    g.fillStyle=grd;g.fillRect(x-r,y-r,r*2,r*2);
  }
  g.globalCompositeOperation='lighten';
  sportsLight(spot);
  for(const p of plan.trees||[])spot(p.x,p.y,p.r*1.36,'255,0,0',.61);
  for(const a of plan.draw){
    if(typeof a[1]!=='string'||!a[1].startsWith('light:')||a[5]<1||a[5]>6.7)continue;
    if(a[0]==='box'||a[0]==='cylinder'||a[0]==='ellipsoid')spot(a[3],a[4],a[5]*1.55,'0,255,0',.97);
  }
  const soft=document.createElement('canvas');soft.width=soft.height=size;
  const screen=soft.getContext('2d');
  screen.filter='blur(3.5px)';screen.drawImage(c,0,0);
  screen.filter='blur(.8px)';screen.globalAlpha=.56;screen.drawImage(c,0,0);
  const tex=new T.CanvasTexture(soft);tex.flipY=false;tex.anisotropy=2;
  return tex;
}

const vertex='varying vec3 campusPoint;\n';
const frag=vertex+`
uniform sampler2D pigmentMap;
uniform sampler2D occlusionMap;
uniform sampler2D contactField;
uniform vec4 fieldRect;
uniform float twilight;
uniform float amber;
uniform float clockPhase;
uniform vec3 windowTint;
uniform vec3 sunDir;
float seam(vec2 p,float width){
  vec2 dp=max(fwidth(p),vec2(.00001));
  vec2 line=(.5-abs(fract(p)-.5))/dp;
  vec2 vis=(1.-smoothstep(width/dp,width/dp+1.,line))*(1.-smoothstep(.06,.55,dp));
  return max(vis.x,vis.y);
}
`;
const motifs={
  neutral:'',
  tile:`
    float joint=seam(planeUV/vec2(.58,.31),.007);
    outgoingLight*=1.015-.145*joint+.067*(stone.r-.5);
  `,
  wall:`
    float joint=seam(planeUV/vec2(.28,.128),.009);
    outgoingLight*=1.018-.10*joint+.056*(stone.r-.5)+.064*(stone.g-.5);
  `,
  paving:`
    vec2 uv=planeUV/vec2(.84,.57);
    float dy=floor(uv.y);
    uv.x+=.5*mod(dy,2.);
    float tone=texture2D(pigmentMap,(floor(uv)+.5)/256.).r;
    float small=seam(uv,.005),big=seam(planeUV/vec2(4.2,3.42),.002);
    outgoingLight*=1.015-.24*small-.11*big+.085*(tone-.5)+.19*(stone.r-.5);
  `,
  asphalt:`
    outgoingLight*=.9+.33*(stone.r-.5)+.18*texture2D(pigmentMap,planeUV*.061).g;
    outgoingLight+=vec3(.01)*smoothstep(.77,.98,stone.r);
  `,
  wood:`
    float grain=texture2D(pigmentMap,planeUV*vec2(.3,2.)).g;
    outgoingLight*=1.+.23*(grain-.5)+.08*(stone.r-.5)-.16*seam(planeUV/vec2(1.3,.132),.006);
  `,
  grass:`
    vec3 groves=texture2D(pigmentMap,planeUV*.033).rgb;
    float blades=texture2D(pigmentMap,planeUV*.63).g;
    outgoingLight*=.76+.45*groves.g+.16*(stone.r-.35)+.34*(blades-.5);
    outgoingLight+=vec3(.052,.045,.005)*(groves.b-.42)*(1.-twilight);
  `,
  court:`
    outgoingLight*=1.+.085*(stone.r-.5)+.085*(texture2D(pigmentMap,planeUV*.027).g-.5);
  `,
  water:`
    float ripples=texture2D(pigmentMap,planeUV*vec2(.06,.28)+vec2(.002,-.003)*clockPhase).g;
    vec2 pool=campusPoint.xz-vec2(-212.,24.);
    if(abs(pool.x)<12.51&&abs(pool.y)<25.01&&wn.y>.93){
      // Reflect just the pool hall, without a second scene render. Intersect
      // the reflected ray with the nearest glazed wall or parabolic roof.
      vec3 ray=reflect(-sight,wn);
      vec2 gust=texture2D(pigmentMap,pool*vec2(.136,.674)+clockPhase*.006).gb-.5;
      ray.xz+=gust*.009;
      ray.y=max(.0005,ray.y+.003*(ripples-.5));
      vec2 face=step(vec2(0.),ray.xz)*2.-1.;
      vec2 hit=(vec2(16.45,29.37)-pool*face)/max(abs(ray.xz),vec2(.00001));
      float wallDist=min(hit.x,hit.y);
      float b=ray.y+.0238*pool.x*ray.x;
      float h=10.205-.0119*pool.x*pool.x;
      float roofDist=2.*h/max(.002,b+sqrt(max(.0,b*b+.0476*ray.x*ray.x*h)));
      vec2 roofUV=pool+ray.xz*roofDist;
      vec2 wallUV=pool+ray.xz*wallDist;
      float wallZ=wallDist*ray.y;
      vec2 wallST=vec2(hit.x<hit.y?wallUV.y:wallUV.x,wallZ-.42);
      float bar=seam(wallST/vec2(1.84,1.956),.023);
      float post=seam(wallST/vec2(7.34,5.47),.022);
      vec3 dayGlass=vec3(.52,.74,.79)*(.84+.14*gust.r);
      vec3 panes=mix(dayGlass,vec3(.153,.205,.213),max(.71*bar,post));
      panes=mix(panes,vec3(.243,.33,.39),smoothstep(5.22,5.57,wallZ));
      float ridge=1.-smoothstep(1.51,1.68,abs(roofUV.x));
      float grid=seam(roofUV/vec2(.829,7.34),.021);
      float rib=seam(roofUV/vec2(16.59,7.34),.022);
      vec3 roof=mix(vec3(.142,.284,.334),vec3(.893,.972,1.02),ridge);
      roof=mix(roof,vec3(.099,.152,.183),min(1.,.72*grid+rib));
      vec2 lampUV=vec2(abs(roofUV.x)-12.05,mod(roofUV.y+3.67,7.34)-3.67);
      vec3 view=mix(roof,panes,smoothstep(-.52,.52,roofDist-wallDist))*(1.-.84*twilight);
      view+=vec3(.61,.75,.84)*(1.-smoothstep(.21,.68,length(lampUV)))*step(roofDist,wallDist);
      vec3 bed=outgoingLight*(1.-.165*seam((pool+gust*.014)*4.,.014));
      bed+=vec3(.055,.124,.143)*(ripples-.38)*(1.-.7*twilight);
      outgoingLight=mix(bed*(1.+.28*(1.-twilight)),view,.114+.52*fresnel);
    }else{
      float spec=pow(max(0.,dot(reflect(-sight,wn),sunDir)),22.);
      outgoingLight=mix(outgoingLight,windowTint,.17+.32*fresnel)+vec3(.16,.21,.22)*(ripples-.39)*(1.-.9*twilight);
      outgoingLight+=spec*vec3(.35,.33,.25)*smoothstep(.45,.8,ripples);
    }
  `,
  stream:`
    float speed=sqrt(max(.01,3.-campusPoint.y));
    vec2 streak=vec2(dot(campusPoint.xz,vec2(.22,.72)),speed*.085-clockPhase*.122);
    vec3 foam=texture2D(pigmentMap,streak).rgb;
    outgoingLight=mix(windowTint,vec3(.94,.97,1.),.237+.74*foam.r)*(.56+.53*foam.g+.42*fresnel)*(1.-.67*twilight);
    diffuseColor.a=.35+.51*foam.g+.095*foam.r;
  `,
  canopy:`
    vec3 rv=reflect(-sight,wn);
    float glint=pow(max(0.,dot(rv,sunDir)),39.);
    outgoingLight+=windowTint*(.019+.109*fresnel+.328*glint)*(1.-.81*twilight);
  `,
  metal:`
    float glint=pow(max(0.,dot(reflect(-sight,wn),sunDir)),36.);
    outgoingLight+=windowTint*(.044+.124*fresnel)+vec3(1.,.86,.64)*glint*.35;
  `,
  light:`
    outgoingLight=max(outgoingLight,diffuseColor.rgb*(.78+amber*.17+twilight*1.84));
  `,
  inscription:`
    outgoingLight=max(outgoingLight,diffuseColor.rgb*(.87+.28*amber)+twilight*vec3(.94,.48,.12));
  `,
  hedge:`
    vec2 samplePlane=campusPoint.xz+vec2(.657,1.134)*campusPoint.y;
    float leafBand=texture2D(pigmentMap,samplePlane*.731).a;
    vec3 spray=mix(vec3(.451,.584,.557),vec3(1.89,1.53,1.16),leafBand);
    outgoingLight*=spray*(.834+.338*stone.g);
    outgoingLight+=diffuseColor.rgb*(.054+.11*max(0.,wn.y))*(1.-.89*twilight);
  `,
  leaf:`
    outgoingLight*=.95+.16*stone.g;
  `,
  window:`
    vec3 rv=reflect(-sight,wn);
    float tree=texture2D(pigmentMap,vec2(rv.x+rv.z*.7,rv.y)*.28+campusPoint.xz*.001).g;
    float sky=smoothstep(-.13,.49,rv.y+(tree-.49)*.22);
    vec3 reflection=mix(vec3(.062,.114,.093)*(1.-twilight*.92),windowTint,sky);
    float bay=texture2D(pigmentMap,(floor(planeUV/vec2(3.1,3.55))+.5)/256.).r;
    vec3 inner=vec3(1.0,.63,.26)*mix(.028,.76,smoothstep(.67,.71,bay));
    outgoingLight=mix(outgoingLight,reflection,.41+.38*fresnel)+inner*twilight;
  `,
  glass:`
    vec3 rv=reflect(-sight,wn);
    float glint=pow(max(0.,dot(rv,sunDir)),48.);
    float haze=smoothstep(-.15,.48,rv.y);
    outgoingLight=mix(outgoingLight,windowTint,.25+.46*haze)+vec3(.38,.28,.14)*glint;
    diffuseColor.a=.23+.23*fresnel+.14*haze;
  `
};
function decorate(mat,kind,uniforms){
  mat.customProgramCacheKey=()=>('campus-'+kind);
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader=vertex+shader.vertexShader.replace('#include <worldpos_vertex>',`
      #include <worldpos_vertex>
      vec4 here=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        here=instanceMatrix*here;
      #endif
      campusPoint=(modelMatrix*here).xyz;
    `);
    shader.fragmentShader=frag+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 wn=inverseTransformDirection(normal,viewMatrix);
      vec3 sight=normalize(cameraPosition-campusPoint);
      float fresnel=pow(clamp(1.-abs(dot(wn,sight)),0.,1.),3.);
      vec2 planeUV=abs(wn.y)>.675?campusPoint.xz:vec2(abs(wn.x)>.72?campusPoint.z:campusPoint.x,campusPoint.y);
      vec3 stone=texture2D(pigmentMap,planeUV*.42).rgb;
      ${motifs[kind]||''}
      float low=1.-smoothstep(.23,3.35,campusPoint.y);
      vec3 ao=texture2D(occlusionMap,(campusPoint.xz+vec2(309.,363.))/576.).rgb;
      float levelY=campusPoint.y-fieldRect.z;
      float localAO=0.;
      if(levelY>-.18 && levelY<3.2){
        vec2 uv=(vec2(campusPoint.x,-campusPoint.z)-fieldRect.xy)*fieldRect.w;
        float inside=1.-smoothstep(.35,.489,max(abs(uv.x),abs(uv.y)));
        vec2 field=texture2D(contactField,uv+.5).rg;
        float elev=max(.0,levelY);
        float wall=(1.-smoothstep(.01,1.38,elev))*.48;
        float down=mix(wall,1.-smoothstep(.04,.69,elev),smoothstep(.25,.866,wn.y));
        localAO=inside*field.r*down;
        float spread=field.g*inside*(1.-smoothstep(1.63,3.2,elev));
        outgoingLight+=diffuseColor.rgb*vec3(1.,.875,.675)*spread*(.238+.471*twilight);
      }
      outgoingLight*=1.-max(.41*ao.r*low,.71*localAO);
      outgoingLight+=diffuseColor.rgb*vec3(1.,.62,.24)*pow(ao.g,1.35)*twilight*low*.94;
      // Warm grazing lights on the entry pier and the recessed motto frame.
      if(twilight>0.){
        float flood=pow(ao.b,1.18)*(1.-smoothstep(3.,16.,campusPoint.y));
        flood*=(1.-.4*ao.r*low)*(.71+.29*max(0.,wn.y));
        outgoingLight+=diffuseColor.rgb*vec3(.75,.87,1.)*flood*twilight*.82;
        float pier=1.-smoothstep(.35,1.2,length((campusPoint-vec3(-14.3,4.8,67.7))/vec3(5.,8.7,5.7)));
        float frame=1.-smoothstep(.12,1.,length((campusPoint-vec3(0.,15.,-30.))/vec3(13.,11.,7.)));
        outgoingLight+=diffuseColor.rgb*vec3(1.,.66,.36)*twilight*(.86*pier+.49*frame);
      }
      #include <opaque_fragment>
    `);
  };
}
const shades={
  '园路':['paving',0xc9c5bb],'路面':['asphalt',0x5f6870],'草地':['grass',0x749952],
  '草坪':['grass',0x679458],'墙面':['wall',0xe8e6df],'暖白':['wall',0xeeeae2],'石材':['paving',0xc3c4be],
  '屋顶':['tile',0x939d9a],'白瓷':['tile',0xe9ebe8],'方砖':['tile',0xc5bbb0],
  '窗带':['window',0x516875],'井道玻璃':['window',0x68909e],'镜面':['window',0x87a4a5],
  '水面':['water',0x4e9f9c],'透光窗':['glass',0x658ead],'树干':['wood',0x684936],
  '公寓红砖':['wall',0xbe6e59],'赭红':['wall',0xa45246],'廊下墙面':['wall',0xe4e5df],
  '路灯罩':['light',0xffe5b1],'铝框':['metal',0xc2c8ca],'金色':['metal',0xeebf60]
};
export function finishes(plan){
  const bank=new Map(),swatches=new Map();
  const field=floorLight(plan);
  const uniforms={...field.uniforms,pigmentMap:{value:pigment()},occlusionMap:{value:lightMap(plan)},
    twilight:{value:0},amber:{value:0},clockPhase:{value:0},
    windowTint:{value:new T.Color(0x9ccdff)},sunDir:{value:new T.Vector3()}};
  function make(kind='neutral',color=0xffffff,twoSided=false){
    const id=kind+'_'+(color.isColor?color.getHex():color)+'_'+twoSided;
    if(bank.has(id))return bank.get(id);
    const glass=kind==='glass'||kind==='stream';
    const mat=new T.MeshLambertMaterial({color,side:glass||twoSided?T.DoubleSide:T.FrontSide,
      transparent:glass,opacity:glass?.38:1,depthWrite:!glass});
    mat.name=kind;mat.forceSinglePass=glass;
    if(kind==='hedge')mat.vertexColors=true;
    decorate(mat,kind,uniforms);
    bank.set(id,mat);
    return mat;
  }
  const paint=value=>{
    if(swatches.has(value))return swatches.get(value);
    let kind='neutral',tint=value;
    if(value==='glass'){kind='glass';tint=0x76a0ad}
    else if(typeof value==='string'&&value.includes(':'))[kind,tint]=value.split(':');
    const color=new T.Color(tint);
    const result={kind,color};
    swatches.set(value,result);return result;
  };
  const base=m=>{
    let [kind,color]=shades[m.name]||['neutral',m.color];
    if(/灯管|导光字/.test(m.name))kind='light';
    if(/木饰|深木色|橡木|枫木|木地板|拼板/.test(m.name))kind='wood';
    if(/^球场$|^跑道$|禁区|地胶/.test(m.name))kind='court';
    return make(kind,color);
  };
  return {make,paint,base,uniforms,updateFloor:field.update};
}
