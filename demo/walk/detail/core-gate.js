import {frame,pi,tau,cos,sin,matt as M,noise,wedge,bush,schoolLamp} from './core-parts.js';

const flagstone='wall:#984531',claret='wall:#963842',salmon='wall:#ab5249';
const copper='metal:#aa955e',seam='metal:#cebdb1',dark='metal:#4c5358';
const plate=['metal:#6d8386','metal:#8c9790','metal:#708181','metal:#96948a'];
const gateY=-65.6;

// The west pylon consists of two offset sloping blades, behind the panel
// carrying the original extruded lettering. The two pieces intentionally
// have different caps. The lower wall turns back towards the gate.
function stoneWall(k){
  const f=frame(k,0,gateY),{box,sign,hit,beam,solid}=f;
  const panels=[
    [-38.5,-26.3,.12,4.8,2.95,2.95,flagstone],
    [-26.3,-16.6,.12,4.80,2.95,3.50,flagstone],
    [-16.6,-11.55,.12,4.8,3.50,3.50,flagstone],
    [-17.15,-15.62,.34,5.50,13.14,13.14,salmon],
    [-15.62,-13.6,.34,5.50,13.14,12.37,salmon],
    [-13.6,-12.31,.34,5.50,12.37,13.43,claret],
    [-12.31,-10.91,.34,5.50,13.43,13.43,claret],
    [-16.22,-13.22,-2.625,.485,11.43,12.86,claret],
    [-13.22,-11.71,-2.625,.485,12.86,12.86,claret]
  ];
  for(const [x0,x1,y,d,l,r,mat] of panels){
    wedge(f,mat,x0,x1,y,d,0,l,r);
    const Y=y-d/2-.011;
    beam(seam,[x0,Y,l-.063],[x1,Y,r-.063],.017,5);
    const n=Math.round((x1-x0)/1.53)||1;
    for(let j=0;j<n;j++){
      const x=x0+j*(x1-x0)/n,h=l+j*(r-l)/n;
      box(seam,x+.028,Y,h*.5,.025,.021,h);
    }
  }
  // A cladding panel at the front of the masonry is independent of the
  // load-bearing wall. Its seams stop at the folded joint, not mid-air.
  const lip=-2.924;
  for(const [x0,x1,z0,z1] of [[-38.5,-26.3,2.95,2.95],[-26.3,-16.6,2.95,3.50],[-16.6,-11.52,3.50,3.50]]){
    wedge(f,flagstone,x0,x1,lip+.05,.12,0,z0,z1);
    const n=Math.round((x1-x0)/1.5);
    for(let j=0;j<n;j++){
      const h=z0+(z1-z0)*j/n;
      box(seam,x0+j*(x1-x0)/n,lip-.018,h/2,.019,.012,h);
    }
    for(const h of [.84,2.5])box(seam,(x0+x1)/2,lip-.02,h,x1-x0,.013,.019);
  }
  for(let i=0;i<8;i++){
    const h=1.55*i+.63;
    for(const [x,w,d] of [[-14,4.45,-2.886],[-11.3,.79,-2.426],[-16.71,.91,-2.426]]){
      if(h<11.48)box(seam,x,d,h,w,.017,.023);
    }
    box(seam,-10.898,.34,h,.018,5.53,.023);
  }
  for(const x of [-13.22,-14.72])box(seam,x,-2.891,8.03,.022,.013,7.78);
  for(const y of [-2.38,-1.04,.33,1.73,3.06])box(seam,-10.898,y,6.66,.014,.02,13.32);
  for(const [x,y,z,w,d,h] of [[-27.84,-.255,1.93,21.32,5.41,3.86],[-14.03,.08,6.5,6.29,6.06,13]]){
    hit(x,y,z,w,d,h);
  }
  // Honour plaques are represented by coloured metal and engraved strokes.
  // The unreadable names on them are deliberately not transcribed.
  for(let j=0;j<10;j++)for(let row=0;row<3;row++){
    const x=-12.76-j*1.093,z=1.643+row*.599;
    const color=plate[(j+3*row)%plate.length];
    box(0x55382d,x,-2.983,z,1.08,.048,.605);
    box(color,x,-3.022,z,1.036,.033,.556);
    box(j%4===0?0x8c493a:0x344752,x,-3.042,z-.061,.71,.012,.057);
    if((j+row)%5===0)f.cyl(copper,x,-3.05,z+.14,.062,.087,7);
    else box(j%2===0?copper:M.ink,x,-3.042,z+.11,.42,.01,.031);
  }
  box(0xdacbbc,-10.833,.29,5.58,.136,5.29,2.5);
  box(0xa5222c,-10.74,.29,5.58,.081,5.2,2.4);
  sign('传承红色基因   培育时代新人',-10.686,.29,5.61,4.9,.495,pi/2,'#ffd487');
  const panel=f.child(-10.678,.29,5.58,pi/2);
  for(let j=0;j<12;j++){
    const x=j*.42-2.52,h=t=>-.854+.105*Math.sin(t*1.571);
    panel.quad(j<8?0xd39445:0xe6a753,[x,0,-1.085],[x+.42,0,-1.085],[x+.42,0,h(x+.42)],[x,0,h(x)]);
  }
  for(const z of [4.45,6.70])box(copper,-10.688,.3,z,.034,5.15,.054);
  box(0x602b27,-10.74,.2,2.53,.56,2.01,.17);
  for(const y of [-.27,.67]){
    box(M.rail,-10.893,y,1.2,.07,.94,2.4);
    box(M.ink,-10.81,y,1.2,.062,.86,2.32);
    box(M.metal,-10.763,y,1.24,.034,.55,.046);
  }
  solid('tile:#916354',-24.36,-3.78,.459,16.1,1.2,.87);
  box(M.stone,-24.36,-3.78,.936,16.25,1.26,.092);
  bush(f,-24.36,-3.76,.977,15.99,1.16,.72,24);
  hit(-24.36,-3.78,1.241,16.06,1.15,.65);
  for(let j=0;j<3;j++){
    const x=-14.94+j*.92;
    solid(0x92665b,x,-3.82,.402-j*.048,.95,1.11,.8-j*.096);
    bush(f,x,-3.82,.8-j*.096,.91,.92,.63-j*.04,j+122);
  }
}

function booth(k){
  const f=frame(k,15,gateY),{box,hit,beam,glass,sign}=f;
  // Low stone enclosure with metal awning, separate panes, burglar bars
  // and worktops visible through the glass.
  box(M.stone,0,0,.078,10.2,6.2,.154);
  box(flagstone,0,0,.553,10,6,1.106);
  box(M.soffit,0,0,3.485,10.39,6.39,.195);
  for(const s of [-1,1]){
    for(const x of [-4.65,-2.19,.28,3,4.73])box(flagstone,x,2.89*s,2.22,x===3?1.1:.49,.34,2.48);
    for(const y of [-2.7,-1,.9,2.69])box(flagstone,4.82*s,y,2.24,.36,.39,2.45);
    glass(0,s*2.953,2.225,9.89,.045,2.32);
    glass(s*4.942,0,2.25,.046,5.79,2.32);
    for(let j=0;j<31;j++){
      const x=(j-15)*.317;
      box(M.metal,x,s*3.015,2.25,j%4===0?.055:.025,.047,2.32);
    }
    for(let j=0;j<14;j++)box(M.metal,s*5.024,(j-6.5)*.403,2.25,.047,j%3===0?.055:.025,2.32);
    for(const z of [1.12,1.68,2.83,3.34]){
      box(M.metal,0,s*3.027,z,9.96,.06,.05);
      box(M.metal,s*5.025,0,z,.06,5.97,.049);
    }
    for(const x of [-4.45,-2.79,-1.08,.82,2.95,4.68]){
      box(seam,x,s*3.017,.526,.024,.021,1.05);
      box(seam,x,s*3.18,4.24,.019,.023,1.44);
    }
  }
  box(flagstone,-1.2,3.002,2.24,6.6,.085,2.38);
  box(0x4d4741,-2.94,-2.34,1.13,3.79,.92,.12);
  box(0xe4e1d8,-2.94,-2.34,1.071,3.91,.96,.066);
  for(const x of [-4,-2.33]){
    box(dark,x,-2.34,1.39,.084,.1,.46);
    box(M.dark,x,-2.36,1.60,.76,.105,.51);
    box(0x506474,x,-2.293,1.60,.7,.015,.449);
    box(M.ink,x,-1.4,1.04,.54,.133,.56);
  }
  for(const y of [-1.9,1.9])box(M.lamp,0,y,3.36,5.6,.13,.046);
  for(let i=0;i<3;i++){
    const z=3.56+i*.549;
    box(salmon,0,0,z+.277,10.34,6.33,.551);
    box(seam,0,-3.174,z,10.36,.035,.02);
  }
  box(M.stone,0,0,5.243,10.36,6.368,.074);
  // Projecting west-facing, lightweight roof. All posts are outside the drive.
  box(0xadb4af,-5.98,.11,3.425,2.79,6.57,.091);
  for(const y of [-3.12,-.94,1.13,3.31]){
    box(M.rail,-6.04,y,3.362,2.83,.063,.084);
    if(Math.abs(y)>2)f.solid(M.rail,-7.31,y,1.70,.076,.076,3.40);
  }
  box(0x3b4546,-7.32,.11,3.407,.087,6.58,.127);
  for(const y of [-2.89,2.44])box(M.lamp,-6.08,y,3.29,.73,.116,.059);
  box(0x235691,3,-3.245,2.58,1,.145,.73);
  sign('国医西路',3,-3.33,2.814,.81,.159);
  hit(0,0,2.61,10.12,6.2,5.23);
  hit(-5.95,.11,3.416,2.88,6.58,.192);
  for(let i=0;i<3;i++){
    const x=-3.51+i*1.41;
    f.solid(0x946358,x,-3.91,.38,1.43,1.21,.74);
    bush(f,x,-3.91,.742,1.25,1,.73+i*.09,13-i);
  }
  for(const s of [-1,1]){
    box(M.metal,s*4.89,-3.18,3.235,.32,.42,.08);
    box(dark,s*4.89,-3.32,3.14,.28,.147,.145);
  }
}

function foldingGate(k){
  const f=frame(k,0,gateY),{box,beam,cyl,hit}=f;
  for(const s of [-1,1]){
    const x0=s>0?6.2:-7.13,step=.295;
    const n=s>0?10:12;
    for(let j=0;j<=n;j++){
      const x=x0+j*step*s;
      for(const y of [-.21,.21]){
        box(M.metal,x,y,.896,.047,.062,1.53);
        box(dark,x,y,1.67,.1,.076,.12);
        if(j<n)for(const h of [0,1]){
          beam(j%2?M.rail:M.metal,[x,y,1.32-h*1.101],[x+step*s,y, .219+h*1.101],.035,5);
        }
      }
      box(M.metal,x,0,1.731,.089,.494,.072);
      if(j%2===0)box(dark,x,0,.184,.17,.56,.177);
    }
    box(dark,x0,0,.858,.38,.77,1.61);
    box(M.metal,x0,-.394,1.4,.26,.048,.448);
    box(0xd14236,x0,-.423,.958,.246,.035,.257);
    hit(x0+s*n*step/2,0,.856,.45+n*step,.72,1.78);
    for(let j=0;j<5;j++){
      const x=s*(6.25+j*1.046);
      cyl(0x4f5356,x,-5,.137,.23,.11,8,.178);
      cyl(0xf2ebe0,x,-5,.517,.13,.676,8,.079);
      for(const [z,r] of [[.347,.12],[.598,.103],[.79,.087]])cyl(0xc42530,x,-5,z,r,.10,8,r-.006);
      hit(x,-5,.47,.22,.22,.79,0,2);
    }
  }
}

export function entrance(k){
  k.remove(/^(?:门楼与门房|红石门楼分格与铭牌|步道石板与铺装|广场景观设施)/);
  k.shift(/^门柱校名/,0,3.4,0);
  k.shift(/^国医西路门牌/,0,3.56,-.096);
  k.removeSurfaces(1023,1032);
  k.removeSurfaces(1630,2329);
  k.removeSurfaces(2332,2577);
  k.removeVolumes(365,418);
  stoneWall(k);booth(k);foldingGate(k);
  const f=frame(k);
  // A slightly crowned, jointed stone walkway over the old roadbed.
  f.slab('tile:#dad6cc',0,-48.3,.112,27.58,50.16,.098);
  for(const x of [-13.31,-12.97,12.97,13.31])f.box(0x985349,x,-48.53,.12,.184,49.7,.012);
  for(let j=0;j<23;j++)f.box(0xb9b4aa,0,-25.41-j*2.135,.119,25.71,.024,.012);
  for(let j=0;j<15;j++)f.box(0xb9b4aa,(j-7)*1.746,-48.28,.119,.02,50.05,.01);
  for(const s of [-1,1]){
    for(const y of [-59,-46,-33]){
      schoolLamp(f,s*13.54,y,s);
      f.solid('tile:#a58474',s*16.84,y+2.82,.28,3.3,12.11,.56);
      f.box(M.stone,s*16.84,y+2.82,.587,3.38,12.22,.096);
      bush(f,s*16.84,y+2.82,.62,11.9,2.93,.81,Math.floor(-y*s),pi/2);
      f.hit(s*16.84,y+2.82,.921,3.22,12.06,.93);
    }
    const lamp=f.child(s*11.65,-59.74,0,0);
    lamp.solid(M.rail,0,0,1.71,.071,.071,3.42);
    lamp.box(0xe2ae30,0,0,2.28,.79,.093,1.24);
    lamp.sign('限速',0,-.058,2.62,.48,.224,0,'#282722');
    lamp.sign('5',0,-.058,2.18,.39,.442,0,'#27271f');
    lamp.sign('km/h',0,-.058,1.822,.463,.157,0,'#2e2d24');
  }
}
