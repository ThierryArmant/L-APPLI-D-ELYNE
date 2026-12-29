# Accueil V30 — les quatre univers

Maquette approuvée puis libellés demandés intégrés. Quatre illustrations originales réunies en un atlas WebP 1200×800 (environ 150 Ko), livré localement avec le Carnet, sans réseau ni dépendance externe. Grille de 4 cartes en paysage, 2×2 en portrait, un panneau maximum déployé ; tout replié à l'arrivée.

- Je travaille mes leçons : fondamentaux, matières, devoirs, cahier/leçons, lecture scolaire/fluence et choix de classe (fonctions existantes).
- J’explore le monde : recherche Lilo, Vikidia, album documentaire et livrets existants.
- J’apprends en jouant : toutes les catégories et tous les jeux existants.
- Mon espace personnel : Mon journal secret (verrou indépendant natif), Mon karaoké, Ma musique, Mes lectures plaisir, Mes récompenses (cartes débloquées ; règles de récompense inchangées), Suivi de mes progrès.

Barre haute inchangée dans son fonctionnement : Verrouiller, Mon carnet, casque Lilo, Activer Lilo, véritable état de la veille. Les raccourcis redondants sont déplacés ; Voix et Mon profil sont sous Réglages. Le bouton de famille/SOS est natif et inchangé.

Un seul profil visible, résolu à partir du nom Élyne/Elyne enregistré (prioritaire si unique), sinon dernier profil actif valide, sinon profil 0. Aucune suppression ni migration d'identifiant ni modification des codes existants. Si un verrou est configuré, l'écran présente le bouton Déverrouiller mon carnet et utilise le vérificateur de code existant. Le code parent et les réglages de ce profil restent accessibles après ouverture. Le journal secret conserve son propre verrou. Les autres données sont conservées sans être proposées dans le sélecteur. Parcours collège conservé.

Tests : `node tests-sherpa/test-v30-univers.cjs` (simulation de l'ouverture exclusive et de la fermeture des panneaux, routes, six rubriques, barre, recherche du profil, cache et syntaxe) réussi ; `node tests-sherpa/test-karaoke.cjs` réussi. Le test structurel historique `test-lilo-home-v20.cjs` a été adapté à la nouvelle architecture. Validation visuelle complète dans Chromium non réalisée ici (binaire absent) ; appareil non testé. Vérifier en priorité la réouverture après code, la conservation de la V29 installée, les menus en portrait/paysage, la navigation et l'accès au journal.

Le commit de ce chantier doit être basé sur Claude `93b0c89`, parent V29 compilée. Le patch Android de micro du piano, le correctif de partition/rotation et le numéro natif V30 restent à intégrer et valider avant compilation. Aucun APK produit par ce chantier.
