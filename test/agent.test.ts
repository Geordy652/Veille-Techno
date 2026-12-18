import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collecter, nettoyerExtrait, normaliserLien } from '../src/collecte.ts';
import { validerNotes, verifierItems } from '../src/guardrails.ts';
import { trier } from '../src/tri.ts';
import { choisirFinalistes, rendreDigest } from '../src/digest.ts';
import type { Article, Source } from '../src/types.ts';

const src = (nom: string): Source => ({ nom, url: `http://x/${nom}`, famille: 'test', interetCommercial: false });
const jour = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
const art = (id: number, lien: string): Article => ({ id, titre: `t${id}`, lien, date: '2026-12-17', source: 's', extrait: 'e', interetCommercial: false });

test('collecte : 7 jours, doublons, extrait ≤ 300, panne isolée', async () => {
  const lecteur = async (url: string) => {
    if (url.endsWith('/panne')) throw new Error('HTTP 500');
    return [
      { titre: 'A', lien: 'https://a.test/x?utm_source=rss', date: jour(1), texte: '<p>' + 'mot '.repeat(200) + '</p>' },
      { titre: 'A bis', lien: 'https://A.test/x/', date: jour(1), texte: 'doublon' },
      { titre: 'Vieux', lien: 'https://a.test/vieux', date: jour(30), texte: 'trop ancien' },
    ];
  };
  const { articles, stats } = await collecter([src('ok'), src('panne')], { joursMax: 7, extraitMax: 300, lecteur });
  assert.equal(articles.length, 1);
  assert.equal(stats.doublons, 1);
  assert.equal(stats.tropAnciens, 1);
  assert.equal(stats.erreurs.length, 1);
  assert.ok(articles[0].extrait.length <= 300);
});

test('normaliserLien et nettoyerExtrait', () => {
  assert.equal(normaliserLien('https://A.test/x/?utm_medium=a#frag'), 'https://a.test/x');
  assert.equal(nettoyerExtrait('<b>a &amp; b</b>', 50), 'a & b');
});

test('garde-fou : note hors de 0 à 5 refusée, id inconnu refusé', () => {
  const r = validerNotes(JSON.stringify({ notes: [{ id: 1, note: 9, raison: 'x' }, { id: 2, note: 4, raison: 'ok' }, { id: 99, note: 3, raison: 'y' }] }), [1, 2]);
  assert.equal(r.valides.length, 1);
  assert.equal(r.erreurs.length, 2);
});

test('garde-fou : réponse illisible → erreur, pas d\'exception', () => {
  assert.equal(validerNotes('pas du json', [1]).valides.length, 0);
});

test('garde-fou : un faux lien retire l\'item, y compris dans le texte', () => {
  const collecte = [art(1, 'https://a.test/1'), art(2, 'https://a.test/2'), art(3, 'https://a.test/3')];
  const rep = JSON.stringify({
    items: [
      { id: 1, lien: 'https://a.test/1', resume: 'ok', pourquoi: 'ok' },
      { id: 2, lien: 'https://inventé.test/zzz', resume: 'ok', pourquoi: 'ok' },
      { id: 3, lien: 'https://a.test/3', resume: 'voir https://faux.test/page', pourquoi: 'ok' },
    ],
  });
  const { valides, retires } = verifierItems(rep, collecte, [1, 2, 3]);
  assert.deepEqual(valides.map((v) => v.id), [1]);
  assert.equal(retires.length, 2);
});

test('tri : une réponse illisible est redemandée une fois, puis le lot est écarté sans planter', async () => {
  const articles = [art(1, 'https://a.test/1'), art(2, 'https://a.test/2')];
  let appels = 0;
  const modeleCasse = async () => (++appels, 'n\'importe quoi');
  const r = await trier(articles, 'profil', modeleCasse, 10);
  assert.equal(appels, 2);
  assert.equal(r.notes.length, 0);
  assert.equal(r.nonNotes, 2);
});

test('digest : seuls les articles notés ≥ 3 sont gardés, 5 au plus, triés par note ; digest vide assumé', () => {
  const notes = Array.from({ length: 8 }, (_, i) => ({ ...art(i + 1, `https://a.test/${i}`), note: i % 6, raison: 'r' }));
  const f = choisirFinalistes(notes, 5, 3);
  assert.ok(f.length <= 5 && f.every((n) => n.note >= 3));
  assert.deepEqual(f.map((n) => n.note), [...f.map((n) => n.note)].sort((a, b) => b - a));
  assert.match(rendreDigest([], '2026-12-18', { lus: 3, gardes: 3, notes: 3 }), /Rien d'assez intéressant/);
});
