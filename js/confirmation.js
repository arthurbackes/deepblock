/* Fenêtre de confirmation */
// ---------- generic confirm dialog ----------
let cfAction=null;
function askConfirm(title,msg,yes,fn){$("cfT").textContent=title;$("cfM").textContent=msg;$("cfYes").textContent=yes;cfAction=fn;$("cf").hidden=false;$("cfNo").focus()}
$("cfNo").onclick=()=>{$("cf").hidden=true;cfAction=null};
$("cf").addEventListener("click",e=>{if(e.target===$("cf")){$("cf").hidden=true;cfAction=null}});
$("cfYes").onclick=()=>{$("cf").hidden=true;const f=cfAction;cfAction=null;f&&f()};
