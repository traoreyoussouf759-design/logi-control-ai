# Module transversal — Contrôle & Audit intelligent

## Mission

Le module Contrôle & Audit est un service transversal de LogiControl AI. Il surveille les opérations, documents, factures, stocks, véhicules, accès et actions des agents. Il transforme les anomalies en constats explicables, accompagnés de preuves et d'un historique de traitement.

Il ne remplace ni l'auditeur humain, ni l'expert-comptable, ni le déclarant en douane, ni une autorité réglementaire. Une alerte algorithmique n'est pas une preuve de fraude.

## Périmètre fonctionnel

### Contrôle opérationnel et transport
- Même immatriculation et même date de chargement dans plusieurs opérations.
- Délais de livraison incohérents au regard des dates, trajets et règles configurées.
- Livraison déclarée terminée sans preuve de livraison lorsque cette preuve est requise.
- Incohérences entre chauffeur, véhicule, mission, origine et destination.
- Retards, opérations bloquées, changements répétés ou statuts contradictoires.
- Comparaison des heures planifiées, déclarées et réellement constatées.

### Contrôle documentaire
- Document manquant, illisible, incomplet ou expiré.
- Doublons exacts ou probables selon empreinte, numéro, émetteur et date.
- Champs incompatibles entre facture, packing list, BL, déclaration, ordre de transport et preuve de livraison.
- Différences de quantités, poids, unités, devise, montants, dates et références.
- Valeur OCR à faible confiance, sans preuve de page ou sans validation.
- Détection de modifications entre versions et traçabilité des corrections.

### Contrôle financier et facturation
- Facture fournisseur répétée ou suspecte.
- Montants, taxes, frais, totaux ou devise incohérents.
- Facture sans opération, commande ou justificatif associé lorsque requis.
- Écart entre tarif convenu, prestation déclarée et facture reçue.
- Paiement proposé ou effectué sans autorisation attendue.
- Séparation des tâches : création, validation et paiement selon les rôles.

### Contrôle des stocks et entrepôts
- Écart entre stock théorique et inventaire physique.
- Quantité négative ou mouvement sans pièce justificative.
- Entrée/sortie répétée, transfert incohérent ou rupture de traçabilité.
- Lot, série ou date de péremption manquante lorsque nécessaire.
- Ajustement de stock nécessitant justification et approbation.

### Contrôle flotte et conducteurs
- Assurance, visite technique, permis ou autorisation arrivant à échéance.
- Véhicule affecté à plusieurs missions incompatibles.
- Maintenance échue ou indisponibilité ignorée.
- Données de consommation, kilométrage ou entretien atypiques à examiner.

### Contrôle des accès, agents et sécurité
- Tentative d'accès à un autre workspace.
- Permission manquante, délégation expirée ou révoquée.
- Action d'agent hors scope, ressource, quota, horaire ou plafond autorisé.
- Action sensible sans approbation valide.
- Échec répété d'authentification, changement de rôle ou export massif à examiner.
- Vérification de l'expiration, suspension et révocation des connexions.

### Contrôle de conformité et traçabilité
- Règles métier versionnées par pays, entreprise et date d'effet.
- Pièces et validations requises selon le processus configuré.
- Conservation de l'auteur, de l'horodatage, de la justification et de la version de règle.
- Pas de conclusion juridique ou douanière automatique.

## Cycle de traitement d'un constat

1. **Détection** : une règle déterministe ou une analyse assistée signale un écart.
2. **Qualification** : domaine, règle, sévérité, confiance et description sont renseignés.
3. **Preuve** : chaque constat référence les sources exactes, champs, pages et valeurs observées.
4. **Revue** : un utilisateur habilité confirme, rejette comme faux positif ou demande une vérification.
5. **Correction** : la personne autorisée corrige la donnée dans le processus métier, jamais en effaçant la preuve initiale.
6. **Clôture** : une note de résolution et l'auteur sont enregistrés.
7. **Réouverture** : possible si une nouvelle preuve ou anomalie apparaît.
8. **Audit** : chaque transition et chaque action sont historisées.

## Niveaux de sévérité

- **Information** : élément à signaler sans anomalie établie.
- **Faible** : écart mineur à surveiller.
- **Moyenne** : vérification nécessaire avant de poursuivre un processus.
- **Élevée** : risque opérationnel ou financier important, intervention requise.
- **Critique** : risque de sécurité, d'accès non autorisé ou d'action grave ; blocage préventif selon politique serveur.

La sévérité ne doit pas être confondue avec la confiance. Une alerte peut être grave mais incertaine ; les deux indicateurs doivent rester séparés.

## Règles de fiabilité

- Les règles déterministes sont prioritaires pour les contrôles calculables : doublons, dates, sommes, quantités, permissions et échéances.
- L'IA peut aider à classer, expliquer ou proposer un contrôle, mais ne peut pas fabriquer les preuves ni changer seule le statut confirmé.
- Chaque constat contient une règle versionnée, les sources, l'heure de détection et la méthode utilisée.
- Une donnée absente reste absente ; une donnée incertaine reste incertaine.
- Les faux positifs sont conservés et justifiés pour améliorer les règles.
- Les seuils et tolérances sont configurables par entreprise, pays, devise, unité et période.
- Les données GPS ne sont utilisées que si elles sont réellement disponibles et collectées avec les autorisations appropriées.

## Gouvernance et sécurité

- Chaque constat appartient à un workspace.
- RLS et contrôles serveur s'appliquent à toute lecture ou modification.
- Seuls les rôles habilités peuvent assigner, confirmer, résoudre ou rouvrir.
- Les règles, changements de seuils et exceptions sont eux-mêmes audités.
- Les preuves sont conservées dans un stockage privé avec accès minimal.
- Les journaux ne doivent pas contenir de mots de passe, jetons, secrets ou contenu documentaire intégral inutile.
- Les opérations sensibles exigent séparation des rôles et approbation humaine.
- Les journaux d'audit doivent être protégés contre l'altération par les utilisateurs ordinaires.

## Tableaux de bord et rapports

- Nombre de constats par domaine, période, sévérité et statut.
- Constats ouverts, en revue, confirmés, faux positifs et résolus.
- Constats critiques/élevés et délais de traitement.
- Anomalies répétitives par véhicule, fournisseur, client, document ou processus.
- Historique des décisions, validations et corrections.
- Export de rapports avec date, périmètre, filtres et auteur.
- Vue par entreprise, établissement, équipe et rôle.

## Socle de code ajouté dans cette phase

- `supabase/functions/_shared/control-audit.ts` : types de constats, validation structurelle, transitions de statut avec justification et résumé des indicateurs.
- `supabase/functions/_shared/control-audit-engine.ts` : consolidation des constats validés par workspace, déduplication stricte par identifiant, rejet des identifiants conflictuels, tri déterministe et métriques par domaine, sévérité et statut.
- `supabase/functions/_shared/control-audit-engine.test.ts` : tests de consolidation, doublons, conflits, isolation workspace, entrées invalides, métriques, ordre et cas vide.
- `supabase/functions/_shared/control-audit.test.ts` : tests des constats, transitions, justifications et indicateurs.
- `supabase/functions/_shared/document-finding-adapter.ts` : passerelle pure qui convertit les constats de `document_findings` vers le contrat transversal `ControlFinding`, en conservant la source documentaire, le champ, la page, les valeurs, la confiance et le sens des statuts historiques.
- `supabase/functions/_shared/document-finding-adapter.test.ts` : tests de correspondance des sévérités/statuts, de conservation des preuves et de validation du contrat transversal.
- `supabase/functions/_shared/operation-control-rules.ts` : première règle logistique déterministe, qui détecte la même immatriculation à la même date de chargement dans un même workspace et produit des constats d'audit avec les opérations sources comme preuves.
- `supabase/functions/_shared/operation-control-rules.test.ts` : tests des doublons, des dates différentes, de l'isolation entre espaces et des immatriculations vides.
- `supabase/functions/_shared/invoice-control-rules.ts` : règle déterministe qui repère un numéro de facture répété pour un même fournisseur et un même workspace ; une alerte reste à vérifier et ne bloque pas seule un paiement.
- `supabase/functions/_shared/invoice-control-rules.test.ts` : tests des doublons, fournisseurs différents, isolation multi-workspace et références absentes.
- `supabase/functions/_shared/fleet-control-rules.ts` : contrôle des dates d'expiration des assurances, visites techniques, permis et autres documents de véhicules, avec fenêtre d'alerte configurable.
- `supabase/functions/_shared/fleet-control-rules.test.ts` : tests des échéances proches, documents expirés, dates manquantes et pièces hors fenêtre.
- `supabase/functions/_shared/inventory-control-rules.ts` : comparaison du stock théorique calculé à partir des mouvements avec le comptage physique, détection des soldes négatifs et des mouvements sans justificatif référencé.
- `supabase/functions/_shared/inventory-control-rules.test.ts` : tests des écarts, soldes négatifs, justificatifs absents et isolation entre espaces.
- `supabase/functions/_shared/agent-control-audit.ts` : transforme les décisions du moteur d'autorisation des agents IA en constats d'audit lorsqu'une action est refusée ou demande une approbation humaine.
- `supabase/functions/_shared/agent-control-audit.test.ts` : tests des refus, approbations requises et actions autorisées.
- `supabase/functions/_shared/agent-audit.ts` : contrat de journalisation des actions des agents et nettoyage des métadonnées sensibles.
- `supabase/functions/_shared/agent-authorization.ts` : contrôle des autorisations des actions déléguées.

Ces fichiers sont des modules purs : aucune écriture en base, aucun journal persistant, aucune interface et aucun déploiement n'ont été réalisés. Les tests doivent encore être exécutés dans Deno.

## Étapes d'implémentation

1. Exécuter et corriger les tests unitaires du socle, y compris le moteur central de consolidation désormais écrit.
2. Définir le catalogue initial de règles et leur versionnement.
3. Les contrats réels des tables `operations` et `document_findings` ont été inspectés. Six ensembles de contrôles purs sont maintenant écrits : doublons camion/date, passerelle des constats documentaires, numéros de facture répétés, échéances des documents de flotte, écarts de stock et journalisation des décisions d'autorisation des agents IA. Ils ne sont pas encore appelés par les Edge Functions et ne créent aucun enregistrement persistant.
4. Concevoir le stockage des constats, preuves et transitions avec RLS et politique de conservation.
5. Créer l'interface de revue, d'assignation, de justification et de clôture.
6. Ajouter les rapports et alertes.
7. Tester l'isolation multi-workspace, les permissions, les faux positifs, les reprises et l'intégrité des journaux.
8. Après sauvegardes complètes et autorisation explicite seulement, préparer migrations et déploiement.

## Condition de sécurité avant toute écriture Supabase

Aucune migration, écriture de données, changement de Storage, déploiement ou fusion de PR ne doit avoir lieu avant la sauvegarde complète des deux bases Supabase et des deux espaces Storage : LogiControl AI et LogiControl-Test.
