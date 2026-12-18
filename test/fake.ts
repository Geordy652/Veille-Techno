import { createServer, type Server } from 'node:http';

/** Faux modèle + faux flux RSS locaux : permet de tester tout l'agent sans réseau ni clé. */

const jours = (n: number) => new Date(Date.now() - n * 24 * 3600 * 1000).toUTCString();

export function rss(items: { titre: string; lien: string; jours: number; texte: string }[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Flux de test</title>${items
    .map(
      (i) =>
        `<item><title>${i.titre}</title><link>${i.lien}</link><pubDate>${jours(i.jours)}</pubDate><description><![CDATA[<p>${i.texte}</p>]]></description></item>`,
    )
    .join('')}</channel></rss>`;
}

export const FLUX: Record<string, string> = {
  '/postgres.xml': rss([
    { titre: 'PostgreSQL 18.2 publiée : correctifs de sécurité', lien: 'https://flux-a.test/postgresql-18-2?utm_source=rss', jours: 1, texte: 'Cette version corrige plusieurs failles de sécurité. Mise à jour recommandée pour toutes les versions 18.' },
    { titre: 'PostgreSQL 13 : fin de support', lien: 'https://flux-a.test/postgresql-13-eol', jours: 2, texte: 'La version 13 ne recevra plus de correctifs. Migrez vers une version supportée.' },
  ]),
  '/cert.xml': rss([
    { titre: 'Vulnérabilité critique dans une bibliothèque PDF', lien: 'https://flux-b.test/avis/pdf-lib', jours: 1, texte: 'Une faille permet l\'exécution de code. Correctif disponible, mise à jour immédiate.' },
    { titre: 'PostgreSQL 18.2 publiée : correctifs de sécurité', lien: 'https://flux-a.test/postgresql-18-2/', jours: 1, texte: 'Doublon du même article avec une adresse légèrement différente.' },
  ]),
  '/dev.xml': rss([
    { titre: 'Retour d\'expérience : pgvector en production', lien: 'https://flux-c.test/pgvector-prod', jours: 3, texte: 'Une équipe raconte 12 mois de RAG avec pgvector sur PostgreSQL : index, coûts, pièges.' },
    { titre: 'Laravel 9 vient de sortir', lien: 'https://flux-c.test/laravel-9', jours: 2, texte: 'Nouveautés de Laravel pour les développeurs PHP.' },
    { titre: 'Un article très ancien sur React', lien: 'https://flux-c.test/react-2022', jours: 400, texte: 'Trop ancien pour la veille.' },
  ]),
  '/editeur.xml': rss([
    { titre: 'Les 5 meilleurs hébergeurs pour votre appli', lien: 'https://flux-d.test/meilleur-hebergeur', jours: 2, texte: 'Notre hébergeur est le meilleur choix, bien sûr.' },
    { titre: 'Docker : nouvelle version de Compose', lien: 'https://flux-d.test/compose-update', jours: 4, texte: 'Une mise à jour de Docker Compose avec des correctifs.' },
  ]),
};

function tokens(texte: string): number {
  return Math.ceil(texte.length / 4);
}

const MOTS_FORTS = /faille|vuln|sécurité|fin de support|postgres|pgvector|rag|node|fastify|react|mqtt|multi-tenant|compose/i;
const MOTS_EXCLUS = /laravel|php|ruby|levée de fonds|meilleurs hébergeurs/i;

function repondreTri(user: string): string {
  const blocs = user.split('ARTICLES À NOTER\n')[1]?.split('\n---\n') ?? [];
  const notes = blocs.map((b) => {
    const id = Number(/id=(\d+)/.exec(b)?.[1]);
    const titre = /titre: (.*)/.exec(b)?.[1] ?? '';
    const note = MOTS_EXCLUS.test(titre) ? 0 : /faille|vuln|fin de support/i.test(titre) ? 5 : MOTS_FORTS.test(titre) ? 4 : 2;
    return { id, note, raison: note >= 4 ? 'Touche ta stack (PostgreSQL / sécurité / IA) d\'après ton profil.' : 'Sujet peu lié à ton profil.' };
  });
  return JSON.stringify({ notes });
}

function repondreResume(user: string): string {
  const blocs = user.split('ARTICLES\n')[1]?.split('\n---\n') ?? [];
  const items = blocs.map((b) => ({
    id: Number(/id=(\d+)/.exec(b)?.[1]),
    lien: /lien: (\S+)/.exec(b)?.[1] ?? '',
    resume: `Résumé simulé : ${/titre: (.*)/.exec(b)?.[1] ?? ''}. Voir l'extrait de l'article.`,
    pourquoi: 'Concerne directement ta stack ou ton projet HELIOS.',
  }));
  return JSON.stringify({ items });
}

export function demarrer(port = 0): Promise<{ serveur: Server; url: string }> {
  const serveur = createServer((req, res) => {
    if (req.url && FLUX[req.url]) {
      res.setHeader('Content-Type', 'application/rss+xml');
      res.end(FLUX[req.url]);
      return;
    }
    if (req.url === '/panne.xml') {
      res.statusCode = 500;
      res.end('erreur');
      return;
    }
    if (req.method === 'POST' && req.url === '/v1/chat/completions') {
      let corps = '';
      req.on('data', (d) => (corps += d));
      req.on('end', () => {
        const { messages } = JSON.parse(corps);
        const systeme: string = messages[0].content;
        const user: string = messages.find((m: any) => m.role === 'user' && /PROFIL/.test(m.content))?.content ?? '';
        const contenu = systeme.startsWith('Tu notes') || systeme.includes('Tu notes la pertinence') ? repondreTri(user) : repondreResume(user);
        const entree = tokens(messages.map((m: any) => m.content).join(''));
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ choices: [{ message: { content: contenu } }], usage: { prompt_tokens: entree, completion_tokens: tokens(contenu) } }));
      });
      return;
    }
    res.statusCode = 404;
    res.end();
  });
  return new Promise((resolve) =>
    serveur.listen(port, '127.0.0.1', () => {
      const p = (serveur.address() as any).port;
      resolve({ serveur, url: `http://127.0.0.1:${p}` });
    }),
  );
}
