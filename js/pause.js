/* Timer de pause : choix de la durée, décompte en plein écran, sonnerie à la fin.
   Isolé du reste : aucun lien avec les blocs, rien n'est enregistré. */

const PAUSE_MIN = 1;
const PAUSE_MAX = 120;

let dureePause = 10;        // en minutes, gardée jusqu'au rechargement de la page
let finDePause = null;      // heure de fin (en ms) quand une pause est en cours
let minuteurDePause = null; // setInterval du décompte
const horlogePause = creerHorloge($("pauseHorloge"));

// ---------- choix de la durée ----------
function ouvrirChoixPause() {
  reglerPause(dureePause);
  $("pauseChoix").hidden = false;
  $("pauseGo").focus();
}

const fermerChoixPause = () => { $("pauseChoix").hidden = true; };

function reglerPause(minutes) {
  dureePause = Math.max(PAUSE_MIN, Math.min(PAUSE_MAX, Math.round(minutes) || dureePause));
  $("pauseMinutes").value = dureePause;
  $("pauseMoins").disabled = dureePause <= PAUSE_MIN;
  $("pausePlus").disabled = dureePause >= PAUSE_MAX;
}

// De 1 en 1 jusqu'à 5 min, puis de 5 en 5
const moinsLong = (m) => m <= 5 ? m - 1 : (Math.ceil(m / 5) - 1) * 5;
const plusLong = (m) => m < 5 ? m + 1 : (Math.floor(m / 5) + 1) * 5;

// ---------- décompte plein écran ----------
function commencerPause() {
  reglerPause(+$("pauseMinutes").value);
  fermerChoixPause();
  unlockAudio(); // le clic autorise la sonnerie
  finDePause = Date.now() + dureePause * 60000;
  $("pauseTexte").textContent = "Pause · fin à " + hmAt(new Date(finDePause));
  $("pauseStop").textContent = "Arrêter la pause";
  horlogePause.reinitialiser();
  $("pauseEcran").hidden = false;
  clearInterval(minuteurDePause);
  minuteurDePause = setInterval(actualiserPause, 250);
  actualiserPause();
}

function actualiserPause() {
  const reste = Math.max(0, finDePause - Date.now());
  horlogePause.afficher(texteHorloge(reste));
  $("pauseBarre").style.width = (1 - reste / (dureePause * 60000)) * 100 + "%";
  if (reste > 0) return;
  clearInterval(minuteurDePause);
  chime();
  $("pauseTexte").textContent = "Pause finie !";
  $("pauseStop").textContent = "OK";
}

function quitterPause() {
  clearInterval(minuteurDePause);
  $("pauseEcran").hidden = true;
}

// ---------- boutons ----------
$("pauseBtn").onclick = ouvrirChoixPause;
$("pauseMoins").onclick = () => reglerPause(moinsLong(dureePause));
$("pausePlus").onclick = () => reglerPause(plusLong(dureePause));
$("pauseMinutes").onchange = () => reglerPause(+$("pauseMinutes").value);
$("pauseMinutes").onkeydown = (e) => { if (e.key === "Enter") commencerPause(); };
$("pauseNon").onclick = fermerChoixPause;
$("pauseGo").onclick = commencerPause;
$("pauseStop").onclick = quitterPause;
$("pauseChoix").addEventListener("click", (e) => { if (e.target === $("pauseChoix")) fermerChoixPause(); });
addEventListener("keydown", (e) => { if (e.key === "Escape") fermerChoixPause(); });
