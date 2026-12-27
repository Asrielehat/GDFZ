import * as T from 'three';

// A light response specific to the character materials. This runs after the
// normal PBR pass so ambient light, moving cast shadows and time of day still
// affect the figure. The face has smooth halftones and a narrow warm terminator.
export function illustration(instance,style=1,outline=true){
  if(!style||!instance.rig)return;
  const meshes=[];
  instance.body.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
  const strokes=new Map();
  for(const mesh of meshes){
    const {name,material}=mesh;
    if(material.transparent||name==='Frames')continue;
    const skin=name==='Face'||name==='Limbs',hair=name==='Hair',eye=name==='Features';
    const closeCrop=!!mesh.userData.closeCrop,matte=!!mesh.userData.sculpted;
    const waves=!!mesh.userData.waves;
    const group=waves?'waves':closeCrop?'bristles':matte?'sculpted':hair?'hair':eye?'iris':skin?'skin':'fabric';
    const strength=style===1?(closeCrop?.798:matte?.584:.63):.94;
    material.customProgramCacheKey=()=>group+style+'-response';
    material.onBeforeCompile=shader=>{
      // Rest coordinates keep fine breakup glued to the animated surface.
      // The layout is spatial and generated. Fade it out below a pixel.
      if(closeCrop||matte){
        const varying='varying vec3 pigmentAt;\n';
        shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
          'pigmentAt=position;\n#include <begin_vertex>');
        shader.fragmentShader=varying+shader.fragmentShader;
      }
      const calc=`
        vec3 c0=diffuseColor.rgb;
        vec3 Vn=normalize(vViewPosition);
        float ndv=clamp(abs(dot(Vn,normal)),0.,1.);
        float rim=pow(1.-ndv,2.66);
        vec3 L=vec3(.2126,.7152,.0722);
        float relative=clamp(dot(outgoingLight,L)/max(.001,dot(c0,L)),0.,3.);
        float brightness=clamp(relative,.08,1.51);
        float denom=max(.065,relative);
        vec3 env=mix(vec3(1.),clamp(outgoingLight/(max(c0,vec3(.019))*denom),.54,1.48),.24);
        float under=smoothstep(.06,.63,brightness);
        float mid=smoothstep(${skin?'.437,.852':'.56,.76'},brightness);
        float direct=smoothstep(.89,1.04,brightness);
        vec3 lit;
        ${skin?`
        vec3 softness=mix(vec3(.587,.424,.501),vec3(.976,.891,.874),mid);
        lit=c0*env*mix(vec3(.029,.023,.076),softness,under);
        lit+=c0*vec3(.115,.113,.102)*direct+.016*vec3(1.,.76,.61)*mid;
        lit+=c0*rim*.11*mid;
        `:eye?`
        lit=c0*env*mix(.06,1.141,under);
        lit+=vec3(.013,.008,.009)*under;
        `:waves?`
        lit=c0*mix(.45,1.027,mid)*env*under;
        lit+=(vec3(.002,.002,.003)+.006*rim+.004*direct)*mid;
        `:closeCrop?`
        lit=c0*env*mix(.23,.965,mid)*under;
        lit+=vec3(.0034,.0031,.0031)*direct+.004*rim*mid;
        `:hair?`
        float lightBand=smoothstep(.8,1.07,relative)+.68*smoothstep(1.24,1.36,relative);
        lit=(c0*mix(.43,1.09,mid)*env+vec3(.005,.006,.012))*under;
        lit+=vec3(.009,.008,.014)*lightBand+.018*vec3(1.,.866,.835)*direct;
        lit+=vec3(.038,.036,.057)*rim*mid;
        lit+=.046*vec3(.296,.262,.502)*pow(max(.0,1.-abs(normal.y-.35)),36.)*mid;
        `:`
        lit=env*c0*mix(vec3(.022,.031,.048),mix(vec3(.637,.616,.721),vec3(.975,.997,1.04),mid),under);
        lit+=c0*.154*direct+vec3(.043,.062,.085)*rim*.52*under;
        `}
        outgoingLight=mix(outgoingLight,lit,${strength.toFixed(2)});
        ${closeCrop||matte?`
        vec3 domain=pigmentAt*${closeCrop?'vec3(1260.,792.,1260.)':'vec3(815.)'};
        vec3 cell=fract(floor(domain)*vec3(.1121,.1153,.1087));
        cell+=dot(cell,cell.yxz+31.14);
        float density=fract((cell.x+cell.y)*cell.z)-.5;
        float activeDetail=1.-smoothstep(.75,2.14,length(fwidth(domain)));
        outgoingLight*=1.+${closeCrop?'.261':'.029'}*density*activeDetail;
        `:''}
      `;
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',calc+'\n#include <opaque_fragment>');
    };
    // Back-facing hulls share the skinned geometry; only the extrusion is new.
    // Lengths are in metres and do not change with camera orbit or animation.
    if(!outline||eye||closeCrop||waves||mesh.parent?.isLOD)continue;
    const nameKey=skin?'skin':hair?'hair':'other';
    if(!strokes.has(nameKey)){
      const mat=new T.MeshBasicMaterial({color:skin?0x91574d:hair?0x241c32:0x4b455b,
        side:T.BackSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2});
      mat.name='Contour '+nameKey;
      mat.customProgramCacheKey=()=>nameKey+'-ink'+style;
      const size=(skin?.00064:hair?.00084:.00081)*(style===1?.74:1);
      mat.onBeforeCompile=shader=>{
        shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
          'transformed+=normalize(objectNormal)*'+size.toFixed(7)+';\n#include <project_vertex>');
      };
      strokes.set(nameKey,mat);
    }
    const ink=mesh.clone(false);
    ink.name='Contour';ink.material=strokes.get(nameKey);
    ink.castShadow=ink.receiveShadow=false;
    if(mesh.morphTargetInfluences)ink.morphTargetInfluences=mesh.morphTargetInfluences;
    mesh.parent.add(ink);
  }
}
