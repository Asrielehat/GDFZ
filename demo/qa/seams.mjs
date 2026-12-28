import assert from 'node:assert/strict';
import {presets,options} from '../walk/profile.js';
import {portrait} from '../walk/portrait/model.js';

// The bodice is the component containing vertex zero in Top. Other
// components include buttons, collar piping and the badge. At both LODs
// it must have exactly four boundaries, two cuffs, a neck and one waist.
// A gap at the armhole, duplicated seam or inverted strip fails this test.
function topology(mesh){
  const indices=mesh.geometry.index.array;
  const positions=mesh.geometry.attributes.position,n=positions.count;
  const roots=Array.from({length:n},(_,i)=>i);
  const root=v=>roots[v]===v?v:(roots[v]=root(roots[v]));
  const edges=new Map();
  function use(i,j){
    const a=root(i),b=root(j);
    roots[Math.max(a,b)]=Math.min(a,b);
    const k=Math.min(i,j)*n+Math.max(i,j);
    const val=edges.get(k)||[0,0];
    val[0]++;val[1]+=i<j?1:-1;edges.set(k,val);
  }
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2];
    use(a,b);use(b,c);use(c,a);
  }
  const boundary=new Map(),vertices=new Set();
  let count=0,bad=0,orientation=0,faces=0;
  for(const [k,[copies,dir]] of edges){
    const i=Math.floor(k/n),j=k%n;
    if(root(i)!==root(0))continue;
    count++;
    faces+=copies;
    vertices.add(i);vertices.add(j);
    if(copies>2)bad++;
    if(copies===2&&dir!==0)orientation++;
    if(copies===1){
      for(const [a,b] of [[i,j],[j,i]]){
        if(!boundary.has(a))boundary.set(a,[]);
        boundary.get(a).push(b);
      }
    }
  }
  const loops=[],seen=new Set();
  for(const [v,adj] of boundary){
    if(adj.length!==2)bad++;
    if(seen.has(v))continue;
    const loop=[],queue=[v];
    while(queue.length){
      const p=queue.pop();if(seen.has(p))continue;
      seen.add(p);loop.push(p);
      for(const a of boundary.get(p))if(!seen.has(a))queue.push(a);
    }
    loops.push({length:loop.length,x:Math.round(loop.reduce((s,v)=>s+positions.getX(v),0)*1000/loop.length),
        y:Math.round(loop.reduce((s,v)=>s+positions.getY(v),0)*1000/loop.length)});
  }
  return {loops,vertices:vertices.size,edges:count,faces:faces/3,chi:vertices.size-count+faces/3,bad,orientation};
}

let checked=0;
for(const p of presets.slice(1))for(let outfit=0;outfit<options.outfit.length;outfit++){
  const model=portrait({...p,outfit},true);
  const levels=model.rig.root.children.find(n=>n.isLOD).levels;
  assert.equal(levels.length,2);
  for(const [index,{object}] of levels.entries()){
    const mesh=object.children.find(m=>m.name==='Top');
    const t=topology(mesh);
    assert.equal(t.bad,0);assert.equal(t.orientation,0);assert.equal(t.chi,-2);
    assert.equal(t.loops.length,4);
    const sleeves=t.loops.filter(r=>Math.abs(r.x)>110);
    assert.equal(sleeves.length,2);
    const [left,right]=sleeves.sort((a,b)=>a.x-b.x);
    for(const s of sleeves)assert.equal(s.length,index?16:32);
    assert.ok(Math.abs(left.x+right.x)<2&&Math.abs(left.y-right.y)<2);
    const central=t.loops.filter(r=>Math.abs(r.x)<=110);
    assert.ok(central.every(r=>r.length===(p.face>=3?84:72)/(index+1)));
    const [waist,neck]=central.sort((a,b)=>a.y-b.y);
    assert.ok(left.y<neck.y);
    assert.equal(left.y<waist.y,outfit===2||outfit===5);
    checked++;
  }
  model.dispose();
}
console.log(checked,'connected shirts, each has two cuffs, one collar and one waist. No open armholes or inverted seams.');
