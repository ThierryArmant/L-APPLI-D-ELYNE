# V25 — plafond de volume du lecteur musical

Demande de Thierry (27/12) : 70 % sur la musique, conserver le plafond casque déjà réglé à 50 % sur l'appareil, ne pas brider les exercices.

Le plafond fixe de gain du lecteur de chansons est 0,70. Il s'applique avant la première lecture, aux boutons/curseur, commandes vocales, changement de titre, répétition et reprise après parole Lilo. Le volume souhaité est conservé pendant l'atténuation temporaire (0,18 au maximum) ; sa restauration reste bornée. Aucun écran parent supplémentaire, pas de modification des réglages Android ou de la protection du casque. Le lecteur des 40 messages, dictées, fluence, voix de Lilo, langues, piano/solfège et appels n'est pas touché.

**Limites** : 70 % est le gain numérique du lecteur par rapport à son maximum, non une mesure en décibels ni une garantie de niveau acoustique. Le volume système et celui de l'enceinte ont leurs propres réglages. Le plafond Android casque à 50 % reste en place si effectivement configuré (il n'est pas lu ni modifié par le carnet). À recetter sur la tablette : haut-parleur et enceinte connectée, touches physiques, casque, volume max par curseur et commande vocale, répétition, interruption/reprise, dictée et exercice au volume habituel. Pas de modification de la V24 installée ou du serveur.

Intégration V25 : conserver `music-volume.js`, le script et contrôles du lecteur dans index.html, l'entrée de cache et le stamp sw.js, exécuter les deux tests de volume puis les tests habituels. Le numéro de version APK / worker sera augmenté lors de l'assemblage général V25.
