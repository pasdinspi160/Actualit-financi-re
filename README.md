# Le Briefing — guide de déploiement

## Structure
- `index.html` — la page (à ne quasiment jamais toucher)
- `style.css` — le thème sombre "journal boursier"
- `script.js` — lit `data.json` et construit la page (à ne jamais toucher)
- `data.json` — **le seul fichier à mettre à jour chaque matin**

## Tester en local
```
python3 -m http.server 8000
```
Puis ouvrir http://localhost:8000

## Déployer (gratuit, 5 min)
1. Crée un dépôt GitHub avec ces 4 fichiers.
2. Va dans Settings → Pages → active GitHub Pages sur la branche `main`.
   (Ou : dépose le dossier sur vercel.com / netlify.com, encore plus simple en glisser-déposer.)
3. Ton site est en ligne à une adresse du type `https://tonpseudo.github.io/briefing-marche/`.

## Automatiser la mise à jour quotidienne (lundi-vendredi matin)

### Option A — sans écrire de code toi-même : tâche programmée Claude Cowork
Demande-moi de créer une tâche programmée qui, chaque matin en semaine :
1. Recherche les principaux mouvements du marché et les catalyseurs à venir.
2. Régénère `data.json` avec le même format que celui-ci.
3. Pousse le fichier sur ton dépôt GitHub (nécessite de connecter GitHub).

### Option B — automatisation par toi-même : GitHub Actions (gratuit)
Crée `.github/workflows/update.yml` dans ton dépôt :
```yaml
name: Mise à jour quotidienne
on:
  schedule:
    - cron: '0 6 * * 1-5'  # 6h UTC, du lundi au vendredi
  workflow_dispatch: {}     # permet de la lancer manuellement aussi

jobs:
  update:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Générer les données du jour
        run: node scripts/generate-data.js   # ton script à écrire, qui produit data.json
      - name: Commit et push
        run: |
          git config user.name "bot"
          git config user.email "bot@users.noreply.github.com"
          git add data.json
          git commit -m "Mise à jour du $(date +%F)" || echo "rien à commit"
          git push
```
Il te reste à écrire `scripts/generate-data.js` : un script qui appelle une API financière
(ex: Alpha Vantage, Finnhub, Polygon.io — toutes ont un plan gratuit) pour récupérer les
mouvements du jour, et qui écrit un `data.json` respectant exactement la même structure
que celui fourni ici. Si tu veux, je peux t'aider à écrire ce script précis.

## Format de `data.json`
Regarde le fichier fourni comme référence : chaque "mover" a un ticker, un prix, une
variation, un mécanisme, une explication de "pourquoi ça bouge", un encart pédagogique
pour débutant, et un "à suivre". Respecte cette structure pour que le site s'affiche
correctement sans toucher au code.
