/* Rechargement régulier et changement de jour */
// ---------- sync between devices ----------
let lastSync=0;
async function sync(){if(!me||busy||Date.now()-lastSync<15000)return;lastSync=Date.now();try{await refreshMine()}catch(e){}if(!$("pFr").hidden)loadFriends()}
addEventListener("focus",sync);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});
setInterval(()=>{if(!document.hidden)sync()},60000);
setInterval(()=>{const today=studyDay(new Date());if(today!==TODAY){render();tDraw()}},60000);
