# Scenes

Optional transparent images (png/webp with alpha) for hero events.
List them in docs/data/scenes.json with fields:
id, file, fileSm?, alt, layer, enterFrom, holdMs.
If absent, hero renders procedural silhouettes. No 404s.

Film character portraits are real reference images in `portraits/{film}/{id}.png`.
Their local paths and source pages are recorded in `docs/data/character-images.json`;
film cards reference those same relative paths from `docs/data/films.json`.

## Nausicaa confirmed stills

The five Nausicaa frames in `nausicaa/` were supplied by the project owner and
converted locally to WebP. They remain copyrighted by their respective rights holders.

- `nausicaa-valley-bg.webp` — Valley of the Wind hero background.
- `nausicaa-forest-bg.webp` — toxic forest chapter background.
- `nausicaa-flight-bg.webp` — forest-to-crypt threshold: Mehve beside an Ohmu.
- `nausicaa-crypt-scene.webp` — tilted “Room of Purification” artifact.
- `nausicaa-ohmu-icon.webp` — tilted “Ohmu · eyes of the boundary” artifact.
