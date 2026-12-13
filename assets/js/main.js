const $=(selector,root=document)=>root.querySelector(selector);const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const year=$("#current-year");if(year)year.textContent=new Date().getFullYear();
const themeButton=$("#theme-toggle");if(localStorage.getItem("portfolio-theme")==="light")document.body.classList.add("light");themeButton?.addEventListener("click",()=>{document.body.classList.toggle("light");localStorage.setItem("portfolio-theme",document.body.classList.contains("light")?"light":"dark")});
const menuButton=$("#menu-toggle"),nav=$("#site-nav");menuButton?.addEventListener("click",()=>{const open=nav.classList.toggle("open");menuButton.setAttribute("aria-expanded",String(open));menuButton.setAttribute("aria-label",open?"Close navigation":"Open navigation")});$$("a",nav).forEach(link=>link.addEventListener("click",()=>{nav.classList.remove("open");menuButton?.setAttribute("aria-expanded","false")}));
$$(".timeline-trigger").forEach(button=>button.addEventListener("click",()=>{const content=button.nextElementSibling,expanded=button.getAttribute("aria-expanded")==="true";button.setAttribute("aria-expanded",String(!expanded));content.hidden=expanded;$(".timeline-plus",button).textContent=expanded?"＋":"−"}));
$$(".filter-button").forEach(button=>button.addEventListener("click",()=>{const filter=button.dataset.filter;$$(".filter-button").forEach(item=>item.classList.toggle("active",item===button));$$(".project-card").forEach(card=>{card.hidden=filter!=="all"&&!card.dataset.category.split(" ").includes(filter)})}));
async function loadGitHubStats(){const status=$("#github-status"),summary=$("#github-summary");try{const response=await fetch("https://api.github.com/users/ArikarinS/repos?per_page=100&sort=updated");if(!response.ok)throw new Error("GitHub API unavailable");const repos=await response.json();$("#repo-count").textContent=repos.length;$("#star-count").textContent=repos.reduce((sum,repo)=>sum+repo.stargazers_count,0);$("#fork-count").textContent=repos.reduce((sum,repo)=>sum+repo.forks_count,0);status.textContent="Public work, openly documented.";summary.textContent="Live public repository metadata. Counts reflect the profile when retrieved."}catch(error){status.textContent="GitHub profile";summary.textContent="Live statistics are temporarily unavailable. Repository links remain accessible."}}loadGitHubStats();

/* Same-direction pointer parallax for the decorative globe */
const heroVisual=$(".hero-visual"),heroGlobe=$(".hero-visual .globe");
if(heroVisual&&heroGlobe&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
  let frame=0,px=0,py=0;
  heroVisual.addEventListener("pointermove",event=>{
    const rect=heroVisual.getBoundingClientRect();
    px=((event.clientX-rect.left)/rect.width-.5)*24;
    py=((event.clientY-rect.top)/rect.height-.5)*20;
    if(!frame)frame=requestAnimationFrame(()=>{
      heroVisual.style.setProperty("--pointer-x",px.toFixed(1)+"px");
      heroVisual.style.setProperty("--pointer-y",py.toFixed(1)+"px");
      frame=0;
    });
  });
  heroVisual.addEventListener("pointerleave",()=>{
    px=0;py=0;
    heroVisual.style.setProperty("--pointer-x","0px");
    heroVisual.style.setProperty("--pointer-y","0px");
  });
}
