/* Timer : lancer, pause, fin, synchro entre onglets */
// ---------- timer ----------
let TK="etude-timer";const T0=document.title;let T={st:"idle"},ac=null;
// Le localStorage fait foi : tRaw est la dernière version connue ici, tSync reprend celle d'un autre onglet.
let tRaw=null,lsOk=true;
const tLoad=()=>{T={st:"idle"};try{tRaw=localStorage.getItem(TK);const v=JSON.parse(tRaw||"null");if(v&&v.st)T=v}catch(e){}};
const tSaveLS=()=>{const v=T.st==="idle"?null:JSON.stringify(T);try{v===null?localStorage.removeItem(TK):localStorage.setItem(TK,v);tRaw=v;lsOk=true}catch(e){lsOk=false}pubLive()};
function tSync(){ // true si un autre onglet a changé le timer
 if(!lsOk)return false;
 try{if(localStorage.getItem(TK)===tRaw)return false}catch(e){return false}
 tLoad();pubLive();tDraw();return true;
}
const tLock=fn=>navigator.locks?navigator.locks.request("etude-commit",fn):fn(); // un seul onglet enregistre à la fois
addEventListener("storage",e=>{
 if(e.key===TK||e.key===null)tSync();
 if(me&&ready&&!busy&&e.key==="etude-maj-"+me.id)refreshMine().then(tDraw).catch(()=>{});
});
const left=()=>T.st==="run"?T.end-Date.now():T.st==="pause"?T.left:lenV()*60000;
const mmss=ms=>{const x=Math.max(0,Math.ceil(ms/1000));return (x>=3600?Math.floor(x/3600)+":"+pad(Math.floor(x/60)%60):Math.floor(x/60))+":"+pad(x%60)};
function tDraw(){
 const l=left(),tot=T.st==="idle"?lenV()*60000:T.m*60000;
 const finish=T.st==="run"?new Date(T.end):T.st==="idle"?new Date(Date.now()+lenV()*60000):null;
 const finishText=finish?(iso(finish)!==iso(new Date())?"demain à ":"à ")+finish.toLocaleTimeString("fr-BE",{hour:"2-digit",minute:"2-digit"}):"";
 const plannedMinutes=T.st==="idle"?lenV():T.m;
 const totalAfter=n(T.st==="idle"?TODAY:T.k)+plannedMinutes;
 $("tTime").textContent=mmss(l);$("tProg").style.width=(T.st==="idle"?0:Math.min(100,(1-l/tot)*100))+"%";
 $("timer").classList.toggle("run",T.st==="run");
 $("tStart").textContent=T.st==="run"?"Pause":T.st==="pause"?"Reprendre":"Lancer le timer";
 $("tSave").hidden=$("tReset").hidden=$("tP5").hidden=T.st==="idle";
 $("tEnd").hidden=!finish;$("tEnd").textContent=finish?"Fin "+(T.st==="idle"?"prévue":"estimée")+" "+finishText+" · total après ce bloc : "+hm(totalAfter):"";
 document.title=T.st==="run"?mmss(l)+" · "+T0:T0;
 if(!$("fo").hidden){if(T.st==="idle"){foClose();return}
  flipSet(mmss(l).padStart(mmss(l).length>5?7:5,"0"));$("fProg").style.width=$("tProg").style.width;
  $("fo").classList.toggle("run",T.st==="run");$("fPause").textContent=T.st==="run"?"Pause":"Reprendre";
  $("fSub").textContent=(T.st==="run"?"En cours":"En pause")+" · "+T.s+" · bloc de "+T.m+" min"+(finish?" · fin estimée "+finishText:"")}
}
function chime(){if(!ac)return;try{ac.resume();const t=ac.currentTime;[523.25,659.25,783.99].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(0,t+i*.22);g.gain.linearRampToValueAtTime(.18,t+i*.22+.03);g.gain.exponentialRampToValueAtTime(.001,t+i*.22+1.2);o.connect(g).connect(ac.destination);o.start(t+i*.22);o.stop(t+i*.22+1.3)})}catch(e){}}
let committing=false;
async function tCommit(mins,msg,end,onClaim){
 if(committing)return;committing=true;
 try{await tLock(async()=>{
  if(tSync()||T.st==="idle")return; // déjà enregistré ou modifié dans un autre onglet
  const st=T;T={st:"idle"};tSaveLS();tDraw();onClaim&&onClaim();
  const ok=await change(1,{k:st.k,m:mins,s:st.s,end});
  if(!ok){T=st;tSaveLS();tDraw();setTimeout(()=>{if(!tSync()&&T.st!=="idle"&&T.id===st.id)tCommit(mins,msg,end)},3000);return}
  status(msg);
 })}finally{committing=false}
}
function tFinish(){tCommit(T.m,"Timer terminé : bloc de "+T.m+" min ajouté. Tu peux l'ajuster si besoin.",T.end,()=>{foClose();chime()})}
const unlockAudio=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}};
// L'audio peut dormir (tic-tac coupé, casque Bluetooth...) : on attend son réveil, 3 s au plus.
async function audioReady(){
 unlockAudio();if(!ac)return false;
 const max=navigator.userActivation&&!navigator.userActivation.hasBeenActive?250:3000,t0=performance.now(); // sans aucun clic, le navigateur refuse le son
 while(ac.state!=="running"&&performance.now()-t0<max)await new Promise(z=>setTimeout(z,30));
 return ac.state==="running";
}
for(const ev of["pointerdown","keydown"])addEventListener(ev,unlockAudio,{once:true}); // réveil dès le premier geste, utile après un rechargement
$("tStart").onclick=()=>{
 unlockAudio();if(tSync())return;
 if(T.st==="run"){T={...T,st:"pause",left:T.end-Date.now()};delete T.end}
 else if(T.st==="pause"){T={...T,st:"run",end:Date.now()+T.left};delete T.left}
 else{withGoal(tLaunch);return}
 tSaveLS();tDraw();
};
function tLaunch(){
 if(tSync()||T.st!=="idle")return;
 const m=lenV();T={st:"run",id:Date.now(),m,s:$("subj").value||"Non précisé",k:studyDay(new Date()),end:Date.now()+m*60000};tSaveLS();foOpen();
}
$("tReset").onclick=()=>askReset();
$("tSave").onclick=()=>{if(tSync()||T.st==="idle")return;const done=Math.round((T.m*60000-left())/60000);if(done<1){status("Moins d'une minute, rien à enregistrer.");return}tCommit(done,"Bloc de "+done+" min enregistré.")};
$("len").addEventListener("input",tDraw);
setInterval(()=>{tSync();if(T.st==="run"){if(left()<=0){if(ready&&!committing)tFinish()}else tDraw()}},250);
setInterval(()=>{if(T.st==="idle")tDraw()},60000);
