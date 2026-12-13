import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

const host=document.querySelector("#earth-globe");
const canvas=document.querySelector("#earth-canvas");
if(host&&canvas){
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  try{
    const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
    renderer.setSize(host.clientWidth,host.clientHeight,false);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.3;

    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(32,1,.1,100);
    camera.position.set(0,0,8.4);
    scene.add(new THREE.AmbientLight(0xa9c9dd,1.5));
    const key=new THREE.PointLight(0x37fff0,3.8,16);key.position.set(-3,3,5);scene.add(key);
    const violet=new THREE.PointLight(0x8c6bff,2.8,14);violet.position.set(3,-2,3);scene.add(violet);

    const starsGeo=new THREE.BufferGeometry(),positions=[];
    for(let i=0;i<220;i++){const x=(Math.random()-.5)*13,y=(Math.random()-.5)*9,z=-2-Math.random()*8;positions.push(x,y,z);}
    starsGeo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
    scene.add(new THREE.Points(starsGeo,new THREE.PointsMaterial({color:0x9bc8dd,size:.014,transparent:true,opacity:.55})));

    const root=new THREE.Group();scene.add(root);
    // Central faceted glass cube, kept visually secondary to the Bitcoin mark.
    const cubeGeo=new THREE.BoxGeometry(1.12,1.12,1.12);
    const cube=new THREE.Mesh(cubeGeo,new THREE.MeshPhysicalMaterial({color:0x087f9c,metalness:.25,roughness:.16,transparent:true,opacity:.18,transmission:.35,thickness:.6,clearcoat:1,side:THREE.DoubleSide}));
    cube.rotation.set(.42,.58,.18);root.add(cube);
    const edges=new THREE.LineSegments(new THREE.EdgesGeometry(cubeGeo),new THREE.LineBasicMaterial({color:0x70fff0,transparent:true,opacity:.8}));
    edges.rotation.copy(cube.rotation);root.add(edges);

    // Large front-facing Bitcoin medallion with a crisp, high-contrast mark.
    const coinCanvas=document.createElement("canvas");coinCanvas.width=512;coinCanvas.height=512;
    const ctx=coinCanvas.getContext("2d");
    const gold=ctx.createRadialGradient(165,145,18,256,256,250);
    gold.addColorStop(0,"#fff4c8");gold.addColorStop(.28,"#ffc84f");gold.addColorStop(.7,"#e89116");gold.addColorStop(1,"#9b4c08");
    ctx.fillStyle=gold;ctx.beginPath();ctx.arc(256,256,224,0,Math.PI*2);ctx.fill();
    ctx.lineWidth=12;ctx.strokeStyle="#ffe6a2";ctx.stroke();
    ctx.fillStyle="#fffdf5";ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 310px Arial";ctx.fillText("₿",256,267);
    const tex=new THREE.CanvasTexture(coinCanvas);tex.colorSpace=THREE.SRGBColorSpace;
    const coin=new THREE.Mesh(new THREE.CircleGeometry(.52,72),new THREE.MeshBasicMaterial({map:tex,depthTest:false}));
    coin.position.set(0,0,1.05);root.add(coin);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.535,.025,10,80),new THREE.MeshBasicMaterial({color:0xffd36b,depthTest:false}));
    rim.position.set(0,0,1.06);root.add(rim);

    function tokenTexture(symbol,label,accent){
      const c=document.createElement("canvas");c.width=512;c.height=512;
      const g=c.getContext("2d");
      const bg=g.createLinearGradient(30,20,480,500);bg.addColorStop(0,"#12384f");bg.addColorStop(.55,"#101c3a");bg.addColorStop(1,"#211c4b");
      g.shadowColor=accent;g.shadowBlur=30;g.fillStyle=bg;g.beginPath();g.roundRect(42,42,428,428,82);g.fill();
      g.shadowBlur=0;g.lineWidth=8;g.strokeStyle=accent;g.stroke();
      g.fillStyle="#f7ffff";g.textAlign="center";g.textBaseline="middle";g.font="bold 190px Arial";g.fillText(symbol,256,210);
      g.fillStyle=accent;g.font="bold 58px Arial";g.fillText(label,256,365);
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
    }
    const specs=[
      {r:1.72,tilt:[.48,.12,.18],speed:.24,items:[["Ξ","ETH","#61e9ff"],["◎","SOL","#b5a0ff"],["X","XRP","#79d9ff"]]},
      {r:2.02,tilt:[-.28,.62,-.25],speed:-.18,items:[["P","POL","#b69aff"],["A","ADA","#65dfff"]]},
      {r:1.88,tilt:[.88,-.38,.48],speed:.30,items:[["D","DOT","#eea0ff"],["⬡","LINK","#91a4ff"]]}
    ];
    const orbitObjects=[];
    for(const spec of specs){
      const orbit=new THREE.Group();orbit.rotation.set(...spec.tilt);root.add(orbit);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(spec.r,.008,6,220),new THREE.MeshBasicMaterial({color:0x60dccc,transparent:true,opacity:.48}));
      orbit.add(ring);
      const tokens=spec.items.map((item,index)=>{
        const material=new THREE.MeshBasicMaterial({map:tokenTexture(...item),transparent:true,side:THREE.DoubleSide,depthWrite:false});
        const card=new THREE.Mesh(new THREE.PlaneGeometry(.48,.48),material);
        scene.add(card);
        return {card,angle:index*Math.PI*2/spec.items.length+.25};
      });
      orbitObjects.push({orbit,r:spec.r,speed:spec.speed,tokens});
    }

    const pointer={x:0,y:0,tx:0,ty:0};
    host.addEventListener("pointermove",e=>{const r=host.getBoundingClientRect();pointer.ty=((e.clientX-r.left)/r.width-.5)*.22;pointer.tx=((e.clientY-r.top)/r.height-.5)*.16;});
    host.addEventListener("pointerleave",()=>{pointer.tx=0;pointer.ty=0;});
    const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
    new ResizeObserver(resize).observe(host);
    const clock=new THREE.Clock();
    function frame(){
      const dt=Math.min(clock.getDelta(),.04);
      pointer.x+=(pointer.tx-pointer.x)*.035;pointer.y+=(pointer.ty-pointer.y)*.035;
      root.rotation.x=pointer.x;root.rotation.y=pointer.y;
      if(!reduced){
        cube.rotation.y+=dt*.16;edges.rotation.y=cube.rotation.y;
        orbitObjects.forEach(o=>{
          o.orbit.rotation.y+=dt*o.speed;
          o.orbit.rotation.z+=dt*o.speed*.12;
          o.tokens.forEach(t=>{
            t.angle+=dt*o.speed;
            const p=o.orbit.localToWorld(new THREE.Vector3(Math.cos(t.angle)*o.r,Math.sin(t.angle)*o.r,0));
            t.card.position.copy(p);
            t.card.quaternion.copy(camera.quaternion);
          });
        });
        requestAnimationFrame(frame);
      }else{
        orbitObjects.forEach(o=>o.tokens.forEach(t=>{const p=o.orbit.localToWorld(new THREE.Vector3(Math.cos(t.angle)*o.r,Math.sin(t.angle)*o.r,0));t.card.position.copy(p);t.card.quaternion.copy(camera.quaternion);}));
      }
      renderer.render(scene,camera);
    }
    frame();
  }catch(err){console.error("Crypto orbital hero failed",err);host.classList.add("globe-fallback");}
}