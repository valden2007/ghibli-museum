// A cross-wing transition at the end of every film hall.

import { getLang } from './i18n.js';
import { loadDirectors, loadFilms } from './data.js?v=20261208-studio21';

let dataPromise = null;
let sequence = 0;

const TEXT = {
  ru: {
    kicker: 'Переход между крыльями',
    title: 'Дальше по музею',
    previous: '← Предыдущее крыло',
    next: 'Следующее крыло →',
    films: (n) => `${n} ${n === 1 ? 'фильм' : n >= 2 && n <= 4 ? 'фильма' : 'фильмов'}`,
    all: 'Вся фильмография →',
  },
  en: {
    kicker: 'Between the wings',
    title: 'Continue through the museum',
    previous: '← Previous wing',
    next: 'Next wing →',
    films: (n) => `${n} ${n === 1 ? 'film' : 'films'}`,
    all: 'Full filmography →',
  },
};

function tag(name, className, text) {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function name(director, lang) {
  return director.name?.[lang] || director.name?.ru || director.id;
}

function wing(director, lang) {
  return director.wing?.[lang] || director.wing?.ru || '';
}

function count(director) {
  return (director.filmIds || director.films || []).length;
}

function side(director, lang, direction, filmById) {
  const ui = TEXT[lang] || TEXT.ru;
  const link = document.createElement('a');
  link.className = `wing-switch__side wing-switch__side--${direction}`;
  const firstId = (director.filmIds || [])[0];
  link.href = firstId ? `film.html?id=${encodeURIComponent(firstId)}` : 'index.html#films';
  link.style.setProperty('--wing-side-accent', director.theme?.accent || 'currentColor');

  const copy = tag('span', 'wing-switch__copy');
  copy.append(
    tag('span', 'wing-switch__direction', direction === 'prev' ? ui.previous : ui.next),
    tag('strong', 'wing-switch__name', name(director, lang)),
    tag('span', 'wing-switch__meta', `${wing(director, lang)} · ${ui.films(count(director))}`)
  );

  const covers = tag('span', 'wing-switch__films');
  covers.setAttribute('aria-hidden', 'true');
  (director.filmIds || []).slice(0, 3).forEach((id) => {
    const film = filmById.get(id);
    if (!film?.cover) return;
    const img = document.createElement('img');
    img.src = film.cover;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    covers.append(img);
  });

  const seal = tag('span', 'wing-switch__seal', director.theme?.seal || '');
  seal.setAttribute('aria-hidden', 'true');

  if (direction === 'prev') link.append(covers, copy, seal);
  else link.append(copy, covers, seal);
  return link;
}

function buildWingIndex(directors, current, lang) {
  const nav = tag('nav', 'wing-switch__index');
  nav.setAttribute('aria-label', lang === 'en' ? 'All wings' : 'Все крылья');
  directors.forEach((director, index) => {
    const firstId = (director.filmIds || [])[0];
    const link = document.createElement('a');
    link.className = 'wing-switch__chip';
    link.href = firstId ? `film.html?id=${encodeURIComponent(firstId)}` : 'index.html#films';
    link.style.setProperty('--chip-accent', director.theme?.accent || 'currentColor');
    if (director.id === current.id) link.setAttribute('aria-current', 'true');
    link.append(
      tag('span', 'wing-switch__chip-no', String(index + 1).padStart(2, '0')),
      tag('span', 'wing-switch__chip-name', name(director, lang)),
      tag('span', 'wing-switch__chip-seal', director.theme?.seal || '')
    );
    nav.append(link);
  });
  return nav;
}

export async function mountWingSwitch(film, lang = getLang()) {
  if (!film?.id) return;
  const token = ++sequence;
  if (!dataPromise) dataPromise = Promise.all([loadDirectors(), loadFilms()]);
  let directors;
  let films;
  try {
    [directors, films] = await dataPromise;
  } catch (error) {
    console.warn(error.message);
    return;
  }
  if (token !== sequence) return;
  const filmById = new Map((films || []).map((item) => [item.id, item]));
  const index = directors.findIndex((director) =>
    director.name?.ru === film.director || director.name?.en === film.director
  );
  if (index < 0) return;

  document.querySelector('.wing-switch')?.remove();
  const ui = TEXT[lang] || TEXT.ru;
  const current = directors[index];
  const prev = directors[index - 1];
  const next = directors[index + 1];

  const section = tag('section', 'wing-switch');
  section.setAttribute('aria-label', ui.kicker);
  const inner = tag('div', 'wing-switch__inner');
  inner.append(
    tag('p', 'wing-switch__kicker', `${ui.kicker} · ${wing(current, lang)}`),
    tag('h2', 'wing-switch__title', ui.title)
  );

  inner.append(buildWingIndex(directors, current, lang));

  const links = tag('div', 'wing-switch__links');
  if (prev) links.append(side(prev, lang, 'prev', filmById));
  if (next) links.append(side(next, lang, 'next', filmById));
  inner.append(links);
  section.append(inner);
  (document.querySelector('main') || document.body).append(section);

  // A compact transition at the top of the hall, so the next wing is visible
  // without scrolling through every section first.
  document.querySelector('.wing-switch__hero')?.remove();
  const heroHost = document.querySelector('#film-hero .film-hero-content');
  const target = next || prev;
  if (heroHost && target) {
    const firstId = (target.filmIds || [])[0];
    const heroLink = document.createElement('a');
    heroLink.className = 'wing-switch__hero';
    heroLink.href = firstId ? `film.html?id=${encodeURIComponent(firstId)}` : 'index.html#films';
    heroLink.textContent = lang === 'en'
      ? `${next ? 'Next' : 'Previous'} wing: ${name(target, lang)} →`
      : `${next ? 'Следующее' : 'Предыдущее'} крыло: ${name(target, lang)} →`;
    heroHost.append(heroLink);
  }
}
