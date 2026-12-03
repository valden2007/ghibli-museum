// Howl's Moving Castle hall: one iron-wall template with four door atmospheres.
// The door wheel lives on the hero slide and only changes the location still;
// chapter navigation stays in the separate #film-subnav bar.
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
    navTitle: 'Локации слайда',
    navKicker: 'дверь замка',
    navAria: 'Локации слайда',
    navClose: 'Закрыть локации',
    navHint: 'четыре двери',
    themeLabel: 'Локация',
    themeAria: 'Локация: {theme}',
    locationPrefix: 'локация',
    themeGarden: 'Сад',
    themeCity: 'Город',
    themeWar: 'Война',
    themeVoid: 'Пустота',
    charactersIntro: 'В замке живут четверо: девочка, которая стареет, чародей, огонь и мальчик-подмастерье. Полные истории — в хронике.',
    charactersMore: 'Подробнее с персонажами →',
    posterCaption: 'Официальный постер',
    trailerCredit: 'YouTube · официальный трейлер',
  },
  en: {
    heroKicker: 'the house that walks · four doors',
    heroNote: 'nine rooms · four doors · Studio Ghibli',
    heroSlot: 'still: the walking castle — manual drop · img/scenes/howl/castle-hero.webp',
    slot: 'still: {scene} — manual drop',
    stillCredit: 'Studio Ghibli · still',
    navTitle: 'Slide locations',
    navKicker: 'the castle door',
    navAria: 'Slide locations',
    navClose: 'Close locations',
    navHint: 'four doors',
    themeLabel: 'Location',
    themeAria: 'Location: {theme}',
    locationPrefix: 'location',
    themeGarden: 'Garden',
    themeCity: 'City',
    themeWar: 'War',
    themeVoid: 'Void',
    charactersIntro: 'Four people live in the castle: a girl who grows old, a wizard, a fire and a boy apprentice. Full stories live in the chronicle.',
    charactersMore: 'More about the characters →',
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
  const ready = document.querySelector('link[data-howl-style]');
  if (ready) return;
  const themed = document.querySelector('link[data-film-theme="howl"]');
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'css/films/howl.css?v=20261204-howl28';
  link.dataset.howlStyle = '';
  themed?.remove();
  document.head.append(link);
}

function normalizeTheme(value) {
  return THEMES.includes(value) ? value : 'garden';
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
    theme: normalizeTheme(document.documentElement.dataset.location),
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

  removeLegacySections();

  const measure = () => {
    const header = nav();
    const subnav = document.getElementById('film-subnav');
    document.body.style.setProperty('--howl-nav-height', `${Math.ceil(header ? header.getBoundingClientRect().height : 63)}px`);
    document.body.style.setProperty('--howl-subnav-height', `${Math.ceil(subnav ? subnav.getBoundingClientRect().height : 0)}px`);
  };
  measure();
  const layoutObserver = typeof ResizeObserver === 'function' && nav() ? new ResizeObserver(measure) : null;
  layoutObserver?.observe(nav());
  const subnav = document.getElementById('film-subnav');
  const subnavObserver = typeof ResizeObserver === 'function' && subnav ? new ResizeObserver(measure) : null;
  subnavObserver?.observe(subnav);

  const scrollToSection = (target, id) => {
    const header = nav();
    const offset = (header ? header.getBoundingClientRect().height : 0)
      + (subnav ? subnav.getBoundingClientRect().height : 0) + 14;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: reduced.matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', `${location.pathname}${location.search}#${id}`);
    const heading = target.querySelector('h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  };
  // nav.js also binds every in-page link with an old fixed offset. Capture the
  // click on the subnav first so the chapter lands under header + subnav.
  const onSubnavClick = (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !subnav?.contains(link)) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    scrollToSection(target, target.id);
  };
  subnav?.addEventListener('click', onSubnavClick, true);

  let currentTheme = normalizeTheme(document.documentElement.dataset.location);

  const preloadTheme = (theme) => {
    const key = heroes[theme];
    const still = key ? frames[key] || themeFrames[key] : null;
    if (!still?.file) return;
    const image = new Image();
    image.decoding = 'async';
    image.src = new URL(still.file, document.baseURI).href;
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

  const wheel = buildWheel({
    host: root,
    initialLang: langNow(),
    initialTheme: currentTheme,
    onPreload: preloadTheme,
    onTheme: (theme) => {
      if (theme === currentTheme) return;
      preloadTheme(theme);
      currentTheme = normalizeTheme(theme);
      document.documentElement.dataset.location = currentTheme;
      document.documentElement.style.setProperty('--howl-turn', THEME_TURN[currentTheme] || '0deg');
      if (window.__howlStills) window.__howlStills.theme = currentTheme;
      fadeStill(heroHost, resolveHero(currentTheme));
      try { localStorage.setItem('howl-location', currentTheme); } catch (error) { /* private */ }
      try {
        const url = new URL(location.href);
        url.searchParams.set('location', currentTheme);
        url.searchParams.delete('room');
        url.hash = '';
        history.replaceState(null, '', url);
      } catch (error) { /* private */ }
      updateThemeControls(currentTheme);
      updateCopy(langNow());
    },
    themeLabel,
  });

  buildFrame(frames, themeFrames, langNow());
  const heroKicker = document.querySelector('.film-hero-content .howl-hero__kicker') || document.createElement('p');
  heroKicker.className = 'howl-hero__kicker';
  heroKicker.dataset.howlI18n = 'heroKicker';
  if (!heroKicker.parentElement) document.querySelector('.film-hero-content')?.prepend(heroKicker);

  const applyTheme = (theme) => {
    currentTheme = normalizeTheme(theme);
    document.documentElement.dataset.location = currentTheme;
    document.documentElement.style.setProperty('--howl-turn', THEME_TURN[currentTheme] || '0deg');
    if (window.__howlStills) window.__howlStills.theme = currentTheme;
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
    const subnav = document.getElementById('film-subnav');
    const offset = (header ? header.getBoundingClientRect().height : 0)
      + (subnav ? subnav.getBoundingClientRect().height : 0) + 14;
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
      document.body.classList.remove('is-howl-shifting');
      document.documentElement.style.removeProperty('--howl-turn');
      offLang?.();
      layoutObserver?.disconnect();
      subnavObserver?.disconnect();
      subnav?.removeEventListener('click', onSubnavClick, true);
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

function buildFrame(frames, themeFrames, lang) {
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

    const scene = STILL_FOR[id];
    const frame = scene ? frames[scene] || themeFrames[scene] : null;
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
        const link = document.createElement('a');
        link.className = 'howl-artifact__link';
        link.href = `character.html?id=howl&character=${encodeURIComponent(artifact.id)}#${encodeURIComponent(artifact.id)}`;
        link.setAttribute('aria-label', `${text(artifact.name, lang)} — ${copy.charactersMore}`);
        const image = document.createElement('img');
        image.src = artifact.file;
        image.alt = text(artifact.name, lang);
        image.loading = 'lazy';
        image.decoding = 'async';
        const caption = document.createElement('figcaption');
        caption.dataset.howlArtifactName = artifact.id;
        caption.textContent = text(artifact.name, lang);
        link.append(image);
        figure.append(link, caption);
        row.append(figure);
      });
      plate.append(row);
      const more = document.createElement('a');
      more.className = 'howl-codex';
      more.href = 'character.html?id=howl&character=sophie#sophie';
      more.dataset.howlI18n = 'charactersMore';
      more.textContent = copy.charactersMore;
      plate.append(more);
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
  const frameFor = (id) => {
    const scene = STILL_FOR[id];
    return scene ? (store.frames || {})[scene] || (store.themes || {})[scene] || null : null;
  };
  document.querySelectorAll('[data-howl-i18n]').forEach((node) => {
    const key = node.dataset.howlI18n;
    if (copy[key]) node.textContent = copy[key];
  });
  document.querySelectorAll('[data-howl-manual]').forEach((node) => {
    const section = node.closest('[data-howl-section]');
    const frame = section ? frameFor(section.dataset.howlSection) : null;
    node.textContent = copy.slot.replace('{scene}', frame ? text(frame.caption, lang) : 'manual drop');
  });
  document.querySelectorAll('[data-howl-credit]').forEach((node) => {
    const frame = frameFor(node.dataset.howlCredit);
    if (!frame) return;
    node.textContent = frame.file
      ? `${text(frame.caption, lang)} · ${copy.stillCredit}`
      : copy.slot.replace('{scene}', text(frame.caption, lang));
  });
  document.querySelectorAll('[data-howl-artifact-name]').forEach((node) => {
    const artifact = ARTIFACTS.find((item) => item.id === node.dataset.howlArtifactName);
    if (artifact) node.textContent = text(artifact.name, lang);
  });
  const locationNode = document.querySelector('[data-howl-location-label]');
  if (locationNode) {
    locationNode.textContent = `${copy.locationPrefix} · ${themeLabel(theme, lang)}`;
  }
}

function buildWheel({ host, initialLang, initialTheme, onTheme, onPreload, themeLabel }) {
  const root = document.createElement('div');
  root.className = 'howl-wheel howl-wheel--slide';
  root.dataset.howlInjected = 'wheel';
  root.setAttribute('role', 'group');
  root.innerHTML = `
    <div class="howl-wheel__dial">
      <span class="howl-wheel__ring" aria-hidden="true"></span>
      <button class="howl-wheel__sector howl-wheel__sector--garden" type="button" data-howl-room="garden" aria-pressed="false"><span class="howl-wheel__sector-name" data-howl-wheel-name></span></button>
      <button class="howl-wheel__sector howl-wheel__sector--city" type="button" data-howl-room="city" aria-pressed="false"><span class="howl-wheel__sector-name" data-howl-wheel-name></span></button>
      <button class="howl-wheel__sector howl-wheel__sector--war" type="button" data-howl-room="war" aria-pressed="false"><span class="howl-wheel__sector-name" data-howl-wheel-name></span></button>
      <button class="howl-wheel__sector howl-wheel__sector--void" type="button" data-howl-room="void" aria-pressed="false"><span class="howl-wheel__sector-name" data-howl-wheel-name></span></button>
      <span class="howl-wheel__hub" aria-hidden="true"><span class="howl-wheel__motif"></span></span>
    </div>
    <p class="howl-wheel__caption" aria-live="polite">
      <span class="howl-wheel__kicker" data-howl-wheel-kicker></span>
      <strong data-howl-wheel-theme></strong>
    </p>`;
  (host || document.body).append(root);

  const kicker = root.querySelector('[data-howl-wheel-kicker]');
  const caption = root.querySelector('[data-howl-wheel-theme]');
  let language = initialLang || 'ru';
  let theme = normalizeTheme(initialTheme);

  const render = (nextTheme, lang) => {
    theme = normalizeTheme(nextTheme);
    language = lang || language;
    const copy = UI[language] || UI.ru;
    kicker.textContent = copy.navKicker;
    caption.textContent = themeLabel(theme, language);
    root.setAttribute('aria-label', copy.navAria);
    root.querySelectorAll('.howl-wheel__sector').forEach((button) => {
      const key = button.dataset.howlRoom;
      const active = key === theme;
      const label = themeLabel(key, language);
      button.querySelector('[data-howl-wheel-name]').textContent = label;
      button.setAttribute('aria-label', copy.themeAria.replace('{theme}', label));
      button.title = label;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  };

  root.querySelectorAll('.howl-wheel__sector').forEach((button) => {
    const key = button.dataset.howlRoom;
    button.addEventListener('click', () => onTheme(key));
    button.addEventListener('pointerenter', () => onPreload?.(key), { passive: true });
    button.addEventListener('focus', () => onPreload?.(key));
  });

  render(theme, language);
  return {
    update(nextTheme, lang) { render(nextTheme, lang); },
    updateTheme(nextTheme, lang) { render(nextTheme, lang); },
    destroy() { root.remove(); },
  };
}

function updateThemeControls(theme) {
  document.querySelectorAll('button[data-howl-room]').forEach((button) => {
    const active = button.dataset.howlRoom === theme;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}
