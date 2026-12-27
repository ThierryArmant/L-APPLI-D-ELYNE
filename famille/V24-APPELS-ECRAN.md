# V24 — alerte d'appel entrant sur l'écran verrouillé

Retour Thierry 27/12 : le S22 sonne écran verrouillé, mais l'utilisateur doit
chercher l'application ; le Samsung A8 de Mamie répond lorsqu'elle ouvre
Lilo Famille, pas écran éteint, notifications et batterie déjà vérifiées.

Base confort V24 7d2bacd : client seulement, aucune modification API/Worker,
données, association, signature. Sur V23, toucher la notification ouvre déjà
l'application ; la notification ne demandait pas d'écran d'appel.

## Nouveau comportement

- Notification d'appel authentifié et encore actif : action « Ouvrir
  l'appel » vers le compagnon. Android peut proposer un bandeau lorsque le
  téléphone est utilisé. Aucune ouverture automatique des tests/appels manqués.
- Si l'option d'écran entrant est active, Android l'autorise, le canal est
  important et Ne pas déranger est inactif, demander au système une alerte
  plein écran **uniquement pour un nouvel appel FCM réellement reçu**, pas
  quand l'utilisateur quitte volontairement un écran d'appel. Android décide
  du mode d'affichage. Sans permission, la notification classique reste.
- Écran natif distinct, non exporté, générique, protégé contre les captures.
  Aucun carnet, contact, nom, numéro, code, WebView ou microphone sur l'écran
  verrouillé. « Ouvrir pour décrocher » passe par l'authentification système
  si nécessaire, puis ouvre l'écran d'appel existant où il faut décrocher
  explicitement. « Refuser l'appel » vérifie l'appel actif et le termine.
  Aucune acceptation automatique. L'alerte s'arrête à expiration (60 s max),
  refus ou disparition confirmée, et laisse la notification si fermée.
- Android 14+ : menu Son et notifications affiche l'état de l'autorisation
  plein écran et ouvre le **réglage Android à la demande** ; interrupteur
  local sur toutes versions (activé par défaut pour les appels, désactivable).
- Appareil ancien : la réception FCM n'est plus écartée sur le seul statut
  Activity visible quand l'écran est éteint/verrouillé. Hypothèse à vérifier
  sur A8, sans garantie ; le test FCM/inscription de V24 confort reste utile.
- Android 8 (API 26) : anciens drapeaux écran verrouillé ; depuis API 27,
  API showWhenLocked / turnScreenOn. Pas de service permanent, pas de
  permission d'exemption batterie ni de contournement de DND.

## Recette Android indispensable

Tester S22 (Android 14+) et A8 (vérifier modèle/Android exact), écran allumé
et verrouillé, app ouverte / arrière-plan, Wi-Fi puis autre réseau.
Vérifier clic direct, refus, expiration, déverrouillage annulé, PIN système,
aucune fuite du répertoire, aucun microphone avant consentement. Désactiver
l'option locale puis la permission Android : le bandeau classique doit rester.
Vérifier mode silencieux/DND, appels rapides successifs, aucune alerte plein
écran pour « Tester une notification »/manqué. Si l'A8 ne reçoit pas le test
FCM V24, diagnostiquer inscription/rejet/réseau/Play Services ; un écran
d'appel ne répare pas une absence de signal.

CI : compilation Android (sans Firebase réel), tests Java de gardes et
expiration, Chromium pour réglages, WebRTC simulé/réel navigateur. Aucun test
physique ni preuve de réveil OEM. Android peut refuser l'affichage, notamment
sans autorisation ou après arrêt forcé. Ce n'est pas un téléphone de secours.

**Pas d'installation ni désinstallation de l'app actuelle.** Reprendre la
branche au-dessus du lot confort ; assurer migration des signatures
Papa/Mamie avant toute mise à jour. Pas de déploiement Cloudflare requis pour
ce correctif client, en dehors des évolutions confort déjà séparées.
