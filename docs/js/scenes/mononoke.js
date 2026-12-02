// Mononoke hall: tabbed editorial page on real stills. No canvas, no drawn
// forest or spirits, no diorama conversion — the horizontal tabs stay tabs.
// One real-still moment, one CSS kodama ambient, measured scroll offsets.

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
  trailer: 'hero',
};

const TEASER_IDS = ['san', 'ashitaka', 'eboshi', 'moro'];

const SECTION_ORDER = ['world', 'plot', 'characters', 'creation', 'inspiration', 'crew', 'facts', 'themes', 'trailer'];

const UI = {
  ru: {
    stillCredit: 'Studio Ghibli · кадр',
    slot: 'кадр: {scene} — manual drop',
    heroNote: 'девять листов · десять официальных кадров · Studio Ghibli',
    teaserMore: 'Люди и боги →',
    teaserAria: 'Открыть хронику персонажей Мононоке',
    momentCaption: 'Сан · один вдох леса',
    momentAria: 'Коснуться кадра: один вдох леса и туман',
    momentStatus: 'Один вдох: туман поднялся и снова лёг.',
    momentKicker: 'один жест',
    curseCaption: 'тень проклятия · кадр',
    trailerHint: 'Потяни угол, чтобы изменить размер · сохраняется',
    trailerFull: 'На весь экран',
    trailerExit: 'Свернуть',
    resize: 'Изменить размер трейлера',
    heroSlot: 'кадр: лес кодама — manual drop · img/scenes/mononoke/hero.webp',
  },
  en: {
    stillCredit: 'Studio Ghibli · still',
    slot: 'still: {scene} — manual drop',
    heroNote: 'nine sheets · ten official stills · Studio Ghibli',
    teaserMore: 'People and gods →',
    teaserAria: 'Open the Mononoke character chronicle',
    momentCaption: 'San · one breath of the forest',
    momentAria: 'Touch the still: one breath of the forest and mist',
    momentStatus: 'One breath: the mist rose and settled again.',
    momentKicker: 'one gesture',
    curseCaption: 'the shadow of the curse · still',
    trailerHint: 'Drag a corner to resize · remembered',
    trailerFull: 'Full screen',
    trailerExit: 'Collapse',
    resize: 'Resize trailer',
    heroSlot: 'still: the kodama forest — manual drop · img/scenes/mononoke/hero.webp',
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

export async function mount(ctx) {
  const { root } = ctx;
  if (!root) return { unmount() {} };
  const langNow = () => slugLang(getLang());
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.body.classList.add('mon-hall');
  root.classList.add('mon-hero');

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

  const heroContent = root.querySelector('.film-hero-content') || root;
  const heroNote = document.createElement('p');
  heroNote.className = 'mon-hero__note';
  const heroSeal = document.createElement('span');
  heroSeal.className = 'mon-hero__seal';
  heroSeal.setAttribute('aria-hidden', 'true');
  heroSeal.textContent = 'M';
  const heroNoteText = document.createElement('span');
  heroNoteText.className = 'mon-hero__note-text';
  heroNote.append(heroSeal, heroNoteText);
  heroContent.append(heroNote);
  const heroFrame = stills.hero;
  if (heroFrame) {
    const probe = new Image();
    probe.addEventListener('error', () => {
      root.classList.add('is-missing');
      heroSlot.hidden = false;
    }, { once: true });
    probe.src = heroFrame.file;
  } else {
    root.classList.add('is-missing');
    heroSlot.hidden = false;
  }

  const measure = () => {
    const header = nav();
    const tabs = subnav();
    if (header) document.body.style.setProperty('--mon-nav-height', `${Math.ceil(header.getBoundingClientRect().height)}px`);
    if (tabs) document.body.style.setProperty('--mon-subnav-height', `${Math.ceil(tabs.getBoundingClientRect().height)}px`);
  };
  measure();
  const layoutObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
  if (layoutObserver) {
    if (nav()) layoutObserver.observe(nav());
    if (subnav()) layoutObserver.observe(subnav());
  }

  // Kodama ambient: outline silhouettes only, no faces, CSS keyframes.
  root.querySelector('.mon-kodama')?.remove();
  const kodama = document.createElement('div');
  kodama.className = 'mon-kodama';
  kodama.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 6; i += 1) kodama.append(document.createElement('span'));
  root.append(kodama);
  let ambientPaused = false;
  const ambientObserver = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(([entry]) => {
      ambientPaused = !entry.isIntersecting;
      kodama.classList.toggle('is-paused', ambientPaused);
    }, { threshold: 0.01 })
    : null;
  ambientObserver?.observe(root);

  // Trailer wrapper is prepared before the player mounts, so no late reflow.
  const trailer = prepareTrailer(langNow());

  const scrollToSection = (target, id) => {
    const header = nav();
    const tabs = subnav();
    const offset = (header ? header.getBoundingClientRect().height : 0)
      + (tabs ? tabs.getBoundingClientRect().height : 0) + 12;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: reduced.matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', `${location.pathname}${location.search}#${id}`);
    const heading = target.querySelector('h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  };

  const onTabsClick = (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    scrollToSection(target, id);
  };

  let teardown = null;
  let enhanceTimer = 0;

  const enhance = () => {
    const lang = langNow();
    const copy = UI[lang];
    teardown?.();
    const cleanups = [];

    heroNoteText.textContent = copy.heroNote;
    SECTION_ORDER.forEach((id, index) => {
      const section = document.getElementById(id);
      if (!section) return;
      section.dataset.monSection = id;
      section.dataset.monSide = index % 2 === 0 ? 'right' : 'left';
      section.dataset.monFolio = lang === 'en'
        ? `Sheet ${String(index + 1).padStart(2, '0')}`
        : `Лист ${String(index + 1).padStart(2, '0')}`;
      section.querySelector('h2')?.setAttribute('data-mon-folio', section.dataset.monFolio);
    });

    document.querySelectorAll('[data-mon-injected]').forEach((node) => node.remove());
    document.querySelectorAll('.film-section > .mon-copy').forEach((copy) => {
      const section = copy.parentElement;
      [...copy.children].forEach((child) => section.insertBefore(child, copy));
      copy.remove();
    });

    Object.entries(STILL_FOR).forEach(([sectionId, scene]) => {
      const section = document.getElementById(sectionId);
      const frame = stills[scene];
      if (!section || !frame) return;
      const figure = document.createElement('figure');
      figure.className = `mon-still mon-still--${scene}`;
      figure.dataset.monInjected = 'still';
      const image = document.createElement('img');
      image.src = frame.file;
      image.alt = stillCaption(frame, lang);
      image.loading = sectionId === 'trailer' ? 'eager' : 'lazy';
      image.decoding = 'async';
      image.width = 1280;
      image.height = 720;
      const caption = document.createElement('figcaption');
      const label = document.createElement('span');
      label.textContent = stillCaption(frame, lang);
      const credit = document.createElement('span');
      credit.className = 'mon-credit';
      credit.textContent = copy.stillCredit;
      caption.append(label, credit);
      figure.append(image, caption);
      const slot = document.createElement('div');
      slot.className = 'mon-slot';
      slot.textContent = copy.slot.replace('{scene}', stillCaption(frame, lang));
      slot.hidden = true;
      figure.append(slot);
      const missing = () => {
        figure.classList.add('is-missing');
        slot.hidden = false;
        image.remove();
      };
      if (image.complete) {
        if (!image.naturalWidth) missing();
      } else {
        image.addEventListener('error', missing, { once: true });
      }
      const heading = section.querySelector('h2');
      if (heading) heading.after(figure);
      else section.prepend(figure);
    });

    // Editorial spreads: wrap the text column so it can sit beside the still.
    const copies = new Map();
    ['world', 'plot', 'characters', 'creation', 'inspiration', 'crew', 'facts', 'themes'].forEach((id) => {
      const section = document.getElementById(id);
      if (!section) return;
      const still = section.querySelector(':scope > .mon-still');
      const copy = document.createElement('div');
      copy.className = 'mon-copy';
      [...section.children].forEach((child) => {
        if (child !== still) copy.append(child);
      });
      section.append(copy);
      copies.set(id, copy);
    });

    // Characters: teaser of 4, full roster lives in the chronicle only.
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
        const cardBody = document.createElement('div');
        cardBody.className = 'mon-card__body';
        cardBody.append(name, role, desc);
        card.append(cardBody);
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

    // Signature moment: one real San still, one breath, replay instead of cascade.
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
      const plotHost = copies.get('plot') || plot;
      plotHost.append(moment);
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
      const cleanup = () => {
        window.clearTimeout(timer);
        button.removeEventListener('click', fire);
        button.removeEventListener('keydown', onKey);
      };
      cleanups.push(cleanup);
    }

    // Curse inset: small, dimmed real still; never a full background.
    if (plot && stills.nago) {
      const inset = document.createElement('figure');
      inset.className = 'mon-inset';
      inset.dataset.monInjected = 'inset';
      const image = document.createElement('img');
      image.src = stills.nago.file;
      image.alt = stillCaption(stills.nago, lang);
      image.loading = 'lazy';
      image.decoding = 'async';
      const caption = document.createElement('figcaption');
      caption.textContent = copy.curseCaption;
      inset.append(image, caption);
      const plotHost = copies.get('plot') || plot;
      plotHost.append(inset);
    }

    trailer.update(lang);
    teardown = () => cleanups.forEach((fn) => fn());
  };

  const onLang = () => {
    window.clearTimeout(enhanceTimer);
    enhanceTimer = window.setTimeout(enhance, 0);
  };

  // Let init() finish renderText(), then decorate the sections.
  enhanceTimer = window.setTimeout(enhance, 0);
  const offLang = onLangChange(onLang);

  const tabs = subnav();
  tabs?.addEventListener('click', onTabsClick, true);
  tabs?.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    link.click();
  }, true);

  return {
    updateContent() {
      onLang();
    },
    onEffects(level) {
      document.body.dataset.monEffects = level;
    },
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
      tabs?.removeEventListener('click', onTabsClick, true);
      document.querySelectorAll('[data-mon-injected]').forEach((node) => node.remove());
      heroNote.remove();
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
