import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Source } from './types.ts';

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');

function entier(nom: string, defaut: number): number {
  const v = Number(process.env[nom]);
  return Number.isFinite(v) && v > 0 ? Math.floor(v) : defaut;
}

function nombre(nom: string, defaut: number): number {
  const v = Number(process.env[nom]);
  return Number.isFinite(v) && v >= 0 ? v : defaut;
}

/** Tous les réglages viennent de l'environnement : rien n'est écrit en dur dans le code. */
export function cfg() {
  return {
    baseUrl: (process.env.LLM_BASE_URL ?? 'https://api.groq.com/openai/v1').replace(/\/+$/, ''),
    modele: process.env.LLM_MODEL ?? 'openai/gpt-oss-120b',
    apiKey: process.env.LLM_API_KEY ?? '',
    tailleLot: entier('TAILLE_LOT', 10),
    nbDigest: entier('NB_DIGEST', 5),
    noteMin: nombre('NOTE_MIN', 3),
    prixEntreeParM: nombre('PRIX_ENTREE_PAR_M', 0),
    prixSortieParM: nombre('PRIX_SORTIE_PAR_M', 0),
    dossierData: process.env.DOSSIER_DATA ?? join(RACINE, 'data'),
    dossierDigests: process.env.DOSSIER_DIGESTS ?? join(RACINE, 'digests'),
    fichierSources: process.env.FICHIER_SOURCES ?? join(RACINE, 'config', 'sources.json'),
    fichierProfil: process.env.FICHIER_PROFIL ?? join(RACINE, 'profil.md'),
  };
}

export function lireProfil(): string {
  const brut = readFileSync(cfg().fichierProfil, 'utf8');
  // On retire les commentaires HTML (ex. la phrase du camarade) : le modèle ne doit pas les lire.
  return brut.replace(/<!--[\s\S]*?-->/g, '').trim();
}

export function lireSources(): { joursMax: number; extraitMax: number; sources: Source[] } {
  const j = JSON.parse(readFileSync(cfg().fichierSources, 'utf8'));
  return { joursMax: j.joursMax ?? 7, extraitMax: j.extraitMax ?? 300, sources: j.sources ?? [] };
}
