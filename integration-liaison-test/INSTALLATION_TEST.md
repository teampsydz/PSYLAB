# PSYLAB · installer Liaison Link dans une copie de test

Version d’intégration 0.2.0 — 27 décembre 2026.

Mise à jour du 28 décembre 2026 : la branche GitHub `liaison-central-test`
et son aperçu https://liaison-central-test.psylab.pages.dev/ existent. Le projet
Supabase distinct **PSYLAB — Test** (`iaafqfoxssgyxsxidnjk`) est créé sur le plan
Free, ses migrations `000` et `001` sont installées et la clé publique est
renseignée. Les retours de connexion visent uniquement cet aperçu.

**Pour cette installation existante, ne pas relancer les migrations : commencer
à l’étape 5, avec la création de comptes de test.** Le premier administrateur
n’est pas encore attribué. Les étapes 1 à 4 ci-dessous servent à reproduire
l’installation sur un nouveau projet séparé. La production reste intacte.

## 1. Préparer les deux espaces de test

Il faut une branche GitHub différente de `main` pour les fichiers et un projet
Supabase différent pour les comptes et les données. Une branche de test reliée
à la base de production ne suffit pas à isoler les données.

Dans le dépôt PSYLAB, créer une branche appelée, par exemple,
`liaison-central-test`, à partir de la branche correspondant à l’export fourni.
Si le dépôt a de nouveau changé depuis cet export, comparer les différences
avant de remplacer des fichiers : le ZIP fourni ne contient pas de SHA de
commit permettant d’affirmer qu’il correspond encore au dernier `main` distant.

Sur cette branche de test, copier **le contenu de `site/` à la racine du site**.
L’objectif est de retrouver `index.html`, `psylab-config.js`, `arcade/` et
`courses/` au même endroit qu’actuellement. Ne pas mettre tout le ZIP dans une
page et ne pas placer un second dossier `site/` autour de l’accueil existant.

Avec l’interface GitHub, sélectionner d’abord cette branche, puis utiliser
« Add file / Upload files ». Si un lot est refusé, procéder dossier par dossier,
toujours sur la même branche. Avec un outil Git local, les mêmes fichiers peuvent
être copiés dans le dossier du dépôt puis enregistrés sur cette branche.

Les documents, migrations et tests peuvent être conservés dans le dépôt en
dehors des fichiers publiés. Seul `site/` représente le dossier web livré.

Dans Supabase, créer un projet destiné aux essais, avec des comptes de test.
Ne pas y transférer des données de patients ou des progressions réelles. La
disponibilité d’un projet sans facturation dépend de votre compte ; aucun
abonnement ou service d’IA payant n’est nécessaire dans le code livré.

## 2. Choisir le socle de la base de test

| Situation de la nouvelle base | Action |
| --- | --- |
| Vous disposez déjà d’une copie vérifiée du schéma PSYLAB, sans les données de production | Garder ce schéma et passer à la migration `001` |
| La base de test est vide et vous voulez commencer par connexion/profil/Liaison Link | Exécuter le socle optionnel `000`, puis `001` |
| Vous voulez tester aussi les classements, les photos et les sauvegardes des autres Labs sur le serveur | Reprendre leur schéma, leurs RPC et leurs règles Storage depuis le backend PSYLAB d’origine ; ils ne figurent pas dans l’export frontend fourni |

Le fichier `000_identity_test_OPTIONNEL.sql` crée seulement le contrat minimal
attendu par l’accueil et le profil : `profiles`, lecture de `course_progress` et
création du profil à l’inscription. Il protège ces lignes par compte. Il ne
reconstitue pas les services des autres modules et ne crée pas le bucket des
photos. Il refuse une base où ces tables existent déjà.

Pour une nouvelle base vide, ouvrir son **SQL Editor**, vérifier le nom du
projet affiché et exécuter les scripts dans cet ordre :

1. `migrations/000_identity_test_OPTIONNEL.sql`, seulement pour le cas décrit.
2. `migrations/001_liaison_link_test.sql`.

La migration `001` ajoute uniquement les tables et fonctions de Liaison Link.
Elle ne remplace ni les profils ni les progressions des autres modules. Elle
s’exécute dans une transaction et ne doit pas être relancée pour réinitialiser
une installation : elle ne contient volontairement aucun effacement d’audit.

## 3. Renseigner la connexion de cette branche

Dans les paramètres du projet Supabase de test, relever son URL publique et sa
clé publique `anon` ou `publishable`. Dans le fichier **`site/psylab-config.js`**
de la livraison — qui devient `psylab-config.js` à la racine du dépôt — renseigner :

```js
window.PSYLAB_CONFIG = {
  platformName: 'PSYLAB — Test',
  environment: 'test',
  url: 'https://REFERENCE-DU-PROJET-DE-TEST.supabase.co',
  anonKey: 'CLE-PUBLIQUE-DU-PROJET-DE-TEST'
};
window.BIPOLARLAB_CONFIG = window.PSYLAB_CONFIG;
```

La clé publique est prévue pour ce client navigateur ; aucune clé secrète ou
`service_role` ne doit y être placée. La protection des données repose aussi sur
les autorisations et les politiques SQL installées, pas sur le fait de cacher
cette clé. Voir les sources officielles en fin de guide.

Le fichier `arcade/ll-config.js` active progressivement l’intégration :

- `enabled: true` active la banque et les raccordements centraux.
- `syncProgress: true` active la restauration et les envois de progression du jeu.
- `syncProgress: false` permet un essai de la banque avec sauvegarde du jeu locale.
- `enabled: false` garde le parcours de référence et ses sauvegardes locales,
  avec la banque centrale désactivée.

Les adresses locales et les sous-domaines de prévisualisation
`*.psylab.pages.dev` sont acceptés par défaut. Si vous utilisez un autre domaine
de test, saisir son **origine exacte** dans `allowedOrigins`, par exemple :

```js
allowedOrigins: ['https://MON-PROJET-DE-TEST.pages.dev']
```

Utiliser l’adresse réellement retournée par Cloudflare, sans chemin ni barre
finale. Garder `environment: 'test'`. Le domaine de production est exclu par
défaut, et la référence du projet Supabase de production connue dans l’export
est explicitement bloquée par l’adaptateur.

## 4. Ouvrir la prévisualisation Cloudflare

Dans Cloudflare Pages, conserver la branche de production actuelle. Ouvrir le
déploiement **Preview** de la branche `liaison-central-test`. S’il n’apparaît pas,
vérifier que les déploiements de prévisualisation sont autorisés pour cette
branche. Ne pas fusionner dans `main` et ne pas modifier le déploiement de
production pour effectuer cet essai.

Pour un site statique dont le contenu a été placé à la racine du dépôt, les
paramètres visibles sur la capture fournie étaient : commande `exit 0`, dossier
de sortie `.`. Cette livraison n’ajoute pas de compilation frontend. Conserver
une configuration cohérente avec l’endroit où `index.html` a été copié.

Cloudflare peut fournir une adresse avec un identifiant de déploiement ou un
alias de branche. Relever cette adresse effective ; l’alias vérifié pour cette installation est
`https://liaison-central-test.psylab.pages.dev/`.

Dans **Authentication / URL Configuration** du projet Supabase de test,
renseigner l’URL du site de test et autoriser l’URL de retour utilisée par
l’accueil, avec `/index.html`. Si vous utilisez aussi un serveur local,
autoriser séparément son origine et son chemin de retour. La connexion par
e-mail doit utiliser les paramètres de confirmation et d’envoi disponibles
dans votre projet. Ne pas réutiliser les sessions de production.

## 5. Créer les comptes et le premier administrateur

Créer vos comptes de test par l’accueil PSYLAB ou les outils Auth du projet de
test, puis compléter leur profil. Un statut « Assistant » ou « Professeur » dans
le profil n’accorde aucun droit dans Liaison Link.

Dans les utilisateurs Auth de Supabase, copier l’UUID du compte choisi pour
administrer cet essai. Dans `002_premier_administrateur_MODELE.sql`, remplacer
**uniquement l’UUID nul de la déclaration `target_user`** par cet UUID réel de
test, puis exécuter ce script dans le SQL Editor du projet de test. Le script
refuse son UUID par défaut et refuse de créer un second premier administrateur.

Ouvrir ensuite **Psy Arcade → Banque de l’équipe → Gérer les droits** avec ce
compte. Attribuer les droits nécessaires aux comptes identifiés :

| Droit | Usage |
| --- | --- |
| Rédaction | Créer/importer et modifier ses brouillons, soumettre une révision |
| Relecture scientifique | Consigner une relecture argumentée et une attestation pour une révision |
| Publication | Publier une révision validée ou retirer sa publication |
| Administration | Gérer les droits et intervenir sur les brouillons/publications |

L’administration n’inclut pas automatiquement le droit de relecture
scientifique. Le compte du relecteur doit être distinct de celui du propriétaire
de la mission et de celui qui a rédigé la révision. L’équipe reste responsable
de vérifier l’identité, les qualifications et l’indépendance des personnes : le
logiciel contrôle les comptes et les droits, pas leurs diplômes.

## 6. Effectuer le premier essai collectif

1. Avec un compte de rédaction, ouvrir l’atelier d’origine, adapter une mission
   de référence, renseigner objectifs, contribution et assistance IA, puis
   enregistrer le brouillon local.
2. Utiliser **Partager ce brouillon**. La mission devient un brouillon central,
   distinct de toute publication locale éventuelle.
3. Dans la banque, ouvrir son dossier et choisir **Soumettre à relecture**.
4. Avec un autre compte habilité, lire le dossier, les références et les
   corrections, puis demander des corrections ou consigner la relecture.
5. En cas de correction, revenir à **Modifier dans l’atelier**, créer la nouvelle
   révision et la soumettre à nouveau. Les anciennes relectures sont conservées
   mais ne valident pas cette nouvelle révision.
6. Après une véritable relecture scientifique, un compte habilité peut publier
   cette révision. Une attestation fictive ne doit servir qu’aux essais
   informatiques, sur du matériel explicitement identifié comme tel.
7. Avec un compte résident, vérifier l’apparition de la mission publiée, son
   ouverture dans le jeu, l’enregistrement de la progression et sa reprise.
8. Sur un deuxième appareil réel, se connecter avec le même compte de test et
   vérifier la restauration. Ce dernier contrôle distant reste à effectuer.

Le bouton **Préparer les 12 références en brouillons** importe les missions
fournies comme nouveaux brouillons à relire. Il n’est pas nécessaire pour jouer
au parcours d’origine. L’import n’est pas dédoublonné : l’utiliser une fois pour
constituer cette première banque, et éviter de le relancer sur le même corpus.

## 7. Comprendre la sauvegarde

La progression est isolée par identifiant PSYLAB. Les trois sauvegardes du jeu
sont synchronisées ; la banque éditoriale locale n’est pas envoyée en bloc.
Chaque mission passe au serveur par l’action explicite de partage.

Une interruption après chargement conserve les changements locaux en attente.
Le statut indique la synchronisation. Si deux appareils ont des versions
différentes, **Comparer les versions** permet d’exporter la copie locale et de
choisir explicitement la sauvegarde à reprendre. Ne pas fermer immédiatement
la page avant la confirmation si l’on veut vérifier un envoi immédiat.

Une révision centrale reçoit son propre identifiant de jeu. Une réussite sur
une ancienne révision ne doit pas apparaître comme une réussite sur le contenu
révisé. La modification d’une mission publiée la retire du catalogue central
jusqu’à une nouvelle relecture/publication.

## Si quelque chose ne s’ouvre pas

| Observation | Vérification ciblée |
| --- | --- |
| La connexion est indisponible | URL et clé publiques du projet de test dans `psylab-config.js`, chargement du SDK Supabase |
| La banque attend sa configuration | Migration `001`, environnement `test`, domaine autorisé et session active |
| Les outils enseignants sont absents | Droits enregistrés dans la banque ; un statut de profil ne suffit pas |
| La soumission à relecture échoue | Champs de gabarit encore à rédiger, objectifs, déclaration IA et révision courante |
| La publication est refusée | Relecture de cette révision, attestation, compte distinct et droit de publication |
| Un classement ou une photo d’un autre module échoue dans une base neuve | Services du backend d’origine absents du socle optionnel ; ne pas remplacer leurs RPC par des simulations |

## Sources techniques consultées

- Supabase, gestion des données utilisateurs et profils :
  https://supabase.com/docs/guides/auth/managing-user-data
- Supabase, politiques de sécurité par ligne :
  https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase, fonctions PostgreSQL :
  https://supabase.com/docs/guides/database/functions
- Supabase, URL de redirection :
  https://supabase.com/docs/guides/auth/redirect-urls
- Cloudflare, prévisualisations séparées de la production :
  https://developers.cloudflare.com/pages/configuration/preview-deployments/

Consultation : 27 décembre 2026. Les résultats propres à cette livraison sont
consignés dans `RAPPORT_TESTS.md` et les fichiers `tests/*-results.json`.
