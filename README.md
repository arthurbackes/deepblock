# Deepblock

Suivi de blocs d'étude : timer, objectif du jour, stats et amis.
HTML, CSS et JavaScript sans framework. Données et comptes : Supabase. Hébergement : GitHub Pages.

## Où trouver quoi

| Je veux changer… | Fichier |
|---|---|
| Un texte ou un bouton de la page | `index.html` |
| Les couleurs, les boutons | `css/base.css` |
| L'affichage sur téléphone | `css/mobile.css` |
| Le timer | `js/timer/timer.js`, `js/timer/plein-ecran.js` |
| Le timer de pause | `js/pause.js`, `css/pause.css` |
| L'horloge à volets (bloc et pause) | `js/timer/horloge.js` |
| L'objectif du jour | `js/objectif.js` |
| Ajouter ou retirer un bloc | `js/blocs.js` |
| Les graphiques et l'historique | `js/affichage.js` |
| Les flammes, l'explosion, le son des 100 % | `js/effets/` |
| Les amis, le direct, le classement | `js/amis/` |
| La connexion | `js/connexion.js` |
| Lire les données Supabase | `js/donnees.js` |

## Deux règles

1. **L'ordre des fichiers dans `index.html` compte.** Les scripts partagent leurs variables : chacun utilise les précédents. `demarrage.js` et `mobile.css` restent en dernier.
2. **À chaque mise en ligne, augmenter le numéro `?v=`**, pour que les navigateurs prennent les nouveaux fichiers :

   ```bash
   sed -i -E 's/\?v=[0-9]+/?v=5/' index.html   # 5 = numéro suivant
   ```

Pour essayer en local, ouvrir `index.html` dans un navigateur.
