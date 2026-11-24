# Handoff — Nausicaa place hall

## State

- Branch: `design-v2`
- Page: `film.html?id=nausicaa`
- Base feature commit: `752e680`
- Round A commit: `40a96a8`
- Round B commit: `e92fcd7` — final museum-wall and taste-layout pass.
- Round B2: this commit — glass-plate restoration, unclipped threshold and mirrored cursor.
- Local server: `http://127.0.0.1:8000/film.html?id=nausicaa`
- Scene files: `docs/css/scene-nausicaa.css`, `docs/js/scenes/nausicaa.js`
- Integration: `docs/film.html`
- The five confirmed stills are local WebP assets in `docs/img/scenes/nausicaa/`.
- Sound core files were not edited in Round B or B2. The scene keeps one `Audio`, 13 tracks, `track_01`, `preload="none"`, and the existing drawer/collapsed-widget behavior. The widget is visually anchored into the radio artifact with CSS anchor positioning instead of moving the custom element and recreating its `Audio`.

## Confirmed frame roles

| File | Role | Text placement |
|---|---|---|
| `nausicaa-valley-bg.webp` | Hero background | Title and lead upper-centre on sky/sea |
| `nausicaa-forest-bg.webp` | Forest background | Left dark trunk zone, white text shadow |
| `nausicaa-flight-bg.webp` | Forest → crypt threshold | Short copy on the light sky at left; Ohmu mass stays right |
| `nausicaa-crypt-scene.webp` | Tilted crypt artifact | Caption on a narrow dark gradient |
| `nausicaa-ohmu-icon.webp` | Tilted Ohmu artifact | Caption on a narrow dark gradient |

The crypt ground itself is procedural SVG/CSS: sand, roots and blue mushroom light. No WebGL, three.js, camera rail, pin chain or mini-game.

## Route slots

- `forest` → existing `#world`
- `under` → existing `#facts`
- `plot` → existing `#plot`, now its own editorial chapter
- `trailer` → existing `#trailer`
- `archive` → `#creation`, `#inspiration`, `#crew`, `#themes`, `#gallery`, `#opinion`, `#sources`
- People are rendered from `films.json` into the separate collage chapter; there is no `people` content slot.

## Moments

- Ambient: 26 CSS spores in the forest, no rAF.
- Hero: small CSS scroll-driven parallax on a clipped pseudo-layer, no JS rAF and no hero scroll overflow.
- Rare automatic Ohmu event: removed in Round A. Ohmu now appears only in the confirmed flight still, crypt artifact and roster PNG.
- Signature interaction: seed beacon button, Enter/Space, one GSAP timeline at a time, repeat clicks do not accumulate.
- People: Nausicaä is the primary portrait; “Остальные” reveals an asymmetric 12-entry roster. Six entries use real PNGs and six remain explicit `manual drop` slots. Portrait motion is finite CSS-only breathing, not an endless loop.

## Round B — final museum-wall and taste-layout pass

- Six narrow `.hall-wall` separators plus passe-partout borders replace the Round A gradient seam folds.
- Section heights are content-driven; no dead fullscreen partitions were added.
- Plot is a separate editorial chapter. People are a separate collage chapter with a full 12-entry roster.
- Archive flat panels are absorbed into editorial, triptych, statement and collage layouts. No brick panels remain under story/inspiration/music/theme groups.
- `.nau-audio` is larger and reads as a wooden/clay radio artifact. Resizing is CSS-only; `.nau-screen` was not changed.
- Forest spore count increased from 14 to 26.
- `teto.png` was cleaned into a transparent cutout and added to the roster and portrait manifest.
- Four Nausicaä WebPs were recompressed for budget. Teto was reduced from 25,719 to 16,579 bytes.
- Hero parallax moved to a clipped pseudo-layer: `scrollHeight == clientHeight` at 1440, 1024, 768, 390 and 320.
- Mobile crypt ground was reframed and its scrim lightened. Hiding the SVG now changes 4.87% of the rendered crypt pixels instead of 0%.
- Final screenshots: `docs/tests/shots/nausicaa-final-after-*.png`.

## Round B2 — readable glass, whole Ohmu, left-pointing cursor

- `AGENTS.md` now defines the brick lock by outcome: opaque text panels (alpha ≥ 0.85) and fixed/min-height void panels fail; translucent content-height glass-plates are allowed and required where bare contrast is below 4.5:1.
- Restored `.nau-glass-plate` on valley, forest, threshold, crypt, people and voice. Dark plates use `rgba(7,16,11,.46)`; light valley/threshold plates use `rgba(250,246,224,.5)`. All have `height:auto`, `min-height:0`, 14px radius, 1px border and 4px blur.
- Artifact captions and manual-drop slots were also lightened below the opaque threshold; their text contrast remains above 15:1.
- Threshold is now a passe-partout showcase: the full `nausicaa-flight-bg.webp` is shown with `object-fit:contain` on the hall-wall ground. The image bounds stay inside the section at 1440 and 390; no CSS crop cuts the Ohmu mass.
- The cursor uses a separate `leaf-cursor-left.svg`; the original `leaf.svg` remains unchanged for the People sigil. Hotspot is `4 4`, aligned with the mirrored leaf tip.
- Screenshots: `docs/tests/shots/nausicaa-fixB2-*.png`.
- Live confirmation by Yariks is still required for the perceived cursor direction and reading comfort.

## Manual portrait drops

These six roster entries deliberately render honest `manual drop` slots until transparent PNGs are supplied:

- `kurotowa`
- `mito`
- `jihl`
- `lastelle`
- `vai-emperor`
- `oh-baba`

Do not replace them with procedural faces. Drop transparent PNGs into `docs/img/scenes/portraits/nausicaa/`, set `image` in the Nausicaä `films.json` roster, and add provenance to `docs/data/character-images.json`.

## Verification

- CLS: `0` at 1440×900 and 390×844.
- Width: `390 == 390`; no horizontal overflow at 1440, 390 or 320.
- Console errors: `0`; local HTTP ≥400: `0`.
- rAF: `1` maximum; ambient rAF: `0`; active events: `0` at rest and ≤1.
- Canvas/WebGL: `0`.
- Text contrast sampled against rendered backgrounds in B2: minimum `10.64:1` at 1440 and `9.39:1` at 390; manual-drop slots `15.52:1` / `15.54:1`.
- Full page walk in B2 at 390 after lazy assets: `983216` bytes; audio transfer: `0`. This is below 1 MB.
- Audio: one `Audio`, one player, 13 tracks, main `track_01`, `preload="none"`.
- Other hall guard: Laputa loads no Nausicaä CSS/route/stats.
- Reduced motion: rAF `0`, no portrait/spore/hero animation, width `390`, console `0`.
- Layout stress: `layout/check.mjs` passes at 1440×900 and 390×844 with no findings.
- RU/EN toggle updates roster labels and manual-drop copy without overflow.

## Taste checker status

- `consistency.mjs --page place --widths 1440,1024,768,390`: `FAIL 140 / WARN 39` after the final real-defect fixes.
- `gate.mjs`: `GATE: FAIL 44 (round 2 of 3)`.
- This is **not** a taste PASS. The remaining failures are mainly universal place-template rules conflicting with the approved diorama brief (fullscreen chapters, CSS parallax, ambient particles, scroll-triggered finite portrait motion, tilted artifact captions, continuous full-bleed grounds), plus pre-existing global film-page structure and the untouched audio-core range label.
- The real Round B defects `hero-screen`, `empty-visual` and `loop-pause` are cleared.
- B2 did not rerun the full taste gate; targeted layout, contrast, glass/void, threshold, cursor and regression locks pass.
- Taste contrast heuristics still report busy-ground text below 4.5:1 in some crops; rendered-pixel sampling measures the same text above 4.5:1. Do not add solid panels just to satisfy that heuristic.

## Main-page soundtrack seeking

- The catalog seek control is correct. Local `python -m http.server` answers `Range` requests with `200 OK` instead of `206 Partial Content`, so Chrome restarts the MP3 instead of seeking.
- On the temporary Range-capable server, the same main-page control moved `1.117s → 195.65s`.
- GitHub Pages was confirmed to return `206 Partial Content` with `Content-Range` for a static asset. The Nausicaä MP3 is not deployed yet, so the live MP3 response cannot be tested until it is committed and published.
- No audio-core, catalog-player or iframe logic was changed for this diagnosis.

## Round V entry points

1. Motifs 1/3 only: wind navigation and journal contents. This is the next approved round.
2. Supply the six missing transparent portrait PNGs; keep the manual-drop fallback until then.
3. Confirm live YouTube playback and the B2 cursor/readability in Yariks’s browser. Headless iframe creation is intermittent.
4. Do **not** return the rejected poster fallback or floating Ohmu child. Do not add brick panels, dead partitions, solid canvases, seam haze or procedural faces.
5. Keep the protected audio/iframe/consent/drawer layer untouched unless the user explicitly opens that scope.

## Commit scope

Stage only:

- `AGENTS.md`
- `docs/film.html`
- `docs/css/scene-nausicaa.css`
- `docs/js/scenes/nausicaa.js`
- `docs/img/icons/leaf-cursor-left.svg`
- `docs/tests/shots/nausicaa-fixB2-*.png`
- this handoff

The original `docs/img/icons/leaf.svg` is unchanged. Leave all unrelated working-tree changes unstaged, especially `docs/js/player/adapters/youtube.js`, `docs/js/player/index.js`, `docs/js/film.js`, `docs/js/audio*.js`, `docs/js/audio-manager.js`, consent/drawer/settings files, other halls, audio data and unrelated assets.
