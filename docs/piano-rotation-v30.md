# V30 — lisibilité de la partition et conservation de la session en rotation

Base : V29 de recette, commit 4e460281ef111701855f262c6535ebc976309c77.

## Piano

- La partition est immédiatement sous le bandeau titre ; elle dispose de toute la hauteur disponible au-dessus des commandes.
- La partition a une hauteur SVG minimale de 220 px, et peut atteindre 420 px. Le défilement garde un accès aux deux portées sur les petits écrans.
- Une rangée de commandes défilante regroupe les réglages existants et les commandes Lilo ; les autres ateliers conservent leur bandeau habituel.
- Le clavier, ses dimensions, le nombre de touches, les sons et les règles de jeu ne changent pas.
- Un ResizeObserver recentre la note active sans reconstruire la partition ni réinitialiser l'exercice.

## Android

La construction déclare les changements de configuration de rotation sur MainActivity seulement. L'activité conserve donc sa WebView et actualise les insets de fenêtre. La protection des profils, le verrouillage lors d'une vraie sortie de l'application et l'activité famille sont inchangés.

## Vérification

- Contrôle statique : `python3 tests-sherpa/test-rotation-manifest.py`.
- Test navigateur (Playwright et Chromium installés) : `node tests-sherpa/test-piano-rotation.cjs`. Le test utilise un exercice synthétique silencieux.
- Tester sur la tablette : avancer de quelques notes, tourner plusieurs fois portrait/paysage, vérifier la même note, les mêmes réglages et le maintien du clavier. Faire de même dans un exercice de maths et une fiche de l'album ; le vrai verrouillage du profil doit rester opérationnel.
- Compiler la V30 uniquement après intégration coordonnée. Installer la version signée avec la clé habituelle par mise à jour, sans désinstaller la V29.
