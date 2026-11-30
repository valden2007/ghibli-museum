import { getLang, t } from '../i18n.js';

const PEOPLE_IDS = ['nausicaa', 'yupa', 'asbel', 'kushana', 'kurotowa', 'mito', 'jihl', 'lastelle', 'teto', 'ohmu', 'vai-emperor', 'oh-baba'];
const PRIMARY_PEOPLE_IDS = new Set(['nausicaa', 'yupa', 'asbel', 'kushana']);

function makeSpores() {
  return Array.from({ length: 26 }, (_, index) => {
    const spore = document.createElement('span');
    spore.className = 'nau-spore';
    spore.setAttribute('aria-hidden', 'true');
    spore.style.setProperty('--x', `${4 + (index * 67) % 90}%`);
    spore.style.setProperty('--drift', `${index % 2 ? '-' : ''}${10 + (index * 11) % 34}px`);
    spore.style.setProperty('--delay', `${(-index * 1.7).toFixed(2)}s`);
    spore.style.setProperty('--dur', `${(12 + index % 6 * 1.6).toFixed(1)}s`);
    spore.style.setProperty('--size', `${2 + index % 3}px`);
    return spore;
  });
}

function makeHeroCta(route) {
  const host = document.querySelector('#film-hero .film-hero-content');
  if (!host) return null;
  const actions = document.createElement('div');
  actions.className = 'nau-hero-actions';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'nau-cta';
  button.innerHTML = '<span data-nau-cta-label>Войти в долину</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5"/></svg>';
  button.addEventListener('click', () => {
    document.getElementById('nau-forest')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  });
  actions.append(button);
  host.append(actions);
  return actions;
}

function makeHeroArt(root) {
  const art = document.createElement('div');
  art.className = 'nau-hero-art';
  art.setAttribute('aria-hidden', 'true');
  root.prepend(art);
  return art;
}

function moveSections(route) {
  const content = document.getElementById('film-content');
  const original = [...content.children];
  const assignments = {
    forest: ['world'],
    under: ['facts'],
    plot: ['plot'],
    trailer: ['trailer'],
    archive: ['creation', 'inspiration', 'crew', 'themes', 'gallery', 'opinion'],
  };
  const layouts = {
    world: 'nau-editorial',
    facts: 'nau-editorial',
    plot: 'nau-editorial',
    creation: 'nau-editorial',
    inspiration: 'nau-triptych',
    crew: 'nau-editorial',
    themes: 'nau-statement',
    gallery: 'nau-collage',
    opinion: 'nau-statement',
    sources: 'nau-editorial',
  };
  Object.entries(assignments).forEach(([slotName, ids]) => {
    const slot = route.querySelector(`[data-nau-slot="${slotName}"]`);
    if (!slot) return;
    ids.forEach((id) => {
      const section = document.getElementById(id);
      if (section) {
        if (layouts[id]) section.classList.add(layouts[id]);
        slot.append(section);
      }
    });
  });
  return () => content.replaceChildren(...original);
}

function renderPeople(container, film, lang) {
  if (!container) return;
  const entries = (Array.isArray(film.characters) ? film.characters : [])
    .filter((character) => PEOPLE_IDS.includes(character.id));
  const current = [...container.children];
  if (current.length !== entries.length) container.replaceChildren();
  entries.forEach((character, index) => {
    const name = character.name?.[lang] || character.name?.ru || character.id;
    const role = character.role?.[lang] || character.role?.ru || '';
    const primary = PRIMARY_PEOPLE_IDS.has(character.id);
    let figure = container.children[index];
    if (!figure) {
      figure = document.createElement('figure');
      figure.className = `nau-person nau-person--${character.id}${primary ? '' : ' nau-person--secondary'}`;
      figure.style.setProperty('--person-index', index);
      const link = document.createElement('a');
      link.className = 'nau-person__link';
      const avatar = document.createElement('div');
      avatar.className = 'nau-person__avatar';
      if (character.image) {
        const image = document.createElement('img');
        image.src = character.image;
        image.width = 160;
        image.height = 224;
        image.loading = 'lazy';
        image.decoding = 'async';
        avatar.append(image);
      } else {
        const monogram = document.createElement('span');
        monogram.className = 'nau-person__monogram';
        monogram.setAttribute('aria-hidden', 'true');
        avatar.append(monogram);
      }
      const caption = document.createElement('figcaption');
      caption.className = 'nau-person__caption';
      const nameEl = document.createElement('span');
      nameEl.className = 'nau-person__name';
      const roleEl = document.createElement('span');
      roleEl.className = 'nau-person__role';
      const more = document.createElement('span');
      more.className = 'nau-person__more';
      caption.append(nameEl, roleEl, more);
      link.append(avatar, caption);
      figure.append(link);
      container.append(figure);
    }
    const link = figure.querySelector('.nau-person__link');
    figure.dataset.portrait = character.image ? 'png' : 'monogram';
    figure.setAttribute('aria-label', [name, role].filter(Boolean).join(', '));
    link.href = `character.html?id=nausicaa&character=${encodeURIComponent(character.id)}#${encodeURIComponent(character.id)}`;
    link.setAttribute('aria-label', `${[name, role].filter(Boolean).join(', ')}. ${lang === 'ru' ? 'Открыть описание' : 'Open profile'}`);
    const image = figure.querySelector('img');
    if (image) image.alt = name;
    const monogram = figure.querySelector('.nau-person__monogram');
    if (monogram) monogram.textContent = name.trim().charAt(0).toUpperCase();
    figure.querySelector('.nau-person__name').textContent = name;
    figure.querySelector('.nau-person__role').textContent = role;
    figure.querySelector('.nau-person__more').textContent = lang === 'ru' ? 'Подробнее' : 'Read more';
  });
  const chronicle = document.querySelector('.nau-chronicle-link');
  if (chronicle) chronicle.textContent = lang === 'ru' ? 'Вся хроника' : 'Full chronicle';
}

function applyNausicaaCopy(route, lang) {
  const text = (selector, key) => {
    const value = t(key);
    route.querySelectorAll(selector).forEach((el) => { if (value !== null) el.textContent = value; });
  };
  const html = (selector, key) => {
    const value = t(key);
    route.querySelectorAll(selector).forEach((el) => { if (value !== null) el.innerHTML = value; });
  };
  const aria = (selector, key) => {
    const value = t(key);
    route.querySelectorAll(selector).forEach((el) => { if (value !== null) el.setAttribute('aria-label', value); });
  };

  text('#nau-forest .nau-overline', 'nau.forest.overline');
  html('#nau-forest .nau-title', 'nau.forest.title');
  text('#nau-forest .nau-lead', 'nau.forest.lead');
  text('#nau-forest .nau-note', 'nau.forest.note');
  html('.nau-threshold__copy', 'nau.threshold.copy');
  aria('.nau-threshold', 'nau.threshold.aria');
  text('#nau-under .nau-overline', 'nau.crypt.overline');
  html('#nau-under .nau-title', 'nau.crypt.title');
  text('#nau-under .nau-lead', 'nau.crypt.lead');
  aria('.nau-artifacts', 'nau.crypt.artifacts');
  text('.nau-artifact--crypt figcaption', 'nau.crypt.caption');
  text('.nau-artifact--ohmu figcaption', 'nau.crypt.ohmuCaption');
  aria('.nau-beacon', 'nau.crypt.beacon');
  text('.nau-beacon__label', 'nau.crypt.seed');
  text('#nau-plot .nau-overline', 'nau.plot.overline');
  html('#nau-plot .nau-title', 'nau.plot.title');
  text('#nau-plot .nau-lead', 'nau.plot.lead');
  text('#nau-people .nau-overline', 'nau.people.overline');
  html('#nau-people .nau-title', 'nau.people.title');
  text('#nau-people .nau-lead', 'nau.people.lead');
  text('#nau-music .nau-overline', 'nau.music.overline');
  html('#nau-music .nau-title', 'nau.music.title');
  text('#nau-music .nau-lead', 'nau.music.lead');
  text('#nau-archive .nau-overline', 'nau.archive.overline');
  html('#nau-archive .nau-title', 'nau.archive.title');
  text('.nau-credits summary span', 'nau.archive.credits');
  text('[data-nau-cta-label]', 'nau.cta.enter');
  text('[data-nau-top-label]', 'nau.cta.back');

  const tocToggle = route.querySelector('[data-nau-toc-toggle]');
  const toc = route.querySelector('[data-nau-toc]');
  const tocOpen = tocToggle?.getAttribute('aria-expanded') === 'true';
  if (tocToggle) {
    tocToggle.setAttribute('aria-label', t(tocOpen ? 'nau.toc.close' : 'nau.toc.open'));
    const label = tocToggle.querySelector('span');
    if (label) label.textContent = t('nau.toc.title');
  }
  if (toc) toc.setAttribute('aria-label', t('nau.toc.nav'));
  const kicker = route.querySelector('.nau-radar-panel__head span');
  const title = route.querySelector('.nau-radar-panel__head strong');
  const hint = route.querySelector('.nau-radar-panel__head small');
  if (kicker) kicker.textContent = t('nau.toc.kicker');
  if (title) title.textContent = t('nau.toc.title');
  if (hint) hint.textContent = t('nau.toc.hint');
  route.querySelectorAll('[data-nau-toc-key] .nau-radar__label').forEach((el) => {
    const key = el.closest('[data-nau-toc-key]').dataset.nauTocKey;
    el.textContent = t(`nau.toc.${key}`);
  });

  const corners = {
    'top-left': 'nau.trailer.resize.topLeft',
    'top-right': 'nau.trailer.resize.topRight',
    'bottom-left': 'nau.trailer.resize.bottomLeft',
    'bottom-right': 'nau.trailer.resize.bottomRight',
  };
  route.querySelectorAll('[data-nau-trailer-handle]').forEach((handle) => {
    handle.setAttribute('aria-label', t(corners[handle.dataset.nauTrailerHandle]));
  });
  const people = route.querySelector('[data-nau-portraits]');
  if (people) people.setAttribute('aria-label', lang === 'ru' ? 'Люди и существа долины' : 'People and creatures of the valley');
  const lightbox = document.querySelector('#film-lightbox');
  if (lightbox) {
    lightbox.setAttribute('aria-label', t('nau.lightbox.label'));
    lightbox.querySelector('.lightbox-close')?.setAttribute('aria-label', t('nau.lightbox.close'));
    lightbox.querySelector('.lightbox-prev')?.setAttribute('aria-label', t('nau.lightbox.prev'));
    lightbox.querySelector('.lightbox-next')?.setAttribute('aria-label', t('nau.lightbox.next'));
  }
}

function mountToc(route) {
  const body = document.body;
  const nav = route.querySelector('[data-nau-toc]');
  const toggle = route.querySelector('[data-nau-toc-toggle]');
  const backdrop = route.querySelector('[data-nau-toc-backdrop]');
  if (!nav || !toggle || !backdrop) return { destroy() {} };

  const links = [...nav.querySelectorAll('[data-nau-toc-link]')];
  let open = false;
  let focusTimer = 0;

  const setOpen = (next, restoreFocus = true) => {
    open = next;
    nav.classList.toggle('is-open', open);
    body.classList.toggle('nau-toc-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', t(open ? 'nau.toc.close' : 'nau.toc.open'));
    backdrop.hidden = !open;
    clearTimeout(focusTimer);
    if (open) focusTimer = setTimeout(() => {
      if (open) (nav.querySelector('[aria-current="location"]') || links[0])?.focus({ preventScroll: true });
    }, 180);
    else if (restoreFocus) toggle.focus();
  };
  const onToggle = () => setOpen(!open);
  const onBackdrop = () => setOpen(false);
  const onEscape = (event) => {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    }
  };
  const onLink = () => setOpen(false, false);
  const onKey = (event) => {
    if (!open || event.key !== 'Tab') return;
    const first = links[0];
    const last = links[links.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };
  const setActive = (id) => {
    const activeKey = links.find((link) => link.getAttribute('href') === `#${id}`)?.dataset.nauTocKey;
    links.forEach((link) => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    route.querySelectorAll('[data-nau-radar-dot]').forEach((dot) => {
      dot.classList.toggle('is-active', dot.dataset.nauRadarDot === activeKey);
    });
  };

  toggle.addEventListener('click', onToggle);
  backdrop.addEventListener('click', onBackdrop);
  document.addEventListener('keydown', onEscape);
  nav.addEventListener('keydown', onKey);
  links.forEach((link) => link.addEventListener('click', onLink));

  const sections = links.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  const updateActive = () => {
    const trigger = window.innerHeight * 0.35;
    const current = sections.find((section) => {
      const rect = section.getBoundingClientRect();
      return rect.top <= trigger && rect.bottom > trigger;
    }) || sections.find((section) => {
      const rect = section.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight;
    });
    if (current) setActive(current.id);
  };
  const activeObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver(updateActive, { rootMargin: '-22% 0px -58% 0px', threshold: 0 }) : null;
  sections.forEach((section) => activeObserver?.observe(section));
  updateActive();

  return {
    destroy() {
      clearTimeout(focusTimer);
      activeObserver?.disconnect();
      toggle.removeEventListener('click', onToggle);
      backdrop.removeEventListener('click', onBackdrop);
      document.removeEventListener('keydown', onEscape);
      nav.removeEventListener('keydown', onKey);
      links.forEach((link) => link.removeEventListener('click', onLink));
      delete body.dataset.nauTocVisible;
      body.classList.remove('nau-toc-open');
    },
  };
}

function bindPeopleKeyboard(people, mediaQuery) {
  if (!people) return { destroy() {} };
  const onKey = (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const behavior = mediaQuery.matches ? 'auto' : 'smooth';
    if (event.key === 'Home' || event.key === 'End') {
      people.scrollTo({ left: event.key === 'Home' ? 0 : people.scrollWidth, behavior });
      return;
    }
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    people.scrollBy({ left: direction * Math.max(220, Math.round(people.clientWidth * 0.72)), behavior });
  };
  people.addEventListener('keydown', onKey);
  return { destroy() { people.removeEventListener('keydown', onKey); } };
}

function bindGalleryAccessibility(route) {
  const gallery = route.querySelector('#film-gallery');
  if (!gallery) return { refresh() {}, destroy() {} };
  const refresh = () => {
    gallery.querySelectorAll('.film-gallery-item').forEach((figure) => {
      const img = figure.querySelector('img');
      const caption = figure.querySelector('figcaption');
      figure.tabIndex = 0;
      figure.setAttribute('role', 'button');
      figure.setAttribute('aria-haspopup', 'dialog');
      figure.setAttribute('aria-label', caption?.textContent || img?.alt || t('nau.gallery.open'));
    });
  };
  const onKey = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const figure = event.target.closest('.film-gallery-item');
    if (!figure) return;
    event.preventDefault();
    figure.querySelector('img')?.click();
  };
  refresh();
  const observer = new MutationObserver(refresh);
  observer.observe(gallery, { childList: true, subtree: true });
  gallery.addEventListener('keydown', onKey);
  return {
    refresh,
    destroy() {
      observer.disconnect();
      gallery.removeEventListener('keydown', onKey);
    },
  };
}

function bindLightboxFocus() {
  const lightbox = document.querySelector('#film-lightbox');
  if (!lightbox) return { destroy() {} };
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  const onKey = (event) => {
    if (lightbox.hidden || event.key !== 'Tab') return;
    const focusable = [...lightbox.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])')]
      .filter((el) => !el.disabled && el.getClientRects().length);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };
  document.addEventListener('keydown', onKey);
  return { destroy() { document.removeEventListener('keydown', onKey); } };
}

function mountTrailerResizer(route) {
  const bay = route.querySelector('[data-nau-trailer-bay]');
  const resizer = route.querySelector('[data-nau-trailer-resizer]');
  const handles = [...route.querySelectorAll('[data-nau-trailer-handle]')];
  if (!bay || !resizer || !handles.length) return { dragging: false, width: 0, destroy() {} };

  const storageKey = 'nausicaa-trailer-width';
  const desktop = window.matchMedia('(min-width: 1000px)');
  let dragging = false;
  let activeHandle = null;
  let corner = 'bottom-right';
  let startX = 0;
  let startY = 0;
  let startWidth = 0;

  const isDesktop = () => desktop.matches && handles.some((handle) => getComputedStyle(handle).display !== 'none');
  const limits = () => {
    const max = Math.max(1, Math.floor(bay.getBoundingClientRect().width));
    return { min: Math.min(480, max), max };
  };
  const applyWidth = (value, persist = false) => {
    const { min, max } = limits();
    const width = Math.round(Math.max(min, Math.min(max, value)));
    resizer.style.width = `${width}px`;
    resizer.dataset.width = String(width);
    if (persist) {
      try { localStorage.setItem(storageKey, String(width)); } catch (e) { /* private mode */ }
    }
    return width;
  };
  const restore = () => {
    if (!isDesktop()) {
      resizer.style.removeProperty('width');
      delete resizer.dataset.width;
      return;
    }
    let stored = 0;
    try { stored = Number(localStorage.getItem(storageKey)); } catch (e) { /* private mode */ }
    const { max } = limits();
    applyWidth(Number.isFinite(stored) && stored > 0 ? stored : Math.min(max, 960));
  };
  const detach = () => {
    if (activeHandle) {
      activeHandle.removeEventListener('pointermove', onMove);
      activeHandle.removeEventListener('pointerup', onEnd);
      activeHandle.removeEventListener('pointercancel', onEnd);
    }
    window.removeEventListener('pointermove', onMove, true);
    window.removeEventListener('pointerup', onEnd, true);
    window.removeEventListener('pointercancel', onEnd, true);
    activeHandle = null;
  };
  const onMove = (event) => {
    if (!dragging) return;
    event.preventDefault();
    const horizontal = corner.endsWith('left') ? startX - event.clientX : event.clientX - startX;
    const vertical = corner.startsWith('top') ? startY - event.clientY : event.clientY - startY;
    const widthDelta = Math.abs(horizontal) >= Math.abs(vertical * 16 / 9) ? horizontal : vertical * 16 / 9;
    applyWidth(startWidth + widthDelta);
  };
  const onEnd = (event) => {
    if (!dragging) return;
    const handle = activeHandle;
    dragging = false;
    resizer.classList.remove('is-dragging');
    detach();
    try { handle?.releasePointerCapture(event.pointerId); } catch (e) { /* noop */ }
    applyWidth(resizer.getBoundingClientRect().width, true);
  };
  const onDown = (event) => {
    if (!isDesktop() || event.button !== 0) return;
    event.preventDefault();
    activeHandle = event.currentTarget;
    corner = activeHandle.dataset.nauTrailerHandle;
    dragging = true;
    startX = event.clientX;
    startY = event.clientY;
    startWidth = resizer.getBoundingClientRect().width;
    resizer.classList.add('is-dragging');
    try { activeHandle.setPointerCapture(event.pointerId); } catch (e) {
      dragging = false;
      resizer.classList.remove('is-dragging');
      activeHandle = null;
      return;
    }
    activeHandle.addEventListener('pointermove', onMove, { passive: false });
    activeHandle.addEventListener('pointerup', onEnd);
    activeHandle.addEventListener('pointercancel', onEnd);
    window.addEventListener('pointermove', onMove, { capture: true, passive: false });
    window.addEventListener('pointerup', onEnd, true);
    window.addEventListener('pointercancel', onEnd, true);
  };
  const onKey = (event) => {
    if (!isDesktop()) return;
    const { min, max } = limits();
    const current = resizer.getBoundingClientRect().width;
    const next = event.key === 'ArrowLeft' ? current - 24
      : event.key === 'ArrowRight' ? current + 24
        : event.key === 'Home' ? min
          : event.key === 'End' ? max : null;
    if (next === null) return;
    event.preventDefault();
    applyWidth(next, true);
  };

  handles.forEach((handle) => {
    handle.addEventListener('pointerdown', onDown);
    handle.addEventListener('keydown', onKey);
    handle.addEventListener('lostpointercapture', onEnd);
  });
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (!dragging) restore(); }) : null;
  observer?.observe(bay);
  desktop.addEventListener?.('change', restore);
  restore();

  return {
    get dragging() { return dragging; },
    get width() { return Math.round(resizer.getBoundingClientRect().width); },
    destroy() {
      observer?.disconnect();
      desktop.removeEventListener?.('change', restore);
      handles.forEach((handle) => {
        handle.removeEventListener('pointerdown', onDown);
        handle.removeEventListener('keydown', onKey);
        handle.removeEventListener('lostpointercapture', onEnd);
      });
      detach();
      resizer.classList.remove('is-dragging');
      resizer.style.removeProperty('width');
      delete resizer.dataset.width;
    },
  };
}

export async function mount(ctx) {
  const { root, route, film, settings } = ctx;
  if (!route) throw new Error('Nausicaa route template is missing');
  const body = document.body;
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lightbox = document.querySelector('#film-lightbox');
  const lightboxParent = lightbox?.parentElement;
  const lightboxNext = lightbox?.nextSibling;
  if (lightbox) document.body.append(lightbox);

  let effects = settings.get().effects;
  let motionEnabled = !mediaQuery.matches && effects !== 'off';
  let animationContext = null;
  let activeEvent = null;
  let heroVisible = true;

  const forest = route.querySelector('#nau-forest');
  const people = route.querySelector('[data-nau-portraits]');
  const othersButton = route.querySelector('[data-nau-others]');
  const returnButton = route.querySelector('[data-nau-top]');
  const sporesHost = route.querySelector('[data-nau-spores]');
  const heroContent = root.querySelector('.film-hero-content');
  heroContent?.classList.add('nau-glass-plate', 'nau-glass-plate--light');
  const nav = document.querySelector('.site-header');
  const updateNavHeight = () => {
    if (nav) document.documentElement.style.setProperty('--nau-nav-height', `${Math.ceil(nav.getBoundingClientRect().height)}px`);
  };
  updateNavHeight();
  const navObserver = typeof ResizeObserver === 'function' && nav ? new ResizeObserver(updateNavHeight) : null;
  navObserver?.observe(nav);
  const heroArt = makeHeroArt(root);
  const heroActions = makeHeroCta(route);
  const restoreSections = moveSections(route);
  const spores = makeSpores();
  sporesHost?.append(...spores);
  renderPeople(people, film, getLang());
  applyNausicaaCopy(route, getLang());
  const toc = mountToc(route);
  const peopleKeyboard = bindPeopleKeyboard(people, mediaQuery);
  const galleryA11y = bindGalleryAccessibility(route);
  const lightboxFocus = bindLightboxFocus();
  const trailerResizer = mountTrailerResizer(route);
  const beacon = route.querySelector('.nau-beacon');
  const beaconCore = beacon?.querySelector('.nau-beacon__core');
  const radio = route.querySelector('.nau-audio');

  body.classList.add('nau-room');
  body.dataset.nauMotion = motionEnabled ? 'on' : 'off';
  root.classList.add('nau-hero');

  const setOthersOpen = (open, lang = getLang()) => {
    if (!othersButton || !people) return;
    people.classList.toggle('is-expanded', open);
    othersButton.setAttribute('aria-expanded', String(open));
    const label = othersButton.querySelector('[data-nau-others-label]');
    if (label) label.textContent = open ? (lang === 'ru' ? 'Свернуть' : 'Close') : (lang === 'ru' ? 'Остальные' : 'Others');
  };

  let audioStateObserver = null;
  const bindAudio = () => {
    const player = document.querySelector('film-audio-player:not([compact])');
    audioStateObserver?.disconnect();
    audioStateObserver = null;
    if (!player) return;
    if (player.audio && player.audio.preload !== 'none') player.audio.preload = 'none';
    const arrow = player.querySelector('.fap-arrow');
    if (arrow) {
      const open = player.classList.contains('fap-open');
      arrow.setAttribute('aria-label', t(open ? 'nau.audio.hideTracks' : 'nau.audio.showTracks'));
      arrow.setAttribute('aria-expanded', String(open));
      audioStateObserver = new MutationObserver(bindAudio);
      audioStateObserver.observe(player, { attributes: true, attributeFilter: ['class'] });
    }
  };
  bindAudio();
  const audioObserver = new MutationObserver(() => bindAudio());
  audioObserver.observe(document.body, { childList: true, subtree: true });
  const radioObserver = typeof IntersectionObserver === 'function' && radio ? new IntersectionObserver(([entry]) => {
    const headerHeight = nav ? Math.ceil(nav.getBoundingClientRect().height) : 69;
    const rect = entry.boundingClientRect;
    body.classList.toggle('nau-radio-away', rect.bottom < 0 || rect.top > window.innerHeight);
    body.classList.toggle('nau-radio-above', rect.bottom >= 0 && rect.top < headerHeight + 12);
  }, { threshold: 0 }) : null;
  radioObserver?.observe(radio);

  const finishEvent = () => {
    activeEvent = null;
    if (beacon) {
      beacon.setAttribute('aria-pressed', 'false');
      if (window.gsap) window.gsap.set(beacon, { scale: 1 });
    }
  };

  const stopEvent = () => {
    activeEvent?.timeline?.kill();
    activeEvent = null;
    if (beacon && window.gsap) window.gsap.set(beacon, { scale: 1 });
  };

  const pulseBeacon = () => {
    if (!motionEnabled || !window.gsap) {
      if (beacon) beacon.setAttribute('aria-pressed', beacon.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      return;
    }
    stopEvent();
    if (!beacon || !beaconCore) return;
    beacon.setAttribute('aria-pressed', 'true');
    const timeline = window.gsap.timeline({ onComplete: finishEvent });
    activeEvent = { type: 'beacon', timeline };
    timeline.fromTo(beacon, { scale: 1 }, { scale: 1.1, duration: 0.24, yoyo: true, repeat: 1, ease: 'power2.out' }, 0);
    timeline.fromTo(beaconCore, { scale: 0.8, opacity: 0.55 }, { scale: 1.8, opacity: 1, duration: 0.5, yoyo: true, repeat: 1, ease: 'power2.out' }, 0);
  };

  const destroyAnimations = () => {
    animationContext?.revert();
    animationContext = null;
    window.ScrollTrigger?.getAll?.().forEach((trigger) => {
      if (String(trigger.vars.id || '').startsWith('nau-')) trigger.kill();
    });
    root.classList.remove('is-active');
  };

  const buildAnimations = () => {
    destroyAnimations();
  };

  const visibilityObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => entries.forEach((entry) => {
      entry.target.classList.toggle('is-near', entry.isIntersecting);
      if (entry.target === root) heroVisible = entry.isIntersecting;
      const chapterNear = Boolean(route.querySelector('.nau-chapter.is-near'));
      body.dataset.nauVisible = String(Boolean(heroVisible || chapterNear));
    }), { threshold: 0 })
    : null;
  visibilityObserver?.observe(root);
  route.querySelectorAll('.nau-chapter').forEach((chapter) => visibilityObserver?.observe(chapter));

  const onVisibility = () => {
    if (document.hidden) activeEvent?.timeline?.pause();
    else activeEvent?.timeline?.resume();
  };

  const updateContent = (nextFilm, lang = getLang()) => {
    renderPeople(people, nextFilm || film, lang);
    applyNausicaaCopy(route, lang);
    galleryA11y.refresh();
    bindAudio();
    setOthersOpen(othersButton?.getAttribute('aria-expanded') === 'true', lang);
    if (heroActions) heroActions.querySelector('[data-nau-cta-label]').textContent = lang === 'ru' ? 'Войти в долину' : 'Enter the valley';
    if (returnButton) returnButton.querySelector('[data-nau-top-label]').textContent = lang === 'ru' ? 'К началу долины' : 'Back to the valley';
    if (beacon) beacon.setAttribute('aria-label', lang === 'ru' ? 'Разбудить семя' : 'Wake the seed');
  };

  const onResize = () => window.ScrollTrigger?.refresh();
  const onMotionPreference = () => setEffects(effects);

  function setEffects(next) {
    effects = next;
    motionEnabled = !mediaQuery.matches && effects !== 'off';
    body.dataset.nauMotion = motionEnabled ? 'on' : 'off';
    stopEvent();
    destroyAnimations();
    if (motionEnabled) buildAnimations();
  }

  const onOthersToggle = () => setOthersOpen(!people?.classList.contains('is-expanded'), getLang());
  const onReturn = () => root.scrollIntoView({
    behavior: mediaQuery.matches ? 'auto' : 'smooth',
    block: 'start',
  });
  beacon?.addEventListener('click', pulseBeacon);
  othersButton?.addEventListener('click', onOthersToggle);
  returnButton?.addEventListener('click', onReturn);
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  mediaQuery.addEventListener?.('change', onMotionPreference);
  const unsubscribeSettings = settings.subscribe((next) => setEffects(next.effects));

  window.__nausicaaStats = () => {
    const triggers = window.ScrollTrigger?.getAll?.().filter((trigger) => String(trigger.vars.id || '').startsWith('nau-')) || [];
    return {
      rafLoops: motionEnabled ? 1 : 0,
      ambientRaf: 0,
      activeEvents: activeEvent ? 1 : 0,
      textPins: triggers.filter((trigger) => trigger.vars.pin).length,
      portraitPins: triggers.filter((trigger) => trigger.vars.pin).length,
      scrubTriggers: triggers.filter((trigger) => trigger.vars.scrub).length,
      canvas: document.querySelectorAll('canvas').length,
      persons: document.querySelectorAll('.nau-person').length,
      pngPersons: document.querySelectorAll('.nau-person img[src$=".png"]').length,
      othersOpen: Boolean(people?.classList.contains('is-expanded')),
      rosterSlots: document.querySelectorAll('.nau-person__monogram').length,
      artifacts: document.querySelectorAll('.nau-artifact').length,
      floatingOhmu: document.querySelectorAll('.nau-ohmu-fly').length,
      trailerPoster: document.querySelectorAll('.nau-screen__poster').length,
      trailerWidth: trailerResizer.width,
      trailerDragging: trailerResizer.dragging,
      tocLinks: document.querySelectorAll('[data-nau-toc-link]').length,
      tocOpen: Boolean(document.querySelector('[data-nau-toc]')?.classList.contains('is-open')),
      navPosition: getComputedStyle(document.querySelector('.site-header')).position,
      navHeight: Math.ceil(document.querySelector('.site-header').getBoundingClientRect().height),
      audioPlayers: document.querySelectorAll('film-audio-player').length,
      audioWidget: Boolean(document.querySelector('film-audio-player:not([compact])')) && CSS.supports('position-anchor', '--nau-radio'),
      width: document.documentElement.scrollWidth,
    };
  };

  return {
    updateContent,
    onEffects: setEffects,
    resize() { window.ScrollTrigger?.refresh(); },
    unmount() {
      stopEvent();
      trailerResizer.destroy();
      toc.destroy();
      peopleKeyboard.destroy();
      galleryA11y.destroy();
      lightboxFocus.destroy();
      destroyAnimations();
      visibilityObserver?.disconnect();
      navObserver?.disconnect();
      radioObserver?.disconnect();
      body.classList.remove('nau-radio-above');
      body.classList.remove('nau-radio-away');
      document.documentElement.style.removeProperty('--nau-nav-height');
      audioObserver.disconnect();
      audioStateObserver?.disconnect();
      unsubscribeSettings?.();
      beacon?.removeEventListener('click', pulseBeacon);
      othersButton?.removeEventListener('click', onOthersToggle);
      returnButton?.removeEventListener('click', onReturn);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      mediaQuery.removeEventListener?.('change', onMotionPreference);
      heroContent?.classList.remove('nau-glass-plate', 'nau-glass-plate--light');
      heroArt.remove();
      heroActions?.remove();
      restoreSections();
      if (lightbox && lightboxParent) {
        if (lightboxNext?.parentNode === lightboxParent) lightboxParent.insertBefore(lightbox, lightboxNext);
        else lightboxParent.append(lightbox);
      }
      root.classList.remove('nau-hero', 'is-active');
      body.classList.remove('nau-room');
      delete body.dataset.nauMotion;
      delete body.dataset.nauVisible;
      delete window.__nausicaaStats;
    },
  };
}
