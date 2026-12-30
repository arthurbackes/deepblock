/* Bilan de la journée */
// ---------- day summary ----------
function summary(k){
 const b=days[k]?.blocks||[],m=n(k),G=goal*60;
 const others=Object.keys(days).filter(x=>x!==k&&n(x)>0),avg=others.length?others.reduce((a,x)=>a+n(x),0)/others.length:0;
 const y=parse(k);y.setDate(y.getDate()-1);const ym=n(iso(y));
 const T={};b.forEach(x=>{const s=x.s||"Non précisé";T[s]=(T[s]||0)+bm(x)});
 const d=(v,ref)=>{if(!ref)return `<div><div class="num">–</div>`;const df=v-ref;return `<div><div class="num ${df>=0?"up":"dn"}">${df>=0?"+":"−"}${hm(Math.abs(df)).replace(" h ","h")}</div>`};
 const msg=m>=G?"Objectif atteint, belle journée.":m>=avg&&avg?"Au-dessus de ta moyenne, bien joué.":m>=G*.5?"Une bonne base, repose-toi bien.":"Chaque bloc compte. À demain.";
 $("sum").innerHTML=`<h3 id="sumT">Bilan · ${esc(k===TODAY?"aujourd'hui":dayName(k))}</h3>
 <div class="num tot"><b>${Math.floor(m/60)}</b> h ${pad(m%60)}</div>
 <p class="msg">${msg}</p>
 <div class="stk">${b.map(x=>`<i style="width:${bm(x)/m*100}%;background:${col(x.s||"Non précisé")}"></i>`).join("")}</div>
 <div class="lg">${Object.entries(T).sort((a,c)=>c[1]-a[1]).map(([s,v])=>`<span><i style="background:${col(s)}"></i>${esc(s)} ${hm(v).replace(" h ","h")}</span>`).join("")}</div>
 <div class="cmpg"><div><div class="num">${b.length}</div><p>${b.length>1?"blocs":"bloc"}</p></div>${d(m,avg)}<p>vs ta moyenne</p></div>${d(m,ym)}<p>vs la veille</p></div></div>
 <div class="acts"><button class="add" id="okBtn">Fermer</button></div>`;
 $("ov").hidden=false;$("okBtn").focus();
 $("okBtn").onclick=()=>{$("ov").hidden=true};
 if(!RM){const r=$("sum").getBoundingClientRect();setTimeout(()=>burst(r.left+r.width/2,r.top+40,["#f4b183","#7fc8b8","#8fb3f0","#e8d77e","#d9a6d8"],m>=G?150:60,m>=G?14:9),250)}
}
$("closeBtn").onclick=()=>{if(viewing||!cnt(TODAY))return;summary(TODAY)};
$("ov").addEventListener("click",e=>{if(e.target===$("ov"))$("ov").hidden=true});
