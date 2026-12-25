# Supports Saturne (éducatif, local)

Trois documents NASA Science, redimensionnés et encodés en WebP sans retouche de contenu. Crédits conservés dans le catalogue et à l'écran.

| Identifiant asset | Fichier | Source et crédit | Nature |
|---|---|---|---|
| saturne | lilo-saturne.webp | [PIA06193](https://science.nasa.gov/photojournal/the-greatest-saturn-portrait-yet/) — NASA/JPL/Space Science Institute | Mosaïque de photos naturelles Cassini, 2004 |
| saturne-anneaux | lilo-saturne-anneaux.webp | [PIA05421](https://science.nasa.gov/photojournal/ringscape-in-color/) — NASA/JPL/Space Science Institute | Photographie Cassini, 2004 |
| saturne-particules | lilo-saturne-particules.webp | [PIA10081](https://science.nasa.gov/photojournal/saturns-recycling-rings/) — NASA/JPL/University of Colorado ; Marty Peterson, d’après William K. Hartmann | Illustration scientifique, 2007. Pas une photo ni un zoom optique réel. |

Usage éducatif conformément à [NASA Media Usage Guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/) et [JPL Image Use Policy](https://www.jpl.nasa.gov/jpl-image-use-policy/). Ne pas prétendre à une licence commerciale générale ; vérifier séparément les droits si commercialisation. Aucun logo, aucune affiliation ou approbation prétendue.

## Intégration
Charger lilo-visuals.js avant stitch-knowledge.js dans les deux pages. Appeler `liloVisuals.render(host,res.card.visual || liloVisuals.forCard(res.card))` dans show après vidage du host ; si true, ne pas redessiner par-dessus ; sinon conserver le comportement existant pour sprite et les dessins de Claude. Fichiers WebP à la racine pour le build Android. Ajouter les quatre fichiers au cache des installations web. Aucune requête externe à l'exécution. En exercice, réserver un host accessible dans le panneau du tuteur et le vider lors de la reprise de l'exercice. Zoom à deux doigts + boutons, trois niveaux d'observation vraiment différents.
