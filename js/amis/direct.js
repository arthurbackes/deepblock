/* Qui étudie en ce moment (Supabase Presence) */
// ---------- live : qui étudie en ce moment (Supabase Presence, rien n'est stocké) ----------
// Un canal par personne : j'annonce mon timer sur le mien et j'écoute ceux de mes amis.
const liveTopic=id=>"study:"+id;
let myLive=null,myLiveOk=false,liveSig="",liveQ=Promise.resolve();
const liveCh=new Map(); // id de l'ami -> canal
function pubLive(){
 if(!myLive||!myLiveOk)return;
 const p=T.st==="run"&&T.end>Date.now()?{s:T.s,end:T.end}:T.st==="pause"?{s:T.s,pause:true}:null,sig=p?JSON.stringify(p):"";
 if(sig===liveSig)return;
 liveSig=sig;const fail=()=>{if(liveSig===sig)liveSig=null}; // null : on réessaie au prochain passage
 (p?myLive.track(p):myLive.untrack()).then(x=>{if(x!=="ok")fail()},fail);
}
function startLive(){
 const id=me.id;
 liveQ=liveQ.then(()=>{
  if(!me||me.id!==id||myLive)return;
  const ch=myLive=sb.channel(liveTopic(id));
  ch.subscribe(st=>{if(ch!==myLive)return;myLiveOk=st==="SUBSCRIBED";if(myLiveOk){liveSig="";pubLive()}});
 }).catch(()=>{});
}
function watchLive(){
 liveQ=liveQ.then(async()=>{
  const want=new Set(me?FR.list.map(f=>f.id):[]);
  for(const[id,ch]of[...liveCh])if(!want.has(id)){liveCh.delete(id);await sb.removeChannel(ch)}
  for(const id of want)if(!liveCh.has(id)){const ch=sb.channel(liveTopic(id));liveCh.set(id,ch);ch.on("presence",{event:"sync"},drawLive).subscribe()}
  drawLive();
 }).catch(()=>{});
}
function stopLive(){
 FR={list:[],inc:[],out:[]};const ch=myLive;myLive=null;myLiveOk=false;liveSig="";
 if(ch)liveQ=liveQ.then(()=>sb.removeChannel(ch)).catch(()=>{});
 watchLive();
}
function liveOf(id){
 const ch=liveCh.get(id);if(!ch)return null;
 const now=Date.now(),all=Object.values(ch.presenceState()).flat().filter(p=>typeof p.s==="string");
 const run=all.filter(p=>Number.isFinite(p.end)&&p.end>now&&p.end<now+481*60000).sort((a,b)=>b.end-a.end)[0];
 return run||all.find(p=>p.pause===true)||null;
}
function drawLive(){
 let any=false;
 document.querySelectorAll("[data-live]").forEach(el=>{
  const p=liveOf(el.dataset.live);el.hidden=!p;if(!p)return;
  if(!p.pause)any=true;
  el.classList.toggle("off",!!p.pause);
  el.textContent=p.pause?"En pause · "+p.s.slice(0,40):"Étudie "+p.s.slice(0,40);
 });
 $("liveDot").hidden=!any;
 drawPals();
}
// amis qui étudient, affichés sous le timer plein écran (ceux en pause à la fin)
let palsHtml="";
function drawPals(){
 const L=FR.list.map(f=>({n:f.name,p:liveOf(f.id)})).filter(x=>x.p).sort((a,b)=>!!a.p.pause-!!b.p.pause),max=6;
 const h=L.slice(0,max).map(({n,p})=>`<span class="pal${p.pause?" off":""}"><span class="av" aria-hidden="true">${esc([...n][0].toUpperCase())}</span><span class="tx"><b>${esc(n)}</b> · ${p.pause?"en pause":esc(p.s.slice(0,40))}</span></span>`).join("")+(L.length>max?`<span>+${L.length-max}</span>`:"");
 if(h!==palsHtml){palsHtml=h;$("fPals").innerHTML=h}
}
setInterval(()=>{pubLive();drawLive()},10000);
