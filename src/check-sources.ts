import { lireSources } from './config.ts';
import { lecteurRss } from './collecte.ts';

/** Ouvre chaque flux de config/sources.json et dit s'il répond : c'est la preuve « flux ouvert et vu répondre ». */
const { sources } = lireSources();
let ok = 0;
for (const s of sources) {
  try {
    const entrees = await lecteurRss(s.url);
    const dates = entrees.map((e) => e.date).filter(Boolean).sort().reverse();
    console.log(`OK    ${s.nom.padEnd(20)} ${String(entrees.length).padStart(3)} entrées, la plus récente : ${dates[0] ?? 'date inconnue'}`);
    ok++;
  } catch (e) {
    console.log(`ERREUR ${s.nom.padEnd(19)} ${(e as Error).message}  (${s.url})`);
  }
}
console.log(`\n${ok} / ${sources.length} flux répondent.`);
process.exit(ok >= 5 ? 0 : 1);
