import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { cfg, RACINE } from './config.ts';

export interface Usage {
  appels: number;
  tokensEntree: number;
  tokensSortie: number;
}

export function coutEnMonnaie(u: Usage, prixEntreeParM: number, prixSortieParM: number): number {
  return (u.tokensEntree / 1e6) * prixEntreeParM + (u.tokensSortie / 1e6) * prixSortieParM;
}

export function resumeUsage(u: Usage): string {
  const c = cfg();
  const cout = coutEnMonnaie(u, c.prixEntreeParM, c.prixSortieParM);
  return `Coût du lancement : ${u.appels} appel(s) au modèle, ${u.tokensEntree} tokens en entrée, ${u.tokensSortie} tokens en sortie` +
    (c.prixEntreeParM + c.prixSortieParM > 0 ? `, soit ${cout.toFixed(4)} (monnaie du tarif saisi)` : ' (offre gratuite : 0)');
}

export function sauverUsage(u: Usage, extra: Record<string, unknown> = {}): void {
  const c = cfg();
  mkdirSync(c.dossierData, { recursive: true });
  writeFileSync(
    join(c.dossierData, 'usage.json'),
    JSON.stringify({ ...u, modele: c.modele, baseUrl: c.baseUrl, date: new Date().toISOString(), ...extra }, null, 2),
  );
}

/** Écrit COUT.md à partir de data/usage.json (le dernier vrai lancement). */
export function ecrireCoutMd(): string {
  const c = cfg();
  const fichier = join(c.dossierData, 'usage.json');
  if (!existsSync(fichier)) throw new Error('data/usage.json introuvable : lance d\'abord `npm start`.');
  const u = JSON.parse(readFileSync(fichier, 'utf8'));
  const total = u.tokensEntree + u.tokensSortie;
  const lancementsMois = Number(process.env.LANCEMENTS_PAR_MOIS ?? 10);
  const limiteJour = Number(process.env.LIMITE_TOKENS_JOUR ?? 200_000);
  const limiteMinute = Number(process.env.LIMITE_REQUETES_MINUTE ?? 30);
  const limiteRequetesJour = Number(process.env.LIMITE_REQUETES_JOUR ?? 1000);
  const cout = coutEnMonnaie(u, c.prixEntreeParM, c.prixSortieParM);
  const simule = String(u.modele).includes('simule');
  const parJourTokens = total > 0 ? Math.floor(limiteJour / total) : 0;
  const parJourRequetes = u.appels > 0 ? Math.floor(limiteRequetesJour / u.appels) : 0;
  const md = `# Coût de mon agent de veille

${simule ? '> ⚠️ **Ces chiffres viennent d\'un lancement SIMULÉ** (faux modèle local, tokens estimés à ~4 caractères par token). Relance `npm start` avec ta vraie clé puis `npm run cout` pour obtenir tes chiffres réels.\n' : ''}
Dernier lancement : ${u.date} — modèle \`${u.modele}\` (${u.baseUrl})

| Mesure | Valeur |
|---|---|
| Appels au modèle | ${u.appels} |
| Tokens en entrée | ${u.tokensEntree} |
| Tokens en sortie | ${u.tokensSortie} |
| Total par lancement | ${total} |
| Tarif saisi (entrée / sortie, par million de tokens) | ${c.prixEntreeParM} / ${c.prixSortieParM} |
| **Coût d'un lancement** | **${cout.toFixed(4)}** |
| Fréquence supposée | ${lancementsMois} lancements par mois (≈ tous les 3 jours) |
| **Projection sur un mois** | **${(cout * lancementsMois).toFixed(4)}** (≈ ${total * lancementsMois} tokens) |

## Comparaison à la limite gratuite

Limites supposées (à vérifier chez le fournisseur) : ${limiteMinute} requêtes/minute, ${limiteRequetesJour} requêtes/jour, ${limiteJour} tokens/jour.

- Limite en tokens : ${parJourTokens} lancement(s) par jour avant de la dépasser.
- Limite en requêtes : ${parJourRequetes} lancement(s) par jour.
- À ${lancementsMois} lancements par mois, je consomme environ ${((total * lancementsMois) / 30 / limiteJour * 100).toFixed(1)} % de la limite quotidienne en moyenne.

## Une idée qui diviserait le coût par deux

Ne pas envoyer au modèle les articles que le code peut écarter seul : un pré-filtre par mots-clés du profil (et l'exclusion des sujets interdits) avant le tri retire facilement la moitié des articles, donc la moitié des tokens d'entrée du tri. Alternative : envoyer le titre et 150 caractères d'extrait au lieu de 300.
`;
  writeFileSync(join(RACINE, 'COUT.md'), md);
  return md;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(ecrireCoutMd());
}
