import { cfg } from './config.ts';
import { journal } from './journal.ts';
import type { Modele } from './types.ts';

/** Compteur de consommation, lu par cout.ts. */
export const usage = { appels: 0, tokensEntree: 0, tokensSortie: 0 };

const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Appelle une API au format « chat/completions » (Groq, Gemini en mode compatible, Ollama…). */
export const modeleHttp: Modele = async (messages, etiquette) => {
  const c = cfg();
  for (let essai = 1; essai <= 3; essai++) {
    const ctrl = new AbortController();
    const minuteur = setTimeout(() => ctrl.abort(), 60_000);
    try {
      const rep = await fetch(`${c.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${c.apiKey}` },
        body: JSON.stringify({
          model: c.modele,
          messages,
          temperature: 0,
          response_format: { type: 'json_object' },
        }),
        signal: ctrl.signal,
      });
      if (rep.status === 429 || rep.status >= 500) {
        const attente = Number(rep.headers.get('retry-after')) * 1000 || 2000 * essai;
        journal('ERREUR', `modèle (${etiquette}) HTTP ${rep.status}, nouvel essai dans ${Math.round(attente / 1000)} s`);
        await attendre(Math.min(attente, 30_000));
        continue;
      }
      if (!rep.ok) {
        const corps = (await rep.text()).slice(0, 200);
        throw new Error(`HTTP ${rep.status} : ${corps}`);
      }
      const data: any = await rep.json();
      usage.appels += 1;
      usage.tokensEntree += data.usage?.prompt_tokens ?? 0;
      usage.tokensSortie += data.usage?.completion_tokens ?? 0;
      return String(data.choices?.[0]?.message?.content ?? '');
    } catch (e) {
      if (essai === 3) throw e;
      journal('ERREUR', `modèle (${etiquette}) essai ${essai} : ${(e as Error).message}`);
      await attendre(1000 * essai);
    } finally {
      clearTimeout(minuteur);
    }
  }
  throw new Error('modèle indisponible après 3 essais');
};
