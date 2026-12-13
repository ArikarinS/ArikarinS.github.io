import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

const host = document.querySelector("#earth-globe");
const canvas = document.querySelector("#earth-canvas");
if (host && canvas) {
  const motionAllowed = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 5.15);

    scene.add(new THREE.AmbientLight(0x8baac8, 1.05));
    const sun = new THREE.DirectionalLight(0xffffff, 2.5);
    sun.position.set(-3, 2, 4);
    scene.add(sun);
    const rim = new THREE.PointLight(0x36d9df, 1.7, 12);
    rim.position.set(3, -1, -3);
    scene.add(rim);

    const earthGroup = new THREE.Group();
    earthGroup.rotation.z = THREE.MathUtils.degToRad(-13);
    scene.add(earthGroup);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const earthTexture = await loader.loadAsync("https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg");
    earthTexture.colorSpace = THREE.SRGBColorSpace;
    earthTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(1.48, 96, 96),
      new THREE.MeshPhongMaterial({ map: earthTexture, shininess: 18, specular: new THREE.Color(0x345b78) })
    );
    earthGroup.add(earth);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.53, 64, 64),
      new THREE.ShaderMaterial({
        vertexShader: `varying vec3 vNormal; varying vec3 vViewPosition; void main(){vNormal=normalize(normalMatrix*normal);vec4 mvPosition=modelViewMatrix*vec4(position,1.0);vViewPosition=-mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;}`,
        fragmentShader: `varying vec3 vNormal; varying vec3 vViewPosition; void main(){float intensity=pow(0.72-dot(normalize(vNormal),normalize(vViewPosition)),2.2);gl_FragColor=vec4(0.20,0.78,0.92,1.0)*intensity*0.72;}`,
        blending: THREE.AdditiveBlending, side: THREE.BackSide, transparent: true, depthWrite: false
      })
    );
    earthGroup.add(atmosphere);

    const starsGeometry = new THREE.BufferGeometry();
    const starPositions = [];
    for (let i=0;i<450;i++) {
      const radius=4.5+Math.random()*7;
      const theta=Math.random()*Math.PI*2;
      const phi=Math.acos(2*Math.random()-1);
      starPositions.push(radius*Math.sin(phi)*Math.cos(theta),radius*Math.cos(phi),radius*Math.sin(phi)*Math.sin(theta));
    }
    starsGeometry.setAttribute("position",new THREE.Float32BufferAttribute(starPositions,3));
    const stars = new THREE.Points(starsGeometry,new THREE.PointsMaterial({color:0x9dc9e9,size:0.018,transparent:true,opacity:0.65}));
    scene.add(stars);

    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);
    const orbitMaterial = new THREE.MeshBasicMaterial({color:0x63d9ca,transparent:true,opacity:0.58});
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(2.05,0.004,6,180),orbitMaterial);
    orbit.rotation.set(THREE.MathUtils.degToRad(66),THREE.MathUtils.degToRad(22),THREE.MathUtils.degToRad(-24));
    orbitGroup.add(orbit);
    const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(2.28,0.003,6,180),new THREE.MeshBasicMaterial({color:0xa79aff,transparent:true,opacity:0.5}));
    orbit2.rotation.set(THREE.MathUtils.degToRad(22),THREE.MathUtils.degToRad(72),THREE.MathUtils.degToRad(38));
    orbitGroup.add(orbit2);
    const satellite = new THREE.Mesh(new THREE.SphereGeometry(0.045,16,16),new THREE.MeshBasicMaterial({color:0x75fff0}));
    satellite.position.set(2.05,0,0);
    orbit.add(satellite);

    const pointer = {x:0,y:0,targetX:0,targetY:0};
    host.addEventListener("pointermove",event=>{
      const rect=host.getBoundingClientRect();
      pointer.targetY=((event.clientX-rect.left)/rect.width-0.5)*0.22;
      pointer.targetX=((event.clientY-rect.top)/rect.height-0.5)*0.16;
    });
    host.addEventListener("pointerleave",()=>{pointer.targetX=0;pointer.targetY=0;});

    const resize=()=>{
      const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
      renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    };
    new ResizeObserver(resize).observe(host);
    const clock=new THREE.Clock();
    let raf=0;
    const animate=()=>{
      if (motionAllowed) raf=requestAnimationFrame(animate);
      const t=clock.getDelta();
      earth.rotation.y+=motionAllowed ? t*0.105 + pointer.y*0.02 : 0;
      pointer.x+=(pointer.targetX-pointer.x)*0.035;
      pointer.y+=(pointer.targetY-pointer.y)*0.035;
      earthGroup.rotation.x=pointer.x;
      orbitGroup.rotation.y+=t*0.11;
      orbitGroup.rotation.x+=t*0.025;
      stars.rotation.y+=t*0.003;
      renderer.render(scene,camera);
    };
    animate();
    if (motionAllowed) document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAnimationFrame(raf);}else{clock.getDelta();animate();}});
  } catch (error) {
    console.error("Earth renderer could not start:",error);
    host.classList.add("globe-fallback");
  }
} else if (host) {
  host.classList.add("globe-fallback");
}