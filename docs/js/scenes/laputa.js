import { getLang } from '../i18n.js';

const LOCATIONS = [
  { id: 'sky', target: 'film-hero', ru: 'Небо', en: 'Sky' },
  { id: 'island', target: 'lap-island', ru: 'Остров', en: 'Island', titleRu: 'Остров над облаками', titleEn: 'The island above the clouds' },
  { id: 'garden', target: 'lap-garden', ru: 'Сад', en: 'Garden', titleRu: 'Сад среди руин', titleEn: 'Garden among the ruins' },
  { id: 'tower', target: 'lap-tower', ru: 'Башня', en: 'Tower', titleRu: 'Механизмы и память', titleEn: 'Mechanisms and memory' },
  { id: 'music', target: 'lap-music', ru: 'Борт', en: 'Airship', titleRu: 'Музыка на борту', titleEn: 'Music aboard the airship' },
  { id: 'archive', target: 'lap-archive', titleRu: 'Полевой архив', titleEn: 'Field archive' },
];

const CAMERA_TRIGGER_ID = 'lap-camera-flight';
const randomBetween = (min, max) => min + Math.random() * (max - min);

function makeAirship() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('lap-ship', 'lap-airship-event');
  svg.setAttribute('viewBox', '0 0 180 64');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<path d="M8 34C27 10 126 9 160 29l-14 13c-35 9-95 9-127-1Z"/><path d="m72 26 9-12h26l10 13M82 15v12m22-12v12M55 44v9m73-10v10M48 53h91"/>';
  return svg;
}

function makeHeroLink(root) {
  const host = root.querySelector('.film-hero-content');
  const footer = document.createElement('div');
  footer.className = 'lap-hero__footer';
  const note = document.createElement('span');
  note.className = 'lap-hero__kicker';
  const link = document.createElement('button');
  link.type = 'button';
  link.className = 'lap-cta';
  link.addEventListener('click', () => {
    document.getElementById('lap-island')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  });
  const label = document.createElement('span');
  label.className = 'lap-cta__label';
  const arrow = document.createElement('span');
  arrow.className = 'lap-cta__arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.innerHTML = '<svg viewBox="0 0 20 20"><path d="M10 3v13m-5-5 5 5 5-5"/></svg>';
  link.append(label, arrow);
  footer.append(note, link);
  host.append(footer);
  return footer;
}

function makeHud(route, getMotion) {
  const hud = route.querySelector('.lap-map-hud');
  const panel = hud.querySelector('.lap-map-hud__panel');
  const toggle = hud.querySelector('.lap-map-hud__toggle');
  const close = hud.querySelector('.lap-map-hud__close');
  const shade = hud.querySelector('.lap-map-hud__shade');
  const path = hud.querySelector('.lap-map-hud__route');
  const ship = hud.querySelector('.lap-map-hud__ship');
  const points = [...hud.querySelectorAll('.lap-map-hud__point')];
  const pathLength = path.getTotalLength();
  let currentId = null;

  const applyScale = () => {
    const scale = Math.min(1, (window.innerWidth - 24) / 320, (window.innerHeight - 92) / 420);
    hud.style.setProperty('--map-open-scale', Math.max(0.52, Number(scale.toFixed(3))));
  };
  const setOpen = (open) => {
    hud.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) close.focus({ preventScroll: true });
    else toggle.focus({ preventScroll: true });
  };
  const onToggle = () => setOpen(!hud.classList.contains('is-open'));
  const onClose = () => setOpen(false);
  const onKeyDown = (event) => { if (event.key === 'Escape' && hud.classList.contains('is-open')) setOpen(false); };
  const update = (progress) => {
    const point = path.getPointAtLength(Math.max(0, Math.min(1, progress)) * pathLength);
    ship.style.transform = 'translate3d(' + point.x.toFixed(1) + 'px,' + point.y.toFixed(1) + 'px,0)';
    const index = Math.min(points.length - 1, Math.round(progress * (points.length - 1)));
    if (currentId === LOCATIONS[index].id) return;
    currentId = LOCATIONS[index].id;
    points.forEach((node, pointIndex) => {
      const active = pointIndex === index;
      node.classList.toggle('is-active', active);
      if (active) node.setAttribute('aria-current', 'location');
      else node.removeAttribute('aria-current');
    });
  };
  const onPoint = (event) => {
    const point = event.currentTarget;
    const target = document.getElementById(point.dataset.lapGoto);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: getMotion() ? 'smooth' : 'instant', block: 'start' });
    setOpen(false);
  };
  points.forEach((point) => point.addEventListener('click', onPoint));
  toggle.addEventListener('click', onToggle);
  close.addEventListener('click', onClose);
  shade.addEventListener('click', onClose);
  document.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', applyScale, { passive: true });
  applyScale();

  return {
    update,
    setLanguage(lang) {
      hud.setAttribute('aria-label', lang === 'ru' ? 'Карта полёта' : 'Flight map');
      toggle.setAttribute('aria-label', lang === 'ru' ? 'Открыть карту' : 'Open map');
      close.setAttribute('aria-label', lang === 'ru' ? 'Закрыть карту' : 'Close map');
      hud.querySelector('[data-lap-map-heading]').textContent = lang === 'ru' ? 'Курс экспедиции' : 'Expedition course';
      hud.querySelector('[data-lap-map-subtitle]').textContent = lang === 'ru' ? 'Лапута · небесный архив' : 'Laputa · sky archive';
      points.forEach((point) => {
        const location = LOCATIONS.find((item) => item.target === point.dataset.lapGoto);
        if (!location) return;
        point.setAttribute('aria-label', location[lang]);
        point.querySelector('.lap-map-hud__label').textContent = location[lang];
      });
    },
    destroy() {
      toggle.removeEventListener('click', onToggle);
      close.removeEventListener('click', onClose);
      shade.removeEventListener('click', onClose);
      points.forEach((point) => point.removeEventListener('click', onPoint));
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', applyScale);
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

function renderFigures(container, film, lang) {
  if (!container) return;
  const entries = Array.isArray(film.characters) ? film.characters : [];
  const usableEntries = entries.filter((character) => character.image || /^[a-z0-9-]+$/.test(character.id || ''));
  const current = [...container.children];
  const sameSet = current.length === usableEntries.length
    && current.every((node, index) => node.dataset.characterId === usableEntries[index]?.id);
  if (!sameSet) container.replaceChildren();
  usableEntries.forEach((character, index) => {
    const name = character.name?.[lang] || character.name?.ru || '';
    const role = character.role?.[lang] || character.role?.ru || '';
    const imagePath = character.image || ('img/scenes/portraits/laputa/' + character.id + '.png');
    let figure = container.children[index];
    if (!sameSet) {
      figure = document.createElement('figure');
      figure.className = 'lap-figure';
      figure.dataset.characterId = character.id;
      figure.style.setProperty('--figure-z', [92, 132, 24, 72][index % 4] + 'px');
      figure.setAttribute('aria-label', [name, role].filter(Boolean).join(', '));
      const entrance = document.createElement('div');
      entrance.className = 'lap-figure__entrance';
      entrance.dataset.lapFigureEntry = '';
      const float = document.createElement('div');
      float.className = 'lap-figure__float';
      const image = document.createElement('img');
      image.className = 'lap-figure__image';
      image.dataset.imagePath = imagePath;
      image.width = 220;
      image.height = 280;
      image.loading = 'lazy';
      image.decoding = 'async';
      float.append(image);
      entrance.append(float);
      figure.append(entrance);
      container.append(figure);
    }
    figure.setAttribute('aria-label', [name, role].filter(Boolean).join(', '));
    const image = figure.querySelector('img');
    if (image.dataset.imagePath !== imagePath) {
      image.dataset.imagePath = imagePath;
      image.src = imagePath;
    } else if (!image.hasAttribute('src')) image.src = imagePath;
    image.alt = name;
  });
}

function wrapInscriptionText(route) {
  route.querySelectorAll('.inscription h2, .inscription h3, .inscription p, .inscription li').forEach((element) => {
    if (element.querySelector('.inscription__ink')) return;
    if ([...element.childNodes].some((node) => node.nodeType !== Node.TEXT_NODE)) return;
    const value = element.textContent.trim();
    if (!value) return;
    const ink = document.createElement('span');
    ink.className = 'inscription__ink';
    ink.textContent = value;
    element.replaceChildren(ink);
  });
}

function scheduleEventTimer(callback, motionEnabled, hidden) {
  if (!motionEnabled || hidden) return 0;
  return window.setTimeout(callback, randomBetween(45_000, 75_000));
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
  const oldHeroBackground = root.style.background;
  const oldHeroZIndex = root.style.zIndex;
  const cameraRig = route.querySelector('[data-lap-camera-rig]');
  const camera = route.querySelector('[data-lap-camera]');
  const worlds = [...route.querySelectorAll('[data-lap-world]')];
  const loadedWorlds = new Set();
  const airship = makeAirship();
  const skyWorld = route.querySelector('[data-lap-world="sky"]');
  skyWorld.append(airship);
  const crystal = route.querySelector('.lap-crystal');
  const wave = crystal.querySelector('.lap-crystal__wave');
  const locations = [...route.querySelectorAll('[data-lap-location]')];
  const garden = route.querySelector('#lap-garden');
  const figures = route.querySelector('[data-lap-figures]');
  const heroLink = makeHeroLink(root);
  const archiveTop = route.querySelector('[data-lap-top]');
  const onArchiveTop = () => {
    root.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  };
  archiveTop?.addEventListener('click', onArchiveTop);
  const musicSlot = document.getElementById('film-music-player');
  const originalMusicChildren = musicSlot ? [...musicSlot.childNodes] : [];
  const restoreSections = moveSections(route);
  const hud = makeHud(route, () => motionEnabled);

  let effects = settings.get().effects;
  let motionEnabled = !mediaQuery.matches && effects !== 'off';
  let animationContext = null;
  let figureContext = null;
  let activeEvent = null;
  let eventTimer = 0;
  let quietUntil = 0;
  let pointerReading = false;
  let focusReading = false;
  let crystalCharged = false;
  let heroVisible = true;
  const visibleLocations = new Set();

  root.classList.add('laputa-hero');
  root.style.background = 'transparent';
  root.style.zIndex = 'auto';
  route.classList.add('laputa-route');
  body.classList.add('laputa-room');
  body.dataset.lapMotion = motionEnabled ? 'on' : 'off';
  root.prepend(cameraRig);

  const loadWorld = (index) => {
    const world = worlds[index];
    if (!world || loadedWorlds.has(index)) return;
    world.querySelectorAll('img[data-src]').forEach((image) => {
      image.src = image.dataset.src;
      image.loading = 'eager';
      delete image.dataset.src;
    });
    loadedWorlds.add(index);
  };
  const loadCameraImages = (progress = 0) => {
    const current = Math.min(worlds.length - 1, Math.floor(Math.min(0.999, progress + 0.08) * (worlds.length - 1)));
    loadWorld(current);
    loadWorld(Math.min(worlds.length - 1, current + 1));
  };

  const musicUI = await mountMusicDrawer(musicSlot, () => document.querySelector('film-audio-player:not([compact])'));
  const floatingAudioUI = setupFloatingAudioWidget();

  const stopEvent = () => {
    activeEvent?.timeline?.kill();
    activeEvent = null;
    crystalCharged = false;
    crystal.dataset.charged = 'false';
    crystal.setAttribute('aria-pressed', 'false');
    if (window.gsap) window.gsap.set([airship, crystal, wave], { clearProps: 'transform,opacity,visibility' });
    else {
      airship.style.opacity = '0';
      crystal.style.removeProperty('transform');
      wave.style.opacity = '0';
    }
  };

  const clearEventTimer = () => {
    if (eventTimer) window.clearTimeout(eventTimer);
    eventTimer = 0;
  };

  const scheduleEvent = () => {
    clearEventTimer();
    eventTimer = scheduleEventTimer(trySceneEvent, motionEnabled, document.hidden);
  };

  function finishEvent(timeline) {
    if (activeEvent?.timeline !== timeline) return;
    activeEvent = null;
    crystalCharged = false;
    crystal.dataset.charged = 'false';
    crystal.setAttribute('aria-pressed', 'false');
    scheduleEvent();
  }

  function trySceneEvent() {
    eventTimer = 0;
    if (!motionEnabled || document.hidden || activeEvent || (!heroVisible && visibleLocations.size === 0)) return scheduleEvent();
    if (pointerReading || focusReading || performance.now() < quietUntil) {
      eventTimer = window.setTimeout(trySceneEvent, 5_000);
      return;
    }
    const gsap = window.gsap;
    if (!gsap) return;
    const direction = Math.random() < 0.5 ? 1 : -1;
    const width = Math.max(190, window.innerWidth * 0.18);
    const timeline = gsap.timeline({ onComplete: () => finishEvent(timeline) });
    activeEvent = { type: 'airship', timeline };
    timeline.fromTo(airship, { x: direction > 0 ? -width : window.innerWidth + width, scaleX: direction, opacity: 0 }, {
      x: direction > 0 ? window.innerWidth + width : -width,
      scaleX: direction,
      opacity: 0.76,
      duration: 15,
      ease: 'none',
    }).to(airship, { opacity: 0, duration: 1.2, ease: 'none' });
  }

  function pulseCrystal() {
    if (!motionEnabled || !window.gsap) {
      crystalCharged = !crystalCharged;
      crystal.dataset.charged = String(crystalCharged);
      crystal.setAttribute('aria-pressed', String(crystalCharged));
      return;
    }
    clearEventTimer();
    stopEvent();
    crystalCharged = true;
    crystal.dataset.charged = 'true';
    crystal.setAttribute('aria-pressed', 'true');
    const timeline = window.gsap.timeline({ onComplete: () => finishEvent(timeline) });
    activeEvent = { type: 'crystal', timeline };
    timeline.to(crystal, { scale: 1.12, duration: 0.32, yoyo: true, repeat: 1, ease: 'power2.out' }, 0);
    timeline.fromTo(wave, { scale: 0.12, opacity: 0.82 }, {
      scale: Math.hypot(window.innerWidth, window.innerHeight) / 9,
      opacity: 0,
      duration: 1.05,
      ease: 'power2.out',
    }, 0);
  }

  function destroyAnimations() {
    animationContext?.revert();
    animationContext = null;
    figureContext?.revert();
    figureContext = null;
    window.ScrollTrigger?.getAll?.().forEach((trigger) => {
      if (String(trigger.vars.id || '').startsWith('lap-')) trigger.kill();
    });
  }

  function buildAnimations() {
    destroyAnimations();
    if (!motionEnabled || !window.gsap || !window.ScrollTrigger) {
      body.dataset.lapMotion = 'off';
      return;
    }
    body.dataset.lapMotion = 'on';
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
    const inscriptionNodes = [...route.querySelectorAll('.inscription')];
    animationContext = gsap.context(() => {
      gsap.set(worlds, { autoAlpha: 0 });
      gsap.set(worlds[0], { autoAlpha: 1 });
      gsap.set(crystal, { autoAlpha: 0, scale: 1 });
      gsap.set(airship, { autoAlpha: 0 });

      const heroCopy = root.querySelectorAll('.film-meta, .film-title, .film-tagline, .lap-hero__footer');
      gsap.from(heroCopy, { y: 24, opacity: 0, duration: 1.05, stagger: 0.1, ease: 'power2.out', delay: 0.08 });

      const cameraTimeline = gsap.timeline({
        scrollTrigger: {
          id: CAMERA_TRIGGER_ID,
          trigger: root,
          start: 'top top',
          endTrigger: route.querySelector('#lap-music'),
          end: 'bottom bottom',
          pin: cameraRig,
          pinSpacing: false,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => { hud.update(self.progress); loadCameraImages(self.progress); },
          onRefresh: (self) => { hud.update(self.progress); loadCameraImages(self.progress); },
        },
      });
      const turns = [
        { z: 1200, rotationX: -1.2, rotationY: -3.2 },
        { z: 2400, rotationX: 1.4, rotationY: 2.6 },
        { z: 3600, rotationX: -2.2, rotationY: -2.1 },
        { z: 4800, rotationX: 0, rotationY: 0 },
      ];
      turns.forEach((turn, index) => {
        cameraTimeline.to(camera, { ...turn, duration: 1, ease: 'none' }, index);
        cameraTimeline.to(worlds[index], { autoAlpha: 0, duration: 0.18, ease: 'none' }, index + 0.82);
        cameraTimeline.to(worlds[index + 1], { autoAlpha: 1, duration: 0.18, ease: 'none' }, index + 0.82);
      });
      cameraTimeline.to(crystal, { autoAlpha: 1, duration: 0.12, ease: 'none' }, 2.7);
      cameraTimeline.to(crystal, { autoAlpha: 0, duration: 0.12, ease: 'none' }, 3.22);

      inscriptionNodes.forEach((node, index) => {
        gsap.from(node, {
          opacity: 0,
          duration: 0.72,
          ease: 'power2.out',
          immediateRender: false,
          scrollTrigger: {
            id: 'lap-inscription-' + index,
            trigger: node,
            start: 'top 84%',
            once: true,
          },
        });
      });

    }, root);
    ScrollTrigger.refresh();
  }

  function buildFigureEntrance() {
    if (figureContext) return;
    const entrances = route.querySelectorAll('[data-lap-figure-entry]');
    if (!motionEnabled || !window.gsap || !window.ScrollTrigger || !entrances.length) return;
    figureContext = window.gsap.context(() => {
      window.gsap.fromTo(entrances, { x: (index) => index % 2 ? 54 : -54, y: 42, scale: 0.88, opacity: 0 }, {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 0.92,
        stagger: 0.13,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        immediateRender: false,
        scrollTrigger: {
          id: 'lap-figures-entry',
          trigger: garden,
          start: 'top 72%',
          once: true,
        },
      });
    }, route);
  }

  const onScroll = () => { quietUntil = performance.now() + 900; };
  const onPointerOver = (event) => { pointerReading = Boolean(event.target?.closest?.('.inscription')); };
  const onPointerOut = (event) => { if (!event.relatedTarget?.closest?.('.inscription')) pointerReading = false; };
  const onFocusIn = (event) => { focusReading = Boolean(event.target?.closest?.('.inscription')); };
  const onFocusOut = (event) => { focusReading = Boolean(event.relatedTarget?.closest?.('.inscription')); };
  const onVisibility = () => {
    if (document.hidden) {
      clearEventTimer();
      activeEvent?.timeline?.pause();
      body.dataset.lapVisible = 'false';
    } else {
      activeEvent?.timeline?.resume();
      body.dataset.lapVisible = 'true';
      scheduleEvent();
    }
  };

  const visibilityObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.target === root) heroVisible = entry.isIntersecting;
      else if (entry.isIntersecting) {
        visibleLocations.add(entry.target);
        entry.target.classList.add('is-near');
      } else {
        visibleLocations.delete(entry.target);
        entry.target.classList.remove('is-near');
      }
      body.dataset.lapVisible = String(heroVisible || visibleLocations.size > 0);
    }), { threshold: 0 })
    : null;
  visibilityObserver?.observe(root);
  locations.forEach((location) => visibilityObserver?.observe(location));

  const updateContent = (film, lang = getLang()) => {
    renderFigures(figures, film, lang);
    route.querySelectorAll('[data-lap-title]').forEach((heading) => {
      const location = LOCATIONS.find((item) => item.id === heading.dataset.lapTitle);
      const translated = location && location[lang === 'ru' ? 'titleRu' : 'titleEn'];
      if (translated) heading.textContent = translated;
    });
    const gardenCopy = route.querySelector('[data-lap-copy="garden"] span');
    const musicCopy = route.querySelector('[data-lap-copy="music"] span');
    if (gardenCopy) gardenCopy.textContent = lang === 'ru' ? 'Тишина древнего сада хранит следы тех, кто жил здесь до нас.' : 'The stillness of the ancient garden keeps traces of those who lived here before us.';
    if (musicCopy) musicCopy.textContent = lang === 'ru' ? 'Голос неба — найденная запись путешествия.' : 'A voice from the sky, found in the flight log.';
    wrapInscriptionText(route);
    hud.setLanguage(lang);
    musicUI?.updateLanguage(lang);
    heroLink.querySelector('.lap-hero__kicker').textContent = lang === 'ru' ? 'Мир фильма' : 'The world of the film';
    heroLink.querySelector('.lap-cta__label').textContent = lang === 'ru' ? 'Продолжить полёт' : 'Continue the flight';
    buildFigureEntrance();
  };

  const onMotionPreference = () => setEffects(effects);
  const onResize = () => window.ScrollTrigger?.refresh();

  function setEffects(next) {
    effects = next;
    motionEnabled = !mediaQuery.matches && effects !== 'off';
    body.dataset.lapMotion = motionEnabled ? 'on' : 'off';
    clearEventTimer();
    stopEvent();
    destroyAnimations();
    if (motionEnabled) {
      buildAnimations();
      buildFigureEntrance();
      scheduleEvent();
    }
  }

  crystal.addEventListener('click', pulseCrystal);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('pointerover', onPointerOver, { passive: true });
  document.addEventListener('pointerout', onPointerOut, { passive: true });
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onFocusOut);
  document.addEventListener('visibilitychange', onVisibility);
  mediaQuery.addEventListener?.('change', onMotionPreference);
  const unsubscribeSettings = settings.subscribe((next) => setEffects(next.effects));
  window.__laputaStats = () => {
    const triggers = window.ScrollTrigger?.getAll?.().filter((trigger) => String(trigger.vars.id || '').startsWith('lap-')) || [];
    return {
      rafLoops: motionEnabled && triggers.some((trigger) => trigger.vars.id === CAMERA_TRIGGER_ID && trigger.isActive) ? 1 : 0,
      ambientRaf: 0,
      activeEvents: activeEvent ? 1 : 0,
      cameraPins: triggers.filter((trigger) => trigger.vars.id === 'lap-camera-flight' && trigger.vars.pin).length,
      textPins: triggers.filter((trigger) => String(trigger.vars.id).startsWith('lap-inscription-') && trigger.vars.pin).length,
      figurePins: triggers.filter((trigger) => trigger.vars.id === 'lap-figures-entry' && trigger.vars.pin).length,
      cameraTransform: getComputedStyle(camera).transform,
      canvas: document.querySelectorAll('canvas').length,
      audioWidgets: document.querySelectorAll('film-audio-player').length,
      audioWidgetCollapsed: document.querySelector('film-audio-player:not([compact]) .fap-widget')?.classList.contains('laputa-collapsed') || false,
    };
  };

  return {
    updateContent,
    onEffects: setEffects,
    resize() { window.ScrollTrigger?.refresh(); },
    unmount() {
      clearEventTimer();
      stopEvent();
      destroyAnimations();
      visibilityObserver?.disconnect();
      unsubscribeSettings?.();
      floatingAudioUI.destroy();
      musicUI?.destroy();
      if (musicSlot) musicSlot.replaceChildren(...originalMusicChildren);
      crystal.removeEventListener('click', pulseCrystal);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibility);
      mediaQuery.removeEventListener?.('change', onMotionPreference);
      hud.destroy();
      heroLink.remove();
      cameraRig.remove();
      restoreSections();
      root.classList.remove('laputa-hero');
      root.style.background = oldHeroBackground;
      root.style.zIndex = oldHeroZIndex;
      body.classList.remove('laputa-room');
      delete body.dataset.lapMotion;
      delete body.dataset.lapVisible;
      delete window.__laputaStats;
    },
  };
}
