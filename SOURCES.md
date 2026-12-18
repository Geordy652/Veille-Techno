# Mes sources

> ⚠️ **Statut de vérification.** Mon environnement ne peut pas ouvrir ces sites (accès réseau bloqué). Les adresses ci-dessous sont celles que je connais, **non vérifiées**. Pour la preuve exigée (« flux ouvert et vu répondre »), lance chez toi :
> ```
> npm run check-sources
> ```
> Le script ouvre chaque flux et affiche OK / erreur. Corrige l'adresse dans `config/sources.json` si besoin, puis coche la colonne « Vérifié ».

| Source | Famille | Adresse du flux ou de l'API | Qui écrit | Fréquence | Quelque chose à vendre ? | Vérifié |
|--------|---------|-----------------------------|-----------|-----------|--------------------------|---------|
| PostgreSQL News | Officielle | https://www.postgresql.org/news.rss | Le projet PostgreSQL | Hebdo à mensuelle | Non | ☐ |
| Node.js Blog | Officielle | https://nodejs.org/en/feed/blog.xml | OpenJS / Node.js | Plusieurs/mois | Non | ☐ |
| Fastify Releases | Officielle | https://github.com/fastify/fastify/releases.atom | Mainteneurs Fastify | Plusieurs/mois | Non | ☐ |
| React Blog | Officielle | https://react.dev/rss.xml | Équipe React (Meta) | Mensuelle | Non (écosystème Meta) | ☐ |
| TypeScript Blog | Officielle | https://devblogs.microsoft.com/typescript/feed/ | Équipe TypeScript (Microsoft) | Mensuelle | Non | ☐ |
| CERT-FR Avis | Officielle (sécurité) | https://www.cert.ssi.gouv.fr/avis/feed/ | État (ANSSI) | Quotidienne | Non | ☐ |
| Docker Blog | Officielle (éditeur) | https://www.docker.com/blog/feed/ | Docker Inc. | Hebdo | **Oui** (produits Docker) | ☐ |
| Tailwind Releases | Officielle | https://github.com/tailwindlabs/tailwindcss/releases.atom | Tailwind Labs | Mensuelle | Léger (produits payants) | ☐ |
| Simon Willison | Auteur indépendant | https://simonwillison.net/atom/everything/ | Un développeur reconnu (IA) | Quotidienne | Non | ☐ |
| Hacker News (≥ 200 points) | Communauté | https://hnrss.org/frontpage?points=200 | La communauté | Quotidienne | Non, mais bruit | ☐ |

**Lecture :** 8 sources officielles (dont Docker et Tailwind, avec un intérêt commercial léger), 1 auteur indépendant, 1 agrégateur communautaire à **recouper** (aucune de ses entrées n'est une vérité).
**Alerte (push) :** CERT-FR, car c'est la source qui couvre les alertes de sécurité de la stack.
**Fiabilité :** les sources communautaires (Hacker News) servent à découvrir, pas à conclure.
