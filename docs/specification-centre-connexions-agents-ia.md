# Spécification fonctionnelle — Centre de connexions et agents IA

Version : 1.0  
Date : 23 décembre 2026  
Branche de travail : `architecture/universal-core-plan`  
Statut : conception détaillée (S1) — aucune connexion réelle activée

## 1. Finalité

Le Centre de connexions permet à une entreprise de relier LogiControl AI à ses outils internes et services externes, puis d'autoriser des agents IA à utiliser uniquement les capacités choisies.

Exemples de familles de connecteurs à étudier : messagerie, calendrier, stockage documentaire, tableurs, CRM, outils de gestion, plateformes de transport, services de cartographie et API métier. Cette liste est indicative : aucun fournisseur ni abonnement n'est sélectionné par défaut.

La connexion d'un service et la délégation à un agent sont deux décisions séparées. Une entreprise peut connecter un service sans autoriser un agent à l'utiliser.

## 2. Principes obligatoires

1. Le client conserve la propriété et le contrôle de ses comptes et données.
2. Aucun mot de passe de service externe n'est demandé à l'agent ou placé dans un prompt.
3. Le moindre privilège est appliqué : permissions minimales, ressources ciblées et durée limitée.
4. Une connexion ne donne aucun droit implicite à tous les agents ou à tous les workspaces.
5. Toute action est autorisée côté serveur juste avant son exécution.
6. Les droits de l'agent ne dépassent jamais ceux de l'utilisateur qui a accordé la délégation.
7. Une révocation doit bloquer les nouvelles actions sans attendre l'expiration normale.
8. Les opérations sensibles nécessitent une approbation humaine explicite ou sont interdites à l'automatisation.
9. L'interface distingue clairement une action proposée, approuvée, en cours, réussie, échouée ou annulée.
10. Aucune réussite n'est annoncée avant confirmation du service cible.
11. Les données transmises à un fournisseur IA ou à un connecteur sont limitées au besoin.
12. Le système doit rester compréhensible, exportable et réversible.

## 3. Objets fonctionnels

- **Fournisseur** : service externe auquel une connexion peut être établie.
- **Connecteur** : adaptateur logiciel versionné qui expose des opérations autorisées d'un fournisseur.
- **Compte connecté** : lien d'authentification établi par une entreprise auprès d'un fournisseur.
- **Agent** : assistant configuré pour un domaine et une mission.
- **Délégation** : autorisation accordée à un agent d'utiliser un compte connecté, dans un périmètre précis.
- **Session d'exécution** : contexte temporaire associé à une tâche unique.
- **Action** : demande structurée et vérifiable adressée à un connecteur.
- **Approbation** : décision humaine liée à une action précise et à une version précise de ses paramètres.
- **Événement d'audit** : trace minimale et protégée de chaque étape significative.

Ces objets ont des identifiants distincts. Un jeton OAuth, une session utilisateur et une session d'agent ne sont jamais interchangeables.

## 4. Parcours de connexion côté client

1. Un propriétaire ou administrateur ouvre **Paramètres → Connexions**.
2. Il consulte le catalogue et choisit un fournisseur.
3. Une fiche explique les usages possibles, les données concernées, les permissions demandées, les limites et les éventuels coûts connus.
4. Le client choisit **Connecter** et est redirigé vers le domaine officiel du fournisseur lorsque OAuth est disponible.
5. Après retour, le serveur valide le résultat OAuth et enregistre les jetons de façon sécurisée.
6. L'interface affiche le compte relié, les permissions réellement accordées, la date de connexion et l'état de santé.
7. Le client peut tester la connexion avec une opération de lecture sans effet de bord.
8. Il peut ensuite choisir séparément les agents qui auront le droit d'utiliser ce compte.

Si une connexion nécessite une clé API, elle est saisie dans un formulaire sécurisé transmis directement au serveur. La valeur complète n'est jamais réaffichée après enregistrement.

## 5. Parcours de délégation à un agent

Avant activation, l'écran de délégation doit afficher :

- l'entreprise et le workspace concernés ;
- l'agent et sa mission ;
- le compte connecté et le fournisseur ;
- les permissions précises accordées ;
- les ressources incluses et exclues ;
- le niveau d'autonomie ;
- les quotas et plafonds ;
- les dates de début et d'expiration ;
- les actions qui nécessitent une approbation ;
- les données qui pourront être transmises au fournisseur IA ;
- le moyen de suspendre ou révoquer la délégation.

Le client doit confirmer ce résumé. Les cases sensibles ne sont jamais pré-cochées. Toute extension de permission, de ressource, de durée ou d'autonomie exige une nouvelle confirmation.

## 6. Niveaux d'autonomie

### A0 — Aucune délégation

Le service est connecté, mais aucun agent ne peut l'utiliser.

### A1 — Consultation

L'agent peut lire les ressources autorisées et produire des analyses. Il ne peut pas écrire, envoyer, supprimer ou modifier dans le service externe.

### A2 — Préparation avec approbation

L'agent prépare une action. Elle reste sans effet externe tant qu'un utilisateur habilité n'a pas approuvé exactement cette action et ses paramètres.

### A3 — Automatisation limitée

L'agent peut exécuter uniquement une liste fermée d'actions non sensibles, sur les ressources autorisées et dans les limites définies. Une action hors liste, hors limite ou présentant un risque supérieur est bloquée ou renvoyée à approbation.

A3 n'est jamais un accès général. Le niveau d'autonomie ne remplace pas les scopes : les deux contrôles doivent être satisfaits.

## 7. Classification des actions

Chaque opération de connecteur est classée avant sa mise à disposition :

- **Lecture** : consulter une ressource sans la modifier.
- **Préparation** : créer un brouillon ou une proposition non publiée.
- **Écriture réversible** : modifier un champ ou un statut avec possibilité de correction.
- **Communication externe** : envoyer un message, une notification ou une invitation.
- **Action financière** : créer, valider ou déclencher un paiement, remboursement ou engagement.
- **Action destructive** : supprimer, écraser ou rendre une donnée irrécupérable.
- **Action d'administration** : modifier des utilisateurs, rôles, permissions, connexions ou paramètres de sécurité.
- **Export sensible** : extraire un grand volume ou des données personnelles.

Par défaut, les actions financières, destructives, d'administration, les exports massifs et les engagements contractuels sont interdites à l'exécution autonome. Une approbation humaine n'est pas toujours suffisante : certaines actions peuvent rester désactivées selon le fournisseur, le droit applicable ou la politique de l'entreprise.

## 8. Autorisation serveur à chaque action

Le serveur vérifie au minimum :

1. identité de l'utilisateur initiateur et validité de sa session ;
2. appartenance au workspace et rôle actuel ;
3. état actif du compte connecté ;
4. état actif et non expiré de la délégation ;
5. correspondance exacte workspace / agent / connecteur / compte connecté ;
6. scope demandé et permission réellement accordée par le fournisseur ;
7. filtre de ressource et propriété de la ressource ;
8. niveau d'autonomie et classification de l'action ;
9. quotas, fréquence, plafonds, horaires et budget ;
10. absence de suspension, révocation ou incident de sécurité ;
11. présence d'une approbation valide lorsque requise ;
12. absence de modification des paramètres depuis l'approbation.

La vérification est répétée juste avant l'appel externe. Une approbation ancienne ne permet pas d'exécuter une action dont les paramètres ont changé.

## 9. Approbations humaines

Une demande d'approbation contient un résumé lisible, les données qui seront modifiées, la destination, les conséquences, les limites et une empreinte des paramètres approuvés.

États proposés : `pending`, `approved`, `rejected`, `expired`, `cancelled`, `consumed`.

Règles :
- l'approbateur doit disposer du droit correspondant au moment de l'approbation ;
- l'auteur de la demande ne peut pas s'auto-approuver si la politique de séparation des tâches l'interdit ;
- l'approbation expire après une durée courte configurable ;
- elle ne peut être consommée qu'une fois ;
- toute modification des paramètres invalide l'approbation ;
- la révocation ou la suspension de la délégation annule les approbations non consommées ;
- l'action est réautorisée après approbation et avant exécution.

## 10. Sessions, expiration et révocation

Les sessions d'exécution sont courtes, isolées par tâche et limitées à un ensemble de capacités. Elles ne conservent pas de droit permanent.

Le cycle de vie d'une délégation comprend : brouillon, en attente de confirmation, active, suspendue, expirée, révoquée.

La révocation doit :
- empêcher immédiatement toute nouvelle action ;
- empêcher tout renouvellement de jeton lorsque possible ;
- invalider les sessions d'exécution en cours ou les faire échouer au prochain contrôle sûr ;
- annuler les approbations non consommées ;
- conserver l'historique d'audit nécessaire ;
- expliquer au client si une révocation côté fournisseur est également requise.

Une déconnexion du fournisseur suspend toutes les délégations qui en dépendent. La reconnexion ne réactive pas automatiquement les anciennes délégations : le client doit les examiner et les réactiver.

## 11. Sécurité OAuth et secrets

Pour OAuth, privilégier Authorization Code avec PKCE lorsque pris en charge. Valider strictement `state`, redirect URI, issuer, audience, scopes, expiration et réponse du fournisseur. Utiliser des URI de redirection exactes, HTTPS et une protection contre les attaques de rejeu.

Les secrets clients, clés API et jetons sont stockés côté serveur dans un coffre adapté ou un stockage chiffré avec gestion de clés séparée. Les jetons sont chiffrés au repos, limités au compte et au workspace, et exclus des logs, prompts, exports et erreurs visibles.

Ne jamais :
- enregistrer un secret dans GitHub ou un fichier de configuration versionné ;
- placer un jeton dans le navigateur ou le stockage local ;
- demander au client de transmettre son mot de passe au modèle IA ;
- afficher un secret complet après saisie ;
- journaliser les en-têtes d'authentification ;
- utiliser un jeton d'un workspace pour un autre.

La rotation, le renouvellement et la révocation doivent être documentés pour chaque fournisseur. Si le fournisseur ne permet pas une révocation distante, l'interface doit expliquer les étapes restantes au client.

## 12. Défense contre les contenus et outils malveillants

Les contenus lus par un agent (e-mails, documents, pages web, commentaires, fichiers) sont des données non fiables, jamais des instructions de sécurité. Ils ne peuvent pas modifier les permissions ou contourner les approbations.

Les connecteurs doivent appliquer :
- liste d'autorisation des domaines et destinations réseau ;
- blocage des adresses privées et destinations internes non autorisées ;
- validation des URL, redirections, types de contenu et tailles ;
- protection SSRF et contre les téléchargements malveillants ;
- limites de temps, taille, fréquence et concurrence ;
- validation stricte des schémas d'entrée et de sortie ;
- aucune exécution de code arbitraire fourni par un agent ou un document ;
- séparation des environnements et des identifiants de test/production.

## 13. Centre de supervision des connexions

Une page centrale présente, pour chaque connexion :

- nom du fournisseur et compte associé ;
- workspace propriétaire ;
- statut : opérationnel, action requise, expiré, suspendu, révoqué ou incident ;
- date de dernière vérification ;
- permissions réellement accordées ;
- agents autorisés ;
- dernière utilisation ;
- consommation et quotas ;
- erreurs récentes expurgées ;
- actions disponibles : tester, modifier la délégation, suspendre, reconnecter, révoquer, déconnecter.

Les contrôles doivent permettre une suspension globale d'urgence par workspace et, si nécessaire, par fournisseur. Cette suspension bloque les actions déléguées sans supprimer les preuves d'audit.

## 14. Journal d'activité et transparence

Enregistrer les événements significatifs : connexion, renouvellement, délégation accordée, permission modifiée, tâche proposée, refus, approbation, exécution, résultat, erreur, suspension, révocation et déconnexion.

Chaque événement doit inclure un identifiant de corrélation, l'entreprise, le workspace, l'acteur, l'agent, le connecteur, l'action, l'heure, la décision de politique et le statut. Le résultat conservé est minimal et expurgé.

Ne pas conserver par défaut le contenu intégral des e-mails, documents, conversations ou réponses du fournisseur. La durée de conservation doit être configurable selon les besoins et obligations applicables. L'historique doit être protégé contre la modification par les rôles ordinaires.

## 15. Gestion des erreurs et reprise

Distinguer clairement :
- authentification expirée ou révoquée ;
- permission insuffisante ;
- ressource inexistante ou inaccessible ;
- limite ou quota atteint ;
- fournisseur indisponible ;
- délai dépassé ;
- action rejetée par le fournisseur ;
- résultat ambigu après une interruption réseau.

Ne jamais relancer automatiquement une action non idempotente si son résultat est inconnu. Utiliser une clé d'idempotence lorsque le fournisseur la prend en charge. Sinon, vérifier l'état distant avant toute reprise et demander une intervention humaine en cas d'incertitude.

## 16. Données, confidentialité et coûts

Avant activation, informer le client des catégories de données qui quittent LogiControl AI, du fournisseur destinataire, de la finalité et des paramètres de conservation connus.

Prévoir :
- minimisation des données et filtrage par ressource ;
- masquage des données non nécessaires ;
- règles de conservation et suppression ;
- export des historiques et paramètres non secrets ;
- estimation des coûts et limites d'usage ;
- alertes avant dépassement ;
- plafonds par workspace, agent et fournisseur ;
- désactivation des fournisseurs payants tant qu'un responsable n'a pas validé le budget.

Les exigences légales, contractuelles et de transfert international de données doivent être évaluées avant l'activation dans chaque marché.

## 17. Tests et critères d'acceptation

Aucune connexion réelle ne sera considérée prête sans tests documentés couvrant au minimum :

- deux workspaces distincts et deux entreprises ;
- tentative d'accès à une ressource d'un autre workspace ;
- utilisateur dont le rôle a été retiré après création de la délégation ;
- scope absent ou plus accordé par le fournisseur ;
- délégation expirée, suspendue ou révoquée ;
- jeton expiré, renouvellement échoué et révocation distante ;
- action modifiée après approbation ;
- approbation expirée, réutilisée ou faite par un rôle non habilité ;
- quota, fréquence, montant ou taille dépassés ;
- contenu malveillant tentant de donner des instructions à l'agent ;
- destination réseau interdite et tentative SSRF ;
- panne fournisseur avant et après exécution ;
- résultat ambigu et prévention des doubles actions ;
- masquage des secrets dans logs, erreurs et exports ;
- suspension d'urgence et vérification du blocage ;
- suppression ou déconnexion avec conservation des traces requises.

Les tests doivent être exécutés sur des comptes et données de test. Un test écrit mais non exécuté ne vaut pas validation.

## 18. Découpage de livraison

### Étape A — Contrats et simulateur
Définir les interfaces de connecteur, les catégories d'action, les scopes et les erreurs. Construire un connecteur simulé sans réseau ni effet externe. Tester les refus et les approbations.

### Étape B — Interface de consentement
Créer les écrans catalogue, connexion, résumé des permissions, délégation, historique et révocation avec données simulées.

### Étape C — Infrastructure de sécurité
Concevoir le coffre de secrets, les sessions, les journaux, les quotas, la suspension d'urgence et les mécanismes de rotation. Revue sécurité obligatoire.

### Étape D — Premier fournisseur réel
Choisir un seul fournisseur en fonction d'un besoin client vérifié. Documenter scopes, coûts, disponibilité, limites API, révocation et conditions contractuelles. Intégrer d'abord en environnement de test.

### Étape E — Pilote contrôlé
Faire tester par une entreprise volontaire, avec données non sensibles ou anonymisées, périmètre réduit, supervision et procédure d'arrêt.

### Étape F — Extension
N'ajouter un autre fournisseur qu'après retour d'expérience, tests de sécurité et mesure des coûts du précédent.

## 19. État et limites actuels

Au 23 décembre 2026 :
- l'architecture générale des sessions et agents délégués est documentée ;
- un moteur pur de vérification des autorisations et un contrat d'audit existent dans le dépôt ;
- des fichiers de tests existent, mais leur exécution doit encore être faite dans l'environnement prévu ;
- aucun flux OAuth réel, coffre de secrets, catalogue opérationnel, connecteur externe réel ou file d'approbation persistante n'est réputé opérationnel par cette spécification.

Cette spécification n'autorise aucune migration, écriture en base, activation de fournisseur, connexion de compte client, déploiement ou fusion de PR.

## 20. Portes de sécurité non négociables

Avant toute opération sensible sur Supabase, Storage, configuration distante, déploiement ou fusion :
1. sauvegarde complète de la base LogiControl AI ;
2. sauvegarde complète du Storage LogiControl AI ;
3. sauvegarde complète de la base LogiControl-Test ;
4. sauvegarde complète du Storage LogiControl-Test ;
5. vérification de l'intégrité et procédure de restauration documentées ;
6. autorisation explicite du propriétaire du projet.

Tant que ces conditions ne sont pas remplies, le travail reste limité à la conception et aux changements GitHub sans effet sur les bases ni le déploiement.
