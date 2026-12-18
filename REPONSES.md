# Études de cas — Binôme : David + ..............

> Les « règles du cours » sont nommées avec le vocabulaire du TP (grille de source, Hype Cycle, radar, push/pull, pièges de l'IA). Si ton cours emploie d'autres intitulés, remplace-les : le raisonnement reste valable.

---

## Cas 1 — Huit sources, lesquelles garder ?

**Ce qu'on a vu :** huit sources de qualité très inégale. Certaines sont des sources primaires (qui produit l'information : l'éditeur, le CERT), d'autres des relais, d'autres du bruit ou du contenu périmé.

**La règle du cours :** la grille de jugement d'une source — *qui écrit, de quand, a-t-il quelque chose à vendre* — plus la distinction source primaire / secondaire.

**1. Classement**

| Groupe | Source | Justification |
|---|---|---|
| Je m'y fie | **A** Notes de version PostgreSQL | Source primaire : l'éditeur lui-même, datée, versionnée. |
| Je m'y fie | **C** Bulletin CERT-FR | Organisme public sans produit à vendre, spécialisé en sécurité, publication datée. |
| Je m'y fie | **E** Vidéo Devoxx France | Retour d'expérience humain, en production, par une conférence à comité de sélection. Limite : c'est un cas unique. |
| Je recoupe | **D** « 5 meilleurs hébergeurs » sur le blog d'un hébergeur | Peut être honnête, mais l'auteur vend le produit comparé : conflit d'intérêt. |
| Je recoupe | **F** Fil Reddit « quel ORM ? » | Opinions et anecdotes : utile pour sentir les débats, pas pour décider. |
| Je recoupe | **G** Newsletter avec encart sponsorisé | Curation utile mais financée en partie par des annonceurs : on suit les liens vers les sources primaires. |
| J'écarte | **B** Post LinkedIn « 10 outils qui vont tuer React en 2027 » | Titre racoleur, prédiction non vérifiable, auteur qui cherche de l'audience. |
| J'écarte | **H** Article de 2022 « meilleur modèle d'IA pour coder » | Périmé : en IA, le classement change en quelques mois. |

**2. Mise en alerte (push) :** **C**, le CERT-FR. Une faille critique sur ta stack se traite en jours : on ne peut pas attendre d'avoir le temps de lire. Les notes de version PostgreSQL (A) pourraient aussi être poussées pour les versions de sécurité, mais le CERT couvre l'urgence de façon transversale.

**3. Deux sources pas fiables seules mais utiles :** **F** (Reddit) et **G** (newsletter). Elles servent à *découvrir* ce qui bouge et à repérer les sujets : on remonte ensuite à la source primaire pour vérifier. (**D** pourrait aussi y figurer, pour repérer les offres du marché.)

**Ce qu'il aurait fallu faire :** classer chaque source avant de s'abonner, mettre les primaires en tête, traiter les relais comme des pistes à vérifier, et jeter les sources sans date ou sans auteur identifiable.

---

## Cas 2 — Le choix de Karim

**Ce qu'on a vu :** un outil de trois semaines, version 0.3.1, porté par la hype (12 000 étoiles en 10 jours), choisi pour un produit en production, et abandonné six mois plus tard.

**La règle du cours :** le Hype Cycle, les six questions « juger soi-même », et le radar technologique (tiroirs de maturité).

**1. Position sur le Hype Cycle en mars :** au **pic des attentes exagérées**. Preuves : promesse spectaculaire (« dix fois plus rapide »), explosion des étoiles en dix jours, aucun usage en production, aucun recul.

**2. Les signaux d'alerte (et le bon signe correspondant)**

| Signal | Ce qu'un bon signe aurait été |
|---|---|
| 3 semaines d'existence, v0.3.1 | Plusieurs années d'historique, versions stables ≥ 1.0 |
| 12 000 étoiles sur 14 000 en 10 jours (attention ≠ solidité) | Croissance régulière, contributions variées |
| 1 seul mainteneur | Plusieurs mainteneurs ou une organisation derrière |
| 212 tickets ouverts / 9 fermés | Tickets traités, délai de réponse court |
| Licence « à définir » | Licence claire (MIT, Apache, PostgreSQL…) |
| Doc = un README + une vidéo | Doc complète, guide de migration, politique de versions |
| Aucun utilisateur en production cité | Retours d'expérience publics, noms d'entreprises |

**3. Tiroir du radar :** **Évaluer / Surveiller** (Assess). Ce tiroir autorise à lire, à tester dans un coin et à garder un œil dessus ; il n'autorise **pas** la production.

**4. Ce que Karim pouvait faire en une heure, sans risque :** lancer FluxDB dans un conteneur Docker jetable, charger un échantillon de ses vraies données, rejouer deux ou trois de ses requêtes critiques contre sa base actuelle, comparer les temps, noter la licence et les limites. Résultat : une note dans le radar, « à revoir dans 6 mois », et aucun impact sur le produit.

**Ce qu'il aurait fallu faire :** déplacer FluxDB dans « Évaluer », faire le test jetable, et réexaminer quand le projet aurait de l'historique.

---

## Cas 3 — Le mail que personne n'a lu

**Ce qu'on a vu :** une fin d'offre gratuite annoncée trois mois à l'avance (25 août → 28 novembre, soit environ 95 jours), un seul e-mail envoyé à une adresse que plus personne ne lit, et une bibliothèque abandonnée avec faille connue.

**La règle du cours :** les trois signaux à ne jamais rater (ici : **changement de conditions / fin d'offre** et **sécurité-maintenance d'une dépendance**), et la distinction push / pull.

**1. L'information était-elle cachée ?** Non. Elle était publique sur le blog de l'hébergeur depuis le 25 août, rappelée en septembre, relayée par la presse spécialisée. Le problème n'est pas l'accès à l'information mais l'absence de dispositif pour qu'elle *arrive* à l'équipe.

**2. Les deux signaux :**
- **La fin d'une offre / d'un service dont dépend l'équipe** (changement de prix ou de conditions).
- **La sécurité d'une dépendance** (bibliothèque non maintenue depuis 3 ans avec une faille connue).

**3. Source et mode**

| Signal | Source précise | Mode |
|---|---|---|
| Fin de l'offre gratuite | Flux RSS du blog + page de statut/annonces de l'hébergeur, et boîte mail d'équipe partagée | **Push** (une alerte datée, pas de la lecture opportuniste) |
| Dépendance vulnérable / abandonnée | Avis de sécurité GitHub / OSV, `npm audit` en CI, Dependabot, bulletins CERT-FR | **Push** (automatisé) ; revue d'état des dépendances en **pull** chaque trimestre |

**4. Lignes à ajouter au `profil.md` de l'agent de l'équipe :**

```markdown
## Dépendances critiques (à ne jamais rater)
- Hébergeur : <nom>. Toute annonce de changement d'offre, de prix, de région ou de fin de service = note 5.
- Bibliothèques de production : <liste>. Toute faille, abandon ou fin de support = note 5.
- Remonter toujours : fin de vie (EOL) d'une version que nous utilisons, avec la date.
## Alerte
- Pour ces sujets, ne pas attendre le digest hebdomadaire : signaler immédiatement.
## Contact
- Les annonces de l'hébergeur doivent aller à une adresse d'équipe partagée, pas à l'adresse d'un ancien membre.
```

**Ce qu'il aurait fallu faire :** s'abonner par flux au blog de l'hébergeur, recenser ce dont l'équipe *dépend* (et pas seulement ce qui l'intéresse), et automatiser l'audit des dépendances.

---

## Cas 4 — Trois projets, quels points vous manquent ?

**Ce qu'on a vu :** trois solutions qui marchent à petite échelle mais ne tiennent pas la charge, alors que des outils adaptés existent.

**La règle du cours :** il faut regarder au-delà de sa boîte à outils habituelle (notion 11 sur le contexte des modèles pour le cas B).

**1. Chiffrage**

| Besoin | Le problème de la solution actuelle |
|---|---|
| A — capteurs | 200 capteurs × 6 mesures/min = **1 200 requêtes/min**, soit **72 000/heure** et environ 1,7 million/jour. Chaque POST HTTP paie en-têtes et connexion pour 2 ou 3 octets utiles, et pèse sur la batterie. |
| B — assistant PDF | 500 PDF × ~10 pages × ~500 tokens ≈ **2,5 millions de tokens** : ça dépasse la fenêtre de contexte des modèles courants, et même si ça passait, on repaierait tout à chaque question. |
| C — tableau de bord | 2 000 utilisateurs ÷ 2 s = **1 000 requêtes/seconde**, soit 3,6 millions/heure, dont la plupart ramènent des données inchangées. |

**2. Outils mieux adaptés**

| Besoin | Outil | Ce qu'il change |
|---|---|---|
| A | **MQTT** (ou CoAP) | Connexion persistante, messages de quelques octets, publication/abonnement, niveaux de qualité de service ; on garde HTTP pour l'API de consultation. |
| B | **RAG** (découpage en passages, embeddings, recherche vectorielle, par exemple pgvector) | On n'envoie au modèle que les 3 à 5 passages pertinents, pas 500 PDF. |
| C | **WebSocket** ou **Server-Sent Events** | Le serveur pousse uniquement quand la donnée change, au lieu de 1 000 questions par seconde. |

**3. Connu / découvert :** à adapter à ton binôme. Pour ma part : HTTP polling et WebSocket sont des classiques ; MQTT et pgvector sont à approfondir.

**4. Cas où la solution actuelle reste le bon choix :**
- **A :** 5 capteurs qui envoient une mesure par heure : HTTP POST suffit et reste plus simple à déboguer.
- **B :** 5 PDF courts qui tiennent largement dans le contexte : coller le texte est plus simple et plus fiable qu'un pipeline RAG.
- **C :** 20 utilisateurs, ou des données qui changent une fois par minute : un polling toutes les 30 s est plus simple et passe partout (pare-feu, proxys).

---

## Cas 5 — Le digest piégé

**Ce qu'on a vu :** un digest qui a l'air propre mais contient quatre défauts classiques d'un modèle livré sans garde-fous.

**La règle du cours :** les pièges de l'IA (invention de sources, connaissances périmées, répétition, absence de recul sur la publicité).

**1. Les quatre problèmes**

| # | Item | Problème | Piège de l'IA |
|---|---|---|---|
| 1 | Item 5 | Le lien `laravel-news.exemple/laravel-9-released` **n'est pas dans la liste collectée** : le modèle l'a produit seul. | Source inventée (hallucination) |
| 2 | Item 5 | « Laravel 9 vient de sortir » : c'est une information ancienne (version sortie en 2022) présentée comme une actualité de décembre 2026. | Connaissances d'entraînement périmées présentées comme récentes |
| 3 | Items 2 et 3 | Même nouvelle (faille de la bibliothèque PDF), comptée deux fois avec des mots différents. | Doublon sémantique |
| 4 | Item 4 | Article **sponsorisé** présenté comme un fait (« est désormais le meilleur choix ») ; le modèle a perdu l'information « sponsorisé ». | Publicité présentée comme information |

*(À surveiller en plus : « trois failles » dans l'item 1 est un détail qu'on ne peut pas vérifier à partir du titre et du lien ; un modèle peut inventer un chiffre.)*

**2. Où se règle chaque problème**

| Problème | Prompt | Code | Justification |
|---|---|---|---|
| Lien inventé | un peu | **oui, surtout** | Le prompt dit « n'utilise que les liens fournis » mais rien ne garantit l'obéissance : seul le code compare chaque lien à `collecte.json`. |
| Info périmée (Laravel 9) | un peu | **les deux** | Le prompt interdit d'utiliser ses propres connaissances ; le code refuse tout item qui ne vient pas de la collecte et filtre par date (7 jours). |
| Doublon sémantique | **oui** | partiellement | Le code détecte les liens identiques, mais deux articles différents sur le même sujet demandent de regrouper par sujet : consigne dans le prompt, éventuellement un second contrôle. |
| Sponsorisé | **oui** | **oui** | Le code marque la source/l'article comme sponsorisé à la collecte (donnée), le prompt demande de ne pas le recommander ou de le signaler. |

**3. Celui qui ne se règle pas en comparant des liens :** le **sponsorisé** (et le doublon sémantique). Les liens sont tous présents dans la collecte ; il faudrait des **métadonnées** (marquage « sponsorisé » à la collecte, regroupement par sujet) que les liens seuls ne portent pas.

**4. Les trois vérifications du programme avant d'afficher le digest**
1. **Chaque lien du digest existe dans la collecte** ; sinon l'item est retiré et consigné au journal.
2. **Chaque item vient d'un article des 7 derniers jours**, avec une note d'au moins 3 ; pas de doublon de lien, et deux items sur le même sujet sont regroupés.
3. **Le format est valide** (JSON lisible, note entière de 0 à 5) et **les articles marqués sponsorisés** ne sont jamais présentés comme une recommandation ; si le modèle répond n'importe quoi, on redemande une fois, puis on écarte le lot sans planter.
