// Howl's Moving Castle hall: one iron-wall template with four door atmospheres.
// The door wheel lives on the hero slide and changes a themed slideshow of real
// stills. Chapter navigation is both the sticky #film-subnav and an always-on
// corner index. No generated location art; a missing safe frame stays manual.

import { getLang, onLangChange } from '../i18n.js';

const THEMES = ['port', 'kingsbury', 'chipping', 'void'];
const STILL_FOR = {
  world: 'world-castle',
  plot: 'city-street',
  characters: 'characters-group',
  creation: 'creation-shop',
  inspiration: 'inspiration-castle',
  crew: 'stove',
  facts: 'airships',
  themes: 'themes-spark',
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
    navTitle: 'Двери замка',
    navKicker: 'циферблат у двери',
    navAria: 'Двери замка',
    navClose: 'Закрыть двери',
    navHint: 'четыре цвета',
    chaptersLabel: 'Главы',
    chaptersAria: 'Открыть главы зала',
    chaptersTitle: 'Главы зала',
    chaptersHint: 'девять глав',
    chaptersClose: 'Закрыть главы',
    themeLabel: 'Локация',
    themeAria: 'Локация: {theme}',
    locationPrefix: 'дверь',
    themePort: 'Портхэвен',
    themeKingsbury: 'Кингсбери',
    themeChipping: 'Чиппинг',
    themeVoid: 'Пустота',
    frame: 'кадр {n} / {total}',
    charactersIntro: 'В замке живут четверо: девочка, волшебник, огонь и ученик. А вокруг — ведьма, королевский двор и война. Полные истории — в хронике.',
    charactersMore: 'Обитатели замка →',
    radioLabel: 'Радио у камина',
    hearthLabel: 'Очаг · Кальцифер',
    hearthCta: 'Подбросить полено',
    hearthCount: 'поленьев: {n} / 3',
    hearthLines: [
      'Кальцифер: «Полено — и замок пойдёт выше облаков».',
      'Кальцифер: «Ещё. Только не сырое».',
      'Кальцифер: «Вот теперь я вижу дорогу».',
      'Кальцифер: «Сыт. Замок идёт».',
    ],
    radioNote: 'Дзё Хисаиси · музыка замка.',
    posterCaption: 'Официальный постер',
    trailerCredit: 'YouTube · официальный трейлер',
  },
  en: {
    heroKicker: 'the house that walks · four doors',
    heroNote: 'nine rooms · four doors · Studio Ghibli',
    heroSlot: 'still: the walking castle — manual drop · img/scenes/howl/castle-hero.webp',
    slot: 'still: {scene} — manual drop',
    stillCredit: 'Studio Ghibli · still',
    navTitle: 'Castle doors',
    navKicker: 'the dial by the door',
    navAria: 'Castle doors',
    navClose: 'Close doors',
    navHint: 'four colours',
    chaptersLabel: 'Chapters',
    chaptersAria: 'Open the hall chapters',
    chaptersTitle: 'Hall chapters',
    chaptersHint: 'nine chapters',
    chaptersClose: 'Close chapters',
    themeLabel: 'Location',
    themeAria: 'Location: {theme}',
    locationPrefix: 'door',
    themePort: 'Port Haven',
    themeKingsbury: 'Kingsbury',
    themeChipping: 'Chipping',
    themeVoid: 'The void',
    frame: 'frame {n} / {total}',
    charactersIntro: 'Four inhabitants live in the castle: a girl, a wizard, a fire and an apprentice. Around them are a witch, the royal court and a war. Full stories live in the chronicle.',
    charactersMore: 'Inhabitants of the castle →',
    radioLabel: 'The hearth radio',
    hearthLabel: 'Hearth · Calcifer',
    hearthCta: 'Add a log',
    hearthCount: 'logs: {n} / 3',
    hearthLines: [
      'Calcifer: “One log — and the castle climbs above the clouds.”',
      'Calcifer: “More. Just not a damp one.”',
      'Calcifer: “Now I can see the road.”',
      'Calcifer: “Fed. The castle walks.”',
    ],
    radioNote: 'Joe Hisaishi · the castle score.',
    posterCaption: 'Official poster',
    trailerCredit: 'YouTube · official trailer',
  },
};

const nav = () => document.querySelector('.site-header');
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const text = (value, lang) => (value && (value[lang] || value.ru)) || '';
const slugLang = (lang) => (lang === 'en' ? 'en' : 'ru');
const themeLabel = (theme, lang) => UI[lang]?.[`theme${theme[0].toUpperCase()}${theme.slice(1)}`] || theme;
const THEME_ALIASES = { garden: 'chipping', city: 'kingsbury', war: 'kingsbury', sky: 'void' };
const THEME_TURN = { port: '0deg', kingsbury: '180deg', chipping: '270deg', void: '90deg' };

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
  link.href = 'css/films/howl.css?v=20261210-howl16';
  link.dataset.howlStyle = '';
  themed?.remove();
  document.head.append(link);
}

function normalizeTheme(value) {
  const normalized = THEME_ALIASES[value] || value;
  return THEMES.includes(normalized) ? normalized : 'chipping';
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
  let slidesData = { themes: {} };
  const [stillsResponse, slidesResponse] = await Promise.all([
    fetch('data/howl-stills.json?v=20261207-howl1').catch(() => null),
    fetch('data/howl-slides.json?v=20261210-howl16').catch(() => null),
  ]);
  try {
    if (stillsResponse?.ok) data = await stillsResponse.json();
  } catch (error) {
    console.warn("Howl's Moving Castle stills unavailable", error);
  }
  try {
    if (slidesResponse?.ok) slidesData = await slidesResponse.json();
  } catch (error) {
    console.warn("Howl's Moving Castle slides unavailable", error);
  }
  const frames = Object.fromEntries((data.frames || []).map((frame) => [frame.scene, frame]));
  const themeFrames = data.themes || {};
  const worlds = data.worlds || {};
  const heroes = data.heroes || {};
  const slideThemes = slidesData.themes || {};
  const resolveHero = (theme) => {
    const key = heroes[theme] || 'castle-hero';
    return { key, still: frames[key] || themeFrames[key] || null };
  };
  const slidesFor = (theme) => {
    const list = Array.isArray(slideThemes[theme]) ? slideThemes[theme] : [];
    if (list.length) return list;
    const fallback = resolveHero(theme).still;
    return fallback ? [fallback] : [];
  };
  window.__howlStills = {
    frames,
    themes: themeFrames,
    worlds,
    heroes,
    slides: slideThemes,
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

  const slideRef = (theme, index) => {
    const list = slidesFor(theme);
    const still = list[index] || list[0] || resolveHero(theme).still;
    if (!still?.file) return { key: '', still: null };
    return { key: `${theme}:${index}:${still.file}`, still };
  };
  const preloadSlide = (theme, index) => {
    const still = slidesFor(theme)[index];
    if (!still?.file) return;
    const image = new Image();
    image.decoding = 'async';
    image.src = new URL(still.file, document.baseURI).href;
  };
  const preloadTheme = (theme) => {
    preloadSlide(theme, 0);
    preloadSlide(theme, 1);
  };

  // The hero is a window too: the walking castle stays the subject, the world
  // around it is a themed slideshow of real stills. The host is already in the
  // HTML so the first paint and theme swaps do not shift the layout.
  const heroHost = root.querySelector('[data-howl-hero-host]') || document.createElement('div');
  heroHost.className = 'howl-hero__world';
  heroHost.dataset.howlInjected = 'hero-world';
  heroHost.setAttribute('aria-hidden', 'true');
  const heroStart = slideRef(currentTheme, 0);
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

  let heroFadeToken = 0;
  const fadeStill = (host, resolved) => {
    if (!resolved.still?.file || host.dataset.howlScene === resolved.key) return;
    const current = host.querySelector('.howl-hero__image');
    const file = new URL(resolved.still.file, document.baseURI).href;
    const token = ++heroFadeToken;
    const next = document.createElement('img');
    next.className = 'howl-vitrine__image howl-hero__image';
    next.alt = '';
    next.decoding = 'async';
    next.dataset.howlScene = resolved.key;
    host.dataset.howlScene = resolved.key;
    if (!current) {
      next.src = file;
      host.append(next);
      return;
    }
    next.classList.add('is-entering');
    next.addEventListener('load', () => {
      if (token !== heroFadeToken) {
        next.remove();
        return;
      }
      host.append(next);
      void next.offsetWidth;
      next.classList.add('is-visible');
      window.setTimeout(() => {
        if (token !== heroFadeToken) return;
        host.querySelectorAll('.howl-hero__image').forEach((image) => {
          if (image !== next) image.remove();
        });
        next.classList.remove('is-entering', 'is-visible');
      }, reduced.matches ? 0 : 950);
    }, { once: true });
    next.addEventListener('error', () => next.remove(), { once: true });
    next.src = file;
  };

  let slideIndex = 0;
  let slideTimer = 0;
  let heroVisible = true;

  const updateSlideMeta = (lang = langNow()) => {
    const copy = UI[lang] || UI.ru;
    const list = slidesFor(currentTheme);
    const still = list[slideIndex];
    const frameNode = document.querySelector('[data-howl-frame]');
    if (frameNode) {
      frameNode.textContent = copy.frame
        .replace('{n}', String(slideIndex + 1).padStart(2, '0'))
        .replace('{total}', String(list.length).padStart(2, '0'));
    }
    const captionNode = document.querySelector('[data-howl-slide-caption]');
    if (captionNode) {
      captionNode.textContent = still ? text(still.caption, lang) : '';
      captionNode.title = captionNode.textContent;
    }
  };

  const scheduleSlides = () => {
    window.clearTimeout(slideTimer);
    if (reduced.matches || document.hidden || !heroVisible) return;
    if (slidesFor(currentTheme).length < 2) return;
    slideTimer = window.setTimeout(() => {
      const list = slidesFor(currentTheme);
      if (list.length < 2) return;
      slideIndex = (slideIndex + 1) % list.length;
      fadeStill(heroHost, slideRef(currentTheme, slideIndex));
      updateSlideMeta();
      preloadSlide(currentTheme, slideIndex + 1);
      scheduleSlides();
    }, 6500);
  };

  const slideObserver = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(([entry]) => {
      heroVisible = Boolean(entry?.isIntersecting);
      if (heroVisible) scheduleSlides();
      else window.clearTimeout(slideTimer);
    }, { threshold: 0.1 })
    : null;
  slideObserver?.observe(root);
  const onVisibilityChange = () => {
    if (document.hidden) window.clearTimeout(slideTimer);
    else scheduleSlides();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  const wheel = buildWheel({
    host: root,
    initialLang: langNow(),
    initialTheme: currentTheme,
    onPreload: preloadTheme,
    onTheme: (theme) => {
      if (theme === currentTheme) return;
      preloadTheme(theme);
      currentTheme = normalizeTheme(theme);
      slideIndex = 0;
      document.documentElement.dataset.location = currentTheme;
      document.documentElement.style.setProperty('--howl-turn', THEME_TURN[currentTheme] || '0deg');
      if (window.__howlStills) window.__howlStills.theme = currentTheme;
      fadeStill(heroHost, slideRef(currentTheme, 0));
      updateSlideMeta();
      scheduleSlides();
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
  const cornerNav = buildCornerNav({
    scrollToSection,
    initialLang: langNow(),
  });

  buildFrame(frames, themeFrames, langNow());
  const heroKicker = document.querySelector('.film-hero-content .howl-hero__kicker') || document.createElement('p');
  heroKicker.className = 'howl-hero__kicker';
  heroKicker.dataset.howlI18n = 'heroKicker';
  if (!heroKicker.parentElement) document.querySelector('.film-hero-content')?.prepend(heroKicker);

  const applyTheme = (theme) => {
    currentTheme = normalizeTheme(theme);
    slideIndex = 0;
    document.documentElement.dataset.location = currentTheme;
    document.documentElement.style.setProperty('--howl-turn', THEME_TURN[currentTheme] || '0deg');
    if (window.__howlStills) window.__howlStills.theme = currentTheme;
    fadeStill(heroHost, slideRef(currentTheme, 0));
    preloadTheme(currentTheme);
    updateSlideMeta();
    scheduleSlides();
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
    cornerNav.update(lang);
    updateSlideMeta(lang);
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
      window.clearTimeout(slideTimer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.body.classList.remove('is-howl-shifting');
      document.documentElement.style.removeProperty('--howl-turn');
      offLang?.();
      layoutObserver?.disconnect();
      subnavObserver?.disconnect();
      slideObserver?.disconnect();
      subnav?.removeEventListener('click', onSubnavClick, true);
      wheel.destroy();
      cornerNav.destroy();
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

    if (index > 0) {
      const wall = document.createElement('div');
      wall.className = `howl-wall howl-wall--${index % 4}`;
      wall.dataset.howlInjected = 'wall';
      wall.setAttribute('aria-hidden', 'true');
      const motif = document.createElement('span');
      motif.className = 'howl-wall__motif';
      wall.append(motif);
      section.before(wall);
    }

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

    if (id === 'crew') {
      const radio = document.createElement('div');
      radio.className = 'howl-radio';
      radio.dataset.howlInjected = 'radio';
      const head = document.createElement('div');
      head.className = 'howl-radio__head';
      const dial = document.createElement('span');
      dial.className = 'howl-radio__dial';
      dial.setAttribute('aria-hidden', 'true');
      const headText = document.createElement('div');
      const label = document.createElement('p');
      label.className = 'howl-radio__label';
      label.dataset.howlI18n = 'radioLabel';
      label.textContent = copy.radioLabel;
      const note = document.createElement('p');
      note.className = 'howl-radio__note';
      note.dataset.howlI18n = 'radioNote';
      note.textContent = copy.radioNote;
      headText.append(label, note);
      head.append(dial, headText);
      const player = document.createElement('film-audio-player');
      player.setAttribute('compact', '');
      player.setAttribute('film-id', 'howl');
      radio.append(head, player);
      plate.append(radio);

      // Calcifer: feed the fire, the hearth answers.
      const hearth = document.createElement('div');
      hearth.className = 'howl-hearth';
      hearth.dataset.howlHearth = '';
      hearth.dataset.heat = '0';
      const hearthLabel = document.createElement('p');
      hearthLabel.className = 'howl-hearth__label';
      hearthLabel.dataset.howlI18n = 'hearthLabel';
      hearthLabel.textContent = copy.hearthLabel;
      const hearthBody = document.createElement('div');
      hearthBody.className = 'howl-hearth__body';
      const fire = document.createElement('button');
      fire.className = 'howl-hearth__fire';
      fire.type = 'button';
      fire.setAttribute('aria-label', copy.hearthCta);
      const fireImage = document.createElement('img');
      fireImage.src = 'img/scenes/portraits/howl/calcifer.png';
      fireImage.alt = '';
      fireImage.loading = 'lazy';
      fireImage.decoding = 'async';
      const glow = document.createElement('span');
      glow.className = 'howl-hearth__glow';
      glow.setAttribute('aria-hidden', 'true');
      const cta = document.createElement('span');
      cta.className = 'howl-hearth__cta';
      cta.dataset.howlI18n = 'hearthCta';
      cta.textContent = copy.hearthCta;
      fire.append(fireImage, glow, cta);
      const read = document.createElement('div');
      read.className = 'howl-hearth__read';
      const line = document.createElement('p');
      line.className = 'howl-hearth__line';
      line.dataset.howlHearthLine = '';
      line.setAttribute('aria-live', 'polite');
      line.textContent = copy.hearthLines[0];
      const count = document.createElement('p');
      count.className = 'howl-hearth__count';
      count.dataset.howlHearthCount = '';
      count.textContent = copy.hearthCount.replace('{n}', '0');
      const logs = document.createElement('span');
      logs.className = 'howl-hearth__logs';
      logs.setAttribute('aria-hidden', 'true');
      logs.append(document.createElement('i'), document.createElement('i'), document.createElement('i'));
      read.append(line, count, logs);
      hearthBody.append(fire, read);
      hearth.append(hearthLabel, hearthBody);
      plate.append(hearth);

      let heat = 0;
      fire.addEventListener('click', () => {
        heat = heat >= 3 ? 1 : heat + 1;
        hearth.dataset.heat = String(heat);
        fire.classList.remove('is-fed');
        void fire.offsetWidth;
        fire.classList.add('is-fed');
        updateHearthCopy(slugLang(getLang()));
      });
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

function updateHearthCopy(lang) {
  const copy = UI[lang] || UI.ru;
  const hearth = document.querySelector('[data-howl-hearth]');
  if (!hearth) return;
  const heat = Math.max(0, Math.min(3, Number(hearth.dataset.heat) || 0));
  const line = hearth.querySelector('[data-howl-hearth-line]');
  if (line) line.textContent = copy.hearthLines[heat];
  const count = hearth.querySelector('[data-howl-hearth-count]');
  if (count) count.textContent = copy.hearthCount.replace('{n}', String(heat));
  const fire = hearth.querySelector('.howl-hearth__fire');
  if (fire) fire.setAttribute('aria-label', copy.hearthCta);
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
  updateHearthCopy(lang);
}

function buildWheel({ host, initialLang, initialTheme, onTheme, onPreload, themeLabel }) {
  const root = document.createElement('div');
  root.className = 'howl-wheel howl-wheel--slide';
  root.dataset.howlInjected = 'wheel';
  root.setAttribute('role', 'group');
  root.innerHTML = `
    <div class="howl-wheel__dial">
      <span class="howl-wheel__ring" aria-hidden="true"></span>
      <button class="howl-wheel__sector howl-wheel__sector--port" type="button" data-howl-room="port" aria-pressed="false"><span class="howl-wheel__sector-name" data-howl-wheel-name></span></button>
      <button class="howl-wheel__sector howl-wheel__sector--void" type="button" data-howl-room="void" aria-pressed="false"><span class="howl-wheel__sector-name" data-howl-wheel-name></span></button>
      <button class="howl-wheel__sector howl-wheel__sector--kingsbury" type="button" data-howl-room="kingsbury" aria-pressed="false"><span class="howl-wheel__sector-name" data-howl-wheel-name></span></button>
      <button class="howl-wheel__sector howl-wheel__sector--chipping" type="button" data-howl-room="chipping" aria-pressed="false"><span class="howl-wheel__sector-name" data-howl-wheel-name></span></button>
      <span class="howl-wheel__hub" aria-hidden="true"><span class="howl-wheel__motif"></span></span>
    </div>
    <p class="howl-wheel__caption" aria-live="polite">
      <span class="howl-wheel__kicker" data-howl-wheel-kicker></span>
      <strong data-howl-wheel-theme></strong>
      <span class="howl-wheel__frame" data-howl-frame></span>
      <span class="howl-wheel__still" data-howl-slide-caption></span>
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

function buildCornerNav({ scrollToSection, initialLang }) {
  const tabs = document.getElementById('film-subnav');
  const root = document.createElement('div');
  root.className = 'howl-nav';
  root.dataset.howlInjected = 'nav';
  root.innerHTML = `
    <button class="howl-nav__button" type="button" aria-expanded="false" aria-controls="howl-nav-panel">
      <span class="howl-nav__seal" aria-hidden="true"><span class="howl-nav__seal-wheel"></span></span>
      <span class="howl-nav__count" data-howl-nav-count>01/09</span>
    </button>
    <div class="howl-nav__panel" id="howl-nav-panel" hidden>
      <div class="howl-nav__head">
        <div><span class="howl-nav__kicker" data-howl-nav-kicker></span><strong data-howl-nav-title></strong></div>
        <button class="howl-nav__close" type="button" data-howl-nav-close aria-label="Закрыть">×</button>
      </div>
      <nav class="howl-nav__list" data-howl-nav-list></nav>
    </div>`;
  document.body.append(root);

  const button = root.querySelector('.howl-nav__button');
  const panel = root.querySelector('.howl-nav__panel');
  const list = root.querySelector('[data-howl-nav-list]');
  const count = root.querySelector('[data-howl-nav-count]');
  const closeBtn = root.querySelector('[data-howl-nav-close]');
  const title = root.querySelector('[data-howl-nav-title]');
  const kicker = root.querySelector('[data-howl-nav-kicker]');
  let entries = [];
  let current = 0;
  let language = initialLang || 'ru';
  let observer = null;
  let heroObserver = null;
  let listening = false;

  const setCurrent = (index) => {
    current = clamp(index, 0, Math.max(0, entries.length - 1));
    entries.forEach((entry, i) => {
      entry.link.classList.toggle('is-current', i === current);
      if (i === current) entry.link.setAttribute('aria-current', 'location');
      else entry.link.removeAttribute('aria-current');
    });
    count.textContent = `${String(current + 1).padStart(2, '0')}/${String(entries.length).padStart(2, '0')}`;
  };

  const setOpen = (open) => {
    panel.hidden = !open;
    root.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    if (open) {
      (list.querySelector('.is-current') || list.querySelector('a'))?.focus({ preventScroll: true });
      if (!listening) {
        listening = true;
        document.addEventListener('keydown', onDoc);
        document.addEventListener('pointerdown', onDoc);
      }
    } else if (listening) {
      listening = false;
      document.removeEventListener('keydown', onDoc);
      document.removeEventListener('pointerdown', onDoc);
    }
  };

  const onDoc = (event) => {
    if (panel.hidden) return;
    if (event.type === 'keydown' && event.key === 'Escape') {
      setOpen(false);
      button.focus({ preventScroll: true });
      return;
    }
    if (event.type === 'pointerdown' && !root.contains(event.target)) setOpen(false);
  };

  const ensureObserver = () => {
    if (observer || typeof IntersectionObserver !== 'function') return;
    observer = new IntersectionObserver((items) => {
      const visible = items.filter((item) => item.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const index = entries.findIndex((entry) => entry.id === visible.target.id);
      if (index >= 0) setCurrent(index);
    }, { rootMargin: '-24% 0px -62% 0px', threshold: [0, 0.12, 0.4] });
    entries.forEach((entry) => {
      const section = document.getElementById(entry.id);
      if (section) observer.observe(section);
    });
    const hero = document.getElementById('film-hero');
    if (hero) {
      heroObserver = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) setCurrent(0);
      }, { threshold: 0.08 });
      heroObserver.observe(hero);
    }
  };

  const render = (lang) => {
    language = lang || language;
    const copy = UI[language] || UI.ru;
    title.textContent = copy.chaptersTitle;
    kicker.textContent = copy.chaptersHint;
    closeBtn.setAttribute('aria-label', copy.chaptersClose);
    button.setAttribute('aria-label', copy.chaptersAria);
    button.title = copy.chaptersLabel;
    list.replaceChildren();
    entries = [];
    const links = tabs ? [...tabs.querySelectorAll('a[href^="#"]:not([hidden])')] : [];
    links.forEach((link, index) => {
      const id = link.getAttribute('href').slice(1);
      const anchor = document.createElement('a');
      anchor.href = link.getAttribute('href');
      anchor.innerHTML = `<span class="howl-nav__no">${String(index + 1).padStart(2, '0')}</span><span class="howl-nav__name"></span>`;
      anchor.querySelector('.howl-nav__name').textContent = link.textContent.trim();
      anchor.addEventListener('click', (event) => {
        event.preventDefault();
        const target = document.getElementById(id);
        if (!target) return;
        setOpen(false);
        setCurrent(index);
        scrollToSection(target, id);
      });
      list.append(anchor);
      entries.push({ link: anchor, id });
    });
    setCurrent(current);
    ensureObserver();
  };

  button.addEventListener('click', () => setOpen(panel.hidden));
  closeBtn.addEventListener('click', () => {
    setOpen(false);
    button.focus({ preventScroll: true });
  });

  render(language);
  return {
    update(lang) { render(lang); },
    destroy() {
      observer?.disconnect();
      heroObserver?.disconnect();
      if (listening) {
        document.removeEventListener('keydown', onDoc);
        document.removeEventListener('pointerdown', onDoc);
      }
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
