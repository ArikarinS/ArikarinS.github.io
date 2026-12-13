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


/* Seasonal Christmas details: decorative motion is lightweight and audio is opt-in. */
(function initChristmasLayer(){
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
  const sleigh=document.createElement("img");sleigh.className="santa-flyby";sleigh.src="assets/images/santa-sleigh.svg";sleigh.alt="";sleigh.setAttribute("aria-hidden","true");document.body.appendChild(sleigh);
  const soundButton=document.getElementById("holiday-sound-toggle");
  let soundEnabled=false,audioContext=null,flybyTimer=null;
  function playJingle(){
    if(!soundEnabled)return;
    try{
      const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)return;
      audioContext=audioContext||new AudioContext();
      if(audioContext.state==="suspended")audioContext.resume();
      const now=audioContext.currentTime;
      [1568,1976,2349,1976,2637,2349].forEach((frequency,index)=>{
        const start=now+index*.16,osc=audioContext.createOscillator(),gain=audioContext.createGain();
        osc.type="sine";osc.frequency.setValueAtTime(frequency,start);
        gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.075,start+.012);gain.gain.exponentialRampToValueAtTime(.0001,start+.42);
        osc.connect(gain);gain.connect(audioContext.destination);osc.start(start);osc.stop(start+.44);
      });
    }catch(error){/* Audio remains optional if the browser blocks it. */}
  }
  soundButton?.addEventListener("click",()=>{
    soundEnabled=!soundEnabled;soundButton.setAttribute("aria-pressed",String(soundEnabled));
    soundButton.querySelector("span").textContent=soundEnabled?"Sound on":"Sound off";
    soundButton.setAttribute("aria-label",soundEnabled?"Disable Christmas jingle sound":"Enable Christmas jingle sound");
    if(soundEnabled)playJingle();
  });
  if(reduced)return;
  function flyby(){
    sleigh.classList.remove("is-flying");void sleigh.offsetWidth;sleigh.classList.add("is-flying");playJingle();
    sleigh.addEventListener("animationend",()=>sleigh.classList.remove("is-flying"),{once:true});
    flybyTimer=window.setTimeout(flyby,10000+Math.random()*5000);
  }
  flybyTimer=window.setTimeout(flyby,3500);
  window.addEventListener("pagehide",()=>{if(flybyTimer)window.clearTimeout(flybyTimer);if(audioContext)audioContext.close()},{once:true});
})();
