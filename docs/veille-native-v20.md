# Veille native continue — lot GPT Pro après V19

Base : `integration-lilo-v20` à 81e2832abd81b8eefd4a5c517ec78c65db419dd5.
Ne pas recompiler ou installer une version pendant qu'Élyne utilise sa tablette.

## Ce qui est établi
Le code V19/V20 renouvelle systématiquement une veille native saine toutes les 20 s.
Le pont transmet pourtant un heartbeat toutes les 2 s lorsque AudioRecord lit les
échantillons. Le renouvellement arrête la capture, attend 200 ms, puis demande
une nouvelle session. La durée réelle du trou n'a pas été mesurée sur Lenovo.
Cette cause possible des appels manqués n'est pas une preuve de cause unique.

## Correctif
- Pas de renouvellement périodique sur Android. L'écoute autorisée reste continue.
- Récupération après 7 s sans heartbeat (seuil existant), fin inattendue ou erreur récupérable.
- Une seule tentative planifiée, suspendue/annulée par les gardes de dialogue et de confidentialité. Après quatre échecs successifs sans flux stable, la veille se coupe explicitement.
- Les résultats d'une session cassée ne sont pas promus en commande. Si elle était en dialogue, la reprise garde le mode dialogue.
- Un prénom partiel natif seul ne déclenche pas tant que la parole continue ; le chemin rapide reste ouvert 200 ms après speechend. Les finals exacts restent prioritaires, y compris les alias isolés du lot intégration.
- Trois catégories constantes ajoutées au journal technique : restart-heartbeat, restart-end, restart-capture. Aucun texte reconnu ni échantillon vocal.
- Le comportement de la veille hors pont natif, les modèles ASR, Piper SIWIS, les langues, les profils et le contenu ne sont pas changés.
- Compromis à vérifier : si le bruit permanent empêche speechend ET le final, le partiel isolé ne déclenche plus seul. Le bénéfice recherché est de ne pas réveiller sur « Lilo et Stitch » en cours de phrase.

## Contrôles
`node tests-sherpa/test-wake-continuity.cjs` depuis la racine (ou passer le carnet natif assemblé en argument). Le banc simule le pont réellement utilisé par Android et une horloge déterministe ; 120 s sans interruption, perte du heartbeat, récupération, IDs périmés, échecs rapides, dialogue, annulation et cas de faux réveils.
Intégration : ajouter la même commande après test-pilot dans la CI. Pas de preuve de reconnaissance acoustique réelle.

## Essai Lenovo (au prochain essai autorisé, pas maintenant)
Comparer à réglage gain identique, mode avion, sans enregistrer le son :
- 20 appels Lilo / Lilou / Coucou Lilo à 1 m et 20 à 3 m, voix adulte puis enfant si elle souhaite participer.
- Plusieurs appels au voisinage des anciennes échéances 20/40/60 s.
- 10 min de conversation normale (test, thèse, Lilo et Stitch, un îlot) ; compter faux réveils.
- 10 cycles question/réponse : délai après la parole, reprise du micro, stop, navigation.
- Relever seulement compteurs et durées agrégés, catégorie restart et max_gap_ms.
- Vérifier veille <-> Synthèse SIWIS et absence de capture lorsque l'application n'est pas au premier plan.
Ne pas baisser le seuil de silence, amplifier davantage ni ajouter un second modèle sans résultats.
