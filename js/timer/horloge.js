/* Horloge à volets, utilisée par le timer de bloc et le timer de pause.
   creerHorloge(element).afficher("12:34") fait tourner seulement les chiffres qui changent. */

function creerHorloge(element) {
  let affiche = ""; // texte actuellement à l'écran

  function dessiner(texte) {
    element.innerHTML = [...texte].map((c) => c === ":"
      ? '<span class="sep">:</span>'
      : `<div class="fd"><span class="h t"><b>${c}</b></span><span class="h b"><b>${c}</b></span></div>`
    ).join("");
  }

  function creerVolet(classe, chiffre) {
    const volet = document.createElement("span");
    volet.className = classe;
    volet.innerHTML = `<b>${chiffre}</b>`;
    return volet;
  }

  function tournerChiffre(carte, ancien, nouveau) {
    const bas = carte.querySelector(".h.b:not(.fb) b");
    carte.querySelector(".h.t:not(.ft) b").textContent = nouveau;
    if (RM || document.hidden) { // animations réduites ou page cachée
      bas.textContent = nouveau;
      return;
    }
    carte.querySelectorAll(".ft,.fb").forEach((volet) => volet.remove());
    const voletHaut = creerVolet("h t ft", ancien);
    const voletBas = creerVolet("h b fb", nouveau);
    carte.append(voletHaut, voletBas);
    voletBas.addEventListener("animationend", () => {
      bas.textContent = nouveau;
      voletHaut.remove();
      voletBas.remove();
    }, { once: true });
  }

  return {
    afficher(texte) {
      if (texte === affiche) return;
      if (texte.length !== affiche.length) {
        dessiner(texte);
      } else {
        tickSound();
        [...texte].forEach((c, i) => {
          if (c !== affiche[i] && c !== ":") tournerChiffre(element.children[i], affiche[i], c);
        });
      }
      affiche = texte;
    },
    reinitialiser() { affiche = ""; }, // la prochaine heure s'affiche sans animation
  };
}

// 65000 ms → "01:05", et "1:00:05" au-delà d'une heure
const texteHorloge = (ms) => {
  const texte = mmss(ms);
  return texte.padStart(texte.length > 5 ? 7 : 5, "0");
};
