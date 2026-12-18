import Parser from 'rss-parser';
import type { Article, Source, StatsCollecte } from './types.ts';

export interface EntreeBrute {
  titre: string;
  lien: string;
  date: string | undefined;
  texte: string;
}

export type Lecteur = (url: string) => Promise<EntreeBrute[]>;

const parser = new Parser({
  timeout: 10_000,
  headers: { 'User-Agent': 'agent-veille/1.0 (TP veille techno)' },
});

/** Lecteur par défaut : RSS et Atom, via rss-parser. */
export const lecteurRss: Lecteur = async (url) => {
  const flux = await parser.parseURL(url);
  return flux.items.map((i) => ({
    titre: i.title ?? '',
    lien: i.link ?? '',
    date: i.isoDate ?? i.pubDate,
    texte: i.contentSnippet ?? i.content ?? (i as any).summary ?? '',
  }));
};

/** Deux adresses qui désignent la même page doivent donner la même chaîne. */
export function normaliserLien(brut: string): string {
  try {
    const u = new URL(brut.trim());
    u.hash = '';
    for (const cle of [...u.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid|ref$|ref_src$)/i.test(cle)) u.searchParams.delete(cle);
    }
    u.hostname = u.hostname.toLowerCase();
    let chemin = u.pathname.replace(/\/+$/, '');
    if (chemin === '') chemin = '';
    u.pathname = chemin;
    return u.toString();
  } catch {
    return brut.trim();
  }
}

const ENTITES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ', '&apos;': "'" };

export function nettoyerExtrait(texte: string, max: number): string {
  const sansBalises = texte
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/g, (m) => ENTITES[m] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
  if (sansBalises.length <= max) return sansBalises;
  return sansBalises.slice(0, max - 1).trimEnd() + '…';
}

export interface ResultatCollecte {
  articles: Article[];
  stats: StatsCollecte;
}

export async function collecter(
  sources: Source[],
  opts: { joursMax: number; extraitMax: number; maintenant?: Date; lecteur?: Lecteur },
): Promise<ResultatCollecte> {
  const lecteur = opts.lecteur ?? lecteurRss;
  const maintenant = opts.maintenant ?? new Date();
  const limite = maintenant.getTime() - opts.joursMax * 24 * 3600 * 1000;
  const stats: StatsCollecte = { lus: 0, gardes: 0, tropAnciens: 0, sansDate: 0, doublons: 0, erreurs: [] };
  const vus = new Set<string>();
  const gardes: Omit<Article, 'id'>[] = [];

  // Les sources sont lues en parallèle ; une panne ne touche que la source concernée.
  const resultats = await Promise.all(
    sources.map(async (s) => {
      try {
        return { s, entrees: await lecteur(s.url) };
      } catch (e) {
        stats.erreurs.push({ source: s.nom, message: (e as Error).message });
        return { s, entrees: [] as EntreeBrute[] };
      }
    }),
  );

  for (const { s, entrees } of resultats) {
    for (const e of entrees) {
      stats.lus++;
      if (!e.lien || !e.titre) continue;
      const t = e.date ? new Date(e.date).getTime() : NaN;
      if (Number.isNaN(t)) {
        stats.sansDate++;
        continue;
      }
      if (t < limite || t > maintenant.getTime() + 24 * 3600 * 1000) {
        stats.tropAnciens++;
        continue;
      }
      const cle = normaliserLien(e.lien);
      if (vus.has(cle)) {
        stats.doublons++;
        continue;
      }
      vus.add(cle);
      gardes.push({
        titre: nettoyerExtrait(e.titre, 200),
        lien: cle,
        date: new Date(t).toISOString().slice(0, 10),
        source: s.nom,
        extrait: nettoyerExtrait(e.texte, opts.extraitMax),
        interetCommercial: s.interetCommercial,
      });
    }
  }

  gardes.sort((a, b) => b.date.localeCompare(a.date));
  const articles = gardes.map((a, i) => ({ id: i + 1, ...a }));
  stats.gardes = articles.length;
  return { articles, stats };
}
