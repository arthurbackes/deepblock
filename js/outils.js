/* Petites fonctions partagées : dates, heures, texte */
const $=i=>document.getElementById(i);
const pad=n=>String(n).padStart(2,"0");
const iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const studyDay=d=>{const x=new Date(d);if(x.getHours()<6)x.setDate(x.getDate()-1);return iso(x)};
const parse=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeCol=c=>/^#[0-9a-fA-F]{6}$/.test(c||"")?c:"#9cb8b3";
const hm=m=>{m=Math.round(m);return Math.floor(m/60)+" h "+pad(m%60)};
const J=["dim","lun","mar","mer","jeu","ven","sam"];
const dayName=s=>parse(s).toLocaleDateString("fr-BE",{weekday:"long",day:"numeric",month:"long"});
const hmAt=t=>pad(t.getHours())+":"+pad(t.getMinutes());
const nowHM=()=>hmAt(new Date());
let TODAY=studyDay(new Date());
const PALETTE=["#7fc8b8","#8fb3f0","#f4b183","#d9a6d8","#e8d77e","#9fd38a","#f28fa0","#9cb8b3"];
