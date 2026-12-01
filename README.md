# Ironline — boutique de t-shirts animée (React)

Démo d'interface « boutique de t-shirts » réaliste, et le pipeline qui en tire un reel vertical 1080×1920 entièrement généré par code.

![Reel](demo/reel.mp4)

## Ce que fait l'app
- **Portant** : les t-shirts pendent sur une tringle par un cintre en bois et se balancent (pendule amorti) quand on fait défiler.
- **Fiche produit** : le t-shirt vole du portant vers la fiche (transition FLIP qui reste dans l'écran).
- **Couleur** : la nouvelle teinte monte dans le tissu comme une vague.
- **Retourner** : glisser (ou toucher) le t-shirt le fait pivoter en 3D pour voir le dos.
- **Taille + panier** : sélecteur animé, bouton « Adding… → Added ✓ », badge du panier qui rebondit.

Les t-shirts sont **dessinés à 100 % en SVG** (forme, plis, coutures, texture coton, cintre, étiquette) : aucune image, on change couleur et marquage à volonté.

## Lancer
```bash
npm install
npm run dev
```
- `http://localhost:5173/` → l'app seule (mobile)
- `http://localhost:5173/studio.html` → la mise en scène du reel (téléphone + code + textes)

## Générer le reel
Avec le serveur de dev lancé :
```bash
npx playwright install chromium   # une seule fois
npm run record                    # -> out/raw.webm
ffmpeg -ss 2 -i out/raw.webm -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 -movflags +faststart out/reel.mp4
```
Ajuste `-ss` pour couper le temps de chargement du début (le script affiche `startOffset`). Ajoute la musique directement dans Instagram / Facebook au moment de publier.

## Fichiers clés
| Fichier | Rôle |
|---|---|
| `src/Tee.jsx` | Le t-shirt SVG : forme, vague de couleur, impression avant/dos, cintre |
| `src/swing.js` | Physique du balancement |
| `src/App.jsx` | Portant, fiche produit, transition FLIP |
| `src/studio.jsx` | Scène du reel : iPhone, code qui défile, curseur, textes |
| `record.mjs` | Scénario de clics enregistré par Playwright |
