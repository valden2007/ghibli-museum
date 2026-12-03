// Howl's Moving Castle hall: one iron-wall template with four door atmospheres.
// The door wheel is both the theme controller and the castle-room index.
// No generated location art; a missing safe frame stays a manual-drop slot.

import { getLang, onLangChange } from '../i18n.js';

const THEMES = ['garden', 'city', 'war', 'void'];
const STILL_FOR = {
  world: 'world-castle',
  plot: 'city-street',
  characters: 'interior',
  creation: 'workshop',
  inspiration: 'green-valley',
  crew: 'stove',
  facts: 'airships',
  themes: 'sky-clouds',
};
const SECTION_ORDER = ['world', 'plot', 'characters', 'creation', 'inspiration', 'crew', 'facts', 'themes', 'trailer'];
const SIDE = {
  world: 'left',
  plot: 'left',
  characters: 'center',
  creation: 'right',
  inspiration: 'left',
  crew: 'right',
  facts: 'left',
  themes: 'right',
  trailer: 'center',
};
const ARTIFACTS = [
  { id: 'sophie', file: 'img/scenes/portraits/howl/sophie.png', name: { ru: 'Софи', en: 'Sophie' } },
  { id: 'howl', file: 'img/scenes/portraits/howl/howl.png', name: { ru: 'Хаул', en: 'Howl' } },
  { id: 'calcifer', file: 'img/scenes/portraits/howl/calcifer.png', name: { ru: 'Кальцифер', en: 'Calcifer' } },
  { id: 'markl', file: 'img/scenes/portraits/howl/markl.png', name: { ru: 'Маркл', en: 'Markl' } },
];

const UI = {
  ru: {
    heroKicker: 'дом, который ходит · четыре двери',
    heroNote: 'девять комнат · четыре двери · Studio Ghibli',
    heroSlot: 'кадр: шагающий замок — manual drop · img/scenes/howl/castle-hero.webp',
    slot: 'кадр: {scene} — manual drop',
    stillCredit: 'Studio Ghibli · кадр',
    navTitle: 'Комнаты замка',
    navKicker: 'колесо двери',
    navAria: 'Открыть комнаты замка',
    navClose: 'Закрыть комнаты замка',
    navHint: 'девять комнат',
    themeLabel: 'Комната',
    themeAria: 'Комната: {theme}',
    themeGarden: 'Сад',
    themeCity: 'Город',
    themeWar: 'Война',
    themeVoid: 'Пустота',
    charactersIntro: 'В замке живут четверо: девочка, которая стареет, чародей, огонь и мальчик-подмастерье. Полные истории — в хронике.',
    posterCaption: 'Официальный постер',
    trailerCredit: 'YouTube · официальный трейлер',
  },
  en: {
    heroKicker: 'the house that walks · four doors',
    heroNote: 'nine rooms · four doors · Studio Ghibli',
    heroSlot: 'still: the walking castle — manual drop · img/scenes/howl/castle-hero.webp',
    slot: 'still: {scene} — manual drop',
    stillCredit: 'Studio Ghibli · still',
    navTitle: 'Castle rooms',
    navKicker: 'the door wheel',
    navAria: 'Open the castle rooms',
    navClose: 'Close the castle rooms',
    navHint: 'nine rooms',
    themeLabel: 'Room',
    themeAria: 'Room: {theme}',
    themeGarden: 'Garden',
    themeCity: 'City',
    themeWar: 'War',
    themeVoid: 'Void',
    charactersIntro: 'Four people live in the castle: a girl who grows old, a wizard, a fire and a boy apprentice. Full stories live in the chronicle.',
    posterCaption: 'Official poster',
    trailerCredit: 'YouTube · official trailer',
  },
};

const nav = () => document.querySelector('.site-header');
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const text = (value, lang) => (value && (value[lang] || value.ru)) || '';
const slugLang = (lang) => (lang === 'en' ? 'en' : 'ru');
const themeLabel = (theme, lang) => UI[lang]?.[`theme${theme[0].toUpperCase()}${theme.slice(1)}`] || theme;
const THEME_TURN = { garden: '0deg', city: '90deg', war: '180deg', void: '270deg' };

const LEGACY_SECTIONS = ['music', 'gallery', 'opinion', 'sources', 'act-2'];

function removeLegacySections() {
  LEGACY_SECTIONS.forEach((id) => document.getElementById(id)?.remove());
  LEGACY_SECTIONS.forEach((id) => document.querySelector(`#film-subnav a[href="#${id}"]`)?.remove());
  document.getElementById('film-lightbox')?.remove();
}

function ensureTheme() {
  const themed = document.querySelector('link[data-film-theme="howl"]');
  const ready = document.querySelector('link[data-howl-style]');
  if (ready) {
    themed?.remove();
    return;
  }
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'css/films/howl.css?v=20261203-howl26';
  link.dataset.howlStyle = '';
  themed?.remove();
  document.head.append(link);
}

function normalizeTheme(value) {
  return THEMES.includes(value) ? value : 'garden';
}

// A door theme changes the world seen through the castle windows. Interior
// rooms (characters, creation, crew) keep their still; outdoors swaps to a
// real frame of that world.
function resolveScene(id, theme, frames, themeFrames, worlds) {
  const key = (worlds && worlds[theme] && worlds[theme][id]) || STILL_FOR[id];
  if (!key) return { key: '', still: null };
  return { key, still: frames[key] || themeFrames[key] || null };
}

export async function mount(ctx) {
  const { root } = ctx;
  if (!root) return { unmount() {} };
  const langNow = () => slugLang(getLang());
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.body.classList.add('howl-hall');
  root.classList.add('howl-hero');
  ensureTheme();
  const wash = document.createElement('div');
  wash.className = 'howl-shift';
  wash.dataset.howlInjected = 'shift';
  wash.setAttribute('aria-hidden', 'true');
  document.body.append(wash);

  let data = { frames: [], themes: {} };
  try {
    const response = await fetch('data/howl-stills.json');
    if (response.ok) data = await response.json();
  } catch (error) {
    console.warn("Howl's Moving Castle stills unavailable", error);
  }
  const frames = Object.fromEntries((data.frames || []).map((frame) => [frame.scene, frame]));
  const themeFrames = data.themes || {};
  const worlds = data.worlds || {};
  const heroes = data.heroes || {};
  const resolveHero = (theme) => {
    const key = heroes[theme] || 'castle-hero';
    return { key, still: frames[key] || themeFrames[key] || null };
  };
  window.__howlStills = {
    frames,
    themes: themeFrames,
    worlds,
    heroes,
    theme: normalizeTheme(document.documentElement.dataset.room),
  };

  const heroSlot = document.createElement('div');
  heroSlot.className = 'howl-hero__slot';
  heroSlot.dataset.howlInjected = 'hero-slot';
  heroSlot.textContent = UI[langNow()].heroSlot;
  heroSlot.hidden = true;
  root.append(heroSlot);
  if (frames['castle-hero']?.file) {
    const probe = new Image();
    probe.addEventListener('error', () => {
      root.classList.add('is-missing');
      heroSlot.hidden = false;
    }, { once: true });
    probe.src = new URL(frames['castle-hero'].file, document.baseURI).href;
  } else {
    root.classList.add('is-missing');
    heroSlot.hidden = false;
  }

  const measure = () => {
    const header = nav();
    document.body.style.setProperty('--howl-nav-height', `${Math.ceil(header ? header.getBoundingClientRect().height : 63)}px`);
    document.body.style.setProperty('--howl-subnav-height', '0px');
  };
  measure();
  const layoutObserver = typeof ResizeObserver === 'function' && nav() ? new ResizeObserver(measure) : null;
  layoutObserver?.observe(nav());

  removeLegacySections();

  const scrollToSection = (target, id) => {
    const header = nav();
    const offset = (header ? header.getBoundingClientRect().height : 0) + 12;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: reduced.matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', `${location.pathname}${location.search}#${id}`);
    const heading = target.querySelector('h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  };

  // Keep the same chapter under the door curtain when the room grammar changes.
  const captureAnchor = () => {
    const navH = (nav()?.getBoundingClientRect().height || 0) + 24;
    let best = null;
    document.querySelectorAll('[data-howl-section]').forEach((section) => {
      if (section.hidden) return;
      const top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= window.scrollY + navH) best = section;
    });
    if (!best) return null;
    const top = best.getBoundingClientRect().top + window.scrollY;
    return { id: best.id, offset: window.scrollY - top };
  };
  const restoreAnchor = (anchor) => {
    if (!anchor) return;
    const target = document.getElementById(anchor.id);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY + anchor.offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
  };

  let themeTimer = 0;
  let settleTimer = 0;
  let currentTheme = normalizeTheme(document.documentElement.dataset.room);

  const preloadTheme = (theme) => {
    const keys = new Set([heroes[theme], ...Object.values(worlds[theme] || {})].filter(Boolean));
    keys.forEach((key) => {
      const still = frames[key] || themeFrames[key];
      if (!still?.file) return;
      const image = new Image();
      image.decoding = 'async';
      image.src = new URL(still.file, document.baseURI).href;
    });
  };

  // The hero is a window too: the walking castle stays the subject, the world
  // around it is the real still for the current door theme. The host is
  // already in the HTML so the room layout has a reserved slot before paint.
  const heroHost = root.querySelector('[data-howl-hero-host]') || document.createElement('div');
  heroHost.className = 'howl-hero__world';
  heroHost.dataset.howlInjected = 'hero-world';
  heroHost.setAttribute('aria-hidden', 'true');
  const heroStart = resolveHero(currentTheme);
  heroHost.dataset.howlScene = heroStart.key;
  if (heroStart.still?.file) {
    const heroImage = document.createElement('img');
    heroImage.className = 'howl-vitrine__image howl-hero__image';
    heroImage.src = new URL(heroStart.still.file, document.baseURI).href;
    heroImage.alt = '';
    heroImage.decoding = 'async';
    heroHost.append(heroImage);
  }
  if (!heroHost.parentElement) root.prepend(heroHost);

  const fadeStill = (host, resolved) => {
    if (!resolved.still?.file || host.dataset.howlScene === resolved.key) return;
    const current = host.querySelector('.howl-vitrine__image');
    if (!current) return;
    host.dataset.howlScene = resolved.key;
    const next = current.cloneNode(false);
    next.classList.remove('is-visible');
    next.classList.add('is-entering');
    next.removeAttribute('loading');
    next.dataset.howlScene = resolved.key;
    const file = new URL(resolved.still.file, document.baseURI).href;
    next.addEventListener('load', () => {
      host.append(next);
      void next.offsetWidth;
      next.classList.add('is-visible');
      window.setTimeout(() => {
        current.remove();
        next.classList.remove('is-entering', 'is-visible');
      }, reduced.matches ? 0 : 950);
    }, { once: true });
    next.addEventListener('error', () => next.remove(), { once: true });
    next.src = file;
  };

  const swapWorlds = (theme) => {
    document.querySelectorAll('.howl-vitrine[data-howl-role]').forEach((vitrine) => {
      fadeStill(vitrine, resolveScene(vitrine.dataset.howlRole, theme, frames, themeFrames, worlds));
    });
    fadeStill(heroHost, resolveHero(theme));
  };

  const wheel = buildWheel({
    scrollToSection,
    initialLang: langNow(),
    initialTheme: currentTheme,
    onPreload: preloadTheme,
    onTheme: (theme) => {
      if (theme === currentTheme) return;
      const target = new URL(location.href);
      target.searchParams.set('room', theme);
      preloadTheme(theme);
      try { localStorage.setItem('howl-room', theme); } catch (error) { /* private */ }
      if (reduced.matches) {
        location.assign(target.href);
        return;
      }
      try { sessionStorage.setItem('howl-arriving', theme); } catch (error) { /* private */ }
      document.body.classList.add('is-howl-shifting');
      // The handle starts turning, then the next room page arrives under the curtain.
      document.documentElement.style.setProperty('--howl-turn', THEME_TURN[theme] || '0deg');
      window.clearTimeout(themeTimer);
      window.clearTimeout(settleTimer);
      themeTimer = window.setTimeout(() => location.assign(target.href), 420);
      settleTimer = window.setTimeout(() => {
        document.body.classList.remove('is-howl-shifting');
        document.documentElement.style.removeProperty('--howl-turn');
      }, 1600);
    },
    themeLabel,
  });

  buildFrame(frames, themeFrames, worlds, langNow(), currentTheme);
  const heroKicker = document.querySelector('.film-hero-content .howl-hero__kicker') || document.createElement('p');
  heroKicker.className = 'howl-hero__kicker';
  heroKicker.dataset.howlI18n = 'heroKicker';
  if (!heroKicker.parentElement) document.querySelector('.film-hero-content')?.prepend(heroKicker);

  const applyTheme = (theme, persist = false) => {
    currentTheme = normalizeTheme(theme);
    document.documentElement.dataset.room = currentTheme;
    document.body.dataset.howlRoom = currentTheme;
    if (window.__howlStills) window.__howlStills.theme = currentTheme;
    swapWorlds(currentTheme);
    if (persist) {
      try { localStorage.setItem('howl-room', currentTheme); } catch (error) { /* private */ }
      try {
        const url = new URL(location.href);
        url.searchParams.set('room', currentTheme);
        url.searchParams.delete('theme');
        history.replaceState(null, '', url);
      } catch (error) { /* private */ }
    }
    updateThemeControls(currentTheme);
    updateCopy(langNow());
  };

  const updateThemeControls = (theme) => {
    document.querySelectorAll('button[data-howl-room]').forEach((button) => {
      const active = button.dataset.howlRoom === theme;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    wheel.updateTheme(theme, langNow());
  };

  applyTheme(currentTheme);
  updateCopy(langNow());
  wheel.update(currentTheme, langNow());

  // Arrive from the door curtain, and keep the same chapter after a room navigation.
  if (document.documentElement.classList.contains('howl-arriving')) {
    window.setTimeout(() => {
      document.documentElement.classList.add('howl-arrived');
      window.setTimeout(() => document.documentElement.classList.remove('howl-arriving', 'howl-arrived'), 420);
    }, 80);
  }
  const restoreHash = () => {
    const id = location.hash.slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    const header = nav();
    const offset = (header ? header.getBoundingClientRect().height : 0) + 12;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
  };
  window.setTimeout(restoreHash, 0);

  let enhanceTimer = 0;
  const enhance = () => {
    const lang = langNow();
    document.getElementById('film-characters')?.setAttribute('hidden', '');
    updateCopy(lang);
    wheel.update(currentTheme, lang);
  };
  enhanceTimer = window.setTimeout(enhance, 0);
  const offLang = onLangChange(() => {
    window.clearTimeout(enhanceTimer);
    enhanceTimer = window.setTimeout(enhance, 0);
  });

  return {
    updateContent() { enhance(); },
    onEffects(level) { document.body.dataset.howlEffects = level; },
    resize() { measure(); },
    unmount() {
      window.clearTimeout(enhanceTimer);
      window.clearTimeout(themeTimer);
      window.clearTimeout(settleTimer);
      document.body.classList.remove('is-howl-shifting');
      document.documentElement.style.removeProperty('--howl-turn');
      offLang?.();
      layoutObserver?.disconnect();
      wheel.destroy();
      document.querySelectorAll('[data-howl-injected], .howl-wall, .howl-wheel, .howl-hero__kicker').forEach((node) => node.remove());
      document.body.classList.remove('howl-hall');
      delete document.body.dataset.howlRoom;
      document.body.style.removeProperty('--howl-nav-height');
      document.body.style.removeProperty('--howl-subnav-height');
      delete window.__howlStills;
      root.classList.remove('howl-hero', 'is-missing');
    },
  };
}

function buildFrame(frames, themeFrames, worlds, lang, theme) {
  const copy = UI[lang];
  SECTION_ORDER.forEach((id, index) => {
    const section = document.getElementById(id);
    if (!section) return;
    section.dataset.howlSection = id;
    section.dataset.howlSide = SIDE[id] || 'left';
    const heading = section.querySelector('h2');
    if (heading) heading.dataset.howlFolio = String(index + 1).padStart(2, '0');

    const wall = document.createElement('div');
    wall.className = `howl-wall howl-wall--${index % 4}`;
    wall.dataset.howlInjected = 'wall';
    wall.setAttribute('aria-hidden', 'true');
    const motif = document.createElement('span');
    motif.className = 'howl-wall__motif';
    wall.append(motif);
    section.before(wall);

    const resolved = resolveScene(id, theme, frames, themeFrames, worlds);
    const scene = resolved.key;
    const frame = resolved.still;
    let vitrine = null;
    if (id !== 'trailer') {
      vitrine = document.createElement('div');
      vitrine.className = 'howl-vitrine';
      vitrine.dataset.howlInjected = 'vitrine';
      vitrine.dataset.howlRole = id;
      vitrine.dataset.howlScene = scene;
      if (frame?.file) {
        const image = document.createElement('img');
        image.className = 'howl-vitrine__image';
        image.src = new URL(frame.file, document.baseURI).href;
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.dataset.howlScene = scene;
        image.addEventListener('error', () => {
          section.classList.add('is-missing');
          vitrine.classList.add('is-manual');
          slot.hidden = false;
          image.remove();
        }, { once: true });
        vitrine.append(image);
      } else {
        section.classList.add('is-missing');
        vitrine.classList.add('is-manual');
      }
      const slot = document.createElement('span');
      slot.className = 'howl-slot';
      slot.dataset.howlManual = 'slot';
      slot.textContent = copy.slot.replace('{scene}', frame ? text(frame.caption, lang) : 'manual drop');
      slot.hidden = Boolean(frame?.file);
      vitrine.append(slot);
      const ornament = document.createElement('span');
      ornament.className = 'howl-vitrine__ornament';
      ornament.setAttribute('aria-hidden', 'true');
      vitrine.append(ornament);
      const doorlight = document.createElement('span');
      doorlight.className = 'howl-vitrine__doorlight';
      doorlight.setAttribute('aria-hidden', 'true');
      vitrine.append(doorlight);
      section.prepend(vitrine);
    }

    const plate = document.createElement('div');
    plate.className = id === 'characters' ? 'howl-copy howl-copy--wide' : 'howl-copy';
    plate.dataset.howlInjected = 'plate';
    [...section.children].forEach((child) => {
      if (child === vitrine || child.dataset?.howlInjected) return;
      plate.append(child);
    });
    section.append(plate);

    if (id === 'characters') {
      const chars = document.getElementById('film-characters');
      if (chars) chars.hidden = true;
      const intro = document.createElement('p');
      intro.className = 'howl-intro';
      intro.dataset.howlI18n = 'charactersIntro';
      intro.textContent = copy.charactersIntro;
      plate.append(intro);
      const row = document.createElement('div');
      row.className = 'howl-artifacts';
      row.dataset.howlInjected = 'artifacts';
      ARTIFACTS.forEach((artifact) => {
        const figure = document.createElement('figure');
        figure.className = 'howl-artifact';
        figure.dataset.howlArtifact = artifact.id;
        const image = document.createElement('img');
        image.src = artifact.file;
        image.alt = text(artifact.name, lang);
        image.loading = 'lazy';
        image.decoding = 'async';
        const caption = document.createElement('figcaption');
        caption.dataset.howlArtifactName = artifact.id;
        caption.textContent = text(artifact.name, lang);
        figure.append(image, caption);
        row.append(figure);
      });
      plate.append(row);
    }

    if (id === 'trailer') {
      const credit = document.createElement('span');
      credit.className = 'howl-credit';
      credit.dataset.howlI18n = 'trailerCredit';
      credit.textContent = copy.trailerCredit;
      plate.append(credit);
    } else if (frame) {
      const credit = document.createElement('span');
      credit.className = 'howl-credit';
      credit.dataset.howlCredit = id;
      credit.textContent = `${text(frame.caption, lang)} · ${copy.stillCredit}`;
      plate.append(credit);
    } else {
      const credit = document.createElement('span');
      credit.className = 'howl-credit howl-credit--manual';
      credit.dataset.howlCredit = id;
      credit.textContent = copy.slot.replace('{scene}', text(frame?.caption, lang) || 'manual drop');
      plate.append(credit);
    }

    if (id === 'world') {
      const posterFrame = frames['trailer-poster'];
      if (posterFrame?.file) {
        const poster = document.createElement('figure');
        poster.className = 'howl-poster';
        poster.dataset.howlInjected = 'poster';
        const image = document.createElement('img');
        image.src = new URL(posterFrame.file, document.baseURI).href;
        image.alt = copy.posterCaption;
        image.loading = 'lazy';
        image.decoding = 'async';
        const caption = document.createElement('figcaption');
        caption.dataset.howlI18n = 'posterCaption';
        caption.textContent = copy.posterCaption;
        poster.append(image, caption);
        section.append(poster);
      }
    }
  });
}

function updateCopy(lang) {
  const copy = UI[lang] || UI.ru;
  const store = window.__howlStills || {};
  const theme = normalizeTheme(store.theme);
  document.querySelectorAll('[data-howl-i18n]').forEach((node) => {
    const key = node.dataset.howlI18n;
    if (copy[key]) node.textContent = copy[key];
  });
  document.querySelectorAll('[data-howl-manual]').forEach((node) => {
    const section = node.closest('[data-howl-section]');
    const id = section ? section.dataset.howlSection : '';
    const resolved = resolveScene(id, theme, store.frames || {}, store.themes || {}, store.worlds || {});
    node.textContent = copy.slot.replace('{scene}', resolved.still ? text(resolved.still.caption, lang) : 'manual drop');
  });
  document.querySelectorAll('[data-howl-credit]').forEach((node) => {
    const id = node.dataset.howlCredit;
    const resolved = resolveScene(id, theme, store.frames || {}, store.themes || {}, store.worlds || {});
    if (!resolved.still) return;
    node.textContent = resolved.still.file
      ? `${text(resolved.still.caption, lang)} · ${copy.stillCredit}`
      : copy.slot.replace('{scene}', text(resolved.still.caption, lang));
  });
  document.querySelectorAll('[data-howl-artifact-name]').forEach((node) => {
    const artifact = ARTIFACTS.find((item) => item.id === node.dataset.howlArtifactName);
    if (artifact) node.textContent = text(artifact.name, lang);
  });
}

function buildWheel({ scrollToSection, initialLang, initialTheme, onTheme, onPreload, themeLabel }) {
  const tabs = document.getElementById('film-subnav');
  const root = document.createElement('div');
  root.className = 'howl-wheel';
  root.dataset.howlInjected = 'wheel';
  root.innerHTML = `
    <div class="howl-wheel__dial">
      <span class="howl-wheel__rotor" aria-hidden="true"></span>
      <button class="howl-wheel__sector howl-wheel__sector--garden" type="button" data-howl-room="garden" aria-pressed="false" aria-label="Сад"></button>
      <button class="howl-wheel__sector howl-wheel__sector--city" type="button" data-howl-room="city" aria-pressed="false" aria-label="Город"></button>
      <button class="howl-wheel__sector howl-wheel__sector--war" type="button" data-howl-room="war" aria-pressed="false" aria-label="Война"></button>
      <button class="howl-wheel__sector howl-wheel__sector--void" type="button" data-howl-room="void" aria-pressed="false" aria-label="Пустота"></button>
      <button class="howl-wheel__hub" type="button" data-howl-panel-toggle aria-expanded="false" aria-controls="howl-panel">
        <span class="howl-wheel__motif" aria-hidden="true"></span>
        <span class="howl-wheel__count" data-howl-count>01/09</span>
      </button>
    </div>
    <div class="howl-wheel__panel" id="howl-panel" hidden>
      <div class="howl-wheel__head">
        <div><span class="howl-wheel__kicker" data-howl-nav-kicker></span><strong data-howl-nav-title></strong></div>
        <button class="howl-wheel__close" type="button" data-howl-close aria-label="Закрыть">×</button>
      </div>
      <div class="howl-wheel__rooms" data-howl-rooms role="group"></div>
      <nav class="howl-wheel__list" data-howl-list aria-label="Комнаты замка"></nav>
    </div>`;
  document.body.append(root);

  const dial = root.querySelector('.howl-wheel__dial');
  const panel = root.querySelector('.howl-wheel__panel');
  const hub = root.querySelector('[data-howl-panel-toggle]');
  const count = root.querySelector('[data-howl-count]');
  const closeBtn = root.querySelector('[data-howl-close]');
  const title = root.querySelector('[data-howl-nav-title]');
  const kicker = root.querySelector('[data-howl-nav-kicker]');
  const themesHost = root.querySelector('[data-howl-rooms]');
  const list = root.querySelector('[data-howl-list]');
  let entries = [];
  let current = 0;
  let language = initialLang || 'ru';
  let theme = initialTheme || 'garden';

  const setOpen = (open) => {
    panel.hidden = !open;
    root.classList.toggle('is-open', open);
    hub.setAttribute('aria-expanded', String(open));
    if (open) (panel.querySelector('[data-howl-room].is-active') || panel.querySelector('a'))?.focus({ preventScroll: true });
  };
  const setCurrent = (index) => {
    current = clamp(index, 0, Math.max(0, entries.length - 1));
    entries.forEach((entry, i) => {
      entry.link.classList.toggle('is-current', i === current);
      if (i === current) entry.link.setAttribute('aria-current', 'location');
      else entry.link.removeAttribute('aria-current');
    });
    count.textContent = `${String(current + 1).padStart(2, '0')}/${String(entries.length).padStart(2, '0')}`;
  };
  const renderThemeButtons = () => {
    const copy = UI[language] || UI.ru;
    themesHost.innerHTML = '';
    THEMES.forEach((key) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `howl-room howl-room--${key}`;
      button.dataset.howlRoom = key;
      button.setAttribute('aria-pressed', String(key === theme));
      button.setAttribute('aria-label', copy.themeAria.replace('{theme}', themeLabel(key, language)));
      button.innerHTML = `<span class="howl-room__dot"></span><span class="howl-room__name"></span>`;
      button.querySelector('.howl-room__name').textContent = themeLabel(key, language);
      if (key === theme) button.classList.add('is-active');
      button.addEventListener('click', () => {
        onTheme(key);
        if (!panel.hidden) setOpen(false);
      });
      button.addEventListener('pointerenter', () => onPreload?.(key), { passive: true });
      button.addEventListener('focus', () => onPreload?.(key));
      themesHost.append(button);
    });
  };
  const render = (nextTheme, lang) => {
    theme = normalizeTheme(nextTheme);
    language = lang;
    const copy = UI[lang] || UI.ru;
    title.textContent = copy.navTitle;
    kicker.textContent = copy.navKicker;
    closeBtn.setAttribute('aria-label', copy.navClose);
    hub.setAttribute('aria-label', copy.navAria);
    root.querySelectorAll('.howl-wheel__sector').forEach((button) => {
      const key = button.dataset.howlRoom;
      button.setAttribute('aria-label', themeLabel(key, language));
      button.title = themeLabel(key, language);
    });
    renderThemeButtons();
    list.replaceChildren();
    entries = [];
    const links = tabs ? [...tabs.querySelectorAll('a[href^="#"]:not([hidden])')] : [];
    links.forEach((link, index) => {
      const anchor = document.createElement('a');
      anchor.href = link.getAttribute('href');
      anchor.innerHTML = `<span class="howl-wheel__no">${String(index + 1).padStart(2, '0')}</span><span class="howl-wheel__name"></span>`;
      anchor.querySelector('.howl-wheel__name').textContent = link.textContent.trim();
      anchor.addEventListener('click', (event) => {
        event.preventDefault();
        const id = anchor.getAttribute('href').slice(1);
        const target = document.getElementById(id);
        if (!target) return;
        setOpen(false);
        setCurrent(index);
        scrollToSection(target, id);
      });
      list.append(anchor);
      entries.push({ link: anchor, id: link.getAttribute('href').slice(1) });
    });
    setCurrent(current);
  };

  root.querySelectorAll('.howl-wheel__sector').forEach((button) => {
    const key = button.dataset.howlRoom;
    button.addEventListener('click', () => onTheme(key));
    button.addEventListener('pointerenter', () => onPreload?.(key), { passive: true });
    button.addEventListener('focus', () => onPreload?.(key));
  });
  hub.addEventListener('click', () => setOpen(panel.hidden));
  closeBtn.addEventListener('click', () => {
    setOpen(false);
    hub.focus({ preventScroll: true });
  });
  let listening = false;
  const onDoc = (event) => {
    if (panel.hidden) return;
    if (event.type === 'keydown' && event.key === 'Escape') {
      setOpen(false);
      hub.focus({ preventScroll: true });
      return;
    }
    if (event.type === 'pointerdown' && !root.contains(event.target)) setOpen(false);
  };
  const attachDoc = () => {
    if (listening) return;
    listening = true;
    document.addEventListener('keydown', onDoc);
    document.addEventListener('pointerdown', onDoc);
  };
  const detachDoc = () => {
    if (!listening) return;
    listening = false;
    document.removeEventListener('keydown', onDoc);
    document.removeEventListener('pointerdown', onDoc);
  };
  const observer = new MutationObserver(() => {
    if (panel.hidden) detachDoc();
    else attachDoc();
  });
  observer.observe(panel, { attributes: true, attributeFilter: ['hidden'] });

  let io = null;
  if (typeof IntersectionObserver === 'function') {
    io = new IntersectionObserver((items) => {
      const visible = items.filter((item) => item.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const index = entries.findIndex((entry) => entry.id === visible.target.id);
      if (index >= 0) setCurrent(index);
    }, { rootMargin: '-22% 0px -58% 0px', threshold: [0, 0.15, 0.4] });
    SECTION_ORDER.forEach((id) => {
      const section = document.getElementById(id);
      if (section) io.observe(section);
    });
  }

  render(theme, language);
  return {
    update(nextTheme, lang) { render(nextTheme, lang); },
    updateTheme(nextTheme, lang) {
      theme = normalizeTheme(nextTheme);
      language = lang;
      root.querySelectorAll('button[data-howl-room]').forEach((button) => {
        const active = button.dataset.howlRoom === theme;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      renderThemeButtons();
    },
    destroy() {
      io?.disconnect();
      observer.disconnect();
      detachDoc();
      root.remove();
    },
  };
}

function updateThemeControls(theme) {
  document.querySelectorAll('button[data-howl-room]').forEach((button) => {
    const active = button.dataset.howlRoom === theme;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}
