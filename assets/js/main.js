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


/* Designed, low-density crypto network: curved routes, travelling particles and orbiting token marks. */
(function initHeroCryptoNetwork(){
  const hero=document.querySelector(".hero");
  if(!hero||hero.querySelector(".hero-crypto-network"))return;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const canvas=document.createElement("canvas");
  canvas.className="hero-crypto-network";
  canvas.setAttribute("aria-hidden","true");
  hero.prepend(canvas);
  const ctx=canvas.getContext("2d",{alpha:true});
  if(!ctx)return;
  let w=0,h=0,dpr=1,raf=0,visible=true,last=0;
  const routes=[
    [[.30,.12],[.48,-.02],[.68,.22],[.83,.08]],
    [[.24,.78],[.42,.56],[.62,.72],[.83,.48]],
    [[.48,.98],[.58,.72],[.78,.86],[1.02,.62]],
    [[.62,.05],[.76,.25],[.91,.18],[1.04,.30]],
    [[.28,.40],[.46,.24],[.64,.42],[.80,.32]],
    [[.70,.98],[.80,.72],[.92,.80],[1.05,.68]]
  ];
  const tokens=[
    {x:.34,y:.20,s:15,g:"₿",c:"#e9ad68",p:.4},
    {x:.76,y:.15,s:13,g:"Ξ",c:"#91a9ff",p:1.7},
    {x:.91,y:.40,s:12,g:"◎",c:"#63d9ca",p:2.4},
    {x:.57,y:.86,s:13,g:"◈",c:"#a99aff",p:.9},
    {x:.98,y:.72,s:11,g:"₿",c:"#e9ad68",p:2.9}
  ];
  const curve=(pts,t)=>{
    const mt=1-t;
    return {
      x:mt*mt*mt*pts[0][0]*w+3*mt*mt*t*pts[1][0]*w+3*mt*t*t*pts[2][0]*w+t*t*t*pts[3][0]*w,
      y:mt*mt*mt*pts[0][1]*h+3*mt*mt*t*pts[1][1]*h+3*mt*t*t*pts[2][1]*h+t*t*t*pts[3][1]*h
    };
  };
  function resize(){
    const r=hero.getBoundingClientRect();
    w=r.width;h=r.height;dpr=Math.min(devicePixelRatio||1,1.5);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function draw(time){
    ctx.clearRect(0,0,w,h);
    routes.forEach((pts,index)=>{
      ctx.beginPath();
      ctx.moveTo(pts[0][0]*w,pts[0][1]*h);
      ctx.bezierCurveTo(pts[1][0]*w,pts[1][1]*h,pts[2][0]*w,pts[2][1]*h,pts[3][0]*w,pts[3][1]*h);
      ctx.setLineDash(index%2?[2,7]:[1,5]);
      ctx.lineWidth=1;
      ctx.strokeStyle=index%2?"rgba(107,143,255,.18)":"rgba(61,205,210,.2)";
      ctx.stroke();ctx.setLineDash([]);
      for(let k=0;k<3;k++){
        const t=((time*.000035*(1+k*.13)+index*.19+k*.31)%1);
        const p=curve(pts,t);
        const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,8);
        glow.addColorStop(0,"rgba(105,224,235,.72)");
        glow.addColorStop(1,"rgba(105,224,235,0)");
        ctx.fillStyle=glow;ctx.beginPath();ctx.arc(p.x,p.y,8,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="rgba(132,225,255,.95)";ctx.beginPath();ctx.arc(p.x,p.y,1.5,0,Math.PI*2);ctx.fill();
      }
      [0,.5,1].forEach(t=>{
        const p=curve(pts,t);
        ctx.fillStyle="rgba(85,204,214,.45)";
        ctx.beginPath();ctx.arc(p.x,p.y,t===.5?2:1.4,0,Math.PI*2);ctx.fill();
      });
    });
    tokens.forEach(token=>{
      const bob=Math.sin(time*.00045+token.p)*4;
      const x=token.x*w,y=token.y*h+bob;
      const radius=token.s;
      ctx.save();
      ctx.shadowColor=token.c;ctx.shadowBlur=13;
      ctx.fillStyle="rgba(12,25,39,.88)";
      ctx.strokeStyle=token.c+"99";ctx.lineWidth=1;
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.shadowBlur=0;
      ctx.fillStyle=token.c;ctx.font="600 "+(radius*.95)+"px system-ui,sans-serif";
      ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(token.g,x,y+.5);
      ctx.restore();
    });
  }
  function animate(t){
    if(!visible){raf=0;return}
    if(t-last>32){draw(t);last=t}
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
