# Spécification — quotas, crédits et rechargement payant à la demande

Statut : S1 — conception fonctionnelle et technique  
Périmètre : documentation GitHub uniquement. Aucun tarif, prestataire, paiement, webhook, portefeuille de crédits ou changement de base de données n'est activé par ce document.

## 1. Objectif commercial

Permettre à un client de continuer à utiliser certaines fonctionnalités de LogiControl AI lorsqu'il a consommé le quota inclus dans son abonnement, en achetant ponctuellement une capacité supplémentaire.

Le système doit créer une source de revenus additionnelle sans surprendre le client, sans facturer deux fois et sans permettre une consommation non payée ou non autorisée.

Nom fonctionnel proposé : **Rechargement de capacité**. Le terme « crédits » peut être utilisé dans l'interface, mais chaque pack doit expliquer précisément ce qu'il permet de consommer.

## 2. Principes obligatoires

1. Le quota inclus dans l'abonnement et les crédits achetés séparément sont comptabilisés distinctement.
2. Aucun achat n'est effectué automatiquement par défaut.
3. Aucun paiement n'est considéré comme réussi sur la seule base du retour navigateur.
4. Seul un événement de paiement vérifié côté serveur, ou une vérification fiable auprès du prestataire, crédite le compte.
5. Chaque consommation est mesurée, attribuée à un workspace et traçable.
6. Le client voit le prix, la quantité, les limites et l'expiration éventuelle avant de confirmer.
7. Une opération de paiement ou de crédit est idempotente : répétition d'un webhook ou d'une requête ne crée pas de double crédit.
8. Les crédits ne peuvent pas être transférés entre entreprises, sauf fonctionnalité future explicitement conçue et autorisée.
9. Le système bloque ou limite les usages au-delà des droits disponibles ; il ne crée pas de dette surprise.
10. Les remboursements, contestations et erreurs de paiement sont traités avec un historique financier cohérent.
11. Le client peut désactiver les alertes commerciales et consulter son historique.
12. Les règles fiscales, de facturation, de protection du consommateur et de paiement sont vérifiées pour chaque marché avant lancement.

## 3. Deux compteurs distincts

Chaque workspace dispose de deux enveloppes :

- **Quota d'abonnement** : capacité comprise dans le forfait pour la période de facturation.
- **Crédits complémentaires** : capacité achetée ponctuellement, en plus du forfait.

Exemple illustratif, non tarifaire :
- Abonnement : 1 000 unités d'analyse par mois.
- Consommation : 1 000 unités.
- Pack complémentaire acheté : 500 unités.
- Capacité disponible après confirmation : 500 unités complémentaires.

L'interface doit afficher séparément le quota inclus, la consommation, les crédits complémentaires disponibles et la prochaine date de renouvellement du quota d'abonnement.

## 4. Catalogue des unités mesurables

Ne pas utiliser un crédit universel opaque pour toutes les opérations. Définir des compteurs par ressource, car leurs coûts techniques sont différents.

| Ressource | Unité de mesure possible | Exemple d'affichage |
|---|---|---|
| OCR | Page traitée | 120 pages restantes |
| Analyse IA | Unité d'analyse ou tranche de consommation documentée | 80 analyses restantes |
| Agents IA | Exécution de tâche selon barème affiché | 45 exécutions restantes |
| Stockage | Go-mois ou tranche de capacité | 2 Go disponibles |
| API | Requête ou lot de requêtes | 5 000 appels disponibles |
| Automatisation | Exécution de scénario | 300 exécutions restantes |
| Export avancé | Export ou lot exporté | 20 exports disponibles |

Les unités, facteurs de consommation, exclusions, plafonds et éventuels arrondis doivent être expliqués avant achat. Ne jamais facturer deux fois la même opération en raison d'une reprise technique.

Les fonctions essentielles de sécurité, d'accès aux données et d'export de portabilité ne doivent pas être rendues inaccessibles par une insuffisance de crédits. Prévoir un mode de consultation et de récupération des données même lorsque les quotas commerciaux sont épuisés.

## 5. Parcours client

1. Le client ouvre **Abonnement et consommation**.
2. Il consulte les compteurs par ressource et la période concernée.
3. Une alerte apparaît à un seuil configurable, par exemple 80 %.
4. À l'approche de la limite, une proposition de pack compatible est présentée.
5. Le client choisit un pack et consulte le prix total, la devise, la quantité, les restrictions et l'expiration.
6. Le client confirme explicitement l'achat.
7. Le serveur crée une commande de paiement avec identifiant unique et montant fixé.
8. Le prestataire traite le paiement.
9. Le serveur vérifie la notification signée et/ou interroge le prestataire.
10. Après confirmation définitive, le système ajoute les crédits une seule fois.
11. Le client reçoit une confirmation et une facture ou un reçu conforme au marché.
12. Le tableau de bord affiche le nouveau solde et l'opération dans l'historique.

Si le paiement est en attente, refusé, expiré ou indéterminé, aucun crédit ne doit être ajouté. L'interface indique clairement l'état.

## 6. Alertes et comportement à l'épuisement

Seuils proposés, configurables par plan :
- 50 % : information facultative ;
- 80 % : avertissement ;
- 95 % : avertissement prioritaire ;
- 100 % : quota inclus épuisé.

À 100 %, comportement défini par fonctionnalité :
- bloquer une nouvelle exécution coûteuse ;
- permettre au client d'acheter un pack ;
- permettre de continuer les tâches déjà payées ou réservées selon leur état ;
- maintenir la consultation, l'export de portabilité et les fonctions de sécurité ;
- expliquer quel quota est épuisé et quelle capacité est nécessaire.

Aucune tâche ne doit être lancée si le système ne peut pas réserver la capacité nécessaire, sauf règle gratuite explicitement prévue. Les tâches longues doivent réserver une estimation de consommation puis régulariser à la fin, avec plafond maximal affiché.

## 7. Modèle de packs complémentaires

Les packs sont définis par ressource, quantité, prix, devise, période de validité et conditions. Exemples de noms purement illustratifs :
- Pack OCR 100 pages ;
- Pack Analyse IA 250 unités ;
- Pack Automatisation 500 exécutions ;
- Pack API 5 000 appels.

Un pack peut contenir plusieurs ressources, mais chaque composant doit être visible. Les prix et marges ne sont pas fixés dans cette spécification. Ils devront être établis à partir des coûts réels du fournisseur, de l'hébergement, des frais de paiement, des taxes, du support et d'une marge viable.

Ne pas promettre une capacité illimitée. Afficher toute limite technique, date d'expiration, compatibilité de plan ou restriction d'usage.

## 8. Politique d'expiration et priorité de consommation

Décision à valider avant mise en vente :
- le quota mensuel inclus se renouvelle selon la période d'abonnement et n'est pas reporté par défaut ;
- les crédits achetés ont une durée de validité clairement indiquée avant paiement ;
- aucune expiration cachée ou rétroactive ;
- le système consomme d'abord le quota inclus, puis les crédits complémentaires, sauf règle explicite différente ;
- les crédits les plus proches de l'expiration peuvent être consommés en premier parmi les crédits complémentaires compatibles ;
- un achat ne modifie pas la date de renouvellement de l'abonnement.

Toute modification de politique doit être versionnée et communiquée. Les conditions applicables à une commande sont figées au moment de l'achat.

## 9. Achat ponctuel, renouvellement et limites de dépense

Le mode par défaut est **achat ponctuel avec confirmation humaine**.

Une option future de recharge automatique peut être étudiée séparément, mais elle doit être désactivée par défaut et exiger :
- consentement explicite distinct ;
- seuil de déclenchement ;
- pack et prix maximum par recharge ;
- plafond mensuel de dépenses ;
- notification avant/après débit ;
- bouton d'arrêt immédiat ;
- historique complet.

Ne jamais déduire un consentement à la recharge automatique du simple fait que le client a acheté un pack ponctuel.

Le propriétaire du workspace peut définir des plafonds de dépenses et des rôles autorisés à acheter. Les opérateurs peuvent consulter les quotas sans forcément avoir le droit d'acheter.

## 10. Paiements et vérification serveur

Architecture neutre vis-à-vis du prestataire. Le choix du prestataire devra tenir compte des pays servis, des moyens de paiement disponibles, des devises, des frais, des remboursements, de la qualité des webhooks et des obligations réglementaires.

Flux de paiement :
1. utilisateur autorisé demande un pack ;
2. serveur vérifie le workspace, le plan, le prix courant, la devise, les limites et le rôle ;
3. serveur crée une commande immuable avec identifiant unique ;
4. serveur crée la session de paiement auprès du prestataire ;
5. client effectue le paiement sur l'interface sécurisée du prestataire ;
6. webhook signé reçu par le serveur ;
7. signature, horodatage, identifiant marchand, montant, devise et statut vérifiés ;
8. état confirmé rapproché de la commande initiale ;
9. crédit comptabilisé une seule fois dans le grand livre ;
10. reçu et notification générés.

Ne jamais faire confiance à un montant ou un statut renvoyé uniquement par le navigateur. Ne jamais stocker de numéro de carte complet, CVV, code PIN ou identifiants bancaires dans LogiControl AI.

## 11. États des commandes et paiements

États proposés :
- `created` : commande créée ;
- `pending` : paiement en attente ;
- `processing` : prestataire en traitement ;
- `paid` : paiement vérifié ;
- `failed` : échec confirmé ;
- `cancelled` : annulation ;
- `expired` : délai dépassé ;
- `refunded_partial` : remboursement partiel ;
- `refunded_full` : remboursement total ;
- `disputed` : contestation ou chargeback.

Le passage à `paid` est exclusivement décidé côté serveur après vérification fiable. Un webhook dupliqué ne doit pas modifier deux fois le solde. Les événements reçus dans le désordre doivent être gérés par transitions contrôlées et rapprochement auprès du prestataire.

## 12. Grand livre de crédits et intégrité comptable

Ne pas stocker seulement un nombre modifiable `balance` comme source unique. Utiliser un grand livre d'événements append-only ou un modèle transactionnel équivalent.

Événements conceptuels :
- `subscription_quota_granted` ;
- `usage_reserved` ;
- `usage_committed` ;
- `usage_released` ;
- `topup_credited` ;
- `credit_expired` ;
- `refund_debited` ;
- `manual_adjustment` avec justification et autorisation.

Chaque événement comprend : identifiant, tenant/workspace, ressource, quantité signée, source, commande ou tâche liée, identifiant d'idempotence, horodatage, acteur, politique tarifaire/version et métadonnées non sensibles.

Les corrections ne suppriment pas l'historique : elles ajoutent un événement compensatoire justifié. Les soldes affichés sont calculés ou maintenus à partir de transactions vérifiables.

## 13. Réservation et consommation des crédits

Pour éviter que deux agents consomment simultanément le même solde :
1. estimer le coût maximal autorisé ;
2. réserver atomiquement la capacité ;
3. vérifier que le solde disponible est suffisant ;
4. exécuter uniquement après réservation ;
5. enregistrer la consommation réelle ;
6. libérer la partie non consommée ;
7. appliquer une clé d'idempotence à la tâche et à chaque étape.

Si la tâche échoue avant consommation, libérer la réservation. Si elle échoue après consommation partielle, appliquer la règle de facturation annoncée avant lancement. Les reprises ne doivent pas débiter à nouveau les unités déjà consommées.

## 14. Remboursements et contestations

Un remboursement doit être lié à la commande d'origine et vérifié auprès du prestataire. La politique commerciale doit préciser :
- cas d'éligibilité ;
- traitement des crédits déjà utilisés ;
- traitement d'un remboursement partiel ;
- expiration ou retrait des crédits restants ;
- contestations et chargebacks ;
- délais et information client.

Ne pas supprimer un achat ni réécrire l'historique. Ajouter des écritures compensatoires. Toute intervention manuelle de support doit être autorisée, justifiée et auditée.

## 15. Rôles et autorisations

- Owner : consulter, acheter, définir les plafonds et autoriser les options de dépense.
- Admin : gérer les quotas et achats selon délégation du propriétaire.
- Manager : consulter et demander un achat ; validation selon politique.
- Operator : consulter la consommation ; aucun achat par défaut.
- Reader : lecture des informations autorisées.

Les rôles réels devront être alignés sur la matrice de permissions du produit. Chaque achat est vérifié côté serveur, même si le bouton est masqué dans l'interface.

## 16. Administration plateforme

La console d'administration doit permettre aux personnes habilitées de :
- définir des ressources mesurables et leurs unités ;
- configurer les quotas des plans ;
- créer, suspendre et versionner des packs ;
- définir prix, devise, pays et taxes applicables ;
- suivre commandes, paiements, crédits et consommations ;
- rapprocher les paiements ;
- détecter les anomalies et abus ;
- gérer remboursements et ajustements avec double contrôle si nécessaire ;
- analyser les coûts fournisseurs et marges par ressource.

Un administrateur ne doit pas pouvoir modifier silencieusement un achat passé ou effacer une écriture de crédit.

## 17. Sécurité, fraude et fiabilité

Contrôles obligatoires :
- validation de signature webhook et anti-rejeu ;
- idempotence des commandes, webhooks et écritures ;
- limitation de débit et détection d'abus ;
- protection contre les montants modifiés côté client ;
- contrôle de cohérence montant/devise/commande ;
- journal d'audit et alertes de rapprochement ;
- accès serveur minimal aux clés prestataires ;
- secrets conservés dans un coffre sécurisé ;
- séparation des environnements test et production ;
- plafonds de consommation et de dépense ;
- surveillance des échecs, remboursements et chargebacks ;
- tests de concurrence et de panne.

Les clés et secrets de paiement ne doivent jamais être placés dans Git, les prompts IA, le navigateur ou les journaux.

## 18. Indicateurs de pilotage

Indicateurs internes :
- crédits achetés, consommés, expirés et remboursés ;
- consommation par ressource et par plan ;
- coût fournisseur estimé et coût réel ;
- marge brute par pack et par client ;
- taux d'échec de paiement ;
- délai de confirmation ;
- nombre de webhooks dupliqués ou invalides ;
- taux de réservation libérée ;
- consommation anormale et incidents ;
- fréquence des achats complémentaires.

Les rapports doivent distinguer revenus encaissés, commandes en attente, remboursements et consommation comptable. Une commande créée n'est pas un revenu encaissé.

## 19. Modèle de données conceptuel

Noms indicatifs uniquement, aucune table créée :
- `quota_definitions` ;
- `plan_quota_limits` ;
- `usage_events` ;
- `usage_reservations` ;
- `credit_packs` ;
- `credit_orders` ;
- `payment_transactions` ;
- `credit_ledger_entries` ;
- `workspace_credit_balances` (projection recalculable, pas source de vérité) ;
- `billing_webhook_events` ;
- `billing_refunds` ;
- `billing_price_versions`.

Contraintes :
- toutes les données privées sont rattachées à un tenant/workspace ;
- identifiants uniques et clés d'idempotence ;
- montants en unités monétaires mineures entières, jamais en flottants binaires ;
- devise explicite ;
- quantités de crédits avec précision contrôlée ;
- transactions atomiques pour réservation/débit ;
- RLS et contrôle serveur testés ;
- aucun accès anonyme aux données de facturation ;
- historique append-only pour les écritures financières.

## 20. Tests d'acceptation

1. Un client ne voit jamais les quotas ou achats d'un autre workspace.
2. Un paiement en attente ne crédite rien.
3. Un paiement refusé ne crédite rien.
4. Un paiement confirmé et vérifié crédite exactement une fois.
5. Un webhook répété ne crée aucun crédit supplémentaire.
6. Un webhook falsifié ou rejoué est rejeté.
7. Un montant ou une devise différents de la commande sont rejetés et signalés.
8. Deux agents ne peuvent pas réserver le même crédit.
9. Une tâche échouée libère correctement la partie non consommée.
10. Une reprise technique ne double pas la consommation.
11. Une recharge ponctuelle ne renouvelle pas l'abonnement.
12. Un utilisateur sans droit d'achat ne peut pas déclencher de commande.
13. Les plafonds de dépenses sont respectés.
14. Les remboursements créent des écritures compensatoires vérifiables.
15. Les crédits expirés suivent les conditions affichées au moment de l'achat.
16. Les fonctions de consultation et de portabilité restent accessibles lorsque le quota est épuisé.
17. Le coût réel et le solde affiché peuvent être rapprochés.
18. Les journaux ne contiennent aucune donnée de carte ou secret de prestataire.

## 21. Livraison progressive

### Phase A — Mesure sans facturation
Instrumenter les usages et produire des compteurs fiables en environnement de test. Aucun débit ni achat.

### Phase B — Quotas et alertes
Définir les quotas par plan, afficher la consommation, les seuils et les blocages contrôlés.

### Phase C — Packs simulés
Tester le parcours d'achat avec un prestataire fictif/sandbox et un grand livre de crédits de test. Aucun argent réel.

### Phase D — Paiement réel en environnement de test
Choisir un prestataire compatible avec les pays et moyens de paiement ciblés ; vérifier webhooks, rapprochement, remboursement et sécurité.

### Phase E — Lancement limité
Après revue juridique, financière, sécurité, sauvegardes, restauration et approbation explicite, lancer auprès d'un groupe pilote.

### Phase F — Recharge automatique optionnelle
Uniquement après validation du parcours ponctuel, avec consentement distinct, limites strictes et arrêt facile.

## 22. Décisions commerciales encore à prendre

- Quels quotas sont inclus dans chaque abonnement ?
- Quelles ressources peuvent être rechargées ?
- Les crédits expirent-ils, et après quelle durée ?
- Quels moyens de paiement sont disponibles dans chaque pays ?
- Quels rôles peuvent acheter ?
- Quels plafonds de dépenses sont imposés ?
- Quelle politique de remboursement appliquer ?
- Quels coûts fournisseurs et taxes entrent dans le calcul du prix ?

Aucun tarif ne doit être inventé avant d'avoir les coûts réels et les conditions du prestataire.

## 23. État et limites

Cette livraison est une spécification S1. Aucun paiement réel, pack commercial, portefeuille, quota supplémentaire ou webhook n'est opérationnel du seul fait de ce document. Aucun prestataire de paiement n'a été choisi. Aucun test d'intégration n'a été exécuté.

La porte G0 du registre maître reste obligatoire : les sauvegardes complètes et vérifiées des deux bases Supabase et de leurs deux espaces Storage doivent précéder toute opération sensible. Les phases de test de paiement devront utiliser des environnements et comptes sandbox distincts.

---
**Principe final : le client paie uniquement ce qu'il choisit, comprend exactement ce qu'il achète et peut vérifier chaque crédit et chaque consommation.**
