// Ponyo hall: a bright seaside room built from real Ghibli stills, paper-white
// frames and sea-glass plates. The small paper boat is the only event; the
// chapter index is always close at hand. No generated location art.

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
const SHAPE = {
  world: 'arch',
  plot: 'wide',
  characters: 'wide',
  creation: 'round',
  inspiration: 'wide',
  crew: 'wide',
  facts: 'round',
  themes: 'wide',
};

const ARTIFACTS = [
  { id: 'ponyo', file: 'img/scenes/portraits/ponyo/ponyo.png', name: { ru: 'Поньо', en: 'Ponyo' } },
  { id: 'sosuke', file: 'img/scenes/portraits/ponyo/sosuke.png', name: { ru: 'Сосукэ', en: 'Sosuke' } },
  { id: 'lisa', file: 'img/scenes/portraits/ponyo/lisa.png', name: { ru: 'Лиза', en: 'Lisa' } },
  { id: 'fujimoto', file: 'img/scenes/portraits/ponyo/fujimoto.png', name: { ru: 'Фудзимото', en: 'Fujimoto' } },
];

const UI = {
  ru: {
    heroKicker: 'море · скала · детство',
    heroNote: '2008 · Хаяо Миядзаки',
    slot: 'кадр: {scene} — manual drop',
    stillCredit: 'Studio Ghibli · кадр',
    rideLabel: 'Пустить кораблик',
    rideAria: 'Пустить бумажный кораблик по воде',
    rideHint: 'нажми — и кораблик поплывёт',
    pushLabel: 'Подтолкнуть кораблик',
    pushAria: 'Подтолкнуть бумажный кораблик к правому краю',
    pushHint: 'подтолкни — и он уплывёт',
    boatAria: 'Подтолкнуть кораблик',
    chapterLabel: 'Главы',
    chapterAria: 'Открыть главы зала Поньо',
    chapterTitle: 'Главы зала',
    chapterHint: 'девять глав',
    chapterClose: 'Закрыть главы',
    charactersIntro: 'На скале — Сосукэ, Лиза и Коити, в море — Поньо, Фудзимото и Гранмамаре, в доме престарелых — Токи, Ёсиэ и Каё. Полные истории — в хронике.',
    charactersMore: 'Обитатели моря и суши →',
    radioLabel: 'Радио у моря',
    radioNote: 'Дзё Хисаиси · музыка прилива.',
    posterCaption: 'Официальный постер',
    trailerCredit: 'YouTube · официальный трейлер',
  },
  en: {
    heroKicker: 'sea · cliff · childhood',
    heroNote: '2008 · Hayao Miyazaki',
    slot: 'still: {scene} — manual drop',
    stillCredit: 'Studio Ghibli · still',
    rideLabel: 'Launch the paper boat',
    rideAria: 'Launch a paper boat across the water',
    rideHint: 'press — the paper boat will sail',
    pushLabel: 'Push the paper boat',
    pushAria: 'Push the paper boat toward the right edge',
    pushHint: 'push it — and it will sail away',
    boatAria: 'Push the paper boat',
    chapterLabel: 'Chapters',
    chapterAria: 'Open the Ponyo hall chapters',
    chapterTitle: 'Hall chapters',
    chapterHint: 'nine chapters',
    chapterClose: 'Close chapters',
    charactersIntro: 'Sosuke, Lisa and Koichi on the cliff, Ponyo, Fujimoto and Granmamare in the sea, Toki, Yoshie and Kayo at the care home. Full stories live in the chronicle.',
    charactersMore: 'Inhabitants of sea and land →',
    radioLabel: 'Radio by the sea',
    radioNote: 'Joe Hisaishi · the tide score.',
    posterCaption: 'Official poster',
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
  const ready = document.querySelector('link[data-ponyo-style]');
  if (ready) return;
  const themed = document.querySelector('link[data-film-theme="ponyo"]');
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'css/films/ponyo.css?v=20261205-ponyo4';
  link.dataset.ponyoStyle = '';
  themed?.remove();
  document.head.append(link);
}

export async function mount(ctx) {
  const { root } = ctx;
  if (!root) return { unmount() {} };
  const langNow = () => slugLang(getLang());
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.body.classList.add('ponyo-hall');
  root.classList.add('ponyo-hero');
  ensureTheme();

  let data = { frames: [] };
  try {
    const response = await fetch('data/ponyo-stills.json');
    if (response.ok) data = await response.json();
  } catch (error) {
    console.warn('Ponyo stills unavailable', error);
  }
  const frames = Object.fromEntries((data.frames || []).map((frame) => [frame.scene, frame]));
  window.__ponyoFrames = frames;

  const heroSlot = document.createElement('div');
  heroSlot.className = 'ponyo-hero__slot';
  heroSlot.dataset.ponyoInjected = 'hero-slot';
  heroSlot.textContent = UI[langNow()].slot.replace('{scene}', 'дом на скале');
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
    document.body.style.setProperty('--ponyo-nav-height', `${Math.ceil(header ? header.getBoundingClientRect().height : 63)}px`);
    document.body.style.setProperty('--ponyo-subnav-height', `${Math.ceil(subnav ? subnav.getBoundingClientRect().height : 0)}px`);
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

  // The hero is a postcard from the cliff house: one real still, a paper boat
  // and a small CSS wake. It is the only playful event in the hall.
  const heroHost = document.createElement('div');
  heroHost.className = 'ponyo-hero__bg';
  heroHost.dataset.ponyoInjected = 'hero-bg';
  heroHost.setAttribute('aria-hidden', 'true');
  if (frames.hero?.file) {
    const image = document.createElement('img');
    image.className = 'ponyo-hero__image';
    image.src = new URL(frames.hero.file, document.baseURI).href;
    image.alt = '';
    image.decoding = 'async';
    heroHost.append(image);
  }
  root.prepend(heroHost);

  const wake = document.createElement('div');
  wake.className = 'ponyo-hero__wake';
  wake.dataset.ponyoInjected = 'wake';
  wake.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 9; i += 1) {
    const bubble = document.createElement('span');
    bubble.style.setProperty('--i', i);
    wake.append(bubble);
  }
  root.append(wake);

  const voyage = document.createElement('div');
  voyage.className = 'ponyo-hero__voyage';
  voyage.dataset.ponyoInjected = 'voyage';
  const boat = document.createElement('button');
  boat.type = 'button';
  boat.className = 'ponyo-boat';
  boat.disabled = true;
  boat.innerHTML = `
    <svg viewBox="0 0 80 62" aria-hidden="true">
      <path class="ponyo-boat__sail" d="M39 34V4l24 30H39Z"/>
      <path class="ponyo-boat__fold" d="M39 34V4L23 34h16Z"/>
      <path class="ponyo-boat__hull" d="M4 35h72L64 54H16L4 35Z"/>
      <path class="ponyo-boat__stripe" d="M12 42h56"/>
    </svg>`;
  voyage.append(boat);
  root.append(voyage);

  const heroKicker = document.querySelector('.film-hero-content .ponyo-hero__kicker') || document.createElement('p');
  heroKicker.className = 'ponyo-hero__kicker';
  heroKicker.dataset.ponyoI18n = 'heroKicker';
  if (!heroKicker.parentElement) document.querySelector('.film-hero-content')?.prepend(heroKicker);

  const heroContent = document.querySelector('#film-hero .film-hero-content');
  let ride = document.querySelector('.ponyo-ride');
  if (!ride) {
    ride = document.createElement('button');
    ride.type = 'button';
    ride.className = 'ponyo-ride';
    ride.innerHTML = `
      <span class="ponyo-ride__boat" aria-hidden="true">
        <svg viewBox="0 0 34 26"><path d="M3 15.5 31 15.5 25 23H9L3 15.5Z"/><path d="M17 14V3l9 11H17Z"/><path d="M8 15.5c2.7 1.8 5.4 1.8 8.1 0 2.7-1.8 5.4-1.8 8.1 0"/></svg>
      </span>
      <span data-ponyo-i18n="rideLabel"></span>`;
    heroContent?.append(ride);
  }
  ride.setAttribute('aria-label', UI[langNow()].rideAria);
  let hint = heroContent?.querySelector('.ponyo-ride-hint');
  if (!hint) {
    hint = document.createElement('span');
    hint.className = 'ponyo-ride-hint';
    hint.dataset.ponyoI18n = 'rideHint';
    hint.textContent = UI[langNow()].rideHint;
    ride.after(hint);
  }

  let boatState = 'idle';
  let boatAnimation = null;
  const syncControls = () => {
    const copy = UI[langNow()];
    const stopped = boatState === 'stopped';
    document.body.dataset.ponyoBoat = boatState;
    ride.querySelector('[data-ponyo-i18n="rideLabel"]').textContent = stopped ? copy.pushLabel : copy.rideLabel;
    hint.textContent = stopped ? copy.pushHint : copy.rideHint;
    ride.setAttribute('aria-label', stopped ? copy.pushAria : copy.rideAria);
    boat.setAttribute('aria-label', stopped ? copy.pushAria : copy.boatAria);
    ride.disabled = boatState === 'moving';
    boat.disabled = !stopped;
  };
  const boatGeometry = () => {
    const heroWidth = root.clientWidth;
    return {
      startX: -heroWidth,
      stopX: heroWidth * (heroWidth < 360 ? 0.33 : heroWidth < 700 ? 0.42 : 0.55) - boat.offsetLeft,
      exitX: heroWidth + boat.offsetWidth,
    };
  };
  const resetBoat = () => {
    boatAnimation?.cancel();
    boatAnimation = null;
    const { startX } = boatGeometry();
    boat.style.opacity = '0';
    boat.style.transform = `translate3d(${startX}px, 0, 0)`;
    boatState = 'idle';
    root.classList.remove('is-wavy');
    syncControls();
  };
  const sail = (to, duration, { fadeIn = false, push = false } = {}) => {
    const from = boatState === 'stopped'
      ? boatGeometry().stopX
      : boatGeometry().startX;
    boatAnimation?.cancel();
    const frames = [];
    for (let i = 0; i <= 24; i += 1) {
      const p = i / 24;
      const eased = p * p * (3 - 2 * p);
      const x = from + (to - from) * eased;
      const y = Math.sin(p * Math.PI * 3) * 2.4;
      const rotate = Math.sin(p * Math.PI * 2) * 1.2;
      frames.push({
        offset: p,
        opacity: fadeIn ? Math.min(1, p * 6) : 1,
        transform: `translate3d(${x}px, ${y}px, 0) rotate(${rotate}deg)`,
      });
    }
    boatState = 'moving';
    root.classList.add('is-wavy', 'has-sailed');
    syncControls();
    boatAnimation = boat.animate(frames, { duration, easing: 'linear', fill: 'both' });
    boatAnimation.onfinish = () => {
      boatAnimation?.cancel();
      boatAnimation = null;
      const { startX, stopX } = boatGeometry();
      root.classList.remove('is-wavy');
      if (push) {
        boat.style.opacity = '0';
        boat.style.transform = `translate3d(${startX}px, 0, 0)`;
        boatState = 'idle';
      } else {
        boat.style.opacity = '1';
        boat.style.transform = `translate3d(${stopX}px, 0, 0)`;
        boatState = 'stopped';
      }
      syncControls();
    };
  };
  const advanceBoat = () => {
    if (boatState === 'moving') return;
    if (boatState === 'stopped') {
      if (reduced.matches) {
        const { startX } = boatGeometry();
        boat.style.opacity = '0';
        boat.style.transform = `translate3d(${startX}px, 0, 0)`;
        boatState = 'idle';
        syncControls();
        return;
      }
      sail(boatGeometry().exitX, 2700, { push: true });
      return;
    }
    if (reduced.matches) {
      const { stopX } = boatGeometry();
      boat.style.opacity = '1';
      boat.style.transform = `translate3d(${stopX}px, 0, 0)`;
      boatState = 'stopped';
      root.classList.add('has-sailed');
      syncControls();
      return;
    }
    sail(boatGeometry().stopX, 3300, { fadeIn: true });
  };
  resetBoat();
  ride.addEventListener('click', advanceBoat);
  boat.addEventListener('click', () => {
    if (boatState === 'stopped') advanceBoat();
  });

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
    onEffects(level) { document.body.dataset.ponyoEffects = level; },
    resize() { measure(); },
    unmount() {
      window.clearTimeout(enhanceTimer);
      boatAnimation?.cancel();
      offLang?.();
      layoutObserver?.disconnect();
      subnavObserver?.disconnect();
      subnav?.removeEventListener('click', onSubnavClick, true);
      chapterNav.destroy();
      root.classList.remove('is-wavy', 'has-sailed');
      document.querySelectorAll('[data-ponyo-injected], .ponyo-wall, .ponyo-hero__kicker, .ponyo-ride, .ponyo-ride-hint').forEach((node) => node.remove());
      document.body.classList.remove('ponyo-hall');
      delete document.body.dataset.ponyoBoat;
      document.body.style.removeProperty('--ponyo-nav-height');
      document.body.style.removeProperty('--ponyo-subnav-height');
      delete window.__ponyoFrames;
      delete document.body.dataset.ponyoEffects;
      root.classList.remove('ponyo-hero', 'is-missing');
    },
  };
}

function buildFrame(frames, lang) {
  const copy = UI[lang] || UI.ru;
  SECTION_ORDER.forEach((id, index) => {
    const section = document.getElementById(id);
    if (!section) return;
    section.dataset.ponyoSection = id;
    section.dataset.ponyoSide = SIDE[id] || 'left';
    const heading = section.querySelector('h2');
    if (heading) heading.dataset.ponyoFolio = String(index + 1).padStart(2, '0');

    if (index > 0) {
      const wall = document.createElement('div');
      wall.className = `ponyo-wall ponyo-wall--${index % 4}`;
      wall.dataset.ponyoInjected = 'wall';
      wall.setAttribute('aria-hidden', 'true');
      const motif = document.createElement('span');
      motif.className = 'ponyo-wall__motif';
      wall.append(motif);
      section.before(wall);
    }

    const scene = STILL_FOR[id];
    const frame = frames[scene];
    let vitrine = null;
    if (id !== 'trailer') {
      vitrine = document.createElement('div');
      vitrine.className = 'ponyo-vitrine';
      vitrine.dataset.ponyoInjected = 'vitrine';
      vitrine.dataset.ponyoRole = id;
      vitrine.dataset.ponyoShape = SHAPE[id] || 'wide';
      if (frame?.file) {
        const image = document.createElement('img');
        image.className = 'ponyo-vitrine__image';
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
      slot.className = 'ponyo-slot';
      slot.dataset.ponyoManual = 'slot';
      slot.textContent = copy.slot.replace('{scene}', frame ? text(frame.caption, lang) : 'manual drop');
      slot.hidden = Boolean(frame?.file);
      vitrine.append(slot);
      const ornament = document.createElement('span');
      ornament.className = 'ponyo-vitrine__ornament';
      ornament.setAttribute('aria-hidden', 'true');
      vitrine.append(ornament);
      section.append(vitrine);
    }

    const plate = document.createElement('div');
    plate.className = id === 'characters' ? 'ponyo-copy ponyo-copy--wide' : 'ponyo-copy';
    plate.dataset.ponyoInjected = 'plate';
    [...section.children].forEach((child) => {
      if (child === vitrine || child.dataset?.ponyoInjected) return;
      plate.append(child);
    });
    section.append(plate);

    if (id === 'characters') {
      const chars = document.getElementById('film-characters');
      if (chars) chars.hidden = true;
      const intro = document.createElement('p');
      intro.className = 'ponyo-intro';
      intro.dataset.ponyoI18n = 'charactersIntro';
      intro.textContent = copy.charactersIntro;
      plate.append(intro);
      const row = document.createElement('div');
      row.className = 'ponyo-artifacts';
      row.dataset.ponyoInjected = 'artifacts';
      ARTIFACTS.forEach((artifact) => {
        const figure = document.createElement('figure');
        figure.className = 'ponyo-artifact';
        figure.dataset.ponyoArtifact = artifact.id;
        const link = document.createElement('a');
        link.className = 'ponyo-artifact__link';
        link.href = `character.html?id=ponyo&character=${encodeURIComponent(artifact.id)}#${encodeURIComponent(artifact.id)}`;
        link.setAttribute('aria-label', `${text(artifact.name, lang)} — ${copy.charactersMore}`);
        const image = document.createElement('img');
        image.src = artifact.file;
        image.alt = text(artifact.name, lang);
        image.loading = 'lazy';
        image.decoding = 'async';
        link.append(image);
        const caption = document.createElement('figcaption');
        caption.dataset.ponyoArtifactName = artifact.id;
        caption.textContent = text(artifact.name, lang);
        figure.append(link, caption);
        row.append(figure);
      });
      plate.append(row);
      const more = document.createElement('a');
      more.className = 'ponyo-codex';
      more.href = 'character.html?id=ponyo&character=ponyo#ponyo';
      more.dataset.ponyoI18n = 'charactersMore';
      more.textContent = copy.charactersMore;
      plate.append(more);
    }

    if (id === 'crew') {
      const radio = document.createElement('div');
      radio.className = 'ponyo-radio';
      radio.dataset.ponyoInjected = 'radio';
      const head = document.createElement('div');
      head.className = 'ponyo-radio__head';
      const dial = document.createElement('span');
      dial.className = 'ponyo-radio__dial';
      dial.setAttribute('aria-hidden', 'true');
      const headText = document.createElement('div');
      const label = document.createElement('p');
      label.className = 'ponyo-radio__label';
      label.dataset.ponyoI18n = 'radioLabel';
      label.textContent = copy.radioLabel;
      const note = document.createElement('p');
      note.className = 'ponyo-radio__note';
      note.dataset.ponyoI18n = 'radioNote';
      note.textContent = copy.radioNote;
      headText.append(label, note);
      head.append(dial, headText);
      const player = document.createElement('film-audio-player');
      player.setAttribute('compact', '');
      player.setAttribute('film-id', 'ponyo');
      radio.append(head, player);
      plate.append(radio);
    }

    if (id === 'trailer') {
      const credit = document.createElement('span');
      credit.className = 'ponyo-credit';
      credit.dataset.ponyoI18n = 'trailerCredit';
      credit.textContent = copy.trailerCredit;
      plate.append(credit);
    } else if (frame) {
      const credit = document.createElement('span');
      credit.className = 'ponyo-credit';
      credit.dataset.ponyoCredit = id;
      credit.textContent = `${text(frame.caption, lang)} · ${copy.stillCredit}`;
      plate.append(credit);
    } else {
      const credit = document.createElement('span');
      credit.className = 'ponyo-credit ponyo-credit--manual';
      credit.dataset.ponyoCredit = id;
      credit.textContent = copy.slot.replace('{scene}', text(frame?.caption, lang) || 'manual drop');
      plate.append(credit);
    }
  });
}

function updateCopy(lang) {
  const copy = UI[lang] || UI.ru;
  const frames = window.__ponyoFrames || {};
  const frameFor = (id) => frames[STILL_FOR[id]] || null;
  document.querySelectorAll('[data-ponyo-i18n]').forEach((node) => {
    const key = node.dataset.ponyoI18n;
    if (copy[key]) node.textContent = copy[key];
  });
  document.querySelectorAll('[data-ponyo-manual]').forEach((node) => {
    const section = node.closest('[data-ponyo-section]');
    const frame = section ? frameFor(section.dataset.ponyoSection) : null;
    node.textContent = copy.slot.replace('{scene}', frame ? text(frame.caption, lang) : 'manual drop');
  });
  document.querySelectorAll('[data-ponyo-credit]').forEach((node) => {
    const frame = frameFor(node.dataset.ponyoCredit);
    if (!frame) return;
    node.textContent = frame.file
      ? `${text(frame.caption, lang)} · ${copy.stillCredit}`
      : copy.slot.replace('{scene}', text(frame.caption, lang));
  });
  document.querySelectorAll('[data-ponyo-artifact-name]').forEach((node) => {
    const artifact = ARTIFACTS.find((item) => item.id === node.dataset.ponyoArtifactName);
    if (artifact) node.textContent = text(artifact.name, lang);
  });
  document.querySelectorAll('.ponyo-ride').forEach((button) => {
    button.setAttribute('aria-label', copy.rideAria);
  });
  const stopped = document.body.dataset.ponyoBoat === 'stopped';
  document.querySelectorAll('[data-ponyo-i18n="rideLabel"]').forEach((node) => {
    node.textContent = stopped ? copy.pushLabel : copy.rideLabel;
  });
  document.querySelectorAll('[data-ponyo-i18n="rideHint"]').forEach((node) => {
    node.textContent = stopped ? copy.pushHint : copy.rideHint;
  });
  document.querySelectorAll('.ponyo-ride').forEach((button) => {
    button.setAttribute('aria-label', stopped ? copy.pushAria : copy.rideAria);
  });
  document.querySelectorAll('.ponyo-boat').forEach((button) => {
    button.setAttribute('aria-label', stopped ? copy.pushAria : copy.boatAria);
  });
}

function buildChapterNav({ scrollToSection, initialLang }) {
  const tabs = document.getElementById('film-subnav');
  const root = document.createElement('div');
  root.className = 'ponyo-nav';
  root.dataset.ponyoInjected = 'nav';
  root.innerHTML = `
    <button class="ponyo-nav__button" type="button" aria-expanded="false" aria-controls="ponyo-nav-panel">
      <span class="ponyo-nav__shell" aria-hidden="true">
        <svg viewBox="0 0 34 34"><path d="M17 4c7.6 0 13 5.8 13 13 0 6.5-5.4 12-13 13C9.4 29 4 23.5 4 17 4 9.8 9.4 4 17 4Z"/><path d="M17 7v20M12 8l3 18M22 8l-3 18M7 12l7 14M27 12l-7 14"/></svg>
      </span>
      <span class="ponyo-nav__count" data-ponyo-nav-count>01/09</span>
    </button>
    <div class="ponyo-nav__panel" id="ponyo-nav-panel" hidden>
      <div class="ponyo-nav__head">
        <div><span class="ponyo-nav__kicker" data-ponyo-nav-kicker></span><strong data-ponyo-nav-title></strong></div>
        <button class="ponyo-nav__close" type="button" data-ponyo-nav-close aria-label="Закрыть">×</button>
      </div>
      <nav class="ponyo-nav__list" data-ponyo-nav-list></nav>
    </div>`;
  document.body.append(root);

  const button = root.querySelector('.ponyo-nav__button');
  const panel = root.querySelector('.ponyo-nav__panel');
  const list = root.querySelector('[data-ponyo-nav-list]');
  const count = root.querySelector('[data-ponyo-nav-count]');
  const closeBtn = root.querySelector('[data-ponyo-nav-close]');
  const title = root.querySelector('[data-ponyo-nav-title]');
  const kicker = root.querySelector('[data-ponyo-nav-kicker]');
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
      anchor.innerHTML = `<span class="ponyo-nav__no">${String(index + 1).padStart(2, '0')}</span><span class="ponyo-nav__name"></span>`;
      anchor.querySelector('.ponyo-nav__name').textContent = link.textContent.trim();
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
