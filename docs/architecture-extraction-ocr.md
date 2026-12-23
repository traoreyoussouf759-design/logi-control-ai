# Architecture — extraction et contrôle documentaire intelligent

## Objectif
Construire une chaîne documentaire indépendante du fournisseur OCR/IA, capable de traiter les pièces logistiques de plusieurs entreprises sans mélanger leurs données. Cette architecture complète `docs/vision-produit.md` et `docs/controle-documentaire.md`.

## Périmètre fonctionnel
Le module doit couvrir progressivement les familles suivantes :
- commerce : facture commerciale, pro forma, bon de commande, packing list, certificat d'origine ;
- transport maritime : Bill of Lading, Sea Waybill, booking confirmation, manifeste ;
- transport routier : lettre de voiture, CMR si applicable, ordre de transport, bon de livraison et preuve de livraison ;
- douane/transit : déclaration, documents de transit, certificats et autorisations ;
- entrepôt : réception, sortie, inventaire, fiche de stock et rapport d'écart ;
- dépenses : factures transport, manutention, magasinage, surestaries, quittances et reçus ;
- flotte : carte grise, assurance, visite technique, permis et autorisations ;
- documents personnalisés propres à chaque entreprise.

## Chaîne de traitement cible
1. **Dépôt sécurisé** : authentifier l'utilisateur, vérifier son appartenance au workspace, contrôler le type MIME réel, la taille, le nom et le chemin de stockage. Le fichier original reste privé.
2. **Mise en file** : créer une tâche idempotente liée au document et au workspace. Ne jamais traiter un document d'un autre workspace.
3. **Prétraitement** : détecter PDF natif, scan ou image ; appliquer rotation/contraste si nécessaire sans remplacer l'original.
4. **Classification** : proposer un type de document et un score de confiance. En cas d'ambiguïté, demander confirmation humaine.
5. **OCR/extraction** : extraire uniquement les champs visibles, avec page, zone ou extrait source et confiance par champ.
6. **Normalisation** : convertir les dates, nombres, unités et devises sans perdre la valeur brute. Ne jamais inventer une valeur absente.
7. **Contrôles individuels** : champs requis selon le type, dates, échéances, totaux arithmétiques et doublons exacts/probables.
8. **Rapprochement de dossier** : comparer uniquement les champs compatibles entre pièces explicitement reliées à une même expédition ou mission.
9. **Revue humaine** : présenter valeur extraite, source, confiance, règle déclenchée et correction proposée. L'utilisateur confirme, corrige ou écarte.
10. **Audit et rapport** : conserver versions, résultats, auteur, horodatage et historique des décisions.

## Schéma de résultat d'extraction
Chaque champ extrait doit être représenté par :
- `key` : identifiant stable du champ ;
- `raw_value` : texte tel que lu dans le document ;
- `normalized_value` : valeur normalisée, ou null si non fiable ;
- `page` : numéro de page, si disponible ;
- `evidence` : extrait court ou référence de zone ;
- `confidence` : score entre 0 et 1, fourni par le moteur ;
- `review_status` : pending, confirmed, corrected ou rejected.

La provenance doit rester consultable. Une valeur corrigée par un utilisateur ne doit pas effacer la valeur initialement lue.

## Règles de comparaison métier
- Comparer les montants/devise de factures commerciales entre elles, et les factures de transport entre elles ; ne pas comparer directement le montant d'une facture commerciale au coût du transport.
- Comparer poids, colis et marchandises seulement entre types de documents où ces champs ont le même sens.
- Comparer les références d'expédition et de transport selon une matrice explicite par type de pièce.
- Un numéro de document répété est un doublon potentiel uniquement dans un contexte compatible (type, émetteur et éventuellement période).
- Une différence déclenche une revue, pas une accusation de fraude.
- Les contrôles douaniers et réglementaires doivent être versionnés par pays, date d'effet et source validée par un spécialiste. Aucun avis juridique ou dédouanement automatique ne doit être revendiqué.

## Sécurité, confidentialité et maîtrise des coûts
- Exécuter l'analyse côté serveur ; aucune clé OCR/IA dans le navigateur ou le dépôt Git.
- Transmettre au fournisseur externe uniquement les fichiers/champs nécessaires, après évaluation contractuelle et de confidentialité.
- Isoler les tâches, résultats et fichiers par workspace avec RLS et vérifications serveur.
- Limiter taille, pages, fréquence, durée de traitement et coût par espace.
- Prévoir délais d'expiration, reprises bornées, gestion des erreurs et prévention des doubles traitements.
- Ne jamais utiliser un rôle service privilégié pour contourner les permissions de l'utilisateur.
- Ne pas activer de fournisseur payant sans décision et configuration explicites.
- Journaliser les actions sans exposer le contenu sensible des documents dans les logs.

## États et expérience utilisateur
États de traitement : `pending`, `processing`, `extracted`, `needs_review`, `failed`.
Statuts de contrôle : `Conforme`, `À vérifier`, `Incomplet`, `Illisible`, `Doublon suspect`.
Un document ne peut être présenté comme « Conforme » que pour les contrôles effectivement exécutés. Cela ne certifie ni son authenticité juridique ni sa conformité douanière générale.

## Tests indispensables
- PDF texte, PDF scanné, photo tournée, image floue, document multipage, tableur et fichier invalide.
- Dates et montants avec formats régionaux, devises, séparateurs décimaux et unités.
- Valeurs absentes, illisibles ou contradictoires : aucune invention.
- Deux traitements simultanés du même document : un seul résultat logique.
- Accès inter-workspace refusé pour fichier, tâche, extraction, résultat et téléchargement.
- Champ corrigé par un humain : conservation de la valeur OCR et de la trace de correction.
- Panne du fournisseur : statut d'échec explicite et reprise bornée.
- Jeu d'essai anonymisé pour mesurer précision, faux positifs et faux négatifs par type de document.

## Découpage de livraison
1. Définir et tester le contrat de données d'extraction sans fournisseur payant.
2. Implémenter un adaptateur OCR interchangeable et un adaptateur de test simulé.
3. Ajouter la classification et la revue humaine.
4. Relier les champs validés au moteur de comparaison déterministe existant.
5. Étendre les règles par type de document et par pays après validation métier.
6. Mesurer qualité, sécurité, latence et coût avant toute activation commerciale.

## Garde-fous de cette phase
Ce document ne déploie rien, ne lance aucune migration, ne modifie aucune donnée Supabase et ne configure aucun fournisseur externe. Les sauvegardes complètes des deux projets Supabase et de leurs deux espaces Storage restent obligatoires avant toute opération sur les bases ou le stockage.
