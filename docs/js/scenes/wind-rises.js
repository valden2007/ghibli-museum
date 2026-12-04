// The Wind Rises hall: a bright drafting room under an open sky. Real Ghibli
// stills sit in white technical plates; a paper glider is the one playful
// event. No location is drawn in code.

import { getLang, onLangChange } from '../i18n.js';

const STILL_FOR = {
  hero: 'hero',
  world: 'world',
  plot: 'plot',
  characters: 'characters',
  creation: 'creation',
  inspiration: 'inspiration',
  crew: 'crew',
  facts: 'facts',
  themes: 'themes',
};

const SECTION_ORDER = ['world', 'plot', 'characters', 'creation', 'inspiration', 'crew', 'facts', 'themes', 'trailer'];
const SIDE = {
  world: 'left',
  plot: 'right',
  characters: 'right',
  creation: 'left',
  inspiration: 'right',
  crew: 'left',
  facts: 'right',
  themes: 'right',
  trailer: 'center',
};

const ARTIFACTS = [
  { id: 'jiro', file: 'img/scenes/portraits/wind-rises/jiro.png', name: { ru: 'Дзиро', en: 'Jiro' } },
  { id: 'nahoko', file: 'img/scenes/portraits/wind-rises/nahoko.png', name: { ru: 'Наоко', en: 'Nahoko' } },
  { id: 'caproni', file: 'img/scenes/portraits/wind-rises/caproni.png', name: { ru: 'Капрони', en: 'Caproni' } },
  { id: 'kurokawa', file: 'img/scenes/portraits/wind-rises/kurokawa.png', name: { ru: 'Курокава', en: 'Kurokawa' } },
];

const UI = {
  ru: {
    heroKicker: 'небо · чертёж · ветер',
    heroNote: '2013 · Хаяо Миядзаки',
    slot: 'кадр: {scene} — manual drop',
    stillCredit: 'Studio Ghibli · кадр',
    launchLabel: 'Запустить планер',
    launchAria: 'Запустить бумажный планер по небу',
    launchHint: 'нажми — и планер полетит',
    chapterLabel: 'Главы',
    chapterAria: 'Открыть главы зала «Ветер крепчает»',
    chapterTitle: 'Главы полёта',
    chapterHint: 'девять глав',
    chapterClose: 'Закрыть главы',
    charactersIntro: 'Дзиро, Наоко, Капрони и Курокава — четыре человека, между которыми проходит вся история. Полные биографии — в хронике.',
    charactersMore: 'Люди и небо →',
    radioLabel: 'Радио у аэродрома',
    radioNote: 'Дзё Хисаиси · музыка ветра.',
    trailerCredit: 'YouTube · официальный трейлер',
  },
  en: {
    heroKicker: 'sky · blueprint · wind',
    heroNote: '2013 · Hayao Miyazaki',
    slot: 'still: {scene} — manual drop',
    stillCredit: 'Studio Ghibli · still',
    launchLabel: 'Launch the glider',
    launchAria: 'Launch a paper glider across the sky',
    launchHint: 'press — the glider will fly',
    chapterLabel: 'Chapters',
    chapterAria: 'Open The Wind Rises hall chapters',
    chapterTitle: 'Flight chapters',
    chapterHint: 'nine chapters',
    chapterClose: 'Close chapters',
    charactersIntro: 'Jiro, Nahoko, Caproni and Kurokawa — four people who carry the whole story. Full lives live in the chronicle.',
    charactersMore: 'People and sky →',
    radioLabel: 'Radio by the airfield',
    radioNote: 'Joe Hisaishi · music of the wind.',
    trailerCredit: 'YouTube · official trailer',
  },
};

const nav = () => document.querySelector('.site-header');
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const text = (value, lang) => (value && (value[lang] || value.ru)) || '';
const slugLang = (lang) => (lang === 'en' ? 'en' : 'ru');
const LEGACY_SECTIONS = ['music', 'gallery', 'opinion', 'sources', 'act-2'];

function removeLegacySections() {
  LEGACY_SECTIONS.forEach((id) => document.getElementById(id)?.remove());
  LEGACY_SECTIONS.forEach((id) => document.querySelector(`#film-subnav a[href="#${id}"]`)?.remove());
  document.getElementById('film-lightbox')?.remove();
}

function ensureTheme() {
  const ready = document.querySelector('link[data-wind-style]');
  if (ready) return;
  const themed = document.querySelector('link[data-film-theme="wind-rises"]');
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'css/films/wind-rises.css?v=20261206-wind1';
  link.dataset.windStyle = '';
  themed?.remove();
  document.head.append(link);
}

export async function mount(ctx) {
  const { root } = ctx;
  if (!root) return { unmount() {} };
  const langNow = () => slugLang(getLang());
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.body.classList.add('wind-hall');
  root.classList.add('wind-hero');
  ensureTheme();

  let data = { frames: [] };
  try {
    const response = await fetch('data/wind-rises-stills.json');
    if (response.ok) data = await response.json();
  } catch (error) {
    console.warn('Wind Rises stills unavailable', error);
  }
  const frames = Object.fromEntries((data.frames || []).map((frame) => [frame.scene, frame]));
  window.__windFrames = frames;

  const heroSlot = document.createElement('div');
  heroSlot.className = 'wind-hero__slot';
  heroSlot.dataset.windInjected = 'hero-slot';
  heroSlot.textContent = UI[langNow()].slot.replace('{scene}', 'небо над полем');
  heroSlot.hidden = true;
  root.append(heroSlot);
  if (!frames.hero?.file) {
    root.classList.add('is-missing');
    heroSlot.hidden = false;
  }

  removeLegacySections();

  const measure = () => {
    const header = nav();
    const subnav = document.getElementById('film-subnav');
    document.body.style.setProperty('--wind-nav-height', `${Math.ceil(header ? header.getBoundingClientRect().height : 63)}px`);
    document.body.style.setProperty('--wind-subnav-height', `${Math.ceil(subnav ? subnav.getBoundingClientRect().height : 0)}px`);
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
  const onSubnavClick = (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !subnav?.contains(link)) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    chapterNav.lock?.();
    chapterNav.setById?.(target.id);
    scrollToSection(target, target.id);
  };
  subnav?.addEventListener('click', onSubnavClick, true);

  // Hero: one real still of Jiro in the sky, a technical plate on the right,
  // and a paper glider that crosses the open blue.
  const heroHost = document.createElement('div');
  heroHost.className = 'wind-hero__bg';
  heroHost.dataset.windInjected = 'hero-bg';
  heroHost.setAttribute('aria-hidden', 'true');
  if (frames.hero?.file) {
    const image = document.createElement('img');
    image.className = 'wind-hero__image';
    image.src = new URL(frames.hero.file, document.baseURI).href;
    image.alt = '';
    image.decoding = 'async';
    heroHost.append(image);
  }
  root.prepend(heroHost);

  const flight = document.createElement('div');
  flight.className = 'wind-hero__flight';
  flight.dataset.windInjected = 'flight';
  flight.setAttribute('aria-hidden', 'true');
  const glider = document.createElement('span');
  glider.className = 'wind-glider';
  glider.innerHTML = `
    <svg viewBox="0 0 96 64" aria-hidden="true">
      <path class="wind-glider__wing" d="M92 8 4 30l38 4 10 22 12-20 28-28Z"/>
      <path class="wind-glider__fold" d="M42 34 92 8 54 34l-2 22-10-22Z"/>
      <path class="wind-glider__crease" d="M4 30 92 8"/>
    </svg>`;
  for (let i = 0; i < 5; i += 1) {
    const speck = document.createElement('i');
    speck.className = 'wind-glider__speck';
    speck.style.setProperty('--i', i);
    glider.append(speck);
  }
  flight.append(glider);
  root.append(flight);

  const heroKicker = document.querySelector('.film-hero-content .wind-hero__kicker') || document.createElement('p');
  heroKicker.className = 'wind-hero__kicker';
  heroKicker.dataset.windI18n = 'heroKicker';
  if (!heroKicker.parentElement) document.querySelector('.film-hero-content')?.prepend(heroKicker);

  const heroContent = document.querySelector('#film-hero .film-hero-content');
  let launch = document.querySelector('.wind-launch');
  if (!launch) {
    launch = document.createElement('button');
    launch.type = 'button';
    launch.className = 'wind-launch';
    launch.innerHTML = `
      <span class="wind-launch__plane" aria-hidden="true">
        <svg viewBox="0 0 34 26"><path d="M3 5 31 13 13 17l-4 7-2-7-4-2Z"/><path d="M7 15l24-2"/></svg>
      </span>
      <span data-wind-i18n="launchLabel"></span>`;
    heroContent?.append(launch);
  }
  launch.setAttribute('aria-label', UI[langNow()].launchAria);
  let hint = heroContent?.querySelector('.wind-launch-hint');
  if (!hint) {
    hint = document.createElement('span');
    hint.className = 'wind-launch-hint';
    hint.dataset.windI18n = 'launchHint';
    hint.textContent = UI[langNow()].launchHint;
    launch.after(hint);
  }

  let flightTimer = 0;
  const sendGlider = () => {
    window.clearTimeout(flightTimer);
    root.classList.remove('is-gliding');
    void root.offsetWidth;
    root.classList.add('is-gliding');
    flightTimer = window.setTimeout(() => root.classList.remove('is-gliding'), 3600);
  };
  launch.addEventListener('click', sendGlider);

  buildFrame(frames, langNow());
  const chapterNav = buildChapterNav({ scrollToSection, initialLang: langNow() });

  const restoreHash = () => {
    const id = location.hash.slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    const header = nav();
    const top = target.getBoundingClientRect().top + window.scrollY
      - (header ? header.getBoundingClientRect().height : 0)
      - (subnav ? subnav.getBoundingClientRect().height : 0) - 14;
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
  };
  window.setTimeout(restoreHash, 0);

  let enhanceTimer = 0;
  const enhance = () => {
    const lang = langNow();
    document.getElementById('film-characters')?.setAttribute('hidden', '');
    updateCopy(lang);
    chapterNav.update(lang);
  };
  enhanceTimer = window.setTimeout(enhance, 0);
  const offLang = onLangChange(() => {
    window.clearTimeout(enhanceTimer);
    enhanceTimer = window.setTimeout(enhance, 0);
  });

  return {
    updateContent() { enhance(); },
    onEffects(level) { document.body.dataset.windEffects = level; },
    resize() { measure(); },
    unmount() {
      window.clearTimeout(enhanceTimer);
      window.clearTimeout(flightTimer);
      offLang?.();
      layoutObserver?.disconnect();
      subnavObserver?.disconnect();
      subnav?.removeEventListener('click', onSubnavClick, true);
      chapterNav.destroy();
      root.classList.remove('is-gliding');
      document.querySelectorAll('[data-wind-injected], .wind-wall, .wind-hero__kicker, .wind-launch, .wind-launch-hint').forEach((node) => node.remove());
      document.body.classList.remove('wind-hall');
      document.body.style.removeProperty('--wind-nav-height');
      document.body.style.removeProperty('--wind-subnav-height');
      delete window.__windFrames;
      delete document.body.dataset.windEffects;
      root.classList.remove('wind-hero', 'is-missing');
    },
  };
}

function buildFrame(frames, lang) {
  const copy = UI[lang] || UI.ru;
  SECTION_ORDER.forEach((id, index) => {
    const section = document.getElementById(id);
    if (!section) return;
    section.dataset.windSection = id;
    section.dataset.windSide = SIDE[id] || 'left';
    const heading = section.querySelector('h2');
    if (heading) heading.dataset.windFolio = String(index + 1).padStart(2, '0');

    const wall = document.createElement('div');
    wall.className = `wind-wall wind-wall--${index % 4}`;
    wall.dataset.windInjected = 'wall';
    wall.setAttribute('aria-hidden', 'true');
    const motif = document.createElement('span');
    motif.className = 'wind-wall__motif';
    wall.append(motif);
    section.before(wall);

    const scene = STILL_FOR[id];
    const frame = frames[scene];
    let vitrine = null;
    if (id !== 'trailer') {
      vitrine = document.createElement('div');
      vitrine.className = 'wind-vitrine';
      vitrine.dataset.windInjected = 'vitrine';
      vitrine.dataset.windRole = id;
      if (frame?.file) {
        const image = document.createElement('img');
        image.className = 'wind-vitrine__image';
        image.src = new URL(frame.file, document.baseURI).href;
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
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
      slot.className = 'wind-slot';
      slot.dataset.windManual = 'slot';
      slot.textContent = copy.slot.replace('{scene}', frame ? text(frame.caption, lang) : 'manual drop');
      slot.hidden = Boolean(frame?.file);
      vitrine.append(slot);
      const ornament = document.createElement('span');
      ornament.className = 'wind-vitrine__ornament';
      ornament.setAttribute('aria-hidden', 'true');
      vitrine.append(ornament);
      section.append(vitrine);
    }

    const plate = document.createElement('div');
    plate.className = id === 'characters' ? 'wind-copy wind-copy--wide' : 'wind-copy';
    plate.dataset.windInjected = 'plate';
    [...section.children].forEach((child) => {
      if (child === vitrine || child.dataset?.windInjected) return;
      plate.append(child);
    });
    section.append(plate);

    if (id === 'characters') {
      const chars = document.getElementById('film-characters');
      if (chars) chars.hidden = true;
      const intro = document.createElement('p');
      intro.className = 'wind-intro';
      intro.dataset.windI18n = 'charactersIntro';
      intro.textContent = copy.charactersIntro;
      plate.append(intro);
      const row = document.createElement('div');
      row.className = 'wind-artifacts';
      row.dataset.windInjected = 'artifacts';
      ARTIFACTS.forEach((artifact) => {
        const figure = document.createElement('figure');
        figure.className = 'wind-artifact';
        figure.dataset.windArtifact = artifact.id;
        const link = document.createElement('a');
        link.className = 'wind-artifact__link';
        link.href = `character.html?id=wind-rises&character=${encodeURIComponent(artifact.id)}#${encodeURIComponent(artifact.id)}`;
        link.setAttribute('aria-label', `${text(artifact.name, lang)} — ${copy.charactersMore}`);
        const image = document.createElement('img');
        image.src = artifact.file;
        image.alt = text(artifact.name, lang);
        image.loading = 'lazy';
        image.decoding = 'async';
        link.append(image);
        const caption = document.createElement('figcaption');
        caption.dataset.windArtifactName = artifact.id;
        caption.textContent = text(artifact.name, lang);
        figure.append(link, caption);
        row.append(figure);
      });
      plate.append(row);
      const more = document.createElement('a');
      more.className = 'wind-codex';
      more.href = 'character.html?id=wind-rises&character=jiro#jiro';
      more.dataset.windI18n = 'charactersMore';
      more.textContent = copy.charactersMore;
      plate.append(more);
    }

    if (id === 'crew') {
      const radio = document.createElement('div');
      radio.className = 'wind-radio';
      radio.dataset.windInjected = 'radio';
      const head = document.createElement('div');
      head.className = 'wind-radio__head';
      const dial = document.createElement('span');
      dial.className = 'wind-radio__dial';
      dial.setAttribute('aria-hidden', 'true');
      const headText = document.createElement('div');
      const label = document.createElement('p');
      label.className = 'wind-radio__label';
      label.dataset.windI18n = 'radioLabel';
      label.textContent = copy.radioLabel;
      const note = document.createElement('p');
      note.className = 'wind-radio__note';
      note.dataset.windI18n = 'radioNote';
      note.textContent = copy.radioNote;
      headText.append(label, note);
      head.append(dial, headText);
      const player = document.createElement('film-audio-player');
      player.setAttribute('compact', '');
      player.setAttribute('film-id', 'wind-rises');
      radio.append(head, player);
      plate.append(radio);
    }

    if (id === 'trailer') {
      const credit = document.createElement('span');
      credit.className = 'wind-credit';
      credit.dataset.windI18n = 'trailerCredit';
      credit.textContent = copy.trailerCredit;
      plate.append(credit);
    } else if (frame) {
      const credit = document.createElement('span');
      credit.className = 'wind-credit';
      credit.dataset.windCredit = id;
      credit.textContent = `${text(frame.caption, lang)} · ${copy.stillCredit}`;
      plate.append(credit);
    } else {
      const credit = document.createElement('span');
      credit.className = 'wind-credit wind-credit--manual';
      credit.dataset.windCredit = id;
      credit.textContent = copy.slot.replace('{scene}', text(frame?.caption, lang) || 'manual drop');
      plate.append(credit);
    }
  });
}

function updateCopy(lang) {
  const copy = UI[lang] || UI.ru;
  const frames = window.__windFrames || {};
  const frameFor = (id) => frames[STILL_FOR[id]] || null;
  document.querySelectorAll('[data-wind-i18n]').forEach((node) => {
    const key = node.dataset.windI18n;
    if (copy[key]) node.textContent = copy[key];
  });
  document.querySelectorAll('[data-wind-manual]').forEach((node) => {
    const section = node.closest('[data-wind-section]');
    const frame = section ? frameFor(section.dataset.windSection) : null;
    node.textContent = copy.slot.replace('{scene}', frame ? text(frame.caption, lang) : 'manual drop');
  });
  document.querySelectorAll('[data-wind-credit]').forEach((node) => {
    const frame = frameFor(node.dataset.windCredit);
    if (!frame) return;
    node.textContent = frame.file
      ? `${text(frame.caption, lang)} · ${copy.stillCredit}`
      : copy.slot.replace('{scene}', text(frame.caption, lang));
  });
  document.querySelectorAll('[data-wind-artifact-name]').forEach((node) => {
    const artifact = ARTIFACTS.find((item) => item.id === node.dataset.windArtifactName);
    if (artifact) node.textContent = text(artifact.name, lang);
  });
  document.querySelectorAll('.wind-launch').forEach((button) => {
    button.setAttribute('aria-label', copy.launchAria);
  });
}

function buildChapterNav({ scrollToSection, initialLang }) {
  const tabs = document.getElementById('film-subnav');
  const root = document.createElement('div');
  root.className = 'wind-nav';
  root.dataset.windInjected = 'nav';
  root.innerHTML = `
    <button class="wind-nav__button" type="button" aria-expanded="false" aria-controls="wind-nav-panel">
      <span class="wind-nav__compass" aria-hidden="true">
        <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16"/><path d="M20 4v5M20 31v5M4 20h5M31 20h5"/><path d="m15 25 5-13 5 13-5-4-5 4Z"/><circle cx="20" cy="20" r="1.6"/></svg>
      </span>
      <span class="wind-nav__count" data-wind-nav-count>01/09</span>
    </button>
    <div class="wind-nav__panel" id="wind-nav-panel" hidden>
      <div class="wind-nav__head">
        <div><span class="wind-nav__kicker" data-wind-nav-kicker></span><strong data-wind-nav-title></strong></div>
        <button class="wind-nav__close" type="button" data-wind-nav-close aria-label="Закрыть">×</button>
      </div>
      <nav class="wind-nav__list" data-wind-nav-list></nav>
    </div>`;
  document.body.append(root);

  const button = root.querySelector('.wind-nav__button');
  const panel = root.querySelector('.wind-nav__panel');
  const list = root.querySelector('[data-wind-nav-list]');
  const count = root.querySelector('[data-wind-nav-count]');
  const closeBtn = root.querySelector('[data-wind-nav-close]');
  const title = root.querySelector('[data-wind-nav-title]');
  const kicker = root.querySelector('[data-wind-nav-kicker]');
  let entries = [];
  let current = 0;
  let language = initialLang || 'ru';
  let observer = null;
  let heroObserver = null;
  let listening = false;
  let lockUntil = 0;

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
      if (performance.now() < lockUntil) return;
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
        if (performance.now() >= lockUntil && entry?.isIntersecting) setCurrent(0);
      }, { threshold: 0.08 });
      heroObserver.observe(hero);
    }
  };

  const render = (lang) => {
    language = lang || language;
    const copy = UI[language] || UI.ru;
    title.textContent = copy.chapterTitle;
    kicker.textContent = copy.chapterHint;
    closeBtn.setAttribute('aria-label', copy.chapterClose);
    button.setAttribute('aria-label', copy.chapterAria);
    button.title = copy.chapterLabel;
    list.replaceChildren();
    entries = [];
    const links = tabs ? [...tabs.querySelectorAll('a[href^="#"]:not([hidden])')] : [];
    links.forEach((link, index) => {
      const id = link.getAttribute('href').slice(1);
      const anchor = document.createElement('a');
      anchor.href = link.getAttribute('href');
      anchor.innerHTML = `<span class="wind-nav__no">${String(index + 1).padStart(2, '0')}</span><span class="wind-nav__name"></span>`;
      anchor.querySelector('.wind-nav__name').textContent = link.textContent.trim();
      anchor.addEventListener('click', (event) => {
        event.preventDefault();
        const target = document.getElementById(id);
        if (!target) return;
        lockUntil = performance.now() + 1500;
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
    lock(ms = 1500) { lockUntil = performance.now() + ms; },
    setById(id) {
      const index = entries.findIndex((entry) => entry.id === id);
      if (index >= 0) setCurrent(index);
    },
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
