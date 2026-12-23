# Audit technique initial — LogiControl AI

Date de l'audit documentaire : 23 décembre 2026  
Branche inspectée : `architecture/universal-core-plan`  
Périmètre : lecture des fichiers GitHub et comparaison avec le registre maître.  
Aucune exécution de test, écriture en base, migration, déploiement ou fusion de PR n'a été effectuée pendant cet audit.

## 1. Règle de lecture

Cet audit est une inspection documentaire du code présent. Il ne remplace ni une compilation, ni l'exécution de Deno, ni une revue de sécurité complète, ni une recette dans Supabase. Les fichiers de tests trouvés sont **présents mais non exécutés**. Aucun résultat « réussi » n'est revendiqué.

Statuts utilisés :
- **Présent — tests à exécuter** : code et fichier de test repérés.
- **Présent — test à compléter** : code repéré, couverture ou critères supplémentaires nécessaires.
- **Architecture seulement / intégration manquante** : contrat ou documentation présent, mais pas de service réel.
- **À construire** : fonctionnalité non établie par les fichiers inspectés.
- **Point à corriger ou confirmer** : risque technique détecté à vérifier avant intégration.

## 2. Synthèse par domaine

| Domaine | Fichiers repérés | État prudent | Prochaine preuve nécessaire |
|---|---|---|---|
| Moteur de constats et audit | control-audit.ts, control-audit-engine.ts et tests | Présent — tests à exécuter | Exécuter tests, vérifier transitions et validation adversariale |
| Opérations | operation-control-rules.ts et test | Présent — tests à exécuter | Exécuter tests et confirmer intégration aux opérations persistées |
| Factures | invoice-control-rules.ts et test | Présent — tests à exécuter | Exécuter tests, vérifier normalisation fournisseur/numéro et cas de factures rectificatives |
| Flotte | fleet-control-rules.ts et test | Correction stricte écrite — tests non exécutés | Exécuter les tests de régression et la suite Deno |
| Stocks | inventory-control-rules.ts et test | Présent — tests à exécuter | Exécuter tests, ajouter tests de mouvements invalides et isolation |
| Autorisation des agents | agent-authorization.ts et test | Présent — tests à exécuter | Exécuter tests et ajouter tests de rejeu, révocation et concurrence |
| Audit des actions agent | agent-control-audit.ts et test | Présent — tests à exécuter | Exécuter tests et confirmer que chaque exécution réelle repasse par la politique serveur |
| OCR | document-ocr-adapter.ts et test | Adaptateur neutre / fixture | Choisir fournisseur, sécurité fichiers, limites, confidentialité et test réel |
| Normalisation documentaire | normalize-document-values.ts et test | Présent — tests à exécuter | Exécuter tests et confirmer liste officielle des devises |
| Adaptateur constats documentaires | document-finding-adapter.ts et test | Présent — tests à exécuter | Exécuter tests et vérifier les statuts métier réels |
| Connexions agents externes | architecture-sessions-agents-ia.md | Architecture documentée | OAuth/PKCE, coffre de jetons, callback sécurisé, connecteur réel et révocation |

## 3. Inventaire des fichiers inspectés

### 3.1 Contrôle et audit transversal

- `supabase/functions/_shared/control-audit.ts` — SHA `bcf03eae0331f46a916a9a44b06193fcced050ff`
- `supabase/functions/_shared/control-audit.test.ts` — SHA `dd0a88628cf6d4adfe34307b709b391fcd68a753`
- `supabase/functions/_shared/control-audit-engine.ts` — SHA `9ce924a9c30958956f7b4d12481844d621da7a30`
- `supabase/functions/_shared/control-audit-engine.test.ts` — SHA `febc56076425f99763ad5870e8f05255f4f6d976`

Constat : contrat de constat avec domaines, gravités, statuts et preuves ; moteur de consolidation pur ; validation, métriques, déduplication exacte et traitement de conflits d'identifiants. Aucun accès réseau/base ni exécution d'action dans le moteur de consolidation.

À vérifier en exécution :
- transitions interdites et transitions de résolution/réouverture ;
- entrées malformées, valeurs extrêmes et dates invalides ;
- conflit de finding_id avec contenus différents ;
- workspace mismatch et absence de fuite d'information dans les erreurs ;
- métriques recalculées uniquement sur les constats acceptés.

### 3.2 Règles métier pures

**Opérations**
- `operation-control-rules.ts` — SHA `349b81052304f53b5f7feac3a921a774743b8661`
- `operation-control-rules.test.ts` — SHA `37d318704fbf6047b71798291d134eef2225afbf`

La règle détecte le même camion et la même date de chargement dans un même espace. Elle normalise les espaces et la casse. Deux dates différentes ne sont pas un doublon sur la seule base de cette règle.

Point de périmètre : le contrôle de délai chargement/livraison anormalement court n'est pas prouvé par ce fichier. Il reste à concevoir comme une alerte contextuelle, avec pays, distance, mode, calendrier et exceptions ; jamais comme un rejet automatique.

**Factures**
- `invoice-control-rules.ts` — SHA `8fe74a156824ce1b5bde4ac64b659f1b2ec3914a`
- `invoice-control-rules.test.ts` — SHA `37bb9ecbf8a5733dcbbcd5fa867acb15599b6eb6`

La règle repère une référence répétée pour le même fournisseur et le même workspace. Elle précise qu'une répétition reste à examiner et peut avoir une explication légitime.

À vérifier : noms commerciaux avec variantes, identifiants légaux fournisseur, références avec ponctuation, factures d'avoir/rectificatives, séries annuelles et pièces émises par des entités différentes. Une alerte ne doit pas bloquer automatiquement un paiement.

**Flotte**
- `fleet-control-rules.ts` — SHA `bad920e72b536ab3b23bedfb1ef681ded2abc1c5`
- `fleet-control-rules.test.ts` — SHA `6c4ab99b04b950e12317610515374df38644a7a7`

Le module contrôle les échéances de documents avec une fenêtre d'alerte configurable.

**Correction écrite le 23 décembre 2026 :** la validation contrôle maintenant séparément le format ISO, le mois, le nombre réel de jours du mois et les années bissextiles. Les dates impossibles dans les documents sont ignorées plutôt que transformées ; une date de référence impossible déclenche une erreur. Les tests ajoutés couvrent le 30 février, le 29 février hors année bissextile, le 29 février valide, des mois/jours hors limites et une date de référence impossible. **Les tests n'ont pas encore été exécutés** : la correction est écrite et relue sur GitHub, mais elle ne doit pas être considérée comme validée en exécution.

**Stocks**
- `inventory-control-rules.ts` — SHA `dc155c8a99c06a7580711552cf3e30d0f4248512`
- `inventory-control-rules.test.ts` — SHA `6ad59c138d94719b9ed3d1eac16d4d5771b9b695`

Le module calcule un stock théorique à partir des mouvements fournis, compare à un comptage physique et signale des mouvements sans pièce justificative. Les ajustements peuvent être positifs ou négatifs ; entrées et sorties doivent être positives.

À vérifier : ordre temporel des mouvements, doublons d'identifiants, unités de mesure, stocks d'ouverture, inventaires successifs, retours, transferts inter-dépôts et concurrence. Ne jamais agréger des articles, unités ou espaces différents.

### 3.3 Agents IA et délégations

- `agent-authorization.ts` — SHA `024cc056c4b880f8d1f597520484184749bfb227`
- `agent-authorization.test.ts` — SHA `6a4a6fe2fae1cc8db5bac1bded179333e8a9bcfa`
- `agent-control-audit.ts` — SHA `e95dfa586a231ed901aca014e527f82418043516`
- `agent-control-audit.test.ts` — SHA `9d9be897e0d5e0eee14fc0d33c9c8a7f96fa3f56`
- `docs/architecture-sessions-agents-ia.md` — SHA `9f802ac21051b94d2e61af7e7ba418df9e7bffeb`

Le moteur de politique vérifie une délégation, le workspace, l'agent, le connecteur, les scopes, les ressources, le statut, l'expiration, le niveau d'autonomie, le risque et les limites. L'adaptateur d'audit transforme un refus ou une demande d'approbation en constat ; il n'exécute pas l'action.

**Limite majeure :** ce code ne constitue pas encore une connexion réelle à Gmail, Drive, ERP ou autre service externe. Il faut encore implémenter et sécuriser OAuth/PKCE, validation anti-CSRF/state, stockage chiffré des jetons côté serveur, renouvellement, révocation fournisseur, callbacks, mapping des scopes, connecteurs, file d'approbation et exécuteur serveur.

Tests supplémentaires requis : délégation expirée, révoquée ou suspendue ; ressource non autorisée ; workspace/agent/connecteur incohérent ; quota épuisé ; montant au-dessus de la limite ; action sensible ; jeton révoqué pendant une tâche ; répétition d'une même requête ; tentative de contournement direct de l'interface.

### 3.4 Documents, OCR et normalisation

- `document-ocr-adapter.ts` — SHA `49f2d6f648b8b656abf0b17f224df82abf3b3499`
- `document-ocr-adapter.test.ts` — SHA `e5f85ff41c37b8c3529af5df7b1be8fd61437f1d`
- `normalize-document-values.ts` — SHA `ac11db029a4c6ef31fc369c83b358066a70fe4ca`
- `normalize-document-values.test.ts` — SHA `69d92911020f3e745ea6cd71c29c4cf3c4421425`
- `document-finding-adapter.test.ts` — SHA `6c4602ed142d7d98ad79446d1197be8168aeac73`

L'adaptateur OCR impose un contrat commun et valide le résultat extrait ; le test utilise un adaptateur de fixture. Ce n'est pas la preuve d'un OCR réel. La normalisation documentaire exige un ordre explicite pour les dates numériques ambiguës et une configuration explicite des séparateurs décimaux.

À vérifier :
- dates calendaires impossibles et fuseaux horaires ;
- devise : syntaxe de trois lettres ne suffit pas à confirmer l'existence dans la liste ISO 4217 ;
- nombres négatifs, grands nombres, précision, séparateurs répétés et espaces insécables ;
- fichiers malveillants, MIME mensonger, PDF volumineux, pages excessives, images déformées et contenu prompt-injection ;
- conservation de la valeur brute, page, champ, extrait et confiance ;
- absence de secret dans les messages d'erreur et journaux.

### 3.5 Documents : intégration et interface

La documentation `docs/controle-documentaire.md` décrit un dépôt privé et une interface de consultation. Elle indique explicitement que le dépôt ne lance pas encore l'OCR, l'extraction IA ou la comparaison du contenu des fichiers. Cette limite doit rester visible dans l'interface et les communications produit jusqu'à une intégration réelle.

## 4. Anomalies, risques et décisions à traiter

| ID | Point | Risque | Action recommandée | Priorité |
|---|---|---|---|---:|
| AUDIT-001 | Validation des dates de flotte via Date.parse | Risque de date impossible | Correction stricte et tests de régression écrits ; exécution Deno encore requise | P0 — validation en attente |
| AUDIT-002 | Tests présents mais non exécutés | Régressions inconnues | Exécuter Deno sur environnement de développement isolé | P0 |
| AUDIT-003 | Règles pures non reliées aux données persistées | Fonction visible dans le code mais non active pour les clients | Cartographier les appels et l'intégration serveur, sans déployer | P1 |
| AUDIT-004 | Pas de fournisseur OCR réel identifié/validé | Aucune extraction réelle prouvée | Évaluer confidentialité, coûts, régions, rétention et précision | P1 |
| AUDIT-005 | Agents sans connecteur externe réel établi | La délégation reste une architecture et un moteur de décision | Construire d'abord un connecteur simulé, puis une intégration pilote | P1 |
| AUDIT-006 | Validation devise syntaxique uniquement | Code devise inconnu accepté | Valider contre une liste ISO 4217 versionnée | P1 |
| AUDIT-007 | Délais de livraison suspects non établis par le fichier opérations inspecté | Besoin métier non couvert par la règle de doublon | Concevoir règle distincte avec paramètres et explication | P1 |
| AUDIT-008 | Couverture de tests adversariaux inconnue | Cas limites de sécurité non démontrés | Ajouter tests d'entrées malveillantes, isolation et concurrence | P0 |

## 5. Prochaine séquence d'exécution — sans toucher aux bases

Lorsque l'environnement de développement sera accessible :
1. Confirmer branche et commit.
2. Vérifier version de Deno et disponibilité des dépendances.
3. Exécuter les tests unitaires des modules partagés, sans secrets ni connexion Supabase.
4. Enregistrer la commande exacte, la version et le résultat.
5. Exécuter les nouveaux tests de dates de flotte et corriger toute erreur révélée.
6. Relancer toute la suite concernée.
7. Faire une revue de types, imports, erreurs et couverture des cas limites.
8. Seulement ensuite planifier des tests d'intégration sur environnement de test, après validation des sauvegardes requises.

Aucune migration, écriture de base, modification de configuration Supabase, déploiement ou fusion de PR n'est autorisé par cette séquence.

## 6. État de la livraison

Cet audit est une **première photographie documentaire**, pas une certification. Les fichiers ont été récupérés depuis la branche indiquée et leurs SHA sont enregistrés pour faciliter la comparaison future. Toute modification de code devra déclencher une nouvelle vérification des SHA, des tests et de la documentation.

La correction ciblée de validation calendaire de la flotte et les tests de régression sont maintenant enregistrés sur la branche de travail. La prochaine étape est leur exécution réelle dans Codespaces lorsque l'ordinateur sera disponible ; aucun test n'est déclaré réussi à ce stade.
