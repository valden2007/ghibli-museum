// Mononoke hall: real full-bleed stills, glass reading plates, rounded cast
// cards and a corner journal index. No canvas, no drawn forest, no diorama walls.

import { getLang, onLangChange } from '../i18n.js';

const STILL_FOR = {
  world: 'forest',
  plot: 'river',
  characters: 'wolves',
  creation: 'irontown',
  inspiration: 'shishigami',
  crew: 'hero',
  facts: 'kodama',
  themes: 'boars',
};

const TEASER_IDS = ['san', 'ashitaka', 'eboshi', 'moro'];
const SECTION_ORDER = ['world', 'plot', 'characters', 'creation', 'inspiration', 'crew', 'facts', 'themes', 'trailer'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];

const UI = {
  ru: {
    stillCredit: 'Studio Ghibli · кадр',
    slot: 'кадр: {scene} — manual drop',
    teaserMore: 'Обитатели леса и города →',
    teaserAria: 'Открыть хронику персонажей Мононоке',
    momentCaption: 'Сан · один вдох леса',
    momentAria: 'Коснуться кадра: один вдох леса и туман',
    momentStatus: 'Один вдох: туман поднялся и снова лёг.',
    momentKicker: 'один жест',
    trailerHint: 'Потяни угол, чтобы изменить размер · сохраняется',
    resize: 'Изменить размер трейлера',
    heroSlot: 'кадр: лес кодама — manual drop · img/scenes/mononoke/hero.webp',
    navLabel: 'Листы', navAria: 'Открыть листы зала Мононоке', navTitle: 'Листы зала',
    navHint: 'Девять листов', closeNav: 'Закрыть листы',
    radioLabel: 'Радио Иронтауна', radioNote: 'Дзё Хисаиси · тридцать три трека. Один звук на страницу.',
  },
  en: {
    stillCredit: 'Studio Ghibli · still',
    slot: 'still: {scene} — manual drop',
    teaserMore: 'Inhabitants of forest and town →',
    teaserAria: 'Open the Mononoke character chronicle',
    momentCaption: 'San · one breath of the forest',
    momentAria: 'Touch the still: one breath of the forest and mist',
    momentStatus: 'One breath: the mist rose and settled again.',
    momentKicker: 'one gesture',
    trailerHint: 'Drag a corner to resize · remembered',
    resize: 'Resize trailer',
    heroSlot: 'still: the kodama forest — manual drop · img/scenes/mononoke/hero.webp',
    navLabel: 'Sheets', navAria: 'Open the Mononoke hall sheets', navTitle: 'Hall sheets',
    navHint: 'Nine sheets', closeNav: 'Close the sheets',
    radioLabel: 'Irontown radio', radioNote: 'Joe Hisaishi · thirty-three tracks. One sound per page.',
  },
};

const nav = () => document.querySelector('.site-header');
const subnav = () => document.getElementById('film-subnav');
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function text(value, lang) {
  if (!value) return '';
  return value[lang] || value.ru || '';
}

function stillCaption(frame, lang) {
  return text(frame?.caption, lang) || frame?.scene || '';
}

function slugLang(lang) {
  return lang === 'en' ? 'en' : 'ru';
}

const LEGACY_SECTIONS = ['music', 'gallery', 'opinion', 'sources', 'act-2'];

function removeLegacySections() {
  LEGACY_SECTIONS.forEach((id) => document.getElementById(id)?.remove());
  document.getElementById('film-lightbox')?.remove();
  LEGACY_SECTIONS.forEach((id) => {
    document.querySelector(`#film-subnav a[href="#${id}"]`)?.remove();
  });
}

export async function mount(ctx) {
  const { root } = ctx;
  if (!root) return { unmount() {} };
  const langNow = () => slugLang(getLang());
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.body.classList.add('mon-hall');
  root.classList.add('mon-hero');

  // The old generic tab sections are not part of this hall. Remove them from
  // the DOM instead of only hiding them: author display rules would otherwise
  // resurrect empty "Музыка / Галерея / Мнение / Источники" spreads.
  removeLegacySections();

  let stills = {};
  try {
    const [stillResponse, filmResponse] = await Promise.all([
      fetch('data/mononoke-stills.json'),
      fetch('data/films.json'),
    ]);
    if (stillResponse.ok) {
      const data = await stillResponse.json();
      stills = Object.fromEntries((data.frames || []).map((frame) => [frame.scene, frame]));
    }
    if (filmResponse.ok) {
      const data = await filmResponse.json();
      const list = Array.isArray(data) ? data : data.films || [];
      const film = list.find((item) => item.id === 'mononoke');
      if (film) window.__monFilm = film;
    }
  } catch (error) {
    console.warn('Mononoke stills unavailable', error);
  }

  const heroSlot = document.createElement('div');
  heroSlot.className = 'mon-hero__slot';
  heroSlot.textContent = UI[langNow()].heroSlot;
  heroSlot.hidden = true;
  root.append(heroSlot);
  if (stills.hero) {
    const probe = new Image();
    probe.addEventListener('error', () => {
      root.classList.add('is-missing');
      heroSlot.hidden = false;
    }, { once: true });
    probe.src = stills.hero.file;
  } else {
    root.classList.add('is-missing');
    heroSlot.hidden = false;
  }

  const measure = () => {
    const header = nav();
    if (header) document.body.style.setProperty('--mon-nav-height', `${Math.ceil(header.getBoundingClientRect().height)}px`);
    document.body.style.setProperty('--mon-subnav-height', '0px');
  };
  measure();
  const layoutObserver = typeof ResizeObserver === 'function' && nav() ? new ResizeObserver(measure) : null;
  layoutObserver?.observe(nav());

  // Kodama ambient: outline silhouettes only, no faces, CSS keyframes.
  const kodama = document.createElement('div');
  kodama.className = 'mon-kodama';
  kodama.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 6; i += 1) kodama.append(document.createElement('span'));
  root.append(kodama);
  const ambientObserver = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(([entry]) => kodama.classList.toggle('is-paused', !entry.isIntersecting), { threshold: 0.01 })
    : null;
  ambientObserver?.observe(root);

  const trailer = prepareTrailer(langNow());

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

  let teardown = null;
  let enhanceTimer = 0;

  const enhance = () => {
    const lang = langNow();
    const copy = UI[lang];
    teardown?.();
    const cleanups = [];

    SECTION_ORDER.forEach((id, index) => {
      const section = document.getElementById(id);
      if (!section) return;
      section.dataset.monSection = id;
      section.dataset.monSide = id === 'plot' ? 'right' : (index % 2 === 0 ? 'right' : 'left');
      section.dataset.monFolio = lang === 'en'
        ? `Sheet ${String(index + 1).padStart(2, '0')}`
        : `Лист ${String(index + 1).padStart(2, '0')}`;
      section.querySelector('h2')?.setAttribute('data-mon-folio', section.dataset.monFolio);
    });

    document.querySelectorAll('[data-mon-injected]').forEach((node) => node.remove());
    document.querySelectorAll('.film-section > .mon-copy').forEach((node) => {
      const section = node.parentElement;
      [...node.children].forEach((child) => section.insertBefore(child, node));
      node.remove();
    });

    Object.entries(STILL_FOR).forEach(([sectionId, scene]) => {
      const section = document.getElementById(sectionId);
      const frame = stills[scene];
      if (!section || !frame) return;
      section.classList.add('mon-scene');
      const vitrine = document.createElement('div');
      vitrine.className = 'mon-vitrine';
      vitrine.dataset.monInjected = 'vitrine';
      const image = document.createElement('img');
      image.className = 'mon-vitrine__image';
      image.src = new URL(frame.file, document.baseURI).href;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      vitrine.append(image);
      section.prepend(vitrine);
      const slot = document.createElement('span');
      slot.className = 'mon-scene-slot';
      slot.dataset.monInjected = 'slot';
      slot.textContent = copy.slot.replace('{scene}', stillCaption(frame, lang));
      slot.hidden = true;
      image.addEventListener('error', () => {
        section.classList.add('is-missing');
        slot.hidden = false;
      }, { once: true });
      section.append(slot);
    });

    // Glass reading plate: heading and copy stay together like the other halls.
    const copies = new Map();
    ['world', 'plot', 'characters', 'creation', 'inspiration', 'crew', 'facts', 'themes', 'trailer'].forEach((id) => {
      const section = document.getElementById(id);
      if (!section) return;
      const plate = document.createElement('div');
      plate.className = id === 'characters' ? 'mon-copy mon-copy--wide' : 'mon-copy';
      [...section.children].forEach((child) => {
        if (child.dataset?.monInjected) return;
        plate.append(child);
      });
      section.append(plate);
      copies.set(id, plate);
    });

    copies.forEach((plate, id) => {
      const frame = stills[STILL_FOR[id]];
      if (!frame) return;
      const credit = document.createElement('span');
      credit.className = 'mon-scene-credit';
      credit.dataset.monInjected = 'credit';
      credit.textContent = `${stillCaption(frame, lang)} · ${copy.stillCredit}`;
      plate.append(credit);
    });

    const charsHost = document.getElementById('film-characters');
    const film = window.__monFilm;
    if (charsHost && film) {
      charsHost.replaceChildren();
      charsHost.classList.add('mon-teaser');
      TEASER_IDS.forEach((id) => {
        const character = (film.characters || []).find((item) => item.id === id);
        if (!character) return;
        const card = document.createElement('article');
        card.className = 'film-character mon-card';
        card.dataset.monInjected = 'card';
        if (character.image) {
          const image = document.createElement('img');
          image.src = character.image;
          image.alt = text(character.name, lang);
          image.loading = 'lazy';
          image.decoding = 'async';
          image.addEventListener('error', () => {
            image.remove();
            card.prepend(monogram(character, lang));
          }, { once: true });
          card.append(image);
        } else {
          card.append(monogram(character, lang));
        }
        const name = document.createElement('strong');
        name.textContent = text(character.name, lang);
        const role = document.createElement('p');
        role.className = 'mon-card__role';
        role.textContent = text(character.role, lang);
        const desc = document.createElement('p');
        desc.textContent = text(character.description, lang);
        const body = document.createElement('div');
        body.className = 'mon-card__body';
        body.append(name, role, desc);
        card.append(body);
        charsHost.append(card);
      });
      const actions = document.createElement('div');
      actions.className = 'mon-teaser__actions';
      actions.dataset.monInjected = 'teaser-actions';
      const link = document.createElement('a');
      link.className = 'mon-teaser__link';
      link.href = 'character.html?id=mononoke&character=san#san';
      link.textContent = copy.teaserMore;
      link.setAttribute('aria-label', copy.teaserAria);
      actions.append(link);
      charsHost.after(actions);
    }

    // The one interactive moment: San's real still, one breath, replay.
    const plot = document.getElementById('plot');
    if (plot && stills.san) {
      const moment = document.createElement('figure');
      moment.className = 'mon-moment';
      moment.dataset.monInjected = 'moment';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mon-moment__frame';
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', copy.momentAria);
      const image = document.createElement('img');
      image.src = stills.san.file;
      image.alt = stillCaption(stills.san, lang);
      image.loading = 'lazy';
      image.decoding = 'async';
      const fog = document.createElement('span');
      fog.className = 'mon-moment__fog';
      fog.setAttribute('aria-hidden', 'true');
      button.append(image, fog);
      const caption = document.createElement('figcaption');
      const kicker = document.createElement('span');
      kicker.className = 'mon-moment__kicker';
      kicker.textContent = copy.momentKicker;
      const label = document.createElement('span');
      label.textContent = copy.momentCaption;
      caption.append(kicker, label);
      const status = document.createElement('p');
      status.className = 'mon-moment__status';
      status.setAttribute('aria-live', 'polite');
      moment.append(button, caption, status);
      plot.append(moment);
      let timer = 0;
      const fire = () => {
        window.clearTimeout(timer);
        if (reduced.matches) {
          button.setAttribute('aria-pressed', 'true');
          status.textContent = copy.momentStatus;
          return;
        }
        moment.classList.remove('is-breathing');
        void moment.offsetWidth;
        moment.classList.add('is-breathing');
        button.setAttribute('aria-pressed', 'true');
        status.textContent = copy.momentStatus;
        timer = window.setTimeout(() => {
          moment.classList.remove('is-breathing');
          button.setAttribute('aria-pressed', 'false');
        }, 1200);
      };
      const onKey = (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          fire();
        }
      };
      button.addEventListener('click', fire);
      button.addEventListener('keydown', onKey);
      cleanups.push(() => {
        window.clearTimeout(timer);
        button.removeEventListener('click', fire);
        button.removeEventListener('keydown', onKey);
      });
    }

    // Irontown radio in the Music & makers tab (existing compact audio core).
    const crew = copies.get('crew');
    if (crew && !crew.querySelector('.mon-radio')) {
      const radio = document.createElement('div');
      radio.className = 'mon-radio';
      radio.dataset.monInjected = 'radio';
      const head = document.createElement('div');
      head.className = 'mon-radio__head';
      const dial = document.createElement('span');
      dial.className = 'mon-radio__dial';
      dial.setAttribute('aria-hidden', 'true');
      const headText = document.createElement('div');
      const label = document.createElement('p');
      label.className = 'mon-radio__label';
      label.textContent = copy.radioLabel;
      const note = document.createElement('p');
      note.className = 'mon-radio__note';
      note.textContent = copy.radioNote;
      headText.append(label, note);
      head.append(dial, headText);
      const player = document.createElement('film-audio-player');
      player.setAttribute('compact', '');
      player.setAttribute('film-id', 'mononoke');
      radio.append(head, player);
      crew.append(radio);
    }

    trailer.update(lang);
    cornerNav.update(lang);
    teardown = () => cleanups.forEach((fn) => fn());
  };

  const onLang = () => {
    window.clearTimeout(enhanceTimer);
    enhanceTimer = window.setTimeout(enhance, 0);
  };

  enhanceTimer = window.setTimeout(enhance, 0);
  const offLang = onLangChange(onLang);

  return {
    updateContent() { onLang(); },
    onEffects(level) { document.body.dataset.monEffects = level; },
    resize() {
      measure();
      trailer.resize();
    },
    unmount() {
      window.clearTimeout(enhanceTimer);
      teardown?.();
      offLang?.();
      ambientObserver?.disconnect();
      layoutObserver?.disconnect();
      cornerNav.destroy();
      document.querySelectorAll('[data-mon-injected]').forEach((node) => node.remove());
      document.querySelectorAll('.mon-hero__slot, .mon-kodama').forEach((node) => node.remove());
      trailer.destroy();
      document.body.classList.remove('mon-hall');
      document.body.style.removeProperty('--mon-nav-height');
      document.body.style.removeProperty('--mon-subnav-height');
      delete window.__monFilm;
      root.classList.remove('mon-hero', 'is-missing');
    },
  };
}

function monogram(character, lang) {
  const holder = document.createElement('div');
  holder.className = 'mon-card__monogram';
  holder.setAttribute('aria-hidden', 'true');
  holder.textContent = text(character.name, lang).trim().charAt(0).toUpperCase() || '?';
  return holder;
}

function buildCornerNav(scrollToSection, initialLang) {
  const tabs = subnav();
  const root = document.createElement('div');
  root.className = 'mon-nav';
  root.dataset.monNav = '';
  root.innerHTML = `
    <button class="mon-nav__button" type="button" aria-expanded="false" aria-controls="mon-nav-panel">
      <span class="mon-nav__seal" aria-hidden="true">
        <svg viewBox="0 0 32 32"><path d="M6 8l5 4 5-7 5 7 5-4-2 12-8 6-8-6L6 8Z"/><path d="M11 17h2M19 17h2M14 21h4"/></svg>
      </span>
      <span class="mon-nav__count" data-mon-nav-count>01/09</span>
    </button>
    <div class="mon-nav__panel" id="mon-nav-panel" hidden>
      <div class="mon-nav__head">
        <div><span class="mon-nav__kicker" data-mon-nav-kicker></span><strong data-mon-nav-title></strong></div>
        <button class="mon-nav__close" type="button" data-mon-nav-close>×</button>
      </div>
      <nav class="mon-nav__list" data-mon-nav-list></nav>
    </div>`;
  document.body.append(root);

  const button = root.querySelector('.mon-nav__button');
  const panel = root.querySelector('.mon-nav__panel');
  const list = root.querySelector('[data-mon-nav-list]');
  const count = root.querySelector('[data-mon-nav-count]');
  const closeBtn = root.querySelector('[data-mon-nav-close]');
  const title = root.querySelector('[data-mon-nav-title]');
  const kicker = root.querySelector('[data-mon-nav-kicker]');
  let entries = [];
  let current = 0;
  let language = 'ru';

  const setOpen = (open) => {
    panel.hidden = !open;
    root.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    if (open) list.querySelector('a')?.focus({ preventScroll: true });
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
    kicker.textContent = copy.navHint;
    closeBtn.setAttribute('aria-label', copy.closeNav);
    button.setAttribute('aria-label', copy.navAria);
    button.title = copy.navLabel;
    list.replaceChildren();
    entries = [];
    const links = tabs ? [...tabs.querySelectorAll('a[href^="#"]:not([hidden])')] : [];
    links.forEach((link, index) => {
      const anchor = document.createElement('a');
      anchor.href = link.getAttribute('href');
      anchor.innerHTML = `<span class="mon-nav__no">${ROMAN[index] || index + 1}</span><span class="mon-nav__name"></span>`;
      anchor.querySelector('.mon-nav__name').textContent = link.textContent.trim();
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
    update(lang) {
      render(lang);
    },
    destroy() {
      observer?.disconnect();
      document.removeEventListener('keydown', onDoc);
      document.removeEventListener('pointerdown', onDoc);
      root.remove();
    },
  };
}

// Desktop-only drag resize for the existing player slot. Player logic is not touched.
function prepareTrailer(lang) {
  const slot = document.getElementById('film-player-slot');
  if (!slot) return { update() {}, resize() {}, destroy() {} };
  const host = slot.parentElement;
  const frame = document.createElement('div');
  frame.className = 'mon-trailer';
  frame.innerHTML = `
    <div class="mon-trailer__bay">
      <div class="mon-trailer__resizer" data-mon-trailer-resizer></div>
      <button class="mon-trailer__handle mon-trailer__handle--top-left" type="button" data-mon-trailer-handle="top-left" aria-label="Изменить размер трейлера"><span></span></button>
      <button class="mon-trailer__handle mon-trailer__handle--top-right" type="button" data-mon-trailer-handle="top-right" aria-label="Изменить размер трейлера"><span></span></button>
      <button class="mon-trailer__handle mon-trailer__handle--bottom-left" type="button" data-mon-trailer-handle="bottom-left" aria-label="Изменить размер трейлера"><span></span></button>
      <button class="mon-trailer__handle mon-trailer__handle--bottom-right" type="button" data-mon-trailer-handle="bottom-right" aria-label="Изменить размер трейлера"><span></span></button>
    </div>
    <p class="mon-trailer__hint" data-mon-trailer-hint></p>`;
  host.insertBefore(frame, slot);
  frame.querySelector('.mon-trailer__resizer').append(slot);
  slot.classList.add('mon-trailer__screen');

  const bay = frame.querySelector('.mon-trailer__bay');
  const resizer = frame.querySelector('.mon-trailer__resizer');
  const handles = [...frame.querySelectorAll('[data-mon-trailer-handle]')];
  handles.forEach((handle) => resizer.append(handle));
  const hint = frame.querySelector('[data-mon-trailer-hint]');
  const key = 'mononoke-trailer-width';
  const desktop = window.matchMedia('(min-width: 1000px)');
  let dragging = false;
  let active = null;
  let corner = 'bottom-right';
  let startX = 0;
  let startY = 0;
  let startWidth = 0;

  const limits = () => {
    const max = Math.max(1, Math.floor(bay.getBoundingClientRect().width));
    return { min: Math.min(480, max), max };
  };
  const apply = (value, persist = false) => {
    const { min, max } = limits();
    const width = Math.round(clamp(value, min, max));
    resizer.style.width = `${width}px`;
    resizer.dataset.width = String(width);
    if (persist) {
      try { localStorage.setItem(key, String(width)); } catch (error) { /* private */ }
    }
  };
  const restore = () => {
    if (!desktop.matches) {
      resizer.style.removeProperty('width');
      delete resizer.dataset.width;
      return;
    }
    const { max } = limits();
    if (max <= 1) {
      resizer.style.removeProperty('width');
      delete resizer.dataset.width;
      return;
    }
    let stored = 0;
    try { stored = Number(localStorage.getItem(key)); } catch (error) { /* private */ }
    apply(Number.isFinite(stored) && stored > 0 ? stored : Math.min(max, 880));
  };
  const detach = () => {
    if (active) {
      active.removeEventListener('pointermove', onMove);
      active.removeEventListener('pointerup', onEnd);
      active.removeEventListener('pointercancel', onEnd);
    }
    window.removeEventListener('pointermove', onMove, true);
    window.removeEventListener('pointerup', onEnd, true);
    window.removeEventListener('pointercancel', onEnd, true);
    active = null;
  };
  const onMove = (event) => {
    if (!dragging) return;
    event.preventDefault();
    const horizontal = corner.endsWith('left') ? startX - event.clientX : event.clientX - startX;
    const vertical = corner.startsWith('top') ? startY - event.clientY : event.clientY - startY;
    apply(startWidth + (Math.abs(horizontal) >= Math.abs(vertical * 16 / 9) ? horizontal : vertical * 16 / 9));
  };
  const onEnd = (event) => {
    if (!dragging) return;
    const handle = active;
    dragging = false;
    resizer.classList.remove('is-dragging');
    detach();
    try { handle?.releasePointerCapture(event.pointerId); } catch (error) { /* noop */ }
    apply(resizer.getBoundingClientRect().width, true);
  };
  const onDown = (event) => {
    if (!desktop.matches || event.button !== 0) return;
    event.preventDefault();
    active = event.currentTarget;
    corner = active.dataset.monTrailerHandle;
    dragging = true;
    startX = event.clientX;
    startY = event.clientY;
    startWidth = resizer.getBoundingClientRect().width;
    resizer.classList.add('is-dragging');
    try { active.setPointerCapture(event.pointerId); } catch (error) {
      dragging = false;
      resizer.classList.remove('is-dragging');
      active = null;
      return;
    }
    active.addEventListener('pointermove', onMove, { passive: false });
    active.addEventListener('pointerup', onEnd);
    active.addEventListener('pointercancel', onEnd);
    window.addEventListener('pointermove', onMove, { capture: true, passive: false });
    window.addEventListener('pointerup', onEnd, true);
    window.addEventListener('pointercancel', onEnd, true);
  };
  handles.forEach((handle) => handle.addEventListener('pointerdown', onDown));
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (!dragging) restore(); }) : null;
  observer?.observe(bay);
  desktop.addEventListener?.('change', restore);
  restore();

  return {
    update(nextLang) {
      hint.textContent = UI[nextLang]?.trailerHint || UI.ru.trailerHint;
      const label = UI[nextLang]?.resize || UI.ru.resize;
      handles.forEach((handle) => handle.setAttribute('aria-label', label));
    },
    resize: restore,
    destroy() {
      observer?.disconnect();
      desktop.removeEventListener?.('change', restore);
      handles.forEach((handle) => handle.removeEventListener('pointerdown', onDown));
      detach();
      slot.classList.remove('mon-trailer__screen');
      host.insertBefore(slot, frame);
      frame.remove();
    },
  };
}
