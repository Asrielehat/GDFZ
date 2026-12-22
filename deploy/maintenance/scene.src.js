import * as THREE from 'three';

const canvas = document.getElementById('pv');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function cellTexture(){
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const g = c.getContext('2d');
  g.fillStyle = '#0b2744';
  g.fillRect(0, 0, 512, 320);
  const cols = 10, rows = 6, gap = 3;
  const cw = (512 - gap * (cols + 1)) / cols;
  const ch = (320 - gap * (rows + 1)) / rows;
  for(let y = 0; y < rows; y++){
    for(let x = 0; x < cols; x++){
      const px = gap + x * (cw + gap);
      const py = gap + y * (ch + gap);
      const shade = 28 + ((x * 7 + y * 13) % 11);
      g.fillStyle = `rgb(${18 + shade}, ${78 + shade}, ${138 + shade})`;
      g.fillRect(px, py, cw, ch);
      g.strokeStyle = '#d7e6f255';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(px + cw * 0.5, py + 2);
      g.lineTo(px + cw * 0.5, py + ch - 2);
      g.moveTo(px + 2, py + ch * 0.5);
      g.lineTo(px + cw - 2, py + ch * 0.5);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makePanel(map){
  const group = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(1.96, 0.04, 1.12),
    new THREE.MeshStandardMaterial({map, metalness:0.08, roughness:0.46})
  );
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(2.04, 0.06, 1.2),
    new THREE.MeshStandardMaterial({color:0xb7c0c8, metalness:0.7, roughness:0.32})
  );
  frame.position.y = -0.01;
  group.add(frame, glass);
  return group;
}

function makeTable(map){
  const table = new THREE.Group();
  const railMat = new THREE.MeshStandardMaterial({color:0x8d969e, metalness:0.65, roughness:0.38});
  const postMat = new THREE.MeshStandardMaterial({color:0x6f787f, metalness:0.55, roughness:0.42});
  for(let i = 0; i < 8; i++){
    const panel = makePanel(map);
    panel.position.set((i - 3.5) * 2.12, 1.55, 0);
    panel.rotation.x = 0.62;
    table.add(panel);
  }
  for(const z of [-0.42, 0.42]){
    const rail = new THREE.Mesh(new THREE.BoxGeometry(17.1, 0.06, 0.06), railMat);
    rail.position.set(0, 1.08, z);
    table.add(rail);
  }
  for(const x of [-7.4, -2.5, 2.5, 7.4]){
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.15, 0.1), postMat);
    post.position.set(x, 0.55, 0.18);
    table.add(post);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42), postMat);
    foot.position.set(x, 0.04, 0.18);
    table.add(foot);
  }
  return table;
}

function makeInverter(){
  const box = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.35, 0.42),
    new THREE.MeshStandardMaterial({color:0xd9dee3, metalness:0.25, roughness:0.48})
  );
  body.position.y = 0.78;
  const vent = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.42, 0.04),
    new THREE.MeshStandardMaterial({color:0x2b333a, roughness:0.7})
  );
  vent.position.set(0, 0.86, 0.22);
  box.add(body, vent);
  return box;
}

try{
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fb7d4);
  scene.fog = new THREE.Fog(0x8fb7d4, 28, 78);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  camera.position.set(2.2, 8.8, 13.6);
  camera.lookAt(0, 1.4, -1.2);

  scene.add(new THREE.HemisphereLight(0xd7ecff, 0x6d7a62, 1.05));
  const sun = new THREE.DirectionalLight(0xfff3d6, 1.55);
  sun.position.set(-12, 18, 8);
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(70, 48),
    new THREE.MeshStandardMaterial({color:0x7f8b72, roughness:0.95})
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const gravel = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 28),
    new THREE.MeshStandardMaterial({color:0x9a9386, roughness:0.92})
  );
  gravel.rotation.x = -Math.PI / 2;
  gravel.position.y = 0.01;
  scene.add(gravel);

  const map = cellTexture();
  for(let row = 0; row < 6; row++){
    const table = makeTable(map);
    table.position.set(0, 0, (row - 2.5) * 4.3);
    scene.add(table);
  }
  const inverter = makeInverter();
  inverter.position.set(10.6, 0, 8.4);
  scene.add(inverter);
  const inverter2 = makeInverter();
  inverter2.position.set(-10.8, 0, -8.6);
  inverter2.rotation.y = Math.PI;
  scene.add(inverter2);

  function resize(){
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', resize);

  const clock = new THREE.Clock();
  function frame(){
    const t = clock.getElapsedTime();
    if(!reduced){
      camera.position.x = 2.2 + Math.sin(t * 0.07) * 1.1;
      camera.position.z = 13.6 + Math.cos(t * 0.05) * 0.6;
      camera.lookAt(Math.sin(t * 0.04) * 0.4, 1.35, -1.2);
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  frame();
  document.body.classList.add('ready');
}catch{
  document.body.classList.add('fallback');
}
