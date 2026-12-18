# Agent de veille — version 1

Collecte des flux RSS/Atom, fait noter les articles par un modèle selon `profil.md`, résume les meilleurs, **vérifie tout par du code**, puis écrit `digests/digest-AAAA-MM-JJ.md`.

```
profil.md + config/sources.json → collecte (code) → tri (modèle) → sélection (code) → résumé (modèle) → garde-fous (code) → digest
```

## Installation
```bash
npm install
cp .env.example .env        # puis colle ta clé dans .env (ignoré par Git)
npm run check-sources       # étape 3 : ouvre chaque flux, doit afficher ≥ 5 OK
```

## Étape par étape
| Étape | Commande | Produit |
|---|---|---|
| 4 — collecte (aucun modèle) | `npm start -- collecte` | `data/collecte.json` + résumé dans le terminal |
| 5 — premier appel au modèle | `npm start -- test-modele` | la réponse du modèle + les tokens |
| 6 à 8 — tout l'agent | `npm start` | `data/tri.json`, `digests/digest-….md`, `data/journal.log` |
| 8 — tester les garde-fous | `INJECTER_ERREURS=1 npm start` | un journal où chaque garde-fou s'est déclenché |
| 9 — coût | `npm run cout` | `COUT.md` avec tes chiffres réels |

## Sans réseau ni clé
```bash
npm test                    # 7 tests unitaires
npm run demo                # agent complet contre un faux modèle et de faux flux (écrit dans demo-sortie/)
npm run demo -- --erreurs   # idem, avec des erreurs provoquées
```

## Fichiers
`REPONSES.md` · `CARTE.md` · `profil.md` · `diagrammes/` · `SOURCES.md` · `config/sources.json` · `src/` · `COUT.md` · `DECISIONS.md` · `PROMPTS.md`

> `demo-sortie/` et `COUT.md` contiennent des chiffres **simulés** : remplace-les par ton vrai lancement avant de rendre.
