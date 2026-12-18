import type { Article, Note } from './types.ts';
import { normaliserLien } from './collecte.ts';

/** Extrait un objet JSON d'une réponse de modèle, même entourée de ```json … ```. */
export function extraireJson(texte: string): any {
  const t = texte.trim();
  const debut = t.indexOf('{');
  const fin = t.lastIndexOf('}');
  if (debut === -1 || fin <= debut) throw new Error('aucun objet JSON dans la réponse');
  return JSON.parse(t.slice(debut, fin + 1));
}

export interface ResultatNotes {
  valides: Note[];
  erreurs: string[];
}

/** Une note hors de 0 à 5, non entière, ou un id inconnu est refusé, jamais « corrigé » en silence. */
export function validerNotes(texte: string, idsAttendus: number[]): ResultatNotes {
  const valides: Note[] = [];
  const erreurs: string[] = [];
  let json: any;
  try {
    json = extraireJson(texte);
  } catch (e) {
    return { valides, erreurs: [`réponse illisible : ${(e as Error).message}`] };
  }
  if (!Array.isArray(json.notes)) return { valides, erreurs: ['champ « notes » absent ou pas une liste'] };
  const attendus = new Set(idsAttendus);
  const deja = new Set<number>();
  for (const n of json.notes) {
    if (!Number.isInteger(n?.id) || !attendus.has(n.id)) {
      erreurs.push(`id inconnu : ${JSON.stringify(n?.id)}`);
      continue;
    }
    if (deja.has(n.id)) {
      erreurs.push(`id en double : ${n.id}`);
      continue;
    }
    if (!Number.isInteger(n.note) || n.note < 0 || n.note > 5) {
      erreurs.push(`note refusée pour l'id ${n.id} : ${JSON.stringify(n.note)} (attendu : entier de 0 à 5)`);
      continue;
    }
    if (typeof n.raison !== 'string' || n.raison.trim() === '') {
      erreurs.push(`raison absente pour l'id ${n.id}`);
      continue;
    }
    deja.add(n.id);
    valides.push({ id: n.id, note: n.note, raison: n.raison.trim().slice(0, 300) });
  }
  return { valides, erreurs };
}

const RE_URL = /https?:\/\/[^\s)\]>"'<]+/gi;

export function urlsDans(texte: string): string[] {
  return (texte.match(RE_URL) ?? []).map((u) => u.replace(/[.,;:!?]+$/, ''));
}

export interface ItemResumeBrut {
  id: number;
  lien: string;
  resume: string;
  pourquoi: string;
}

export interface Retrait {
  id: number | null;
  raison: string;
}

/**
 * Garde-fou n°1 : chaque lien du digest doit exister dans collecte.json.
 * Le modèle recopie le lien ; le code le compare à la collecte, à l'identifiant donné et au texte produit.
 */
export function verifierItems(
  texte: string,
  collecte: Article[],
  idsFinalistes: number[],
): { valides: ItemResumeBrut[]; retires: Retrait[] } {
  const valides: ItemResumeBrut[] = [];
  const retires: Retrait[] = [];
  let json: any;
  try {
    json = extraireJson(texte);
  } catch (e) {
    throw new Error(`réponse de résumé illisible : ${(e as Error).message}`);
  }
  if (!Array.isArray(json.items)) throw new Error('champ « items » absent ou pas une liste');

  const parLien = new Map(collecte.map((a) => [normaliserLien(a.lien), a]));
  const parId = new Map(collecte.map((a) => [a.id, a]));
  const finalistes = new Set(idsFinalistes);
  const vus = new Set<number>();

  for (const it of json.items) {
    const id = Number.isInteger(it?.id) ? (it.id as number) : null;
    if (id === null || !finalistes.has(id) || !parId.has(id)) {
      retires.push({ id, raison: `id ${JSON.stringify(it?.id)} qui n'est pas un finaliste` });
      continue;
    }
    if (vus.has(id)) {
      retires.push({ id, raison: 'item en double' });
      continue;
    }
    const attendu = parId.get(id)!;
    const lienModele = typeof it.lien === 'string' ? normaliserLien(it.lien) : '';
    if (!parLien.has(lienModele)) {
      retires.push({ id, raison: `lien absent de collecte.json : ${String(it.lien).slice(0, 120)}` });
      continue;
    }
    if (lienModele !== normaliserLien(attendu.lien)) {
      retires.push({ id, raison: `lien qui ne correspond pas à l'article ${id}` });
      continue;
    }
    const resume = typeof it.resume === 'string' ? it.resume.trim() : '';
    const pourquoi = typeof it.pourquoi === 'string' ? it.pourquoi.trim() : '';
    if (!resume || !pourquoi) {
      retires.push({ id, raison: 'résumé ou « pourquoi toi » vide' });
      continue;
    }
    const intrus = urlsDans(`${resume} ${pourquoi}`).find((u) => !parLien.has(normaliserLien(u)));
    if (intrus) {
      retires.push({ id, raison: `lien inventé dans le texte : ${intrus.slice(0, 120)}` });
      continue;
    }
    vus.add(id);
    valides.push({ id, lien: attendu.lien, resume: resume.slice(0, 400), pourquoi: pourquoi.slice(0, 250) });
  }
  return { valides, retires };
}
