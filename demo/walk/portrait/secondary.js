import {BufferAttribute} from 'three';
import {mix,smooth,clamp,bell} from './surface.js';

// These are additive bind-space offsets on the existing skin. No extra
// joints or draw calls are needed, and exported clips use the same curves.
function morphs(mesh,names){
  const geometry=mesh.geometry;
  const shapes=names.map(name=>{
    const array=new Float32Array(geometry.attributes.position.array.length);
    const target=new BufferAttribute(array,3);target.name=name;
    return target;
  });
  geometry.morphTargetsRelative=true;
  geometry.morphAttributes.position=shapes;
  mesh.updateMorphTargets();
  return shapes;
}

function fingers(mesh,fit,rig){
  const {position,skinIndex}=mesh.geometry.attributes;
  const [grip]=morphs(mesh,['Grip']);
  const unit=fit.scale;
  const handL=rig.ids.get('HandL'),handR=rig.ids.get('HandR');
  for(let i=0;i<position.count;i++){
    let joint=skinIndex.getX(i);
    if(joint!==handL&&joint!==handR)joint=skinIndex.getY(i);
    if(joint!==handL&&joint!==handR)continue;
    const s=joint===handL?1:-1;
    const hand=s===1?rig.rest.HandL:rig.rest.HandR;
    const x=(position.getX(i)-hand.x)*s/unit;
    const y=(position.getY(i)-hand.y)/unit;
    const z=(position.getZ(i)-hand.z)/unit;
    const tip=smooth(-.067,-.139,y);
    const thumb=smooth(.033,.052,z)*smooth(-.01,-.036,x)*smooth(-.119,-.088,y);
    // Each finger has a different length and therefore a different arc.
    const a=tip*(1.03-.69*thumb);
    const c=Math.cos(a)-1,d=Math.sin(a);
    const deltaX=c*(x+.019)+d*(y+.078)-.012*thumb;
    const deltaY=c*(y+.078)-d*(x+.019)+.003*thumb;
    const deltaZ=-.009*thumb-.047*tip*z;
    grip.setXYZ(i,deltaX*unit*s,deltaY*unit,deltaZ*unit);
  }
  const weights=mesh.morphTargetInfluences;
  return ({stride,run,low,gather,phase})=>{
    const tension=stride*(.155+.062*Math.sin(2*phase-.4)**2)+.754*run;
    weights[0]=clamp(mix(mix(tension,.108+.08*stride,low),.39,gather));
  };
}

function hair(mesh,fit){
  const cut=fit.haircut;
  if(![3,7,9,10,11,12,13].includes(cut))return;
  const pony=cut===3||cut===11;
  const braid=cut===10,side=cut===9;
  const {position}=mesh.geometry.attributes;
  const [trail,left,right,settle]=morphs(mesh,['Trail','SwayL','SwayR','Settle']);
  const unit=fit.scale;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i)/unit,y=position.getY(i)/unit,z=position.getZ(i)/unit;
    const front=z>0;
    const loose=front?(braid||side?1:.67):1;
    const top=front?1.519:pony?1.684:1.483;
    const tip=front?(side?1.225:1.14):cut===3?1.204:cut===12?1.26:1.034;
    const fall=smooth(top,tip,y);
    if(y>1.631)continue;
    const edge=smooth(.046,.12,Math.abs(x));
    const rear=!front&&!side&&!braid?smooth(-.012,-.056,z):0;
    const curtain=!pony?edge*rear:0;
    const pack=fit.backpack?rear*smooth(-.082,-.168,z):0;
    const backClearance=.018*curtain*bell(y-1.498,.075)+
      (cut===11?.059*pack*bell(y-1.489,.093):.077*pack*bell(y-1.449,.084));
    const sideClearance=side&&front?smooth(.107,.174,x)*bell(y-1.407,.109):0;
    const stand=front&&!side?.013*bell(y-1.37,.13):
      -(fit.flap?.055:.022)*pack*bell(y-1.411,.09);
    if(stand)position.setZ(i,(z+stand)*unit);
    // Front locks fall over the collar, loose hair falls behind the jacket.
    // A central pack limits forward movement at the bottom of a long cut.
    const amount=fall*unit*loose;
    const depth=front?(side?.068:.039):pony?-.148:-.074;
    const up=front?.013:pony?.068:.022;
    const swing=amount*(front?.025:pony?.064:.031);
    const turn=front?x*.027:x*.071;
    const droop=front?(side?.072:.064):fit.backpack?.004:pony?.059:.009;
    // The centre of a curtain already lies farther from the spine than
    // its side edges. Ease it down over the pack to round the crest.
    const crown=pack*(pony?.54:smooth(-.216,-.313,z));
    const wrap=crown*((fit.flap?.069:.057)*bell(y-1.4,.096)+.014*bell(y-1.169,.19));
    const sink=crown*(pony?.012*bell(y-1.446,.106):
      .012*bell(y-1.385,.078)-.019*bell(y-1.512,.061));
    const bend=pony?0:pack*smooth(-.225,-.299,z)*bell(y-1.392,.079);
    const tuck=curtain*bell(y-1.337,.128)*unit;
    trail.setXYZ(i,side?-.041*amount:-Math.sign(x)*.018*tuck,up*amount,depth*amount-.017*tuck);
    left.setXYZ(i,swing,amount*turn*.7,amount*turn);
    right.setXYZ(i,-swing,-amount*turn*.7,-amount*turn);
    settle.setXYZ(i,side?-.045*amount-.022*sideClearance*unit:0,-.014*amount-(sink+.038*bend)*unit,
      droop*amount+(.068*sideClearance-backClearance+wrap+.009*bend)*unit);
  }
  const weights=mesh.morphTargetInfluences;
  return ({stride,run,low,gather,phase,breath,impact})=>{
    const drive=stride*(.275+.636*run);
    const sway=Math.sin(phase-.972)*(stride*.35+run*.48)+.042*breath;
    const flutter=.862+.138*Math.sin(2*phase-1.136);
    weights[0]=clamp((drive*flutter+.71*gather+.19*impact)*(1-.74*low));
    weights[1]=Math.max(0,sway);
    weights[2]=Math.max(0,-sway);
    weights[3]=low;
  };
}

export function secondary(mesh,fit,rig){
  if(mesh.name==='Hair')return hair(mesh,fit);
  if(mesh.name==='Limbs')return fingers(mesh,fit,rig);
}
