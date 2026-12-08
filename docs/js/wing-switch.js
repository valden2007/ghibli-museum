// A cross-wing transition at the end of every film hall.

import { getLang } from './i18n.js';
import { loadDirectors } from './data.js?v=20261208-studio12';

let directorsPromise = null;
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

function side(director, lang, direction) {
  const ui = TEXT[lang] || TEXT.ru;
  const link = document.createElement('a');
  link.className = `wing-switch__side wing-switch__side--${direction}`;
  link.href = `index.html#director-${director.id}`;
  const label = direction === 'prev' ? ui.previous : ui.next;
  link.append(
    tag('span', 'wing-switch__direction', label),
    tag('strong', 'wing-switch__name', name(director, lang)),
    tag('span', 'wing-switch__meta', `${wing(director, lang)} · ${ui.films(count(director))}`)
  );
  return link;
}

export async function mountWingSwitch(film, lang = getLang()) {
  if (!film?.id) return;
  const token = ++sequence;
  if (!directorsPromise) directorsPromise = loadDirectors();
  let directors;
  try {
    directors = await directorsPromise;
  } catch (error) {
    console.warn(error.message);
    return;
  }
  if (token !== sequence) return;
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

  const links = tag('div', 'wing-switch__links');
  if (prev) links.append(side(prev, lang, 'prev'));
  if (next) links.append(side(next, lang, 'next'));
  if (!prev || !next) {
    const all = tag('a', 'wing-switch__all', ui.all);
    all.href = 'index.html#films';
    links.append(all);
  }
  inner.append(links);
  section.append(inner);
  (document.querySelector('main') || document.body).append(section);
}
