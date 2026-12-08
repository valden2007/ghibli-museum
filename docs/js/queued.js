import { initI18n, getLang, onLangChange, setLang } from './i18n.js';
import { initNav } from './nav.js';
import { createMotionController } from './motion.js';
import { get as getSettings } from './settings.js';
import { loadDirectors, loadFilms } from './data.js?v=20261208-studio12';

const COPY = {
  ru: {
    notFoundTitle: 'Карточка не найдена',
    notFoundText: 'Такой карточки нет в фильмографии. Вернись к списку фильмов и выбери режиссёра.',
    backFilms: '← К фильмографии',
    status: 'Зал собирается',
    text: 'Карточка фильма уже стоит в фильмографии, но экспозиция зала ещё не собрана. Мы не показываем недоделанный зал: выбери готовый зал или вернись позже.',
    directorLink: (name) => `← К фильмографии ${name}`,
    source: 'Источник карточки',
    foot: 'Фильмография студии · карточка без оформленного зала',
    meta: (director, year) => `${director} · ${year}`,
    title: (title) => `${title} — зал собирается`,
  },
  en: {
    notFoundTitle: 'Card not found',
    notFoundText: 'This card is not in the filmography. Go back to the film list and choose a director.',
    backFilms: '← Back to the filmography',
    status: 'Hall in preparation',
    text: 'The film card is already in the filmography, but its hall has not been assembled yet. We do not show unfinished halls: pick a finished one or come back later.',
    directorLink: (name) => `← ${name} filmography`,
    source: 'Card source',
    foot: 'Studio filmography · a card without a finished hall',
    meta: (director, year) => `${director} · ${year}`,
    title: (title) => `${title} — hall in preparation`,
  },
};

const params = new URLSearchParams(location.search);
const filmId = params.get('id') || '';
const coverEl = document.querySelector('#queued-cover');
const kickerEl = document.querySelector('#queued-kicker');
const titleEl = document.querySelector('#queued-title');
const metaEl = document.querySelector('#queued-meta');
const statusEl = document.querySelector('#queued-status');
const textEl = document.querySelector('#queued-text');
const backEl = document.querySelector('#queued-back');
const directorEl = document.querySelector('#queued-director');
const sourceEl = document.querySelector('#queued-source');
const footEl = document.querySelector('#queued-foot');

let directors = [];
let allFilms = [];
let director = null;
let film = null;

function langText(lang) {
  return COPY[lang] || COPY.ru;
}

function pickName(value, lang) {
  return value?.[lang] || value?.ru || '';
}

function render() {
  const lang = getLang();
  const copy = langText(lang);

  if (!director || !film) {
    document.title = 'Ghibli Museum';
    if (coverEl) coverEl.closest('.queued-card__cover')?.setAttribute('hidden', '');
    if (kickerEl) kickerEl.textContent = 'Ghibli Museum';
    if (titleEl) titleEl.textContent = copy.notFoundTitle;
    if (metaEl) metaEl.textContent = '';
    if (statusEl) statusEl.textContent = '';
    if (textEl) textEl.textContent = copy.notFoundText;
    if (backEl) {
      backEl.href = 'index.html#films';
      backEl.textContent = copy.backFilms;
    }
    if (directorEl) {
      directorEl.href = 'index.html#films';
      directorEl.textContent = copy.backFilms;
    }
    if (sourceEl) sourceEl.hidden = true;
    if (footEl) footEl.textContent = copy.foot;
    return;
  }

  const name = pickName(director.name, lang);
  const title = pickName(film.title, lang);
  document.title = copy.title(title);
  if (coverEl) {
    coverEl.closest('.queued-card__cover')?.removeAttribute('hidden');
    coverEl.src = film.cover || '';
    coverEl.alt = lang === 'en' ? `Poster for ${title}` : `Постер «${title}»`;
  }
  if (kickerEl) kickerEl.textContent = name;
  if (titleEl) titleEl.textContent = title;
  if (metaEl) metaEl.textContent = copy.meta(name, film.year);
  if (statusEl) statusEl.textContent = copy.status;
  if (textEl) textEl.textContent = copy.text;
  if (backEl) {
    backEl.href = `index.html#director-${director.id}`;
    backEl.textContent = copy.backFilms;
  }
  if (directorEl) {
    directorEl.href = `index.html#director-${director.id}`;
    directorEl.textContent = copy.directorLink(name);
  }
  if (sourceEl) {
    sourceEl.hidden = !film.source;
    if (film.source) sourceEl.href = film.source;
    sourceEl.textContent = copy.source;
  }
  if (footEl) footEl.textContent = copy.foot;
}

function initLangSwitch() {
  document.querySelectorAll('.lang-switch button[data-lang]').forEach((button) => {
    button.addEventListener('click', () => setLang(button.dataset.lang));
    button.classList.toggle('active', button.dataset.lang === getLang());
  });
  onLangChange((lang) => {
    document.querySelectorAll('.lang-switch button[data-lang]').forEach((button) => {
      button.classList.toggle('active', button.dataset.lang === lang);
    });
    render();
  });
}

async function init() {
  await initI18n();
  const settings = getSettings();
  const motion = createMotionController();
  const lenis = motion.setEffects(settings.effects);
  initNav(lenis);
  initLangSwitch();

  try {
    const [directorData, filmData] = await Promise.all([loadDirectors(), loadFilms()]);
    directors = directorData;
    allFilms = filmData;
    for (const item of directors) {
      const entries = Array.isArray(item.films)
        ? item.films
        : (item.filmIds || []).map((id) => allFilms.find((entry) => entry.id === id)).filter(Boolean);
      const found = entries.find((entry) => entry.id === filmId);
      if (found) {
        // A finished hall owns this URL now; old cards should land in the hall.
        if (item.status === 'ready') {
          location.replace(`film.html?id=${encodeURIComponent(filmId)}`);
          return;
        }
        director = item;
        film = found;
        break;
      }
    }
  } catch (error) {
    console.error(error);
  }

  render();
}

init().catch((error) => {
  console.error(error);
  render();
});
