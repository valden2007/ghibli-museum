import { loadFilms, loadImages, loadDirectors } from './data.js?v=20261208-studio12';
import { initI18n, getLang, onLangChange, setLang } from './i18n.js';
import { get as getSettings, set as setSettings, subscribe as subscribeSettings } from './settings.js';
import { createMotionController } from './motion.js';
import { initNav } from './nav.js?v=20261208-studio12';
import { initHero } from './hero.js?v=20261208-studio12';
import { initGate, shouldShowGate } from './gate.js';
import { initReveal } from './reveal.js';
import { initTimeline } from './timeline.js?v=20261208-studio12';

import { renderDirectorWings } from './director-wings.js?v=20261208-studio12';
import './film-audio-player.js?v=20261208-studio12';

const wingsEl = document.querySelector('#director-wings');
const filtersEl = document.querySelector('#film-filters');
const filmsSection = document.querySelector('.films-section');

const sceneBackdrop = document.createElement('div');
sceneBackdrop.className = 'scene-backdrop';
filmsSection?.prepend(sceneBackdrop);

const filmsDecor = document.createElement('img');
filmsDecor.className = 'films-decor';
filmsDecor.alt = '';
filmsDecor.setAttribute('aria-hidden', 'true');
filmsSection?.append(filmsDecor);

let decorLoaded = false;

function applyIdle() {
  if (filmsSection) filmsSection.classList.remove('is-world');
  sceneBackdrop.classList.remove('is-active');
  sceneBackdrop.style.background = '';
  filmsDecor.style.opacity = '0';
  filmsDecor.removeAttribute('src');
  decorLoaded = false;
}

function applyWorld(detail) {
  if (!detail) return;
  const palette = Array.isArray(detail.palette) ? detail.palette : [];
  if (filmsSection) {
    filmsSection.classList.add('is-world');
    palette.forEach((c, i) => filmsSection.style.setProperty(`--c${i + 1}`, c));
  }
  // global backdrop tint
  if (palette.length) {
    sceneBackdrop.style.background = `radial-gradient(ellipse at 30% 20%, ${palette[0]}33, transparent 60%), radial-gradient(ellipse at 70% 80%, ${palette[2] || palette[0]}22, transparent 60%)`;
    sceneBackdrop.classList.add('is-active');
  }
  // decor slot
  const decorInfo = imagesData[detail.id]?.decor;
  if (decorInfo && decorInfo.file) {
    const img = new Image();
    img.onload = () => {
      filmsDecor.src = decorInfo.file;
      filmsDecor.alt = decorInfo.alt || '';
      filmsDecor.style.opacity = '0.6';
      decorLoaded = true;
    };
    img.onerror = () => {
      console.log(`missing decor: ${decorInfo.file}`);
      filmsDecor.style.opacity = '0';
    };
    img.src = decorInfo.file;
  } else {
    filmsDecor.style.opacity = '0';
    if (decorInfo === null || decorInfo === undefined) {
      // convention fallback
      const conv = `img/decor/${detail.id}.png`;
      // do not request; log only
      // console.log(`missing decor: ${conv}`);
    }
  }
}

wingsEl?.addEventListener('card:activate', (event) => {
  applyWorld(event.detail);
});
wingsEl?.addEventListener('card:deactivate', (event) => {
  applyIdle();
});
let allFilms = [];
let allDirectors = [];
let activeEra = 'all';

function eras(films) {
  const set = new Set(films.map((f) => f.era));
  return ['all', ...Array.from(set)];
}

function renderFilters() {
  if (!filtersEl) return;
  filtersEl.innerHTML = '';
  eras(allFilms).forEach((era) => {
    const btn = document.createElement('button');
    btn.className = 'filter-btn';
    btn.type = 'button';
    btn.textContent = era === 'all' ? 'All' : era;
    btn.classList.toggle('active', era === activeEra);
    btn.addEventListener('click', () => {
      activeEra = era;
      renderFilters();
      renderFilms();
    });
    filtersEl.append(btn);
  });
}

let imagesData = {};
let cardInstances = [];

function morphSection(film) {
  if (!filmsSection) return;
  (film.palette || []).forEach((color, i) => {
    filmsSection.style.setProperty(`--c${i + 1}`, color);
  });
  filmsSection.classList.add('morphed');
}

function renderFilms() {
  if (!wingsEl) return;
  cardInstances.forEach((instance) => instance?.destroy?.());
  cardInstances = [];
  const lang = getLang();
  cardInstances = renderDirectorWings({
    root: wingsEl,
    directors: allDirectors,
    films: allFilms,
    imagesData,
    lang,
    era: activeEra,
    onCard: (film) => {
      if (film) morphSection(film);
      else filmsSection?.classList.remove('morphed');
    },
  });
}

function initLangSwitch() {
  document.querySelectorAll('.lang-switch button[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
    btn.classList.toggle('active', btn.dataset.lang === getLang());
  });
  onLangChange((lang) => {
    document.querySelectorAll('.lang-switch button[data-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
  });
}

async function init() {
  await initI18n();
  window.__setLang = setLang;

  const settings = getSettings();
  if (settings.lang && settings.lang !== getLang()) setLang(settings.lang);

  const motion = createMotionController();
  const lenis = motion.setEffects(settings.effects);

  initNav(lenis);
  initLangSwitch();

  const gateShown = await initGate();
  if (gateShown) {
    await new Promise((resolve) => {
      document.addEventListener('gate:done', resolve, { once: true });
    });
  }

  initHero();
  initReveal();
  initTimeline();

  onLangChange((lang) => {
    const s = getSettings();
    if (s.lang !== lang) setSettings({ lang });
  });
  subscribeSettings((s) => {
    if (s.lang && s.lang !== getLang()) setLang(s.lang);
    motion.setEffects(s.effects);
  });

  try {
    [allFilms, imagesData, allDirectors] = await Promise.all([
      loadFilms(),
      loadImages(),
      loadDirectors(),
    ]);
    renderFilters();
    renderFilms();
  } catch (error) {
    if (wingsEl) wingsEl.textContent = 'Не удалось загрузить фильмы.';
    console.error(error);
  }
  onLangChange(() => renderFilms());
}

init().catch((error) => {
  console.error(error);
});
