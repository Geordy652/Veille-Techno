import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cfg, lireProfil, lireSources } from './config.ts';
import { collecter } from './collecte.ts';
import { modeleHttp, usage } from './llm.ts';
import { trier } from './tri.ts';
import { choisirFinalistes, rendreDigest, resumer } from './digest.ts';
import { journal } from './journal.ts';
import { resumeUsage, sauverUsage } from './cout.ts';
import { avecErreurs } from './injection.ts';
import type { Modele } from './types.ts';

/**
 * Usage :
 *   npm start                 -> tout l'agent (collecte, tri, digest, garde-fous)
 *   npm start -- collecte     -> étape 4 seulement (aucun modèle)
 *   npm start -- test-modele  -> étape 5 seulement (un appel au modèle)
 */
const mode = process.argv[2] ?? 'tout';
const c = cfg();
mkdirSync(c.dossierData, { recursive: true });
mkdirSync(c.dossierDigests, { recursive: true });

function verifierCle(): void {
  const local = /localhost|127\.0\.0\.1/.test(c.baseUrl);
  if (!c.apiKey && !local) {
    console.error('LLM_API_KEY est vide. Copie .env.example en .env (ignoré par Git) et colle ta clé.');
    process.exit(2);
  }
}

const maintenant = new Date();
const date = `${maintenant.getFullYear()}-${String(maintenant.getMonth() + 1).padStart(2, '0')}-${String(maintenant.getDate()).padStart(2, '0')}`;

if (mode === 'test-modele') {
  verifierCle();
  const rep = await modeleHttp([{ role: 'user', content: 'Réponds en JSON : {"message": "bonjour depuis mon agent de veille"}' }], 'test');
  console.log(`Modèle : ${c.modele}\nRéponse : ${rep}\n${resumeUsage(usage)}`);
  process.exit(0);
}

// 1. Profil et sources
const profil = lireProfil();
const { joursMax, extraitMax, sources } = lireSources();
journal('INFO', `lancement (${mode}) : ${sources.length} sources, profil de ${profil.split('\n').length} lignes`);

// 2. Collecte (aucun modèle)
const { articles, stats } = await collecter(sources, { joursMax, extraitMax });
writeFileSync(join(c.dossierData, 'collecte.json'), JSON.stringify(articles, null, 2));
console.log(
  `Collecte : ${stats.lus} articles lus, ${stats.gardes} gardés, ${stats.tropAnciens} trop anciens, ${stats.sansDate} sans date, ${stats.doublons} doublons.`,
);
for (const e of stats.erreurs) {
  console.log(`  ⚠ source en erreur : ${e.source} — ${e.message}`);
  journal('ERREUR', `source ${e.source} : ${e.message}`);
}
if (mode === 'collecte') process.exit(0);

verifierCle();
let modele: Modele = modeleHttp;
if (process.env.INJECTER_ERREURS === '1') {
  console.log('⚠ INJECTER_ERREURS=1 : des erreurs sont provoquées volontairement pour tester les garde-fous.');
  modele = avecErreurs(modele);
}

// 3. Tri par le modèle
const { notes, nonNotes } = await trier(articles, profil, modele, c.tailleLot);
writeFileSync(join(c.dossierData, 'tri.json'), JSON.stringify(notes, null, 2));
console.log(`Tri : ${notes.length} articles notés${nonNotes ? `, ${nonNotes} écartés faute de réponse valide` : ''}.`);

// 4. Sélection par le code, puis résumé par le modèle, puis garde-fous
const finalistes = choisirFinalistes(notes, c.nbDigest, c.noteMin);
const items = await resumer(finalistes, articles, profil, modele);
const digest = rendreDigest(items, date, { lus: stats.lus, gardes: stats.gardes, notes: notes.length });
const fichierDigest = join(c.dossierDigests, `digest-${date}.md`);
writeFileSync(fichierDigest, digest);

// 5. Coût
sauverUsage(usage);
console.log(`\n${digest}\n---\nDigest écrit : ${fichierDigest}\n${resumeUsage(usage)}`);
if (process.env.INJECTER_ERREURS === '1') console.log('\nJournal (garde-fous déclenchés) : data/journal.log');
