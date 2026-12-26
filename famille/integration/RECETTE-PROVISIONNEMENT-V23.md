# Recette V23 Famille — provisionnement

Le 26 décembre 2026, Thierry indique avoir provisionné le serveur HTTPS, la configuration Firebase Android et les secrets nécessaires aux notifications. Leur fonctionnement réel reste à vérifier.

## Contrôles de livraison

- Compiler les deux APK depuis la branche candidate sans modifier la V23 de référence.
- Contrôler les permissions, le certificat commun et les sommes SHA-256. Ne pas remplacer le carnet installé sans vérifier la compatibilité de sa signature ; jamais de désinstallation ni d'effacement de données.
- Tester d'abord le compagnon Android seul sur des appareils de recette. Vérifier l'appairage privé, la réception des notifications (application au premier plan puis écran verrouillé), l'audio bidirectionnel et le raccrochage.
- Tester sur le même Wi-Fi, puis sur deux réseaux distincts (Wi-Fi / réseau mobile). La disponibilité d'un relais TURN et les conditions tarifaires doivent être vérifiées séparément ; aucune activation payante sans accord.
- Révoquer les invitations de test et supprimer le secret d'amorçage du serveur après l'enrôlement du propriétaire. Ne partager aucun identifiant privé dans le dépôt ou le journal.
- Lilo Famille ne permet pas de joindre les secours publics et ne constitue pas un dispositif de sécurité garanti.

Aucune signature de production, livraison définitive ou recette réelle n'est présumée à ce stade.
