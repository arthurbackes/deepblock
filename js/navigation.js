/* Onglets et stats d'un ami */
// ---------- views & tabs ----------
function setTab(t){
 $("pMe").hidden=t!=="me";$("pFr").hidden=t!=="fr";
 $("tabMe").setAttribute("aria-current",t==="me");$("tabFr").setAttribute("aria-current",t==="fr");
 if(t==="fr")loadFriends();scrollTo(0,0);
}
$("tabMe").onclick=()=>{setTab("me")};
$("tabFr").onclick=()=>setTab("fr");
function viewSelf(){viewing=null;document.body.classList.remove("viewing");$("viewbar").hidden=true;show(mine)}
$("backMe").onclick=()=>{viewSelf();setTab("me")};
async function viewFriend(id,name){
 try{const d=await loadUser(id);viewing={id,username:name};document.body.classList.add("viewing");$("viewName").textContent=name;$("viewbar").hidden=false;setTab("me");show(d)}
 catch(e){$("frMsg").textContent="Impossible de charger ses stats."}
}
