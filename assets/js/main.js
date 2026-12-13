const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
$('#year').textContent=new Date().getFullYear();
if(localStorage.getItem('portfolio-theme')==='light')document.body.classList.add('light');
$('#theme').addEventListener('click',()=>{document.body.classList.toggle('light');localStorage.setItem('portfolio-theme',document.body.classList.contains('light')?'light':'dark')});
$('#menu').addEventListener('click',()=>$('#nav').classList.toggle('open'));$$('#nav a').forEach(a=>a.addEventListener('click',()=>$('#nav').classList.remove('open')));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.animate([{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'none'}],{duration:650,easing:'ease-out'});io.unobserve(e.target)}}),{threshold:.12});$$('.section,.metrics,.hero-copy,.hero-art').forEach(e=>io.observe(e));
$$('.timeline-toggle').forEach(b=>b.addEventListener('click',()=>{const body=b.nextElementSibling,open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!open));body.hidden=open;b.lastElementChild.textContent=open?'＋':'−'}));
$$('.filters button').forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.filter;$$('.filters button').forEach(x=>x.classList.toggle('active',x===b));$$('.projects article').forEach(c=>c.hidden=f!=='all'&&!c.dataset.category.split(' ').includes(f))}));
async function github(){try{const r=await fetch('https://api.github.com/users/ArikarinS/repos?per_page=100&sort=updated');if(!r.ok)throw Error();const a=await r.json();$('#repos').textContent=a.length;$('#stars').textContent=a.reduce((n,x)=>n+x.stargazers_count,0);$('#forks').textContent=a.reduce((n,x)=>n+x.forks_count,0);$('#ghstatus').textContent='Public work, openly documented.';$('#ghsummary').textContent='Live public repository metadata from GitHub. Counts reflect the profile when retrieved.'}catch(e){$('#ghstatus').textContent='GitHub profile';$('#ghsummary').textContent='Live statistics temporarily unavailable. Repository links remain accessible above.'}}github();
const panel=$('#assistant'),messages=$('#messages');$('#ask').addEventListener('click',()=>panel.classList.toggle('open'));$('#close').addEventListener('click',()=>panel.classList.remove('open'));
const data=[{k:['exodus','experience','career','work history'],v:'At Exodus, work spanned APAC Team Lead, Customer Success Engineer, Learning & Development, hack investigations and QA. Support included email, live chat, Slack and customer calls, with Level 3 escalations. Documented outcomes included 20% CSAT improvement, 35% lower average resolution time and 50% backlog reduction over three months.'},{k:['project','portfolio','classifier','supportops','helpdesk','trendystock'],v:'Featured work: SupportOps AI (static support operations prototype with synthetic tickets), Crypto Ticket Classifier (explainable rule-based Python classifier with Streamlit dashboard), Helpdesk Operations Lab (Zendesk practical work) and TrendyStock (Android inventory app in development). Project cards contain links.'},{k:['skill','technology','tools','technical'],v:'Documented capabilities include crypto wallet support, troubleshooting, Level 3 escalations, support operations, HelpScout workflows, Zendesk practical learning, Python, HTML/CSS, JavaScript fundamentals, Git/GitHub, Streamlit, Flutter/Dart learning, WordPress and Photoshop.'},{k:['crypto','web3','blockchain','wallet'],v:'Professional background includes non-custodial wallet support at Exodus and crypto support scenarios. Portfolio projects explore synthetic ticket triage, blockchain-explorer familiarity and security-first support guidance.'},{k:['zendesk','sla','macro','trigger'],v:'The Helpdesk Operations Lab documents ticket management, groups, views, macros, trigger design and an SLA policy configured and validated on a test ticket. Trigger design is practice, not a deployed production automation.'},{k:['contact','email','linkedin','reach'],v:'Contact Sameeya at sameeya.ranjan@gmail.com or linkedin.com/in/sameeya-ranjan/.'},{k:['resume','cv'],v:'A downloadable resume PDF has not yet been added. The resume link will be available once the approved PDF is uploaded.'}];
function reply(t,who){const p=document.createElement('p');p.textContent=t;p.dataset.who=who;if(who==='user')p.style.marginLeft='auto';messages.append(p);messages.scrollTop=messages.scrollHeight}
function ask(q){q=q.trim();if(!q)return;reply(q,'user');const l=q.toLowerCase(),a=data.find(x=>x.k.some(k=>l.includes(k)));reply(a?a.v:'I can answer questions about documented Exodus experience, crypto support, projects, Zendesk practice, skills and contact details. Try one of those topics.','bot')}
$('#askform').addEventListener('submit',e=>{e.preventDefault();ask($('#question').value);$('#question').value=''});$$('[data-q]').forEach(b=>b.addEventListener('click',()=>ask(b.dataset.q)));


// Subtle pointer-driven depth on project cards and the hero centerpiece.
// Disabled for touch-first devices and users who request reduced motion.
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches && window.matchMedia('(hover: hover) and (pointer: fine)').matches){
  const tilt=(el,ev)=>{
    const r=el.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;
    el.style.transform=`perspective(1000px) rotateX(${-y*5}deg) rotateY(${x*6}deg) translateY(-5px)`;
  };
  $$('.projects article').forEach(card=>{
    card.addEventListener('pointermove',ev=>tilt(card,ev));
    card.addEventListener('pointerleave',()=>card.style.removeProperty('transform'));
  });
  const art=$('.hero-art');
  if(art){
    art.addEventListener('pointermove',ev=>{
      const r=art.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;
      art.style.setProperty('--pointer-x',x.toFixed(3));art.style.setProperty('--pointer-y',y.toFixed(3));
    });
    art.addEventListener('pointerleave',()=>{art.style.removeProperty('--pointer-x');art.style.removeProperty('--pointer-y')});
  }
}
