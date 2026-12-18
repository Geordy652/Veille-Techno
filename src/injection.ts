import type { Modele } from './types.ts';
import { extraireJson } from './guardrails.ts';

/**
 * Étape 8 : provoque volontairement des erreurs pour vérifier que les garde-fous tiennent.
 * Activé par INJECTER_ERREURS=1. À ne jamais utiliser en vrai lancement.
 *  - 1er appel de tri : réponse illisible (→ doit être redemandée)
 *  - 3e appel de tri (2e lot) : une note de 9 (→ doit être refusée puis redemandée)
 *  - appel de résumé : un faux lien glissé dans le premier item (→ l'item doit être retiré)
 */
export function avecErreurs(modele: Modele): Modele {
  let appelsTri = 0;
  return async (messages, etiquette) => {
    if (etiquette === 'tri') {
      appelsTri++;
      if (appelsTri === 1) return 'Désolé, voici mon analyse en prose : tout est très intéressant !';
      const reponse = await modele(messages, etiquette);
      if (appelsTri === 3) {
        const j = extraireJson(reponse);
        if (j.notes?.[0]) j.notes[0].note = 9;
        return JSON.stringify(j);
      }
      return reponse;
    }
    const reponse = await modele(messages, etiquette);
    if (etiquette === 'resume') {
      const j = extraireJson(reponse);
      if (j.items?.[0]) j.items[0].lien = 'https://exemple.invalid/article-qui-nexiste-pas';
      return JSON.stringify(j);
    }
    return reponse;
  };
}
