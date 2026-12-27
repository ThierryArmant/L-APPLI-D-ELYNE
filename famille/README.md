# Lilo Famille — chantier V23, prototype isolé

## Ce que la famille pourra utiliser
Appels **audio** privés entre les appareils Android appairés, via une connexion Internet Wi-Fi ou mobile sur les téléphones adultes. Aucun numéro de téléphone supplémentaire, SIM tablette ou Google Meet. Le numéro réel est une donnée **facultative de repérage**, modifiable par le propriétaire dans « Gérer les contacts » ; il ne valide pas l'identité et n'est jamais composé. Le nom de la touche et l'appareil associé sont définis par une invitation unique remise en personne. Les numéros restent invisibles côté enfant. Aucun annuaire public, recherche de numéros, SMS ni appel téléphonique classique. Papa, Maman, Mamie doivent installer le compagnon et être invités (même APK/configuration). Élyne est invitée comme enfant. On ne partage pas les codes d'invitation publiquement.

Le carnet conserve son absence d'autorisation INTERNET : seul le compagnon séparé la demande. Le carnet ne transmet aucune donnée au compagnon. Pas d'enregistrement audio ni d'accès localisation/caméra. WebRTC chiffre le média en transport DTLS-SRTP ; le serveur de signalisation est un tiers de confiance, pas une promesse de chiffrement de bout en bout avec identité cryptographiquement vérifiée. Le serveur stocke les comptes, numéros, hachages de jetons, invitations temporaires et éventuellement jetons de notification dans un fichier privé ; les signaux des appels sont en mémoire et expirent. Ne pas journaliser les corps de requêtes ni les en-têtes d'autorisation.

**Limites** : ne remplace jamais un téléphone ni les secours. 112/15 non joignables depuis cet APK. Une connexion Wi-Fi ne suffit que si elle a accès à Internet et que les deux appareils/serveurs sont disponibles. Prototype : audio et notifications réelles non validés, réception en arrière-plan non garantie. L'appel s'arrête lorsque l'application passe hors écran ; le micro est alors relâché. Pas de messagerie, géolocalisation ou SOS collectif. Ni serveur déployé, ni compte ouvert, ni APK signé/installé.

## Tests locaux
Node 20+ : depuis famille/
```sh
node server/test-family-server.mjs
node android/test-call-engine.cjs
node --check android/app/src/main/assets/app.js
```
Le premier fait réellement des requêtes HTTP locales avec cinq appareils fictifs, le second utilise une simulation de WebRTC (pas de son réel). L'Android SDK n'est pas disponible dans l'environnement de développement de ce lot.

## Déploiement à préparer avec le parent
1. Choisir un hôte joignable depuis les réseaux utilisés, et un nom DNS avec certificat TLS valide. Aucun achat ni ouverture réseau domestique sans décision parentale. Réserver l'accès SSH aux administrateurs et maintenir l'hôte à jour. Prévoir un TURN (par exemple coturn configuré avec authentification REST et secret partagé, quotas, IP publique et ports relais adaptés ; désactiver son accès aux réseaux privés, loopback et multicast). En production privilégier un relais TURN TLS/TCP en plus d'UDP pour les réseaux restrictifs. Le coût éventuel d'hébergement et du trafic TURN dépend de l'hôte.
2. Sur un compte système dédié, répertoire privé hors dépôt, permissions 0700, fichier DB 0600. Variables d'environnement de service protégées, pas de secrets dans les commandes journalisées, dans le dépôt ou dans l'APK. Une seule instance serveur (état des appels en mémoire). Service supervisé avec redémarrage automatique. Exemple d'origine fictive : https://famille.example.invalid ; remplacer par le domaine réellement choisi.
```sh
export FAMILY_DB=/var/lib/lilo-famille/family.json
node server/family-server.mjs invite owner Papa
node server/family-server.mjs serve
```
Configurer les variables FAMILY_STUN_URLS (liste séparée par virgules), FAMILY_TURN_URLS (idem), FAMILY_TURN_SECRET (même secret que le TURN, jamais publié), PORT (défaut 8787). Le serveur écoute uniquement 127.0.0.1. Terminer HTTPS au reverse proxy, sans exposer le port interne ; pas de logs d'accès contenant données personnelles. Le code propriétaire est à entrer une fois sur le téléphone administrateur avant expiration (15 min). Le propriétaire peut ensuite renseigner son numéro, inviter Maman et Mamie et l'appareil enfant. Les secrets ne doivent jamais être transmis dans le journal.
3. Facultatif pour recevoir une notification lorsque le compagnon est fermé : Firebase Cloud Messaging, projet Android du propriétaire, package fr.carnet.famille, fichier android/app/google-services.json non commité ; compte de service FCM HTTP v1 à droits minimaux, chemin privé via FCM_SERVICE_ACCOUNT. Sans cette configuration, la sonnerie ne fonctionne que quand le compagnon est ouvert. Aucun Firebase Analytics. L'OS, Family Link, le réseau et les autorisations de notification peuvent empêcher une réception. Tester au lieu de promettre une disponibilité permanente. Les notifications ne comportent que le code d'appel éphémère, l'échéance et un texte générique. L'app vérifie l'appel avant notification et ne décroche jamais automatiquement.
4. Android : JDK 17, Android SDK 36, Gradle compatible AGP 8.10.1 (8.11.1). Depuis android/, avec l'outil Gradle du poste d'intégration :
```sh
gradle :app:assembleDebug -PFAMILY_SERVER_URL=https://famille.example.invalid
```
Remplacer le domaine fictif. Le build de raccordement doit utiliser la **même clé de signature** que le carnet sur la tablette ; ne jamais changer la signature du carnet installé. Installeur/Family Link à autoriser par les parents. En l'absence de serveur, le prototype reste non opérationnel. L'APK de débogage n'est pas une livraison de production.

## Raccordement du carnet
Branche séparée, base V22. Le patch est volontairement non appliqué aux sources de référence. Sur une branche d'intégration V23 après revue : `python3 famille/integration/apply-lilo-companion.py`, puis `python3 famille/integration/test-handoff.py "$(pwd)"`. Le script refuse les fichiers différents de la structure V22 attendue. Il remplace seulement l'ancien relais SIP par un lancement explicite de fr.carnet.famille, vérifie la même signature, conserve les garde-fous INTERNET et ne modifie pas PilotActivity.kt. Le test d'accès téléphonique SIP est remplacé par le contrôle du raccordement ; les autres tests du carnet restent en place. Ne pas appliquer si l'équipe d'intégration a changé la structure : adapter manuellement. Aucun changement de permission sur le carnet.

## Recette obligatoire sur la vraie tablette avant publication
- V22 reste installée et utilisable jusqu'à validation. Tester pilote de la nouvelle application séparément.
- Appairage des quatre appareils réels : propriétaire, Élyne, Maman, Mamie. Modifier un numéro et vérifier sa persistance ; appareil enfant sans administration ; code révoqué/refusé ; Family Link ne doit pas être contourné.
- Appels dans les deux sens sur le même Wi-Fi, puis réseaux différents avec TURN. Vérifier qualité, écho, coupure, raccrochage, micro relâché, refus/retrait d'appareil et changement de réseau.
- Tester notifications (si FCM configuré) téléphone verrouillé/veille, application fermée, mode économie, redémarrage et restrictions Family Link. Vérifier comportement hors connexion et expiration.
- Tester retour au carnet (audio de Lilo arrêté/repris proprement), absence d'accès navigateur, consommation batterie et sécurité de la signature.
- Aucun appel test vers les services d'urgence.

## Candidat V24 confort
Voir [V24-CONFORT.md](V24-CONFORT.md) pour les changements de rétention des appels manqués, les tests et la migration de signature. Ces changements ne sont pas déployés.
