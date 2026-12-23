# Architecture — Centre de supervision global LogiControl AI

Version : 1.0  
Statut : S1 — conception détaillée  
Branche : `architecture/universal-core-plan`  
Périmètre : documentation uniquement. Aucun service, paiement, connecteur, accès client, migration ou déploiement n'est activé par ce document.

## 1. Objectif

Créer une console centrale sécurisée permettant aux équipes autorisées de superviser la santé de la plateforme, les entreprises clientes, les agents IA, les connexions externes, les quotas, les abonnements, les prestataires de paiement, les transactions et les incidents.

La console doit distinguer clairement :
- la supervision interne de la plateforme ;
- l'espace de gestion propre à chaque entreprise cliente ;
- les données sensibles qui ne sont visibles qu'aux rôles expressément autorisés.

La supervision ne donne pas automatiquement le droit d'agir. Toute action administrative ou financière doit passer par une permission serveur, une justification, une limite et une trace d'audit.

## 2. Principes non négociables

1. Isolation stricte entre tenants/workspaces et séparation des rôles internes de l'équipe plateforme.
2. Refus par défaut : aucune permission implicite fondée sur la seule visibilité d'un écran.
3. Contrôles serveur sur chaque lecture sensible et chaque action.
4. Données minimales : masquer les secrets, données bancaires et informations personnelles non nécessaires.
5. Traçabilité append-only des événements sensibles ; correction par événement compensatoire, jamais par effacement silencieux.
6. Aucune action financière irréversible sans approbation humaine explicite.
7. Pas d'accès support furtif aux comptes clients ; tout accès exceptionnel est justifié, limité dans le temps et visible/auditable.
8. Architecture indépendante des fournisseurs de paiement, d'IA, d'OCR, d'hébergement et de notification.
9. Les métriques doivent afficher leur période, leur fraîcheur, leur source et leurs limites.
10. Toute commande doit être idempotente, protégée contre le rejeu et réconciliable.

## 3. Rôles de supervision

| Rôle | Accès autorisé (à préciser dans la politique) | Interdictions par défaut |
|---|---|---|
| Platform Owner | Gouvernance, paramètres globaux, approbations critiques | Pas de consultation libre des secrets clients |
| Platform Admin | Comptes, modules, incidents et configuration autorisée | Pas de remboursement ou paiement sans permission distincte |
| Finance Operator | Transactions, rapprochements, remboursements préparés | Pas de changement d'accès ou de secret technique |
| Finance Approver | Validation de remboursements et ajustements selon seuils | Pas d'auto-approbation de sa propre demande |
| Support Agent | Statut du compte, diagnostic minimisé, tickets | Pas d'accès au contenu privé sans procédure autorisée |
| Security Auditor | Journaux, alertes, sessions et preuves de contrôle | Pas de modification métier |
| Read-only Auditor | Rapports et traces explicitement autorisés | Aucune mutation |
| SRE / Technical Operator | Santé, files, incidents et services techniques | Pas d'accès au contenu financier client non nécessaire |

Séparation des tâches : la personne qui crée une demande sensible ne peut pas l'approuver seule. Les rôles et seuils exacts seront configurables et soumis à une revue de sécurité.

## 4. Vue d'ensemble du centre

### 4.1 Tableau de bord global
- Disponibilité par service et environnement.
- Erreurs, latence, files d'attente, traitements en échec et reprises.
- Nombre d'entreprises actives, comptes suspendus et demandes de support.
- Consommation IA/OCR/stockage/API et coûts estimés.
- Abonnements actifs, renouvellements, impayés et revenus agrégés autorisés.
- Transactions par état et par prestataire de paiement.
- Alertes critiques, incidents ouverts et actions en attente d'approbation.

Chaque indicateur précise la période et la dernière actualisation. Les données agrégées ne doivent pas permettre de reconstituer des informations personnelles ou financières individuelles sans autorisation.

### 4.2 Supervision des entreprises clientes
- Identifiant entreprise/workspace, pays, plan, modules activés et statut.
- Date de création, statut d'abonnement et consommation des quotas.
- État des connexions externes et agents autorisés.
- Alertes de sécurité et incidents liés au tenant.
- Historique administratif autorisé.

Le support voit par défaut des métadonnées minimisées. Toute ouverture exceptionnelle de contenu client doit exiger un motif, un ticket, une autorisation, une durée courte et une trace visible.

### 4.3 Supervision des agents IA
- Agent, tenant, tâche, modèle/fournisseur, statut et durée.
- Actions proposées, autorisées, refusées, soumises à approbation ou exécutées.
- Scopes et connexion utilisés, sans afficher les secrets.
- Consommation, quotas, coût estimé et limites.
- Erreurs, reprises, conflits, sorties invalides et suspicion de prompt injection.
- Sessions actives, expiration, suspension et révocation.

La console doit pouvoir arrêter un agent, révoquer une délégation ou mettre en quarantaine un connecteur. Ces actions sont auditées et ne doivent pas effacer les événements antérieurs.

### 4.4 Connexions et intégrations
- Fournisseur, tenant, propriétaire, scopes, date d'autorisation et expiration.
- État de connexion : active, expirée, suspendue, révoquée, erreur.
- Dernière synchronisation, statut de santé et erreurs expurgées.
- Rotation de jeton et renouvellement, sans révéler la valeur du jeton.
- Bouton de révocation protégé par permission et confirmation.

## 5. Centre des prestataires de paiement

Le centre de supervision doit intégrer une zone de paiement de premier niveau. L'architecture doit supporter plusieurs prestataires en parallèle, activés par pays, devise, moyen de paiement et type de transaction.

### 5.1 Architecture multi-prestataires

Créer une interface interne normalisée (Payment Provider Adapter) qui masque les particularités de chaque prestataire :
- initialisation d'une intention de paiement ;
- redirection ou instruction de paiement hébergée ;
- vérification serveur du statut ;
- réception et validation des webhooks ;
- consultation/récupération d'une transaction ;
- remboursement total ou partiel lorsque pris en charge ;
- rapprochement et rapport de règlement ;
- consultation des frais, devises et délais de règlement lorsque disponibles.

Chaque adaptateur doit déclarer explicitement les capacités qu'il prend en charge. Ne jamais supposer qu'un prestataire permet tous les moyens de paiement, pays, devises, remboursements ou paiements récurrents.

### 5.2 Prestataires à étudier, sans sélection anticipée

Pour le marché ivoirien et régional, étudier notamment les options de paiement mobile et agrégateurs comme **CinetPay**, **PayDunya**, **FedaPay** et les solutions de mobile money directement proposées par les opérateurs lorsque l'intégration est accessible. Pour les paiements internationaux par carte et les clients étrangers, examiner **Stripe** et d'autres prestataires compatibles avec le pays d'établissement réel de l'entreprise.

Cette liste est une liste d'étude, pas une affirmation de disponibilité, d'éligibilité, de tarifs ou de conformité. Avant tout choix, vérifier directement auprès de chaque prestataire :
- pays d'établissement et pays de résidence des marchands acceptés ;
- devises de collecte et de règlement ;
- moyens de paiement réellement disponibles en Côte d'Ivoire et dans les pays ciblés ;
- frais fixes/variables, taxes, frais de change, remboursements et litiges ;
- délais, minimums, réserves et conditions de versement ;
- exigences KYC/KYB, documents, bénéficiaires effectifs et compte bancaire ;
- API, SDK, documentation, sandbox, signatures webhook et support ;
- paiements récurrents/tokenisation, si requis, sans stocker de données de carte ;
- règles de remboursement, contestation, fraude et disponibilité opérationnelle ;
- conditions contractuelles, protection des données et exigences réglementaires applicables.

Aucun prestataire ne doit être activé sur la base d'une simple mention dans ce document.

### 5.3 Registre des prestataires
Pour chaque prestataire, conserver :
- code interne stable et nom commercial ;
- pays et entité contractuelle ;
- environnement sandbox/production ;
- devises et méthodes de paiement autorisées ;
- capacités vérifiées et limites documentées ;
- état de santé, incident en cours et dernière vérification ;
- version d'API et date de revue ;
- frais connus, source et date de mise à jour ;
- responsable interne, statut contractuel et date de renouvellement ;
- statut : à étudier, en test, approuvé, actif, suspendu, retiré.

Les secrets API et clés privées sont stockés exclusivement dans un coffre de secrets côté serveur. L'interface n'affiche jamais leur valeur.

### 5.4 Suivi des transactions
États internes normalisés :
- created ;
- pending_customer ;
- pending_provider ;
- succeeded ;
- failed ;
- cancelled ;
- expired ;
- refund_pending ;
- partially_refunded ;
- refunded ;
- disputed ;
- chargeback ;
- reconciliation_required.

Conserver séparément le statut brut retourné par le fournisseur et le statut normalisé. Une redirection navigateur ou une capture d'écran client ne prouve jamais qu'un paiement a réussi. Seule une vérification serveur fiable, signée et rapprochée peut déclencher la mise à jour des droits ou des crédits.

### 5.5 Webhooks et sécurité
- Vérifier la signature selon la méthode officielle du prestataire.
- Vérifier l'horodatage et la fenêtre anti-rejeu lorsque disponible.
- Enregistrer un identifiant d'événement unique et appliquer l'idempotence.
- Rejeter ou mettre en quarantaine les événements non authentifiés ou incohérents.
- Ne jamais faire confiance au montant, à la devise, au client ou au statut venant uniquement du navigateur.
- Recharger les détails auprès de l'API du prestataire lorsque nécessaire.
- Vérifier la correspondance tenant, commande, montant, devise et référence.
- Prévoir les événements reçus en double, dans le désordre ou avec retard.
- Journaliser les métadonnées minimales, jamais les données de carte ou secrets.

### 5.6 Remboursements, litiges et ajustements
- Remboursement total/partiel soumis aux capacités du prestataire.
- Demande, justification, montant, devise, transaction d'origine et auteur obligatoires.
- Double validation au-delà de seuils configurés.
- Interdiction d'approuver sa propre demande.
- Contrôle du solde remboursable et prévention du double remboursement.
- État « en attente » jusqu'à confirmation fournisseur et rapprochement.
- Litiges/chargebacks suivis séparément avec échéances et preuves.
- Ajustement manuel par écriture compensatoire dans un registre immuable, jamais par modification directe du solde.

La console ne doit pas proposer un bouton « forcer paiement réussi ». Toute correction exceptionnelle doit créer un dossier d'incident et une piste d'audit complète.

### 5.7 Rapprochement et règlements
Comparer les transactions internes aux rapports du prestataire :
- référence interne et référence prestataire ;
- montant brut, frais, taxes, change, montant net ;
- devise de collecte et de règlement ;
- date d'autorisation, capture, remboursement et versement ;
- statut de règlement, réserve, retenue et écart ;
- transactions absentes, dupliquées ou en retard.

Les différences deviennent des dossiers de rapprochement à examiner. Ne pas les corriger automatiquement sans preuve et autorisation.

### 5.8 Routage et continuité
À terme, permettre une politique de routage selon pays, devise, méthode, coût, taux de réussite et disponibilité. Le basculement ne doit pas créer un second débit : une tentative auprès d'un autre prestataire n'est permise qu'après vérification de l'état de la tentative initiale et avec une clé d'idempotence cohérente.

Démarrer avec un seul prestataire validé et un mode manuel de rapprochement ; ajouter un second prestataire après tests de bout en bout. Aucun routage automatique multi-prestataires ne doit être activé sans tests de non-double-débit et de reprise.

## 6. Abonnements, quotas et crédits

Le centre supervise :
- plans, prix et périodes de facturation ;
- abonnements actifs, en essai, suspendus, expirés et résiliés ;
- renouvellements, échecs et relances ;
- quotas par ressource ;
- crédits achetés séparément des quotas inclus ;
- réservations, consommations, expirations et remboursements ;
- alertes de consommation et coûts internes.

Les droits d'accès sont mis à jour uniquement après événement de paiement vérifié et traitement idempotent. Les crédits sont enregistrés dans un ledger append-only. Une transaction ne doit jamais créditer deux fois un achat, même si le webhook est répété.

## 7. Incidents, alertes et opérations

Catégories :
- disponibilité et performance ;
- base de données et Storage ;
- sécurité et accès ;
- agents IA et connecteurs ;
- OCR et traitements asynchrones ;
- paiements, webhooks et règlements ;
- quotas et dépassements ;
- erreurs de configuration ou de déploiement.

Chaque incident possède gravité, portée, début, propriétaire, état, chronologie, impact, mesures temporaires, résolution et revue post-incident. Les alertes critiques doivent être acheminées vers les responsables définis, avec mécanisme anti-bruit et escalade.

## 8. Actions administratives autorisées

Exemples d'actions contrôlées :
- suspendre/réactiver un connecteur ou agent ;
- révoquer une session ;
- suspendre un abonnement selon politique ;
- mettre un prestataire en maintenance ;
- réessayer un traitement idempotent ;
- créer une demande de remboursement ;
- approuver une demande selon rôle et seuil ;
- ouvrir un dossier de rapprochement ;
- geler temporairement les nouvelles transactions en cas d'incident.

Chaque action exige permission serveur, justification, portée, aperçu des conséquences, confirmation, identifiant de corrélation et audit. Les actions sensibles doivent avoir une expiration de demande et une double validation lorsque requis.

## 9. Modèle de données conceptuel

Tables/agrégats à concevoir plus tard après sauvegardes et revue :
- platform_admin_roles, platform_admin_permissions ;
- platform_audit_events ;
- platform_services, platform_health_checks ;
- platform_incidents, incident_events ;
- provider_registry, provider_capabilities, provider_health ;
- payment_intents, payment_transactions, payment_events ;
- payment_refunds, payment_disputes, settlement_batches ;
- payment_reconciliation_items ;
- subscription_accounts, subscription_events ;
- quota_accounts, credit_ledger, credit_reservations ;
- agent_runs, agent_action_events, connector_health ;
- approval_requests, approval_decisions.

Ces noms sont conceptuels et ne constituent ni migrations ni schéma final. Chaque donnée multi-tenant doit porter une relation tenant/workspace contrôlée. Les événements financiers doivent être immuables et référencer les objets d'origine.

## 10. Sécurité, confidentialité et conformité

- Contrôles d'accès RBAC + permissions contextuelles, séparés des rôles clients.
- MFA obligatoire pour les rôles internes privilégiés lorsque la plateforme le permet.
- Sessions administratives courtes, réauthentification pour actions sensibles.
- Coffre de secrets, rotation, accès minimal et journalisation des usages.
- Masquage des identifiants, données personnelles et détails de paiement.
- Pas de stockage de PAN complet, CVV, PIN ou secrets de paiement.
- Utiliser des pages de paiement hébergées/tokenisation du prestataire lorsque possible.
- Séparation des environnements sandbox et production.
- Tests d'isolation tenant, élévation de privilèges, CSRF/SSRF, rejeu webhook et double débit.
- Conservation et suppression conformes aux obligations applicables, à faire valider dans chaque pays.
- Vérifier les obligations légales, fiscales, de paiement et de protection des données avec des professionnels compétents avant lancement.

## 11. Indicateurs et objectifs de supervision

À définir après mesure réelle :
- taux de disponibilité par service ;
- taux d'erreur et latence p50/p95/p99 ;
- temps de traitement des files ;
- taux de réussite des paiements par prestataire, pays, devise et méthode ;
- taux de webhooks invalides, retardés et dupliqués ;
- délai de rapprochement et volume d'écarts ;
- remboursements, litiges et chargebacks ;
- coût par transaction et frais effectifs ;
- coût IA/OCR par tenant et par tâche ;
- taux de dépassement de quotas ;
- délai moyen de résolution d'incident.

Ne pas fixer de SLA ou de promesse de disponibilité avant de disposer de mesures, d'une architecture opérationnelle et d'engagements fournisseurs vérifiés.

## 12. Tests d'acceptation indispensables

1. Un administrateur d'un tenant ne voit aucune transaction d'un autre tenant.
2. Un agent support ne peut pas déclencher un remboursement.
3. Un opérateur finance ne peut pas approuver sa propre demande.
4. Un webhook à signature invalide n'accorde ni abonnement ni crédit.
5. Le même webhook reçu plusieurs fois ne crédite qu'une seule fois.
6. Un webhook ancien ou rejoué est rejeté ou traité sans effet supplémentaire.
7. Un paiement confirmé par le navigateur mais non vérifié côté serveur reste non payé.
8. Une incohérence de montant/devise/tenant est mise en quarantaine.
9. Un remboursement partiel ne peut pas dépasser le solde remboursable.
10. Une panne du prestataire ne déclenche pas de double débit lors d'une reprise.
11. Un événement reçu hors ordre ne fait pas régresser arbitrairement l'état final.
12. Une révocation d'agent/connexion bloque les actions futures.
13. Les secrets ne figurent ni dans les logs, ni les réponses API, ni les exports.
14. Le registre de crédits et de paiements peut être rapproché et audité.
15. Les sauvegardes et procédures de restauration sont validées avant tout déploiement sensible.

## 13. Feuille de route de réalisation

### Phase A — Conception et inventaire
- Valider les rôles internes et la séparation des tâches.
- Définir les événements, statuts, permissions et données minimales.
- Établir la grille comparative des prestataires et les pays cibles.
- Vérifier les conditions contractuelles et techniques officielles.

### Phase B — Socle de supervision sans mutation financière
- Dashboard santé et incidents.
- Registre des fournisseurs en lecture seule.
- Journaux minimisés et audit.
- Environnements sandbox isolés.

### Phase C — Premier prestataire en sandbox
- Adapter les API et webhooks.
- Tester signature, idempotence, montants, devises, erreurs et remboursements simulés.
- Tester les parcours d'abonnement et de rechargement.
- Revue sécurité indépendante du code d'intégration.

### Phase D — Recette contrôlée
- Transactions de test réelles uniquement si le contrat et le compte marchand sont approuvés.
- Rapprochement, remboursement, litige et procédure de panne.
- Validation métier, sécurité, finance et juridique.

### Phase E — Production limitée
- Activation explicite d'un seul prestataire, pays et moyens de paiement approuvés.
- Plafonds faibles, surveillance renforcée et procédure d'arrêt.
- Revue des premières transactions et rapprochements.
- Extension progressive après preuves de fiabilité.

### Phase F — Multi-prestataires
- Deuxième prestataire, comparaison de performance et coûts.
- Routage contrôlé, continuité et procédures anti-double-débit.
- Extension géographique uniquement après validation pays par pays.

## 14. Conditions de passage à l'implémentation

- Porte G0 du registre maître validée : sauvegardes complètes et restauration vérifiée des deux bases et des deux Storage.
- Architecture et permissions approuvées.
- Prestataire sélectionné après vérification de l'éligibilité du marchand et du pays.
- Contrat, frais, devises, moyens de paiement et obligations documentés.
- Comptes sandbox et documentation officielle disponibles.
- Tests automatisés exécutables et jeux de test sans données sensibles.
- Procédures d'incident, rapprochement et remboursement définies.
- Approbation explicite avant tout changement de base, activation ou déploiement.

## 15. Limites de cette livraison

Ce document est une spécification. Il ne crée aucune table, aucun écran, aucun adaptateur, aucun compte marchand, aucun webhook, aucun abonnement et aucun paiement. Les prestataires cités sont des pistes d'étude et ne sont ni approuvés ni déclarés compatibles. Aucun test n'est exécuté par la création de ce document.

**Principe final : superviser chaque service, chaque agent et chaque flux financier sans jamais sacrifier l'isolation des clients, la preuve, le consentement ou la sécurité.**
