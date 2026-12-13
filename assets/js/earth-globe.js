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
    renderer.toneMappingExposure=1.18;

    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(36,1,.1,100);
    camera.position.set(0,0,6.6);
    scene.add(new THREE.AmbientLight(0x9bbbd0,1.45));
    const key=new THREE.DirectionalLight(0x8ffff4,2.6);key.position.set(-3,3,5);scene.add(key);
    const fill=new THREE.PointLight(0x625bff,2.4,12);fill.position.set(3,-1,3);scene.add(fill);
    const rim=new THREE.PointLight(0x25c9ff,2.5,10);rim.position.set(0,2,-3);scene.add(rim);

    const starsGeo=new THREE.BufferGeometry(),starsPos=[];
    for(let i=0;i<280;i++){const r=5+Math.random()*7,a=Math.random()*Math.PI*2,b=Math.acos(2*Math.random()-1);starsPos.push(r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a));}
    starsGeo.setAttribute("position",new THREE.Float32BufferAttribute(starsPos,3));
    scene.add(new THREE.Points(starsGeo,new THREE.PointsMaterial({color:0x9ecbdf,size:.014,transparent:true,opacity:.5})));

    const stage=new THREE.Group();stage.rotation.z=-.12;scene.add(stage);
    const center=new THREE.Group();stage.add(center);
    const cubeGeo=new THREE.BoxGeometry(1.22,1.22,1.22);
    const glass=new THREE.Mesh(cubeGeo,new THREE.MeshPhysicalMaterial({color:0x147e9d,metalness:.32,roughness:.12,transparent:true,opacity:.24,transmission:.28,thickness:.5,clearcoat:1,side:THREE.DoubleSide}));
    glass.rotation.set(.42,.58,.18);center.add(glass);
    const wire=new THREE.LineSegments(new THREE.EdgesGeometry(cubeGeo),new THREE.LineBasicMaterial({color:0x7cfff1,transparent:true,opacity:.9}));
    wire.rotation.copy(glass.rotation);center.add(wire);

    // Gold Bitcoin medallion, deliberately kept in front of the glass cube.
    const coinCanvas=document.createElement("canvas");coinCanvas.width=512;coinCanvas.height=512;
    const cx=coinCanvas.getContext("2d");
    const gold=cx.createRadialGradient(170,145,20,256,256,245);
    gold.addColorStop(0,"#fff2bd");gold.addColorStop(.32,"#ffc34e");gold.addColorStop(.72,"#e58a13");gold.addColorStop(1,"#8d4307");
    cx.fillStyle=gold;cx.beginPath();cx.arc(256,256,224,0,Math.PI*2);cx.fill();
    cx.lineWidth=12;cx.strokeStyle="#ffe6a0";cx.stroke();
    cx.fillStyle="#fff9e8";cx.textAlign="center";cx.textBaseline="middle";cx.font="bold 300px Arial";cx.fillText("₿",256,270);
    const coinTex=new THREE.CanvasTexture(coinCanvas);coinTex.colorSpace=THREE.SRGBColorSpace;
    const logo=new THREE.Group();stage.add(logo);
    const coin=new THREE.Mesh(new THREE.CircleGeometry(.43,64),new THREE.MeshBasicMaterial({map:coinTex,depthTest:false}));
    coin.position.z=1.05;logo.add(coin);
    const coinEdge=new THREE.Mesh(new THREE.TorusGeometry(.435,.025,10,72),new THREE.MeshBasicMaterial({color:0xffd778,depthTest:false}));
    coinEdge.position.z=1.06;logo.add(coinEdge);

    // Soft, restrained centre glow.
    const glowCanvas=document.createElement("canvas");glowCanvas.width=128;glowCanvas.height=128;
    const gx=glowCanvas.getContext("2d"),grad=gx.createRadialGradient(64,64,2,64,64,64);
    grad.addColorStop(0,"rgba(51,255,232,.28)");grad.addColorStop(1,"rgba(51,255,232,0)");
    gx.fillStyle=grad;gx.fillRect(0,0,128,128);
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(2.5,2.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(glowCanvas),transparent:true,depthWrite:false}));
    glow.position.z=-.8;center.add(glow);

    function makeToken(symbol,name,accent){
      const c=document.createElement("canvas");c.width=512;c.height=512;
      const x=c.getContext("2d");
      x.shadowColor=accent;x.shadowBlur=24;
      const bg=x.createLinearGradient(30,20,480,500);
      bg.addColorStop(0,"#12364c");bg.addColorStop(.55,"#111c3a");bg.addColorStop(1,"#211d4c");
      x.fillStyle=bg;x.beginPath();x.roundRect(42,42,428,428,76);x.fill();
      x.shadowBlur=0;x.lineWidth=7;x.strokeStyle=accent;x.stroke();
      x.fillStyle="#f3ffff";x.textAlign="center";x.textBaseline="middle";
      x.font="bold 190px Arial";x.fillText(symbol,256,218);
      x.fillStyle=accent;x.font="bold 54px Arial";x.fillText(name,256,365);
      const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
      const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide,depthWrite:false});
      const card=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),material);
      return card;
    }
    const orbitSpecs=[
      {radius:1.95,tilt:[.9,.15,.25],speed:.38,tokens:[["Ξ","ETH","#69e7ff"],["◎","SOL","#b69aff"],["X","XRP","#7dd8ff"]]},
      {radius:2.25,tilt:[.28,1.02,-.45],speed:-.28,tokens:[["⬡","LINK","#8c9dff"],["P","POL","#bd9cff"]]},
      {radius:1.82,tilt:[1.24,-.55,.8],speed:.48,tokens:[["A","ADA","#66dfff"],["D","DOT","#f09cff"]]}
    ];
    const orbits=[];
    for(const spec of orbitSpecs){
      const group=new THREE.Group();group.rotation.set(...spec.tilt);stage.add(group);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(spec.radius,.006,5,180),new THREE.MeshBasicMaterial({color:0x62dfd3,transparent:true,opacity:.42}));
      group.add(ring);
      const tokens=spec.tokens.map((item,i)=>{
        const card=makeToken(...item);
        group.add(card);
        return {card,angle:(Math.PI*2*i/spec.tokens.length)+.35};
      });
      orbits.push({group,radius:spec.radius,speed:spec.speed,tokens});
    }

    const pointer={x:0,y:0,tx:0,ty:0};
    host.addEventListener("pointermove",e=>{const r=host.getBoundingClientRect();pointer.ty=((e.clientX-r.left)/r.width-.5)*.24;pointer.tx=((e.clientY-r.top)/r.height-.5)*.18;});
    host.addEventListener("pointerleave",()=>{pointer.tx=0;pointer.ty=0;});
    const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
    new ResizeObserver(resize).observe(host);
    const clock=new THREE.Clock();
    function draw(){
      const dt=Math.min(clock.getDelta(),.04);
      pointer.x+=(pointer.tx-pointer.x)*.04;pointer.y+=(pointer.ty-pointer.y)*.04;
      stage.rotation.x=pointer.x;stage.rotation.y=pointer.y;logo.rotation.x=pointer.x;logo.rotation.y=pointer.y;
      if(!reduced){
        glass.rotation.y+=dt*.12;
        wire.rotation.y=glass.rotation.y;
        orbits.forEach(o=>{
          o.group.rotation.y+=dt*o.speed;
          o.group.rotation.z+=dt*o.speed*.12;
          o.tokens.forEach(t=>{
            t.angle+=dt*o.speed;
            t.card.position.set(Math.cos(t.angle)*o.radius,Math.sin(t.angle)*o.radius,0);
            t.card.lookAt(camera.position);
          });
        });
        requestAnimationFrame(draw);
      }else{
        orbits.forEach(o=>o.tokens.forEach(t=>{t.card.position.set(Math.cos(t.angle)*o.radius,Math.sin(t.angle)*o.radius,0);t.card.quaternion.copy(camera.quaternion);}));
      }
      renderer.render(scene,camera);
    }
    draw();
  }catch(error){console.error("Orbital crypto hero failed:",error);host.classList.add("globe-fallback");}
}