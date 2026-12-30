/* render() : dessine l'anneau, les chiffres, les graphiques et l'historique */
let openDays=null; // téléphone : jours dépliés dans « Début et fin de journée »
let goalShow=false,goalBoom=false; // animation des 100 % en cours / instant de l'explosion
function render(){
 TODAY=studyDay(new Date());
 const gl=!viewing&&goalLocked();if(document.activeElement!==$("goal")||gl)$("goal").value=goal;
 $("goal").disabled=gl||!!viewing;$("goalLbl").textContent=gl?"Objectif du jour":"Objectif / jour";
 $("goal").title=gl?"Fixé au premier bloc, modifiable demain à partir de 6 h":"";
 const t=n(TODAY),c=cnt(TODAY),G=goal*60;
 document.querySelector(".ringbox").classList.toggle("complete",t>=G&&!goalShow);flame.set(t>=G&&!goalShow,goalBoom);
 {const b=document.querySelector(".ringbox"),on=t>=G&&!viewing&&!RM;for(const[a,v]of[["role","button"],["tabindex","0"],["title","Rejouer l'animation"]])on?b.setAttribute(a,v):b.removeAttribute(a)}
 $("dateLbl").textContent=(viewing?viewing.username+" · ":"")+"Aujourd'hui, "+dayName(TODAY);
 $("todayH").innerHTML=`<b>${Math.floor(t/60)}</b> h ${pad(t%60)}`;
 $("todayB").textContent=c+(c>1?" blocs":" bloc");
 const R=84,C=2*Math.PI*R,tot0=Math.max(G,t);let segs=`<defs><linearGradient id="molten" gradientUnits="userSpaceOnUse" x1="0" y1="16" x2="0" y2="184" gradientTransform="rotate(90 100 100)"><stop offset="0" stop-color="#ffe08a"/><stop offset=".45" stop-color="#ffad42"/><stop offset="1" stop-color="#ff6a2b"/></linearGradient></defs><circle cx="100" cy="100" r="${R}" fill="none" stroke="var(--line)" stroke-width="14"/>`,acc=0;
 (days[TODAY]?.blocks||[]).forEach((b,i,a)=>{const len=Math.max(1,bm(b)/tot0*C-5);segs+=`<circle cx="100" cy="100" r="${R}" fill="none" stroke="${i===a.length-1?"var(--apr)":"var(--sea)"}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${len} ${C}" stroke-dashoffset="${-acc/tot0*C}" transform="rotate(-90 100 100)"/>`;acc+=bm(b)});
 if(!goalShow){ // pendant l'animation des 100 %, c'est elle qui dessine l'anneau
 $("ring").innerHTML=segs;
 $("pct").textContent=Math.round(t/G*100)+"%";
 $("ringSub").textContent=t>=G?"objectif atteint":"de l'objectif ("+(hm(G-t)+" à faire)").replace(/ /g,"\u00a0");
 }
 $("closeBtn").disabled=!c;$("closeBtn").style.opacity=c?1:.4;
 // figures
 const now=parse(TODAY),wd=(now.getDay()+6)%7,mon=new Date(now);mon.setDate(now.getDate()-wd);
 let week=0;for(let i=0;i<=wd;i++){const d=new Date(mon);d.setDate(mon.getDate()+i);week+=n(iso(d))}
 const act=Object.keys(days).filter(k=>n(k)>0);
 const tot=act.reduce((a,k)=>a+n(k),0);
 const best=act.slice().sort((a,b)=>n(b)-n(a))[0];
 let st=0,d=parse(TODAY);if(!n(TODAY))d.setDate(d.getDate()-1);while(n(iso(d))){st++;d.setDate(d.getDate()-1)}
 const F=[[hm(week),"cette semaine"],[act.length?hm(Math.round(tot/act.length)):"–","moyenne par jour étudié"],[best?hm(n(best)):"–",best?"record, "+parse(best).toLocaleDateString("fr-BE",{day:"numeric",month:"short"}):"record"],[st+(st>1?" jours":" jour"),"d'affilée"]];
 const tc=act.reduce((a,k)=>a+cnt(k),0);
 const glob=`<div class="fig card glob"><div class="num"><b>${Math.floor(tot/60)}</b> h ${pad(tot%60)}</div><p>étudiées au total · ${tc} ${tc>1?"blocs":"bloc"} sur ${act.length} ${act.length>1?"jours":"jour"}</p></div>`;
 $("figs").innerHTML=glob+F.map(f=>`<div class="fig card"><div class="num">${esc(f[0])}</div><p>${esc(f[1])}</p></div>`).join("");
 // bars
 const L=[];for(let i=13;i>=0;i--){const x=parse(TODAY);x.setDate(x.getDate()-i);L.push(iso(x))}
 const mx=Math.max(goal*60,...L.map(n));
 $("bars").innerHTML=L.map(k=>{const v=n(k);return `<div class="bar${k===TODAY?" today":""}" title="${dayName(k)}"><i style="height:${v/mx*88}%">${v?`<em>${hm(v).replace(" h ","h")}</em>`:""}</i></div>`}).join("")+`<div class="gline" style="bottom:${goal*60/mx*88}%"><span>objectif</span></div>`;
 $("xax").innerHTML=L.map(k=>`<small><span class="dj">${J[parse(k).getDay()]}</span> ${parse(k).getDate()}<br><b class="bc">${cnt(k)?cnt(k)+'<span class="bl"> bl.</span>':"–"}</b></small>`).join("");
 // history
 const t2m=t=>{const[h,m]=t.split(":").map(Number);return h*60+m};
 const studyMinute=t=>{const m=t2m(t)-360;return m<0?m+1440:m};
 const ft=m=>{const x=((Math.round(m)+360)%1440+1440)%1440;return pad(Math.floor(x/60))+":"+pad(x%60)};
 const blockTimes=b=>{if(!/^\d\d:\d\d$/.test(b.at||""))return"Horaires indisponibles";const e=studyMinute(b.at);return ft(e-bm(b))+" → "+ft(e)};
 const hd=act.slice().sort().reverse(),shown=hd.slice(0,histN);
 $("hist").innerHTML=hd.length?`<div class="hrow head"><span>Jour</span><span>Blocs</span><span>Durée</span><span>Matières</span></div>`+shown.map(k=>{const b=days[k].blocks,m=n(k);
  return `<div class="hrow${k===TODAY?" tod":""}"><span>${k===TODAY?"Aujourd'hui":esc(dayName(k))}</span><span>${b.length}</span><span class="num">${hm(m).replace(" h ","h")}</span><div class="stk" title="${esc(b.map(x=>(x.s||"Non précisé")+" "+bm(x)+" min").join(", "))}">${b.map(x=>`<i title="${esc((x.s||"Non précisé")+" · "+blockTimes(x))}" style="width:${bm(x)/m*100}%;background:${col(x.s||"Non précisé")}"></i>`).join("")}</div></div>`}).join(""):`<p class="sub">Rien encore.</p>`;
 $("moreBtn").hidden=hd.length<=histN;
 // start / end of days
 const D=act.map(k=>{const b=(days[k].blocks||[]).filter(x=>/^\d\d:\d\d$/.test(x.at||""));if(!b.length)return null;
  const segs=b.map(x=>{const e=studyMinute(x.at);return{a:e-bm(x),e,c:col(x.s||"Non précisé")}});
  const st=Math.min(...segs.map(x=>x.a)),en=Math.max(...segs.map(x=>x.e));
  return{k,st,en,segs,c:cnt(k)}}).filter(Boolean).sort((x,y)=>x.k<y.k?1:-1);
 if(D.length){
  const av=f=>D.reduce((a,x)=>a+f(x),0)/D.length;
  $("dfigs").innerHTML=[[ft(av(x=>x.st)),"début moyen"],[ft(av(x=>x.en)),"fin moyenne"],[(act.reduce((a,k)=>a+cnt(k),0)/act.length).toFixed(1).replace(".",","),"blocs par jour en moyenne"]].map(f=>`<div class="card"><div class="num">${f[0]}</div><p>${f[1]}</p></div>`).join("");
  // échelle : de la première à la dernière heure étudiée sur les jours affichés (4 h minimum)
  const DS=D.slice(0,14),A0=Math.floor(Math.min(...DS.map(x=>x.st))/60)*60,A1=Math.max(A0+240,Math.ceil(Math.max(...DS.map(x=>x.en))/60)*60);
  const P=m=>(m-A0)/(A1-A0)*100,step=A1-A0<=420?60:A1-A0<=840?120:180,ticks=[];
  for(let m=A0;m<=A1;m+=step)ticks.push([m,+ft(m).slice(0,2)+"h"]);
  $("dtl").style.setProperty("--grid",step/(A1-A0)*100+"%");
  $("dax").innerHTML=`<span></span><div>${ticks.map(([m,h])=>`<span style="left:${P(m)}%">${h}</span>`).join("")}</div><span></span><span></span>`;
  if(!openDays)openDays=new Set([DS[0].k]);
  $("dtl").innerHTML=DS.map(x=>`<div class="drow${openDays.has(x.k)?" open":""}" data-day="${x.k}"><span>${x.k===TODAY?"Aujourd'hui":esc(parse(x.k).toLocaleDateString("fr-BE",{weekday:"short",day:"numeric"}))}</span><div class="tl" title="${ft(x.st)} → ${ft(x.en)}"><span class="span" style="left:${P(x.st)}%;width:${P(x.en)-P(x.st)}%"></span>${x.segs.map(g=>`<i title="${ft(g.a)} → ${ft(g.e)}" style="left:${P(g.a)}%;width:${Math.max(.6,P(g.e)-P(g.a))}%;background:${g.c}"></i>`).join("")}</div><span class="hrs">${ft(x.st)} → ${ft(x.en)}</span><span class="nb"><span class="bk">${x.c} ${x.c>1?"blocs":"bloc"} · </span><b>${hm(n(x.k)).replace(" h ","h")}</b></span><button class="dtog" aria-expanded="${openDays.has(x.k)}" aria-label="Blocs du ${esc(dayName(x.k))}"></button><ul class="dlist">${days[x.k].blocks.map(b=>({b,e:/^\d\d:\d\d$/.test(b.at||"")?studyMinute(b.at):1e9})).sort((p,q)=>p.e-q.e).map(({b,e})=>`<li><i style="background:${col(b.s||"Non précisé")}"></i><b>${esc(b.s||"Non précisé")}</b><span>${e<1e9?blockTimes(b):"horaire inconnu"}</span><em>${bm(b)} min</em></li>`).join("")}</ul></div>`).join("");
 }else{$("dfigs").innerHTML="";$("dax").innerHTML="";$("dtl").innerHTML=`<p class="sub">Les heures apparaîtront après les premiers blocs.</p>`}
 // subjects
 const T={};act.forEach(k=>days[k].blocks.forEach(b=>{const s=b.s||"Non précisé";T[s]=(T[s]||0)+bm(b)}));
 const ts=Object.entries(T).sort((a,b)=>b[1]-a[1]),tm=Math.max(1,...ts.map(x=>x[1]));
 $("subjects").innerHTML=ts.length?ts.map(([s,v])=>`<div class="srow" style="grid-template-columns:13em minmax(0,1fr) 4.5em"><span>${esc(s)}</span><div><i style="width:${v/tm*100}%;background:${col(s)}"></i></div><span>${hm(v)}</span></div>`).join(""):`<p class="sub">Rien encore.</p>`;
}
