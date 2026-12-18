import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { demarrer } from './fake.ts';
import { RACINE } from '../src/config.ts';

/** Lance l'agent complet contre un faux modèle et de faux flux locaux (aucun réseau). */
const injecter = process.argv.includes('--erreurs');
const { serveur, url } = await demarrer();
const sortie = join(RACINE, 'demo-sortie');
rmSync(sortie, { recursive: true, force: true });
mkdirSync(sortie, { recursive: true });
const sources = {
  joursMax: 7,
  extraitMax: 300,
  sources: [
    { nom: 'PostgreSQL (test)', url: `${url}/postgres.xml`, famille: 'officielle', interetCommercial: false },
    { nom: 'CERT (test)', url: `${url}/cert.xml`, famille: 'securite', interetCommercial: false },
    { nom: 'Blog dev (test)', url: `${url}/dev.xml`, famille: 'auteur', interetCommercial: false },
    { nom: 'Éditeur (test)', url: `${url}/editeur.xml`, famille: 'editeur', interetCommercial: true },
    { nom: 'Source en panne (test)', url: `${url}/panne.xml`, famille: 'communaute', interetCommercial: false },
  ],
};
writeFileSync(join(sortie, 'sources.json'), JSON.stringify(sources));

const enfant = spawn('node', [join(RACINE, 'src/index.ts')], {
  stdio: 'inherit',
  env: {
    ...process.env,
    LLM_BASE_URL: `${url}/v1`,
    LLM_MODEL: 'modele-simule',
    LLM_API_KEY: 'x',
    FICHIER_SOURCES: join(sortie, 'sources.json'),
    DOSSIER_DATA: join(sortie, 'data'),
    DOSSIER_DIGESTS: join(sortie, 'digests'),
    TAILLE_LOT: '4',
    INJECTER_ERREURS: injecter ? '1' : '0',
  },
});
enfant.on('exit', (code) => {
  serveur.close();
  process.exit(code ?? 1);
});
