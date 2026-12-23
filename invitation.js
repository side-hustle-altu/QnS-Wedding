(()=>{
const WEDDING=new Date("2027-01-12T16:45:00+05:30");
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const inv=$("#invitation"),gate=$("#opening"),film=$("#opening-film"),openBtn=$("#open-invitation"),controls=$(".controls"),next=$("#next-page"),snd=$("#sound-toggle"),toast=$("#toast");
const pages=$$(".page"),reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
const say=m=>{toast.textContent=m;toast.classList.add("show");clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove("show"),2200)};
/* maps: lazy */
const loadMap=p=>$$("#"+p.id+" iframe[data-src]").forEach(f=>{f.src=f.dataset.src;f.removeAttribute("data-src")});
/* gold sprinkle (petals, dust, tiny crescents): rain from the top, or a burst from a point */
let spOn=false;const seen=new Set();
function sprinkle(n=200,origin){
  if(reduce||spOn)return;spOn=true;
  const shell=document.querySelector(".invitation-shell"),cv=document.createElement("canvas");
  cv.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:15";shell.appendChild(cv);
  const dpr=Math.min(devicePixelRatio||1,2),W=shell.clientWidth,H=shell.clientHeight;cv.width=W*dpr;cv.height=H*dpr;
  const g=cv.getContext("2d");g.scale(dpr,dpr);
  const cols=["#d9b98a","#e9cfa8","#f6e8cc","#c9a46e","#f0d9d0","#e2c48f"],P=[];
  for(let i=0;i<n;i++){const t=Math.random(),a=-Math.PI/2+(Math.random()-.5)*2.4,sp=260+Math.random()*420;
    P.push({k:t<.45?"petal":t<.85?"dust":"moon",x:origin?origin.x:Math.random()*W,y:origin?origin.y:-20-Math.random()*H*.5,
      vx:origin?Math.cos(a)*sp:0,vy:origin?Math.sin(a)*sp:60+Math.random()*80,sw:origin?4:12+Math.random()*26,sp:1+Math.random()*2,ph:Math.random()*6.28,
      s:3.5+Math.random()*5.5,r:Math.random()*6.28,vr:(Math.random()-.5)*3,c:cols[Math.random()*cols.length|0],d:origin?Math.random()*.15:Math.random()*1.2})}
  const t0=performance.now();let last=t0;
  (function f(now){
    const t=(now-t0)/1000,dt=Math.min((now-last)/1000,.05);last=now;g.clearRect(0,0,W,H);let alive=0;
    for(const p of P){if(t<p.d){alive++;continue}
      if(origin){p.vy+=520*dt;p.vx*=1-1.6*dt;p.vy*=1-.6*dt;p.x+=p.vx*dt}
      p.y+=p.vy*dt;p.r+=p.vr*dt;const x=origin?p.x+Math.sin(p.ph+t*p.sp)*p.sw*.3:p.x+Math.sin(p.ph+t*p.sp)*p.sw;
      const life=(t-p.d)/(origin?3.4:4.6),a=Math.max(0,Math.min(1,life<.06?life/.06:1-(life-.55)/.45));
      if(a<=0&&life>.5)continue;if(p.y>H+30)continue;alive++;
      g.save();g.globalAlpha=a*.92;g.translate(x,p.y);g.rotate(p.r);g.fillStyle=p.c;
      if(p.k==="petal"){g.beginPath();g.ellipse(0,0,p.s*1.25,p.s*.7,0,0,6.283);g.fill()}
      else if(p.k==="dust"){g.shadowColor="#e2c48f";g.shadowBlur=8;g.beginPath();g.arc(0,0,p.s*.45,0,6.283);g.fill()}
      else{g.beginPath();g.arc(0,0,p.s,0,6.283);g.arc(p.s*.45,-p.s*.15,p.s*.85,0,6.283,true);g.fill("evenodd")}
      g.restore()}
    if(alive&&t<7)requestAnimationFrame(f);else{cv.remove();spOn=false}})(t0);
}
/* reveal + page tracking */
let cur=0;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>.55){const p=e.target;p.classList.add("revealed");loadMap(p);if((p.id==="couple"||p.id==="regards")&&!seen.has(p.id)){seen.add(p.id);setTimeout(()=>sprinkle(),350)}cur=pages.indexOf(p);next.hidden=cur===pages.length-1;$("#page-status").textContent=p.dataset.label||""}}),{root:inv,threshold:[.55]});
pages.forEach(p=>io.observe(p));
/* splash */
const sp=null;
/* open */
let opened=false;
function reveal(){if(opened)return;opened=true;gate.classList.add("done");document.body.dataset.stage="open";inv.removeAttribute("inert");controls.hidden=false;pages[0].classList.add("revealed");setTimeout(()=>{gate.hidden=true},1000)}
/* iOS Safari: keep the film ready, muted and inline so the tap can start it */
if(film){film.muted=true;film.defaultMuted=true;film.playsInline=true;film.setAttribute("playsinline","");film.setAttribute("webkit-playsinline","");try{film.load()}catch(e){}}
let started=false;
function fallbackOpen(){ /* if the video cannot play (Low Power Mode etc.) run a soft CSS door-open instead of skipping */
  if(opened||gate.classList.contains("fallback"))return;
  gate.classList.add("fallback");setTimeout(reveal,1400)}
openBtn.addEventListener("click",()=>{
  if(started)return;started=true;
  gate.classList.add("opening");
  if(reduce||!film){setTimeout(reveal,150);return}
  let isPlaying=false;
  film.addEventListener("playing",()=>{isPlaying=true;gate.classList.add("playing");setTimeout(reveal,Math.max(600,((film.duration||4)-film.currentTime)*1000-250))},{once:true});
  film.addEventListener("ended",reveal,{once:true});
  try{film.currentTime=0}catch(e){}
  const p=film.play();                       /* called directly inside the tap */
  if(p&&p.catch)p.catch(fallbackOpen);
  setTimeout(()=>{if(!isPlaying)fallbackOpen()},1800);   /* never started */
  setTimeout(reveal,9000);                   /* absolute safety net */
});
/* next */
next.addEventListener("click",()=>{const t=pages[Math.min(cur+1,pages.length-1)];inv.scrollTo({top:t.offsetTop,behavior:reduce?"auto":"smooth"})});
/* countdown */
const pad=n=>String(n).padStart(2,"0");
function tick(){let d=Math.max(0,WEDDING-Date.now());const s=Math.floor(d/1000);$("#days").textContent=pad(Math.floor(s/86400));$("#hours").textContent=pad(Math.floor(s%86400/3600));$("#minutes").textContent=pad(Math.floor(s%3600/60));$("#seconds").textContent=pad(s%60)}
tick();setInterval(tick,1000);
/* Patel Cards & Papers contact details: fill these in (10-digit phones, instagram handle without @) */
const PATEL={phone:"8087777086",whatsapp:"8087777086",instagram:"patel_cards7",address:"Central Naka Rd, beside Aalishan Handloom, Bari Colony, Kiradpura, Chhatrapati Sambhajinagar, Maharashtra 431001"};
const go=(u)=>window.open(u,"_blank","noopener");
$$("[data-contact]").forEach(b=>b.addEventListener("click",()=>{
  const k=b.dataset.contact,num=v=>v.replace(/\D/g,"").slice(-10);
  if(k==="call"){PATEL.phone?location.href="tel:+91"+num(PATEL.phone):say("Phone number coming soon")}
  else if(k==="wa"){PATEL.whatsapp?go("https://wa.me/91"+num(PATEL.whatsapp)):say("WhatsApp number coming soon")}
  else if(k==="ig"){PATEL.instagram?go("https://instagram.com/"+PATEL.instagram.replace("@","")):say("Instagram coming soon")}
  else if(k==="pin"){PATEL.address?go("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(PATEL.address)):say("Address coming soon")}
}));
/* celebrate button */
const cel=$("#celebrate");if(cel)cel.addEventListener("click",()=>{const r=cel.getBoundingClientRect(),s=document.querySelector(".invitation-shell").getBoundingClientRect();spOn=false;sprinkle(260,{x:r.left-s.left+r.width/2,y:r.top-s.top+r.height/2});setTimeout(()=>{},0)});
/* share */
const shareUrl=()=>location.href.split("#")[0],shareText="Mrs. & Mr. Abdul Saleem Siddiqui solicit your presence at the wedding of Abdul Qadeer Siddiqui & Dr. Sayed Samaher. Nikah: Tue 12 Jan 2027, Walima: Wed 13 Jan 2027, Aurangabad.";
$("#whatsapp").addEventListener("click",()=>window.open("https://wa.me/?text="+encodeURIComponent(shareText+" "+shareUrl()),"_blank","noopener"));
$("#share").addEventListener("click",async()=>{
  try{if(navigator.share){await navigator.share({title:"Abdul Qadeer & Dr. Sayed Samaher",text:shareText,url:shareUrl()});return}}catch(e){if(e&&e.name==="AbortError")return}
  try{await navigator.clipboard.writeText(shareUrl());say("Link copied")}catch(e){say("Copy the link from the address bar")}
});
/* music: SoundCloud widget (hidden), starts when the invitation is opened; button toggles */
const SC_URL="https://soundcloud.com/stubborn-scorpion/aroosah-wedding-nasheed";
let on=false,widget=null,scReady=false,pending=false,synth=null;
function setUI(v){on=v;snd.classList.toggle("on",v);snd.setAttribute("aria-pressed",v);snd.setAttribute("aria-label",v?"Pause music":"Play music")}
function loadSC(){
  if(widget||loadSC.started)return;loadSC.started=true;
  const f=document.createElement("iframe");f.id="sc";f.allow="autoplay";f.setAttribute("aria-hidden","true");f.tabIndex=-1;
  f.style.cssText="position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-10px;bottom:0;border:0";
  f.src="https://w.soundcloud.com/player/?url="+encodeURIComponent(SC_URL)+"&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&visual=false";
  document.body.appendChild(f);
  const s=document.createElement("script");s.src="https://w.soundcloud.com/player/api.js";
  s.onload=()=>{try{widget=SC.Widget(f);widget.bind(SC.Widget.Events.READY,()=>{scReady=true;widget.setVolume(70);if(pending)widget.play()});
    widget.bind(SC.Widget.Events.FINISH,()=>{widget.seekTo(0);widget.play()});
    widget.bind(SC.Widget.Events.PLAY,()=>setUI(true));widget.bind(SC.Widget.Events.PAUSE,()=>setUI(false))}catch(e){fallback()}};
  s.onerror=fallback;document.head.appendChild(s);
}
/* offline fallback: soft synthesised pad */
function fallback(){if(synth)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ctx=new AC(),master=ctx.createGain();master.gain.value=0;const lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=1500;master.connect(lp);lp.connect(ctx.destination);
 [[73.42,"sine",.5],[110,"sine",.35],[146.83,"triangle",.18]].forEach(([f,t,g])=>{const o=ctx.createOscillator(),v=ctx.createGain();o.type=t;o.frequency.value=f;v.gain.value=g*.35;o.connect(v);v.connect(master);o.start()});
 synth={ctx,master};if(pending){ctx.resume();master.gain.setTargetAtTime(.55,ctx.currentTime,.5)}}
loadSC();
/* music starts on by default when the guest taps "Open invitation" (a browser needs that tap to allow sound) */
openBtn.addEventListener("click",()=>{
  pending=true;setUI(true);
  if(widget&&scReady)widget.play();
  else if(synth){synth.ctx.resume();synth.master.gain.setTargetAtTime(.55,synth.ctx.currentTime,.5)}
},{once:true});
snd.addEventListener("click",()=>{
  loadSC();
  const want=!on;
  if(widget&&scReady){want?widget.play():widget.pause();setUI(want);pending=want}
  else if(synth){synth.ctx.resume();synth.master.gain.setTargetAtTime(want?.55:0,synth.ctx.currentTime,.5);setUI(want);pending=want}
  else{pending=want;setUI(want);if(want)say("Loading music…")}
});
})();
