import { appendFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { cfg } from './config.ts';

export const lignesJournal: string[] = [];

/** Écrit une ligne dans le journal (fichier + mémoire) : on y lit ce qui a été retiré et pourquoi. */
export function journal(niveau: 'INFO' | 'RETIRE' | 'ERREUR', message: string): void {
  const ligne = `${new Date().toISOString()} [${niveau}] ${message}`;
  lignesJournal.push(ligne);
  try {
    mkdirSync(cfg().dossierData, { recursive: true });
    appendFileSync(join(cfg().dossierData, 'journal.log'), ligne + '\n');
  } catch {
    // le journal ne doit jamais faire planter l'agent
  }
}
