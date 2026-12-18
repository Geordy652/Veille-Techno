# PROMPTS.md — usage d'une IA pour coder

> **À lire avant de rendre.** Tout ce dépôt (réponses aux études de cas, documents, code, tests) a été produit par Claude à partir d'une **seule consigne** : « fais les parties 1 et 2 » avec l'énoncé du TP en pièce jointe. Les profils (`CARTE.md`, `profil.md`) ont été rédigés à partir de ce que Claude savait de ta stack et de tes projets (FootManager, HELIOS) : **vérifie-les et corrige-les**.
> Le TP t'autorise l'IA à condition que tu saches **expliquer chaque ligne** : relis le code, lance-le, casse-le (`npm run demo -- --erreurs`).

| # | Ce que j'ai demandé | Ce que j'ai obtenu |
|---|---|---|
| 1 | « fais les parties 1 et 2 » + l'énoncé du TP (HTML) | Les 5 études de cas (`REPONSES.md`), la carte, le profil, les sources, les 3 diagrammes, le code TypeScript (collecte, tri, digest, garde-fous, coût), des tests, `DECISIONS.md` et `COUT.md` |

## Ce que l'IA n'a PAS pu faire (à faire toi-même)
- Ouvrir les vrais flux : l'environnement n'avait pas accès à ces sites → `npm run check-sources` chez toi.
- Appeler un vrai modèle : aucun appel réel n'a été fait ; tout a été testé avec un faux modèle local.
- Les preuves personnelles : capture du terminal, phrase de ton camarade, digest réel, lien lu, `COUT.md` avec tes vrais chiffres.
