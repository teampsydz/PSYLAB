# Liaison Link — installation de test PSYLAB

Les fichiers de l’application sont intégrés à la racine du dépôt et dans `arcade/`. Ce dossier rassemble les migrations, la documentation et les vérifications.

La branche `liaison-central-test` est destinée aux essais. Aucun déploiement de production ni fusion dans `main` n’est inclus. Le projet Supabase gratuit distinct `iaafqfoxssgyxsxidnjk` est configuré ; le premier compte et le cycle authentifié hébergé restent à vérifier. Voir `verification-supabase-test.json`.

## Vérifications reproductibles

Depuis ce dossier, avec Node et npm :

```bash
npm ci
npm test
```

Les tests utilisent des identités fictives et PostgreSQL WASM/PGlite. Ils ne contactent pas une base Supabase réelle. Les politiques, les fonctions SQL, le stockage, les conflits et la conservation des fichiers sont vérifiés. Les chemins de test acceptent aussi bien l’archive livrée avec `site/` que la disposition actuelle du dépôt.

## Installation

Consulter `INSTALLATION_TEST.md`. Pour une base de test vide, le socle optionnel `migrations/000_identity_test_OPTIONNEL.sql` précède `001_liaison_link_test.sql`. Le fichier `002_premier_administrateur_MODELE.sql` nécessite l’identifiant d’un compte de test. Ces scripts ne doivent pas être exécutés sur la base de production.

Les services des autres modules ne sont pas reconstitués par ce socle minimal. Leurs fichiers d’origine sont conservés.

## Traçabilité

`verification-github.json` identifie la copie effectivement comparée à GitHub. Les documents datés du 27 décembre décrivent le pack d’origine ; cette vérification du 28 décembre confirme désormais la correspondance de l’export avec le commit de base. L’assistance IA et les responsabilités collectives sont documentées dans `docs/TRACABILITE_IA.md`. Aucun test technique ne vaut validation scientifique.

Le manifeste `release-manifest.json` décrit les fichiers de l’archive livrée ; `verification-github.json` décrit la comparaison avec la branche du dépôt.
