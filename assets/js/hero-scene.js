import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const host=document.querySelector('.isometric-scene');
const canvas=document.querySelector('#hero-canvas');
if(host&&canvas){
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let renderer,scene,camera,frame=0,observer;\n let pointerX=0,pointerY=0,targetX=0,targetY=0,dragging=false,lastX=0,lastY=0;
 try{
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.setSize(host.clientWidth,host.clientHeight,false);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.15;
  scene=new THREE.Scene();
  camera=new THREE.PerspectiveCamera(34,host.clientWidth/host.clientHeight,.1,100);
  camera.position.set(0,2.0,10.0);
  camera.lookAt(0,.15,0);
  scene.add(new THREE.AmbientLight(0x8bbbd0,1.15));
  const key=new THREE.PointLight(0x52e8df,48,20);key.position.set(-3,4,4);scene.add(key);
  const violet=new THREE.PointLight(0x826cff,32,17);violet.position.set(4,-1,-2);scene.add(violet);
  const group=new THREE.Group();group.scale.setScalar(1.08);scene.add(group);
  const globe=new THREE.Group();globe.position.set(0,1.15,0);group.add(globe);
  const sphere=new THREE.Mesh(new THREE.SphereGeometry(1.52,64,48),new THREE.MeshPhysicalMaterial({color:0x0b718b,metalness:.36,roughness:.27,transparent:true,opacity:.94,clearcoat:1,clearcoatRoughness:.18}));
  globe.add(sphere);
  const wire=new THREE.Mesh(new THREE.SphereGeometry(1.535,32,24),new THREE.MeshBasicMaterial({color:0x75e9ed,wireframe:true,transparent:true,opacity:.18}));
  globe.add(wire);
  const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(1.61,48,32),new THREE.MeshBasicMaterial({color:0x32dce2,transparent:true,opacity:.075,side:THREE.BackSide}));
  globe.add(atmosphere);
  // Stylised luminous land-like contours, deliberately abstract rather than claiming geographic accuracy.
  const landMat=new THREE.LineBasicMaterial({color:0x8de7c7,transparent:true,opacity:.62});
  const patches=[[-.55,.55,.35],[-.05,.12,.42],[.52,.43,.28],[.58,-.28,.3],[-.35,-.5,.26]];
  for(const [x,y,s] of patches){
   const pts=[];for(let i=0;i<=28;i++){const a=i/28*Math.PI*2;const px=x+Math.cos(a)*s*(.8+.18*Math.sin(a*3));const py=y+Math.sin(a)*s*.62;const z=Math.sqrt(Math.max(.03,1.52*1.52-px*px-py*py))+.012;pts.push(new THREE.Vector3(px,py,z));}
   globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),landMat));
  }
  const orbitColors=[0x55d4c4,0x8b7cff,0x65aaff,0x45c7dc];
  const orbitGroups=[];
  for(let i=0;i<4;i++){
   const orbit=new THREE.Group();orbit.position.copy(globe.position);
   orbit.rotation.set([1.12,.68,1.42,.38][i],[.2,1.15,2.2,.8][i],[.1,.7,-.55,1.2][i]);group.add(orbit);orbitGroups.push(orbit);
   const ring=new THREE.Mesh(new THREE.TorusGeometry([2.05,2.35,2.55,2.2][i],[.008,.009,.006,.007][i],8,180),new THREE.MeshBasicMaterial({color:orbitColors[i],transparent:true,opacity:.56}));
   orbit.add(ring);
   const bead=new THREE.Mesh(new THREE.SphereGeometry(.075,16,12),new THREE.MeshBasicMaterial({color:orbitColors[i]}));bead.position.set([2.05,2.35,2.55,2.2][i],0,0);orbit.add(bead);
   const glow=new THREE.PointLight(orbitColors[i],2.5,2.8);bead.add(glow);
  }
  // Floating system nodes orbit at different radii, each with a restrained luminous edge.
  const nodes=new THREE.Group();group.add(nodes);
  const nodeData=[[-2.75,.25,.4,0x55d4c4],[2.8,.15,-.2,0x8b7cff],[-1.9,-1.2,.7,0x65aaff],[2.05,-1.1,.3,0x45c7dc],[.1,2.8,-.3,0x55d4c4]];
  nodeData.forEach(([x,y,z,color],i)=>{
   const mesh=new THREE.Mesh(new THREE.BoxGeometry(.34,.34,.34),new THREE.MeshStandardMaterial({color,metalness:.55,roughness:.25,emissive:color,emissiveIntensity:.22}));
   mesh.position.set(x,y,z);mesh.rotation.set(.35+i*.2,.4+i*.3,.2);nodes.add(mesh);
   const edges=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry),new THREE.LineBasicMaterial({color:0xb7fff8,transparent:true,opacity:.85}));mesh.add(edges);
  });
  // Isometric base: stacked glass platforms with a fine grid.
  const base=new THREE.Group();base.position.set(0,-1.65,0);base.rotation.x=-.18;group.add(base);
  const slabMat=new THREE.MeshStandardMaterial({color:0x102b43,metalness:.7,roughness:.3,transparent:true,opacity:.92});
  const slab=new THREE.Mesh(new THREE.CylinderGeometry(2.7,2.95,.22,6,1),slabMat);slab.rotation.y=Math.PI/6;base.add(slab);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(2.72,2.97,.04,6,1),new THREE.MeshBasicMaterial({color:0x42d9d4,wireframe:true,transparent:true,opacity:.7}));rim.position.y=.13;rim.rotation.y=Math.PI/6;base.add(rim);
  const core=new THREE.Mesh(new THREE.CylinderGeometry(.85,1.02,.42,6),new THREE.MeshStandardMaterial({color:0x193d5b,metalness:.65,roughness:.25,emissive:0x153b58,emissiveIntensity:.35}));core.position.y=.29;core.rotation.y=Math.PI/6;base.add(core);
  const coreRing=new THREE.Mesh(new THREE.TorusGeometry(.78,.018,8,80),new THREE.MeshBasicMaterial({color:0x8b7cff}));coreRing.rotation.x=Math.PI/2;coreRing.position.y=.52;base.add(coreRing);
  // Subtle perspective terrain grid behind the installation.
  const grid=new THREE.GridHelper(12,32,0x3a9ca5,0x24546b);grid.position.set(0,-2.05,-1);grid.material.transparent=true;grid.material.opacity=.22;group.add(grid);
  const dust=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({color:0x8bdde5,size:.025,transparent:true,opacity:.55}));
  const positions=[];for(let i=0;i<160;i++)positions.push((Math.random()-.5)*8,(Math.random()-.5)*6,(Math.random()-.5)*4-1);dust.geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));scene.add(dust);
  function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  observer=new ResizeObserver(resize);observer.observe(host);
  const clock=new THREE.Clock();
  function render(){frame=requestAnimationFrame(render);const t=clock.getElapsedTime();if(!reduce){globe.rotation.y=t*.075;orbitGroups.forEach((o,i)=>o.rotation.z+=([.0018,-.00125,.00105,-.0008][i]));nodes.children.forEach((n,i)=>{n.rotation.x+=.0015;n.rotation.y+=.002; n.position.y=nodeData[i][1]+Math.sin(t*.7+i)*.07;});base.rotation.z=Math.sin(t*.16)*.025;dust.rotation.y=t*.008;}renderer.render(scene,camera);}
  render();
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(frame);else if(!reduce)render();},{passive:true});
 }catch(error){canvas.style.display='none';host.querySelector('.scene-fallback').style.display='block';}
}