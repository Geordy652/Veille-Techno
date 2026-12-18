# Diagramme de séquence : un lancement complet

```mermaid
sequenceDiagram
    actor D as David
    participant M as index.ts
    participant C as collecte.ts
    participant L as Modèle (API)
    participant G as guardrails.ts
    participant F as Fichiers

    D->>M: npm start
    M->>F: lit profil.md + sources.json
    M->>C: collecter()
    loop pour chaque source
        C->>C: lit le flux (timeout 10 s)
        alt source en panne
            C-->>M: erreur signalée, on continue
        end
    end
    C->>F: écrit collecte.json
    loop lots de 10 articles
        M->>L: profil + lot (id, titre, extrait)
        L-->>M: JSON {id, note, raison}
        M->>G: valide le format et les notes
        alt réponse illisible
            M->>L: redemande une fois
            L-->>M: JSON
        end
    end
    M->>F: écrit tri.json
    M->>M: garde les 5 meilleures (note ≥ 3)
    M->>L: résumé des finalistes
    L-->>M: JSON {id, lien, résumé, pourquoi}
    M->>G: vérifie chaque lien dans collecte.json
    G-->>M: items valides + items retirés
    M->>F: écrit digest-AAAA-MM-JJ.md + journal.log + usage.json
    M-->>D: affiche le digest et le coût (appels, tokens)
```
