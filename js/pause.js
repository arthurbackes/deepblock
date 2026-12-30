/* Timer de pause : un simple décompte avec une sonnerie à la fin.
   Isolé du reste : aucun lien avec les blocs, rien n'est enregistré. */

let finDePause = null;      // heure de fin (en ms) quand une pause est en cours
let minuteurDePause = null; // setInterval du décompte
let dureePause = 10;        // en minutes, gardée jusqu'au rechargement de la page

const PAUSE_MIN = 1;
const PAUSE_MAX = 120;
const PAS_PAUSE = 5; // les boutons − et + vont de 5 en 5

function afficherPause(titre, boutons) {
  $("pauseTitre").textContent = titre;
  $("pauseChoix").hidden = true;
  $("pauseBoutons").replaceChildren(...boutons.map(({ texte, action, principal }) => {
    const bouton = document.createElement("button");
    bouton.textContent = texte;
    bouton.onclick = action;
    if (principal) bouton.className = "add";
    return bouton;
  }));
  $("pauseCarte").hidden = false;
}

function choisirPause() {
  if (finDePause) return; // une pause est déjà en cours
  afficherPause("Pause de combien ?", [
    { texte: "Annuler", action: fermerPause },
    { texte: "C'est parti", action: validerPause, principal: true },
  ]);
  $("pauseChoix").hidden = false;
  reglerPause(dureePause);
}

function reglerPause(minutes) {
  dureePause = Math.max(PAUSE_MIN, Math.min(PAUSE_MAX, Math.round(minutes) || dureePause));
  $("pauseMinutes").value = dureePause;
  $("pauseMoins").disabled = dureePause <= PAUSE_MIN;
  $("pausePlus").disabled = dureePause >= PAUSE_MAX;
}

function validerPause() {
  reglerPause(+$("pauseMinutes").value);
  commencerPause(dureePause);
}

function commencerPause(minutes) {
  unlockAudio(); // le clic autorise la sonnerie
  finDePause = Date.now() + minutes * 60000;
  afficherPause("", [{ texte: "Arrêter", action: fermerPause }]);
  minuteurDePause = setInterval(actualiserPause, 500);
  actualiserPause();
}

function actualiserPause() {
  const reste = finDePause - Date.now();
  if (reste > 0) {
    $("pauseTitre").textContent = "Pause · " + mmss(reste);
    return;
  }
  arreterDecompte();
  chime();
  afficherPause("Pause finie !", [{ texte: "OK", action: fermerPause }]);
}

function arreterDecompte() {
  clearInterval(minuteurDePause);
  finDePause = null;
}

function fermerPause() {
  arreterDecompte();
  $("pauseCarte").hidden = true;
}

$("pauseBtn").onclick = choisirPause;
// − et + vont au multiple de 5 voisin : 7 → 5 ou 10
$("pauseMoins").onclick = () => reglerPause((Math.ceil(dureePause / PAS_PAUSE) - 1) * PAS_PAUSE || PAUSE_MIN);
$("pausePlus").onclick = () => reglerPause((Math.floor(dureePause / PAS_PAUSE) + 1) * PAS_PAUSE);
$("pauseMinutes").onchange = () => reglerPause(+$("pauseMinutes").value);
$("pauseMinutes").onkeydown = (e) => { if (e.key === "Enter") validerPause(); };
