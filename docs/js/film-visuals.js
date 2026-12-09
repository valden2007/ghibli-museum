// Extra visual chapters for the non-Miyazaki halls: a full-width film
// vitrine, editorial image spreads and a mosaic gallery. The images are the
// same official stills/posters already used by the hall, so the page gets
// more atmosphere without new assets.

const HAYAO = new Set([
  'nausicaa', 'laputa', 'totoro', 'kiki', 'porco-rosso', 'mononoke',
  'spirited-away', 'howl', 'ponyo', 'wind-rises', 'boy-heron',
]);

function tag(name, className, text) {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function pick(value, lang, fallback = '') {
  if (!value) return fallback;
  if (typeof value === 'string') return value;
  return value[lang] || value.ru || value.en || fallback;
}

function imageInfo(film, image, index, lang) {
  const file = typeof image === 'string' ? image : image.file;
  if (!file) return null;
  return {
    file,
    caption: pick(image.caption, lang, pick(image.alt, lang, `${pick(film.title, lang)} · кадр ${index + 1}`)),
    alt: pick(image.alt, lang, pick(film.title, lang)),
  };
}

function buildVitrine(film, lang) {
  const images = (film.images || []).map((image, index) => imageInfo(film, image, index, lang)).filter(Boolean);
  const hero = `img/scenes/${film.id}/hero.webp`;
  const cover = film.cover ? { file: film.cover, alt: pick(film.title, lang) } : null;
  if (!images.length && !cover) return null;

  const section = tag('section', 'film-vitrine');
  section.dataset.filmVisual = 'vitrine';
  section.setAttribute('aria-label', lang === 'en' ? 'Film vitrine' : 'Витрина фильма');

  const heroImg = document.createElement('img');
  heroImg.className = 'film-vitrine__hero';
  heroImg.src = hero;
  heroImg.alt = '';
  heroImg.loading = 'lazy';
  heroImg.decoding = 'async';
  section.append(heroImg);

  const mark = tag('span', 'film-vitrine__mark', String(film.year || ''));
  mark.setAttribute('aria-hidden', 'true');
  section.append(mark);

  const inner = tag('div', 'film-vitrine__inner');
  const copy = tag('div', 'film-vitrine__copy');
  copy.append(
    tag('p', 'film-vitrine__kicker', `${pick(film.year, lang)} · ${pick(film.director, lang)}`),
    tag('h2', 'film-vitrine__quote', `«${pick(film.tagline, lang)}»`),
    tag('p', 'film-vitrine__meta', lang === 'en'
      ? `${images.length} frames · one hall`
      : `${images.length} кадра · один зал`),
  );

  const frames = tag('div', 'film-vitrine__frames');
  const main = images[0];
  if (main) {
    const figure = tag('figure', 'fv-frame fv-frame--main');
    const img = document.createElement('img');
    img.src = main.file;
    img.alt = main.alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    figure.append(img, tag('figcaption', 'fv-frame__cap', main.caption));
    frames.append(figure);
  }
  images.slice(1, 3).forEach((image, index) => {
    const figure = tag('figure', `fv-frame fv-frame--small fv-frame--${index + 1}`);
    const img = document.createElement('img');
    img.src = image.file;
    img.alt = image.alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    figure.append(img);
    frames.append(figure);
  });
  if (cover) {
    const figure = tag('figure', 'fv-frame fv-frame--poster');
    const img = document.createElement('img');
    img.src = cover.file;
    img.alt = cover.alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    figure.append(img);
    frames.append(figure);
  }

  inner.append(copy, frames);
  section.append(inner);
  return section;
}

function spreadFor(film, sectionId, image, lang, index) {
  const info = imageInfo(film, image, index, lang);
  if (!info) return null;
  const figure = tag('figure', 'film-spread__media');
  figure.dataset.filmVisual = 'spread';
  const img = document.createElement('img');
  img.src = info.file;
  img.alt = info.alt;
  img.loading = 'lazy';
  img.decoding = 'async';
  figure.append(img, tag('figcaption', 'film-spread__cap', info.caption));
  figure.dataset.section = sectionId;
  return figure;
}

function addSpreads(film, lang) {
  const images = film.images || [];
  const picks = [
    ['world', images[0]],
    ['plot', images[1]],
    ['creation', images[2]],
    ['inspiration', film.cover],
    ['opinion', film.cover],
  ];
  let index = 0;
  picks.forEach(([sectionId, image]) => {
    const section = document.getElementById(sectionId);
    if (!section || !image) return;
    const old = section.querySelector('.film-spread__media');
    if (old) old.remove();
    const figure = spreadFor(film, sectionId, image, lang, index);
    if (!figure) return;
    section.classList.add('film-section--spread');
    section.classList.toggle('film-section--spread-left', index % 2 === 0);
    const heading = section.querySelector('h2');
    if (heading) heading.after(figure);
    else section.prepend(figure);
    index += 1;
  });
}

export function enhanceFilmVisuals(film, lang = 'ru') {
  if (!film?.id || HAYAO.has(film.id)) return;
  document.querySelectorAll('[data-film-visual="vitrine"]').forEach((node) => node.remove());
  document.querySelectorAll('.film-spread__media').forEach((node) => node.remove());
  document.querySelectorAll('.film-section--spread').forEach((section) => {
    section.classList.remove('film-section--spread', 'film-section--spread-left');
  });

  const vitrine = buildVitrine(film, lang);
  const content = document.getElementById('film-content');
  if (vitrine && content) content.before(vitrine);

  addSpreads(film, lang);

  const gallery = document.getElementById('gallery');
  if (gallery) gallery.classList.add('film-section--mosaic');
}
