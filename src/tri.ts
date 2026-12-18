import type { Article, ArticleNote, Modele, Msg, Note } from './types.ts';
import { validerNotes } from './guardrails.ts';
import { journal } from './journal.ts';

export const CONSIGNE_TRI = `Tu es l'assistant de veille technologique d'une seule personne, décrite dans son PROFIL.
Tu notes la pertinence de chaque article pour CETTE personne, de 0 à 5 (entier) :
5 = à lire tout de suite (sécurité ou fin de support touchant sa stack, ou sujet prioritaire du profil)
3-4 = utile
0-1 = hors sujet ou sujet exclu par le profil.
Règles :
- Tu te fies uniquement au titre, à l'extrait et à la source fournis. N'ajoute aucune information venant de ta mémoire.
- Un article marqué [INTÉRÊT COMMERCIAL] vient d'un acteur qui vend le produit : reste prudent, ne le note haut que si l'information est factuelle (version, faille).
- Une raison = une phrase courte qui cite l'élément du profil concerné.
Réponds UNIQUEMENT par un objet JSON de la forme :
{"notes":[{"id":<id de l'article>,"note":<0 à 5>,"raison":"<une phrase>"}]}
Une entrée par article, en reprenant l'id fourni.`;

function messageLot(profil: string, lot: Article[], correction?: string): Msg[] {
  const liste = lot
    .map(
      (a) =>
        `id=${a.id} | source=${a.source}${a.interetCommercial ? ' [INTÉRÊT COMMERCIAL]' : ''} | date=${a.date}\n` +
        `titre: ${a.titre}\nextrait: ${a.extrait}`,
    )
    .join('\n---\n');
  const msgs: Msg[] = [
    { role: 'system', content: CONSIGNE_TRI },
    { role: 'user', content: `PROFIL\n${profil}\n\nARTICLES À NOTER\n${liste}` },
  ];
  if (correction) msgs.push({ role: 'user', content: `Ta réponse précédente était invalide : ${correction}\nRéponds à nouveau, uniquement par le JSON demandé.` });
  return msgs;
}

export interface ResultatTri {
  notes: ArticleNote[];
  nonNotes: number;
}

/** Envoie les articles par lots ; le profil accompagne chaque lot. Une réponse invalide est redemandée une seule fois. */
export async function trier(articles: Article[], profil: string, modele: Modele, tailleLot: number): Promise<ResultatTri> {
  const notes: ArticleNote[] = [];
  let nonNotes = 0;
  const parId = new Map(articles.map((a) => [a.id, a]));

  for (let i = 0; i < articles.length; i += tailleLot) {
    const lot = articles.slice(i, i + tailleLot);
    const numero = i / tailleLot + 1;
    let restants = lot.map((a) => a.id);
    let correction: string | undefined;

    for (let essai = 1; essai <= 2 && restants.length > 0; essai++) {
      let reponse = '';
      try {
        reponse = await modele(messageLot(profil, lot.filter((a) => restants.includes(a.id)), correction), 'tri');
      } catch (e) {
        journal('ERREUR', `tri, lot ${numero}, essai ${essai} : ${(e as Error).message}`);
        correction = undefined;
        continue;
      }
      const { valides, erreurs } = validerNotes(reponse, restants);
      for (const n of valides) {
        const a = parId.get(n.id)!;
        notes.push({ ...a, note: n.note, raison: n.raison });
      }
      restants = restants.filter((id) => !valides.some((v) => v.id === id));
      if (erreurs.length > 0) {
        correction = erreurs.slice(0, 3).join(' ; ');
        journal('RETIRE', `tri, lot ${numero}, essai ${essai} : ${erreurs.slice(0, 3).join(' ; ')}${essai === 1 && restants.length ? ' → on redemande' : ''}`);
      }
    }
    if (restants.length > 0) {
      nonNotes += restants.length;
      journal('RETIRE', `tri, lot ${numero} : ${restants.length} article(s) écarté(s) faute de réponse valide (ids ${restants.join(', ')})`);
    }
  }
  notes.sort((a, b) => a.id - b.id);
  return { notes, nonNotes };
}
