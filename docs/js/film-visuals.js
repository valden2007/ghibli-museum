// Film stills as full-panel backgrounds for the non-Miyazaki halls. This is
// deliberately not a second gallery: one different still per text chapter,
// with a per-film scrim, so the hall reads as rooms rather than cards.

const HAYAO = new Set([
  'nausicaa', 'laputa', 'totoro', 'kiki', 'porco-rosso', 'mononoke',
  'spirited-away', 'howl', 'ponyo', 'wind-rises', 'boy-heron',
]);

const BG_SECTIONS = ['world', 'plot', 'inspiration'];

export function enhanceFilmVisuals(film) {
  if (!film?.id || HAYAO.has(film.id)) return;

  document.querySelectorAll('[data-film-visual]').forEach((node) => node.remove());
  document.querySelectorAll('.film-section--bg').forEach((section) => {
    section.classList.remove('film-section--bg');
    section.style.removeProperty('--section-bg');
  });
  document.querySelectorAll('.film-section--spread').forEach((section) => {
    section.classList.remove('film-section--spread', 'film-section--spread-left');
  });

  // The custom property is consumed inside film-visuals.css, so its relative
  // URLs resolve from /css/. Climb one level to the site root.
  const base = `../img/scenes/${film.id}`;
  const cover = film.cover ? `../${film.cover}` : `${base}/hero.webp`;
  const picks = film.id === 'grave-fireflies'
    ? [`${base}/still-1.webp`, `${base}/still-2.webp`, cover]
    : [`${base}/still-7.webp`, `${base}/still-8.webp`, cover];

  BG_SECTIONS.forEach((id, index) => {
    const section = document.getElementById(id);
    if (!section || !picks[index]) return;
    section.classList.add('film-section--bg');
    section.style.setProperty('--section-bg', `url("${picks[index]}")`);
  });

  const gallery = document.getElementById('gallery');
  if (gallery) gallery.classList.add('film-section--mosaic');
}
