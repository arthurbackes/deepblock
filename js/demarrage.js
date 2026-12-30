/* Lance l'app : toujours chargé en dernier */
if(!sb){
 $("auth").hidden=false;$("aForm").hidden=true;
 amsg("");$("auth").querySelector(".abox>p").textContent=window.supabase?"L'app n'est pas encore reliée à Supabase : colle ton URL et ta clé publique en haut du script de index.html.":"Impossible de charger Supabase. Vérifie ta connexion.";
}else{
 setMode("in");
 sb.auth.onAuthStateChange((ev,session)=>{
  if(ev==="PASSWORD_RECOVERY"){recovering=true;$("auth").hidden=false;$("aForm").hidden=false;setMode("recovery");document.querySelector(".aswitch").hidden=true}
  setTimeout(()=>boot(session),0);
 });
}
tDraw();render();
