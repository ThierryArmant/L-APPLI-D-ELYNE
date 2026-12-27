# Option sans VPS à administrer — Cloudflare Workers + Durable Objects

**À provisionner avec Thierry, pas encore déployée.** Workers Free avec un Durable Object SQLite (juridiction eu) et URL HTTPS workers.dev. Le plan gratuit applique des quotas : si dépassés, service indisponible ; pas de garantie de permanence. TURN géré Cloudflare pour traverser les NAT : allowance Realtime partagée de 1 000 Go/mois au 26/12/2026, puis usage facturable à 0,05 USD/Go sortant, inscription/moyen de paiement éventuellement requis. **Ne pas activer un service facturable sans accord de Thierry**, ne pas promettre un coût nul. Sans TURN, certains appels sur réseaux différents échoueront. FCM Spark sans frais pour les notifications ; compte Firebase distinct du serveur, pas Meet/Analytics. Aucun historique audio. La base SQL conserve uniquement les comptes et les données de l'annuaire, avec gestion des sauvegardes par le fournisseur. Les signaux SDP/ICE ne sont pas stockés en base.

Documentation : https://developers.cloudflare.com/durable-objects/platform/pricing/ ; https://developers.cloudflare.com/realtime/sfu/platform/pricing/ ; https://firebase.google.com/docs/projects/billing/firebase-pricing-plans.

## Déploiement (après tests CI)

1. Compte Cloudflare personnel, activer Workers Free, choisir le sous-domaine workers.dev.
2. Sur le PC, extraire/checkout la branche serveur puis entrer dans ce dossier. Node 22+, Wrangler 4.
3. npx wrangler@4 login (connexion interactive, Thierry sélectionne son compte), puis npx wrangler@4 deploy. Conserver l'URL HTTPS réellement annoncée. Ne pas publier de journal contenant des secrets.
4. Générer localement un secret de 32 octets aléatoires (43 caractères Base64URL) : node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))". Le garder privé. Enregistrer avec npx wrangler@4 secret put FAMILY_BOOTSTRAP_SECRET, en collant la valeur à l'invite. Le service reste fermé à toute inscription publique.
5. Pour obtenir le premier code, effectuer depuis un script local un POST authentifié vers /v1/bootstrap, JSON {"name":"Papa"}, avec le secret dans l'en-tête Authorization Bearer. Le code retourné n'est valable que 15 minutes. Ne pas employer un navigateur public ni une console qui journalise la commande. Après enrôlement du parent, supprimer le secret avec npx wrangler@4 secret delete FAMILY_BOOTSTRAP_SECRET. Le serveur refuse un second administrateur.
6. Si autorisé, créer une clé TURN Realtime dans le compte Cloudflare et définir TURN_KEY_ID, TURN_KEY_SECRET avec Wrangler secret put (identifiants privés). Le serveur délivre les identifiants TURN temporaires seulement à un appareil authentifié dans un appel accepté.
7. Firebase Spark Cloud Messaging : créer projet sans Analytics, déclarer le package Android fr.carnet.famille, récupérer google-services.json et la clé compte de service FCM à droits minimaux. Placer le JSON privé compte de service exclusivement dans FCM_SERVICE_ACCOUNT_JSON (via Wrangler secret put, entrée standard ou console). Ne jamais mettre cette clé dans l'APK ni dans GitHub. Le fichier Android google-services.json, distinct du compte de service, est fourni au build via secret GitHub base64.
8. Le compagnon doit être compilé avec l'URL HTTPS réellement déployée, FCM configuré et les deux APK signés par la clé du carnet installé. Suivre la recette Android/Family Link. Ne pas se servir de Lilo Famille comme moyen de joindre le 112/15.

## Candidat V24 confort
Voir [V24-CONFORT.md](../../V24-CONFORT.md) : le candidat introduit des reçus d’appels sans réponse bornés, et conserve les API V23. Aucun déploiement de cette branche en production.
