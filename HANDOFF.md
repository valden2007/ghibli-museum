# Handoff — Nausicaa place hall

## State

- Branch: `design-v2`
- Page: `film.html?id=nausicaa`
- Local server: `http://127.0.0.1:8000/film.html?id=nausicaa`
- Scene files: `docs/css/scene-nausicaa.css`, `docs/js/scenes/nausicaa.js`
- Integration: `docs/film.html`, `docs/js/film.js`
- The five confirmed stills are local WebP assets in `docs/img/scenes/nausicaa/`.
- Sound core files were not edited. The scene keeps one `Audio`, 13 tracks, `track_01`, `preload="none"`, and the existing drawer/collapsed-widget behavior. The widget is visually anchored into the radio artifact with CSS anchor positioning instead of moving the custom element and recreating its `Audio`.

## Confirmed frame roles

| File | Role | Text placement |
|---|---|---|
| `nausicaa-valley-bg.webp` | Hero background | Title and lead upper-centre on sky/sea |
| `nausicaa-forest-bg.webp` | Forest background | Left dark trunk zone, white text shadow |
| `nausicaa-flight-bg.webp` | Forest → crypt threshold | Short copy on the light sky at left; Ohmu mass stays right |
| `nausicaa-crypt-scene.webp` | Tilted crypt artifact | Caption on a narrow dark gradient |
| `nausicaa-ohmu-icon.webp` | Tilted Ohmu artifact | Caption on a narrow dark gradient |

The crypt ground itself is procedural SVG/CSS: sand, roots and blue mushroom light. No WebGL, three.js, camera rail, pin chain or mini-game.

## Slots for the pipeline

- `forest` → existing `#world`
- `under` → existing `#facts`
- `people` → existing `#plot`
- `trailer` → existing `#trailer`
- `archive` → `#creation`, `#inspiration`, `#crew`, `#themes`, `#gallery`, `#opinion`, `#sources`

## Moments

- Ambient: CSS spores in the forest, no rAF.
- Hero: small CSS scroll-driven parallax, no JS rAF.
- Rare automatic Ohmu event: removed in Round A. Ohmu now appears only in the confirmed flight still and crypt artifact.
- Signature interaction: seed beacon button, Enter/Space, one GSAP timeline at a time, repeat clicks do not accumulate.
- People: “Остальные” reveals Yupa, Asbel and Kushana as an absolute asymmetric PNG collage without layout shift. Nausicaa is not duplicated as a PNG portrait because her confirmed frame is already in the crypt.

## Verification

- CLS: `0` at 1440×900 and 390×844.
- Width: `390 == 390`, no horizontal overflow.
- Console errors: `0`; local HTTP ≥400: `0`.
- rAF: `1` maximum; ambient rAF: `0`; active events: `0` at rest and ≤1.
- Canvas/WebGL: `0`.
- Text contrast sampled against rendered backgrounds: minimum `5.05:1`.
- Local transferred weight after walking the page: `951460` bytes; audio transfer: `0`.
- Audio: one `Audio`, one player, 13 tracks, main `track_01`, `preload="none"`.
- Other hall guard: Laputa loads no Nausicaa CSS/route/stats.
- Screenshots: `docs/tests/shots/nausicaa-full-*.png` and `docs/tests/shots/nausicaa-fixA-*.png`.

## Taste checker status

- `consistency.mjs --page place --widths 1440,1024,768,390`: available, `FAIL 142 / WARN 42`.
- `gate.mjs`: available, `GATE: FAIL 45 (round 1 of 3)`.
- This is **not** a taste PASS. The remaining failures are mainly the checker’s generic place-template rules conflicting with the pinned brief (tilted artifact captions, ambient particles, CSS scroll parallax, continuous full-bleed chapters) plus pre-existing global film-page structure and the untouched audio-core range label. Do not “fix” those by breaking the confirmed Nausicaa direction or editing the sound core without a new product decision.

## Round A — fixed nav and regression fixes

- Header is `fixed`, z-index `80`, glass-plate with scrim/text-shadow; visible at top and after scroll on 1440/390.
- Floating forest Ohmu PNG and its automatic event loop are removed. Forest ambient is CSS spores only.
- Trailer poster fallback and load-gating are removed. The common YouTube IFrame API embed path is restored; headless creates the iframe, live playback still needs Yaric’s browser confirmation.
- Hero title uses `line-height: 1.02`, visible overflow and no paint containment. Full title, lead and CTA fit above the fold; `layout/check.mjs` long-headline stress passes at 1440/390.
- Diorama seams now use layered gradient vignettes at valley→forest, forest→threshold and threshold→crypt.
- Round A metrics: CLS `0`, rAF `1`, ambient `0`, events `0` at rest, width `390`, console `0`, local ≥400 `0`, canvas `0`, one `Audio`, 13 tracks, `track_01`, `preload="none"`.
- Existing flat-panel text contrast: minimum `11.49:1`; no temporary contrast patch was needed.

### Flat panels for Round B

These are inherited from the global `.film-page .film-section` rule and were deliberately not repainted or rebuilt in Round A:

- `#world`, `#facts`, `#plot`, `#trailer`
- `#creation`, `#inspiration`, `#crew`, `#themes`, `#gallery`, `#opinion`, `#sources`
- `#themes .theme-pill` chips
- `.nau-audio` radio artifact and `.nau-screen` trailer frame are explicit artifacts, but remain candidates if Round B wants them absorbed into the layout rather than treated as flat panels.

## Commit scope

Base feature commit: `752e680`. Round A commit contains only `AGENTS.md`, `docs/film.html`, `docs/css/scene-nausicaa.css`, `docs/js/scenes/nausicaa.js`, Round A screenshots and this handoff. The pre-existing working-tree changes in `docs/js/player/adapters/youtube.js`, `docs/js/player/index.js`, audio/data/core files and other halls remain unstaged.
