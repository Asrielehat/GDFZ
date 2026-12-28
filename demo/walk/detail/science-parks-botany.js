import {bambooCorner} from './science-parks-landmarks.js';
import {pi,tau,sin,cos,matt as M,noise} from './core-parts.js';

const wood='wood:#925637',cedar='wood:#ad7750',rim='tile:#d8c0a3',brick='wall:#a36243';
const panel=0x345949;
const greens=[0x73954f,0x62914e,0x447552,0x3c7441,0x527442];
const blossoms=[0xe66478,0xc3436a,0xe2878d,0xe89164];

function label(f,text){
  f.solid(wood,0,0,.384,.085,.092,.771);
  f.box(panel,0,-.084,.801,1.366,.099,.364);
  f.box(rim,0,-.078,1.001,1.429,.146,.048);
  f.sign(text,0,-.146,.801,1.229,.211,0,'#f5edcd');
}

// A short vine walk, giving the long path a clear destination and leaving
// a central opening wide enough for two players to pass each other.
function bower(f){
  const {solid,box,beam,oval}=f;
  for(const s of [-1,1]){
    const y=s*1.916;
    box(wood,0,y,3.084,9.944,.209,.247);
    box(cedar,0,y,3.247,10.204,.244,.099);
    for(let j=0;j<4;j++){
      const x=(j-1.5)*2.984;
      solid(wood,x,y,1.597,.19,.194,3.088);
      box(brick,x,y,.231,.34,.341,.453);
      box(rim,x,y,.449,.385,.385,.068);
      box(M.lamp,x,y-.11*s,2.705,.112,.087,.231);
      for(const u of [-1,1])beam(cedar,[x,y,2.479],[x+.526*u,y,3.04],.067,6);
      const cluster=f.child(x,y);
      for(let i=0;i<4;i++){
        const z=1.203+.487*i;
        cluster.oval(greens[(j+i)%5],.146*sin(j+i),.142*cos(j+i),z,.248,.199,.32,i*.818);
      }
    }
    for(let i=0;i<15;i++){
      const x=(i-7)*.643,z=3.387+.156*sin(i+4*s);
      oval(greens[(i+1)%5],x,y,z,.561,.491,.422,i*.441);
      if(i%3!==1)oval(blossoms[i%4],x+.091,y+.151*s,z-.243,.342,.363,.297,i);
      if(i%2===0){
        const vine=f.child(x-.098,y-.235*s,z-.328);
        const d=.522+.239*noise(42*i+s);
        vine.beam(0x52692d,[0,0,0],[.073,.126*s,-d],.015,5);
        for(let n=0;n<5;n++){
          const r=n%2?1:-1,t=(n+1)/5;
          const base=[.073*t,.126*t*s,-d*t],q=[base[0]+r*.184,base[1],base[2]-.169];
          // Two tilted triangles give a folded blade with a raised midrib.
          for(const u of [-1,1]){
            const m=[base[0]+r*.132,base[1]+u*.089,base[2]-.031];
            vine.tri(greens[(n+i+u+5)%5],base,m,q);
          }
        }
      }
    }
  }
  for(let j=-6;j<=6;j++){
    const x=.751*j;
    box(cedar,x,0,3.231,.158,4.859,.161);
    if(j%2===0)for(const s of [-1,1]){
      oval(greens[(j+6)%5],x,.89*s,3.336,.526,.988,.341,.047*j);
      if(j%3===0)oval(blossoms[(j+6)%4],x,.777*s,3.198,.315,.627,.259,.152*j);
    }
  }
  box(wood,4.607,0,2.728,.136,3.448,.704);
  box(panel,4.698,0,2.731,.071,3.326,.615);
  f.sign('生 物 园',4.753,0,2.731,2.726,.453,pi/2,'#f8e7ba');
  f.sign('林 间 步 道',4.529,0,2.731,2.624,.358,-pi/2,'#f9e8be');
  f.hit(4.632,0,2.728,.187,3.44,.691);
}

function bed(f,water=false){
  const {box,solid}=f;
  solid(brick,0,0,.238,6.227,2.948,.476);
  box(water?'water:#377d79':0x503c2e,0,0,.487,6.116,2.853,.04);
  for(const s of [-1,1]){
    box(rim,0,s*1.439,.505,6.374,.16,.126);
    box(rim,s*3.115,0,.508,.161,2.823,.124);
    box(0x76513c,0,s*1.479,.135,6.209,.026,.066);
  }
}

function aquatic(f){
  bed(f,true);
  const {oval,beam}=f;
  for(let i=0;i<17;i++){
    const x=(noise(i+83)-.5)*5.239,y=(noise(i+132)-.5)*2.194;
    const z=.534+.028*noise(i-2),d=1+.625*noise(i+411);
    oval(greens[i%5],x,y,z,d*.168,d*.139,.024,2.382*i);
    if(i%4!==2)continue;
    beam(0x709944,[x,y,z],[x+.087,y+.06,z+.316],.014,5);
    for(let j=0;j<8;j++){
      const p=f.child(x+.087,y+.06,z+.315,tau*j/8);
      const tip=j%2?[.125,0,.174]:[.191,0,.128];
      for(const s of [-1,1]){
        const edge=[.115,.052*s,.037],mid=[.104,0,.031];
        const colour=j%2?0xffc3c7:s<0?0xf287a0:0xff9eaf;
        p.tri(colour,[0,0,0],edge,mid);p.tri(colour,mid,edge,tip);
      }
    }
    oval(0xdfa047,x+.087,y+.06,z+.387,.051,.051,.061);
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*.748,y=1.097,z=.691+.135*noise(i);
    oval(i%2?0x97836a:0x746657,x,y,z-.076,.476,.237,z-.441,.137*i);
    oval(0x607b49,x+.177,y+.098,z+.028,.236,.153,.103,.137*i);
  }
}

// Broad leaves are folded down their midrib. Rather than drawing a single
// billboard, rotate each leaf independently about the base of its stem.
function broadLeaves(f){
  bed(f);
  for(let i=0;i<7;i++){
    const g=f.child((i-3)*.8,i%2?.45:-.45,.506,2.327*i);
    g.oval(0x52663d,0,0,.043,.369,.396,.096);
    for(let t=0;t<3;t++){
      const a=t*tau/3;
      g.oval(greens[(t+i)%5],.196*cos(a),.196*sin(a),.169,.293,.117,.098,a);
    }
    for(let j=0;j<6;j++){
      const a=j*tau/6,b=g.child(0,0,0,a),h=.399+.658*noise(29*j+i);
      const stem=[.202,0,h*.768],peak=[.438,0,h+.231],tip=[.743,0,h+.171];
      b.beam(0x407141,[0,0,0],stem,.015,5);
      for(const s of [-1,1]){
        const side=[.488,.162*s,h+.119],c=greens[(i+j+s+5)%5];
        b.tri(c,stem,peak,side);b.tri(c,peak,tip,side);
      }
    }
  }
}

function flowers(f,variant){
  bed(f);
  for(let i=0;i<6;i++)for(const s of [-1,1]){
    const x=(i-2.5)*.941,y=s*.613,h=.668+.245*noise(i-s*variant);
    const a=i*2+s;
    f.oval(greens[(i+variant)%5],x,y,h,.656,.564,.607,a);
    f.oval(greens[(i+1)%5],x,y+.096*s,h+.363,.444,.328,.431,a+.99);
    for(let n=0;n<3;n++){
      const c=variant===1?blossoms[(i+n)%4]:n%2?0xf2c35f:0xe9dfad;
      const u=a+n*2.141,b=f.child(x+.317*sin(u),y+.317*cos(u),h+.61,u);
      b.oval(c,0,0,0,.141,.123,.12);
      b.oval(c,-.127,.034,.068,.086,.079,.083);
      b.oval(0xe4ad50,.019,.029,.11,.046,.048,.043);
    }
  }
}

export function botanicalBeds(k,f,seat){
  f.slab('grass:#728356',0,0,.125,26.314,18.041,.138);
  const g=f.child(0,0,.125);
  g.box('paving:#dfd5bf',0,0,.01,26.319,3.211,.018);
  g.box('paving:#dacfba',-.047,0,.02,2.381,18.041,.014);
  for(const s of [-1,1]){
    g.box(0x8b7058,0,s*1.636,.022,26.231,.096,.027);
    g.box(0x8b7058,s*1.239,0,.024,.081,18.036,.027);
    for(const i of [-1,1]){
      seat(g.child(5.782*i,8.193*s,0,s===1?0:pi));
    }
  }
  bower(g.child(7.527,0));
  aquatic(g.child(-5.828,4.437));
  broadLeaves(g.child(-5.828,-4.437));
  bambooCorner(g);
  flowers(g.child(5.828,4.437),1);
  flowers(g.child(5.828,-4.437),2);
  label(g.child(-5.828,2.761),'水 生 植 物');
  label(g.child(-5.828,-2.761,0,pi),'观 叶 植 物');
  label(g.child(5.828,2.761),'开 花 灌 木');
  label(g.child(5.828,-2.761,0,pi),'花 境');
  const wall=g.child(-11.913,0,0,pi/2);
  wall.solid('tile:#e6d6b4',0,0,.853,6.991,.428,1.697);
  wall.box(panel,0,-.224,.97,6.899,.079,1.393);
  wall.box(wood,0,0,1.769,7.309,.735,.181);
  wall.box(M.lamp,0,-.291,1.654,6.893,.079,.044);
  wall.sign('生 物 园',0,-.276,1.162,3.566,.59,0,'#fff2cb');
  wall.sign('观 叶 植 物     水 生 植 物     花 境',0,-.278,.626,4.623,.263,0,'#dfdfba');
  for(const s of [-1,1])wall.box(wood,2.832*s,-.258,.929,.124,.137,1.566);
  const [x,y]=f.coords(11.716,0,0);
  k.zone('生物园',...f.coords(0,0,0).slice(0,2),26.311,18.04,[.125],'garden',.35);
  k.stop('生物园',x,y,-pi/2-.35,.125,.062);
}
