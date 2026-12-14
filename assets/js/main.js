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


/* Multidirectional particle network inspired by the Terra Wallet reference.
   Original canvas implementation: drifting points, dynamic links and soft signal trails. */
(function initHeroParticleNetwork(){
  const hero=document.querySelector(".hero");
  if(!hero||hero.querySelector(".hero-flow-lines"))return;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const canvas=document.createElement("canvas");
  canvas.className="hero-flow-lines";
  canvas.setAttribute("aria-hidden","true");
  hero.prepend(canvas);
  const ctx=canvas.getContext("2d",{alpha:true});
  if(!ctx)return;
  let w=0,h=0,dpr=1,raf=0,visible=true,last=0;
  const particles=[];
  const rand=(a,b)=>a+Math.random()*(b-a);
  function seed(){
    particles.length=0;
    const count=Math.max(26,Math.min(54,Math.round(w/24)));
    for(let i=0;i<count;i++){
      const angle=rand(0,Math.PI*2),speed=rand(.10,.28);
      particles.push({
        x:rand(w*.28,w),y:rand(0,h),
        vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
        ax:rand(-.004,.004),ay:rand(-.004,.004),
        r:rand(.7,1.55),phase:rand(0,Math.PI*2),
        pulse:rand(.55,1)
      });
    }
  }
  function resize(){
    const r=hero.getBoundingClientRect();
    w=r.width;h=r.height;dpr=Math.min(window.devicePixelRatio||1,1.5);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    seed();
  }
  function draw(t){
    ctx.clearRect(0,0,w,h);
    // Each point has its own velocity and gently changing heading.
    particles.forEach((p,i)=>{
      p.vx+=p.ax+Math.sin(t*.00022+p.phase)*.0018;
      p.vy+=p.ay+Math.cos(t*.00019+p.phase)*.0018;
      const speed=Math.hypot(p.vx,p.vy),max=.34;
      if(speed>max){p.vx=p.vx/speed*max;p.vy=p.vy/speed*max}
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<w*.25||p.x>w+4)p.vx*=-1;
      if(p.y<4||p.y>h-4)p.vy*=-1;
      p.x=Math.max(w*.25,Math.min(w,p.x));
      p.y=Math.max(2,Math.min(h-2,p.y));
    });
    // Draw short-lived links only between nearby points, so the network reshapes naturally.
    const linkDistance=Math.min(142,Math.max(92,w*.19));
    for(let i=0;i<particles.length;i++){
      const a=particles[i];
      for(let j=i+1;j<particles.length;j++){
        const b=particles[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
        if(d<linkDistance){
          const alpha=(1-d/linkDistance)*.19;
          ctx.strokeStyle="rgba(75,177,207,"+alpha+")";
          ctx.lineWidth=.65;
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
        }
      }
    }
    // Tiny nodes and occasional moving signal glints; no icons or large glowing orbs.
    particles.forEach((p,i)=>{
      const shimmer=.55+.45*Math.sin(t*.0011+p.phase);
      ctx.beginPath();
      ctx.fillStyle="rgba(105,205,224,"+(.32+shimmer*.34)+")";
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
      if(i%5===0){
        const tail=7;
        ctx.beginPath();
        ctx.strokeStyle="rgba(115,190,226,"+(.12+shimmer*.12)+")";
        ctx.lineWidth=.7;
        ctx.moveTo(p.x-p.vx*tail*3,p.y-p.vy*tail*3);
        ctx.lineTo(p.x,p.y);ctx.stroke();
      }
    });
  }
  function animate(t){
    if(!visible){raf=0;return}
    if(t-last>30){draw(t);last=t}
    raf=requestAnimationFrame(animate);
  }
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible&&!raf)raf=requestAnimationFrame(animate);
    if(!visible&&raf){cancelAnimationFrame(raf);raf=0}
  });
  observer.observe(hero);
  window.addEventListener("resize",resize,{passive:true});
  resize();raf=requestAnimationFrame(animate);
})();
