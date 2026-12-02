// Spirited Away hall: real stills in wooden vitrines on a night-bath wall.
// No generated location art. A missing safe frame stays a manual-drop slot.
// Corner ticket opens the bath-floor index; active floor is class-only
// (IntersectionObserver), never scroll-linked.

import { getLang, onLangChange } from '../i18n.js';

const STILL_FOR = {
  world: 'bath-facade',
  plot: 'tunnel-bridge',
  characters: 'hall',
  creation: 'kamaji-boiler',
  inspiration: 'zeniba-house',
  crew: 'corridor-lanterns',
  facts: 'train-water',
  themes: 'noface-train',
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
  { id: 'chihiro', file: 'img/scenes/portraits/spirited-away/chihiro.png', name: { ru: 'Тихиро', en: 'Chihiro' } },
  { id: 'haku', file: 'img/scenes/portraits/spirited-away/haku.png', name: { ru: 'Хаку', en: 'Haku' } },
  { id: 'yubaba', file: 'img/scenes/portraits/spirited-away/yubaba.png', name: { ru: 'Юбаба', en: 'Yubaba' } },
  { id: 'no-face', file: 'img/scenes/portraits/spirited-away/no-face.png', name: { ru: 'Безликий', en: 'No-Face' } },
];

const UI = {
  ru: {
    heroKicker: 'ночная баня · билет в мир духов',
    heroNote: 'девять этажей · реальные кадры · Studio Ghibli',
    heroSlot: 'кадр: фасад бани ночью — manual drop · img/scenes/spirited-away/bath-facade-bg.webp',
    slot: 'кадр: {scene} — manual drop',
    stillCredit: 'Studio Ghibli · кадр',
    navTitle: 'Этажи бани',
    navKicker: 'билет в мир духов',
    navAria: 'Открыть этажи бани',
    navClose: 'Закрыть этажи бани',
    navNote: 'девять этажей',
    charactersIntro: 'В зале бани каждый занят своим делом: девочка, речной дух, хозяйка и молчаливый гость. Полные истории — в хронике.',
    charactersMore: 'Все обитатели →',
    nofaceCaption: 'Безликий · гость без лица',
    posterCaption: 'Официальный постер',
    trailerCredit: 'YouTube · официальный трейлер',
    sootHint: 'сажа · разгони',
  },
  en: {
    heroKicker: 'night bathhouse · a ticket to the spirit world',
    heroNote: 'nine floors · real stills · Studio Ghibli',
    heroSlot: 'still: the bathhouse facade at night — manual drop · img/scenes/spirited-away/bath-facade-bg.webp',
    slot: 'still: {scene} — manual drop',
    stillCredit: 'Studio Ghibli · still',
    navTitle: 'Bathhouse floors',
    navKicker: 'a ticket to the spirit world',
    navAria: 'Open the bathhouse floors',
    navClose: 'Close the bathhouse floors',
    navNote: 'nine floors',
    charactersIntro: 'Everyone in the bathhouse is busy with their own work: a girl, a river spirit, the owner and a silent guest. Full stories live in the chronicle.',
    charactersMore: 'All residents →',
    nofaceCaption: 'No-Face · the guest without a face',
    posterCaption: 'Official poster',
    trailerCredit: 'YouTube · official trailer',
    sootHint: 'soot · scatter',
  },
};

const nav = () => document.querySelector('.site-header');
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const text = (value, lang) => (value && (value[lang] || value.ru)) || '';
const slugLang = (lang) => (lang === 'en' ? 'en' : 'ru');

const LEGACY_SECTIONS = ['music', 'gallery', 'opinion', 'sources', 'act-2'];

function removeLegacySections() {
  LEGACY_SECTIONS.forEach((id) => document.getElementById(id)?.remove());
  document.getElementById('film-lightbox')?.remove();
}

function ensureTheme() {
  const themed = document.querySelector('link[data-film-theme="spirited-away"]');
  const ready = document.querySelector('link[data-sa-style]');
  if (ready) {
    themed?.remove();
    return;
  }
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'css/films/spirited-away.css?v=20261202-sa7';
  link.dataset.saStyle = '';
  themed?.remove();
  document.head.append(link);
}

export async function mount(ctx) {
  const { root } = ctx;
  if (!root) return { unmount() {} };
  const langNow = () => slugLang(getLang());
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.body.classList.add('sa-hall');
  root.classList.add('sa-hero');
  ensureTheme();

  let stills = {};
  try {
    const response = await fetch('data/spirited-away-stills.json');
    if (response.ok) {
      const data = await response.json();
      stills = Object.fromEntries((data.frames || []).map((frame) => [frame.scene, frame]));
      window.__saStills = stills;
    }
  } catch (error) {
    console.warn('Spirited Away stills unavailable', error);
  }

  const heroSlot = document.createElement('div');
  heroSlot.className = 'sa-hero-slot';
  heroSlot.dataset.saInjected = 'hero-slot';
  heroSlot.textContent = UI[langNow()].heroSlot;
  heroSlot.hidden = true;
  root.append(heroSlot);
  if (stills['bath-facade']?.file) {
    const probe = new Image();
    probe.addEventListener('error', () => {
      root.classList.add('is-missing');
      heroSlot.hidden = false;
    }, { once: true });
    probe.src = new URL(stills['bath-facade'].file, document.baseURI).href;
  } else {
    root.classList.add('is-missing');
    heroSlot.hidden = false;
  }

  const measure = () => {
    const header = nav();
    document.body.style.setProperty('--sa-nav-height', `${Math.ceil(header ? header.getBoundingClientRect().height : 63)}px`);
    document.body.style.setProperty('--sa-subnav-height', '0px');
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

  const cornerNav = buildCornerNav(scrollToSection, langNow());
  buildFrame(stills, langNow());
  const heroKicker = document.createElement('p');
  heroKicker.className = 'sa-hero__kicker';
  heroKicker.dataset.saI18n = 'heroKicker';
  document.querySelector('.film-hero-content')?.prepend(heroKicker);
  updateCopy(langNow());

  let enhanceTimer = 0;
  const enhance = () => {
    const lang = langNow();
    document.getElementById('film-characters')?.setAttribute('hidden', '');
    updateCopy(lang);
    cornerNav.update(lang);
  };
  enhanceTimer = window.setTimeout(enhance, 0);
  const offLang = onLangChange(() => {
    window.clearTimeout(enhanceTimer);
    enhanceTimer = window.setTimeout(enhance, 0);
  });

  return {
    updateContent() { enhance(); },
    onEffects(level) { document.body.dataset.saEffects = level; },
    resize() { measure(); },
    unmount() {
      window.clearTimeout(enhanceTimer);
      offLang?.();
      layoutObserver?.disconnect();
      cornerNav.destroy();
      document.querySelectorAll('[data-sa-soot]').forEach((node) => window.clearTimeout(node.__saTimer));
      document.querySelectorAll('[data-sa-injected], .sa-wall, .sa-nav, .sa-hero__kicker').forEach((node) => node.remove());
      document.body.classList.remove('sa-hall');
      document.body.style.removeProperty('--sa-nav-height');
      document.body.style.removeProperty('--sa-subnav-height');
      delete window.__saStills;
      root.classList.remove('sa-hero', 'is-missing');
    },
  };
}

function createSoot(lang) {
  const layer = document.createElement('div');
  layer.className = 'sa-soot';
  layer.dataset.saInjected = 'soot';
  layer.dataset.saSoot = '';
  layer.setAttribute('aria-hidden', 'true');
  layer.setAttribute('title', UI[lang].sootHint);
  const spots = [
    [12, 67, 11, 0.0], [22, 73, 14, 0.08], [32, 66, 10, 0.16],
    [16, 82, 13, 0.24], [28, 85, 12, 0.32], [8, 77, 9, 0.4], [23, 93, 10, 0.48],
  ];
  const balls = spots.map(([x, y, radius, delay]) => {
    const ball = document.createElement('span');
    ball.className = 'sa-soot__ball';
    ball.style.setProperty('--x', `${x}%`);
    ball.style.setProperty('--y', `${y}%`);
    ball.style.setProperty('--r', `${radius}px`);
    ball.style.setProperty('--d', `${delay}s`);
    layer.append(ball);
    return { ball, x, y };
  });
  const hint = document.createElement('span');
  hint.className = 'sa-soot__hint';
  hint.dataset.saI18n = 'sootHint';
  hint.textContent = UI[lang].sootHint;
  layer.append(hint);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timer = 0;
  let listening = false;

  const reset = () => {
    balls.forEach(({ ball }) => {
      ball.style.setProperty('--dx', '0px');
      ball.style.setProperty('--dy', '0px');
      ball.style.setProperty('--sc', '1');
    });
  };

  const push = (event) => {
    if (reduced.matches) return;
    const rect = layer.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const reach = Math.max(58, rect.width * 0.72);
    balls.forEach(({ ball, x, y }) => {
      const cx = (x / 100) * rect.width;
      const cy = (y / 100) * rect.height;
      const dx = cx - px;
      const dy = cy - py;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < reach) {
        const force = 1 - dist / reach;
        const angle = Math.atan2(dy, dx);
        const mag = 14 + force * 44;
        ball.style.setProperty('--dx', `${Math.cos(angle) * mag}px`);
        ball.style.setProperty('--dy', `${Math.sin(angle) * mag}px`);
        ball.style.setProperty('--sc', `${1 + force * 0.16}`);
      } else {
        ball.style.setProperty('--dx', '0px');
        ball.style.setProperty('--dy', '0px');
        ball.style.setProperty('--sc', '1');
      }
    });
  };

  const puff = () => {
    if (reduced.matches) return;
    window.clearTimeout(timer);
    balls.forEach(({ ball }, index) => {
      const angle = (index / balls.length) * Math.PI * 2 + Math.random() * 0.55;
      const mag = 24 + Math.random() * 34;
      ball.style.setProperty('--dx', `${Math.cos(angle) * mag}px`);
      ball.style.setProperty('--dy', `${Math.sin(angle) * mag}px`);
      ball.style.setProperty('--sc', `${1.06 + Math.random() * 0.12}`);
    });
    timer = window.setTimeout(reset, 720);
    layer.__saTimer = timer;
  };

  const onEnter = () => {
    if (listening) return;
    listening = true;
    layer.addEventListener('pointermove', push);
  };
  const onLeave = () => {
    if (listening) layer.removeEventListener('pointermove', push);
    listening = false;
    window.clearTimeout(timer);
    reset();
  };

  layer.addEventListener('pointerenter', onEnter);
  layer.addEventListener('pointerleave', onLeave);
  layer.addEventListener('click', puff);

  const setReduced = () => {
    layer.classList.toggle('is-static', reduced.matches);
    if (reduced.matches) {
      window.clearTimeout(timer);
      reset();
    }
  };
  reduced.addEventListener?.('change', setReduced);
  setReduced();

  return layer;
}

function buildFrame(stills, lang) {
  const copy = UI[lang];
  SECTION_ORDER.forEach((id, index) => {
    const section = document.getElementById(id);
    if (!section) return;
    section.dataset.saSection = id;
    section.dataset.saSide = SIDE[id] || 'left';
    const heading = section.querySelector('h2');
    if (heading) {
      heading.dataset.saFolio = String(index + 1).padStart(2, '0');
      heading.setAttribute('data-sa-folio', heading.dataset.saFolio);
    }

    if (index >= 0) {
      const wall = document.createElement('div');
      wall.className = `sa-wall sa-wall--${index % 4}`;
      wall.dataset.saInjected = 'wall';
      wall.setAttribute('aria-hidden', 'true');
      section.before(wall);
    }

    const scene = STILL_FOR[id];
    const frame = scene ? stills[scene] : null;
    let vitrine = null;
    if (id !== 'trailer') {
      vitrine = document.createElement('div');
      vitrine.className = 'sa-vitrine';
      vitrine.dataset.saInjected = 'vitrine';

      if (frame?.file) {
        const image = document.createElement('img');
        image.className = 'sa-vitrine__image';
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
      slot.className = 'sa-slot';
      slot.dataset.saManual = 'slot';
      slot.textContent = copy.slot.replace('{scene}', frame ? text(frame.caption, lang) : 'manual drop');
      slot.hidden = Boolean(frame?.file);
      vitrine.append(slot);
      section.prepend(vitrine);
    }

    const plate = document.createElement('div');
    plate.className = id === 'characters' ? 'sa-copy sa-copy--wide' : 'sa-copy';
    plate.dataset.saInjected = 'plate';
    [...section.children].forEach((child) => {
      if (child === vitrine || child.dataset?.saInjected) return;
      plate.append(child);
    });
    section.append(plate);

    if (id === 'creation' && vitrine) {
      vitrine.append(createSoot(lang));
    }

    if (id === 'characters') {
      const chars = document.getElementById('film-characters');
      if (chars) chars.hidden = true;
      const intro = document.createElement('p');
      intro.className = 'sa-intro';
      intro.dataset.saI18n = 'charactersIntro';
      intro.textContent = copy.charactersIntro;
      plate.append(intro);
      const row = document.createElement('div');
      row.className = 'sa-artifacts';
      row.dataset.saInjected = 'artifacts';
      ARTIFACTS.forEach((artifact) => {
        const figure = document.createElement('figure');
        figure.className = 'sa-artifact';
        figure.dataset.saArtifact = artifact.id;
        const image = document.createElement('img');
        image.src = artifact.file;
        image.alt = text(artifact.name, lang);
        image.loading = 'lazy';
        image.decoding = 'async';
        const caption = document.createElement('figcaption');
        caption.dataset.saArtifactName = artifact.id;
        caption.textContent = text(artifact.name, lang);
        figure.append(image, caption);
        row.append(figure);
      });
      plate.append(row);
    }

    if (id === 'trailer') {
      const credit = document.createElement('span');
      credit.className = 'sa-credit';
      credit.dataset.saI18n = 'trailerCredit';
      credit.textContent = copy.trailerCredit;
      plate.append(credit);
    } else if (frame) {
      const credit = document.createElement('span');
      credit.className = 'sa-credit';
      credit.dataset.saCredit = scene;
      credit.textContent = `${text(frame.caption, lang)} · ${copy.stillCredit}`;
      plate.append(credit);
    } else {
      const credit = document.createElement('span');
      credit.className = 'sa-credit sa-credit--manual';
      credit.dataset.saCredit = scene || '';
      credit.textContent = copy.slot.replace('{scene}', text(frame?.caption, lang) || 'manual drop');
      plate.append(credit);
    }

    if (id === 'themes') {
      const noface = document.createElement('figure');
      noface.className = 'sa-artifact sa-noface';
      noface.dataset.saInjected = 'noface';
      const image = document.createElement('img');
      image.src = 'img/scenes/portraits/spirited-away/no-face.png';
      image.alt = copy.nofaceCaption;
      image.loading = 'lazy';
      image.decoding = 'async';
      const caption = document.createElement('figcaption');
      caption.dataset.saI18n = 'nofaceCaption';
      caption.textContent = copy.nofaceCaption;
      noface.append(image, caption);
      section.append(noface);
    }

    if (id === 'trailer') {
      const posterFrame = stills['trailer-poster'];
      if (posterFrame?.file) {
        const poster = document.createElement('figure');
        poster.className = 'sa-poster';
        poster.dataset.saInjected = 'poster';
        const image = document.createElement('img');
        image.src = new URL(posterFrame.file, document.baseURI).href;
        image.alt = copy.posterCaption;
        image.loading = 'lazy';
        image.decoding = 'async';
        const caption = document.createElement('figcaption');
        caption.dataset.saI18n = 'posterCaption';
        caption.textContent = copy.posterCaption;
        poster.append(image, caption);
        section.append(poster);
      }
    }
  });
}

function updateCopy(lang) {
  const copy = UI[lang] || UI.ru;
  document.querySelectorAll('[data-sa-i18n]').forEach((node) => {
    const key = node.dataset.saI18n;
    if (copy[key]) node.textContent = copy[key];
  });
  document.querySelectorAll('[data-sa-manual]').forEach((node) => {
    const section = node.closest('[data-sa-section]');
    const scene = section ? STILL_FOR[section.dataset.saSection] : '';
    const frame = scene ? window.__saStills?.[scene] : null;
    node.textContent = copy.slot.replace('{scene}', frame ? text(frame.caption, lang) : 'manual drop');
  });
  document.querySelectorAll('[data-sa-credit]').forEach((node) => {
    const scene = node.dataset.saCredit;
    const frame = scene ? window.__saStills?.[scene] : null;
    if (!frame) return;
    node.textContent = frame.file
      ? `${text(frame.caption, lang)} · ${copy.stillCredit}`
      : copy.slot.replace('{scene}', text(frame.caption, lang));
  });
  document.querySelectorAll('[data-sa-artifact-name]').forEach((node) => {
    const artifact = ARTIFACTS.find((item) => item.id === node.dataset.saArtifactName);
    if (artifact) node.textContent = text(artifact.name, lang);
  });
}

function buildCornerNav(scrollToSection, initialLang) {
  const tabs = document.getElementById('film-subnav');
  const root = document.createElement('div');
  root.className = 'sa-nav';
  root.dataset.saInjected = 'nav';
  root.innerHTML = `
    <button class="sa-nav__button" type="button" aria-expanded="false" aria-controls="sa-nav-panel">
      <span class="sa-nav__stamp" aria-hidden="true">湯</span>
      <span class="sa-nav__burger" aria-hidden="true"><span></span><span></span><span></span></span>
      <span class="sa-nav__count" data-sa-nav-count>01/09</span>
    </button>
    <div class="sa-nav__panel" id="sa-nav-panel" hidden>
      <div class="sa-nav__head">
        <div><span class="sa-nav__kicker" data-sa-nav-kicker></span><strong data-sa-nav-title></strong></div>
        <button class="sa-nav__close" type="button" data-sa-nav-close aria-label="Закрыть">×</button>
      </div>
      <nav class="sa-nav__list" data-sa-nav-list aria-label="Этажи бани"></nav>
    </div>`;
  document.body.append(root);

  const button = root.querySelector('.sa-nav__button');
  const panel = root.querySelector('.sa-nav__panel');
  const list = root.querySelector('[data-sa-nav-list]');
  const count = root.querySelector('[data-sa-nav-count]');
  const closeBtn = root.querySelector('[data-sa-nav-close]');
  const title = root.querySelector('[data-sa-nav-title]');
  const kicker = root.querySelector('[data-sa-nav-kicker]');
  let entries = [];
  let current = 0;
  let language = 'ru';

  const setOpen = (open) => {
    panel.hidden = !open;
    root.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    if (open) (entries[current]?.link || list.querySelector('a'))?.focus({ preventScroll: true });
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
  const render = (lang) => {
    language = lang;
    const copy = UI[lang] || UI.ru;
    title.textContent = copy.navTitle;
    kicker.textContent = copy.navKicker;
    closeBtn.setAttribute('aria-label', copy.navClose);
    button.setAttribute('aria-label', copy.navAria);
    list.replaceChildren();
    entries = [];
    const links = tabs ? [...tabs.querySelectorAll('a[href^="#"]:not([hidden])')] : [];
    links.forEach((link, index) => {
      const anchor = document.createElement('a');
      anchor.href = link.getAttribute('href');
      anchor.innerHTML = `<span class="sa-nav__no">${String(index + 1).padStart(2, '0')}</span><span class="sa-nav__name"></span>`;
      anchor.querySelector('.sa-nav__name').textContent = link.textContent.trim();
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

  button.addEventListener('click', () => setOpen(panel.hidden));
  closeBtn.addEventListener('click', () => {
    setOpen(false);
    button.focus({ preventScroll: true });
  });
  const onDoc = (event) => {
    if (panel.hidden) return;
    if (event.type === 'keydown' && event.key === 'Escape') {
      setOpen(false);
      button.focus({ preventScroll: true });
      return;
    }
    if (event.type === 'pointerdown' && !root.contains(event.target)) setOpen(false);
  };
  document.addEventListener('keydown', onDoc);
  document.addEventListener('pointerdown', onDoc);

  let observer = null;
  if (typeof IntersectionObserver === 'function') {
    observer = new IntersectionObserver((items) => {
      const visible = items.filter((item) => item.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const index = entries.findIndex((entry) => entry.id === visible.target.id);
      if (index >= 0) setCurrent(index);
    }, { rootMargin: '-22% 0px -58% 0px', threshold: [0, 0.15, 0.4] });
    SECTION_ORDER.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  render(initialLang || 'ru');

  return {
    update(lang) { render(lang); },
    destroy() {
      observer?.disconnect();
      document.removeEventListener('keydown', onDoc);
      document.removeEventListener('pointerdown', onDoc);
      root.remove();
    },
  };
}
