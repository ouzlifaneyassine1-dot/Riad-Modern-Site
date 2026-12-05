# Écoles Riad — site expérimental

Ce site expérimental a été réalisé dans le cadre d’un projet éducatif en informatique. Il présente les Écoles Riad au moyen d’une interface moderne, fluide et soignée. J’espère que cette présentation vous plaira.

**Création :** Yassine Ouzlifane.

Le projet a été peaufiné avec l’aide de son frère, développeur web et testeur d’intrusion (pentester). Certains effets visuels complexes ont été réalisés avec l’aide de l’IA.

**Site officiel :** [ecole-riad.ma](https://www.ecole-riad.ma/)

## Ce que contient le site

- Vitrine statique en HTML / CSS / JavaScript, sans dépendance de build.
- Quatre cycles : maternelle, primaire, collège, lycée.
- Bilingue français / anglais, thème sombre / clair, sons d’interface activables — les trois préférences sont mémorisées dans le navigateur.
- Scène 3D décorative en Three.js, rendue à 30 images/s, dont la carte d’ombres n’est recalculée que lorsque le déplacement devient perceptible.

## Optimisations

- Polices auto-hébergées (`fonts/`, sous-ensembles latin + latin-ext) : plus aucune requête vers Google Fonts, préchargement des deux WOFF2 critiques.
- Images responsives (`images/variants/`) en WebP avec `srcset` et dimensions explicites pour éviter les décalages de mise en page ; le hero dispose d’un candidat 1600 px pour les écrans haute densité.
- Badges d’origine redimensionnés à 80 px (2× la taille d’affichage de 40 px) en PNG transparent et WebP sans perte.
- Scène 3D : ombres recalculées à la demande, rendu limité à 30 fps, boucle mise en pause quand l’onglet est masqué, mouvement coupé si `prefers-reduced-motion`, chargement de Three.js via `modulepreload`.
- Sons d’interface (4 à 36 Ko) chargés après la première interaction, jamais au démarrage.

## Crédits

- **Sons d’interface :** fichiers MP3 issus de [Mixkit](https://mixkit.co/free-sound-effects/) ([Mixkit License](https://mixkit.co/license/) — usage gratuit, attribution facultative), stockés dans `sounds/` : `survol`, `clic`, `focus`, `navigation`, `menu`, `bascule`, `positif`, `erreur`.
- **Badges :** illustrations d’origine fournies par l’école (`images/badge-*-transparent.png`), optimisées pour l’affichage web en 40 px.
- **Polices :** [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) et [Manrope](https://fonts.google.com/specimen/Manrope), sous licence SIL Open Font License 1.1, auto-hébergées dans `fonts/`.
- **Scène 3D :** [Three.js](https://threejs.org/) r170 (CDN jsDelivr, repli unpkg), licence MIT.
