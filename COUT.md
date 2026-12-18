# Coût de mon agent de veille

> ⚠️ **Ces chiffres viennent d'un lancement SIMULÉ** (faux modèle local, tokens estimés à ~4 caractères par token). Relance `npm start` avec ta vraie clé puis `npm run cout` pour obtenir tes chiffres réels.

Dernier lancement : 2026-12-18T10:22:30.052Z — modèle `modele-simule` (http://127.0.0.1:43591/v1)

| Mesure | Valeur |
|---|---|
| Appels au modèle | 3 |
| Tokens en entrée | 2130 |
| Tokens en sortie | 427 |
| Total par lancement | 2557 |
| Tarif saisi (entrée / sortie, par million de tokens) | 0.15 / 0.6 |
| **Coût d'un lancement** | **0.0006** |
| Fréquence supposée | 10 lancements par mois (≈ tous les 3 jours) |
| **Projection sur un mois** | **0.0058** (≈ 25570 tokens) |

## Comparaison à la limite gratuite

Limites supposées (à vérifier chez le fournisseur) : 30 requêtes/minute, 1000 requêtes/jour, 200000 tokens/jour.

- Limite en tokens : 78 lancement(s) par jour avant de la dépasser.
- Limite en requêtes : 333 lancement(s) par jour.
- À 10 lancements par mois, je consomme environ 0.4 % de la limite quotidienne en moyenne.

## Une idée qui diviserait le coût par deux

Ne pas envoyer au modèle les articles que le code peut écarter seul : un pré-filtre par mots-clés du profil (et l'exclusion des sujets interdits) avant le tri retire facilement la moitié des articles, donc la moitié des tokens d'entrée du tri. Alternative : envoyer le titre et 150 caractères d'extrait au lieu de 300.
