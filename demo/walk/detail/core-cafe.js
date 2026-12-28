import {cafeInterior} from './core-cafe-interior.js';
import {frame,pi,tau,sin,cos,matt as M,bush,noise} from './core-parts.js';

const tableTop='wood:#cfa06e',floor=.182;
// Counter, warm yellow lounge chairs and hanging discs come from the
// interior photo. The two-tier parasol and rattan shell are separate forms.
const canvas=0xae2d4a,wicker=0x43382e;
function parasol(f,colour){
  const {box,cyl,beam,hit,tri}=f;
  cyl(M.ink,0,0,1.654,.034,3.274,8);
  cyl(0xca9a70,0,0,3.26,.051,.148,8);
  const point=(a,r,h)=>[r*cos(a),r*sin(a),h];
  for(let j=0;j<8;j++){
    const a=j*pi/4,b=a+pi/4,p=point(a,1.546,2.417),q=point(b,1.546,2.417);
    const u=point(a,.261,3.018),v=point(b,.261,3.018);
    f.quad(j%2?colour:0x9e2b48,u,p,q,v);
    tri(0x8d2a41,p,q,point((a+b)*.5,1.424,2.347));
    tri(j%2?canvas:colour,[0,0,3.267],point(a,.44,3.081),point(b,.44,3.081));
    beam(0x473b3e,[0,0,2.986],p,.019,5);
    beam(0x443637,[0,0,2.216],point(a,.567,2.774),.018,6);
  }
  cyl(0x544537,0,0,.78,.649,.079,18);
  cyl(M.dark,0,0,.36,.078,.764,8);
  cyl(M.dark,0,0,.047,.383,.081,10);
  hit(0,0,1.527,.152,.148,3.046);
  hit(0,0,.419,1.237,1.22,.838,0,2);
  for(let i=0;i<4;i++){
    const a=i*pi/2;
    const g=f.child(1.012*sin(a),1.012*cos(a),0,-a);
    const mat=i===1?0x9c815e:wicker;
    g.cyl(mat,0,0,.457,.255,.067,10);
    const back=(t,h)=>[.254*sin(t)*(1+h*.19),.242*cos(t)*(1+h*.264),.452+h*(.243+.181*cos(t))];
    for(let j=0;j<9;j++){
      const l=-1.711+j*.381,r=l+.381;
      g.quad(mat,back(l,0),back(r,0),back(r,1),back(l,1));
      g.beam(i===1?0xa27952:0x67594c,back(l,1),back(r,1),.013,5);
    }
    for(const u of [-1,1])for(const v of [-1,1]){
      g.beam(M.dark,[u*.211,v*.221,.027],[u*.158,v*.167,.437],.019,5);
    }
    g.hit(0,0,.452,.486,.496,.898,0,2);
  }
  for(const x of [-.416,.416]){
    cyl(M.white,x,0,.843,.124,.028,10);
    cyl(M.pale,x,0,.921,.069,.143,12,.095);
    cyl(M.oak,x,0,.992,.079,.012,12);
  }
}

// The dated 2023 homecoming map places the café on the east end of
// Teaching Block 2. Local north points towards the central campus axis.
export function cafe(k){
  const f=frame(k,-54,23.166,floor,-pi/2),{box,hit,sign,solid,slab,beam,glass}=f;
  slab(tableTop,0,3.076,.001,11.117,6.257,.184);
  for(let j=0;j<19;j++)box(0x966246,0,.352+j*.309,.005,11.098,.014,.011);
  for(const s of [-1,1]){
    const u=3.365*s;
    glass(u,.047,1.61,3.971,.081,3.21);
    hit(u,.047,1.61,3.971,.124,3.21);
    for(const z of [.195,2.498,3.164])box(M.dark,u,.045,z,4.112,.182,.094);
    for(let n=0;n<=3;n++)box(M.dark,u+(n-1.5)*1.302,.042,1.648,.087,.147,3.293);
    solid('tile:#a16148',u,.748,.269,3.844,.556,.541);
    bush(f,u,.746,.549,3.667,.523,.347,s);
  }
  box('wood:#76452c',0,.225,3.584,11.616,.537,1.307);
  for(let j=0;j<83;j++)box('wood:#dbb37b',(j-41)*.139,.549,3.584,.075,.206,1.333);
  box(M.dark,0,.342,2.933,11.671,.798,.12);
  beam('metal:#d6b574',[2.852,.699,3.564],[2.852,.763,3.564],.488,18);
  beam(0x884136,[2.852,.765,3.564],[2.852,.792,3.564],.429,18);
  sign('附',2.852,.811,3.559,.529,.536,pi,'#fff1cc');
  sign('附 · 时 光',.092,.699,3.559,3.928,.77,pi,'#fff7e8');
  for(const t of [-4.192,-2.053,0,2.053,4.192])box(M.lamp,t,.458,2.842,.346,.148,.054);
  cafeInterior(f);
  for(const s of [-1,1]){
    parasol(f.child(3.343*s,3.528),s>0?0xaa2d5c:0x922145);
    const g=f.child(s>0?1.52:-5.376,5.936);
    for(let j=0;j<4;j++){
      const u=j*1.288;
      g.box(0x9b5038,u,0,.489,.126,.129,.982);
      g.box(0xd1a275,u,0,.981,.161,.162,.062);
      if(j===3)break;
      g.box(0xc77f57,u+.644,0,.848,1.288,.115,.104);
      for(const t of [0,1])g.beam(0xb65b42,[u,0,.154+t*.701],[u+1.288,0,.855-t*.701],.049,5);
    }
    g.hit(1.932,0,.486,3.926,.139,.972);
    for(const y of [1.9,3.352,4.805]){
      const u=5.388*s;
      box(0x9b5038,u,y,.466,.118,.119,.93);
      if(y<4.6){
        box(0xc67e5b,u,y+.724,.838,.106,1.448,.102);
        for(const t of [0,1])beam(0xbb6145,[u,y,.188+t*.636],[u,y+1.448,.824-t*.636],.038,5);
      }
    }
    hit(5.388*s,3.356,.465,.132,2.926,.93);
    solid('tile:#a06c63',s*5.013,5.411,.285,.884,.823,.576);
    bush(f,s*5.013,5.411,.566,.851,.752,.486,s);
  }
  // Leafy pocket garden inspired by the orange punched-metal benches in
  // the school's own 2023 press image. Leave the pedestrian path clear.
  const p=frame(k,-60.929,36.168);
  p.slab('tile:#d1c9bc',0,0,.124,14.88,6.621,.113);
  for(const s of [-1,1]){
    p.solid(M.stone,s*6.961,0,.384,.82,6.323,.573);
    bush(p,s*6.961,0,.676,5.993,.804,.591,s,pi/2);
    for(const t of [-1,1]){
      const u=3.49*s,v=1.612*t;
      p.solid('metal:#d5632a',u,v,.879,1.757,.852,.146,0,2);
      for(const q of [-1,1]){
        p.box(0xc86539,u+.529*q,v,.468,.136,.551,.743);
        p.box(M.base,u+.529*q,v,.159,.45,.659,.06);
        p.solid(0xe57436,u,v+q*.804,.414,1.762,.432,.579,0,2);
        for(let j=0;j<6;j++)p.box(0x984431,u-.649+j*.261,v+q*.804,.708,.027,.381,.016);
      }
      for(let j=0;j<8;j++)p.box(0x9c482c,u-.749+j*.218,v,.958,.028,.78,.018);
    }
  }
  k.zone('附·时光露台',-50.88,23.166,6.276,11.114,[floor]);
  k.stop('附·时光露台',-49.594,23.66,-1.825,floor,.163);
}
