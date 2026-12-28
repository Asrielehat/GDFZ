import * as T from 'three';
import layout from '../model_detail/v28_atrium/layout.json' with {type:'json'};

// A single world-space field for paths, shore, porches and tree uplights.
// Sample it on the ground, architecture and passers-by without moving any lights.
const W=960,H=640,ppm=3.8,x0=-104,y0=-43;
const profiles={
  road:[0,4.65,14.1,.87],shore:[1,1.86,4.82,.98],
  canopy:[2,4.25,12.6,.79],tree:[3,2.19,5.73,1.12]
};
function bake(lights){
  const a=new Float32Array(W*H*4);
  for(const [kind,x,y,,power,reach] of lights){
    const [c,spread,radius,strength]=profiles[kind];
    const u=(x-x0)*ppm,v=(y-y0)*ppm,r=radius*reach*ppm,w=spread*reach*ppm;
    for(let j=Math.max(0,Math.ceil(v-r));j<=Math.min(H-1,v+r);j++){
      for(let i=Math.max(0,Math.ceil(u-r));i<=Math.min(W-1,u+r);i++){
        const d=(i-u)**2+(j-v)**2;
        if(d<r*r)a[(j*W+i)*4+c]+=strength*power*(1-d/(r*r))**2/(1+d/(w*w));
      }
    }
  }
  const tex=new T.DataTexture(Uint8Array.from(a,n=>Math.round(255*(1-Math.exp(-n)))),W,H,T.RGBAFormat,T.UnsignedByteType);
  tex.minFilter=tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}
const vertex=`
  #include <project_vertex>
  vec4 lampPosition=vec4(transformed,1.);
  #ifdef USE_INSTANCING
    lampPosition=instanceMatrix*lampPosition;
  #endif
  lampWorld=(modelMatrix*lampPosition).xyz;
`;
const light=`
  vec2 yard=vec2(lampWorld.x,-lampWorld.z);
  float h=lampWorld.y;
  if(dusk26>0.001 && h<10.3){
    vec2 uv26=((yard-vec2(${x0}.,${y0}.))*${ppm}+.5)/vec2(${W}.,${H}.);
    vec4 e=texture2D(light26,uv26);
    outgoingLight+=dusk26*diffuseColor.rgb*(
      e.r*vec3(1.21,.807,.405)*(1.-smoothstep(3.8,6.6,h))+
      e.g*vec3(1.22,.644,.216)*(1.-smoothstep(.4,2.38,h))+
      e.b*vec3(1.3,.829,.394)*(1.-smoothstep(2.94,6.52,h))+
      e.a*vec3(.838,.75,.293)*(.49+.92*smoothstep(2.6,4.6,h))*(1.-smoothstep(4.2,10.3,h)));
  }
`;
// Broken streaks are projected toward the viewer on the lake surface.
const water=`
  vec2 ray26=normalize(yard-vec2(cameraPosition.x,-cameraPosition.z));
  vec2 to26=vec2(55.,21.)-yard;
  float along26=dot(ray26,to26);
  float side26=dot(vec2(-ray26.y,ray26.x),to26);
  float phase26=along26*8.7+sin(side26*2.7+along26*1.4)+.4*sin(5.8*side26-along26*3.);
  float wave26=.45+.29*cos(phase26)*(1.-smoothstep(.9,3.14,fwidth(phase26)));
  float ripple26=abs(side26+.24*sin(5.*along26+sin(side26*3.)));
  float reflection26=exp(-.48*ripple26*ripple26)+.62*exp(-3.2*pow(abs(ripple26-2.18),2.));
  outgoingLight+=dusk26*vec3(1.,.56,.17)*reflection26*.47*wave26*wave26*smoothstep(0.,2.,along26)*(1.-smoothstep(2.6,11.,along26));
`;
function glows(scene,lights,dusk){
  const pos=[],uv=[],radii=[],indices=[];
  for(const [kind,x,y,z,,,halo] of lights){
    if(halo<=0)continue;
    const i=radii.length;
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      pos.push(x,z,-y);uv.push(u,v);radii.push(halo*(kind==='road'?1.49:1.22));
    }
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  const geom=new T.BufferGeometry();
  for(const [name,values,n] of [['position',pos,3],['uv',uv,2],['radius',radii,1]])
    geom.setAttribute(name,new T.Float32BufferAttribute(values,n));
  geom.setIndex(indices);
  const mat=new T.ShaderMaterial({
    uniforms:{dusk26:dusk},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute float radius;varying vec2 quad;varying float fade;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        quad=uv;fade=smoothstep(.65,2.7,-p.z)*(1.-smoothstep(45.,115.,-p.z));
        p.xy+=uv*radius;p.z+=.14;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`uniform float dusk26;varying vec2 quad;varying float fade;
      void main(){
        float d=dot(quad,quad);
        float a=(.31*exp(-6.*d)+.53*exp(-55.*d))*(1.-smoothstep(.55,1.,d));
        gl_FragColor=vec4(1.,.74,.39,a*fade*dusk26);
      }`
  });
  const mesh=new T.Mesh(geom,mat);
  scene.add(mesh);
  return mesh;
}
export function eveningLights(scene){
  const {lights,fixtures}=layout.evening;
  const dusk={value:0},field={value:bake(lights)},lamps=new Set(),seen=new WeakSet();
  const haze=glows(scene,lights,dusk);
  function attach(mat,style=''){
    if(Array.isArray(mat)){mat.forEach(m=>attach(m,style));return}
    if(!mat||seen.has(mat)||!(mat.isMeshLambertMaterial||mat.isMeshStandardMaterial||mat.isMeshPhongMaterial))return;
    seen.add(mat);
    const original=mat.onBeforeCompile.bind(mat),key=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>key+'-V26-'+style;
    mat.onBeforeCompile=(shader,renderer)=>{
      original(shader,renderer);
      Object.assign(shader.uniforms,{dusk26:dusk,light26:field});
      shader.vertexShader='varying vec3 lampWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',vertex);
      shader.fragmentShader='varying vec3 lampWorld; uniform float dusk26; uniform sampler2D light26;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',light+(style==='water'?water:'')+'\n#include <opaque_fragment>');
    };
    mat.needsUpdate=true;
  }
  return {
    count:fixtures.length,
    avatar(body){body.traverse(o=>{if(o.isMesh)attach(o.material)})},
    apply(mat,original,kind){
      const name=original.name;
      if(/^V26(Opal|Honey|Stripe)/.test(name)||kind==='dining'){
        mat.emissive.set(name==='V26Opal'?0xffe6b9:0xffbe71);
        lamps.add([mat,kind==='dining'?.34:1.57]);
        mat.emissiveIntensity=0;
      }
      attach(mat,name==='湖水松石'?'water':'');
    },
    update(night){
      dusk.value=night*night*(3-2*night);
      haze.visible=dusk.value>.001;
      for(const [m,k] of lamps)m.emissiveIntensity=dusk.value*k;
    }
  };
}



