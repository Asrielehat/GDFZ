import {pi,sin,cos,noise} from './core-parts.js';

// School gallery 215 shows the offset shelves, timber colour and student pots.
// The gallery does not identify the room. Their display in the ground-floor
// studio, its total span and the two outer bays are an interpretation.
const deck=[.46,.829,1.183,1.531,1.877,2.226];
const timber='wood:#b5582c',edge='wood:#d96b37',rim=0xf5a25d,shade=0x79371f;
const ochre=0xdfad54,cream=0xf4e5c7,ink=0x343935,clay=0xb97b4c,ash=0x807567;
const jade=0x7dbbae,sea=0x389684,teal=0x257b82,indigo=0x295689,red=0xa54733;
const tau=2*pi;

// Profiles are height/radius pairs. Reuse the taper ratios across vessels so
// the renderer can instance the rings. The first and last rows define foot
// and mouth. Narrow bands share the exact slope of the section under them.
const forms={
  jar:[[0,.68],[.09,.78],[.34,1],[.54,.975],[.75,.738],[.93,.68],[1,.744]],
  bud:[[0,.68],[.09,.81],[.37,1],[.56,.936],[.76,.638],[.914,.27],[1,.244]],
  flask:[[0,.71],[.12,.892],[.338,1],[.486,.94],[.664,.63],[.773,.21],[.96,.174],[1,.2]],
  cone:[[0,.856],[.142,1],[.415,.787],[.7,.355],[.81,.285],[.937,.36],[1,.463]],
  trumpet:[[0,.719],[.164,.897],[.308,1],[.492,.79],[.67,.435],[.832,.384],[.945,.907],[1,.951]],
  saucer:[[0,.44],[.164,.486],[.446,.803],[.934,1],[1,.989]],
  cup:[[0,.701],[.12,.79],[.814,1],[1,.987]],
  bell:[[0,1],[.198,.955],[.374,.793],[.516,.48],[.562,.237],[.951,.197],[1,.236]]
};
function vessel(g,form,h,r,colour,lip=colour,foot=colour){
  const list=forms[form],{cyl,oval,beam}=g;
  const last=list.length-1,n=12;
  const bowl=form==='saucer'||(form==='cup'&&h>.09);
  function radius(z){
    if(bowl&&z>list[last-2][0]){
      const [lo,a]=list[last-2];
      return r*(a+(list[last][1]-a)*(z-lo)/(1-lo));
    }
    for(let i=1;i<list.length;i++){
      const [a,u]=list[i-1],[b,v]=list[i];
      if(z<=b)return r*(u+(v-u)*(z-a)/(b-a));
    }
    return r*list[last][1];
  }
  function segment(dye,lo,hi){
    cyl(dye,0,0,h*(lo+hi)/2,radius(lo),h*(hi-lo),n,radius(hi));
  }
  for(let j=1;j<(bowl?last-1:list.length);j++){
    segment(j===last?lip:j===1?foot:colour,list[j-1][0],list[j][0]);
  }
  const opening=radius(1);
  if(bowl){
    // An open, sloping interior and turned-over edge. A solid cylinder cap
    // would read as a flat dark disc from a standing visitor's viewpoint.
    const [lo]=list[last-2],bottom=radius(lo);
    const ring=(i,R,z)=>[R*sin(tau*i/n),R*cos(tau*i/n),h*z];
    for(let i=0;i<n;i++){
      const j=i+1,U=ring(i,bottom,lo),V=ring(j,bottom,lo);
      const A=ring(i,opening,1),B=ring(j,opening,1);
      const C=ring(i,opening*.888,1),D=ring(j,opening*.888,1);
      g.quad(colour,U,A,B,V);
      g.quad(lip,A,C,D,B);
      g.quad(0xceba96,C,ring(i,bottom*.864,lo),ring(j,bottom*.864,lo),D);
    }
    cyl(0xad916b,0,0,lo*h+.0008,bottom*.87,.0016,n);
  }else cyl(0x563c2f,0,0,h+.001,opening*.72,.002,n);
  // Reuse a straight-sided ring for the tiny raised wheel marks.
  const band=(z,dye,width=.018)=>{
    const R=Math.max(radius(z-width/2),radius(z+width/2))+.0012;
    cyl(dye,0,0,h*z,R,h*width,n);
  };
  // The front of the cabinet points along local +Y.
  function point(z,a,extra=0){
    const face=Math.floor(a*n/tau)+.5;
    const R=radius(z)*cos(pi/n)/cos(a-face*tau/n)+extra;
    return [R*sin(a),R*cos(a),h*z];
  }
  function handle(s=1,size=.092){
    const p=[[.88,.6],[1.16,.756],[1.368,.801],[1.481,.75],
      [1.49,.635],[1.372,.535],[1.17,.456],[.9,.375]];
    for(let j=1;j<p.length;j++){
      const at=([x,z])=>[s*x*r,.022*r,z*h];
      beam(foot,at(p[j-1]),at(p[j]),size*r,7);
    }
  }
  function streak(a,lo,hi,dye,width=.002){
    const count=6;
    const at=i=>point(lo+(hi-lo)*i/count,a+.031*sin(2.1*i),.0003);
    for(let i=0;i<count;i++)beam(dye,at(i),at(i+1),width,5);
  }
  function dot(z,a,dye,scale=.086){
    const p=point(z,a,-.001);
    oval(dye,...p,r*scale,r*scale*.55,r*scale*1.11);
  }
  return {band,handle,streak,dot,point};
}

function joinery(f){
  const {box}=f;
  // The same continuous wall-sized blocker as the other art shelves is kept
  // in east-studios. Nothing here needs its own body or alters the corridor.
  const half=5.862,T=.024;
  const upright=(x,start,end)=>{
    const z0=deck[start],z1=deck[end]-(end===5?0:T);
    const z=(z0+z1)/2;
    box(timber,x,.014,z,T,.496,z1-z0);
    box(edge,x,.268,z,T,.012,z1-z0);
  };
  const shelf=(a,b,k)=>{
    const x=(a+b)/2,w=Math.abs(b-a)-T,z=deck[k];
    box(timber,x,.014,z-T*.5,w,.496,T);
    box(edge,x,.268,z-T*.5,w,.012,T);
    box(rim,x,.275,z-.003,w,.002,.004);
  };
  // Recessed toe kick, cupboard doors, moulded crown and exposed board edges.
  box(shade,0,-.009,.039,11.616,.487,.078);
  box(shade,0,-.01,.247,11.74,.508,.338);
  box(timber,0,.001,.438,11.786,.556,.044);
  box(edge,0,.278,.438,11.788,.014,.044);
  box(timber,0,.001,2.251,11.786,.555,.05);
  box(edge,0,.278,2.25,11.788,.014,.05);
  box(rim,0,.286,2.233,11.788,.003,.006);
  const base=['wood:#be5c30','wood:#b85a2a','wood:#c16435'];
  const back=['wood:#b15a2e','wood:#b65930','wood:#ae5229'];
  for(let i=0;i<21;i++){
    const x=(i-10)*.5596;
    box(base[i%3],x,.255,.249,.552,.024,.33);
    box(0xece0b3,x-.205,.27,.388,.035,.006,.015);
    box(0x8b5c34,x-.205,.274,.388,.019,.003,.004);
    box(back[(i*5)%3],x,-.249,1.343,.56,.03,1.766);
    for(let j=0;j<3;j++){
      const u=x-.218+.156*j+.091*noise(i*3+j);
      box(j===1?0xa95429:0xb3572e,u,-.232,1.343,.004+.006*noise(i+j),.002,1.766);
    }
    box(0x78371f,x+.278,-.232,1.343,.003,.003,1.766);
  }
  for(const s of [-1,1]){
    upright(s*half,0,5);upright(s*1.9,0,5);
  }
  return {upright,shelf,half};
}

function relief(g,dye,accent,h){
  // Small clay portrait studies. Recessed closed eyes, separate ears and a
  // stippled cap give these a different silhouette from the thrown bottles.
  const {oval,beam,cyl}=g;
  cyl(accent,0,0,.049*h,.428*h,.098*h,12,.374*h);
  oval(dye,0,0,.47*h,.404*h,.335*h,.445*h);
  oval(accent,0,-.046*h,.72*h,.408*h,.337*h,.281*h);
  for(const s of [-1,1]){
    oval(dye,s*.38*h,0,.37*h,.071*h,.074*h,.137*h);
    beam(accent,[s*.064*h,.325*h,.461*h],[s*.237*h,.279*h,.478*h],.012*h,5);
  }
  for(let i=-3;i<=3;i++){
    const a=i*.376;
    oval(dye,.381*h*sin(a),.288*h*cos(a)-.033*h,.724*h,.064*h,.06*h,.058*h);
  }
  oval(dye,0,.327*h,.389*h,.054*h,.066*h,.109*h);
  oval(accent,0,.307*h,.265*h,.093*h,.019*h,.013*h);
}

function luckyCat(g,body,apron){
  const {oval,box,cyl}=g;
  cyl(body,0,0,.049,.054,.098,10,.041);
  oval(body,0,0,.127,.051,.042,.045);
  for(const s of [-1,1]){
    cyl(body,s*.03,0,.165,.018,.056,8,.003);
    oval(ink,s*.019,.04,.132,.006,.004,.007);
    oval(body,s*.044,.018,.071,.017,.018,.033);
    box(0xe09132,s*.025,.057,.055,.004,.003,.028);
  }
  box(apron,0,.047,.059,.068,.018,.078);
  oval(cream,0,.043,.118,.017,.006,.008);
  oval(red,0,.048,.124,.005,.003,.004);
  cyl(apron,0,0,.092,.048,.012);
}

function pendant(g,rabbit){
  const {beam,oval}=g;
  const cord=0xc2442a;
  const cordAt=(a,b,w)=>beam(cord,[0,0,a],[0,0,b],w,6);
  cordAt(0,-.179,.0017);cordAt(-.259,-.358,.0024);
  if(rabbit){
    oval(cream,0,0,-.241,.044,.009,.064);
    oval(cream,.017,.001,-.18,.044,.01,.041);
    for(const s of [-1,1])oval(cream,.017+s*.014,.001,-.132,.009,.008,.031);
    oval(ink,.035,.011,-.175,.005,.004,.005);
    oval(cream,-.046,0,-.247,.014,.011,.015);
    oval(ochre,.006,.009,-.239,.019,.006,.014);
  }else{
    for(let j=0;j<6;j++){
      const a=tau*j/6;
      oval(cream,.046*cos(a),0,-.216+.046*sin(a),.044,.009,.042);
    }
    oval(ochre,0,.012,-.216,.034,.008,.035);
    oval(red,0,.019,-.216,.014,.006,.014);
  }
  oval(ochre,0,0,-.342,.011,.009,.014);
  for(const s of [-1,0,1])beam(cord,[0,0,-.353],[s*.012,0,-.46],.004,6);
}

function centre(f,{upright,shelf}){
  // Dimension the joinery from the front. Local shelf +X is camera-left.
  const x=u=>(1000-u)*.0019;
  for(const [at,lo,hi] of [[290,0,5],[502,1,5],[690,0,1],[690,2,4],
      [886,0,2],[886,3,5],[1138,0,5],[1336,1,5],[1538,0,1],
      [1538,2,4],[1722,0,2],[1722,3,5]])upright(x(at),lo,hi);
  for(const [k,a,b] of [[1,290,886],[1,1138,1722],[2,0,290],[2,502,1138],
      [2,1336,2000],[3,0,502],[3,690,1336],[3,1538,2000],[4,502,886],
      [4,1336,1722]])shelf(x(a),x(b),k);
  const place=(u,k,y=.064)=>f.child(x(u),y,deck[k]);

  // The shallow top compartments are intentionally sparse.
  vessel(place(626,4),'cup',.094,.06,teal,ash,ink);
  vessel(place(792,4),'cup',.083,.053,ash,jade,ink);
  const coral=place(1498,4);
  for(let i=0;i<6;i++){
    const n=7-i;
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*.022+i*.007;
      coral.oval([indigo,0x4f6f91,0xa4bdd0,0xbcd2d3,0xe1e3d4,cream][i],
        u,.019*sin(j+i),.018+.023*i,.016,.018,.018);
    }
  }
  const jug=vessel(place(136,3,.129),'jar',.264,.109,0xe3b171,0xd6a769,clay);
  jug.handle(-1,.093);
  for(const z of [.43,.466,.502])jug.band(z,0xb87b4f,.021);
  const golden=vessel(place(409,3),'trumpet',.299,.064,0xc5983e,ochre,0x9a733a);
  for(let i=0;i<5;i++)golden.dot(.23+i*.078,.338*sin(i*1.75),0xe8c76a,.135);
  for(const z of [.115,.56,.878])golden.band(z,0xf1c45f);
  for(let j=0;j<2;j++){
    const g=place(776+j*46,3);
    const height=.049-j*.004;
    g.oval(0xd7b176,0,0,height,.041,.04,height);
    g.oval(0xbd8955,j?.006:-.014,.038,.046,.009,.008,.014);
    for(const s of [-1,1])g.oval(0x855630,s*.016,.036,.061-j*.006,.006,.004,.003);
    g.oval(0x9e6741,0,.038,.029,.012,.002,.003);
  }
  const ribs=vessel(place(1004,3),'cone',.294,.118,0xb7bfc0,ochre,0x76533a);
  for(let k=0;k<11;k++)ribs.band(.182+.042*k,k%2?0xcbd0d0:0x8f9a9c,.013);
  ribs.band(.713,0x563626,.085);ribs.band(.864,ochre,.022);
  const cover=place(1201,3);
  cover.cyl(ochre,0,0,.017,.08,.034,12,.027);
  cover.cyl(0xc68b36,0,0,.043,.013,.02);
  const cup=vessel(place(1618,3),'cup',.061,.055,cream,indigo,ivoryBlue);
  cup.handle(-1,.07);cup.dot(.57,.11,indigo);
  const bottle=vessel(place(1829,3),'bell',.281,.117,0x8e3023,0xb46035,0x76281a);
  bottle.streak(-.155,.25,.49,0xe6a16b,.003);
  bottle.band(.858,ochre,.016);

  // Pale clay and blue-green glaze, including the tall crackle vase.
  for(let i=0;i<3;i++)vessel(place(62+79*i,2),'bud',.046+.013*(i%2),.032,0x61392b,clay);
  const shell=place(608,2);
  for(let j=0;j<3;j++)shell.oval(j===1?cream:0xead0a8,.008*j,0,.028+.031*j,.074-j*.018,.046,.031);
  vessel(place(824,2),'bud',.11,.057,jade,sea);
  vessel(place(898,2),'flask',.139,.054,sea,ochre);
  const square=place(1028,2);
  square.box(0xa89b60,0,0,.079,.225,.178,.158);
  square.box(0x974836,.057,.09,.089,.114,.006,.139);
  square.box(ink,-.003,.097,.081,.024,.013,.162);
  square.cyl(ash,0,0,.174,.083,.031,10,.056);
  for(let i=0;i<6;i++){
    const h=.026+.048*noise(i);
    square.box(i%2?0xc58247:0xd1ae65,i*.015+.017,.094,.018+h/2,.005,.004,h);
  }
  const tall=vessel(place(1438,2,.109),'flask',.363,.105,0x69c0b5,0x346e6e,0x3d8f89);
  for(let i=0;i<4;i++)tall.streak(-.418+.238*i,.153+.187*noise(i),.526+.19*noise(i*5),i===1?cream:0x32665a);
  relief(place(1616,2,.138),0xc4966f,0x8c603b,.185);
  const amber=vessel(place(1735,2),'bud',.208,.103,0xe4ba64,ochre,0xc4822e);
  amber.dot(.486,-.23,0xf4d69a,.056);
  relief(place(1862,2),0xeeb349,0xba8228,.214);

  const fox=vessel(place(378,1),'cup',.103,.046,0xe4ad72,ochre);
  fox.dot(.66,-.371,red,.122);fox.dot(.66,.371,red,.122);fox.dot(.36,0,red,.091);
  for(const [u,k] of [[449,1],[613,1],[710,1],[1180,1],[1264,1],[1459,1],[1605,1],[1660,1]]){
    if(u===710||u===613)vessel(place(u,k),'saucer',.065,.082,u===710?ash:cream,ochre);
    else if(u===449||u===1264)vessel(place(u,k),'jar',.097,.051,jade,clay);
    else vessel(place(u,k),'bud',.057,.037,u%2?indigo:0x779953,ash);
  }
  // A tiny fish plaque and a row of unglazed clay beads at the foot.
  const fish=place(141,0,.128);
  fish.oval(cream,0,0,.025,.12,.05,.025);
  fish.oval(indigo,.022,.021,.031,.077,.036,.026);
  fish.oval(teal,-.084,.027,.035,.042,.017,.03);
  fish.oval(cream,.074,.047,.039,.011,.012,.012);
  fish.oval(ink,.074,.059,.04,.006,.004,.006);
  for(let j=0;j<6;j++){
    const g=place(328+j*36,0);
    g.oval(j===3?clay:0xe9cc91,0,0,.028,.03,.03,.029);
  }
  vessel(place(571,0),'flask',.18,.061,indigo,ash);
  const kiln=place(638,0);
  kiln.cyl(teal,0,0,.051,.053,.102,12);
  kiln.cyl(ivoryBlue,0,0,.124,.067,.044,12,.006);
  kiln.box(ink,0,.053,.047,.042,.009,.057);
  luckyCat(place(766,0),indigo,0xf1b635);
  const bench=place(989,0);
  for(const s of [-1,1])bench.box(shade,s*.115,0,.022,.027,.119,.044);
  bench.box(ochre,0,0,.051,.311,.123,.015);
  bench.box(cream,0,0,.083,.069,.063,.051);
  bench.box(ink,0,.032,.075,.014,.004,.033);
  for(const s of [-1,1]){
    const y=.0315*s;
    bench.tri(cream,[-.0345,y,.1085],[0,y,.138],[.0345,y,.1085]);
    bench.quad(red,[0,-.04,.14],[.044*s,-.04,.103],[.044*s,.04,.103],[0,.04,.14]);
    bench.oval(s<0?jade:cream,s*.096,0,.081,.031,.03,.023);
  }
  for(const [u,paint] of [[1241,ash],[1364,indigo],[1485,teal],[1638,clay],[1815,ivoryBlue]]){
    const v=vessel(place(u,0),u===1485?'cup':'jar',u===1485?.151:.087,.063,paint,cream,ochre);
    v.band(.30,cream,.056);
  }
  pendant(place(1394,2,.268),false);
  pendant(place(1918,2,.268),true);
}

const ivoryBlue=0xbed3d6;
function wings(f,{upright,shelf,half},s){
  // Tighter grids of bowls at one end, longer runs of tall pieces at the
  // other. The open cells leave some backing visible around each silhouette.
  const stacks=[[0,1,3,5],[0,2,3,4,5],[0,1,2,4,5],[0,2,4,5],[0,1,3,4,5],[0,2,3,5]];
  const tones=[teal,ochre,ivoryBlue,clay,jade,red,cream,indigo];
  const ends=[1.9,2.508,3.229,3.776,4.535,5.154,half];
  for(let i=0;i<6;i++){
    const a=s*ends[i],b=s*ends[i+1],mid=(a+b)/2;
    if(i)upright(a,0,5);
    const rows=stacks[s===1?i:5-i];
    for(let j=0;j<rows.length-1;j++){
      const k=rows[j],tall=rows[j+1]-k===2,id=11*i+j+(s<0?43:0),z=deck[k];
      if(j)shelf(a,b,k);
      const place=(dx=0)=>f.child(mid+dx,.026+.05*noise(id),z);
      if((id%9===4||id%9===1)&&!tall){
        if(i===4)luckyCat(place(),clay,cream);
        continue;
      }
      const dye=tones[id%tones.length];
      if(tall){
        const form=['jar','flask','cone','trumpet'][(i+j+(s<0?2:0))%4];
        const v=vessel(place(),form,.307+.097*noise(id*3),.107+.039*noise(id+8),dye,ochre,ash);
        if(form==='jar')v.handle(s);
        if(form==='flask')v.streak(.18,.18,.732,cream,.0028);
        for(const t of [.19,.247,.68])v.band(t,id%2?cream:0x885734);
      }else if(id%3===1){
        for(let n=-1;n<=1;n++)vessel(place(.137*n),'cup',.106,.053,n===0?dye:cream,dye);
      }else if(id%3===2){
        const bowl=vessel(place(-.063),'saucer',.105,.126,cream,dye,clay);
        bowl.band(.78,dye,.044);
        vessel(place(.153),'bud',.152,.069,dye,cream);
      }else{
        const v=vessel(place(),id%2?'bell':'jar',.187+.044*noise(id),.108,dye,cream,ash);
        v.band(.147,cream,.022);
      }
    }
  }
}

export function ceramics(shelf){
  const boards=joinery(shelf);
  centre(shelf,boards);
  for(const s of [-1,1])wings(shelf,boards,s);
}
