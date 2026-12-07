import { getLang } from '../i18n.js';

const LOCATIONS = [
  { id: 'sky', target: 'film-hero', ru: 'Небо', en: 'Sky' },
  { id: 'island', target: 'lap-island', ru: 'Остров', en: 'Island', titleRu: 'Остров над облаками', titleEn: 'The island above the clouds', copyRu: 'Мы достигли острова. Ветер стих, но сад ещё молчит.', copyEn: 'We reached the island. The wind fell silent, but the garden is still asleep.' },
  { id: 'garden', target: 'lap-garden', ru: 'Сад', en: 'Garden', titleRu: 'Сад среди руин', titleEn: 'Garden among the ruins', copyRu: 'Тишина древнего сада хранит следы тех, кто жил здесь до нас.', copyEn: 'The stillness of the ancient garden keeps traces of those who lived here before us.' },
  { id: 'tower', target: 'lap-tower', ru: 'Башня', en: 'Tower', titleRu: 'Механизмы и память', titleEn: 'Mechanisms and memory', copyRu: 'Башня хранит механизмы и свет. Остров ждёт.', copyEn: 'The tower keeps its mechanisms and light. The island waits.' },
  { id: 'music', target: 'lap-music', ru: 'Борт', en: 'Airship', titleRu: 'Музыка на борту', titleEn: 'Music aboard the airship', copyRu: 'Голос неба — найденная запись путешествия.', copyEn: 'A voice from the sky, found in the flight log.' },
  { id: 'archive', target: 'lap-archive', ru: 'Архив', en: 'Archive', titleRu: 'Полевой архив', titleEn: 'Field archive' },
];

const ARCHIVE_LEDGER = [
  { id: 'notes', labelRu: 'Полевые заметки', labelEn: 'Field notes', copyRu: 'Маршрут собран по дням: небо, остров, сад, башня и борт.', copyEn: 'The route is logged by day: sky, island, garden, tower and airship.' },
  { id: 'scheme', labelRu: 'Схема острова', labelEn: 'Island scheme', copyRu: 'Контур Лапуты и точки посадки отмечены на бортовой карте.', copyEn: 'Laputa’s outline and landing points are marked on the flight chart.' },
  { id: 'mechanisms', labelRu: 'Отчёт о механизмах', labelEn: 'Mechanism report', copyRu: 'Кристалл, башня и сад отвечают на один сигнал.', copyEn: 'The crystal, tower and garden answer a single signal.' },
  { id: 'music', labelRu: 'Запись музыки', labelEn: 'Music record', copyRu: 'Главная тема экспедиции хранится в бортовом радио.', copyEn: 'The expedition’s main theme is kept in the airship radio.' },
  { id: 'photos', labelRu: 'Фотоальбом', labelEn: 'Photo album', copyRu: 'Кадры сада, руин и неба собраны в поле альбома.', copyEn: 'Frames of the garden, ruins and sky are gathered in the field album.' },
];

const DAY_LABELS = {
  island: { ru: 'День 2 · остров', en: 'Day 2 · island' },
  garden: { ru: 'День 3 · сад', en: 'Day 3 · garden' },
  crew: { ru: 'Экспедиция · люди', en: 'Expedition · people' },
  tower: { ru: 'День 4 · башня', en: 'Day 4 · tower' },
  music: { ru: 'День 5 · борт', en: 'Day 5 · airship' },
};

const PRIMARY_CREW_IDS = ['pazu', 'sheeta', 'muska', 'dola'];

const PRISM_COPY = {
  ru: {
    label: 'призма',
    aria: 'Повернуть призму',
    hint: 'потяни призму',
    targets: ['механизм', 'сад', 'небо'],
    complete: 'луч собран',
    reset: 'сбросить',
  },
  en: {
    label: 'prism',
    aria: 'Turn the prism',
    hint: 'drag the prism',
    targets: ['mechanism', 'garden', 'sky'],
    complete: 'beam aligned',
    reset: 'reset',
  },
};

const PRISM_TARGETS = [0, 120, 240];

async function loadLaputaCharacters() {
  try {
    const response = await fetch('data/laputa-characters.json');
    if (!response.ok) throw new Error(`laputa-characters.json ${response.status}`);
    const data = await response.json();
    return Array.isArray(data.characters) ? data.characters : [];
  } catch (error) {
    console.warn('Laputa character chronicle unavailable: data/laputa-characters.json');
    return [];
  }
}

function makeHeroLink(root) {
  const host = root.querySelector('.lap-hero__plate') || root.querySelector('.film-hero-content');
  if (!host) return null;
  const footer = host.querySelector('.lap-hero__footer');
  const link = footer?.querySelector('.lap-cta');
  if (!footer || !link) return null;
  link.addEventListener('click', () => {
    document.getElementById('lap-island')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  });
  return footer;
}

function makeChart(route, getMotion) {
  const chart = route.querySelector('.lap-chart');
  if (!chart) return { setActive() {}, setLanguage() {}, destroy() {} };
  const panel = chart.querySelector('.lap-chart__panel');
  const toggle = chart.querySelector('.lap-chart__toggle');
  const close = chart.querySelector('.lap-chart__close');
  const buttons = [...chart.querySelectorAll('[data-lap-goto]')];
  const count = chart.querySelector('[data-lap-chart-count]');
  const current = chart.querySelector('[data-lap-chart-current]');
  let currentId = null;

  const setOpen = (open) => {
    chart.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) close.focus({ preventScroll: true });
    else toggle.focus({ preventScroll: true });
  };

  const onToggle = () => setOpen(!chart.classList.contains('is-open'));
  const onClose = () => setOpen(false);
  const onKeyDown = (event) => {
    if (event.key === 'Escape' && chart.classList.contains('is-open')) setOpen(false);
  };
  const onOutside = (event) => {
    if (chart.classList.contains('is-open') && !chart.contains(event.target)) setOpen(false);
  };

  const setActive = (id) => {
    if (currentId === id) return;
    currentId = id;
    let index = -1;
    buttons.forEach((button, i) => {
      const active = button.dataset.lapGoto === id;
      if (active) index = i;
      button.classList.toggle('is-active', active);
      if (active) button.setAttribute('aria-current', 'location');
      else button.removeAttribute('aria-current');
    });
    if (count && index >= 0) {
      count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(buttons.length).padStart(2, '0')}`;
    }
    if (current && index >= 0) {
      current.textContent = (buttons[index].lastChild?.textContent || '').trim();
    }
  };

  const onPoint = (event) => {
    const button = event.currentTarget;
    const id = button.dataset.lapGoto;
    const target = document.getElementById(id);
    if (!target) return;
    const header = document.querySelector('.site-header');
    const offset = (header?.getBoundingClientRect().height || 0) + 14;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: getMotion() ? 'smooth' : 'auto' });
    setActive(id);
    setOpen(false);
  };

  buttons.forEach((button) => button.addEventListener('click', onPoint));
  toggle.addEventListener('click', onToggle);
  close.addEventListener('click', onClose);
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('pointerdown', onOutside);
  setActive('film-hero');

  return {
    setActive,
    setLanguage(lang) {
      chart.setAttribute('aria-label', lang === 'ru' ? 'Бортовой журнал' : 'Flight log');
      toggle.setAttribute('aria-label', lang === 'ru' ? 'Открыть бортовой журнал' : 'Open the flight log');
      close.setAttribute('aria-label', lang === 'ru' ? 'Закрыть журнал' : 'Close the log');
      const heading = chart.querySelector('[data-lap-chart-heading]');
      const subtitle = chart.querySelector('[data-lap-chart-subtitle]');
      if (heading) heading.textContent = lang === 'ru' ? 'Бортовой журнал' : 'Flight log';
      if (subtitle) subtitle.textContent = lang === 'ru' ? 'Лапута · маршрут' : 'Laputa · route';
      buttons.forEach((button) => {
        const location = LOCATIONS.find((item) => item.target === button.dataset.lapGoto);
        if (location) button.lastChild.textContent = location[lang];
      });
      if (current && currentId) {
        const active = buttons.find((button) => button.dataset.lapGoto === currentId);
        if (active) current.textContent = (active.lastChild?.textContent || '').trim();
      }
    },
    destroy() {
      buttons.forEach((button) => button.removeEventListener('click', onPoint));
      toggle.removeEventListener('click', onToggle);
      close.removeEventListener('click', onClose);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onOutside);
    },
  };
}

function moveSections(route) {
  const content = document.getElementById('film-content');
  const original = [...content.children];
  const assignments = {
    island: ['world', 'plot'],
    creation: ['creation'],
    facts: ['facts'],
    music: ['music'],
    trailer: ['trailer'],
    archive: ['inspiration', 'crew', 'themes', 'gallery', 'opinion', 'sources'],
  };
  Object.entries(assignments).forEach(([slotName, ids]) => {
    const slot = route.querySelector('[data-lap-slot="' + slotName + '"]');
    if (!slot) return;
    ids.forEach((id) => {
      const section = document.getElementById(id);
      if (section) slot.append(section);
    });
  });
  return () => content.replaceChildren(...original);
}

function renderCrew(container, characters, lang) {
  if (!container) return;
  const entries = PRIMARY_CREW_IDS.map((id) => characters.find((character) => character.id === id)).filter(Boolean);
  const current = [...container.children];
  const sameSet = current.length === entries.length && current.every((node, index) => node.dataset.characterId === entries[index]?.id);
  if (!sameSet) container.replaceChildren();
  entries.forEach((character, index) => {
    const name = character.name?.[lang] || character.name?.ru || character.id;
    const role = character.role?.[lang] || character.role?.ru || '';
    let figure = container.children[index];
    if (!figure) {
      figure = document.createElement('figure');
      figure.className = 'lap-person';
      figure.dataset.characterId = character.id;
      const link = document.createElement('a');
      link.className = 'lap-person__link';
      link.href = `character.html?id=laputa&character=${encodeURIComponent(character.id)}#${encodeURIComponent(character.id)}`;
      const avatar = document.createElement('div');
      avatar.className = 'lap-person__avatar';
      if (character.image) {
        const image = document.createElement('img');
        image.src = character.image;
        image.alt = name;
        image.width = 128;
        image.height = 176;
        image.loading = 'lazy';
        image.decoding = 'async';
        avatar.append(image);
      } else {
        const monogram = document.createElement('span');
        monogram.className = 'lap-person__monogram';
        monogram.setAttribute('aria-hidden', 'true');
        avatar.append(monogram);
      }
      const caption = document.createElement('figcaption');
      caption.className = 'lap-person__caption';
      const nameEl = document.createElement('span');
      nameEl.className = 'lap-person__name';
      const roleEl = document.createElement('span');
      roleEl.className = 'lap-person__role';
      const more = document.createElement('span');
      more.className = 'lap-person__more';
      more.dataset.lapMore = '';
      caption.append(nameEl, roleEl, more);
      link.append(avatar, caption);
      figure.append(link);
      container.append(figure);
    }
    const link = figure.querySelector('.lap-person__link');
    figure.dataset.portrait = character.image ? 'png' : 'monogram';
    figure.setAttribute('aria-label', [name, role].filter(Boolean).join(', '));
    link.href = `character.html?id=laputa&character=${encodeURIComponent(character.id)}#${encodeURIComponent(character.id)}`;
    link.setAttribute('aria-label', `${[name, role].filter(Boolean).join(', ')}. ${lang === 'ru' ? 'Открыть описание' : 'Open profile'}`);
    figure.querySelector('.lap-person__name').textContent = name;
    figure.querySelector('.lap-person__role').textContent = role;
    figure.querySelector('[data-lap-more]').textContent = lang === 'ru' ? 'Подробнее' : 'Read more';
    const monogram = figure.querySelector('.lap-person__monogram');
    if (monogram) monogram.textContent = name.trim().charAt(0).toUpperCase();
  });
}

function mountTrailerResizer(route) {
  const bay = route.querySelector('[data-lap-trailer-bay]');
  const resizer = route.querySelector('[data-lap-trailer-resizer]');
  const handles = [...route.querySelectorAll('[data-lap-trailer-handle]')];
  const fullscreenButton = route.querySelector('[data-lap-trailer-fullscreen]');
  if (!bay || !resizer || !handles.length) return { dragging: false, width: 0, fullscreen: false, setLanguage() {}, destroy() {} };
  const storageKey = 'laputa-trailer-width';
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
    return { min: Math.min(320, max), max };
  };
  const applyWidth = (value, persist = false) => {
    const { min, max } = limits();
    const width = Math.round(Math.max(min, Math.min(max, value)));
    resizer.style.width = `${width}px`;
    resizer.dataset.width = String(width);
    if (persist) {
      try { localStorage.setItem(storageKey, String(width)); } catch { /* private mode */ }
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
    try { stored = Number(localStorage.getItem(storageKey)); } catch { /* private mode */ }
    const { max } = limits();
    applyWidth(Number.isFinite(stored) && stored > 0 ? stored : max);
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
    try { handle?.releasePointerCapture(event.pointerId); } catch { /* noop */ }
    applyWidth(resizer.getBoundingClientRect().width, true);
  };
  const onDown = (event) => {
    if (!isDesktop() || event.button !== 0) return;
    event.preventDefault();
    activeHandle = event.currentTarget;
    corner = activeHandle.dataset.lapTrailerHandle;
    dragging = true;
    startX = event.clientX;
    startY = event.clientY;
    startWidth = resizer.getBoundingClientRect().width;
    resizer.classList.add('is-dragging');
    try { activeHandle.setPointerCapture(event.pointerId); } catch {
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
    const next = event.key === 'ArrowLeft' ? current - 24 : event.key === 'ArrowRight' ? current + 24 : event.key === 'Home' ? min : event.key === 'End' ? max : null;
    if (next === null) return;
    event.preventDefault();
    applyWidth(next, true);
  };
  const isFullscreen = () => resizer.classList.contains('is-fullscreen-fallback');
  const syncFullscreen = () => {
    const active = isFullscreen();
    fullscreenButton?.setAttribute('aria-pressed', String(active));
    const label = fullscreenButton?.querySelector('[data-lap-fullscreen-label]');
    if (label) label.textContent = getLang() === 'ru' ? (active ? 'Выйти из полного экрана' : 'На весь экран') : (active ? 'Exit fullscreen' : 'Fullscreen');
  };
  const onFullscreen = () => {
    const active = !isFullscreen();
    resizer.classList.toggle('is-fullscreen-fallback', active);
    document.body.classList.toggle('lap-theater', active);
    syncFullscreen();
  };
  const onTheaterKey = (event) => {
    if (event.key === 'Escape' && isFullscreen()) {
      resizer.classList.remove('is-fullscreen-fallback');
      document.body.classList.remove('lap-theater');
      syncFullscreen();
    }
  };
  fullscreenButton?.addEventListener('click', onFullscreen);
  document.addEventListener('keydown', onTheaterKey);
  syncFullscreen();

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
    get fullscreen() { return isFullscreen(); },
    setLanguage() { syncFullscreen(); },
    destroy() {
      observer?.disconnect();
      desktop.removeEventListener?.('change', restore);
      fullscreenButton?.removeEventListener('click', onFullscreen);
      document.removeEventListener('keydown', onTheaterKey);
      document.body.classList.remove('lap-theater');
      handles.forEach((handle) => {
        handle.removeEventListener('pointerdown', onDown);
        handle.removeEventListener('keydown', onKey);
        handle.removeEventListener('lostpointercapture', onEnd);
      });
      detach();
      resizer.classList.remove('is-dragging', 'is-fullscreen-fallback');
      resizer.style.removeProperty('width');
      delete resizer.dataset.width;
    },
  };
}

function bindCrewKeyboard(crew, mediaQuery) {
  if (!crew) return { destroy() {} };
  const onKey = (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const behavior = mediaQuery.matches ? 'auto' : 'smooth';
    if (event.key === 'Home' || event.key === 'End') {
      crew.scrollTo({ left: event.key === 'Home' ? 0 : crew.scrollWidth, behavior });
      return;
    }
    crew.scrollBy({ left: (event.key === 'ArrowRight' ? 1 : -1) * Math.max(240, Math.round(crew.clientWidth * 0.72)), behavior });
  };
  crew.addEventListener('keydown', onKey);
  return { destroy() { crew.removeEventListener('keydown', onKey); } };
}

function makeButtonIcon(button, icon) {
  button.innerHTML = icon;
}

function setupFloatingAudioWidget() {
  const storageKey = 'audio-widget-collapsed';
  let observer = null;
  let host = null;
  let widget = null;
  let row = null;
  let collapsedButton = null;
  let collapseButton = null;
  let collapsed = true;

  const setState = (next, persist = true) => {
    collapsed = Boolean(next);
    widget?.classList.toggle('laputa-collapsible', true);
    widget?.classList.toggle('laputa-collapsed', collapsed);
    collapsedButton?.setAttribute('aria-expanded', String(!collapsed));
    collapseButton?.setAttribute('aria-expanded', String(!collapsed));
    if (persist) {
      try { localStorage.setItem(storageKey, String(collapsed)); } catch { /* storage optional */ }
    }
  };

  const attach = () => {
    if (widget?.isConnected) return true;
    host = document.querySelector('film-audio-player:not([compact])');
    widget = host?.querySelector('.fap-widget');
    row = widget?.querySelector('.fap-row');
    if (!widget || !row) return false;

    collapsedButton = document.createElement('button');
    collapsedButton.type = 'button';
    collapsedButton.className = 'laputa-audio-expand';
    collapsedButton.setAttribute('aria-expanded', 'false');
    collapsedButton.setAttribute('aria-label', 'Развернуть аудиоплеер / Expand audio player');
    makeButtonIcon(collapsedButton, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Zm12-2a7 7 0 0 1 0 10m2-13a11 11 0 0 1 0 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>');

    collapseButton = document.createElement('button');
    collapseButton.type = 'button';
    collapseButton.className = 'laputa-audio-collapse';
    collapseButton.setAttribute('aria-expanded', 'true');
    collapseButton.setAttribute('aria-label', 'Свернуть аудиоплеер / Collapse audio player');
    collapseButton.setAttribute('title', 'Свернуть / Collapse');
    makeButtonIcon(collapseButton, '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 12 5-5 5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>');

    collapsedButton.addEventListener('click', (event) => { event.preventDefault(); event.stopPropagation(); setState(false); });
    collapseButton.addEventListener('click', (event) => { event.preventDefault(); event.stopPropagation(); setState(true); });
    row.append(collapseButton);
    widget.prepend(collapsedButton);

    try {
      const saved = localStorage.getItem(storageKey);
      if (saved !== null) collapsed = saved === 'true';
    } catch { /* storage optional */ }
    setState(collapsed, false);
    return true;
  };

  if (!attach()) {
    observer = new MutationObserver(() => {
      if (attach()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  return {
    getWidget: () => document.querySelector('film-audio-player:not([compact])'),
    destroy() {
      observer?.disconnect();
      collapsedButton?.remove();
      collapseButton?.remove();
      widget?.classList.remove('laputa-collapsible', 'laputa-collapsed');
    },
  };
}

async function mountMusicDrawer(slot, getWidget) {
  if (!slot) return null;
  let tracks = [];
  let mainTrack = null;
  try {
    const response = await fetch('data/audio.json');
    if (!response.ok) throw new Error(`audio.json ${response.status}`);
    const data = await response.json();
    const info = data.films?.laputa;
    tracks = Array.isArray(info?.tracks) ? info.tracks : [];
    mainTrack = tracks.find((track) => track.id === info?.main_track_id) || tracks.find((track) => track.is_main) || tracks[0] || null;
  } catch (error) {
    console.warn('Laputa playlist unavailable: data/audio.json');
  }

  slot.replaceChildren();
  if (!tracks.length || !mainTrack) {
    const placeholder = document.createElement('div');
    placeholder.className = 'laputa-music-empty';
    const message = document.createElement('p');
    const button = document.createElement('button');
    button.type = 'button';
    button.disabled = true;
    placeholder.append(message, button);
    slot.append(placeholder);
    const updateLanguage = (lang) => {
      message.textContent = lang === 'ru' ? 'Плейлист Лапуты готовится.' : 'The Laputa playlist is being prepared.';
      button.textContent = lang === 'ru' ? 'Плейлист готовится' : 'Playlist in preparation';
    };
    updateLanguage(getLang());
    return { destroy() { placeholder.remove(); }, updateLanguage };
  }

  const drawer = document.createElement('div');
  drawer.className = 'laputa-music-drawer';
  drawer.setAttribute('role', 'group');
  const header = document.createElement('div');
  header.className = 'laputa-music-drawer__header';
  const playButton = document.createElement('button');
  playButton.type = 'button';
  playButton.className = 'laputa-music-drawer__play';
  const currentTitle = document.createElement('p');
  currentTitle.className = 'laputa-music-drawer__title';
  const listButton = document.createElement('button');
  listButton.type = 'button';
  listButton.className = 'laputa-music-drawer__toggle';
  listButton.setAttribute('aria-expanded', 'false');
  listButton.setAttribute('aria-controls', 'laputa-track-list');
  const list = document.createElement('ol');
  list.id = 'laputa-track-list';
  list.className = 'laputa-music-drawer__tracks';
  list.hidden = true;
  const progress = document.createElement('div');
  progress.className = 'laputa-music-drawer__progress';
  const elapsed = document.createElement('span');
  const seek = document.createElement('input');
  seek.type = 'range';
  seek.id = 'laputa-track-seek';
  seek.min = '0';
  seek.max = '1000';
  seek.value = '0';
  seek.setAttribute('aria-label', getLang() === 'ru' ? 'Позиция трека' : 'Track position');
  const seekLabel = document.createElement('label');
  seekLabel.className = 'laputa-music-drawer__seek-label';
  seekLabel.htmlFor = 'laputa-track-seek';
  const duration = document.createElement('span');
  progress.append(seekLabel, elapsed, seek, duration);
  header.append(playButton, currentTitle, listButton);
  drawer.append(header, progress, list);
  slot.append(drawer);

  const formatTime = (value) => {
    const seconds = Math.max(0, Math.floor(Number(value) || 0));
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  };
  let seekChanging = false;
  let boundAudio = null;
  let domObserver = null;
  let observedPlayer = null;
  let bodyObserver = null;
  const audioListeners = [];

  const renderTrackList = () => {
    list.replaceChildren();
    tracks.forEach((track) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'laputa-music-drawer__track';
      button.textContent = track.title;
      button.dataset.trackId = track.id;
      button.addEventListener('click', () => {
        const player = getWidget();
        if (!player?.audio) return;
        const wasPlaying = player.state.playing;
        if (player.state.current?.id !== track.id) player.selectTrack(track);
        if (!wasPlaying) player.togglePlay();
        sync();
      });
      item.append(button);
      list.append(item);
    });
  };

  const bindAudio = () => {
    const player = getWidget();
    if (!player) return;
    if (bodyObserver) {
      bodyObserver.disconnect();
      bodyObserver = null;
    }
    if (observedPlayer !== player) {
      domObserver?.disconnect();
      const observer = new MutationObserver(sync);
      observer.observe(player, { childList: true, subtree: true, characterData: true });
      domObserver = observer;
      observedPlayer = player;
    }
    const audioElement = player.audio;
    if (!audioElement || audioElement === boundAudio) return;
    audioListeners.forEach(([type, handler]) => boundAudio?.removeEventListener(type, handler));
    audioListeners.length = 0;
    boundAudio = audioElement;
    ['timeupdate', 'loadedmetadata', 'play', 'pause', 'ended', 'error'].forEach((type) => {
      const handler = sync;
      audioElement.addEventListener(type, handler);
      audioListeners.push([type, handler]);
    });
  };

  const sync = () => {
    const player = getWidget();
    bindAudio();
    if (!player?.audio) {
      playButton.disabled = true;
      currentTitle.textContent = mainTrack.title;
      return;
    }
    const current = player.state.current || mainTrack;
    const playing = player.state.playing && !player.audio.paused;
    playButton.disabled = false;
    playButton.setAttribute('aria-label', playing
      ? (getLang() === 'ru' ? 'Пауза' : 'Pause')
      : (getLang() === 'ru' ? 'Воспроизвести' : 'Play'));
    playButton.setAttribute('aria-pressed', String(playing));
    playButton.innerHTML = playing
      ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4h3v12H6zM12 4h3v12h-3z" fill="currentColor"/></svg>'
      : '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m6 3 11 7-11 7V3Z" fill="currentColor"/></svg>';
    currentTitle.textContent = current.title || mainTrack.title;
    listButton.textContent = getLang() === 'ru' ? 'Треки' : 'Tracks';
    listButton.setAttribute('aria-label', getLang() === 'ru' ? 'Открыть список треков' : 'Open track list');
    seekLabel.textContent = getLang() === 'ru' ? 'Позиция' : 'Position';
    list.querySelectorAll('.laputa-music-drawer__track').forEach((button) => {
      button.classList.toggle('active', button.dataset.trackId === current.id);
      button.setAttribute('aria-current', button.dataset.trackId === current.id ? 'true' : 'false');
    });
    elapsed.textContent = formatTime(player.audio.currentTime);
    duration.textContent = formatTime(player.audio.duration);
    if (!seekChanging && Number.isFinite(player.audio.duration) && player.audio.duration > 0) {
      seek.value = String(Math.round(player.audio.currentTime / player.audio.duration * 1000));
    }
  };

  playButton.addEventListener('click', () => {
    const player = getWidget();
    if (!player?.audio) return;
    if (!player.state.current) player.selectTrack(mainTrack);
    player.togglePlay();
    sync();
  });
  listButton.addEventListener('click', () => {
    list.hidden = !list.hidden;
    listButton.setAttribute('aria-expanded', String(!list.hidden));
  });
  seek.addEventListener('input', () => { seekChanging = true; });
  seek.addEventListener('change', () => {
    const player = getWidget();
    if (player?.audio && Number.isFinite(player.audio.duration)) {
      player.audio.currentTime = Number(seek.value) / 1000 * player.audio.duration;
    }
    seekChanging = false;
    sync();
  });
  renderTrackList();
  sync();
  if (!getWidget()) {
    bodyObserver = new MutationObserver(() => { bindAudio(); sync(); });
    bodyObserver.observe(document.body, { childList: true, subtree: true });
  }

  return {
    destroy() {
      bodyObserver?.disconnect();
      domObserver?.disconnect();
      audioListeners.forEach(([type, handler]) => boundAudio?.removeEventListener(type, handler));
      drawer.remove();
    },
    updateLanguage() { sync(); },
  };
}

export async function mount(ctx) {
  const { root, route, settings } = ctx;
  if (!route) throw new Error('Laputa route template is missing');

  const body = document.body;
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const heroPlate = root.querySelector('.lap-hero__plate');
  const heroTextNodes = ['film-meta', 'film-title', 'film-tagline'].map((id) => document.getElementById(id)).filter(Boolean);
  const originalHeroBackground = root.style.background;
  root.style.removeProperty('background');
  root.querySelector('#film-title')?.removeAttribute('data-reveal');
  const nav = document.querySelector('.site-header');
  const updateNavHeight = () => {
    if (nav) document.documentElement.style.setProperty('--lap-nav-height', `${Math.ceil(nav.getBoundingClientRect().height)}px`);
  };
  updateNavHeight();
  const navObserver = typeof ResizeObserver === 'function' && nav ? new ResizeObserver(updateNavHeight) : null;
  navObserver?.observe(nav);

  const heroLink = makeHeroLink(root);
  const archiveTop = route.querySelector('[data-lap-top]');
  const onArchiveTop = () => root.scrollIntoView({
    behavior: mediaQuery.matches ? 'auto' : 'smooth',
    block: 'start',
  });
  archiveTop?.addEventListener('click', onArchiveTop);

  const musicSlot = document.getElementById('film-music-player');
  const originalMusicChildren = musicSlot ? [...musicSlot.childNodes] : [];
  const restoreSections = moveSections(route);
  const crew = route.querySelector('[data-lap-crew]');
  const locations = [...route.querySelectorAll('[data-lap-location]')];
  const archive = route.querySelector('#lap-archive');
  const trailerResizer = mountTrailerResizer(route);
  const prism = route.querySelector('[data-lap-prism]');
  const prismLabel = route.querySelector('[data-lap-prism-label]');
  const prismRead = route.querySelector('[data-lap-prism-read]');
  const prismReset = route.querySelector('[data-lap-prism-reset]');
  const prismLegend = [...route.querySelectorAll('[data-lap-prism-target]')];
  let prismAngle = 0;
  let prismDragging = false;
  const prismLit = new Set();

  const applyPrismCopy = (lang = getLang()) => {
    const copy = PRISM_COPY[lang] || PRISM_COPY.ru;
    if (prismLabel) prismLabel.textContent = copy.label;
    if (prismRead) prismRead.textContent = prismLit.size === 3 ? copy.complete : copy.hint;
    if (prismReset) prismReset.textContent = copy.reset;
    if (prism) {
      prism.setAttribute('aria-label', copy.aria);
      prism.dataset.complete = String(prismLit.size === 3);
    }
    prismLegend.forEach((item, index) => {
      const name = copy.targets[index] || '';
      item.textContent = name;
      item.classList.toggle('is-lit', prismLit.has(index));
    });
    route.classList.toggle('is-awake', prismLit.size === 3);
    body.classList.toggle('lap-awake', prismLit.size === 3);
  };

  const setPrismAngle = (angle, check = true, lang = getLang()) => {
    if (!prism) return;
    prismAngle = ((Number(angle) % 360) + 360) % 360;
    prism.style.setProperty('--prism-angle', `${prismAngle}deg`);
    prism.setAttribute('aria-valuenow', String(Math.round(prismAngle)));
    if (check) {
      PRISM_TARGETS.forEach((target, index) => {
        if (prismLit.has(index)) return;
        const diff = Math.abs(((prismAngle - target + 540) % 360) - 180);
        if (diff <= 10) prismLit.add(index);
      });
    }
    applyPrismCopy(lang);
  };

  const angleFromPointer = (event) => {
    const rect = prism.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    return (Math.atan2(dx, -dy) * 180) / Math.PI;
  };

  const onPrismDown = (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    prismDragging = true;
    prism.classList.add('is-dragging');
    try { prism.setPointerCapture(event.pointerId); } catch (error) { /* touch */ }
    setPrismAngle(angleFromPointer(event));
  };
  const onPrismMove = (event) => {
    if (!prismDragging) return;
    event.preventDefault();
    setPrismAngle(angleFromPointer(event));
  };
  const onPrismUp = (event) => {
    if (!prismDragging) return;
    prismDragging = false;
    prism.classList.remove('is-dragging');
    try { prism.releasePointerCapture(event.pointerId); } catch (error) { /* already released */ }
  };
  const onPrismKey = (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      setPrismAngle(prismAngle + (event.key === 'ArrowRight' ? 8 : -8));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setPrismAngle(0, false);
    } else if (event.key === 'End') {
      event.preventDefault();
      setPrismAngle(180, false);
    }
  };
  const onPrismReset = () => {
    prismLit.clear();
    setPrismAngle(0, false);
  };

  prism?.addEventListener('pointerdown', onPrismDown);
  prism?.addEventListener('pointermove', onPrismMove);
  prism?.addEventListener('pointerup', onPrismUp);
  prism?.addEventListener('pointercancel', onPrismUp);
  prism?.addEventListener('keydown', onPrismKey);
  prismReset?.addEventListener('click', onPrismReset);
  setPrismAngle(0, false);
  const crewKeyboard = bindCrewKeyboard(crew, mediaQuery);
  const characterData = await loadLaputaCharacters();

  let effects = settings.get().effects;
  let motionEnabled = !mediaQuery.matches && effects !== 'off';
  const chart = makeChart(route, () => motionEnabled);
  let activeEvent = null;

  root.classList.add('laputa-hero');
  route.classList.add('laputa-route');
  body.classList.add('laputa-room');
  body.dataset.lapMotion = motionEnabled ? 'on' : 'off';

  const musicUI = null;
  const floatingAudioUI = setupFloatingAudioWidget();

  const stopEvent = () => {
    activeEvent?.timeline?.kill();
    activeEvent = null;
    route.classList.remove('is-awake');
    body.classList.remove('lap-awake');
  };

  const revealNodes = route.querySelectorAll('[data-lap-reveal]');
  const revealObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.16 }) : null;
  revealNodes.forEach((node) => revealObserver?.observe(node));

  const archiveNodes = archive ? [...archive.querySelectorAll('[data-lap-slot="archive"] > *')] : [];
  const archiveObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-found');
      archiveObserver.unobserve(entry.target);
    });
  }, { threshold: 0.18 }) : null;
  archiveNodes.forEach((node) => archiveObserver?.observe(node));

  const routePoints = [
    { id: 'film-hero', element: root },
    ...locations.map((element) => ({ id: element.id, element })),
    ...(archive ? [{ id: 'lap-archive', element: archive }] : []),
  ];
  const updateActive = () => {
    const trigger = window.innerHeight * 0.35;
    const current = routePoints.find(({ element }) => {
      const rect = element.getBoundingClientRect();
      return rect.top <= trigger && rect.bottom > trigger;
    }) || routePoints.find(({ element }) => {
      const rect = element.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight;
    });
    if (current) chart.setActive(current.id === 'lap-crew' ? 'lap-garden' : current.id);
    body.dataset.lapVisible = String(Boolean(current));
  };
  const activeObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver(updateActive, {
    rootMargin: '-24% 0px -56% 0px',
    threshold: 0,
  }) : null;
  routePoints.forEach(({ element }) => activeObserver?.observe(element));
  updateActive();

  const updateContent = (film, lang = getLang()) => {
    renderCrew(crew, characterData, lang);
    route.querySelectorAll('[data-lap-title]').forEach((heading) => {
      const location = LOCATIONS.find((item) => item.id === heading.dataset.lapTitle);
      const translated = location && location[lang === 'ru' ? 'titleRu' : 'titleEn'];
      if (translated) heading.textContent = translated;
    });
    route.querySelectorAll('[data-lap-day]').forEach((day) => {
      const label = DAY_LABELS[day.dataset.lapDay];
      if (label) day.textContent = lang === 'ru' ? label.ru : label.en;
    });
    route.querySelectorAll('[data-lap-copy]').forEach((copy) => {
      const location = LOCATIONS.find((item) => item.id === copy.dataset.lapCopy);
      const translated = location && location[lang === 'ru' ? 'copyRu' : 'copyEn'];
      if (translated) copy.textContent = translated;
    });
    const crewTitle = route.querySelector('#lap-crew-title');
    if (crewTitle) crewTitle.textContent = lang === 'ru' ? 'Экипаж и свидетели' : 'Crew and witnesses';
    if (crew) crew.setAttribute('aria-label', crewTitle?.textContent || '');
    const crewCopy = route.querySelector('#lap-crew .lap-log__copy');
    if (crewCopy) crewCopy.textContent = lang === 'ru' ? 'Те, кто поднялся в небо рядом с нами.' : 'Those who took to the sky beside us.';
    const codexLink = route.querySelector('[data-lap-codex]');
    if (codexLink) {
      codexLink.textContent = lang === 'ru' ? 'Весь экипаж →' : 'Full crew →';
      const lead = characterData[0];
      if (lead) codexLink.href = `character.html?id=laputa&character=${encodeURIComponent(lead.id)}#${encodeURIComponent(lead.id)}`;
    }
    const archiveCopy = route.querySelector('.lap-archive__head p');
    if (archiveCopy) archiveCopy.textContent = lang === 'ru' ? 'Находки экспедиции: схемы, механизмы, музыка и свидетели полёта.' : 'Expedition finds: diagrams, mechanisms, music and witnesses of flight.';
    route.querySelectorAll('[data-lap-ledger]').forEach((entry) => {
      const item = ARCHIVE_LEDGER.find((record) => record.id === entry.dataset.lapLedger);
      if (!item) return;
      entry.querySelector('[data-lap-ledger-label]').textContent = lang === 'ru' ? item.labelRu : item.labelEn;
      entry.querySelector('[data-lap-ledger-copy]').textContent = lang === 'ru' ? item.copyRu : item.copyEn;
    });
    applyPrismCopy(lang);
    const mapCaption = route.querySelector('[data-lap-map-caption]');
    if (mapCaption) mapCaption.textContent = lang === 'ru' ? 'Схема острова · лист II' : 'Island scheme · sheet II';
    const cornerLabels = {
      'top-left': ['Изменить размер трейлера за левый верхний угол', 'Resize trailer from the top-left corner'],
      'top-right': ['Изменить размер трейлера за правый верхний угол', 'Resize trailer from the top-right corner'],
      'bottom-left': ['Изменить размер трейлера за левый нижний угол', 'Resize trailer from the bottom-left corner'],
      'bottom-right': ['Изменить размер трейлера за правый нижний угол', 'Resize trailer from the bottom-right corner'],
    };
    route.querySelectorAll('[data-lap-trailer-handle]').forEach((handle) => {
      const labels = cornerLabels[handle.dataset.lapTrailerHandle];
      if (labels) handle.setAttribute('aria-label', lang === 'ru' ? labels[0] : labels[1]);
    });
    trailerResizer.setLanguage(lang);
    chart.setLanguage(lang);
    musicUI?.updateLanguage(lang);
    if (heroLink) {
      heroLink.querySelector('.lap-hero__kicker').textContent = lang === 'ru' ? 'Мир фильма' : 'The world of the film';
      heroLink.querySelector('.lap-cta__label').textContent = lang === 'ru' ? 'Продолжить полёт' : 'Continue the flight';
    }
  };

  const onMotionPreference = () => setEffects(effects);
  const onResize = () => updateNavHeight();
  const onVisibility = () => {
    if (document.hidden) activeEvent?.timeline?.pause();
    else activeEvent?.timeline?.resume();
  };

  function setEffects(next) {
    effects = next;
    motionEnabled = !mediaQuery.matches && effects !== 'off';
    body.dataset.lapMotion = motionEnabled ? 'on' : 'off';
    stopEvent();
  }

  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  mediaQuery.addEventListener?.('change', onMotionPreference);
  const unsubscribeSettings = settings.subscribe((next) => setEffects(next.effects));

  window.__laputaStats = () => ({
    rafLoops: motionEnabled ? 1 : 0,
    ambientRaf: 0,
    activeEvents: activeEvent ? 1 : 0,
    cameraRails: 0,
    textRails: 0,
    figureRails: 0,
    scrollLinked: 0,
    trailerWidth: trailerResizer.width,
    trailerDragging: trailerResizer.dragging,
    trailerFullscreen: trailerResizer.fullscreen,
    crew: crew?.children.length || 0,
    crewPng: crew?.querySelectorAll('.lap-person img').length || 0,
    crewMonograms: crew?.querySelectorAll('.lap-person__monogram').length || 0,
    canvas: document.querySelectorAll('canvas').length,
    audioWidgets: document.querySelectorAll('film-audio-player').length,
    audioWidgetCollapsed: document.querySelector('film-audio-player:not([compact]) .fap-widget')?.classList.contains('laputa-collapsed') || false,
    width: document.documentElement.scrollWidth,
  });

  return {
    updateContent,
    onEffects: setEffects,
    resize: onResize,
    unmount() {
      stopEvent();
      trailerResizer.destroy();
      crewKeyboard.destroy();
      chart.destroy();
      revealObserver?.disconnect();
      archiveObserver?.disconnect();
      activeObserver?.disconnect();
      navObserver?.disconnect();
      unsubscribeSettings?.();
      floatingAudioUI.destroy();
      musicUI?.destroy();
      if (musicSlot) musicSlot.replaceChildren(...originalMusicChildren);
      prism?.removeEventListener('pointerdown', onPrismDown);
      prism?.removeEventListener('pointermove', onPrismMove);
      prism?.removeEventListener('pointerup', onPrismUp);
      prism?.removeEventListener('pointercancel', onPrismUp);
      prism?.removeEventListener('keydown', onPrismKey);
      prismReset?.removeEventListener('click', onPrismReset);
      archiveTop?.removeEventListener('click', onArchiveTop);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      mediaQuery.removeEventListener?.('change', onMotionPreference);
      heroLink?.remove();
      if (heroPlate) {
        const heroHost = root.querySelector('.film-hero-content');
        heroTextNodes.forEach((node) => heroHost?.append(node));
        heroPlate.remove();
      }
      root.querySelector('#film-title')?.setAttribute('data-reveal', '');
      restoreSections();
      if (originalHeroBackground) root.style.background = originalHeroBackground;
      else root.style.removeProperty('background');
      root.classList.remove('laputa-hero');
      route.classList.remove('laputa-route');
      body.classList.remove('laputa-room');
      body.classList.remove('lap-awake');
      document.documentElement.style.removeProperty('--lap-nav-height');
      delete body.dataset.lapMotion;
      delete body.dataset.lapVisible;
      delete window.__laputaStats;
    },
  };
}
