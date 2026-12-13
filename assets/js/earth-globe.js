import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

const host = document.querySelector("#earth-globe");
const canvas = document.querySelector("#earth-canvas");
if (host && canvas) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    const renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
    renderer.setSize(host.clientWidth,host.clientHeight,false);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.25;

    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(38,1,0.1,100);
    camera.position.set(0,0,6.25);
    scene.add(new THREE.AmbientLight(0x9abbd5,1.5));
    const key=new THREE.PointLight(0x35f4e5,3.2,12);key.position.set(-2.8,2.8,4);scene.add(key);
    const fill=new THREE.PointLight(0x527cff,2.2,10);fill.position.set(3,-1,2);scene.add(fill);
    const back=new THREE.PointLight(0x8a4dff,2.8,10);back.position.set(0,2,-3);scene.add(back);

    const starGeo=new THREE.BufferGeometry(),starPos=[];
    for(let i=0;i<380;i++){const r=5+Math.random()*7,a=Math.random()*Math.PI*2,b=Math.acos(2*Math.random()-1);starPos.push(r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a));}
    starGeo.setAttribute("position",new THREE.Float32BufferAttribute(starPos,3));
    const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0x9acbdf,size:.018,transparent:true,opacity:.7}));scene.add(stars);

    const system=new THREE.Group();system.rotation.z=-.12;scene.add(system);
    const core=new THREE.Group();system.add(core);

    const crystal=new THREE.Mesh(new THREE.BoxGeometry(1.48,1.48,1.48),new THREE.MeshPhysicalMaterial({color:0x0c7890,metalness:.42,roughness:.16,transmission:.12,transparent:true,opacity:.82,clearcoat:1,clearcoatRoughness:.08,emissive:0x063b54,emissiveIntensity:.8}));
    crystal.rotation.set(.48,.62,.28);core.add(crystal);
    const edges=new THREE.LineSegments(new THREE.EdgesGeometry(crystal.geometry),new THREE.LineBasicMaterial({color:0x72fff0,transparent:true,opacity:.95}));
    edges.rotation.copy(crystal.rotation);core.add(edges);

    function labelTexture(text,sub,color="#68fff0"){
      const c=document.createElement("canvas");c.width=512;c.height=512;
      const x=c.getContext("2d");
      x.clearRect(0,0,512,512);
      x.shadowColor=color;x.shadowBlur=32;
      const g=x.createLinearGradient(50,50,460,460);g.addColorStop(0,"#143e59");g.addColorStop(.5,"#101b3c");g.addColorStop(1,"#29204d");
      x.fillStyle=g;x.beginPath();x.roundRect(48,48,416,416,76);x.fill();
      x.shadowBlur=0;x.lineWidth=5;x.strokeStyle=color;x.stroke();
      x.fillStyle="#f2ffff";x.textAlign="center";x.textBaseline="middle";
      x.font="bold 190px Arial";x.fillText(text,256,sub?218:258);
      if(sub){x.fillStyle=color;x.font="bold 52px Arial";x.fillText(sub,256,365);}
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
    }
    const btcCanvas=document.createElement("canvas");btcCanvas.width=512;btcCanvas.height=512;
    const bx=btcCanvas.getContext("2d");
    const bg=bx.createRadialGradient(256,210,20,256,256,250);bg.addColorStop(0,"#fff1b1");bg.addColorStop(.35,"#f6a623");bg.addColorStop(1,"#a84b08");
    bx.fillStyle=bg;bx.beginPath();bx.arc(256,256,220,0,Math.PI*2);bx.fill();
    bx.lineWidth=8;bx.strokeStyle="#ffe8a0";bx.stroke();
    bx.fillStyle="#fff8dc";bx.textAlign="center";bx.textBaseline="middle";bx.font="bold 300px Arial";bx.fillText("₿",256,270);
    const btcTexture=new THREE.CanvasTexture(btcCanvas);btcTexture.colorSpace=THREE.SRGBColorSpace;
    const coin=new THREE.Mesh(new THREE.CylinderGeometry(.56,.56,.14,64),new THREE.MeshPhysicalMaterial({map:btcTexture,metalness:.55,roughness:.22,emissive:0x8c4d09,emissiveIntensity:.35}));
    coin.rotation.x=Math.PI/2;core.add(coin);
    const coinRim=new THREE.Mesh(new THREE.TorusGeometry(.57,.035,12,80),new THREE.MeshBasicMaterial({color:0xffd36b}));coin.add(coinRim);
    const halo=new THREE.Mesh(new THREE.SphereGeometry(1.12,48,48),new THREE.MeshBasicMaterial({color:0x08d9d4,transparent:true,opacity:.055,side:THREE.BackSide}));core.add(halo);

    const orbitSpecs=[
      {r:2.0,tilt:[.95,.2,.35],speed:.48,color:0x55f4e5,items:[["Ξ","ETH"],["◎","SOL"],["X","XRP"]]},
      {r:2.38,tilt:[.25,1.05,-.48],speed:-.32,color:0x9b83ff,items:[["⬡","POL"],["⬡","LINK"]]},
      {r:1.78,tilt:[1.3,-.55,.9],speed:.66,color:0x54aaff,items:[["A","ADA"],["D","DOT"]]}
    ];
    const orbitGroups=[];
    for(const spec of orbitSpecs){
      const ringGroup=new THREE.Group();ringGroup.rotation.set(...spec.tilt);system.add(ringGroup);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(spec.r,.006,6,180),new THREE.MeshBasicMaterial({color:spec.color,transparent:true,opacity:.55}));ringGroup.add(ring);
      const satellites=[];
      spec.items.forEach((item,index)=>{
        const material=new THREE.MeshBasicMaterial({map:labelTexture(item[0],item[1],spec.color===0x9b83ff?"#b6a4ff":"#65fff0"),transparent:true});
        const badge=new THREE.Mesh(new THREE.PlaneGeometry(.56,.56),material);
        const holder=new THREE.Group();holder.add(badge);ringGroup.add(holder);
        const glow=new THREE.Sprite(new THREE.SpriteMaterial({color:spec.color,transparent:true,opacity:.24,blending:THREE.AdditiveBlending}));
        glow.scale.set(.9,.9,1);holder.add(glow);
        satellites.push({holder,badge,angle:(Math.PI*2*index/spec.items.length)+(spec.items.length===2?.6:0)});
      });
      orbitGroups.push({group:ringGroup,satellites,speed:spec.speed,r:spec.r});
    }

    const pointer={x:0,y:0,tx:0,ty:0};
    host.addEventListener("pointermove",e=>{const r=host.getBoundingClientRect();pointer.ty=((e.clientX-r.left)/r.width-.5)*.3;pointer.tx=((e.clientY-r.top)/r.height-.5)*.22;});
    host.addEventListener("pointerleave",()=>{pointer.tx=0;pointer.ty=0;});
    const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
    new ResizeObserver(resize).observe(host);
    const clock=new THREE.Clock();
    function render(){
      const dt=Math.min(clock.getDelta(),.04);
      pointer.x+=(pointer.tx-pointer.x)*.035;pointer.y+=(pointer.ty-pointer.y)*.035;
      system.rotation.y=pointer.y;
      system.rotation.x=pointer.x;
      if(!reducedMotion){
        core.rotation.y+=dt*.22;
        core.rotation.x+=dt*.08;
        crystal.rotation.y+=dt*.12;
        edges.rotation.y=crystal.rotation.y;
        coin.rotation.z+=dt*.12;
        orbitGroups.forEach(o=>{
          o.group.rotation.y+=dt*o.speed;
          o.group.rotation.z+=dt*o.speed*.17;
          o.satellites.forEach(s=>{
            s.angle+=dt*o.speed;
            s.holder.position.set(Math.cos(s.angle)*o.r,Math.sin(s.angle)*o.r,0);
            s.badge.lookAt(camera.position);
          });
        });
        stars.rotation.y+=dt*.003;
        requestAnimationFrame(render);
      }
      renderer.render(scene,camera);
    }
    render();
  }catch(error){console.error("Web3 orbital scene failed:",error);host.classList.add("globe-fallback");}
}