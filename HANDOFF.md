# Handoff — Nausicaa place hall

## State

- Branch: `design-v2`
- Page: `film.html?id=nausicaa`
- Base feature commit: `752e680`
- Round A commit: `40a96a8`
- Round B commit: `e92fcd7` — final museum-wall and taste-layout pass.
- Round B2 commit: `398e78a` — glass-plate restoration, unclipped threshold and mirrored cursor.
- Round V polish commit: `5d204a3` — measured nav offset, readable collage, YouTube mount repair, gallery/credits.
- Round G: this commit — unclip text, nav gap, large Voice artifact, archive alignment, gallery 2×2, visible YouTube error state.
- Local server: `http://127.0.0.1:8000/film.html?id=nausicaa`
- Scene files: `docs/css/scene-nausicaa.css`, `docs/js/scenes/nausicaa.js`
- Integration: `docs/film.html`
- The five confirmed stills are local WebP assets in `docs/img/scenes/nausicaa/`.
- Sound core files were not edited in Round B, B2, V-polish or G. The scene keeps one `Audio`, 13 tracks, `track_01`, `preload="none"`, and the existing drawer/collapsed-widget behavior. The widget is visually anchored into the radio artifact with CSS anchor positioning instead of moving the custom element and recreating its `Audio`.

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
- `archive` → `#creation`, `#inspiration`, `#crew`, `#themes`, `#gallery`, `#opinion`; Sources are replaced by one archive credits disclosure.
- People are rendered from `films.json` into the separate collage chapter; there is no `people` content slot.

## Moments

- Ambient: 26 CSS spores in the forest, no rAF.
- Hero: small CSS scroll-driven parallax on a clipped pseudo-layer, no JS rAF and no hero scroll overflow.
- Rare automatic Ohmu event: removed in Round A. Ohmu now appears only in the confirmed flight still, crypt artifact and roster PNG.
- Signature interaction: seed beacon button, Enter/Space, one GSAP timeline at a time, repeat clicks do not accumulate.
- People: Nausicaä, Yupa, Asbel and Kushana are visible by default in a non-overlapping grid. “Остальные” reveals the other eight, including six manual-drop slots. Captions sit below each visual slot; portrait motion is finite CSS-only breathing, not an endless loop.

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

## Round V polish — nav, collage, trailer, archive

- Fixed-nav height is measured with `getBoundingClientRect()` and published as `--nau-nav-height` (69px desktop, 64px mobile in headless). All Nausicaä chapters/titles and the `#crypt`, `#people`, `#voice` aliases use it as `scroll-margin-top`.
- The character collage now shows four principal portraits by default and eight others after the button. Captions are one line below each slot; manual-drop labels are below material frames. Image/image and image/foreign-caption intersections are zero.
- The YouTube trailer was mounted twice: once in `init()` and again in `renderText()`, which cleared the first async player. The duplicate mount is removed. The IFrame API loader now shares one promise, registers readiness before inserting the script and rejects a missing `videoId`.
- Headless YT stub proof: one `YT.Player` with `zaskbIZtfxQ`, one iframe inside `.nau-screen`, no poster, and the play click calls `playVideo`. Live YouTube playback still requires Yariks’s browser.
- Gallery uses the five existing local Nausicaä WebPs with world-material captions. Sources are removed from the archive and replaced by one expandable credits line.
- Mobile “Voice” keeps its glass-plate but is back in normal flow, so heading, radio and trailer read in order.
- Screenshots: `docs/tests/shots/nausicaa-fixV-*.png`.

## Round G — text, nav gap, Voice, archive, gallery

- Editorial blocks are vertical label→content stacks. This removed the 3px glass-plate overflow at 1440 and the dead horizontal gap in History/Crew. Text columns stay ≤62ch, glass keeps `overflow:visible` and extra right padding.
- Scroll margin is measured nav height + 10px: `79px` desktop, `74px` mobile. `#archive` alias added; `#crypt/#people/#voice/#archive` keep headings clear of the fixed nav.
- Voice is a two-column artifact: title left, radio and 16:9 trailer right. At 1440 the trailer is `507×285`; radio is `285×190`. Mobile stacks title, radio, trailer.
- YouTube loading/error is no longer hidden by the global `.player-youtube` rule. A blocked/failed API shows a visible message and direct YouTube link. The loader has a 12s timeout and runtime `onError` events reach the UI.
- Headless YT stub: one constructor, `zaskbIZtfxQ`, `playVideo`, iframe inside screen, no poster. Blocked-API proof shows the error/link state instead of a black square.
- Triptych columns share one top edge. History/Crew labels sit directly above content.
- Gallery is a real 2-column grid: four frames in 2×2 and the fifth Ohmu frame full-width. All five src files load; no empty slots.
- People root contour was made slightly more visible at 768px to clear the remaining false `empty-visual`; roster/collage structure is unchanged.
- Screenshots: `docs/tests/shots/nausicaa-fixG-*.png`.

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
- Text contrast in G: minimum `5.63:1` at 1440 and `5.30:1` at 390.
- Full page walk in G: `988064` bytes; audio transfer `0`. Below 1 MB.
- Text overflow lock: `scrollWidth == clientWidth` for forest/crypt/voice containers and their text at 1440/390.
- Nav lock: measured `69/64px`; applied scroll margin `79/74px`; anchor headings not clipped.
- Voice lock: trailer `507×285` and radio `285×190` at 1440; loading/error overlay visible when YouTube is blocked.
- Archive lock: triptych top edges equal at 1440; History/Crew label and content share one column with <24px gap.
- Gallery lock: 2 columns at 1440/390, five loaded images, no empty slots.
- Trailer DOM proof: one YT constructor, `videoId=zaskbIZtfxQ`, `playVideo`, iframe inside screen, no poster; blocked API shows direct YouTube link.
- Audio: one `Audio`, one player, 13 tracks, main `track_01`, `preload="none"`.
- Other hall guard: Laputa loads no Nausicaä CSS/route/stats.
- Reduced motion: rAF `0`, no portrait/spore/hero animation, width `390`, console `0`.
- Layout stress: `layout/check.mjs` passes at 1440×900 and 390×844 with no findings.
- RU/EN toggle updates roster labels and manual-drop copy without overflow.

## Taste checker status

- `consistency.mjs --page place --widths 1440,1024,768,390`: `FAIL 145 / WARN 49` after G.
- Filtered against the approved diorama/global-structure whitelist, real FAIL count is `0`: `empty-visual`, `cut-text`, `overlap-text`, `scroll-clip`, `hero-screen` and `top-stagger` are clear.
- Remaining failures are expected universal place-template conflicts: fullscreen chapters, CSS parallax, ambient particles, finite portrait motion, tilted artifacts, required below-slot captions, collage asymmetry, photo upscale and inherited global film-page structure.
- `gate.mjs` was not rerun for G; the consistency filter, layout check and regression locks are the acceptance evidence.

## Main-page soundtrack seeking

- The catalog seek control is correct. Local `python -m http.server` answers `Range` requests with `200 OK` instead of `206 Partial Content`, so Chrome restarts the MP3 instead of seeking.
- On the temporary Range-capable server, the same main-page control moved `1.117s → 195.65s`.
- GitHub Pages was confirmed to return `206 Partial Content` with `Content-Range` for a static asset. The Nausicaä MP3 is not deployed yet, so the live MP3 response cannot be tested until it is committed and published.
- No audio-core or catalog seek logic was changed. The iframe loader/error state was repaired separately in V-polish and G.

## Next round — V motifs

1. Implement only motifs 1/3: wind navigation and journal contents / TOC.
2. Keep the G text/nav/Voice/archive/gallery fixes and the V-polish collage/YouTube repair intact.
3. Supply the six missing transparent portrait PNGs when available; keep the manual-drop fallback until then.
4. Confirm live YouTube playback, AdBlock behavior and the B2 cursor/readability in Yariks’s browser.
5. Do **not** return the rejected poster mode or floating Ohmu child. Do not add brick panels, dead partitions, solid canvases, seam haze or procedural faces.
6. Keep the protected audio/consent/drawer layer untouched unless the user explicitly opens that scope.

## Commit scope

Stage only:

- `HANDOFF.md`
- `docs/film.html`
- `docs/css/scene-nausicaa.css`
- the YouTube timeout/error hunks in `docs/js/player/adapters/youtube.js`
- the player error-state hunks in `docs/js/player/index.js`
- `docs/tests/shots/nausicaa-fixG-*.png`

Leave all unrelated working-tree changes unstaged, especially the pre-existing player quality/fullscreen controls, `docs/js/audio*.js`, `docs/js/audio-manager.js`, consent/drawer/settings files, other halls, audio data and unrelated assets. Protected paths must be absent from the commit diff.
