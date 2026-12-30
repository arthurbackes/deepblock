/* Connexion, inscription, mot de passe */
// ---------- auth ----------
let mode="in",recovering=false;
function setMode(m){mode=m;$("aIn").setAttribute("aria-pressed",m==="in");$("aUp").setAttribute("aria-pressed",m==="up");
 $("uRow").hidden=m!=="up";$("eRow").hidden=m==="recovery";$("aMail").required=m!=="recovery";
 $("pRow").hidden=m==="forgot";$("pRow").firstChild.textContent=m==="recovery"?"Nouveau mot de passe":"Mot de passe";$("aPass").required=m!=="forgot";$("aUser").required=m==="up";
 $("aPass").autocomplete=m==="up"||m==="recovery"?"new-password":"current-password";
 $("aGo").textContent=m==="up"?"Créer mon compte":m==="forgot"?"Recevoir un lien":m==="recovery"?"Enregistrer":"Se connecter";$("aForgot").hidden=m!=="in";$("aMsg").textContent=""}
$("aIn").onclick=()=>setMode("in");$("aUp").onclick=()=>setMode("up");$("aForgot").onclick=()=>setMode("forgot");
const amsg=t=>{$("aMsg").textContent=t};
$("aForm").addEventListener("submit",async e=>{e.preventDefault();
 const email=$("aMail").value.trim(),password=$("aPass").value;$("aGo").disabled=true;
 try{
  if(mode==="up"){
   const u=$("aUser").value.trim().toLowerCase();
  if(!/^[\p{L}\p{N} ]{3,20}$/u.test(u)){amsg("Pseudo : 3 à 20 caractères, uniquement des lettres, chiffres et espaces.");return}
   const av=await sb.rpc("username_available",{name:u});if(av.error){amsg("Erreur, réessaie.");return}
   if(!av.data){amsg("Ce pseudo est déjà pris.");return}
   const{data,error}=await sb.auth.signUp({email,password,options:{data:{username:u},emailRedirectTo:location.origin+location.pathname}});
   if(error){amsg(error.message.includes("registered")?"Un compte existe déjà avec cet e-mail.":"Inscription impossible : "+error.message);return}
   if(!data.session)amsg("Compte créé. Ouvre le lien reçu par e-mail pour l'activer, puis connecte-toi.");
  }else if(mode==="forgot"){
   const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
   amsg(error?"Envoi impossible, réessaie.":"Si un compte existe, un lien de réinitialisation vient d'être envoyé.");
  }else if(mode==="recovery"){
   const{error}=await sb.auth.updateUser({password});
   if(error)amsg("Impossible : "+error.message);
   else{amsg("Mot de passe changé.");$("aPass").value="";recovering=false;setTimeout(()=>{if(me)$("auth").hidden=true;else setMode("in")},900)}
  }else{
   const{error}=await sb.auth.signInWithPassword({email,password});
   if(error)amsg(error.message.includes("confirm")?"Active d'abord ton compte avec le lien reçu par e-mail.":"E-mail ou mot de passe incorrect.");
  }
 }finally{$("aGo").disabled=false}
});
$("outBtn").onclick=async()=>{await sb.auth.signOut()};

async function boot(session){
 if(!session){me=null;ready=false;goalMem=null;gpClose();stopLive();$("auth").hidden=false;$("aPass").value="";return}
 if(me&&me.id===session.user.id)return;
 if(!recovering)$("auth").hidden=true;status("Chargement…");
 if(me)stopLive();
 me={id:session.user.id,username:""};
 TK="etude-timer-"+me.id;tLoad();tDraw();
 try{
  await refreshMine();me.username=mine.username;$("who").textContent=me.username;
  ready=true;status("Synchronisé.");startLive();loadFriends();
 }catch(e){status("Impossible de charger tes données. Vérifie ta connexion puis recharge la page.")}
}
