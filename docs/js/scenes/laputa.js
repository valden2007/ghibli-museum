import { getLang, t } from '../i18n.js';

const BACKGROUND_ART = 'img/scenes/laputa-bg.webp';
const MAP_ART = 'img/scenes/laputa-map.webp';
const PARALLAX_SCRUB = 0.22;

const randomBetween = (min, max) => min + Math.random() * (max - min);

function makeAirship() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'laputa-airship-event');
  svg.setAttribute('viewBox', '0 0 140 54');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `
    <path d="M8 28C25 8 91 7 124 25L114 34C83 41 39 41 15 34Z" />
    <path d="M55 22 62 14h20l8 9M63 15v8m18-8v8M40 38v7m57-7v7M34 45h70" />
    <path d="m9 28-7-5m7 10-7 4m116-12 12-5m-13 18 13 5" />`;
  return svg;
}

function setCrystalLabel(button, lang = getLang()) {
  const label = lang === 'ru' ? 'Зажечь кристалл Лапуты' : 'Pulse Laputa’s crystal';
  button.setAttribute('aria-label', label);
  button.title = label;
}

function loadStylesheet() {
  const existing = document.querySelector('link[data-laputa-style]');
  if (existing) return Promise.resolve(existing);
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'css/scene-laputa.css';
    link.dataset.laputaStyle = '';
    link.onload = () => resolve(link);
    link.onerror = () => {
      console.warn('Laputa scene stylesheet failed to load: css/scene-laputa.css');
      resolve(link);
    };
    document.head.append(link);
  });
}

function makeWorldLayer() {
  const layer = document.createElement('div');
  layer.className = 'laputa-world';
  layer.dataset.parallaxScrub = String(PARALLAX_SCRUB);
  layer.setAttribute('aria-hidden', 'true');

  const art = document.createElement('img');
  art.className = 'laputa-world__art';
  art.src = BACKGROUND_ART;
  art.alt = '';
  art.decoding = 'async';
  art.fetchPriority = 'high';
  art.addEventListener('error', () => console.warn(`Laputa art missing: ${BACKGROUND_ART}`), { once: true });

  const mist = document.createElement('div');
  mist.className = 'laputa-world__mist';
  const rays = document.createElement('div');
  rays.className = 'laputa-world__rays';
  const lantern = document.createElement('div');
  lantern.className = 'laputa-world__lantern';
  const airship = makeAirship();
  layer.append(art, mist, rays, lantern, airship);

  return { layer, art, airship, lantern };
}

function replaceSubnav(nav) {
  if (!nav) return null;
  const originalMarkup = nav.innerHTML;
  const originalLabel = nav.getAttribute('aria-label');
  const links = [...nav.querySelectorAll('a[href^="#"]')].map((anchor) => ({
    href: anchor.getAttribute('href'),
    key: anchor.dataset.i18n,
    label: anchor.textContent,
  }));
  const rose = document.createElement('span');
  rose.className = 'laputa-compass__rose';
  rose.setAttribute('aria-hidden', 'true');
  const rail = document.createElement('div');
  rail.className = 'laputa-compass__links';

  for (const item of links) {
    const anchor = document.createElement('a');
    anchor.href = item.href;
    if (item.key) anchor.dataset.i18n = item.key;
    anchor.textContent = t(item.key) || item.label;
    anchor.addEventListener('click', (event) => {
      const target = document.querySelector(item.href);
      if (!target) return;
      event.preventDefault();
      const url = new URL(window.location.href);
      url.hash = item.href;
      history.replaceState(null, '', url);
      if (window.__lenis) window.__lenis.scrollTo(target, { offset: -136 });
      else target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
    rail.append(anchor);
  }

  nav.replaceChildren(rose, rail);
  nav.classList.add('laputa-compass');
  const updateLabel = (lang) => nav.setAttribute('aria-label', lang === 'ru' ? 'Путь экспедиции' : 'Expedition route');
  updateLabel(getLang());
  return {
    links: rail,
    restore() {
      nav.replaceChildren();
      nav.innerHTML = originalMarkup;
      nav.classList.remove('laputa-compass');
      if (originalLabel === null) nav.removeAttribute('aria-label');
      else nav.setAttribute('aria-label', originalLabel);
    },
    updateLabel,
  };
}

function addMapPlate() {
  const worldText = document.getElementById('film-world');
  if (!worldText || document.querySelector('.laputa-map-plate')) return null;
  const figure = document.createElement('figure');
  figure.className = 'laputa-map-plate';
  const image = document.createElement('img');
  image.src = MAP_ART;
  image.alt = '';
  image.loading = 'eager';
  image.decoding = 'async';
  image.fetchPriority = 'low';
  image.addEventListener('error', () => console.warn(`Laputa art missing: ${MAP_ART}`), { once: true });
  const caption = document.createElement('figcaption');
  figure.append(image, caption);
  worldText.insertAdjacentElement('afterend', figure);

  const updateLanguage = (lang) => {
    image.alt = lang === 'ru' ? 'Сад и руины Лапуты, вид сверху' : 'Laputa’s garden and ruins from above';
    caption.textContent = lang === 'ru'
      ? 'План небесного сада: древние колонны, водные каналы и природа, вернувшая себе город.'
      : 'A sky-garden plan: ancient columns, water channels, and nature reclaiming the city.';
  };
  updateLanguage(getLang());
  return { figure, updateLanguage };
}

const LOCATION_GROUPS = [
  { id: 'island', ru: 'Приближение к острову', en: 'Approach to the island', sections: ['world', 'plot'] },
  { id: 'garden', ru: 'Сад среди руин', en: 'Garden among the ruins', sections: ['characters'] },
  { id: 'tower', ru: 'Башня механизмов', en: 'Tower of mechanisms', sections: ['creation', 'inspiration', 'facts', 'themes'] },
  { id: 'crystal', ru: 'Свет кристалла', en: 'Light of the crystal', sections: ['crew'] },
  { id: 'music', ru: 'Музыка и полёт', en: 'Music and flight', sections: ['music', 'trailer'] },
];

function arrangeLocations(content) {
  const originalChildren = [...content.children];
  const root = document.createElement('div');
  root.className = 'laputa-locations';
  const locations = [];
  LOCATION_GROUPS.forEach((group) => {
    const location = document.createElement('div');
    location.className = `laputa-location laputa-location--${group.id}`;
    location.dataset.laputaLocation = group.id;
    location.setAttribute('role', 'region');
    location.setAttribute('aria-label', getLang() === 'ru' ? group.ru : group.en);
    const scene = document.createElement('div');
    scene.className = 'laputa-location__scene';
    group.sections.forEach((id) => {
      const section = document.getElementById(id);
      if (!section) return;
      section.classList.remove('reading-plate');
      section.classList.add('laputa-location__chapter');
      scene.append(section);
    });
    location.append(scene);
    root.append(location);
    locations.push({ element: location, scene, ...group });
  });
  content.prepend(root);
  return {
    root,
    locations,
    restore() {
      content.replaceChildren(...originalChildren);
      originalChildren.forEach((node) => node.classList?.remove('laputa-location__chapter'));
    },
  };
}

function splitTextElement(element, className) {
  if (!element || element.querySelector(':scope > .laputa-text-scrim, :scope > .laputa-split-text')) return false;
  if (element.closest('.laputa-music-drawer, film-audio-player')) return false;
  if (element.matches('button, input, select') || element.querySelector('button, input, select, film-audio-player')) return false;
  const text = element.textContent.trim();
  if (!text) return false;
  const wrapper = document.createElement('span');
  wrapper.className = className;
  for (const token of text.split(/(\s+)/)) {
    if (!token) continue;
    if (/^\s+$/.test(token)) wrapper.append(document.createTextNode(token));
    else {
      const word = document.createElement('span');
      word.className = 'laputa-word';
      word.textContent = token;
      wrapper.append(word);
    }
  }
  element.replaceChildren(wrapper);
  return true;
}

function splitSceneCopy(content, hero) {
  let changed = 0;
  content.querySelectorAll('.laputa-location__chapter h2, .laputa-location__chapter h3, .laputa-location__chapter p, .laputa-location__chapter li, .laputa-location__chapter blockquote, .laputa-location__chapter strong, .laputa-location__chapter figcaption')
    .forEach((element) => { if (splitTextElement(element, 'laputa-text-scrim')) changed += 1; });
  if (splitTextElement(hero.querySelector('#film-title span'), 'laputa-split-text')) changed += 1;
  if (splitTextElement(hero.querySelector('.film-tagline'), 'laputa-text-scrim')) changed += 1;
  if (splitTextElement(hero.querySelector('.film-meta'), 'laputa-text-scrim')) changed += 1;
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
  let scrubbing = false;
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
    if (!scrubbing && Number.isFinite(player.audio.duration) && player.audio.duration > 0) {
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
  seek.addEventListener('input', () => { scrubbing = true; });
  seek.addEventListener('change', () => {
    const player = getWidget();
    if (player?.audio && Number.isFinite(player.audio.duration)) {
      player.audio.currentTime = Number(seek.value) / 1000 * player.audio.duration;
    }
    scrubbing = false;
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
  const { root, settings } = ctx;
  const body = document.body;
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const content = document.getElementById('film-content');
  const musicSlot = document.getElementById('film-music-player');
  const oldHeroBackground = root.style.background;
  const oldPinOffset = body.style.getPropertyValue('--laputa-pin-offset');
  const oldMusicChildren = musicSlot ? [...musicSlot.childNodes] : [];
  let effects = settings.get().effects;
  let motionEnabled = !mediaQuery.matches && effects !== 'off';
  let activeEvent = null;
  let eventTimer = 0;
  let scrollContext = null;
  let storyReady = false;
  let lenisUpdate = null;
  let textObserver = null;
  let langObserver = null;
  let textTimer = 0;
  let readingPointer = false;
  let readingFocus = false;
  let scrollQuietUntil = 0;
  let crystalCharged = false;
  const visibleLocations = new Set();

  document.querySelector('link[data-film-theme="laputa"]')?.remove();
  await loadStylesheet();
  body.classList.add('laputa-room');
  root.style.background = 'transparent';
  const world = makeWorldLayer();
  body.prepend(world.layer);
  root.classList.add('laputa-hero');

  const nav = replaceSubnav(document.getElementById('film-subnav'));
  content?.classList.add('laputa-journal');
  const layout = arrangeLocations(content);
  const mapPlate = addMapPlate();
  const actTwo = document.getElementById('act-2');
  const oldActTwoHidden = actTwo?.hidden;
  if (actTwo) actTwo.hidden = true;

  const crew = document.getElementById('crew');
  const record = document.createElement('div');
  record.className = 'laputa-record';
  record.setAttribute('aria-hidden', 'true');
  crew?.append(record);

  const cta = document.createElement('a');
  cta.className = 'laputa-open-journal';
  cta.href = '#world';
  cta.dataset.i18n = 'film.world';
  cta.textContent = t('film.world') || 'Open the map';
  cta.addEventListener('click', (event) => {
    const target = document.getElementById('world');
    if (!target) return;
    event.preventDefault();
    const url = new URL(window.location.href);
    url.hash = '#world';
    history.replaceState(null, '', url);
    if (window.__lenis) window.__lenis.scrollTo(target, { offset: -136 });
    else target.scrollIntoView({ behavior: mediaQuery.matches ? 'auto' : 'smooth', block: 'start' });
  });
  root.append(cta);

  const crystal = document.createElement('button');
  crystal.className = 'laputa-crystal';
  crystal.type = 'button';
  crystal.setAttribute('aria-pressed', 'false');
  crystal.innerHTML = `<svg viewBox="0 0 72 92" aria-hidden="true"><path d="M36 3 66 26 36 88 6 26 36 3Z"/><path d="M6 26h60M36 3v85M6 26l30 17 30-17M36 43 6 26M36 43l30-17"/></svg><span class="laputa-crystal__wave" aria-hidden="true"></span>`;
  setCrystalLabel(crystal);
  layout.locations.find((location) => location.id === 'crystal')?.scene.append(crystal);

  const musicUI = await mountMusicDrawer(musicSlot, () => document.querySelector('film-audio-player:not([compact])'));
  const floatingAudioUI = setupFloatingAudioWidget();
  const mapImage = mapPlate?.figure.querySelector('img');
  const artImage = world.layer.querySelector('.laputa-world__art');
  await Promise.all([artImage.decode().catch(() => {}), mapImage?.decode?.().catch(() => Promise.resolve())]);

  function clearEventTimer() {
    if (eventTimer) window.clearTimeout(eventTimer);
    eventTimer = 0;
  }

  function cancelActiveEvent() {
    activeEvent?.animation?.kill?.();
    activeEvent = null;
    world.airship.style.opacity = '0';
    world.airship.style.transform = 'translate3d(-30vw, 0, 0)';
    world.lantern.style.opacity = '0.18';
    world.lantern.style.transform = 'rotate(45deg) scale(1)';
    crystal.style.transform = 'scale(1)';
    const wave = crystal.querySelector('.laputa-crystal__wave');
    wave.style.opacity = '0';
    wave.style.transform = 'translate(-50%, -50%) scale(0.1)';
    if (!crystalCharged) crystal.setAttribute('aria-pressed', 'false');
  }

  function destroyScrollStory() {
    scrollContext?.revert();
    scrollContext = null;
    storyReady = false;
    if (lenisUpdate) window.__lenis?.off?.('scroll', lenisUpdate);
    lenisUpdate = null;
  }

  function buildScrollStory() {
    if (!motionEnabled || !content || content.hidden || !window.gsap || !window.ScrollTrigger) return;
    destroyScrollStory();
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    const headerHeight = Math.round(document.querySelector('.site-header')?.getBoundingClientRect().height || 56);
    const compass = document.getElementById('film-subnav');
    const compassTop = Math.round(parseFloat(getComputedStyle(compass).top) || headerHeight);
    const pinOffset = compassTop + Math.round(compass?.getBoundingClientRect().height || 44);
    body.style.setProperty('--laputa-pin-offset', `${pinOffset}px`);
    if (window.__lenis?.on) {
      lenisUpdate = () => ScrollTrigger.update();
      window.__lenis.on('scroll', lenisUpdate);
    }

    scrollContext = gsap.context(() => {
      gsap.to(artImage, {
        yPercent: -14,
        scale: 1.16,
        ease: 'none',
        scrollTrigger: {
          id: 'laputa-art-parallax',
          trigger: layout.root,
          start: 'top bottom',
          end: 'bottom top',
          scrub: PARALLAX_SCRUB,
          invalidateOnRefresh: true,
        },
      });

      const titleWords = [...root.querySelectorAll('#film-title .laputa-word')];
      const sky = gsap.timeline({
        scrollTrigger: {
          id: 'laputa-pin-sky',
          trigger: root,
          start: `top ${headerHeight}px`,
          end: () => `+=${Math.round(window.innerHeight * 0.72)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.35,
          anticipatePin: 1,
          refreshPriority: 100,
        },
      });
      sky.to(root.querySelector('.film-hero-content'), { y: -30, opacity: 0.62, ease: 'none' }, 0);
      if (titleWords.length) sky.fromTo(titleWords, { yPercent: 18, opacity: 0.5 }, {
        yPercent: 0, opacity: 1, stagger: 0.035, ease: 'none', immediateRender: false,
      }, 0.04);

      layout.locations.forEach((location, index) => {
        const words = [...location.element.querySelectorAll('.laputa-word')];
        const actors = [...location.element.querySelectorAll('#film-characters .film-character img')];
        const map = location.element.querySelector('.laputa-map-plate img');
        const timeline = gsap.timeline({
          scrollTrigger: {
            id: `laputa-pin-${location.id}`,
            trigger: location.element,
            start: () => `top ${pinOffset}px`,
            end: () => `+=${Math.round(window.innerHeight * 0.9)}`,
            pin: location.element,
            pinSpacing: true,
            scrub: 0.38,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 50 - index,
            onToggle: (trigger) => location.element.classList.toggle('is-active', trigger.isActive),
          },
        });
        timeline.fromTo(location.scene, { scale: 0.99 }, { scale: 1, ease: 'none', immediateRender: false }, 0);
        if (words.length) timeline.fromTo(words, { yPercent: 108, opacity: 0 }, {
          yPercent: 0, opacity: 1, stagger: 0.012, duration: 0.42, ease: 'power2.out', immediateRender: false,
        }, 0.08);
        if (actors.length) timeline.fromTo(actors, { x: 38, y: 26, opacity: 0 }, {
          x: 0, y: 0, opacity: 1, stagger: 0.1, duration: 0.42, ease: 'power2.out', immediateRender: false,
        }, 0.2);
        if (map) timeline.fromTo(map, { scale: 1.06 }, { scale: 1, ease: 'none', immediateRender: false }, 0);
        if (location.id === 'crystal') timeline.fromTo(crystal, { scale: 0.88, opacity: 0.55 }, {
          scale: 1, opacity: 1, ease: 'none', immediateRender: false,
        }, 0.08);
      });
    });

    storyReady = true;
    ScrollTrigger.refresh();
  }

  function scheduleEvent(delay = randomBetween(45_000, 75_000)) {
    clearEventTimer();
    if (motionEnabled && !document.hidden) eventTimer = window.setTimeout(trySceneEvent, delay);
  }

  function finishEvent() {
    activeEvent = null;
    crystalCharged = false;
    crystal.style.transform = 'scale(1)';
    crystal.querySelector('.laputa-crystal__wave').style.opacity = '0';
    world.airship.style.opacity = '0';
    world.lantern.style.opacity = '0.18';
    crystal.setAttribute('aria-pressed', 'false');
    scheduleEvent(randomBetween(45_000, 75_000));
  }

  function trySceneEvent() {
    eventTimer = 0;
    const sceneInView = visibleLocations.size > 0;
    if (!motionEnabled || document.hidden) return;
    if (!sceneInView || readingPointer || readingFocus || performance.now() < scrollQuietUntil || activeEvent) {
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
      timeline.fromTo(world.airship, { x: direction > 0 ? -width : window.innerWidth + width, scaleX: direction, opacity: 0 }, {
        x: direction > 0 ? window.innerWidth + width : -width, scaleX: direction, opacity: 0.56, duration: 14, ease: 'none',
      }).to(world.airship, { opacity: 0, duration: 2, ease: 'none' });
    } else {
      const timeline = gsap.timeline({ onComplete: finishEvent });
      activeEvent = { type: 'lantern', animation: timeline };
      timeline.fromTo(world.lantern, { opacity: 0.12, scale: 0.86 }, {
        opacity: 0.92, scale: 1.18, duration: 0.45, yoyo: true, repeat: 3, ease: 'power1.inOut',
      });
    }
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
    const wave = crystal.querySelector('.laputa-crystal__wave');
    const timeline = window.gsap.timeline({ onComplete: finishEvent });
    activeEvent = { type: 'crystal', animation: timeline };
    timeline.fromTo(crystal, { scale: 1 }, { scale: 1.13, duration: 0.4, yoyo: true, repeat: 1, ease: 'power2.out' }, 0);
    timeline.fromTo(wave, { scale: 0.1, opacity: 0.78 }, {
      scale: Math.hypot(window.innerWidth, window.innerHeight) / 8, opacity: 0, duration: 1.1, ease: 'power2.out',
    }, 0);
  }

  const onScroll = () => { scrollQuietUntil = performance.now() + 850; };
  const onPointerOver = (event) => {
    readingPointer = Boolean(event.target?.closest?.('.laputa-text-scrim'));
    if (readingPointer && activeEvent?.type !== 'crystal') {
      cancelActiveEvent();
      scheduleEvent(5_000);
    }
  };
  const onPointerOut = (event) => {
    if (!event.relatedTarget?.closest?.('.laputa-text-scrim')) readingPointer = false;
  };
  const onFocusIn = (event) => {
    readingFocus = Boolean(event.target?.closest?.('.laputa-location__chapter'));
    if (readingFocus && activeEvent?.type !== 'crystal') cancelActiveEvent();
  };
  const onFocusOut = (event) => { readingFocus = Boolean(event.relatedTarget?.closest?.('.laputa-location__chapter')); };
  const onVisibility = () => {
    if (document.hidden) {
      clearEventTimer();
      activeEvent?.animation?.pause?.();
    } else {
      activeEvent?.animation?.resume?.();
      scheduleEvent(randomBetween(45_000, 75_000));
    }
  };

  function setEffects(next) {
    effects = next;
    motionEnabled = !mediaQuery.matches && effects !== 'off';
    body.dataset.laputaMotion = motionEnabled ? 'on' : 'off';
    if (!motionEnabled) {
      clearEventTimer();
      cancelActiveEvent();
      destroyScrollStory();
    } else if (!storyReady && !content.hidden) {
      buildScrollStory();
    }
  }

  const onMotionPreference = () => setEffects(effects);

  const wrapAndBuild = () => {
    if (textTimer) window.clearTimeout(textTimer);
    textTimer = window.setTimeout(() => {
      textTimer = 0;
      const changed = splitSceneCopy(content, root);
      if (content.hidden) return;
      if (motionEnabled && (!storyReady || changed)) buildScrollStory();
      else if (storyReady) window.ScrollTrigger?.refresh();
    }, 36);
  };
  splitSceneCopy(content, root);
  textObserver = new MutationObserver(wrapAndBuild);
  [...root.querySelectorAll('#film-title, #film-meta, #film-tagline'), ...content.querySelectorAll('.laputa-location__chapter')]
    .forEach((node) => textObserver.observe(node, { childList: true, characterData: true, subtree: true }));

  const sceneObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleLocations.add(entry.target);
        else visibleLocations.delete(entry.target);
      });
    }, { threshold: 0.05 })
    : null;
  sceneObserver?.observe(root);
  layout.locations.forEach((location) => sceneObserver?.observe(location.element));
  const contentObserver = new MutationObserver(() => { if (!content.hidden && !storyReady) wrapAndBuild(); });
  contentObserver.observe(content, { attributes: true, attributeFilter: ['hidden'] });

  const updateSceneLanguage = () => {
    const lang = getLang();
    nav?.updateLabel(lang);
    setCrystalLabel(crystal, lang);
    mapPlate?.updateLanguage(lang);
    musicUI?.updateLanguage(lang);
    layout.locations.forEach((location) => location.element.setAttribute('aria-label', lang === 'ru' ? location.ru : location.en));
  };
  langObserver = new MutationObserver(updateSceneLanguage);
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  updateSceneLanguage();

  crystal.addEventListener('click', pulseCrystal);
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('pointerover', onPointerOver, { passive: true });
  document.addEventListener('pointerout', onPointerOut, { passive: true });
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onFocusOut);
  document.addEventListener('visibilitychange', onVisibility);
  mediaQuery.addEventListener?.('change', onMotionPreference);
  const unsubscribeSettings = settings.subscribe((next) => setEffects(next.effects));
  body.dataset.laputaMotion = motionEnabled ? 'on' : 'off';
  scheduleEvent(randomBetween(45_000, 75_000));

  window.__laputaStats = () => {
    const triggers = window.ScrollTrigger?.getAll?.().filter((trigger) => String(trigger.vars.id || '').startsWith('laputa-')) || [];
    const visibleChapters = [...content.querySelectorAll('.laputa-location__chapter:not([hidden])')];
    return {
      rafLoops: motionEnabled && storyReady ? 1 : 0,
      ambientRaf: 0,
      activeEvents: activeEvent ? 1 : 0,
      pinnedLocations: triggers.filter((trigger) => trigger.vars.pin).length,
      pinProgress: Object.fromEntries(triggers.filter((trigger) => trigger.vars.pin).map((trigger) => [trigger.vars.id, Number(trigger.progress.toFixed(3))])),
      canvas: document.querySelectorAll('canvas').length,
      parallaxScrub: PARALLAX_SCRUB,
      effects: motionEnabled ? effects : 'off',
      deadBlocks: visibleChapters.filter((section) => !section.textContent.trim() && !section.querySelector('img, iframe, film-audio-player, .laputa-music-drawer')).length,
      blurTextLayers: [...content.querySelectorAll('.laputa-location__chapter')].filter((section) => getComputedStyle(section).backdropFilter !== 'none').length,
      readingDeferred: readingPointer || readingFocus || performance.now() < scrollQuietUntil,
      audioWidgets: document.querySelectorAll('film-audio-player').length,
      audioWidgetCollapsed: document.querySelector('film-audio-player:not([compact]) .fap-widget')?.classList.contains('laputa-collapsed') || false,
    };
  };

  return {
    unmount() {
      clearEventTimer();
      if (textTimer) window.clearTimeout(textTimer);
      cancelActiveEvent();
      destroyScrollStory();
      sceneObserver?.disconnect();
      textObserver?.disconnect();
      contentObserver.disconnect();
      langObserver.disconnect();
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
      nav?.restore();
      mapPlate?.figure.remove();
      record.remove();
      layout.restore();
      if (actTwo) actTwo.hidden = oldActTwoHidden;
      content.classList.remove('laputa-journal');
      root.classList.remove('laputa-hero');
      root.style.background = oldHeroBackground;
      world.layer.remove();
      body.classList.remove('laputa-room');
      delete body.dataset.laputaMotion;
      if (oldPinOffset) body.style.setProperty('--laputa-pin-offset', oldPinOffset);
      else body.style.removeProperty('--laputa-pin-offset');
      delete window.__laputaStats;
      document.querySelector('link[data-laputa-style]')?.remove();
    },
    resize() { window.ScrollTrigger?.refresh(); },
    onEffects: setEffects,
  };
}
