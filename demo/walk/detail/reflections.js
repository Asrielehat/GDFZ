import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';

// One virtual camera at a time. The dance-room mirror stays local to the
// third floor. The courtyard pond uses a low-resolution rippled reflection
// over the retained water geometry. Both have opaque fallbacks.
function pondGeometry(){
  const pos=[],indices=[];
  for(const [x,y,r] of [[52,12,6],[56,20,5],[55,25,6],[50,31,5]]){
    const base=pos.length/3;
    pos.push(x-53,y-21,0);
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24;
      pos.push(x-53+r*Math.cos(a),y-21+r*Math.sin(a),0);
      indices.push(base,base+1+i,base+1+(i+1)%48);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeBoundingSphere();
  return g;
}
const surface={
  name:'Water glints',
  uniforms:{...Reflector.ReflectorShader.uniforms,clockPhase:{value:0},pigmentMap:{value:null}},
  vertexShader:`
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 world;
    void main(){
      vUv=textureMatrix*vec4(position,1.);
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }
  `,
  fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform sampler2D pigmentMap;
    uniform float clockPhase;
    varying vec4 vUv;
    varying vec3 world;
    void main(){
      vec2 flow=world.xz*vec2(.081,.18)+vec2(.007,-.010)*clockPhase;
      vec2 warp=texture2D(pigmentMap,flow).gb-.5;
      float chop=sin(world.z*32.+warp.x*14.+clockPhase*1.24);
      vec2 uv=clamp(vUv.xy/vUv.w+warp*vec2(.017,.039)+vec2(.001,.0028)*chop,.001,.999);
      vec3 reflected=texture2D(tDiffuse,uv).rgb;
      float facing=abs(normalize(cameraPosition-world).y);
      float fresnel=pow(1.-facing,2.);
      gl_FragColor=vec4(reflected*vec3(.81,.92,.91),.18+.473*fresnel);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
};
const silver={
  ...Reflector.ReflectorShader,name:'Silvered glass',
  fragmentShader:`
    uniform sampler2D tDiffuse;
    varying vec4 vUv;
    void main(){
      vec3 view=texture2DProj(tDiffuse,vUv).rgb;
      gl_FragColor=vec4(view*vec3(.81,.882,.893)+vec3(.024,.042,.041),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
};
export function localReflections(scene,renderer,uniforms,model){
  let mirror,pond;
  const enabled=renderer.extensions.has('EXT_color_buffer_float');
  function create(type){
    const room=type==='mirror';
    const m=new Reflector(room?new T.PlaneGeometry(17.822,2.706):pondGeometry(),{
      textureWidth:room?864:480,textureHeight:room?528:288,
      multisample:0,clipBias:.0006,shader:room?silver:surface
    });
    if(room){
      m.name='艺术楼 · 银镜';
      m.position.set(70.9,9.472,53.539);m.rotation.y=Math.PI;
    }else{
      m.name='思源苑 · 倒影';
      m.position.set(53,.102, -21);m.rotation.x=-Math.PI/2;
      m.material.uniforms.clockPhase=uniforms.clockPhase;
      m.material.uniforms.pigmentMap=uniforms.pigmentMap;
      m.material.transparent=true;
      m.renderOrder=1;
      // Overlaps between the retained pond lobes draw only once.
      m.material.depthWrite=true;m.material.depthFunc=T.LessDepth;
    }
    const draw=m.onBeforeRender;
    m.onBeforeRender=function(...args){
      const body=model(),prior=body.visible;
      body.visible=true;
      try{draw.apply(this,args)}finally{body.visible=prior}
    };
    scene.add(m);
    return m;
  }
  return (player,quality)=>{
    if(!enabled)return;
    const {x,y,z}=player;
    const studio=quality>0&&x>60&&x<81.1&&y>-54&&y<-37&&z>7.552&&z<11.5;
    const lake=quality>0&&z<4.5&&Math.hypot(x-53,y-21)<(quality===2?36:23);
    if(studio&&!mirror)mirror=create('mirror');
    if(lake&&!pond)pond=create('water');
    if(mirror)mirror.visible=studio;
    if(pond)pond.visible=lake;
  };
}
