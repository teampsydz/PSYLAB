# Organisation de l’intégration

L’intégration s’insère dans le site statique PSYLAB de l’export fourni. Elle
réutilise sa configuration Supabase et son compte ; elle n’introduit pas une
seconde inscription ni une application indépendante.

| Interface | Rôle | Fichier principal |
| --- | --- | --- |
| Psy Arcade | Entrée existante, résumé personnel et accès à la banque | `site/arcade/index.html` |
| Liaison Link | Jeu V5.3, parcours et atelier d’origine dans un lecteur plein écran | `site/arcade/liaison-link/index.html` |
| Banque de l’équipe | Catalogue central, révisions, relectures, publication et droits | `site/arcade/bank.html` |
| Profil | Identité existante avec une carte additive de progression Liaison | `site/profile.html` |

## Authentification et périmètre

`arcade-session.js` conserve la vérification de session et expose le client
Supabase au module. `ll-api.js` vérifie l’environnement de test, l’origine, le
projet exclu de production et la concordance du compte retourné par le serveur.
Les droits proviennent de `psylab_ll_roles`, jamais des métadonnées d’inscription
ou du statut professionnel éditable.

Le profil conserve son script d’origine. La carte Liaison indique les parcours
R1 terminés et les droits de ce compte. Il s’agit d’un suivi d’activité,
pas d’une certification de compétence clinique.

## Moteur conservé

Le contenu original complet de `Liaison_Link_V5_3.html` est encodé dans le
lecteur, avec une empreinte vérifiée. Le parent prépare la session et la
sauvegarde avant d’initialiser les quatre scripts d’origine. Le pont
`scoped-storage.js` isole les clés de stockage et relaie les exports explicites.
Aucun jeton de session n’est injecté dans le contexte du jeu.

Les douze missions de référence demeurent dans le corpus d’origine. Les
missions centrales publiées sont ajoutées au catalogue du moteur avancé avec
un identifiant comprenant leur révision ; le corpus initial n’est pas réécrit.
Les missions de la banque ne sont pas automatiquement transformées en
chapitres du compagnonnage R1, dont la structure est conservée.

Les contrôles d’atelier du moteur autonome restent utilisables par les
rédacteurs. Leur publication locale conserve sa portée locale. Le partage et
les décisions collectives passent par la banque authentifiée. Côté résident,
les entrées de rédaction sont masquées lorsque la banque est active ; les
droits de serveur restent contrôlés même si l’interface est contournée.

La banque résident présente un aperçu sans afficher les corrections avant le
jeu. L’équipe habilitée peut consulter les pièces, les dialogues, les
interventions, les justifications et les références pour sa relecture.

## Données de Liaison Link

| Table ajoutée | Fonction |
| --- | --- |
| `psylab_ll_environment` | Marqueur explicite du contexte de test et version de l’intégration |
| `psylab_ll_roles` | Droits attribués à des comptes identifiés |
| `psylab_ll_progress` | Sauvegardes personnelles avec version serveur |
| `psylab_ll_missions` | Propriétaire, état et révision courante d’une mission |
| `psylab_ll_revisions` | Contenu complet et métadonnées de chaque révision, conservés sans modification par l’application |
| `psylab_ll_reviews` | Compte rendu, décision, attestation et compte du relecteur |
| `psylab_ll_events` | Journal des opérations éditoriales et des changements de droits |

Les écritures se font par fonctions SQL contrôlées ; les clients de l’application
n’ont pas de droit direct de modification de ces tables. Les politiques de
lecture autorisent les résidents à consulter les missions publiées et leur
progression propre. Les comptes enseignants n’obtiennent pas l’accès aux avis
ou notes personnels des autres résidents. Un opérateur administrant directement
la base reste dans un autre périmètre de privilèges que l’application.

Le cycle éditorial est : brouillon, relecture, corrections éventuelles,
validation déclarée de la révision, puis publication. Une modification produit
une nouvelle révision, retire la publication et impose une nouvelle relecture.
Les anciennes versions et les anciennes décisions restent dans la base.

Le rédacteur ou un administrateur peut créer une révision. La relecture exige
le droit `reviewer` et un compte différent du propriétaire et du rédacteur de
la révision. La publication requiert une validation de la révision courante et
le droit `publisher` ou `admin`. Les fonctions prennent une révision attendue
pour refuser une modification basée sur une version périmée.

## Progression et conflits

`ll-sync.js` restaure les données du compte avant le montage du jeu. Les
modifications locales forment une file persistante, envoyée avec une version
attendue. Une réponse perdue peut être rejouée sans multiplier les versions
identiques. Une modification plus récente n’est pas écrasée silencieusement.

En cas de conflit, le choix est explicite. Reprendre la version du serveur
conserve auparavant une copie locale de secours. Un export permet aussi de
garder la copie locale. Aucune fusion clinique automatique de textes libres
n’est effectuée.

Une prévisualisation enseignante utilise une copie en mémoire des sauvegardes
et ne transmet pas de progression. La fermeture de session ferme le contrôleur
de synchronisation et démonte le jeu du compte précédent.

## Bornes de cette version

La banque affiche jusqu’à 500 missions à la fois, sans édition collaborative
simultanée ni pagination avancée. Les brouillons locaux peuvent être exportés
par l’atelier d’origine, mais ne sont pas synchronisés automatiquement comme
une banque collective. Aucun export global de sauvegarde serveur ni outil de
restauration administrateur n’est ajouté : la sauvegarde de la base de test
reste à organiser avec les outils du projet.

Les droits et déclarations sont traçables, sans vérifier à eux seuls l’identité
professionnelle du titulaire. Aucune expertise clinique nouvelle, calibration
des difficultés ou validation de protocole de recherche n’est revendiquée.
