import { getLang, t } from '../i18n.js';

const ART = 'img/scenes/laputa-bg.webp';
const MAP = 'img/scenes/laputa-map.webp';

const STAGES = [
  { id: 'sky', ru: 'Небо', en: 'Sky', short: 'Небо', href: '#film-hero' },
  { id: 'island', ru: 'Остров', en: 'Island', short: 'Остров', href: '#lap-island', slots: { island: ['world', 'plot'] } },
  { id: 'garden', ru: 'Сад', en: 'Garden', short: 'Сад', href: '#lap-garden', slots: { garden: ['characters'] } },
  { id: 'tower', ru: 'Башня', en: 'Tower', short: 'Башня', href: '#lap-tower', slots: { 'tower-a': ['creation', 'inspiration'], 'tower-b': ['facts', 'themes', 'crew', 'gallery', 'opinion', 'sources'] } },
  { id: 'music', ru: 'Музыка', en: 'Music', short: 'Музыка', href: '#lap-music', slots: { music: ['music', 'trailer'] } },
];

const randomBetween = (min, max) => min + Math.random() * (max - min);
const stageLabel = (stage, lang) => (lang === 'ru' ? stage.ru : stage.en);

function makeAirship() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'lap-airship');
  svg.setAttribute('viewBox', '0 0 140 54');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<path d="M8 28C25 8 91 7 124 25L114 34C83 41 39 41 15 34Z"/><path d="M55 22 62 14h20l8 9M63 15v8m18-8v8M40 38v7m57-7v7M34 45h70"/><path d="m9 28-7-5m7 10-7 4m116-12 12-5m-13 18 13 5"/>';
  return svg;
}

function makeLantern() {
  const lantern = document.createElement('span');
  lantern.className = 'lap-lantern';
  lantern.setAttribute('aria-hidden', 'true');
  return lantern;
}

function setCrystalLabel(button, lang = getLang()) {
  const label = lang === 'ru' ? 'Зажечь кристалл Лапуты' : 'Pulse Laputa’s crystal';
  button.setAttribute('aria-label', label);
  button.title = label;
}

function makeBackdrop(host, id) {
  const layer = document.createElement('div');
  layer.className = `lap-backdrop lap-backdrop--${id}`;
  layer.dataset.lapBackdrop = id;
  layer.setAttribute('aria-hidden', 'true');
  const art = document.createElement('img');
  art.className = 'lap-backdrop__art';
  art.src = ART;
  art.alt = '';
  art.decoding = 'async';
  art.fetchPriority = id === 'sky' ? 'high' : 'low';
  art.addEventListener('error', () => console.warn(`Laputa art missing: ${ART}`), { once: true });
  layer.append(art);
  host.prepend(layer);
  return { layer, art };
}

function makeCompass(route) {
  const nav = document.createElement('nav');
  nav.className = 'lap-compass';
  const rail = document.createElement('div');
  rail.className = 'lap-compass__rail';
  nav.append(rail);
  const items = STAGES.map((stage) => {
    const anchor = document.createElement('a');
    anchor.href = stage.href;
    anchor.dataset.lapGo = stage.id;
    anchor.textContent = stage.short;
    anchor.setAttribute('aria-label', stageLabel(stage, getLang()));
    anchor.addEventListener('click', (event) => {
      const target = document.querySelector(stage.href);
      if (!target) return;
      event.preventDefault();
      history.replaceState(null, '', stage.href);
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
    return anchor;
  });
  items.forEach((anchor, index) => {
    if (index) {
      const gear = document.createElement('span');
      gear.className = 'lap-compass__gear';
      gear.setAttribute('aria-hidden', 'true');
      rail.append(gear);
    }
    rail.append(anchor);
  });
  route.prepend(nav);
  const update = (lang) => {
    nav.setAttribute('aria-label', lang === 'ru' ? 'Курс экспедиции' : 'Expedition course');
    items.forEach((anchor, index) => anchor.setAttribute('aria-label', stageLabel(STAGES[index], lang)));
  };
  update(getLang());
  return { nav, items, update };
}

function makeCta() {
  const cta = document.createElement('a');
  cta.className = 'lap-cta';
  cta.href = '#lap-island';
  cta.dataset.lapGo = 'island';
  cta.textContent = t('film.world') || (getLang() === 'ru' ? 'Открыть журнал' : 'Open the journal');
  cta.addEventListener('click', (event) => {
    const target = document.getElementById('lap-island');
    if (!target) return;
    event.preventDefault();
    history.replaceState(null, '', '#lap-island');
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  return cta;
}

function makeMapPlate(worldText) {
  if (!worldText || document.querySelector('.lap-map')) return null;
  const figure = document.createElement('figure');
  figure.className = 'lap-map';
  const image = document.createElement('img');
  image.src = MAP;
  image.alt = '';
  image.decoding = 'async';
  image.fetchPriority = 'low';
  image.addEventListener('error', () => console.warn(`Laputa art missing: ${MAP}`), { once: true });
  figure.append(image);
  const note = document.createElement('p');
  note.className = 'lap-map-note';
  worldText.insertAdjacentElement('afterend', figure);
  figure.insertAdjacentElement('afterend', note);
  const update = (lang) => {
    image.alt = lang === 'ru' ? 'Сад и руины Лапуты, вид сверху' : 'Laputa’s garden and ruins from above';
    note.textContent = lang === 'ru'
      ? 'Журнал экспедиции: колонны, водные каналы и природа, вернувшая себе город.'
      : 'Expedition log: columns, water channels, and nature reclaiming the city.';
  };
  update(getLang());
  return { figure, image, note, update };
}

function makeCrystal() {
  const crystal = document.createElement('button');
  crystal.className = 'lap-crystal';
  crystal.type = 'button';
  crystal.setAttribute('aria-pressed', 'false');
  crystal.innerHTML = '<svg viewBox="0 0 72 92" aria-hidden="true"><path d="M36 3 66 26 36 88 6 26 36 3Z"/><path d="M6 26h60M36 3v85M6 26l30 17 30-17M36 43 6 26M36 43l30-17"/></svg><span class="lap-crystal__wave" aria-hidden="true"></span>';
  setCrystalLabel(crystal);
  return crystal;
}

function moveSections(route) {
  const stored = [...document.getElementById('film-content').children];
  STAGES.forEach((stage) => {
    Object.entries(stage.slots || {}).forEach(([slotId, ids]) => {
      const slot = route.querySelector(`[data-lap-slot="${slotId}"]`);
      if (!slot) return;
      ids.forEach((id) => {
        const section = document.getElementById(id);
        if (section) slot.append(section);
      });
    });
  });
  return () => {
    const content = document.getElementById('film-content');
    if (content) content.replaceChildren(...stored);
  };
}

function wrapCopy(host) {
  let changed = 0;
  host.querySelectorAll('h2, h3, p, li, blockquote, strong, .lap-map-note, .theme-pill').forEach((element) => {
    if (element.querySelector('.lap-text')) return;
    if (element.closest('.lap-music-drawer, film-audio-player, .lap-compass')) return;
    if ([...element.childNodes].some((node) => node.nodeType !== Node.TEXT_NODE)) return;
    const text = element.textContent.trim();
    if (!text) return;
    const wrapper = document.createElement('span');
    wrapper.className = 'lap-text';
    wrapper.textContent = text;
    element.replaceChildren(wrapper);
    changed += 1;
  });
  return changed;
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
  seek.min = '0';
  seek.max = '1000';
  seek.value = '0';
  seek.setAttribute('aria-label', getLang() === 'ru' ? 'Позиция трека' : 'Track position');
  const duration = document.createElement('span');
  progress.append(elapsed, seek, duration);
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
  const content = document.getElementById('film-content');
  const musicSlot = document.getElementById('film-music-player');
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const oldHeroBackground = root.style.background;
  const oldMusicChildren = musicSlot ? [...musicSlot.childNodes] : [];

  let effects = settings.get().effects;
  let motionEnabled = !mediaQuery.matches && effects !== 'off';
  let storyReady = false;
  let animationContext = null;
  let textTimer = 0;
  let textObserver = null;
  let contentObserver = null;
  let langObserver = null;
  let stageObserver = null;
  let heroObserver = null;
  let eventTimer = 0;
  let activeEvent = null;
  let readingPointer = false;
  let readingFocus = false;
  let scrollQuietUntil = 0;
  let crystalCharged = false;
  let heroVisible = true;
  const visibleStages = new Set();

  root.classList.add('lap-hero');
  root.style.background = 'transparent';
  body.classList.add('lap-room');
  body.dataset.lapMotion = motionEnabled ? 'on' : 'off';

  const sky = makeBackdrop(root, 'sky');
  const airship = makeAirship();
  const lantern = makeLantern();
  sky.layer.append(lantern, airship);
  const cta = makeCta();
  root.append(cta);

  const compass = makeCompass(route);
  const restoreSections = moveSections(route);
  const stages = STAGES.filter((stage) => stage.id !== 'sky').map((stage) => {
    const element = document.getElementById(`lap-${stage.id}`);
    return { ...stage, element, backdrop: makeBackdrop(element, stage.id) };
  });

  const map = makeMapPlate(document.getElementById('film-world'));
  const crystal = makeCrystal();
  route.querySelector('[data-lap-slot="tower-b"]')?.append(crystal);

  const record = document.createElement('div');
  record.className = 'lap-record';
  record.setAttribute('aria-hidden', 'true');
  document.getElementById('crew')?.append(record);

  const actTwo = document.getElementById('act-2');
  const oldActTwoHidden = actTwo?.hidden;
  if (actTwo) actTwo.hidden = true;

  const musicUI = await mountMusicDrawer(musicSlot, () => document.querySelector('film-audio-player:not([compact])'));
  const floatingAudioUI = setupFloatingAudioWidget();
  await Promise.all([
    sky.art.decode().catch(() => {}),
    ...stages.map(({ backdrop }) => backdrop.art.decode().catch(() => {})),
    map?.image.decode?.().catch(() => Promise.resolve()),
  ]);

  function clearEventTimer() {
    if (eventTimer) window.clearTimeout(eventTimer);
    eventTimer = 0;
  }

  function resetEventVisuals() {
    airship.style.opacity = '0';
    airship.style.transform = 'translate3d(-30vw, 0, 0)';
    lantern.style.opacity = '0.2';
    lantern.style.transform = 'rotate(45deg) scale(1)';
    crystal.style.transform = 'scale(1)';
    const wave = crystal.querySelector('.lap-crystal__wave');
    wave.style.opacity = '0';
    wave.style.transform = 'translate(-50%, -50%) scale(0.1)';
    if (!crystalCharged) crystal.setAttribute('aria-pressed', 'false');
  }

  function destroyAnimations() {
    animationContext?.revert();
    animationContext = null;
    storyReady = false;
    [sky, ...stages.map(({ backdrop }) => backdrop)].forEach(({ layer }) => {
      layer.classList.remove('is-pinned');
      if (layer.parentElement?.classList.contains('pin-spacer')) layer.parentElement.style.removeProperty('z-index');
    });
    root.classList.remove('is-active');
    stages.forEach(({ element }) => element.classList.remove('is-active'));
  }

  function buildAnimations() {
    if (!motionEnabled || content.hidden || !window.gsap || !window.ScrollTrigger) return;
    destroyAnimations();
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    animationContext = gsap.context(() => {
      const layers = [{ id: 'sky', trigger: root, ...sky, duration: Math.round(window.innerHeight * 0.5) },
        ...stages.map(({ id, element, backdrop }) => ({
          id,
          trigger: element,
          ...backdrop,
          duration: Math.max(Math.round(window.innerHeight * 0.45), element.offsetHeight - window.innerHeight),
        }))];

      layers.forEach(({ id, trigger, layer, art, duration }) => {
        gsap.fromTo(art, { scale: 1, yPercent: 0 }, {
          scale: 1.08,
          yPercent: -5,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            id: `lap-bg-${id}`,
            trigger,
            start: 'top top',
            end: () => `+=${Math.max(1, duration)}`,
            pin: layer,
            pinSpacing: false,
            scrub: 0.18,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onToggle: (self) => {
              trigger.classList.toggle('is-active', self.isActive);
              layer.classList.toggle('is-pinned', self.isActive);
              if (layer.parentElement?.classList.contains('pin-spacer')) {
                layer.parentElement.style.zIndex = self.isActive ? '1' : '';
              }
            },
          },
        });
      });

      const copy = [...root.querySelectorAll('.lap-text'), ...route.querySelectorAll('.lap-text')]
        .filter((node) => !node.closest('[hidden]') && !node.closest('.lap-music-drawer, film-audio-player'));
      copy.forEach((node, index) => {
        gsap.fromTo(node, { y: 18, opacity: 0 }, {
          y: 0,
          opacity: 1,
          duration: 0.62,
          delay: Math.min(index % 4, 3) * 0.06,
          ease: 'power2.out',
          immediateRender: false,
          scrollTrigger: {
            id: `lap-text-${index}`,
            trigger: node,
            start: 'top 90%',
            once: true,
            toggleActions: 'play none none reset',
            pin: false,
          },
        });
      });

      route.querySelectorAll('#film-characters .film-character img').forEach((portrait, index) => {
        gsap.fromTo(portrait, { x: 22, y: 10, opacity: 0 }, {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.7,
          delay: index * 0.08,
          ease: 'power2.out',
          immediateRender: false,
          scrollTrigger: {
            id: `lap-portrait-${index}`,
            trigger: portrait,
            start: 'top 90%',
            once: true,
            toggleActions: 'play none none reset',
            pin: false,
          },
        });
      });
    });
    storyReady = true;
    ScrollTrigger.refresh();
  }

  function scheduleCopyUpdate() {
    if (textTimer) window.clearTimeout(textTimer);
    textTimer = window.setTimeout(() => {
      textTimer = 0;
      const changed = wrapCopy(root) + wrapCopy(route);
      if (!content.hidden && motionEnabled && (changed || !storyReady)) buildAnimations();
    }, 40);
  }

  function scheduleEvent(delay = randomBetween(30_000, 90_000)) {
    clearEventTimer();
    if (motionEnabled && !document.hidden) eventTimer = window.setTimeout(trySceneEvent, delay);
  }

  function finishEvent() {
    activeEvent = null;
    crystalCharged = false;
    resetEventVisuals();
    scheduleEvent(randomBetween(30_000, 90_000));
  }

  function trySceneEvent() {
    eventTimer = 0;
    if (!motionEnabled || document.hidden) return;
    if ((!heroVisible && visibleStages.size === 0) || readingPointer || readingFocus || performance.now() < scrollQuietUntil || activeEvent) {
      scheduleEvent(5_000);
      return;
    }
    const gsap = window.gsap;
    if (!gsap) return;
    if (Math.random() < 0.78) {
      const width = Math.min(230, Math.max(120, window.innerWidth * 0.16));
      const direction = Math.random() < 0.5 ? 1 : -1;
      const timeline = gsap.timeline({ onComplete: finishEvent });
      activeEvent = { type: 'airship', animation: timeline };
      timeline.fromTo(airship, { x: direction > 0 ? -width : window.innerWidth + width, scaleX: direction, opacity: 0 }, {
        x: direction > 0 ? window.innerWidth + width : -width, scaleX: direction, opacity: 0.5, duration: 14, ease: 'none',
      }).to(airship, { opacity: 0, duration: 2, ease: 'none' });
    } else {
      const timeline = gsap.timeline({ onComplete: finishEvent });
      activeEvent = { type: 'lantern', animation: timeline };
      timeline.fromTo(lantern, { opacity: 0.18, scale: 0.9 }, {
        opacity: 0.82, scale: 1.12, duration: 0.55, yoyo: true, repeat: 3, ease: 'power1.inOut',
      });
    }
  }

  function cancelActiveEvent() {
    activeEvent?.animation?.kill?.();
    activeEvent = null;
    crystalCharged = false;
    resetEventVisuals();
  }

  function pulseCrystal() {
    if (!motionEnabled || !window.gsap) {
      crystalCharged = !crystalCharged;
      crystal.dataset.charged = String(crystalCharged);
      crystal.setAttribute('aria-pressed', String(crystalCharged));
      return;
    }
    clearEventTimer();
    cancelActiveEvent();
    crystalCharged = true;
    crystal.setAttribute('aria-pressed', 'true');
    const wave = crystal.querySelector('.lap-crystal__wave');
    const timeline = window.gsap.timeline({ onComplete: finishEvent });
    activeEvent = { type: 'crystal', animation: timeline };
    timeline.fromTo(crystal, { scale: 1 }, { scale: 1.12, duration: 0.38, yoyo: true, repeat: 1, ease: 'power2.out' }, 0);
    timeline.fromTo(wave, { scale: 0.1, opacity: 0.78 }, {
      scale: Math.hypot(window.innerWidth, window.innerHeight) / 8, opacity: 0, duration: 1.1, ease: 'power2.out',
    }, 0);
  }

  const onScroll = () => { scrollQuietUntil = performance.now() + 850; };
  const onPointerOver = (event) => {
    readingPointer = Boolean(event.target?.closest?.('.lap-text'));
    if (readingPointer && activeEvent?.type !== 'crystal') cancelActiveEvent();
  };
  const onPointerOut = (event) => {
    if (!event.relatedTarget?.closest?.('.lap-text')) readingPointer = false;
  };
  const onFocusIn = (event) => {
    readingFocus = Boolean(event.target?.closest?.('.lap-text'));
    if (readingFocus && activeEvent?.type !== 'crystal') cancelActiveEvent();
  };
  const onFocusOut = (event) => { readingFocus = Boolean(event.relatedTarget?.closest?.('.lap-text')); };
  const onVisibility = () => {
    if (document.hidden) {
      clearEventTimer();
      activeEvent?.animation?.pause?.();
    } else {
      activeEvent?.animation?.resume?.();
      scheduleEvent(randomBetween(30_000, 90_000));
    }
  };
  const onMotionPreference = () => setEffects(effects);

  function setEffects(next) {
    effects = next;
    motionEnabled = !mediaQuery.matches && effects !== 'off';
    body.dataset.lapMotion = motionEnabled ? 'on' : 'off';
    if (!motionEnabled) {
      clearEventTimer();
      cancelActiveEvent();
      destroyAnimations();
    } else {
      if (!storyReady && !content.hidden) buildAnimations();
      scheduleEvent(randomBetween(30_000, 90_000));
    }
  }

  wrapCopy(root);
  wrapCopy(route);
  textObserver = new MutationObserver(scheduleCopyUpdate);
  textObserver.observe(root, { childList: true, characterData: true, subtree: true });
  textObserver.observe(route, { childList: true, characterData: true, subtree: true });
  contentObserver = new MutationObserver(() => {
    if (!content.hidden) {
      wrapCopy(root);
      wrapCopy(route);
      if (motionEnabled) buildAnimations();
    }
  });
  contentObserver.observe(content, { attributes: true, attributeFilter: ['hidden'] });

  stageObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) visibleStages.add(entry.target);
      else visibleStages.delete(entry.target);
    }), { threshold: 0 })
    : null;
  stages.forEach(({ element }) => stageObserver?.observe(element));
  heroObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; }, { threshold: 0 })
    : null;
  heroObserver?.observe(root);

  const updateLanguage = () => {
    const lang = getLang();
    compass.update(lang);
    setCrystalLabel(crystal, lang);
    map?.update(lang);
    musicUI?.updateLanguage(lang);
    cta.textContent = t('film.world') || (lang === 'ru' ? 'Открыть журнал' : 'Open the journal');
    stages.forEach((stage) => elementLabel(stage, lang));
    scheduleCopyUpdate();
  };
  function elementLabel(stage, lang) {
    const element = document.getElementById(`lap-${stage.id}`);
    if (element) element.setAttribute('aria-label', stageLabel(stage, lang));
  }
  langObserver = new MutationObserver(updateLanguage);
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  crystal.addEventListener('click', pulseCrystal);
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('pointerover', onPointerOver, { passive: true });
  document.addEventListener('pointerout', onPointerOut, { passive: true });
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onFocusOut);
  document.addEventListener('visibilitychange', onVisibility);
  mediaQuery.addEventListener?.('change', onMotionPreference);
  const unsubscribeSettings = settings.subscribe((next) => setEffects(next.effects));
  scheduleEvent(randomBetween(30_000, 90_000));

  window.__laputaStats = () => {
    const triggers = window.ScrollTrigger?.getAll?.().filter((trigger) => String(trigger.vars.id || '').startsWith('lap-')) || [];
    const chapters = [...content.querySelectorAll('section:not([hidden])')];
    return {
      rafLoops: motionEnabled && storyReady ? 1 : 0,
      ambientRaf: 0,
      activeEvents: activeEvent ? 1 : 0,
      backgroundPins: triggers.filter((trigger) => trigger.vars.id?.startsWith('lap-bg-') && trigger.vars.pin).length,
      textPins: triggers.filter((trigger) => trigger.vars.id?.startsWith('lap-text-') && trigger.vars.pin).length,
      portraitPins: triggers.filter((trigger) => trigger.vars.id?.startsWith('lap-portrait-') && trigger.vars.pin).length,
      canvas: document.querySelectorAll('canvas').length,
      effects: motionEnabled ? effects : 'off',
      deadBlocks: chapters.filter((section) => !section.textContent.trim() && !section.querySelector('img, iframe, film-audio-player, .lap-music-drawer')).length,
      blurTextLayers: [...route.querySelectorAll('.lap-text')].filter((node) => getComputedStyle(node).backdropFilter !== 'none').length,
      audioWidgets: document.querySelectorAll('film-audio-player').length,
      audioWidgetCollapsed: document.querySelector('film-audio-player:not([compact]) .fap-widget')?.classList.contains('laputa-collapsed') || false,
    };
  };

  return {
    unmount() {
      clearEventTimer();
      if (textTimer) window.clearTimeout(textTimer);
      cancelActiveEvent();
      destroyAnimations();
      stageObserver?.disconnect();
      heroObserver?.disconnect();
      textObserver?.disconnect();
      contentObserver?.disconnect();
      langObserver?.disconnect();
      unsubscribeSettings?.();
      floatingAudioUI.destroy();
      musicUI?.destroy();
      if (musicSlot) musicSlot.replaceChildren(...oldMusicChildren);
      crystal.removeEventListener('click', pulseCrystal);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibility);
      mediaQuery.removeEventListener?.('change', onMotionPreference);
      map?.figure.remove();
      map?.note.remove();
      record.remove();
      cta.remove();
      crystal.remove();
      compass.nav.remove();
      if (actTwo) actTwo.hidden = oldActTwoHidden;
      restoreSections();
      root.classList.remove('lap-hero', 'is-active');
      root.style.background = oldHeroBackground;
      body.classList.remove('lap-room');
      delete body.dataset.lapMotion;
      delete window.__laputaStats;
    },
    resize() { window.ScrollTrigger?.refresh(); },
    onEffects: setEffects,
  };
}
