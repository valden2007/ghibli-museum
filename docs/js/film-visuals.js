// Two full-bleed scene bands for the non-Miyazaki halls. The stills stay
// sharp — the plate is a glass layer on one side, not a blurred wash over the
// whole frame. Stage, gallery and bands each use a different still.

const HAYAO = new Set([
  'nausicaa', 'laputa', 'totoro', 'kiki', 'porco-rosso', 'mononoke',
  'spirited-away', 'howl', 'ponyo', 'wind-rises', 'boy-heron',
]);

const DIRECTOR = {
  'Исао Такахата': 'takahata',
  'Томоми Мотидзуки': 'mochizuki',
  'Ёсифуми Кондо': 'kondo',
  'Хироюки Морита': 'morita',
  'Горо Миядзаки': 'goro',
  'Хиромаса Ёнэбаяси': 'yonebayashi',
  'Михаэль Дудок де Вит': 'de-wit',
};

const SEAL = {
  takahata: '高畑',
  mochizuki: '望',
  kondo: '近',
  morita: '森',
  goro: '吾',
  yonebayashi: '米',
  'de-wit': '亀',
};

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

function firstSentence(value, lang) {
  const text = pick(value, lang);
  const match = text.match(/^[^.!?]+[.!?]/);
  return (match ? match[0] : text).trim();
}

function band(film, lang, { file, side, index, quote, caption }) {
  const slug = DIRECTOR[film.director] || 'takahata';
  const section = tag('section', `film-scene-band film-scene-band--${slug} film-scene-band--${side}`);
  section.dataset.filmVisual = 'band';
  section.setAttribute('aria-label', lang === 'en' ? 'Film scene' : 'Кадр фильма');

  const img = document.createElement('img');
  img.className = 'film-scene-band__img';
  img.src = file;
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  section.append(img);

  const shade = tag('span', 'film-scene-band__shade');
  shade.setAttribute('aria-hidden', 'true');
  section.append(shade);

  const inner = tag('div', 'film-scene-band__inner');
  const plate = tag('div', 'film-scene-band__plate');
  plate.append(
    tag('p', 'film-scene-band__kicker', lang === 'en' ? `Film scene · ${index + 1}` : `Кадр фильма · ${index + 1}`),
    tag('p', 'film-scene-band__quote', quote),
    tag('p', 'film-scene-band__caption', caption),
  );
  inner.append(plate);
  section.append(inner);
  return section;
}

export function enhanceFilmVisuals(film, lang = 'ru') {
  if (!film?.id) return;
  if (HAYAO.has(film.id)) {
    delete document.body.dataset.directorStyle;
    return;
  }

  document.querySelectorAll('[data-film-visual]').forEach((node) => node.remove());
  document.querySelectorAll('.film-section--bg').forEach((section) => {
    section.classList.remove('film-section--bg');
    section.style.removeProperty('--section-bg');
  });
  document.querySelectorAll('.film-section--spread').forEach((section) => {
    section.classList.remove('film-section--spread', 'film-section--spread-left');
  });

  const base = `img/scenes/${film.id}`;
  const title = pick(film.title, lang);
  const tagline = pick(film.tagline, lang);
  const opinion = firstSentence(film.opinion, lang) || pick(film.synopsis, lang);
  const first = `${base}/still-7.webp`;
  const second = `${base}/still-8.webp`;
  const slug = DIRECTOR[film.director] || 'takahata';
  document.body.dataset.directorStyle = slug;

  const content = document.getElementById('film-content');
  if (content) {
    const plaque = tag('div', 'hall-director');
    plaque.dataset.filmVisual = 'director';
    plaque.append(
      tag('span', 'hall-director__seal', SEAL[slug] || ''),
      tag('span', 'hall-director__name', pick(film.director, lang)),
      tag('span', 'hall-director__wing', lang === 'en' ? 'wing hall' : 'зал крыла'),
    );
    content.prepend(plaque);

    const photo = tag('figure', 'film-section-photo');
    photo.dataset.filmVisual = 'photo';
    const img = document.createElement('img');
    img.src = `${base}/still-9.webp`;
    img.alt = film.id === 'grave-fireflies'
      ? (lang === 'en' ? 'The family before the war' : 'Семья до войны')
      : '';
    img.width = 1600;
    img.height = 900;
    img.loading = 'lazy';
    img.decoding = 'async';
    const photoCaption = film.id === 'grave-fireflies'
      ? (lang === 'en' ? 'Family · before the war' : 'Семья · до войны')
      : `${title} · ${lang === 'en' ? 'still' : 'кадр'}`;
    photo.append(img, tag('figcaption', 'film-section-photo__cap', photoCaption));
    const world = document.getElementById('world');
    if (world) {
      const heading = world.querySelector('h2');
      if (heading) heading.after(photo);
      else world.prepend(photo);
    }
  }
  const sides = film.id === 'grave-fireflies'
    ? ['left', 'left']
    : {
      mochizuki: ['right', 'left'],
      morita: ['right', 'left'],
      yonebayashi: ['right', 'left'],
      'de-wit': ['left', 'left'],
    }[slug] || ['left', 'right'];
  const picks = [
    { anchor: 'plot', file: first, side: sides[0], index: 0, quote: tagline, caption: title },
    { anchor: 'themes', file: second, side: sides[1], index: 1, quote: opinion, caption: title },
  ];

  picks.forEach((config) => {
    const anchor = document.getElementById(config.anchor);
    if (!anchor) return;
    anchor.after(band(film, lang, config));
  });

  const gallery = document.getElementById('gallery');
  if (gallery) gallery.classList.add('film-section--mosaic');
}
