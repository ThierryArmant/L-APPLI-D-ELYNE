# Lilo — Ma famille et SOS (prototype Android isolé, 26 décembre 2026)

Base V21 `ff6999c`. **Ne pas fusionner dans la V22 core ni présenter comme un dispositif d'urgence validé.**
Thierry souhaite appeler les numéros habituels de Papa, Maman, Mamie depuis sa tablette Lenovo Wi-Fi, sans Chrome et sans SIM.

## Livré
- Une barre native réservée « Ma famille et SOS », accessible même si le profil est verrouillé ou un jeu occupe la WebView. Pas de recouvrement des jeux, aucune modification du moteur pédagogique.
- Activité native interne non exportée, trois emplacements fixes, état du Wi-Fi (réseau validé), avertissements explicites de non-disponibilité. Ouverture via `ACTION_DIAL` et paquet **org.linphone** uniquement, jamais de sélecteur d'applications, Chrome, URI libre ou appel automatique. Un adulte doit configurer le client SIP; l'enfant confirme l'appel dans son écran téléphonique. Ce prototype ne réalise pas lui-même le transport SIP.
- Réglages parents : code indépendant à six chiffres initialisé exclusivement via USB, PBKDF2-HMAC-SHA256 600 000 itérations + sel aléatoire; tentative limitée, cinq erreurs entraînent une pause de 30 s. Numéros locaux conservés hors WebView et export; aucun numéro réel/PIN/secret dans les sources, aucun accès aux contacts Android, pas de capture de l'écran natif. Numéros français ordinaires, pas de 08, codes courts, URI SIP libres ou USSD. Activation désactivée par défaut.
- Sortie vers client conditionnée à la liste locale ET à la confirmation parent après vérification des restrictions côté fournisseur/client. Pause musique/parole à l'ouverture, interruption Sherpa et annulation IA pendant l'activité.
- La permission `INTERNET` demeure interdite dans Lilo; seul `ACCESS_NETWORK_STATE` est ajouté. Ni `CALL_PHONE`, ni localisation, ni service, ni nouvel asset IA.

## Choix de la ligne (à faire avec Thierry)
Un compte Linphone gratuit seul appelle d'autres clients SIP, pas les numéros classiques. Une ligne SIP sans matériel chez un opérateur relié au réseau téléphonique est requise pour appeler et recevoir des mobiles. Le fournisseur fournit le numéro joignable et ses conditions tarifaires. OVHcloud est une piste, pas une commande ni une souscription :
- https://www.linphone.org/docs/connexion-compte-sip/
- https://docs.ovhcloud.com/fr/guides/web-cloud/phone-and-fax/voip/register-sip-softphone
- https://docs.ovhcloud.com/fr/guides/web-cloud/phone-and-fax/voip/comment-configurer-les-renvois-d-appels

La documentation OVH prévoit des listes blanches entrante ET sortante. Exiger une ligne limitée aux numéros familiaux, rejet des inconnus/anonymes, blocage des destinations payantes et internationales, coût maîtrisé. Une liste dans Lilo seule ne suffit pas : Linphone stock accepte aussi des comptes et des URI SIP. **Ne pas autoriser Linphone à l'enfant tant qu'un adulte n'a pas vérifié ce point de bout en bout** (écran client, comptes, chat, liens, appels directs SIP). Si impossible, remplacer le client générique par un compagnon signé dédié avec UI minimale et politique réseau propre. Ne pas assouplir Family Link ni les restrictions WebView. Aucun compte n'a été créé et aucun budget engagé.

## Provisionnement (uniquement après compilation autorisée)
1. Installer le futur APK en mise à jour sans désinstallation. Installer le client officiel approuvé par le parent via Family Link, sans Chrome; configurer la vraie ligne SIP, les listes blanches côté opérateur, et les paramètres entrants/notifications.
2. Sur PC, `adb devices`, puis `python tests-sherpa/provision-family-calls.py --adb .\adb.exe --serial IDENTIFIANT`. La commande est pour l'APK débogable déjà utilisé par le projet. Code saisi masqué, aucun contact dans la commande; le fichier privé initial est **désactivé**. Ne remplace pas un fichier existant. Ne pas laisser un PC d'enfant autorisé au débogage USB.
3. Dans Lilo > Ma famille et SOS > Réglages parents, entrer le code, renseigner à la main les trois numéros. Vérifier la ligne, les restrictions et les appels réels en tant qu'adulte avant de cocher l'activation. Toute édition impose une nouvelle confirmation. La liste blanche opérateur doit correspondre. Ne jamais déposer les numéros ni le PIN sur GitHub.
4. Retour au carnet : vérifier musique, exercices et veille. Aucun enregistrement d'appel dans Lilo. Ce lot ne contrôle pas les pratiques de conservation de l'opérateur ou du client.

## SOS et appels d'urgence : limite impérative
Les numéros 112 et 15 sont affichés comme information, **pas comme boutons appelants**. Un Wi-Fi n'est pas une ligne d'urgence. Les conditions OVHcloud indiquent que les secours peuvent être routés selon l'adresse déclarée, pas la localisation réelle d'une tablette nomade :
https://storage.gra.cloud.ovh.net/v1/AUTH_325716a587c64897acbef9a4a4726e38/contracts/9f05b6c-contrat_genTelephony-FR-5.0.pdf
Ne pas activer 112/15 avant confirmation écrite du fournisseur de la prise en charge nomade, routage correct et protocole de localisation. **Ne jamais appeler les secours pour un essai technique.** Dire à Élyne de demander immédiatement un adulte avec téléphone en urgence; quand la ligne famille fonctionne, appeler un proche en parallèle si possible, sans le présenter comme remplacement des secours. Coupure Wi-Fi : aucun appel ni partage de position possible. Un téléphone mobile reste nécessaire pour la mobilité hors Wi-Fi.

## Tests et réintégration
`python3 tests-sherpa/test-family-calls.py` (politique JVM compilée : formats/numéros, refus 112/15/USSD, états, PIN croisé Python/Java; fixture manifeste; contrat statique Android).
`python3 tests-sherpa/add-family-calls.py .` réapplique les raccords ciblés à PilotActivity/build-android36 après intégration, si les ancres sont intactes. Sur une branche contenant déjà les raccords, seconde exécution sans effet. Ne pas remplacer les gros fichiers de V22. `bash -n tests-sherpa/build-android36.sh`.
Pas de compilation Kotlin, APK ou essai Lenovo effectué dans cet environnement (Android SDK absent). Avant tout déploiement :
- build Android et contrôle des permissions; vérifier barres en portrait/paysage, ADB update, PIN et verrouillage après 5 erreurs, écran arrêté;
- famille seule joignable (entrants/sortants, numéros non autorisés, SIP direct, usurpation/numéro anonyme; aucun appel réel d'urgence);
- Chrome en pause, Family Link, écran verrouillé/pas de Wi-Fi/portail captif, changement réseau, retour, appel raccroché; appels entrants écran éteint et quand musique/veille sont actives, vérifier audio focus/micro. Incoming notifications/sonnerie relèvent du client, pas encore validées; l'arrêt musique sur appel entrant n'est pas implémenté par ce lot;
- mesure latence et RAM hors/pendant communication, aucun impact des quotas sur accès SOS.
- Ajouter ensuite si pertinent la voix « Lilo, appelle Papa » avec confirmation explicite, photos locales et transmission ponctuelle de position sur consentement parent. Ne jamais déclencher par simple faux réveil; ne pas suivre en continu ni conserver la position. Ces éléments, les alertes et le compagnon SIP intégré ne sont pas livrés dans ce prototype.
