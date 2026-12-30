/* Animation et son des 100 % */
// ---------- 100 % : l'anneau se recharge de 0 à 100, explose, puis les flammes prennent ----------
const GDUR=2.6,GPOW=1.7; // durée de la montée (s), accélération
function goalSound(ctx,t,out){
 const m=ctx.createGain(),c=ctx.createDynamicsCompressor();m.gain.value=.55;m.connect(c).connect(out);
 const env=(g,a,pk,d,at)=>{g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(pk,at+a);g.gain.exponentialRampToValueAtTime(.0001,at+a+d)};
 const osc=(ty,f,at,a,pk,d,f2,fd)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=ty;o.frequency.setValueAtTime(f,at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,at+fd);env(g,a,pk,d,at);o.connect(g).connect(m);o.start(at);o.stop(at+a+d+.05)};
 // montée : notes de plus en plus aiguës et rapprochées, une tous les 5 %
 const sc=[0,2,4,7,9];
 for(let i=1;i<=20;i++){const at=t+GDUR*Math.pow(i/20,1/GPOW),k=i-1,f=261.63*Math.pow(2,(sc[k%5]+12*Math.floor(k/5))/12*.75);osc("triangle",f,at,.006,.16+.008*i,.2);osc("sine",f*2,at,.004,.06,.12)}
 // souffle continu qui monte dessous
 const o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(1040,t+GDUR);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+GDUR*.95);g.gain.linearRampToValueAtTime(.0001,t+GDUR);o.connect(g).connect(m);o.start(t);o.stop(t+GDUR+.05);
 // explosion : grave qui tombe, souffle filtré, accord brillant
 const b=t+GDUR;osc("sine",170,b,.005,.95,.7,38,.45);
 const N=Math.floor(ctx.sampleRate*1.1),buf=ctx.createBuffer(1,N,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<N;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/N,3);
 const n=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),ng=ctx.createGain();n.buffer=buf;fl.type="lowpass";fl.frequency.setValueAtTime(5200,b);fl.frequency.exponentialRampToValueAtTime(220,b+.9);ng.gain.value=.5;n.connect(fl).connect(ng).connect(m);n.start(b);
 [523.25,659.25,783.99,1046.5].forEach((f,i)=>osc("sine",f,b+.05+i*.045,.01,.13,1.5));
}
const hot=p=>{const S=[[127,200,184],[244,177,131],[255,193,94],[255,122,43]],x=Math.min(2.999,p*3),i=Math.floor(x),f=x-i;return"rgb("+S[i].map((v,j)=>Math.round(v+(S[i+1][j]-v)*f)).join(",")+")"};
let goalRun=0;
async function goalPlay(wait=900){
 const run=++goalRun,box=document.querySelector(".ringbox"),live=()=>run===goalRun,reached=()=>!viewing&&n(TODAY)>=goal*60;
 const stop=()=>{goalShow=false;box.classList.remove("charge");box.style.transform=""};
 try{
  if(document.hidden)await new Promise(z=>{const f=()=>{if(!document.hidden){document.removeEventListener("visibilitychange",f);z()}};document.addEventListener("visibilitychange",f)}); // on attend que tu reviennes sur l'onglet
  const q=box.getBoundingClientRect();if(q.top<0||q.bottom>innerHeight)box.scrollIntoView({block:"center",behavior:"smooth"});
  await new Promise(z=>setTimeout(z,wait)); // laisse finir le carillon du timer et le défilement
  if(!live())return;
  if(!reached()){stop();render();return}
  const son=await audioReady();
  if(!live())return;
  if(son)try{goalSound(ac,ac.currentTime+.03,ac.destination)}catch(e){console.warn("son de l'objectif",e)}
  const R=84,C=2*Math.PI*R,end=Math.round(n(TODAY)/(goal*60)*100);
  box.classList.remove("pop");box.classList.add("charge");
  $("ring").innerHTML=`<circle cx="100" cy="100" r="${R}" fill="none" stroke="var(--line)" stroke-width="14"/><circle id="gArc" cx="100" cy="100" r="${R}" fill="none" stroke-width="14" stroke-linecap="round" transform="rotate(-90 100 100)"/><circle id="gTip" r="5" fill="#fff6dd"/>`;
  $("ringSub").textContent="objectif du jour";
  const t0=performance.now();
  await new Promise(z=>{const f=now=>{
   if(!live()||!$("gArc")){z();return}
   const u=Math.max(0,Math.min(1,(now-t0)/1000/GDUR)),p=Math.pow(u,GPOW),c=hot(p),a=p*2*Math.PI-Math.PI/2,sh=Math.max(0,p-.45)*4;
   const A=$("gArc"),B=$("gTip");A.setAttribute("stroke",c);A.setAttribute("stroke-dasharray",p*C+" "+C);A.style.filter=`drop-shadow(0 0 ${2+p*8}px ${c})`;
   B.setAttribute("cx",100+R*Math.cos(a));B.setAttribute("cy",100+R*Math.sin(a));
   box.style.setProperty("--p",p);box.style.setProperty("--hot",c);box.style.transform=`translate(${(Math.random()-.5)*sh}px,${(Math.random()-.5)*sh}px) scale(${1-p*.06})`;
   $("pct").textContent=Math.round(p*100)+"%";
   u<1?requestAnimationFrame(f):z()};requestAnimationFrame(f)});
  if(!live())return;
  const ok=reached();stop();goalBoom=true;render();goalBoom=false;
  if(!ok||$("pMe").hidden)return;
  $("pct").textContent=end+"%";
  again(box,"boom");
  for(const x of["f","","b"]){const e=document.createElement("div");e.className="shock "+x;e.setAttribute("aria-hidden","true");box.appendChild(e);setTimeout(()=>e.remove(),1400)}
  const r=box.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,cols=["#fff0c0","#ffc15e","#ff8a2b","#ff5a1f","#7fc8b8"];
  for(let i=0;i<12;i++){const a=i/12*2*Math.PI;burst(x+Math.cos(a)*r.width*.42,y+Math.sin(a)*r.width*.42,cols,14,11)}
  toast("Objectif atteint !",x,Math.max(60,r.top-48),"goal");
 }catch(e){if(live()){stop();render()}}
}

// clic sur l'anneau à 100 % : rejoue l'animation, sans toucher aux blocs
function goalReplay(){
 if(goalShow||RM||viewing||!me||n(TODAY)<goal*60)return;
 unlockAudio();goalShow=true;render();goalPlay(150);
}
document.querySelector(".ringbox").addEventListener("click",goalReplay);
document.querySelector(".ringbox").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();goalReplay()}});
