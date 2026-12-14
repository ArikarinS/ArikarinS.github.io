const $=(selector,root=document)=>root.querySelector(selector);const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const year=$("#current-year");if(year)year.textContent=new Date().getFullYear();
const themeButton=$("#theme-toggle");if(localStorage.getItem("portfolio-theme")==="light")document.body.classList.add("light");themeButton?.addEventListener("click",()=>{document.body.classList.toggle("light");localStorage.setItem("portfolio-theme",document.body.classList.contains("light")?"light":"dark")});
const menuButton=$("#menu-toggle"),nav=$("#site-nav");menuButton?.addEventListener("click",()=>{const open=nav.classList.toggle("open");menuButton.setAttribute("aria-expanded",String(open));menuButton.setAttribute("aria-label",open?"Close navigation":"Open navigation")});$$("a",nav).forEach(link=>link.addEventListener("click",()=>{nav.classList.remove("open");menuButton?.setAttribute("aria-expanded","false")}));
$$(".timeline-trigger").forEach(button=>button.addEventListener("click",()=>{const content=button.nextElementSibling,expanded=button.getAttribute("aria-expanded")==="true";button.setAttribute("aria-expanded",String(!expanded));content.hidden=expanded;$(".timeline-plus",button).textContent=expanded?"＋":"−"}));
$$(".filter-button").forEach(button=>button.addEventListener("click",()=>{const filter=button.dataset.filter;$$(".filter-button").forEach(item=>item.classList.toggle("active",item===button));$$(".project-card").forEach(card=>{card.hidden=filter!=="all"&&!card.dataset.category.split(" ").includes(filter)})}));
async function loadGitHubStats(){const status=$("#github-status"),summary=$("#github-summary");try{const response=await fetch("https://api.github.com/users/ArikarinS/repos?per_page=100&sort=updated");if(!response.ok)throw new Error("GitHub API unavailable");const repos=await response.json();$("#repo-count").textContent=repos.length;$("#star-count").textContent=repos.reduce((sum,repo)=>sum+repo.stargazers_count,0);$("#fork-count").textContent=repos.reduce((sum,repo)=>sum+repo.forks_count,0);status.textContent="Public work, openly documented.";summary.textContent="Live public repository metadata. Counts reflect the profile when retrieved."}catch(error){status.textContent="GitHub profile";summary.textContent="Live statistics are temporarily unavailable. Repository links remain accessible."}}loadGitHubStats();

/* Consistent smooth in-page navigation with sticky-header offset. */
const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.addEventListener("click",event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link)return;
  const id=link.getAttribute("href").slice(1);
  if(!id)return;
  const target=document.getElementById(id);
  if(!target)return;
  event.preventDefault();
  target.scrollIntoView({behavior:reduceMotion?"auto":"smooth",block:"start"});
  if(history.replaceState)history.replaceState(null,"", "#"+id);
});


/* Subtle scroll-reactive ambient elements */
(function initScrollFloaters(){
  if(document.querySelector(".scroll-float-layer"))return;
  const layer=document.createElement("div");
  layer.className="scroll-float-layer";
  layer.setAttribute("aria-hidden","true");
  layer.innerHTML='<span class="float-orb float-orb-a"></span><span class="float-orb float-orb-b"></span><span class="float-ring float-ring-a"></span><span class="float-ring float-ring-b"></span><span class="float-cross"></span>';
  document.body.appendChild(layer);
  const items=[...layer.children];
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ticking=false;
  const update=()=>{
    const y=window.scrollY||0;
    items.forEach((item,index)=>{
      const speed=[0.12,-0.075,0.045,-0.035,0.09][index];
      const drift=Math.max(-90,Math.min(90,y*speed));
      item.style.setProperty("--scroll-drift",drift+"px");
    });
    ticking=false;
  };
  if(!reduced){
    window.addEventListener("scroll",()=>{if(!ticking){window.requestAnimationFrame(update);ticking=true}},{passive:true});
    update();
  }
})();


/* Seasonal falling snow. */
(function initChristmasSnow(){
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const snow=document.createElement("div");snow.className="holiday-snow";snow.setAttribute("aria-hidden","true");
  if(!reduced){
    const flakes=["✦","❄","❅","·"];
    for(let i=0;i<34;i++){
      const flake=document.createElement("span");flake.className="holiday-snowflake";flake.textContent=flakes[i%flakes.length];
      flake.style.setProperty("--x",(Math.random()*100)+"vw");
      flake.style.setProperty("--size",(8+Math.random()*11)+"px");
      flake.style.setProperty("--opacity",(.28+Math.random()*.55).toFixed(2));
      flake.style.setProperty("--duration",(10+Math.random()*15)+"s");
      flake.style.setProperty("--delay",(-Math.random()*24)+"s");
      flake.style.setProperty("--sway",(Math.random()*70-35)+"px");snow.appendChild(flake);
    }
  }
  document.body.appendChild(snow);
})();


/* Animated network nodes and travelling data pulses in the hero background. */
(function initHeroNetwork(){
  const hero=document.querySelector(".hero");
  if(!hero||hero.querySelector(".hero-network-canvas"))return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduced)return;
  const canvas=document.createElement("canvas");
  canvas.className="hero-network-canvas";
  canvas.setAttribute("aria-hidden","true");
  hero.prepend(canvas);
  const ctx=canvas.getContext("2d",{alpha:true});
  if(!ctx)return;
  let width=0,height=0,frame=0,visible=true,last=0;
  const nodes=[];
  const count=34;
  const rand=(min,max)=>min+Math.random()*(max-min);
  function resize(){
    const rect=hero.getBoundingClientRect();
    const dpr=Math.min(window.devicePixelRatio||1,1.5);
    width=rect.width;height=rect.height;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    nodes.length=0;
    for(let i=0;i<count;i++)nodes.push({
      x:rand(width*.34,width+20),y:rand(0,height),
      vx:rand(-.13,.18),vy:rand(-.12,.12),r:rand(1.4,3.1),
      phase:rand(0,Math.PI*2),speed:rand(.35,.8)
    });
    draw(0);
  }
  function draw(time){
    ctx.clearRect(0,0,width,height);
    const maxDist=Math.min(190,width*.24);
    // Fine connecting lines form a living, shifting network.
    for(let i=0;i<nodes.length;i++){
      const a=nodes[i];
      for(let j=i+1;j<nodes.length;j++){
        const b=nodes[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
        if(d<maxDist){
          const alpha=(1-d/maxDist)*.19;
          ctx.strokeStyle="rgba(52,177,204,"+alpha+")";
          ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
          // A travelling pulse moves along selected links.
          if((i*7+j)%5===0){
            const progress=((time*.000055*(1+(i%3)*.22)+(i+j)*.137)%1);
            const px=a.x+dx*progress,py=a.y+dy*progress;
            ctx.beginPath();ctx.fillStyle="rgba(100,220,239,"+(alpha*4.8)+")";
            ctx.shadowColor="#42c8e8";ctx.shadowBlur=8;ctx.arc(px,py,1.5,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
          }
        }
      }
    }
    nodes.forEach((n,i)=>{
      const pulse=.5+.5*Math.sin(time*.001*n.speed+n.phase);
      const radius=n.r+pulse*.9;
      ctx.beginPath();ctx.fillStyle="rgba(50,196,213,"+(.1+pulse*.12)+")";
      ctx.arc(n.x,n.y,radius*4.2,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.fillStyle=i%4===0?"rgba(113,166,255,.95)":"rgba(68,218,218,.92)";
      ctx.shadowColor=i%4===0?"#71a6ff":"#44dada";ctx.shadowBlur=9+pulse*7;
      ctx.arc(n.x,n.y,radius,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      n.x+=n.vx;n.y+=n.vy;
      if(n.x<width*.32||n.x>width+12)n.vx*=-1;
      if(n.y<-12||n.y>height+12)n.vy*=-1;
    });
  }
  function animate(time){
    if(!visible)return;
    if(time-last>30){draw(time);last=time}
    frame=requestAnimationFrame(animate);
  }
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible&&!frame)frame=requestAnimationFrame(animate);
    else if(!visible&&frame){cancelAnimationFrame(frame);frame=0}
  },{threshold:0});
  observer.observe(hero);
  window.addEventListener("resize",resize,{passive:true});
  resize();
  frame=requestAnimationFrame(animate);
})();
