export interface Source {
  nom: string;
  url: string;
  famille: string;
  interetCommercial: boolean;
}

export interface Article {
  id: number;
  titre: string;
  lien: string;
  date: string; // AAAA-MM-JJ
  source: string;
  extrait: string; // 300 caractères max
  interetCommercial: boolean;
}

export interface Note {
  id: number;
  note: number; // entier de 0 à 5
  raison: string;
}

export interface ArticleNote extends Article {
  note: number;
  raison: string;
}

export interface ItemDigest {
  id: number;
  titre: string;
  lien: string;
  source: string;
  date: string;
  note: number;
  resume: string;
  pourquoi: string;
  interetCommercial: boolean;
}

export interface Msg {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/** Une fonction qui envoie des messages à un modèle et renvoie son texte. */
export type Modele = (messages: Msg[], etiquette: string) => Promise<string>;

export interface ErreurSource {
  source: string;
  message: string;
}

export interface StatsCollecte {
  lus: number;
  gardes: number;
  tropAnciens: number;
  sansDate: number;
  doublons: number;
  erreurs: ErreurSource[];
}
