# Architecture — sessions de connexion et agents IA délégués

## Objectif
Permettre à un client ou à une entreprise d'autoriser un ou plusieurs assistants IA à consulter des ressources et à exécuter des tâches dans LogiControl AI ou dans des services externes, sans partager ses mots de passe et sans donner un accès général à ses comptes.

Le client reste propriétaire de ses données et décide des capacités accordées à chaque agent. Une connexion active ne signifie jamais une autorisation illimitée.

## Concepts à distinguer
- Fournisseur IA : moteur de raisonnement choisi par la plateforme ou le client.
- Agent : assistant configuré pour un rôle et un ensemble de tâches.
- Connecteur : intégration technique vers un service externe ou une ressource interne.
- Autorisation : droits précis accordés par le client à un agent sur un connecteur et un espace de travail.
- Session déléguée : période pendant laquelle l'agent peut utiliser les capacités autorisées.
- Action : opération unitaire demandée par l'agent et vérifiée par le serveur avant exécution.

Une session utilisateur dans l'application, une connexion OAuth à un service externe et une session d'exécution d'agent sont trois objets différents. Ils ne doivent pas partager leurs jetons ni leurs durées de vie.

## Parcours client
1. Le client ouvre « Connexions IA » dans les paramètres de son espace.
2. Il choisit un connecteur disponible et consulte les données auxquelles celui-ci demande accès.
3. Il authentifie le service externe sur sa page officielle lorsque OAuth est pris en charge. Pour une clé API, il la saisit dans un formulaire sécurisé transmis directement au serveur ; elle n'est jamais affichée à l'agent.
4. Il choisit l'agent concerné, l'espace de travail, les permissions, les limites et la durée.
5. Il choisit le niveau d'autonomie : lecture seule, préparation avec confirmation, ou exécution automatique limitée aux actions explicitement autorisées.
6. La plateforme affiche un résumé clair avant l'activation et permet ensuite de consulter, suspendre, renouveler ou révoquer la connexion.
7. Chaque tâche exécutée est consultable dans l'historique avec son statut et ses éventuelles validations humaines.

## Niveaux d'autonomie
### Niveau 1 — Lecture seule
L'agent peut lire uniquement les ressources explicitement autorisées, analyser et produire des recommandations. Il ne peut pas modifier les données externes.

### Niveau 2 — Préparation et confirmation
L'agent peut préparer une action (brouillon d'e-mail, mise à jour proposée, rapport, ordre de travail), mais le client ou un membre habilité doit confirmer avant exécution.

### Niveau 3 — Exécution automatique limitée
L'agent peut exécuter automatiquement une liste fermée d'actions non sensibles, dans des limites définies : fréquence, volume, montant maximal si pertinent, horaires, workspace et ressources ciblées. Toute action hors périmètre est refusée ou soumise à confirmation.

Les actions financières, paiements, remboursements, suppression définitive, changement de droits, export massif, décisions juridiques/douanières et actions irréversibles exigent une confirmation explicite d'un humain habilité. Certaines catégories peuvent rester interdites à l'automatisation.

## Modèle d'autorisation
Chaque autorisation doit être liée au minimum à :
- workspace_id ;
- created_by_user_id ;
- agent_id ;
- connector_id ;
- scopes : liste de permissions précises ;
- autonomy_level ;
- resource_filters : périmètre des dossiers, clients ou ressources concernés ;
- limits : quotas, fréquence et plafonds applicables ;
- status : pending, active, suspended, expired ou revoked ;
- granted_at, expires_at, revoked_at ;
- last_used_at et métadonnées de révocation/renouvellement.

Les permissions doivent être granulaires (par exemple documents.read, reports.create, deliveries.update_status) et non des rôles génériques de type « accès complet ». Le serveur vérifie le workspace, l'utilisateur, l'agent, le connecteur, le scope, la ressource et les limites à chaque action. Le modèle IA ne décide jamais lui-même de ses permissions.

## Cycle de vie des sessions
- Durée courte pour les jetons d'accès et renouvellement contrôlé côté serveur.
- Expiration de la délégation à une date choisie ou selon une politique par défaut.
- Révocation immédiate qui invalide les prochaines actions et empêche tout renouvellement.
- Rotation des secrets et jetons lorsque le fournisseur le permet.
- Détection des erreurs d'authentification et suspension prudente après échecs répétés.
- Réauthentification du client lorsque le fournisseur révoque une autorisation ou exige une nouvelle connexion.
- Les sessions d'exécution des agents sont courtes, isolées par tâche et ne conservent pas un contexte d'accès permanent.

## Sécurité des identifiants et des connecteurs
- OAuth Authorization Code avec PKCE lorsque le fournisseur le prend en charge ; validation stricte de state, redirect URI, audience et scopes.
- Les secrets clients, jetons d'accès, jetons de renouvellement et clés API sont conservés uniquement côté serveur dans un coffre de secrets ou un stockage chiffré avec gestion de clés adaptée.
- Aucun secret dans le navigateur, les prompts, les journaux, les exports, les messages d'erreur ou GitHub.
- Les jetons sont attachés à un client, un workspace, un connecteur et une finalité déterminés.
- Pas de partage de session entre entreprises, même si elles utilisent le même fournisseur.
- Vérification des signatures et de l'origine des webhooks ; protection contre rejeu et doublons.
- Liste d'autorisation des domaines et destinations réseau des connecteurs afin de limiter les risques SSRF.
- Les connecteurs ne peuvent pas exécuter du code arbitraire ni recevoir des URL non contrôlées.
- Limitation de débit, quotas, délais d'expiration, idempotence et garde-fous de coût.
- Les données transmises à un fournisseur IA sont minimisées ; le client doit être informé des services externes qui traitent ses données.

## Exécution des actions
1. L'agent propose un appel d'action structuré.
2. Le serveur authentifie la tâche et retrouve la délégation active.
3. Le moteur de politiques contrôle chaque permission, filtre de ressource, limite et niveau d'autonomie.
4. Si confirmation requise, l'action passe à awaiting_approval et aucun effet externe n'est déclenché.
5. Après approbation par un membre autorisé, le serveur réévalue les droits et exécute l'action via le connecteur.
6. Le résultat est vérifié, puis enregistré dans l'audit.
7. Une erreur, un refus ou un dépassement de limite est explicite ; l'agent ne doit jamais annoncer une réussite non confirmée par le service.

États d'action proposés : proposed, awaiting_approval, approved, running, succeeded, failed, rejected, cancelled.

Les actions doivent être idempotentes lorsque possible. Les opérations non idempotentes exigent une clé de déduplication et une stratégie de reprise sûre.

## Audit et transparence
Pour chaque tentative, enregistrer :
- workspace, utilisateur initiateur, agent, connecteur et session ;
- nom de l'action, ressources ciblées et scopes évalués ;
- décision du moteur de politiques et raison d'un refus ;
- approbateur et horodatage, le cas échéant ;
- horodatage de début/fin, statut, identifiant de corrélation et résultat minimal ;
- erreurs expurgées des secrets et données personnelles inutiles.

L'historique doit être consultable par les rôles autorisés et protégé contre les modifications non autorisées. Ne pas journaliser le contenu complet des documents, mots de passe ou jetons.

## Isolation multi-entreprise et rôles
- Le propriétaire ou administrateur de l'espace gère les connexions et délégations.
- Un responsable peut approuver les actions dans les limites de son rôle.
- Un opérateur peut demander des tâches mais ne peut pas élargir les autorisations.
- Un lecteur ne peut ni connecter un service ni autoriser une action.
- Toute lecture et écriture reste soumise à RLS et à une vérification serveur du workspace.
- Une délégation ne peut jamais étendre les droits de l'utilisateur qui l'a créée.

## Exemples de tâches
- Lire les nouvelles factures d'un dossier et préparer un rapport d'écarts.
- Vérifier les livraisons et préparer des alertes de retard.
- Mettre à jour un statut de livraison dans un système connecté, si cette action et cette ressource sont autorisées.
- Préparer un e-mail au client ; l'envoi peut exiger confirmation.
- Générer un rapport quotidien et le déposer dans un espace de stockage autorisé.

L'agent ne doit pas inventer des données, déclarer une livraison effectuée sans preuve, certifier l'authenticité d'un document ni prendre seul une décision douanière ou financière.

## Plan de réalisation progressif
1. Définir les contrats TypeScript des agents, connecteurs, scopes, délégations, sessions et actions.
2. Construire un moteur de politiques pur et testable, sans accès réseau ni base de données.
3. Ajouter un connecteur simulé pour tester les permissions, les refus et les approbations sans service externe.
4. Concevoir le modèle de données et les politiques RLS ; ne créer/appliquer aucune migration avant les sauvegardes complètes.
5. Ajouter l'interface de gestion des connexions, permissions, durée, autonomie et révocation.
6. Implémenter OAuth/coffre de secrets pour un premier connecteur après choix du fournisseur et revue sécurité.
7. Ajouter la file d'approbation, les journaux d'audit et les limites d'exécution.
8. Tester l'isolation entre workspaces, l'expiration, la révocation, les tentatives de rejeu, les dépassements de quotas et les pannes.
9. Activer progressivement en environnement de test, puis seulement après sauvegardes et validation explicite.

## Garde-fous de cette phase
Ce document décrit la cible d'architecture. Il ne crée pas de session réelle, ne connecte aucun compte client, ne stocke aucun secret, ne lance aucune migration et ne déploie aucun service. Aucun fournisseur IA ou connecteur payant n'est activé sans décision explicite.

Les sauvegardes complètes des deux bases Supabase et des deux espaces Storage restent obligatoires avant toute opération sur les bases ou le stockage.


## État du socle de code — 23 décembre 2026

Les premiers modules purs ont été ajoutés sur la branche d'architecture :

- `supabase/functions/_shared/agent-authorization.ts` : vérification de l'état, expiration, correspondance workspace/agent/connecteur, scopes, ressources, quotas, plafonds et niveau d'autonomie.
- `supabase/functions/_shared/agent-authorization.test.ts` : scénarios de refus, lecture seule, confirmation et limites.
- `supabase/functions/_shared/agent-audit.ts` : contrat d'événement d'audit, validation structurelle et masquage de clés sensibles dans les métadonnées.
- `supabase/functions/_shared/agent-audit.test.ts` : tests du masquage et des événements incomplets.

Ces modules sont des fondations locales et déterministes. Ils ne constituent pas encore un système de connexion OAuth, un coffre de secrets, une persistance d'audit, une file d'approbation ou un connecteur opérationnel. Ils doivent être testés dans l'environnement Deno du dépôt avant toute intégration. La validation des permissions doit toujours être répétée côté serveur au moment de l'exécution.
