# V16 — Interface de conversation résidente (branche indépendante)

Base V15 : 7b7d6b04921ea5e46b341db2c105db1999842422.
La branche ne compile pas par elle-même le moteur natif. Elle attend l'intégration de gpt-native-lilo-v16 et du corpus Claude. Ne pas installer une APK issue de cette branche seule.

## Contrat natif

Transport existant `StitchAI.postMessage(JSON.stringify(message))`. Probe `{action:"status",id}` : réponse `{id,status:"ready",capabilities:["chat"]}` lorsque GGUF utilisable et protocole chat pris en charge. Un status sans capability chat conserve la V15 déterministe. `loading|busy|unavailable` ne déclenche pas de chat. En mode résident le client n'appelle pas choose pour éviter deux moteurs lourds simultanés.

```json
{"action":"chat","id":"lilo-chat-example-1","text":"explique-moi les fractions","context":{"grade":"CM2","subject":"Mathématiques","topic":"Fractions","mode":"pedagogie"},"history":[{"role":"user","text":"..."},{"role":"assistant","text":"..."}],"sources":[{"id":"fraction-cm","title":"Fractions","g":"CM","s":"Mathématiques","rule":"...","ex":"...","src":"lessons.js"}],"maxTokens":180}
```

Événements : `{id,type:"start"}`, `{id,type:"delta",text:"..."}`, `{id,type:"done",status:"ok"}`, `{id,type:"error",status:"..."}`. Deltas texte UTF-8 dans l'ordre. Annulation : `{action:"cancel",id}`; le client invalide immédiatement les anciens deltas. Aucun texte dans les logs. Native doit revalider bornes et données non fiables, appliquer le rôle système, limiter les tokens et gérer mémoire/cancellation. Le client accepte uniquement une réponse textuelle, aucun appel d'action arbitraire.

## Fichiers
- `lilo-conversation.js` : contrôleur, mémoire vive 4 messages, sources <=3, <=350 caractères règle+exemple, cumul JSON <=1000 caractères ; filtre d'appoint, génération bornée à 850 caractères/180 tokens demandés, délai génération 25 s. File de phrases et lecture séquentielle. Annule lors d'un changement de scope/profil/fermeture/visibilité. Ne transmet pas d'identifiant local de profil.
- `music-voice.js` : multiplexage du pont, capacités, pas de CLI concurrent une fois la capacité chat découverte.
- `index.html`, `college.html` : activation pour requêtes pédagogiques naturelles disposant de sources, suivi contextuel, enchaînement audio/micro. Quiz, navigation, notation, corrections exactes, demandes sensibles restent hors génération. La source est fournie par le futur search de Claude ou le find de V15 en secours. Zéro source : réponse déterministe.
- `tess-tutor.js` : parenthèse interdisciplinaire en atelier puis retour à la question affichée. Ne transmet pas le corrigé au modèle. Tables ciblées : même politique.
- `sw.js` : ajout du fichier JS au cache ; numéro de version laissé à l'intégrateur natif lors de la fusion finale.

## Tests
`node tests-sherpa/test-lilo-conversation.cjs .` : messages synthétiques, compatibilité V15, limites, fil de parole, annulation et isolation. Ajouter cet appel dans le workflow natif intégré. Les tests de migration V15, de continuité, remédiation et pilotage sont à maintenir.
Le filtre d'appoint et la recherche locale ne garantissent pas la sûreté ou l'exactitude de toute sortie générative : faire des essais de sécurité/âge, hallucinations et demandes sensibles avant diffusion. Ne pas ouvrir la génération non ancrée par défaut.
Le premier token et la première phrase envoyée à la TTS sont mesurés en RAM ; le début sonore réel doit être mesuré côté TTS/native. Aucun résultat de performance sur tablette à ce stade.
