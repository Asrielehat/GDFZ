import * as T from 'three';

// Tangent-space contact shadows for the floor the visitor is on. A single
// 640px tile covers a patch of 56 metres at ~9 cm/texel. Reuse it when the
// camera rotates, the user jumps, or another peer moves inside the building.
// Red is a footprint falloff. Green represents pools of indoor light.
export function floorLight(plan){
  const N=640,span=56,scale=N/span;
  const canvas=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c};
  const solid=canvas(),soft=canvas(),ctx=solid.getContext('2d'),out=soft.getContext('2d');
  const texture=new T.CanvasTexture(soft);
  texture.flipY=false;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  texture.magFilter=T.LinearFilter;texture.colorSpace=T.NoColorSpace;
  const tile=new T.Vector4(0,0,-200,1/span);
  const uniforms={contactField:{value:texture},fieldRect:{value:tile}};
  const sources=plan.draw.filter(([kind,mat])=>kind==='box'&&typeof mat==='string'&&mat.startsWith('light:'));
  const blocks=plan.layout.volumes.filter(a=>a[3]!==1).map(([lo,hi,points])=>{
    let x=0,y=0;
    for(const [u,v] of points){x+=u;y+=v}
    x/=points.length;y/=points.length;
    const reach=Math.hypot(points[0][0]-x,points[0][1]-y);
    return {lo,hi,points,x,y,reach};
  });
  function update(player,room,q){
    if(!q||!room||room.kind==='garden'||room.kind==='outdoor'){
      tile.z=-200;return;
    }
    const z=room.levels[room.level];
    if(Math.abs(z-tile.z)<.035&&Math.abs(player.x-tile.x)<10&&Math.abs(player.y-tile.y)<10)return;
    const x=8*Math.round(player.x/8),y=8*Math.round(player.y/8);
    tile.set(x,y,z,1/span);
    ctx.resetTransform();ctx.fillStyle='#000';ctx.fillRect(0,0,N,N);
    ctx.setTransform(scale,0,0,scale,N/2-x*scale,N/2-y*scale);
    ctx.lineJoin='round';
    for(const b of blocks){
      if(b.lo>z+.58||b.hi<z+.224||Math.max(Math.abs(b.x-x),Math.abs(b.y-y))>30+b.reach)continue;
      const tall=b.hi-z>1.86;
      ctx.beginPath();
      for(const [u,v] of b.points)ctx.lineTo(u,v);
      ctx.closePath();ctx.lineWidth=tall?.511:.181;
      ctx.strokeStyle=tall?'#b50000':'#8b0000';ctx.stroke();ctx.fillStyle=tall?'#ed0000':'#b50000';ctx.fill();
    }
    out.filter='blur(4px)';out.globalAlpha=1;out.drawImage(solid,0,0);
    out.filter='blur(1.1px)';out.globalAlpha=.51;out.drawImage(solid,0,0);
    out.filter='none';out.globalAlpha=1;
    out.save();
    out.setTransform(scale,0,0,scale,N/2-x*scale,N/2-y*scale);
    out.globalCompositeOperation='lighter';
    for(const [,,,u,v,h,w,d] of sources){
      if(h<z+1.72||h>z+5.31||Math.max(Math.abs(u-x),Math.abs(v-y))>33)continue;
      const r=Math.min(4.3,(h-z)*.829+Math.max(w,d)*.441);
      const light=out.createRadialGradient(u,v,.02,u,v,r);
      light.addColorStop(0,'rgba(0,255,0,.659)');light.addColorStop(.47,'rgba(0,255,0,.305)');
      light.addColorStop(1,'rgba(0,255,0,0)');
      out.fillStyle=light;out.fillRect(u-r,v-r,r*2,r*2);
    }
    out.restore();texture.needsUpdate=true;
  }
  return {uniforms,update};
}
