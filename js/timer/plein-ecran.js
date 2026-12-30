/* Timer plein écran : horloge à volets, tic-tac, boutons */
// flip clock
const FC=$("clock");let fcStr="";
let snd=true;try{snd=localStorage.getItem("etude-snd")!=="0"}catch(e){}
let nb=null;
function tickSound(){
 if(!snd||!ac||document.hidden)return;
 try{if(ac.state!=="running")ac.resume();const t=ac.currentTime;
  if(!nb){nb=ac.createBuffer(1,Math.floor(ac.sampleRate*.04),ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,4)}
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;f.type="bandpass";f.frequency.value=2400;f.Q.value=.9;g.gain.value=.22;s.connect(f).connect(g).connect(ac.destination);s.start(t);
  const o=ac.createOscillator(),g2=ac.createGain();o.frequency.setValueAtTime(180,t);o.frequency.exponentialRampToValueAtTime(70,t+.05);g2.gain.setValueAtTime(.12,t);g2.gain.exponentialRampToValueAtTime(.001,t+.06);o.connect(g2).connect(ac.destination);o.start(t);o.stop(t+.07);
 }catch(e){}
}
const sndLbl=()=>{$("fSnd").textContent="Tic-tac : "+(snd?"activé":"coupé");$("fSnd").setAttribute("aria-pressed",snd)};sndLbl();
$("fSnd").onclick=()=>{snd=!snd;try{localStorage.setItem("etude-snd",snd?"1":"0")}catch(e){}sndLbl();if(snd)unlockAudio()};
function flipSet(str){
 if(str===fcStr)return;
 if(str.length!==fcStr.length){FC.innerHTML=[...str].map(c=>c===":"?'<span class="sep">:</span>':`<div class="fd"><span class="h t"><b>${c}</b></span><span class="h b"><b>${c}</b></span></div>`).join("");fcStr=str;return}
 const ds=FC.children;tickSound();
 [...str].forEach((c,i)=>{const o=fcStr[i];if(c===o||c===":")return;const el=ds[i];
  el.querySelector(".h.t:not(.ft) b").textContent=c;
  if(RM||document.hidden){el.querySelector(".h.b:not(.fb) b").textContent=c;return}
  el.querySelectorAll(".ft,.fb").forEach(x=>x.remove());
  const a=document.createElement("span");a.className="h t ft";a.innerHTML=`<b>${o}</b>`;
  const b=document.createElement("span");b.className="h b fb";b.innerHTML=`<b>${c}</b>`;
  el.append(a,b);
  b.addEventListener("animationend",()=>{el.querySelector(".h.b:not(.fb) b").textContent=c;a.remove();b.remove()},{once:true});
 });
 fcStr=str;
}
const foOpen=()=>{$("fo").hidden=false;fcStr="";tDraw()};
const foClose=()=>{$("fo").hidden=true};
$("fMin").onclick=foClose;
$("tTime").onclick=()=>{if(T.st!=="idle"){unlockAudio();foOpen()}};
$("fPause").onclick=()=>$("tStart").click();
$("fSave").onclick=()=>{foClose();$("tSave").click()};
function askReset(){
 const done=Math.round((T.m*60000-left())/60000);
 askConfirm("Réinitialiser le timer ?",done>=1?"Les "+done+" min déjà faites ne seront pas enregistrées.":"Le timer repartira de zéro.","Réinitialiser",()=>{if(tSync())return;foClose();T={st:"idle"};tSaveLS();tDraw();status("Timer réinitialisé.")});
}
$("fReset").onclick=askReset;
function extend(x){
 if(tSync()||T.st==="idle"||T.m+x>480)return;
 T.m+=x;if(T.st==="run")T.end+=x*60000;else T.left+=x*60000;
 tSaveLS();tDraw();
 const b=$("fo").hidden?$("tTime"):$("clock"),r=b.getBoundingClientRect();toast("+"+x+" min",r.left+r.width/2,r.top-10);
}
$("fP5").onclick=()=>extend(5);$("fP10").onclick=()=>extend(10);$("tP5").onclick=()=>extend(5);
addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(!$("gp").hidden)gpClose();else if(!$("cf").hidden){$("cf").hidden=true;cfAction=null}else if(!$("ov").hidden)$("ov").hidden=true;else foClose()});
