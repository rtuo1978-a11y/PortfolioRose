# PortfolioRose

Le portfolio de **Goyéli Rose Tuo**, développeuse d'applications web et mobile à Abidjan.

En ligne : **https://rtuo1978-a11y.github.io/PortfolioRose/**

## Ce qu'il y a dedans

- Mes projets et un filtre (mobile, web, en équipe, primés).
- Mon parcours, de X-Market en 2021 jusqu'à FlowManage aujourd'hui.
- Mes compétences, certifications et engagements.
- Mon titre de Miss Informatique Côte d'Ivoire 2026, avec les photos.

## Comment c'est fait

Un site statique, sans framework : `index.html`, `style.css` et `script.js`.
Couleurs : fond beige rosé `#F8E7E1`, sections bleues `#14226E`, rose `#FF7DB8`, jaune `#FFCF3F`.
Polices : Bodoni Moda et Instrument Sans, hébergées dans `assets/fonts`.

## Le modifier

- **Ajouter un projet** : copier un bloc `<article class="patch …">` dans `index.html`, changer le texte et les `data-tags` (`web`, `mobile`, `equipe`, `prix`).
- **Changer la phrase « En ce moment »** : modifier la liste `updates` en haut de `script.js`.

Chaque modification poussée sur la branche `main` est mise en ligne automatiquement par GitHub Pages.

## Voir le site en local

```bash
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000.

## Et la version Django ?

J'ai aussi une version Django de mon portfolio, avec une base de données et un espace administrateur pour gérer mes projets sans toucher au code. Elle demande un hébergeur Python (PythonAnywhere, Render ou Railway) : GitHub Pages ne sert que des sites statiques, c'est pour ça que cette version-ci est en HTML, CSS et JavaScript.

## Les branches

- `main` : ce portfolio.
- `formations` : le site de mes formations, https://formations-goyeli-rose.onrender.com

## Deux langues

`index.html` est en français, `en.html` en anglais. Un texte changé dans l'une doit l'être aussi dans l'autre. Les phrases et légendes de `script.js` suivent la langue de la page.
