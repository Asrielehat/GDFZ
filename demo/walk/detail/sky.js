import * as T from 'three';

// Colours below are artist-selected display colours, converted to linear RGB by Three.
// Sun positions are compositions for three looks, not astronomical observations.
export const times=[
  {name:'晴天',over:0x397ac4,sky:0x85c5ee,haze:0xd2e7ee,cloud:0xfffdf8,under:0xb1ccda,
    key:0xffefd5,skyLight:0xe0f1ff,bounce:0xffe1c9,dir:[-.54,.91,.58],strength:2.34,hemi:1.63,air:.0037,exposure:1.01},
  {name:'夕阳',over:0x456692,sky:0xe89776,haze:0xfbc79c,cloud:0xffd49e,under:0xc28083,
    key:0xffb46a,skyLight:0xe3e1ff,bounce:0xffb184,dir:[-.57,.325,-.93],strength:3.19,hemi:1.26,air:.00435,exposure:1.06},
  {name:'夜景',over:0x071525,sky:0x192e55,haze:0x435a78,cloud:0x526886,under:0x223456,
    key:0xc6dcff,skyLight:0xa2c7ff,bounce:0xc59b9e,dir:[.41,.68,-.88],strength:.67,hemi:.72,air:.005,exposure:1.04}
];
const qualities=[
  {label:'流畅',pixels:1040000,dpr:1,shadow:0,reach:238,span:38},
  {label:'标准',pixels:2060000,dpr:1.3,shadow:1536,reach:354,span:43},
  {label:'高质量',pixels:3950000,dpr:1.8,shadow:3072,reach:480,span:55}
];

function paintSky(uniforms){
  const mat=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms,
    vertexShader:`
    varying vec3 direction;
    void main(){
      direction=position;
      vec4 clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_Position=clip.xyww;
    }`,
    fragmentShader:`
    varying vec3 direction;
    uniform vec3 upper,mid,haze,cloud,under,sunDir;
    uniform float twilight,amber,clockPhase;
    uniform sampler2D pigmentMap;
    float stars(vec2 uv){
      vec2 ip=floor(uv),fp=fract(uv);
      vec3 s=texture2D(pigmentMap,(ip+.5)/256.).rgb;
      float p=1.-smoothstep(.006,.09,length(fp-(s.gb-.5)*1.4-.5));
      return step(.952,s.r)*p*(.19+s.g*.65);
    }
    void main(){
      vec3 d=normalize(direction);
      float y=max(0.,d.y);
      float mu=max(dot(d,sunDir),0.);
      vec3 col=mix(haze,mid,smoothstep(.0,.29,y));
      col=mix(col,upper,pow(smoothstep(.14,1.,y),.65));
      if(twilight>.01)col+=twilight*smoothstep(.055,.31,y)*stars(d.xz/(.38+y)*155.);
      vec3 disc=mix(vec3(1.,.916,.697),vec3(.75,.855,1.),twilight);
      float disk=smoothstep(.99950,.99968,mu);
      col+=disc*(pow(mu,9.)*.135+pow(mu,80.)*.35+pow(mu,465.)*.37+disk)*mix(1.,.27,twilight);
      vec2 uv=d.xz/(.13+y)*vec2(.115,.165)+vec2(.14+.00042*clockPhase,.35);
      vec3 f=texture2D(pigmentMap,uv).rgb;
      float layer=.88*f.b+.075*f.g+.045*texture2D(pigmentMap,uv*3.8).g;
      float m=smoothstep(.492,.596,layer)*smoothstep(.009,.155,y);
      vec2 off=normalize(sunDir.xz)*.014;
      float veil=texture2D(pigmentMap,uv+off).b;
      float gradient=smoothstep(-.10,.092,layer-veil+.027);
      vec3 vapor=mix(under,cloud,.21+.77*gradient);
      vapor+=disc*pow(mu,5.)*.14*(1.-twilight);
      col=mix(col,vapor,m*(.91-.28*twilight));
      col+=vec3(1.,.53,.14)*pow(mu,8.)*.36*amber;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  });
  const dome=new T.Mesh(new T.SphereGeometry(1,44,24),mat);
  dome.name='云层与天光';dome.frustumCulled=false;
  dome.renderOrder=1000;
  return dome;
}
export function atmosphere(scene,camera,renderer,art){
  const uniforms=art.uniforms;
  for(const k of ['upper','mid','haze','cloud','under'])uniforms[k]={value:new T.Color()};
  const sky=paintSky(uniforms),ambient=new T.HemisphereLight(),sun=new T.DirectionalLight();
  const fill=new T.PointLight(0xffefd7,0,14,1.63);
  scene.add(sky,sun,sun.target,ambient,fill);
  scene.fog=new T.FogExp2(0xd2e7ee,.0038);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.NeutralToneMapping;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  let shadowTime=-Infinity,shadowBody=null,shadowX,shadowY,shadowZ,shadowGround,shadowCrouch;
  sun.shadow.bias=-.000105;sun.shadow.normalBias=.032;
  sun.shadow.camera.near=1;sun.shadow.camera.far=241;
  const store='gdfz.view.v2';
  let hour=0,quality=innerWidth<=680?0:1;
  try{
    const saved=JSON.parse(localStorage.getItem(store));
    if(times[saved?.hour]&&Number.isInteger(saved.hour))hour=saved.hour;
    if(qualities[saved?.quality]&&Number.isInteger(saved.quality))quality=saved.quality;
  }catch{}
  function resize(){
    const spec=qualities[quality],ratio=innerWidth/innerHeight;
    const scale=Math.min(spec.dpr,devicePixelRatio,Math.sqrt(spec.pixels/(innerWidth*innerHeight)));
    renderer.setPixelRatio(scale);renderer.setSize(innerWidth,innerHeight);
    camera.aspect=ratio;camera.fov=ratio<1?74:58;
    camera.far=spec.reach;camera.updateProjectionMatrix();
  }
  function set(h=hour,q=quality){
    const old=quality;hour=h;quality=q;
    const spec=qualities[q],style=times[h];
    uniforms.twilight.value=h===2?1:0;uniforms.amber.value=h===1?1:0;
    uniforms.upper.value.set(style.over);uniforms.mid.value.set(style.sky);
    uniforms.haze.value.set(style.haze);uniforms.cloud.value.set(style.cloud);
    uniforms.under.value.set(style.under);
    uniforms.sunDir.value.fromArray(style.dir).normalize();
    uniforms.windowTint.value.set(style.sky).lerp(uniforms.haze.value,.15);
    sun.color.set(style.key);sun.intensity=style.strength;
    ambient.color.set(style.skyLight);ambient.groundColor.set(style.bounce);
    ambient.intensity=style.hemi;
    renderer.toneMappingExposure=style.exposure;
    scene.fog.color.set(style.haze);
    scene.fog.density=style.air*(q===0?1.32:q===2?.9:1);
    scene.background=uniforms.haze.value;
    if(q!==old&&sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
    sun.castShadow=renderer.shadowMap.enabled=spec.shadow!==0;
    const r=spec.span;
    Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.mapSize.setScalar(spec.shadow||512);
    sun.shadow.normalBias=q===2?.026:.04;
    sun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;
    document.body.dataset.time=['day','sunset','night'][h];
    document.body.dataset.quality=String(q);
    resize();
    try{localStorage.setItem(store,JSON.stringify({hour,quality}))}catch{}
  }
  function update(player,room,ground,time,body,online){
    // Turning the camera does not move the sun. Reuse the last map for
    // a short interval during idle breathing, but keep every frame of
    // footsteps, jumps, stance changes and other players' movement.
    if(quality&&(online||body!==shadowBody||player.x!==shadowX||player.y!==shadowY||
        player.z!==shadowZ||ground!==shadowGround||player.crouch!==shadowCrouch||
        time-shadowTime>=(body?115:350)||renderer.shadowMap.needsUpdate)){
      renderer.shadowMap.needsUpdate=true;
      shadowTime=time;shadowBody=body;shadowX=player.x;shadowY=player.y;
      shadowZ=player.z;shadowGround=ground;shadowCrouch=player.crouch;
    }
    const style=times[hour],indoors=room&&!['outdoor','garden'].includes(room.kind),small=room?.kind==='dorm';
    const x=Math.round(player.x/10)*10,z=-Math.round(player.y/10)*10;
    sky.position.copy(camera.position);
    const sunAim=sun.target.position.set(x,ground,z);
    sun.position.copy(sunAim).addScaledVector(uniforms.sunDir.value,119);
    const night=hour===2;
    art.updateFloor(player,room,quality);
    const strength=indoors?(small?2.14:1.814):style.hemi;
    ambient.intensity=night&&indoors?1.19:strength;
    fill.color.set(indoors?0xffebcb:night?0xffe5c8:0xc9e4ff);
    fill.intensity=indoors?(small?1.75:5.7)*(night?1.64:1):night?1.56:0;
    fill.position.set(player.x+(small?0:1.4),ground+(small?2.35:3.05),-player.y+(small?.28:1.3));
    uniforms.clockPhase.value=time*.001;
  }
  set();
  return {update,set,resize,get time(){return hour},get quality(){return quality}};
}
