# V31 — Confort du karaoké familial (30/12/2026)

Base : V30 corrigée et installée, import réel MP3/LRC et lecture Wellerman confirmés sur tablette Lenovo. Les photos ont mis en évidence des phrases coupées en plein écran.

- A− / A+ en plein écran, réglage de la taille maximale de 50 à 150 %, mémorisé par profil.
- Ajustement automatique des lignes en cours et suivante à l'espace réellement disponible ; redimensionnement à la rotation, au changement de phrase et à l'ouverture des réglages. Cas exceptionnel trop long : défilement depuis le début plutôt que texte coupé.
- Plein écran : progression compacte, masque le bouton de source unique, réglages son/vitesse/Bluetooth repliés mais toujours accessibles, commandes de lecture conservées.
- Espace parents : import par lot ouvert par défaut, ajout individuel distinct ; artiste et titre détectés depuis le nom des fichiers, champs modifiables si besoin. Aucun changement de stockage ou de sécurité.
- V31 Android versionCode 20261251, versionName 2.1.1-natif31-famille, migration service-worker native=31. IndexedDB, localStorage, code parent et données existantes conservés.

Ne pas réimporter les chansons déjà installées. Les instrumentaux ne sont pas modifiés ; Wellerman reste à comparer avec les autres titres, l'arrangement d'origine étant très vocal. Paroles automatiques toujours à relire.

Tests locaux statiques et migration OK. Recette Chromium ajoutée : texte long, taille manuelle et persistance, paysages 1280×720 / 960×500 / 800×420 et portrait 390×700, import par lot/individuel. La recette CI et le test réel tablette restent nécessaires.
