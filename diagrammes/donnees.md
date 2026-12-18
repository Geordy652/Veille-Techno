# Diagramme de données

Pas de base de données en v1 : des fichiers JSON et Markdown sur le disque.

```mermaid
erDiagram
    SOURCE ||--o{ ARTICLE : "publie"
    ARTICLE ||--o| NOTE : "reçoit"
    NOTE ||--o| DIGEST_ITEM : "devient (si note ≥ 3 et top 5)"
    LANCEMENT ||--o{ ARTICLE : "collecte"
    LANCEMENT ||--o{ JOURNAL_LIGNE : "produit"
    LANCEMENT ||--|| USAGE : "mesure"

    SOURCE {
        string nom
        string url
        string famille
        bool sponsorise
    }
    ARTICLE {
        int id
        string titre
        string lien
        string date
        string source
        string extrait "300 caractères max"
        bool sponsorise
    }
    NOTE {
        int id
        int note "entier 0 à 5"
        string raison
    }
    DIGEST_ITEM {
        string titre
        string lien
        string resume "2 lignes"
        int note
        string pourquoi_toi
    }
    JOURNAL_LIGNE {
        string horodatage
        string niveau
        string message
    }
    USAGE {
        int appels
        int tokens_entree
        int tokens_sortie
    }
```

| Fichier | Contenu |
|---|---|
| `config/sources.json` | table SOURCE |
| `config/profil.md` | profil envoyé avec chaque lot |
| `data/collecte.json` | table ARTICLE |
| `data/tri.json` | ARTICLE + NOTE |
| `digests/digest-AAAA-MM-JJ.md` | DIGEST_ITEM |
| `data/journal.log` | JOURNAL_LIGNE |
| `data/usage.json` | USAGE |
