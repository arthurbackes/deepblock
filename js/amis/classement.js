/* Classement */
async function loadBoard(){
 const today=parse(TODAY),wd=(today.getDay()+6)%7,mon=new Date(today);mon.setDate(today.getDate()-wd);
 const since=lbMode==="w"?iso(mon):lbMode==="t"?TODAY:null;
 $("lbSub").textContent=lbMode==="w"?"Heures étudiées depuis lundi.":lbMode==="t"?"Heures étudiées aujourd'hui.":"Heures étudiées depuis le début du suivi.";
 const people=[{id:me.id,name:me.username},...FR.list];
 let rows=[];
 try{rows=await fetchAll(()=>{let q=sb.from("blocks").select("user_id,minutes").in("user_id",people.map(p=>p.id));if(since)q=q.gte("day",since);return q.order("id")})}
 catch(e){$("board").innerHTML=`<p class="sub">Classement indisponible.</p>`;return}
 const S={};rows.forEach(r=>S[r.user_id]=(S[r.user_id]||0)+r.minutes);
 const L=people.map(p=>({...p,m:S[p.id]||0})).sort((a,b)=>b.m-a.m),mx=Math.max(1,...L.map(x=>x.m));
 $("board").innerHTML=L.map((p,i)=>`<div class="lb${p.id===me.id?" me":""}"><span class="rk">${i+1}. ${esc(p.id===me.id?"Toi":p.name)}</span><div><i style="width:${p.m/mx*100}%"></i></div><span>${hm(p.m).replace(" h ","h")}</span></div>`).join("")+(FR.list.length?"":`<p class="sub">Ajoute des amis pour te comparer à eux.</p>`);
}
for(const[id,m]of[["lbW","w"],["lbT","t"],["lbA","a"]])$(id).onclick=()=>{lbMode=m;["lbW","lbT","lbA"].forEach(x=>$(x).setAttribute("aria-pressed",x===id));loadBoard()};
