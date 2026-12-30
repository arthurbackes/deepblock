/* Ajouter et retirer un bloc */
// ---------- add / remove blocks ----------
let busy=false;
async function change(delta,o={}){
 if(busy||!me)return false;busy=true;let ok=false;
 if(viewing)viewSelf();
 const k=o.k||studyDay(new Date()),mm=o.m||lenV(),ss=o.s||$("subj").value||"Non précisé";
 try{
  const prev=n(TODAY),day=mine.days[k]||(mine.days[k]={date:k,blocks:[],closed:null});
  if(delta>0){
    const end=o.end?new Date(o.end):new Date(),at=k===studyDay(end)?hmAt(end):null;
   const{data,error}=await sb.from("blocks").insert({day:k,subject:ss,minutes:mm,ended_at:at}).select("id").single();
   if(error)throw error;
   day.blocks.push({id:data.id,s:ss,m:mm,at:at||""});
  }else{
   const last=day.blocks[day.blocks.length-1];if(!last){busy=false;status("Aucun bloc à retirer aujourd'hui.");return false}
   const{error}=await sb.from("blocks").delete().eq("id",last.id);if(error)throw error;
   day.blocks.pop();if(!day.blocks.length)delete mine.days[k];
  }
  const hit=delta>0&&k===TODAY&&prev<goal*60&&n(TODAY)>=goal*60&&!RM&&!$("pMe").hidden;
  if(hit)goalShow=true;
  rev++;render();
  tDraw();
  if(hit)goalPlay();
  if(delta>0)celebrate(k,prev,n(TODAY),mm,ss);
  try{localStorage.setItem("etude-maj-"+me.id,Date.now())}catch(e){} // les autres onglets rechargent leurs stats
  ok=true;status(delta>0?"Bloc ajouté, bravo.":"Bloc retiré.");
 }catch(e){status("Échec de l'enregistrement, vérifie ta connexion et réessaie.")}
 busy=false;return ok;
}
$("dtl").addEventListener("click",e=>{
 const d=e.target.closest(".drow");if(!d||e.target.closest(".dlist")||!matchMedia("(max-width:720px)").matches)return;
 const on=d.classList.toggle("open");openDays[on?"add":"delete"](d.dataset.day);d.querySelector(".dtog").setAttribute("aria-expanded",on);
});
$("moreBtn").onclick=()=>{histN+=14;render()};
$("addBtn").onclick=()=>{unlockAudio();withGoal(()=>change(1))};$("undoBtn").onclick=()=>change(-1);
