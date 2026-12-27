import {local,paint as C,sides,PI,TAU,entryBed} from './life-frame.js';

const stone='paving:#ccc7ba',edge=0x9e9c90,blue=0x356591;
function lamp(g,x,y){
  g.disc(C.charcoal,x,y,1.869,.071,3.689,8,.043);
  g.disc(C.charcoal,x,y,.298,.134,.581,8,.11);
  g.disc(C.lamp,x,y,3.859,.206,.507,8,.301);
  g.disc(C.charcoal,x,y,4.156,.37,.123,8,.112);
  g.block(x,y,.228,.228,0,4.176);
}

export function approaches(k){
  const g=local(k,0,0),{solid,box}=g;
  // Keep both old front door positions and the explicit gap in the crosswalk
  // between the perimeter trees and the columns of the two halls.
  solid(stone,-180.49,-57.641,.051,101.196,4.006,.102,0,1);
  solid(stone,-193.022,-21.571,.051,3.271,68.155,.102,0,1);
  for(const [x,w] of [[-212,8.32],[-165,10.66]]){
    solid(stone,x,-54.764,.051,w,1.748,.102,0,1);
    box(edge,x,-55.281,.107,w-.193,.115,.011);
    for(const side of sides){
      lamp(g,x+side*(w/2+1.673),-55.135);
      entryBed(g,x+side*(w/2+6.21),-54.996,5.683);
    }
  }
  solid(stone,-165,-60.079,.051,10.66,.87,.102,0,1);
  // A shallow, blue-roofed passage in the slot between the halls.
  box(C.trim,-193.022,-32.442,4.161,4.219,5.517,.178);
  box(blue,-193.022,-32.442,4.316,4.274,5.562,.143);
  for(const s of sides){
    box(C.steel,-193.022,-32.442+2.531*s,3.959,4.218,.099,.294);
    box(C.lamp,-193.022,-32.442+1.891*s,4.011,1.48,.131,.118);
  }
  // Blue canopy on the northern approach, on the axis of the pool hall.
  solid(stone,-212,9.092,.061,33.34,6.191,.122,0,1);
  for(const t of sides){
    for(let i=0;i<9;i++){
      const x=-212+t*(i+.5)*1.89;
      box(i<2?0x526f8b:0x4878ad,x,8.986,10.336-1.89*(i+.5)*.102,1.926,5.553,.202);
    }
    for(const y of [6.01,11.373]){
      const x=-212+t*16.448;
      solid(C.trim,x,y,4.343,.33,.365,8.681);
      g.beam(C.steel,[x,y,8.699],[-212,y,10.371],.119,8);
      g.beam(C.steel,[x,y,8.05],[-212,y,8.05],.084,7);
      for(let j=0;j<6;j++){
        const u=t*(j+.5)*2.742;
        for(const v of sides)g.beam(C.steel,[-212+u+v*1.371,y,8.05],
          [-212+u,y,10.287-Math.abs(u)*.101],.038,6);
      }
      box(C.daylight,-212+t*8.7,y,7.925,3.09,.18,.132);
    }
    lamp(g,-212+t*14.143,11.27);
  }
  // Access to the ten courts. The two tree rows leave a gap at y=51.84.
  solid(stone,-138.236,51.84,.047,14.731,3.445,.094,0,1);
  solid(stone,-192,18.927,.046,93,2.347,.092,0,1);
  // The aerial shows the track surface running right up to the court fence,
  // including a wider hard standing at the south end of the bend.
  solid('court:#aa6153',-192,90.287,.034,65.884,12.617,.068,0,1);
  for(const s of sides){
    const x=-192+s*22.714;
    box(0xe1ae76,x,84.863,.071,18.921,.126,.009);
  }
}

// Coping stands slightly proud of the water. Use one low blocker on the
// original water footprint so third-person cameras can orbit across the pool.
export function poolDeck(k,g){
  const {box,solid,beam,block,disc}=g;
  const coping='tile:#e4e5dc',drain=0x708990;
  k.removeSurfaces(1013,1022);
  block(0,0,25,50,.127,1.909);
  for(const s of sides){
    solid(coping,12.698*s,0,.186,.403,50.766,.119,0,1);
    solid(coping,0,25.195*s,.186,25,.395,.119,0,1);
    box(drain,12.994*s,0,.142,.192,50.721,.026);
    box(drain,0,25.486*s,.143,25.971,.172,.028);
    for(let j=-25;j<=25;j++){
      box(0xc5d2d1,12.998*s,j,.16,.183,.034,.019);
      box(0xc5d2d1,j*.513,25.486*s,.158,.033,.161,.017);
    }
    for(const t of sides){
      // A pair of low, rounded ladders at each long edge.
      const y=t*21.935;
      for(const v of [y-.331,y+.331]){
        const point=i=>[s*(12.626+.362*Math.cos(PI*i/8)),v,.822+.362*Math.sin(PI*i/8)];
        for(let i=1;i<=8;i++)beam(C.inox,point(i-1),point(i),.023);
        for(const i of [0,8]){
          const [x]=point(i);
          beam(C.inox,[x,v,.148],point(i),.023);
        }
      }
      block(s*12.626,y,.778,.723,.127,1.196);
      // End wall panels with circular rescue floats and a short hand line.
      const x=t*8.541,v=s*29.102;
      box(blue,x,s*29.218,1.762,1.381,.093,1.662);
      const buoy=a=>[x+.414*Math.cos(a),v,1.77+.414*Math.sin(a)];
      for(let n=0;n<20;n++){
        const a=n*TAU/20;
        beam(n%5===0?0xf5efe1:0xd85e32,buoy(a),buoy(a+TAU/20),.091);
      }
      box(C.trim,x,v,1.068,.882,.086,.04);
    }
    // The school gallery shows an open view along the pool. Leave the
    // removable pennants stowed and model only the closed pole sockets.
    for(const t of sides)disc(C.steel,t*12.785,s*20,.251,.091,.018);
  }
}
