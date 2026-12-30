/* Matières et durée du bloc */
// ---------- subjects (mine) ----------
function fillSubjects(){
 const names=mine.subjects.map(s=>s.name);const sel=$("subj"),cur=sel.value;
 const opts=names.length?names:["Non précisé"];
 sel.innerHTML=opts.map(s=>`<option>${esc(s)}</option>`).join("");
 let pick=cur;try{pick=pick||localStorage.getItem("etude-subj-"+me.id)}catch(e){}
 if(pick&&opts.includes(pick))sel.value=pick;
 $("subList").innerHTML=mine.subjects.length?mine.subjects.map(s=>`<span class="chip"><i style="background:${safeCol(s.color)}"></i>${esc(s.name)}<button data-del="${s.id}" aria-label="Supprimer ${esc(s.name)}">✕</button></span>`).join(""):`<p class="sub">Aucune matière pour l'instant. Ajoute tes cours ci-dessous.</p>`;
 $("subColor").value=PALETTE[mine.subjects.length%PALETTE.length];
}
$("subj").onchange=()=>{try{localStorage.setItem("etude-subj-"+me.id,$("subj").value)}catch(e){}};
$("subForm").addEventListener("submit",async e=>{e.preventDefault();
 const name=$("subName").value.trim();if(!name)return;
 if(mine.subjects.some(s=>s.name.toLowerCase()===name.toLowerCase())){status("Cette matière existe déjà.");return}
 const{error}=await sb.from("subjects").insert({name,color:$("subColor").value,position:mine.subjects.length});
 if(error){status("Impossible d'ajouter la matière.");return}
 $("subName").value="";await refreshMine();$("subj").value=name;status("Matière ajoutée.");
});
$("subList").addEventListener("click",async e=>{const id=e.target.closest("[data-del]")?.dataset.del;if(!id)return;
 const s=mine.subjects.find(x=>String(x.id)===id);
 askConfirm("Supprimer « "+s.name+" » ?","Tes blocs déjà enregistrés dans cette matière restent dans tes stats.","Supprimer",async()=>{
  const{error}=await sb.from("subjects").delete().eq("id",id);if(error){status("Impossible de supprimer.");return}
  await refreshMine();status("Matière supprimée.");
 });
});

// ---------- controls ----------
try{const v=+localStorage.getItem("etude-len");if(v>=5&&v<=240)$("len").value=v}catch(e){}
const lenV=()=>Math.max(5,Math.min(240,Math.round(+$("len").value||45)));
const lbl=()=>{$("addBtn").textContent="+ bloc de "+lenV()+" min"};lbl();
$("len").addEventListener("input",()=>{lbl();try{localStorage.setItem("etude-len",lenV())}catch(e){}});
