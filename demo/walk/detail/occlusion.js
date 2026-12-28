import * as T from 'three';

// A single colour/depth draw, then a half-size obscurance estimate and a
// depth-guided resolve. All radii below are in metres. No history buffer is
// needed, so a teleport or an elevator cannot leave an image of the old room.
const vertexShader=`
varying vec2 st;
void main(){
  st=uv;
  gl_Position=vec4(position.xy,0.,1.);
}`;
const view=`
varying vec2 st;
uniform sampler2D sceneDepth;
uniform vec2 clipRange;
uniform vec2 tangent;
uniform vec2 pixel;
float depthAt(vec2 uv){
  float d=textureLod(sceneDepth,uv,0.).r;
  return clipRange.x/(1.0-d*(1.0-clipRange.x/clipRange.y));
}
vec3 pointAt(vec2 uv,float d){return vec3((uv*2.-1.)*tangent,-1.)*d;}
vec3 offsetAt(vec2 uv,vec3 p){return pointAt(uv,depthAt(uv))-p;}
`;
const evaluate=view+`
void main(){
  vec2 uv=(floor(st/pixel)+.5)*pixel;
  float d=depthAt(uv);
  if(d>96.){
    gl_FragColor=vec4(0.,min(d,500.),0.,1.);
    return;
  }
  vec3 p=pointAt(uv,d);
  // Take a one-sided derivative at a foreground edge, preferring the side
  // belonging to this surface. This confines shading to the geometry.
  vec3 l=offsetAt(uv-vec2(pixel.x,0.),p);
  vec3 r=offsetAt(uv+vec2(pixel.x,0.),p);
  vec3 b=offsetAt(uv-vec2(0.,pixel.y),p);
  vec3 t=offsetAt(uv+vec2(0.,pixel.y),p);
  vec3 n=cross(abs(l.z)<abs(r.z)?-l:r,abs(b.z)<abs(t.z)?-b:t);
  n*=inversesqrt(max(1.e-20,dot(n,n)));
  if(dot(n,p)>0.)n=-n;
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  float phase=6.2831853*noise;
  vec2 axis=vec2(cos(phase),sin(phase));
  float scale=1./(2.*d*tangent.y*pixel.y);
  float radius=mix(.51,1.85,smoothstep(1.45,28.,d));
  float pixels=clamp(radius*scale,5.,88.);
  float horizon=0.;
  float bias=max(.0027,d*.00042);
  for(int i=0;i<14;i++){
    float a=(float(i)+.48+noise*.52)/14.;
    vec2 samplePt=uv+floor(axis*(1.6+pixels*a*a)+.5)*pixel;
    axis=mat2(-.737369,.67549,-.67549,-.737369)*axis;
    vec3 v=offsetAt(samplePt,p);
    float rr=max(dot(v,v),.000001);
    float weight=max(0.,1.-rr/(radius*radius));
    horizon+=weight*max(0.,(dot(n,v)-bias)*inversesqrt(rr)-.037);
  }
  float k=(1.-smoothstep(57.,96.,d));
  gl_FragColor=vec4(min(.51,horizon*(2.79/14.))*k,d,0.,1.);
}`;
const resolve=view+`
uniform sampler2D mainColour;
uniform sampler2D obscurance;
uniform vec2 stepUV;
void main(){
  vec4 color=texture2D(mainColour,st);
  float d=depthAt(st);
  if(d<96.){
    // Spatial filtering is bilateral so a window frame will not cast a
    // dark halo onto distant trees. A small centre prior protects edges.
    vec2 base=floor(st/stepUV)+.5;
    float sum=0.,count=.17;
    float range=1./(.038+d*.0167);
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
      vec2 tap=(base+vec2(float(x),float(y)))*stepUV;
      vec2 hit=textureLod(obscurance,tap,0.).rg;
      float dz=(hit.y-d)*range;
      vec2 delta=(st-tap)/stepUV;
      float w=max(0.,1.-.275*dot(delta,delta))/(1.+dz*dz*4.);
      sum+=w*hit.x;
      count+=w;
    }
    color.rgb*=1.-(sum/count)*vec3(.957,1.,1.04);
  }
  gl_FragColor=color;
  if(d<clipRange.y*.998){
    #include <tonemapping_fragment>
  }
  #include <colorspace_fragment>
}`;

export function contactPass(renderer){
  const gl=renderer.getContext();
  const supported=renderer.extensions.has('EXT_color_buffer_float')&&
    gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)?.length;
  const size=new T.Vector2();
  let buffers;
  function prepare(){
    const color=new T.WebGLRenderTarget(2,2,{
      type:T.HalfFloatType,magFilter:T.NearestFilter,minFilter:T.NearestFilter,samples:4,
      depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)
    });
    color.texture.name='Campus · multisample linear colour';
    const ao=new T.WebGLRenderTarget(1,1,{
      type:T.HalfFloatType,format:T.RGFormat,depthBuffer:false,
      magFilter:T.NearestFilter,minFilter:T.NearestFilter
    });
    ao.texture.name='Campus · obscurance and distance';
    const screen=new T.BufferGeometry();
    screen.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
    screen.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));
    const uniforms={
      sceneDepth:{value:color.depthTexture},mainColour:{value:color.texture},
      obscurance:{value:ao.texture},clipRange:{value:new T.Vector2()},
      tangent:{value:new T.Vector2()},pixel:{value:new T.Vector2()},stepUV:{value:new T.Vector2()}
    };
    const pass=(fragmentShader,toneMapped)=>new T.ShaderMaterial({
      uniforms,vertexShader,fragmentShader,toneMapped,depthTest:false,depthWrite:false
    });
    const horizon=pass(evaluate,false),composite=pass(resolve,true);
    const lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
    const triangle=new T.Mesh(screen,horizon);triangle.frustumCulled=false;
    const dispose=()=>{
      color.dispose();ao.dispose();screen.dispose();
      horizon.dispose();composite.dispose();
    };
    return {color,ao,uniforms,horizon,composite,lens,triangle,dispose};
  }
  return (scene,camera,quality)=>{
    if(quality!==2||!supported){
      if(buffers){buffers.dispose();buffers=null}
      renderer.render(scene,camera);return;
    }
    const {color,ao,uniforms,horizon,composite,lens,triangle}=buffers??=prepare();
    renderer.getDrawingBufferSize(size);
    const {x:w,y:h}=size;
    if(w!==color.width||h!==color.height){
      color.setSize(w,h);ao.setSize(Math.ceil(w*.5),Math.ceil(h*.5));
      uniforms.pixel.value.set(1/w,1/h);
      uniforms.stepUV.value.set(1/ao.width,1/ao.height);
    }
    uniforms.clipRange.value.set(camera.near,camera.far);
    const e=camera.projectionMatrix.elements;
    uniforms.tangent.value.set(1/e[0],1/e[5]);
    const old=renderer.info.autoReset;
    renderer.info.autoReset=false;
    renderer.info.reset();
    try{
      renderer.setRenderTarget(color);renderer.render(scene,camera);
      triangle.material=horizon;renderer.setRenderTarget(ao);renderer.render(triangle,lens);
      triangle.material=composite;renderer.setRenderTarget(null);renderer.render(triangle,lens);
    }finally{
      renderer.setRenderTarget(null);
      renderer.info.autoReset=old;
    }
  };
}
