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


/* Quiet flowing-line hero animation: no icons, nodes or particle effects. */
(function initHeroFlowLines(){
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
  const strands=[
    {y:.13,a:.075,p:.2,s:.000018,c:"rgba(89,178,220,.20)"},
    {y:.25,a:.10,p:1.1,s:"-.000014",c:"rgba(69,203,202,.19)"},
    {y:.39,a:.065,p:2.2,s:.000012,c:"rgba(113,151,231,.17)"},
    {y:.55,a:.09,p:3.4,s:"-.000016",c:"rgba(61,193,202,.20)"},
    {y:.70,a:.07,p:4.1,s:.000013,c:"rgba(103,151,224,.17)"},
    {y:.84,a:.085,p:5.2,s:"-.000011",c:"rgba(62,190,194,.16)"}
  ];
  function resize(){
    const r=hero.getBoundingClientRect();
    w=r.width;h=r.height;dpr=Math.min(window.devicePixelRatio||1,1.5);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function draw(t){
    ctx.clearRect(0,0,w,h);
    strands.forEach((line,i)=>{
      const phase=t*Number(line.s)+line.p;
      const y=line.y*h;
      ctx.beginPath();
      ctx.moveTo(w*.28,y+Math.sin(phase)*line.a*h);
      ctx.bezierCurveTo(
        w*.48,y+Math.sin(phase+1.2)*line.a*h*1.3,
        w*.72,y+Math.sin(phase+2.4)*line.a*h*1.5,
        w*1.04,y+Math.sin(phase+3.5)*line.a*h
      );
      const grad=ctx.createLinearGradient(w*.25,0,w,0);
      grad.addColorStop(0,"rgba(64,170,194,0)");
      grad.addColorStop(.35,line.c);
      grad.addColorStop(1,"rgba(111,151,232,.12)");
      ctx.strokeStyle=grad;
      ctx.lineWidth=i%3===0?1.05:.75;
      ctx.setLineDash([150,360]);
      ctx.lineDashOffset=-(t*.018*(i%2?-.8:1)+i*95);
      ctx.stroke();
      ctx.setLineDash([]);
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
