// The crop is in units of the unzoomed half-frustum, in camera space.
// Orthographic projection at pointer q sees centre + q / magnification.
// Hold that point fixed, including at zoom limits, tilted views and high DPI.
export function cursorZoom(limit){
  let zoom=1,x=0,y=0;
  return {
    get value(){return zoom},
    reset(value=1){zoom=value;x=y=0},
    scale(factor){
      zoom=Math.min(limit,Math.max(.7,zoom*factor));
    },
    wheel(event,canvas,follow,speed){
      event.preventDefault();
      const rect=canvas.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      const before=zoom;
      const unit=event.deltaMode===1?16:event.deltaMode===2?rect.height:1;
      this.scale(Math.exp(-event.deltaY*unit*speed));
      if(!follow||before===zoom)return;
      const amount=1/before-1/zoom;
      x+=amount*(2*(event.clientX-rect.left)/rect.width-1);
      y+=amount*(1-2*(event.clientY-rect.top)/rect.height);
    },
    frame(camera,half,ratio){
      const horizontal=half*ratio;
      const dx=x*zoom*horizontal,dy=y*zoom*half;
      camera.left=dx-horizontal;camera.right=dx+horizontal;
      camera.bottom=dy-half;camera.top=dy+half;
      camera.updateProjectionMatrix();
    }
  };
}
