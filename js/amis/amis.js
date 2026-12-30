/* Liste d'amis et demandes */
// ---------- friends ----------
let FR={list:[],inc:[],out:[]},lbMode="w";
async function loadFriends(){
 const{data,error}=await sb.from("friendships").select("requester,addressee,status");
 if(error){$("frMsg").textContent="Impossible de charger tes amis.";return}
 const ids=[...new Set(data.flatMap(f=>[f.requester,f.addressee]).filter(x=>x!==me.id))];
 let names={};if(ids.length){const p=await sb.from("profiles").select("id,username").in("id",ids);(p.data||[]).forEach(x=>names[x.id]=x.username)}
 const other=f=>f.requester===me.id?f.addressee:f.requester;
 FR.list=data.filter(f=>f.status==="accepted").map(f=>({id:other(f),name:names[other(f)]||"?"})).sort((a,b)=>a.name.localeCompare(b.name));
 FR.inc=data.filter(f=>f.status==="pending"&&f.addressee===me.id).map(f=>({id:f.requester,name:names[f.requester]||"?"}));
 FR.out=data.filter(f=>f.status==="pending"&&f.requester===me.id).map(f=>({id:f.addressee,name:names[f.addressee]||"?"}));
 $("reqPill").textContent=FR.inc.length;$("reqPill").hidden=!FR.inc.length;
 $("reqs").innerHTML=(FR.inc.map(r=>`<div class="frow"><span><b>${esc(r.name)}</b> veut t'ajouter</span><button class="add" data-acc="${r.id}">Accepter</button><button data-rm="${r.id}" data-nm="${esc(r.name)}" data-k="refuse">Refuser</button></div>`).join("")+
  FR.out.map(r=>`<div class="frow"><span>${esc(r.name)} <small>· en attente</small></span><button data-rm="${r.id}" data-nm="${esc(r.name)}" data-k="cancel">Annuler</button></div>`).join(""))||`<p class="sub">Aucune demande en cours.</p>`;
 $("friends").innerHTML=FR.list.length?FR.list.map(f=>`<div class="frow"><span><b>${esc(f.name)}</b><small class="live" data-live="${f.id}" hidden></small></span><button data-view="${f.id}" data-nm="${esc(f.name)}">Voir ses stats</button><button data-rm="${f.id}" data-nm="${esc(f.name)}" data-k="remove">Retirer</button></div>`).join(""):`<p class="sub">Pas encore d'amis. Envoie une demande avec leur pseudo.</p>`;
 drawLive();watchLive();
 loadBoard();
}
$("addFr").addEventListener("submit",async e=>{e.preventDefault();
 const name=$("frName").value.trim().toLowerCase();if(!name)return;
 const{data,error}=await sb.rpc("send_friend_request",{name});
 const M={sent:"Demande envoyée à "+name+".",accepted:name+" t'avait déjà envoyé une demande : vous êtes maintenant amis.",exists:"Vous êtes déjà amis, ou une demande est en cours.",not_found:"Aucun compte avec ce pseudo.",self:"C'est ton propre pseudo."};
 $("frMsg").textContent=error?"Erreur, réessaie.":M[data]||"Erreur, réessaie.";
 if(!error&&(data==="sent"||data==="accepted"))$("frName").value="";
 loadFriends();
});
$("pFr").addEventListener("click",async e=>{
 const t=e.target.closest("button");if(!t)return;
 if(t.dataset.acc){const{error}=await sb.from("friendships").update({status:"accepted"}).eq("requester",t.dataset.acc).eq("addressee",me.id);$("frMsg").textContent=error?"Erreur, réessaie.":"Demande acceptée.";loadFriends()}
 if(t.dataset.view)viewFriend(t.dataset.view,t.dataset.nm);
 if(t.dataset.rm){const id=t.dataset.rm,nm=t.dataset.nm,k=t.dataset.k;
  const go=async()=>{const{error}=await sb.from("friendships").delete().or(`and(requester.eq.${me.id},addressee.eq.${id}),and(requester.eq.${id},addressee.eq.${me.id})`);$("frMsg").textContent=error?"Erreur, réessaie.":k==="remove"?nm+" ne fait plus partie de tes amis.":k==="cancel"?"Demande annulée.":"Demande refusée.";loadFriends()};
  if(k==="remove")askConfirm("Retirer "+nm+" ?","Vous ne verrez plus les stats l'un de l'autre.","Retirer",go);else go()}
});
