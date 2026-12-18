import type { Article, ArticleNote, ItemDigest, Modele, Msg } from './types.ts';
import { verifierItems } from './guardrails.ts';
import { journal } from './journal.ts';

export function choisirFinalistes(notes: ArticleNote[], nb: number, noteMin: number): ArticleNote[] {
  return notes
    .filter((n) => n.note >= noteMin)
    .sort((a, b) => b.note - a.note || b.date.localeCompare(a.date) || a.id - b.id)
    .slice(0, nb);
}

export const CONSIGNE_RESUME = `Tu rédiges le digest de veille d'une seule personne, décrite dans son PROFIL.
Pour chaque article fourni, tu écris :
- "resume" : 2 phrases courtes maximum, uniquement à partir du titre et de l'extrait fournis (rien venant de ta mémoire, aucun chiffre absent du texte),
- "pourquoi" : une phrase qui dit pourquoi cet article compte pour CETTE personne,
- "lien" : le lien de l'article, recopié EXACTEMENT tel qu'il est fourni. N'écris jamais d'autre lien.
Si un article est marqué [INTÉRÊT COMMERCIAL], ne présente pas son avis comme un fait : reste factuel.
Réponds UNIQUEMENT par un objet JSON :
{"items":[{"id":<id>,"lien":"<lien fourni>","resume":"...","pourquoi":"..."}]}`;

function messageResume(profil: string, finalistes: ArticleNote[], correction?: string): Msg[] {
  const liste = finalistes
    .map(
      (a) =>
        `id=${a.id} | source=${a.source}${a.interetCommercial ? ' [INTÉRÊT COMMERCIAL]' : ''} | note=${a.note}\n` +
        `titre: ${a.titre}\nlien: ${a.lien}\nextrait: ${a.extrait}\nraison du tri: ${a.raison}`,
    )
    .join('\n---\n');
  const msgs: Msg[] = [
    { role: 'system', content: CONSIGNE_RESUME },
    { role: 'user', content: `PROFIL\n${profil}\n\nARTICLES\n${liste}` },
  ];
  if (correction) msgs.push({ role: 'user', content: `Ta réponse précédente était invalide : ${correction}\nRéponds à nouveau, uniquement par le JSON demandé.` });
  return msgs;
}

/** Demande les résumés au modèle, puis laisse le code vérifier chaque item. */
export async function resumer(finalistes: ArticleNote[], collecte: Article[], profil: string, modele: Modele): Promise<ItemDigest[]> {
  if (finalistes.length === 0) return [];
  const ids = finalistes.map((f) => f.id);
  let correction: string | undefined;

  for (let essai = 1; essai <= 2; essai++) {
    try {
      const reponse = await modele(messageResume(profil, finalistes, correction), 'resume');
      const { valides, retires } = verifierItems(reponse, collecte, ids);
      for (const r of retires) journal('RETIRE', `digest : item retiré${r.id !== null ? ` (id ${r.id})` : ''} — ${r.raison}`);
      const parId = new Map(finalistes.map((f) => [f.id, f]));
      const manquants = ids.filter((id) => !valides.some((v) => v.id === id) && !retires.some((r) => r.id === id));
      if (manquants.length) journal('RETIRE', `digest : le modèle n'a pas traité les ids ${manquants.join(', ')}`);
      return valides
        .map((v) => {
          const f = parId.get(v.id)!;
          return {
            id: f.id,
            titre: f.titre,
            lien: f.lien,
            source: f.source,
            date: f.date,
            note: f.note,
            resume: v.resume,
            pourquoi: v.pourquoi,
            interetCommercial: f.interetCommercial,
          };
        })
        .sort((a, b) => b.note - a.note || b.date.localeCompare(a.date));
    } catch (e) {
      correction = (e as Error).message;
      journal('ERREUR', `résumé, essai ${essai} : ${correction}`);
    }
  }
  // Repli sans modèle : le texte vient alors uniquement de la collecte (rien d'inventé).
  journal('RETIRE', 'résumé : le modèle n\'a pas fourni de réponse exploitable, repli sur l\'extrait et la raison du tri');
  return finalistes.map((f) => ({
    id: f.id,
    titre: f.titre,
    lien: f.lien,
    source: f.source,
    date: f.date,
    note: f.note,
    resume: f.extrait,
    pourquoi: f.raison,
    interetCommercial: f.interetCommercial,
  }));
}

export function rendreDigest(items: ItemDigest[], date: string, resume: { lus: number; gardes: number; notes: number }): string {
  const entete = `# Digest de veille — ${date}\n\n_${resume.gardes} articles récents retenus à la collecte (${resume.lus} lus), ${resume.notes} notés._\n`;
  if (items.length === 0) {
    return `${entete}\n**Rien d'assez intéressant cette fois.** Aucun article n'a atteint la note minimale pour ton profil. Mieux vaut un digest vide qu'un digest rempli pour faire nombre.\n`;
  }
  const corps = items
    .map((it, i) => {
      const commercial = it.interetCommercial ? '\n> ⚠️ Source d\'un acteur qui vend ce produit : à recouper.\n' : '';
      return (
        `## ${i + 1}. ${it.titre}\n\n` +
        `**Note ${it.note}/5** · ${it.source} · ${it.date}\n\n` +
        `${it.resume}\n\n` +
        `**Pourquoi toi :** ${it.pourquoi}\n${commercial}\n` +
        `🔗 ${it.lien}\n`
      );
    })
    .join('\n');
  return `${entete}\n${corps}`;
}
