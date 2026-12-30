/* Timer de pause : un simple décompte avec une sonnerie à la fin.
   Isolé du reste : aucun lien avec les blocs, rien n'est enregistré. */

let finDePause = null;      // heure de fin (en ms) quand une pause est en cours
let minuteurDePause = null; // setInterval du décompte

function afficherPause(titre, boutons) {
  $("pauseTitre").textContent = titre;
  $("pauseBoutons").replaceChildren(...boutons.map(({ texte, action }) => {
    const bouton = document.createElement("button");
    bouton.textContent = texte;
    bouton.onclick = action;
    return bouton;
  }));
  $("pauseCarte").hidden = false;
}

function choisirPause() {
  if (finDePause) return; // une pause est déjà en cours
  afficherPause("Pause de combien ?", [
    { texte: "5 min", action: () => commencerPause(5) },
    { texte: "10 min", action: () => commencerPause(10) },
    { texte: "15 min", action: () => commencerPause(15) },
    { texte: "Annuler", action: fermerPause },
  ]);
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
