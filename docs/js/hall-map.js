// Museum hall map: a ticket-stub hall switcher plus one film-strip plan.
// Reads the same films.json as the halls; no build step, no rAF, no canvas.

import { onLangChange } from './i18n.js';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];

const COVERS = {
  nausicaa: 'img/covers/nausicaa.webp?v=20261208-studio21',
  laputa: 'img/covers/laputa.webp?v=20261208-studio21',
  totoro: 'img/covers/totoro.webp?v=20261208-studio21',
  kiki: 'img/covers/kiki.webp?v=20261208-studio21',
  'porco-rosso': 'img/covers/porco-rosso.webp?v=20261208-studio21',
  mononoke: 'img/covers/mononoke.webp?v=20261208-studio21',
  'spirited-away': 'img/covers/spirited-away.webp?v=20261208-studio21',
  howl: 'img/covers/howl.webp?v=20261208-studio21',
  ponyo: 'img/covers/ponyo.webp?v=20261208-studio21',
  'wind-rises': 'img/covers/wind-rises.webp?v=20261208-studio21',
  'boy-heron': 'img/covers/boy-heron.webp?v=20261208-studio21',
  'grave-fireflies': 'img/films-covers/grave-fireflies.webp?v=20261208-studio12',
  'only-yesterday': 'img/films-covers/only-yesterday.webp?v=20261208-studio12',
  'pom-poko': 'img/films-covers/pom-poko.webp?v=20261208-studio12',
  yamadas: 'img/films-covers/yamadas.webp?v=20261208-studio12',
  kaguya: 'img/films-covers/kaguya.webp?v=20261208-studio12',
  'ocean-waves': 'img/films-covers/ocean-waves.webp?v=20261208-studio12',
  'whisper-of-the-heart': 'img/films-covers/whisper-of-the-heart.webp?v=20261208-studio12',
  'the-cat-returns': 'img/films-covers/the-cat-returns.webp?v=20261208-studio12',
  'tales-from-earthsea': 'img/films-covers/tales-from-earthsea.webp?v=20261208-studio12',
  arrietty: 'img/films-covers/arrietty.webp?v=20261208-studio12',
  'poppy-hill': 'img/films-covers/poppy-hill.webp?v=20261208-studio12',
  'the-red-turtle': 'img/films-covers/red-turtle.webp?v=20261208-studio12',
  marnie: 'img/films-covers/marnie.webp?v=20261208-studio12',
  earwig: 'img/films-covers/earwig.webp?v=20261208-studio12',
};

const SHORT = {
  nausicaa: { ru: 'Долина', en: 'Valley' },
  laputa: { ru: 'Небо', en: 'Sky' },
  totoro: { ru: 'Лето', en: 'Summer' },
  kiki: { ru: 'Корико', en: 'Koriko' },
  'porco-rosso': { ru: 'Адриатика', en: 'Adriatic' },
  mononoke: { ru: 'Лес', en: 'Forest' },
  'spirited-away': { ru: 'Купальни', en: 'Bathhouse' },
  howl: { ru: 'Замок', en: 'Castle' },
  ponyo: { ru: 'Море', en: 'Sea' },
  'wind-rises': { ru: 'Крылья', en: 'Wings' },
  'boy-heron': { ru: 'Башня', en: 'Tower' },
  'grave-fireflies': { ru: 'Светлячки', en: 'Fireflies' },
  'only-yesterday': { ru: '1966', en: '1966' },
  'pom-poko': { ru: 'Тануки', en: 'Tanuki' },
  yamadas: { ru: 'Дом', en: 'Home' },
  kaguya: { ru: 'Луна', en: 'Moon' },
  'ocean-waves': { ru: 'Море', en: 'Sea' },
  'whisper-of-the-heart': { ru: 'Книги', en: 'Books' },
  'the-cat-returns': { ru: 'Коты', en: 'Cats' },
  'tales-from-earthsea': { ru: 'Драконы', en: 'Dragons' },
  arrietty: { ru: 'Сад', en: 'Garden' },
  'poppy-hill': { ru: 'Гавань', en: 'Harbour' },
  'the-red-turtle': { ru: 'Остров', en: 'Island' },
  marnie: { ru: 'Марши', en: 'Marshes' },
  earwig: { ru: 'Ведьма', en: 'Witch' },
};

const UI = {
  ru: {
    hall: 'Зал', plan: 'План крыла', planShort: 'план', planAria: 'Открыть план крыла: залы и главы',
    previousHall: 'Предыдущий зал', nextHall: 'Следующий зал', close: 'Закрыть план',
    title: 'План экспозиции', eyebrow: 'Ghibli Museum · маршрут',
    sub: 'Залы этого крыла, один коридор. Выберите кадр, чтобы перейти в зал.',
    stripAria: 'Залы крыла по годам', here: 'вы здесь', chapters: 'Главы этого зала',
    top: 'К началу зала', chronicle: 'Хроника зала →', toHall: 'К экспозиции →',
    chronicleChapters: 'Персонажи хроники', chronicleAria: 'Персонажи текущей хроники',
    chapterAria: 'Главы текущего зала', prevJump: 'Предыдущий', nextJump: 'Следующий',
  },
  en: {
    hall: 'Hall', plan: 'Wing plan', planShort: 'plan', planAria: 'Open the wing plan: halls and chapters',
    previousHall: 'Previous hall', nextHall: 'Next hall', close: 'Close the plan',
    title: 'Exhibition plan', eyebrow: 'Ghibli Museum · route',
    sub: 'Halls of this wing, one corridor. Pick a frame to enter its hall.',
    stripAria: 'Halls of the wing by year', here: 'you are here', chapters: 'Chapters in this hall',
    top: 'To the top of the hall', chronicle: 'Hall chronicle →', toHall: 'To the exhibition →',
    chronicleChapters: 'Chronicle characters', chronicleAria: 'Characters in the current chronicle',
    chapterAria: 'Chapters in the current hall', prevJump: 'Previous', nextJump: 'Next',
  },
};

const params = new URLSearchParams(location.search);
const currentId = params.get('id') || document.body.dataset.filmWorld || '';
const isChronicle = document.body.classList.contains('character-page');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

let films = [];
let currentIndex = -1;
let root = null;
let dialog = null;
let triggerOpen = null;
let meter = null;
let countEl = null;
let nameEl = null;
let prevBtn = null;
let nextBtn = null;
let strip = null;
let chaptersBlock = null;
let chips = null;
let closeBtn = null;
let prevJump = null;
let nextJump = null;
let codexLink = null;
let closeQuietly = false;
let skipPlanRestore = false;

function lang() {
  try {
    const stored = localStorage.getItem('ghibli-lang');
    if (stored === 'en' || stored === 'ru') return stored;
  } catch (error) { /* private mode */ }
  const documentLang = document.documentElement.lang || '';
  if (documentLang === 'en') return 'en';
  if (documentLang === 'ru') return 'ru';
  return (navigator.language || '').toLowerCase().startsWith('en') ? 'en' : 'ru';
}

function ui() {
  return UI[lang()];
}

function title(film) {
  return film.title?.[lang()] || film.title?.ru || film.id;
}

function short(film) {
  return SHORT[film.id]?.[lang()] || title(film);
}

function pad(value) {
  return String(value).padStart(2, '0');
}

function headingText(node) {
  if (!node) return '';
  const clone = node.cloneNode(true);
  clone.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
  return clone.textContent.replace(/\s+/g, ' ').trim();
}

function chronicleItems() {
  return [...document.querySelectorAll('[data-character-index]')].map((link) => ({
    id: link.dataset.characterIndex,
    href: link.getAttribute('href'),
    label: link.textContent.trim(),
  }));
}

function chapterItems() {
  // The guided halls hide the generic subnav; their chapter drawer is the
  // source of truth for the plan modal as well.
  const guideLinks = [...document.querySelectorAll('.hg-item a[data-section]')];
  if (guideLinks.length) {
    return guideLinks.map((link) => ({
      href: `#${link.dataset.section}`,
      label: (link.querySelector('.hg-item__name') || link).textContent.replace(/\s+/g, ' ').trim(),
    }));
  }
  const subnav = document.getElementById('film-subnav');
  if (subnav && getComputedStyle(subnav).display !== 'none') {
    return [...subnav.querySelectorAll('a[href^="#"]')]
      .map((link) => ({ href: link.getAttribute('href'), label: link.textContent.replace(/\s+/g, ' ').trim() }))
      .filter((item) => {
        const target = document.getElementById(item.href.slice(1));
        return item.label && target && !target.hidden && target.getBoundingClientRect().height > 0;
      });
  }
  const route = document.querySelectorAll(
    '.kik-chapter, .kik-archive, .nau-chapter, .nau-threshold, .nau-archive, .lap-location, .lap-archive, .tot-chapter, .tot-archive, .prc-chapter, .prc-archive',
  );
  return [...route]
    .filter((section) => {
      const box = section.getBoundingClientRect();
      return box.width > 0 && box.height > 0;
    })
    .map((section) => ({
      href: `#${section.id}`,
      label: headingText(section.querySelector('h2')) || section.getAttribute('aria-label') || '',
    }))
    .filter((item) => item.label);
}

function buildTrigger() {
  root = document.createElement('div');
  root.className = 'hall-map';
  root.dataset.hallMap = '';
  root.innerHTML = `
    <div class="hall-map__ticket">
      <button class="hall-map__step" type="button" data-hall-prev>‹</button>
      <button class="hall-map__open" type="button" data-hall-open aria-haspopup="dialog" aria-controls="hall-plan">
        <span class="hall-map__icon" aria-hidden="true">
          <svg viewBox="0 0 18 18"><path d="M2 3h6v5H2Zm8 0h6v5h-6ZM2 10h6v5H2Zm8 0h6v5h-6Z"/></svg>
        </span>
        <span class="hall-map__count" data-hall-count></span>
        <span class="hall-map__name" data-hall-name></span>
      </button>
      <button class="hall-map__step" type="button" data-hall-next>›</button>
      <span class="hall-map__meter" aria-hidden="true"></span>
    </div>`;
  document.body.append(root);
  triggerOpen = root.querySelector('[data-hall-open]');
  countEl = root.querySelector('[data-hall-count]');
  nameEl = root.querySelector('[data-hall-name]');
  meter = root.querySelector('.hall-map__meter');
  prevBtn = root.querySelector('[data-hall-prev]');
  nextBtn = root.querySelector('[data-hall-next]');
  prevBtn.addEventListener('click', () => goToHall(currentIndex - 1));
  nextBtn.addEventListener('click', () => goToHall(currentIndex + 1));
  triggerOpen.addEventListener('click', openPlan);
}

function buildDialog() {
  dialog = document.createElement('dialog');
  dialog.className = 'hall-plan';
  dialog.id = 'hall-plan';
  dialog.setAttribute('aria-labelledby', 'hall-plan-title');
  dialog.innerHTML = `
    <div class="hall-plan__inner">
      <header class="hall-plan__top">
        <p class="hall-plan__eyebrow" data-hm-eyebrow></p>
        <h2 class="hall-plan__title" id="hall-plan-title"></h2>
        <p class="hall-plan__sub" data-hm-sub></p>
        <button class="hall-plan__close" type="button" data-hm-close>×</button>
      </header>
      <div class="hall-plan__body">
        <nav class="hall-plan__strip" data-hm-strip></nav>
        <section class="hall-plan__chapters" data-hm-chapters>
          <p class="hall-plan__cap" data-hm-cap></p>
          <nav class="hall-plan__chips" data-hm-chips></nav>
        </section>
      </div>
      <footer class="hall-plan__bottom">
        <a class="hall-plan__jump hall-plan__jump--prev" data-hm-prev><span></span></a>
        <a class="hall-plan__codex" data-hm-codex></a>
        <a class="hall-plan__jump hall-plan__jump--next" data-hm-next><span></span></a>
      </footer>
    </div>`;
  document.body.append(dialog);
  strip = dialog.querySelector('[data-hm-strip]');
  chaptersBlock = dialog.querySelector('[data-hm-chapters]');
  chips = dialog.querySelector('[data-hm-chips]');
  closeBtn = dialog.querySelector('[data-hm-close]');
  prevJump = dialog.querySelector('[data-hm-prev]');
  nextJump = dialog.querySelector('[data-hm-next]');
  codexLink = dialog.querySelector('[data-hm-codex]');

  closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (skipPlanRestore) {
      skipPlanRestore = false;
      document.body.classList.remove('hall-plan-open');
      document.body.style.removeProperty('top');
    } else {
      lockPlanScroll(false);
    }
    if (!closeQuietly) triggerOpen.focus({ preventScroll: true });
    closeQuietly = false;
  });
  strip.addEventListener('keydown', (event) => {
    const frames = [...strip.querySelectorAll('.hall-frame')];
    const index = frames.indexOf(document.activeElement);
    if (index < 0) return;
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    const next = step ? frames[Math.max(0, Math.min(frames.length - 1, index + step))] : null;
    if (next) {
      event.preventDefault();
      next.focus({ preventScroll: true });
      centerFrame(next);
      return;
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const edge = event.key === 'Home' ? frames[0] : frames[frames.length - 1];
      edge.focus({ preventScroll: true });
      centerFrame(edge);
    }
  });
  strip.addEventListener('wheel', (event) => {
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    if (strip.scrollWidth <= strip.clientWidth + 1) return;
    event.preventDefault();
    strip.scrollLeft += event.deltaY;
  }, { passive: false });

  strip.addEventListener('click', (event) => {
    const frame = event.target.closest('.hall-frame');
    if (!frame || isChronicle || !frame.classList.contains('is-current')) return;
    event.preventDefault();
    closeQuietly = true;
    dialog.close();
    window.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', location.pathname + location.search);
  });
}

function renderTrigger() {
  const film = films[currentIndex];
  const text = ui();
  countEl.textContent = `${text.plan} · ${pad(currentIndex + 1)}/${pad(films.length)}`;
  countEl.dataset.short = `${text.planShort} ${pad(currentIndex + 1)}/${pad(films.length)}`;
  nameEl.textContent = short(film);
  triggerOpen.setAttribute('aria-label', `${text.planAria}. ${text.hall} ${currentIndex + 1}: ${title(film)}`);
  prevBtn.disabled = currentIndex <= 0;
  nextBtn.disabled = currentIndex >= films.length - 1;
  prevBtn.setAttribute('aria-label', text.previousHall);
  nextBtn.setAttribute('aria-label', text.nextHall);
  prevBtn.title = text.previousHall;
  nextBtn.title = text.nextHall;

  const bar = document.createDocumentFragment();
  films.forEach((_, index) => {
    const tick = document.createElement('i');
    if (index === currentIndex) tick.className = 'is-current';
    bar.append(tick);
  });
  meter.replaceChildren(bar);
}

function renderPlan() {
  const text = ui();
  const film = films[currentIndex];
  dialog.querySelector('[data-hm-eyebrow]').textContent = text.eyebrow;
  dialog.querySelector('#hall-plan-title').textContent = text.title;
  dialog.querySelector('[data-hm-sub]').textContent = text.sub;
  closeBtn.setAttribute('aria-label', text.close);
  strip.setAttribute('aria-label', text.stripAria);
  dialog.querySelector('[data-hm-cap]').textContent = isChronicle ? text.chronicleChapters : text.chapters;

  const fragment = document.createDocumentFragment();
  films.forEach((item, index) => {
    const frame = document.createElement('a');
    frame.className = `hall-frame${index === currentIndex ? ' is-current' : ''}`;
    frame.href = `film.html?id=${encodeURIComponent(item.id)}`;
    if (index === currentIndex) frame.setAttribute('aria-current', 'location');
    const plate = document.createElement('span');
    plate.className = 'hall-frame__plate';
    const palette = Array.isArray(item.palette) ? item.palette : [];
    palette.slice(0, 3).forEach((color, slot) => plate.style.setProperty(`--p${slot + 1}`, color));
    const cover = COVERS[item.id];
    plate.innerHTML = `
      ${cover ? `<img class="hall-frame__cover" src="${cover}" alt="" loading="lazy" decoding="async">` : ''}
      <span class="hall-frame__shade" aria-hidden="true"></span>
      <span class="hall-frame__here">${text.here}</span>
      <span class="hall-frame__no">${ROMAN[index] || index + 1}</span>
      <span class="hall-frame__year">${item.year || ''}</span>
      <span class="hall-frame__title"></span>
      <span class="hall-frame__short"></span>`;
    plate.querySelector('.hall-frame__title').textContent = title(item);
    plate.querySelector('.hall-frame__short').textContent = short(item);
    frame.append(plate);
    fragment.append(frame);
  });
  strip.replaceChildren(fragment);

  const previous = films[currentIndex - 1];
  const next = films[currentIndex + 1];
  prevJump.hidden = !previous;
  nextJump.hidden = !next;
  if (previous) {
    prevJump.href = `film.html?id=${encodeURIComponent(previous.id)}`;
    prevJump.querySelector('span').textContent = `← ${short(previous)}`;
    prevJump.setAttribute('aria-label', `${text.prevJump}: ${title(previous)}`);
  }
  if (next) {
    nextJump.href = `film.html?id=${encodeURIComponent(next.id)}`;
    nextJump.querySelector('span').textContent = `${short(next)} →`;
    nextJump.setAttribute('aria-label', `${text.nextJump}: ${title(next)}`);
  }
  codexLink.href = isChronicle
    ? `film.html?id=${encodeURIComponent(film.id)}`
    : `character.html?id=${encodeURIComponent(film.id)}`;
  codexLink.textContent = isChronicle ? text.toHall : text.chronicle;

  renderChapters();

  if (dialog.open) {
    const active = strip.querySelector('.hall-frame.is-current');
    centerFrame(active);
    active?.focus({ preventScroll: true });
  }
}

function renderChapters() {
  const text = ui();
  const items = [];
  if (isChronicle) {
    items.push(...chronicleItems());
  } else {
    items.push({ href: '#film-hero', label: text.top });
    items.push(...chapterItems());
  }
  chips.replaceChildren();
  chaptersBlock.hidden = items.length === 0;
  if (!items.length) return;
  chips.setAttribute('aria-label', isChronicle ? text.chronicleAria : text.chapterAria);
  const fragment = document.createDocumentFragment();
  items.forEach((item) => {
    const chip = document.createElement('a');
    chip.className = 'hall-plan__chip';
    chip.href = item.href;
    chip.textContent = item.label;
    chip.addEventListener('click', (event) => {
      event.preventDefault();
      closeQuietly = true;
      if (isChronicle && item.id) {
        const indexLink = document.querySelector(`[data-character-index="${item.id}"]`);
        if (indexLink) {
          skipPlanRestore = true;
          dialog.close();
          requestAnimationFrame(() => indexLink.click());
          return;
        }
      }
      dialog.close();
      if (item.href === '#film-hero') {
        window.scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
        history.replaceState(null, '', location.pathname + location.search);
        return;
      }
      scrollToSection(item.href.slice(1));
    });
    fragment.append(chip);
  });
  chips.append(fragment);
}

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const nav = document.querySelector('.site-header');
  const subnav = document.getElementById('film-subnav');
  const subnavVisible = subnav && getComputedStyle(subnav).display !== 'none';
  const offset = (nav ? nav.getBoundingClientRect().height : 0) + (subnavVisible ? subnav.getBoundingClientRect().height : 0) + 10;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: reduced.matches ? 'auto' : 'smooth' });
  history.replaceState(null, '', `${location.pathname}${location.search}#${id}`);
}

function centerFrame(frame) {
  if (!frame || !strip) return;
  const stripBox = strip.getBoundingClientRect();
  const frameBox = frame.getBoundingClientRect();
  strip.scrollLeft += frameBox.left - stripBox.left - (stripBox.width - frameBox.width) / 2;
}

let planScrollY = 0;

function lockPlanScroll(lock) {
  if (lock) {
    planScrollY = window.scrollY;
    document.body.classList.add('hall-plan-open');
    document.body.style.top = `-${planScrollY}px`;
  } else {
    document.body.classList.remove('hall-plan-open');
    document.body.style.removeProperty('top');
    window.scrollTo(0, planScrollY);
  }
}

function openPlan() {
  if (!dialog) return;
  lockPlanScroll(true);
  renderPlan();
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
  const active = strip.querySelector('.hall-frame.is-current');
  centerFrame(active);
  active?.focus({ preventScroll: true });
}

function goToHall(index) {
  const film = films[index];
  if (!film || index === currentIndex) return;
  location.href = `film.html?id=${encodeURIComponent(film.id)}`;
}

// Keep the ticket clear of the floating audio player on narrow screens.
// Fixed overlay only: measuring it never reflows the reading column.
function trackAudioWidget() {
  let resizeObserver = null;
  const apply = () => {
    const widget = document.querySelector('.fap-widget');
    const style = widget ? getComputedStyle(widget) : null;
    const box = widget?.getBoundingClientRect();
    if (!widget || !box || !box.height || style.position !== 'fixed') {
      document.documentElement.style.removeProperty('--hall-map-bottom');
      return;
    }
    const gap = Math.max(12, Math.round(window.innerHeight - box.top + 10));
    document.documentElement.style.setProperty('--hall-map-bottom', `${gap}px`);
  };
  const observe = (widget) => {
    resizeObserver?.disconnect();
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(apply);
      resizeObserver.observe(widget);
    }
  };
  const existing = document.querySelector('.fap-widget');
  if (existing) observe(existing);
  else {
    const watch = new MutationObserver(() => {
      const widget = document.querySelector('.fap-widget');
      if (!widget) return;
      watch.disconnect();
      observe(widget);
      apply();
    });
    watch.observe(document.body, { childList: true, subtree: true });
  }
  window.addEventListener('resize', apply, { passive: true });
  apply();
}

async function boot() {
  if (!currentId || document.querySelector('[data-hall-map]')) return;
  try {
    const [baseResponse, takahataResponse, otherResponse] = await Promise.all([
      fetch('data/films.json', { cache: 'no-cache' }),
      fetch('data/takahata-films.json', { cache: 'no-cache' }),
      fetch('data/other-films.json', { cache: 'no-cache' }),
    ]);
    if (!baseResponse.ok) return;
    const base = await baseResponse.json();
    const extras = [];
    for (const response of [takahataResponse, otherResponse]) {
      if (response.ok) extras.push(...(await response.json()));
    }
    const allFilms = [...(Array.isArray(base) ? base : base.films || []), ...extras]
      .sort((a, b) => (a.year || 0) - (b.year || 0));
    const currentFilm = allFilms.find((film) => film.id === currentId);
    if (!currentFilm) return;
    // One director, one corridor: the plan walks only the current wing.
    films = currentFilm.director
      ? allFilms.filter((film) => film.director === currentFilm.director)
      : allFilms;
  } catch (error) {
    return;
  }
  currentIndex = films.findIndex((film) => film.id === currentId);
  if (currentIndex < 0) return;

  buildTrigger();
  buildDialog();
  renderTrigger();
  renderPlan();
  trackAudioWidget();

  onLangChange(() => {
    renderTrigger();
    renderPlan();
  });
}

boot();
