# Audit de couverture de l’album V29 après lot 28 et 7 alias documentaires

Le calcul repose sur les fonctions réelles du catalogue : K.fiches() filtré hors Allemand, V.liste() qui exclut le niveau c, clés A.slug et préfixe v- de la fonction photo. Il compte des **fiches** (identifiants distincts) et non des fichiers ou des sujets normalisés. Les 29 titres scolaires homonymes dans une même matière ont des identifiants distincts correspondant à des niveaux/contenus différents. Pas de suppression. Les sept liens sont associés à des images préexistantes, regardées directement dans les packs GitHub avec les crédits d’origine. Aucun octet d’image ajouté ou dupliqué. Aucun mélange entre les animaux, lieux ou personnages homonymes.

| Périmètre | Actives | Documentées / schémas validés | Restantes |
|---|---:|---:|---:|
| Scolaires (hors allemand) | 1 993 | 809 + 1 003 = 1 812 | 181 |
| Vikidia (album visible) | 2 835 | 374 | 2 461 |
| **Total actif** | **4 828** | **2 186** | **2 642** |

Le total historique technique de 4 840 comprenait 7 fiches scolaires d’allemand masquées et 5 articles Vikidia réservés au collège et exclus de la liste album. Le lot 29 candidat de 28 schémas reste hors compteur tant que son rendu n’est pas validé. Les 7 nouvelles associations :

- Charles X de France → charles-x.webp ; Sujet : Charles X — Portrait de Charles X par Thomas Lawrence, Royal Collection — Thomas Lawrence — Public domain — Wikimedia Commons : https://commons.wikimedia.org/wiki/File:Sir_Thomas_Lawrence_(1769-1830)_-_Charles_X_(1757-1836),_King_of_France_-_RCIN_405138_-_Royal_Collection.jpg — Image redimensionnée / recadrée
- François Hollande → cmp-francois-hollande.webp ; Sujet : Photographie de François Hollande en 2024, ancien président de la République. — Christophe Licoppe / European Union, 2024 / EC - Audiovisual Service — CC BY 4.0 — https://creativecommons.org/licenses/by/4.0 — Wikimedia Commons : https://commons.wikimedia.org/wiki/File:Fran%C3%A7ois_Hollande_-_Ceremony_of_Honour_for_Jacques_Delors_-_2024.jpg — Image redimensionnée, sans recadrage
- Nicolas Sarkozy → cmp-nicolas-sarkozy.webp ; Sujet : Photographie de Nicolas Sarkozy en 2022, ancien président de la République. — 首相官邸 — CC BY 4.0 — https://creativecommons.org/licenses/by/4.0 — Wikimedia Commons : https://commons.wikimedia.org/wiki/File:Nicolas_Sarkozy_20220927.jpg — Image redimensionnée, sans recadrage
- Récepteur radio → radio.webp ; Sujet : Récepteur radio multibande JRC NRD-525, appareil réel. — Fil22plm — CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0 — Wikimedia Commons : https://commons.wikimedia.org/wiki/File:Communication_multi-bands_receiver_JRC_NRD-525.jpg — Image redimensionnée / recadrée
- Namur → v-province-de-namur.webp ; Sujet : Province de Namur — Namur et la Meuse vus depuis la citadelle — NEW - Namur — CC BY-SA 4.0 — https://creativecommons.org/licenses/by-sa/4.0 — Wikimedia Commons : https://commons.wikimedia.org/wiki/File:Vue_de_la_Meuse_depuis_la_Citadelle.jpg — Image redimensionnée / recadrée
- Vie des paysans au Moyen Âge → paysans-au-moyen-age.webp ; Sujet : Scène de fenaison (mois de juin), enluminure des Très Riches Heures du duc de Berry. Document authentique sur la représentation du travail agricole médiéval. — Frères de Limbourg (Herman, Paul et Jean) / Barthélemy d'Eyck / Jean Colombe — Public domain — Wikimedia Commons : https://commons.wikimedia.org/wiki/File:Les_Tr%C3%A8s_Riches_Heures_du_duc_de_Berry_juin.jpg — Image redimensionnée, sans recadrage
- Révolution industrielle → age-industriel.webp ; Sujet : Photographie historique de la raffinerie Standard Oil en 1889, à Cleveland (États-Unis) : exemple de paysage industriel. — Public domain — Wikimedia Commons : https://commons.wikimedia.org/wiki/File:Standard_Oil_Company_1889_CP04381_-_DPLA_-_032e381bb16b1a45abecfd1a6a86ae3a_(cropped).jpg — Image redimensionnée, sans recadrage

Contrôle de génération et présence du WebP dans chaque pack réussi via connecteur. Test Node ajouté mais non exécuté sur l’environnement déconnecté. Pas de compilation ni essai tablette.
