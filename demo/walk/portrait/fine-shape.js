import {smooth,bell} from './surface.js';

// Deform the skin *and* its colour/detail meshes in the same local frame.
// Morph arrays store relative offsets. Map their endpoints independently so
// a smile and each camera-dependent lip correction stay anchored to the face.
export function refineFeatures(face,features,p){
  const {noseWidth=0,noseDepth=0,mouthWidth=0,lipVolume=0,mouthLevel=0}=p;
  if(!(noseWidth||noseDepth||mouthWidth||lipVolume||mouthLevel))return;
  const legacy=!face.sideLandmarks;
  const [nose,lip]=face.sideLandmarks||[1588,[1562,1548,1559][p.design??1]-(p.face===1?7:0)];
  const nasalScale=p.face>=3?.713:1;
  const offset=(x,y,z)=>{
    const a=Math.abs(x),nm=y-nose,lm=y-lip;
    const front=smooth(79,118,z);
    const band=smooth(34,14,Math.abs(lm));
    const mouth=front*smooth(97,48,a)*band;
    const bridge=front*smooth(63,27,a)*smooth(-28,-11,nm)*smooth(43,14,nm);
    // The alae broaden at the foot of the nose. Leave the orbital rim and
    // the bridge of the glasses where the modeller placed them.
    const wing=bridge*(1-.63*smooth(0,21,nm));
    const centre=bell(x,legacy?17:22)*bell(nm-.5,legacy?12:17);
    const tip=bridge*(.94*centre+.113*bell(nm,11));
    const width=.018*mouthWidth*mouth+.021*noseWidth*wing;
    return [x*(1+width),y+mouth*(.452*mouthLevel+lm*lipVolume*.021),
      z+tip*nasalScale*.843*noseDepth+mouth*.14*lipVolume*bell(x,34)*bell(lm,11)];
  };
  for(const part of [face,features]){
    const a=part.p,shapes=Object.values(part.shapes||{});
    for(let i=0;i<a.length;i+=3){
      const x=a[i]*1000,y=a[i+1]*1000,z=a[i+2]*1000;
      if(z<=79||Math.abs(x)>=98||y<lip-35||y>nose+44)continue;
      const q=offset(x,y,z);
      for(const m of shapes){
        if(!m[i]&&!m[i+1]&&!m[i+2])continue;
        const t=offset(x+1000*(m[i]||0),y+1000*(m[i+1]||0),z+1000*(m[i+2]||0));
        for(let j=0;j<3;j++)m[i+j]=.001*(t[j]-q[j]);
      }
      for(let j=0;j<3;j++)a[i+j]=.001*q[j];
    }
  }
  if(face.sideLandmarks)face.sideLandmarks[1]+=mouthLevel*.452;
}
