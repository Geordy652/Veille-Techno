# Diagramme d'architecture (v1)

Les boîtes vertes utilisent le modèle (IA). Les boîtes grises et orange sont du code déterministe.

```mermaid
flowchart LR
    P[profil.md]:::code --> T
    S[sources.json]:::code --> C[Collecte<br/>RSS, filtre 7 jours, dédoublonnage]:::code
    C -->|collecte.json| T[Tri par lots<br/>note 0-5 + raison]:::ia
    T -->|tri.json| SEL[Sélection<br/>top 5, note ≥ 3]:::code
    SEL --> R[Résumé<br/>2 lignes + pourquoi toi]:::ia
    R --> G[Garde-fous<br/>liens, format, notes]:::garde
    C -.->|liste des liens valides| G
    G --> D[digest-AAAA-MM-JJ.md]:::sortie
    G --> J[journal.log]:::sortie
    T --> U[usage.json<br/>tokens]:::code
    R --> U
    U --> COUT[COUT.md]:::code

    classDef ia fill:#d1fae5,stroke:#10b981,color:#065f46;
    classDef code fill:#f1f5f9,stroke:#64748b,color:#1e293b;
    classDef garde fill:#fef3c7,stroke:#f59e0b,color:#92400e;
    classDef sortie fill:#dcfce7,stroke:#22c55e,color:#14532d;
```

**Où le modèle intervient :** pour noter la pertinence (tri) et résumer. **Où il n'intervient surtout pas :** choisir ses sources, fabriquer un lien, décider de ce qui est vrai : le code garde les liens et vérifie.
