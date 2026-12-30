/* Objectif du jour et son pop-up */
// ---------- objectif du jour : fixé au premier bloc, puis verrouillé jusqu'au lendemain 6 h ----------
// Verrouillé si un bloc existe aujourd'hui, ou si l'objectif vient d'être validé ici (timer pas encore fini).
let goalMem=null; // {d: jour, g: objectif, p: 1 tant que Supabase ne l'a pas confirmé}
const GK=()=>"etude-goal-"+me.id;
function goalSet(){
 let v=goalMem;try{v=JSON.parse(localStorage.getItem(GK())||"null")||goalMem}catch(e){}
 return v&&v.d===studyDay(new Date())&&v.g>=.5&&v.g<=16?v:null;
}
const goalLocked=()=>!!me&&(!!goalSet()||!!mine.days[studyDay(new Date())]?.blocks.length);
const goalStore=v=>{goalMem=v;try{localStorage.setItem(GK(),JSON.stringify(v))}catch(e){}};
const goalClamp=v=>Math.round(Math.max(.5,Math.min(16,v||6))*2)/2;
const goalPush=g=>sb.from("profiles").update({goal_hours:g}).eq("id",me.id);
async function goalFix(g){
 const v={d:studyDay(new Date()),g,p:1};goalStore(v);mine.goal=g;if(!viewing)goal=g;render();
 let ok=false;try{ok=!(await goalPush(g)).error}catch(e){}
 if(ok){goalStore({...v,p:0});try{localStorage.setItem("etude-maj-"+me.id,Date.now())}catch(e){}}
}
$("goal").addEventListener("change",async()=>{if(viewing)return;if(goalLocked()){$("goal").value=mine.goal;render();return}
 const g=goalClamp(+$("goal").value);goal=g;mine.goal=g;render();
 const{error}=await goalPush(g);if(error)status("Objectif non enregistré, réessaie.")});
let gpG=6,gpFn=null;
function gpDraw(){
 const c=Math.ceil(gpG*60/lenV());
 $("gpV").innerHTML=`<b>${Math.floor(gpG)}</b> h ${pad(gpG%1*60)}`;
 $("gpH").textContent="Soit "+c+(c>1?" blocs":" bloc")+" de "+lenV()+" min. Une fois validé, il est fixé pour la journée.";
 $("gpLess").disabled=gpG<=.5;$("gpMore").disabled=gpG>=16;
}
// lance fn tout de suite, ou après le choix de l'objectif si c'est le premier bloc du jour
function withGoal(fn){
 if(!ready||goalLocked()){fn();return}
 gpG=goalClamp(mine.goal);gpFn=fn;gpDraw();$("gp").hidden=false;$("gpYes").focus();
}
const gpClose=()=>{$("gp").hidden=true;gpFn=null};
$("gpLess").onclick=()=>{gpG=goalClamp(gpG-.5);gpDraw()};
$("gpMore").onclick=()=>{gpG=goalClamp(gpG+.5);gpDraw()};
$("gpNo").onclick=gpClose;
$("gp").addEventListener("click",e=>{if(e.target===$("gp"))gpClose()});
$("gpYes").onclick=()=>{const f=gpFn;gpClose();if(!f||!me)return;if(!goalLocked())goalFix(gpG);f()};
