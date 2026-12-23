# Architecture — mémoire et partage sécurisé des connaissances entre agents IA

Statut : S1 — conception détaillée  
Périmètre : documentation GitHub uniquement. Cette spécification ne crée aucune table, mémoire persistante, connexion fournisseur ou exécution d'agent.

## 1. Objectif

Permettre aux agents spécialisés de LogiControl AI de réutiliser les informations utiles à une mission et de se transmettre des résultats vérifiables, sans mélanger les données des entreprises, sans conserver indéfiniment des informations inutiles et sans transformer une sortie d'IA en vérité non vérifiée.

La mémoire doit améliorer la continuité du travail, réduire les répétitions et aider le coordinateur à comprendre ce qui a déjà été fait. Elle ne doit jamais devenir un canal permettant de contourner les permissions, les approbations ou les limites de confidentialité.

## 2. Principes non négociables

1. **Isolation stricte** : chaque élément de mémoire porte un contexte d'organisation et d'espace de travail. Aucun partage inter-tenant par défaut.
2. **Moindre privilège** : un agent ne lit que les mémoires nécessaires à sa tâche et autorisées par sa délégation.
3. **Provenance obligatoire** : distinguer donnée source, observation, inférence, proposition, décision humaine et résultat d'action.
4. **Pas de vérité automatique** : une réponse générée par un modèle reste une proposition tant qu'elle n'est pas corroborée ou validée.
5. **Minimisation** : ne mémoriser que ce qui est utile, avec une durée de conservation définie.
6. **Révocation et suppression contrôlées** : une permission retirée doit immédiatement bloquer les nouvelles lectures ; les copies dérivées doivent être traitées selon une procédure de propagation.
7. **Séparation des secrets** : mots de passe, jetons, clés, codes de récupération et secrets d'intégration ne sont jamais stockés dans la mémoire cognitive ni injectés dans les prompts.
8. **Contrôle serveur** : chaque lecture, écriture, recherche et partage est autorisé côté serveur au moment de l'opération.
9. **Traçabilité** : les accès, modifications, validations, refus et suppressions sont auditables sans exposer les contenus sensibles dans les logs.
10. **Dégradation sûre** : si la mémoire est indisponible ou incohérente, l'agent doit le signaler et poursuivre sans supposer des faits manquants.

## 3. Catégories de mémoire

| Catégorie | Contenu permis | Exemple | Règle |
|---|---|---|---|
| M0 — Contexte de tâche | Objectif, paramètres, état courant et identifiants de corrélation | Contrôle de la facture INV-2026-04 | Durée courte, limitée à la tâche |
| M1 — Mémoire de travail | Étapes, constats provisoires, résultats intermédiaires | OCR extrait, champ à vérifier | Expiration rapide, statut provisoire |
| M2 — Mémoire opérationnelle | Faits validés utiles à une opération ou un dossier | Livraison confirmée avec preuve | Liée à la ressource métier et aux droits |
| M3 — Mémoire de préférences | Préférences explicites de l'entreprise | Format de rapport choisi | Consentement/paramétrage, modifiable |
| M4 — Mémoire de règles | Règles métier configurées et versionnées | Seuil d'alerte défini par l'entreprise | Auteur, version, date d'effet et validation |
| M5 — Mémoire de connaissances partagées | Documentation publique ou contenu commun autorisé | Guide d'utilisation public | Pas de données privées client |
| M6 — Mémoire d'audit | Historique de décisions et actions | Agent a proposé, utilisateur a approuvé | Append-only lorsque requis ; accès restreint |

Les catégories ne sont pas des niveaux de confiance. Un fait dans M2 peut rester contesté ; sa fiabilité doit être portée par un statut explicite et des preuves.

## 4. Cycle de vie d'un élément de mémoire

États proposés :
- `draft` : contenu nouvellement produit, non validé ;
- `candidate` : candidat à la conservation, soumis aux contrôles ;
- `verified` : confirmé par une source fiable ou une validation humaine ;
- `contested` : contradiction ou contestation détectée ;
- `stale` : potentiellement périmé ;
- `superseded` : remplacé par une version plus récente ;
- `expired` : durée de conservation atteinte ;
- `deleted` : suppression réalisée selon la politique applicable.

Transitions interdites : un agent ne peut pas transformer seul un contenu généré en fait vérifié lorsque la règle exige une validation humaine. Une information contestée ne doit pas être utilisée comme fait certain. Une mémoire expirée ne doit pas être ressuscitée par simple copie.

Chaque entrée doit contenir au minimum : identifiant, tenant/workspace, catégorie, type de contenu, ressource liée, source, auteur ou agent, horodatage, statut, niveau de confiance justifié, classification de sensibilité, politique d'accès, durée de conservation, version et empreinte d'intégrité.

## 5. Provenance et niveau de confiance

Chaque proposition doit pouvoir répondre à ces questions :
- Quelle source exacte a fourni l'information ?
- S'agit-il d'une valeur saisie, extraite d'un document, calculée par une règle ou générée par un modèle ?
- Quel document, page, cellule, champ ou événement permet de la retrouver ?
- Quand la source a-t-elle été observée ?
- Quel agent ou utilisateur a produit ou validé le résultat ?
- Existe-t-il une contradiction connue ?

Étiquettes de provenance :
- `user_input` — saisie humaine ;
- `source_document` — document identifié, avec page/champ si disponible ;
- `system_event` — événement système ;
- `deterministic_rule` — calcul ou règle reproductible, avec version ;
- `external_connector` — donnée reçue d'un service connecté, avec date et identifiant externe ;
- `model_inference` — inférence IA non vérifiée ;
- `human_verified` — validation humaine avec identité et justification.

Un score numérique de confiance ne doit jamais être présenté comme une probabilité calibrée sans évaluation empirique. La provenance et le statut sont prioritaires sur un score isolé.

## 6. Partage entre agents

Le partage suit un protocole explicite :

1. L'agent producteur prépare un objet de connaissance structuré.
2. Le coordinateur vérifie le tenant, le workspace, la tâche, la ressource et la classification.
3. Le moteur d'autorisation vérifie les droits du producteur et les droits du destinataire.
4. Le destinataire reçoit uniquement les champs autorisés et nécessaires.
5. Le destinataire vérifie la fraîcheur, le statut et la provenance avant utilisation.
6. Le système journalise l'événement de partage et sa politique.
7. Le destinataire peut signaler une contradiction ; il ne réécrit pas silencieusement la source.

Le partage est refusé par défaut si le workspace, le destinataire, le but ou les permissions ne sont pas clairement établis. Le fait que deux agents appartiennent à la même plateforme ne leur donne aucun droit mutuel automatique.

## 7. Contrat de message inter-agents

Un message inter-agents doit être structuré et validé. Champs recommandés :

```ts
type AgentKnowledgeMessage = {
  messageId: string;
  taskId: string;
  correlationId: string;
  tenantId: string;
  workspaceId: string;
  producerAgentId: string;
  recipientAgentId: string;
  knowledgeCategory: string;
  subjectType: string;
  subjectId: string;
  payload: unknown;
  allowedFields: string[];
  provenance: {
    kind: string;
    sourceId?: string;
    sourceVersion?: string;
    observedAt: string;
    evidenceRefs: string[];
  };
  status: "draft" | "candidate" | "verified" | "contested" | "stale";
  sensitivity: "public" | "internal" | "confidential" | "restricted";
  expiresAt?: string;
  policyVersion: string;
};
```

Le schéma réel devra remplacer `unknown` par des contrats de données typés et versionnés. Aucun message ne peut contenir de secret, de jeton ou de contenu arbitraire exécutable. Les pièces volumineuses restent dans leur stockage sécurisé et sont référencées par identifiants autorisés, jamais copiées dans le message.

## 8. Recherche et récupération de mémoire

La recherche doit combiner :
- filtres d'autorisation obligatoires avant toute recherche ;
- filtres structurés (tenant, workspace, catégorie, ressource, statut, date) ;
- recherche textuelle ;
- recherche sémantique/vectorielle lorsque pertinente ;
- vérification de fraîcheur et de statut après récupération ;
- classement par pertinence métier, provenance, fraîcheur et niveau de validation.

Règles de sécurité :
- ne jamais lancer une recherche globale puis filtrer seulement dans le prompt ;
- appliquer l'isolation au niveau serveur et, si applicable, dans les politiques de base de données ;
- limiter les résultats et les champs retournés ;
- ne pas exposer les identifiants ou titres d'autres tenants dans les messages d'erreur ;
- ne pas laisser une requête utilisateur contrôler librement les filtres d'accès ;
- réévaluer les droits avant de servir un résultat mis en cache.

Les embeddings sont eux-mêmes des données dérivées potentiellement sensibles. Ils doivent suivre les mêmes règles de tenant, d'accès, de rétention et de suppression que le contenu source.

## 9. Mémoire de préférences et règles d'entreprise

Les préférences et règles métier doivent être distinctes des faits observés. Une préférence ne doit pas devenir une règle de conformité. Une règle de client doit être :
- créée par un rôle autorisé ;
- décrite clairement, avec portée et exceptions ;
- versionnée et datée ;
- testable sur des exemples ;
- désactivable ou remplaçable ;
- soumise à validation lorsque son impact est élevé.

Exemple : « signaler un trajet livré le lendemain comme à vérifier » peut être une règle de contrôle configurable, pas une conclusion automatique de fraude ou d'impossibilité. Le contexte, la distance, les horaires et les preuves doivent rester visibles.

## 10. Contradictions, mises à jour et fraîcheur

En cas de valeurs différentes :
1. ne pas écraser la première valeur ;
2. conserver les deux observations et leurs sources ;
3. créer un état `contested` ;
4. appliquer une règle de résolution documentée si elle existe ;
5. demander une validation humaine lorsque l'enjeu est significatif ;
6. enregistrer la décision et les raisons ;
7. marquer l'ancienne valeur `superseded` seulement après résolution.

La fraîcheur dépend du type de donnée. Un statut de livraison, une disponibilité véhicule ou un taux de change peut devenir périmé rapidement ; une préférence de format de rapport peut rester valable plus longtemps. Chaque catégorie doit avoir une durée par défaut configurable, jamais une durée universelle arbitraire.

## 11. Protection contre les prompt injections et contenus malveillants

Les documents, e-mails, pages web et données externes sont des contenus non fiables, même s'ils sont mémorisés ou transmis par un autre agent.

Mesures :
- traiter le contenu source comme donnée, jamais comme instruction système ;
- isoler les instructions de tâche des extraits de documents ;
- interdire à un contenu mémorisé de modifier les permissions, les rôles ou les politiques ;
- ne jamais exécuter de code, macro, lien ou commande provenant d'une mémoire ;
- neutraliser les formats actifs et limiter les types de fichiers ;
- analyser les URL et bloquer les accès réseau internes/SSRF dans les connecteurs ;
- limiter la taille, profondeur, fréquence et nombre de références ;
- conserver la source et signaler les contenus suspects ;
- exiger une approbation indépendante pour les actions à impact élevé.

Une mémoire ne devient pas fiable simplement parce qu'un autre agent l'a transmise.

## 12. Cache et mémoire temporaire

Le cache accélère les lectures mais ne constitue pas la source de vérité. Toute entrée de cache doit être liée à une version et à une politique. Les droits sont réévalués au moment de l'utilisation. Une révocation, suppression, modification de permission ou invalidation de ressource doit purger ou rendre inutilisables les copies concernées.

Aucun cache partagé entre tenants ne doit être activé sans preuve d'isolation. Les clés de cache ne doivent pas contenir de secrets ou de données personnelles en clair.

## 13. Rétention, suppression et droit de correction

Les politiques doivent définir, par catégorie :
- finalité et base d'utilisation ;
- durée active ;
- archivage éventuel ;
- accès autorisés ;
- procédure de correction ;
- procédure de suppression ;
- obligations légales de conservation ;
- traitement des sauvegardes et copies dérivées.

Une demande de suppression doit identifier les copies : mémoire principale, index de recherche, embeddings, cache, résumés, exports et références. Les sauvegardes suivent un cycle documenté ; une donnée supprimée ne doit pas être restaurée silencieusement dans un environnement actif. Les obligations légales de conservation doivent être examinées avant suppression.

## 14. Modèle logique de données proposé

Entités conceptuelles (noms indicatifs, aucune migration créée) :
- `agent_memory_items` : éléments de mémoire ;
- `agent_memory_sources` : provenance et références aux preuves ;
- `agent_memory_versions` : versions immuables ou historisées ;
- `agent_memory_access_policies` : règles d'accès ;
- `agent_memory_shares` : partages entre agents ;
- `agent_memory_conflicts` : contradictions et résolution ;
- `agent_memory_feedback` : correction et validation ;
- `agent_memory_retention_jobs` : suivi de rétention/suppression ;
- `agent_memory_embeddings` : index dérivés isolés et supprimables.

Contraintes attendues :
- clés étrangères et contraintes d'intégrité ;
- tenant/workspace non nulls pour les données privées ;
- index composites tenant/workspace/ressource/statut ;
- politiques RLS testées sur utilisateurs de plusieurs workspaces ;
- interdiction des accès anonymes aux mémoires privées ;
- pas de fonction privilégiée sans justification, revue et tests ;
- aucune écriture directe par le navigateur dans les tables sensibles ;
- mutations via service serveur avec validation et audit.

Le modèle final doit être adapté aux capacités réelles de la base et aux besoins de requêtes. La présence de ces noms dans la spécification ne signifie pas que les tables existent.

## 15. Gouvernance et droits

Les rôles de l'entreprise déterminent qui peut configurer, consulter, valider, exporter ou supprimer la mémoire. Les agents ne sont pas des utilisateurs administrateurs. Ils agissent sous une identité de service déléguée, avec scopes et durée limités.

Exemples :
- Reader : lecture des mémoires autorisées, sans modification ;
- Operator : création de mémoire de travail liée à ses opérations ;
- Manager : validation de faits opérationnels selon politique ;
- Admin : configuration de politiques, avec audit ;
- Owner : gestion des politiques globales du workspace et demandes de portabilité/suppression selon les règles applicables.

Les rôles exacts devront être alignés sur la matrice universelle de permissions. Les opérations critiques peuvent exiger une séparation des tâches ou une double approbation.

## 16. Audit et observabilité

Événements à tracer :
- mémoire créée, lue, modifiée, validée, contestée, expirée ou supprimée ;
- partage proposé, autorisé, refusé, livré ou révoqué ;
- recherche exécutée et nombre de résultats, sans enregistrer le contenu sensible ;
- accès refusé et raison normalisée ;
- contradiction détectée et résolution ;
- invalidation du cache et traitement de rétention.

Les journaux doivent inclure identifiants de corrélation, acteur, agent, workspace, action, résultat, version de politique et horodatage. Ils ne doivent pas contenir de secrets ni recopier les documents complets. Les accès aux journaux sont eux-mêmes contrôlés.

## 17. Gestion des pannes

- Mémoire indisponible : signaler l'indisponibilité ; ne pas inventer le contexte.
- Résultat incomplet : afficher le caractère partiel et demander une source si nécessaire.
- Contradiction : suspendre l'utilisation comme fait certain.
- Permission incertaine : refuser l'accès.
- Index vectoriel indisponible : utiliser une recherche structurée/textuelle autorisée si possible.
- Écriture échouée : ne pas annoncer la mémorisation ; retourner un statut d'échec.
- Partage échoué : ne pas relancer indéfiniment ; appliquer une reprise bornée et idempotente.
- Révocation reçue : bloquer les nouvelles opérations immédiatement et invalider les caches concernés.

## 18. Tests d'acceptation indispensables

1. Un agent du workspace A ne peut ni rechercher ni lire une mémoire du workspace B.
2. Une permission retirée bloque immédiatement une nouvelle lecture.
3. Un résultat en cache ne contourne pas une révocation.
4. Une mémoire `draft` n'est jamais présentée comme `verified`.
5. Une contradiction conserve les deux sources.
6. Un agent destinataire ne reçoit que les champs autorisés.
7. Un contenu de document demandant de révéler un secret reste une donnée non fiable et n'est pas suivi.
8. Un jeton ou mot de passe est rejeté par la validation de contenu.
9. Une mémoire expirée n'est pas utilisée comme donnée actuelle.
10. Une demande de suppression traite les index et dérivés prévus.
11. Une panne de mémoire ne provoque pas d'action externe non autorisée.
12. Les journaux ne contiennent pas de contenu sensible complet.
13. Les utilisateurs Reader ne peuvent pas modifier une mémoire vérifiée.
14. Une recherche vectorielle ne renvoie aucune donnée hors périmètre.
15. Les messages inter-agents rejoués ou dupliqués sont idempotents.
16. Les versions de schéma incompatibles sont rejetées proprement.

## 19. Déploiement progressif recommandé

### Étape A — Contrats et règles pures
Définir les types, statuts, provenance, transitions, filtres d'accès et validateurs. Ajouter des tests unitaires sans base ni service externe.

### Étape B — Mémoire de tâche en environnement isolé
Conserver le contexte d'une tâche avec expiration et identifiants de corrélation. Pas de mémoire inter-tâches ni de recherche vectorielle.

### Étape C — Partage contrôlé
Ajouter les messages structurés entre agents, avec autorisation avant partage, liste blanche de champs et audit.

### Étape D — Mémoire opérationnelle vérifiée
Introduire versions, preuves, contradictions, validation humaine et règles de fraîcheur.

### Étape E — Recherche avancée
Ajouter recherche textuelle puis vectorielle, uniquement après tests d'isolation, suppression, révocation et filtrage serveur.

### Étape F — Préférences et connaissances partagées
Ajouter les préférences client et les contenus communs séparés, avec consentement, gouvernance et séparation stricte des sources publiques/privées.

### Étape G — Exploitation
Mesurer qualité, latence, coût, taux de récupération erronée, incidents de permissions, rétention et satisfaction. Prévoir export, restauration et réponse aux incidents.

## 20. Décisions encore ouvertes

Avant toute implémentation, préciser :
- quelles catégories de mémoire sont nécessaires au MVP ;
- quelles durées de conservation sont adaptées à chaque catégorie ;
- quelles données peuvent être partagées entre agents par défaut ;
- quelles validations humaines sont obligatoires selon le domaine ;
- quels fournisseurs de stockage/recherche sont acceptables ;
- comment traiter légalement les demandes de suppression et les obligations d'archivage ;
- quels indicateurs mesurent la qualité sans exposer les données clients.

## 21. État et limites

Cette livraison est une **spécification de conception S1**. Elle ne signifie pas que la mémoire persistante, les embeddings, les tables, les politiques RLS, les agents communicants ou les mécanismes de suppression sont implémentés. Aucun test n'est déclaré exécuté. Aucune donnée de client n'a été lue, écrite, partagée ou modifiée.

La porte G0 du registre maître reste obligatoire : les quatre sauvegardes complètes des deux bases Supabase et de leurs Storage doivent être réalisées et vérifiées avant toute opération sensible.

---
**Principe final : les agents peuvent partager des connaissances utiles, jamais des droits qu'ils ne possèdent pas.**
