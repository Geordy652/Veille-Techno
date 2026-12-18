# Décisions

Chaque choix a un « parce que ». ⚠️ Les choix marqués *à confirmer* ont été faits par défaut pour toi : change-les si ta situation est différente, mais garde le « parce que ».

| Choix | Décision | Parce que |
|---|---|---|
| Langage | TypeScript sur Node.js 22 (sans compilation : `node src/index.ts`) | C'est ma stack habituelle (TypeScript, Node, Fastify), donc je sais relire et déboguer chaque ligne ; Node 22 exécute le TypeScript directement, il n'y a pas d'étape de build à maintenir. |
| Accès au modèle *(à confirmer)* | Groq, modèle ouvert `openai/gpt-oss-120b`, par une API au format « chat/completions » | Estimation : environ 60 articles par semaine, des lots de 10 → 6 appels de tri + 1 de résumé, soit environ 17 000 tokens par lancement. Avec 200 000 tokens/jour et 30 requêtes/minute, je reste très loin des limites (≈ 11 lancements possibles par jour). Pas de carte graphique dédiée supposée, donc pas de modèle local. Limites à vérifier chez le fournisseur. |
| Pour changer de fournisseur | Trois variables d'environnement (`LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY`) | Gemini et Ollama exposent le même format d'API : le code ne change pas, seul `.env` change. Le nom du modèle n'est jamais écrit en dur. |
| Format de réponse du modèle | JSON, avec un `id` par article | Le code lit des données, pas du texte à recopier. Le modèle ne manipule que des identifiants ; les titres et les liens viennent toujours de `collecte.json`. |
| Tri par lots de 10 | `TAILLE_LOT=10`, profil renvoyé avec chaque lot | Un appel par article multiplierait les requêtes (limite par minute) ; un seul gros appel ferait des réponses plus fragiles. Le profil doit accompagner chaque lot car le modèle n'a pas de mémoire entre deux appels. |
| Qui choisit les 5 | Le code (note ≥ 3, tri par note puis date, 5 au plus) | Une règle déterministe est testable et reproductible ; le modèle ne fait que noter et résumer. |
| Données envoyées | Titre + extrait de 300 caractères (pas l'article entier) | Moins de tokens, donc moins de coût et de limites atteintes ; le titre et l'extrait suffisent pour juger la pertinence d'un article. |
| Vérification des liens | Le modèle recopie le lien, le code le compare à `collecte.json` (id, lien, et liens glissés dans le texte) | Un modèle peut inventer une source ; seul le code peut le garantir. |
| Réponse invalide | Redemandée une fois, puis écartée et journalisée, sans arrêter le programme | Un seul lot raté ne doit pas faire perdre tout le digest. |
| Sources avec intérêt commercial | Gardées, mais marquées `⚠️ à recouper` dans le digest | Les annonces de version d'un éditeur restent utiles ; on ne veut juste pas les prendre pour un avis neutre. |
| Pas de mémoire ni de MCP | — | Hors périmètre de la v1 (versions 2 et 3 du TP). Conséquence : un même article peut revenir d'un lancement à l'autre tant qu'il a moins de 7 jours. |
| Limite connue | Pas de détection de doublons sémantiques (deux articles différents sur la même faille) | Seuls les liens identiques sont dédoublonnés. Piste v2 : regrouper par sujet. |
