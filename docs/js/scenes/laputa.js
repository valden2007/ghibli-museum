import { getLang, onLangChange, t } from '../i18n.js';

const BACKGROUND_ART = 'img/scenes/laputa-bg.webp';
const MAP_ART = 'img/scenes/laputa-map.webp';
const PARALLAX_SCRUB = 0.22;

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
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

export async function mount(ctx) {
  const { root, settings } = ctx;
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let effects = settings.get().effects;
  const oldHeroBackground = root.style.background;
  let motionEnabled = !mediaQuery.matches && effects !== 'off';
  let zoneVisible = true;
  let heroVisible = true;
  let readingPointer = false;
  let readingFocus = false;
  let scrollQuietUntil = 0;
  let rafId = 0;
  let eventTimer = 0;
  let activeEvent = null;
  let parallaxCurrent = 0;
  let parallaxTarget = 0;
  let crystalPulse = false;

  const oldTheme = document.querySelector('link[data-film-theme="laputa"]');
  oldTheme?.remove();
  await loadStylesheet();

  const body = document.body;
  body.classList.add('laputa-room');
  root.style.background = 'transparent';
  const world = makeWorldLayer();
  body.prepend(world.layer);
  root.classList.add('laputa-hero');

  const nav = replaceSubnav(document.getElementById('film-subnav'));
  const content = document.getElementById('film-content');
  content?.classList.add('laputa-journal');
  const artifactTypes = {
    world: 'map-sheet', plot: 'expedition-log', characters: 'brass-register',
    creation: 'workshop-record', inspiration: 'field-notes', crew: 'sound-record',
    music: 'sound-record', facts: 'archive-notes', themes: 'etched-index',
    gallery: 'relics', opinion: 'margin-note', sources: 'reference-ledger', trailer: 'projector-reel',
  };
  const sections = [...document.querySelectorAll('#film-content .film-section')];
  sections.forEach((section) => {
    section.classList.add('reading-plate');
    section.dataset.laputaArtifact = artifactTypes[section.id] || 'field-record';
  });

  const mapPlate = addMapPlate();
  const crewSection = document.getElementById('crew');
  const record = document.createElement('div');
  record.className = 'laputa-record';
  record.setAttribute('aria-hidden', 'true');
  crewSection?.append(record);
  const actTwo = document.getElementById('act-2');
  const oldActTwoHidden = actTwo?.hidden;
  if (actTwo) actTwo.hidden = true;

  const heroContent = root.querySelector('.film-hero-content');
  const tagline = root.querySelector('.film-tagline');
  const cta = document.createElement('a');
  cta.className = 'laputa-open-journal';
  cta.href = '#world';
  cta.dataset.i18n = 'film.world';
  cta.textContent = t('film.world') || (getLang() === 'ru' ? 'Открыть карту' : 'Open the map');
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
  root.append(crystal);

  onLangChange((lang) => {
    nav?.updateLabel(lang);
    setCrystalLabel(crystal, lang);
    cta.textContent = t('film.world') || (lang === 'ru' ? 'Открыть карту' : 'Open the map');
    mapPlate?.updateLanguage(lang);
  });

  const updateParallaxTarget = () => {
    const availableScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    parallaxTarget = clamp(window.scrollY / availableScroll) * window.innerHeight * PARALLAX_SCRUB;
  };

  const resetEventVisuals = () => {
    world.airship.style.opacity = '0';
    world.airship.style.transform = 'translate3d(-30vw, 0, 0)';
    world.lantern.style.opacity = '0.18';
    world.lantern.style.transform = 'rotate(45deg) scale(1)';
    crystal.style.transform = 'scale(1)';
    crystal.querySelector('.laputa-crystal__wave').style.opacity = '0';
    crystal.querySelector('.laputa-crystal__wave').style.transform = 'translate(-50%, -50%) scale(0.1)';
    if (!crystalPulse) crystal.setAttribute('aria-pressed', 'false');
  };

  const clearEventTimer = () => {
    if (eventTimer) window.clearTimeout(eventTimer);
    eventTimer = 0;
  };

  const stopLoop = () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
  };

  const startLoop = () => {
    if (!motionEnabled || !zoneVisible || document.hidden || rafId) return;
    rafId = window.requestAnimationFrame(frame);
  };

  const finishEvent = () => {
    activeEvent = null;
    crystalPulse = false;
    resetEventVisuals();
    scheduleEvent(randomBetween(45_000, 75_000));
  };

  function frame(now) {
    if (!motionEnabled || !zoneVisible || document.hidden) {
      rafId = 0;
      return;
    }

    parallaxCurrent += (parallaxTarget - parallaxCurrent) * 0.12;
    if (Math.abs(parallaxTarget - parallaxCurrent) < 0.04) parallaxCurrent = parallaxTarget;
    world.art.style.transform = `translate3d(0, ${-parallaxCurrent}px, 0) scale(1.1)`;

    if (activeEvent) {
      const progress = clamp((now - activeEvent.start) / activeEvent.duration);
      const eased = 1 - Math.pow(1 - progress, 3);

      if (activeEvent.type === 'airship') {
        const travel = activeEvent.travel;
        const direction = activeEvent.direction;
        const x = direction > 0 ? -travel * 0.55 + travel * eased : travel * 0.55 - travel * eased;
        const fade = Math.min(1, progress * 6, (1 - progress) * 6);
        world.airship.style.transform = `translate3d(${x}px, 0, 0) scaleX(${direction})`;
        world.airship.style.opacity = String(Math.max(0, fade) * 0.62);
      } else if (activeEvent.type === 'lantern') {
        const flicker = progress < 0.2 ? progress / 0.2 : (1 - progress) / 0.8;
        const pulse = 0.15 + Math.max(0, flicker) * 0.85;
        world.lantern.style.opacity = String(pulse);
        world.lantern.style.transform = `rotate(45deg) scale(${0.92 + pulse * 0.18})`;
      } else if (activeEvent.type === 'crystal') {
        const wave = crystal.querySelector('.laputa-crystal__wave');
        const maxScale = Math.hypot(window.innerWidth, window.innerHeight) / 8;
        crystal.style.transform = `scale(${1 + Math.sin(progress * Math.PI) * 0.12})`;
        wave.style.opacity = String((1 - progress) * 0.78);
        wave.style.transform = `translate(-50%, -50%) scale(${0.1 + eased * maxScale})`;
      }

      if (progress >= 1) finishEvent();
    }

    rafId = window.requestAnimationFrame(frame);
  }

  function scheduleEvent(delay = randomBetween(45_000, 75_000)) {
    clearEventTimer();
    if (!motionEnabled || document.hidden) return;
    eventTimer = window.setTimeout(trySceneEvent, delay);
  }

  function trySceneEvent() {
    eventTimer = 0;
    if (!motionEnabled || document.hidden) return;
    if (!heroVisible || readingPointer || readingFocus || performance.now() < scrollQuietUntil || activeEvent) {
      scheduleEvent(5_000);
      return;
    }
    const shipWidth = Math.min(230, Math.max(120, window.innerWidth * 0.16));
    activeEvent = Math.random() < 0.76
      ? { type: 'airship', start: performance.now(), duration: 16_000, direction: Math.random() < 0.5 ? 1 : -1, travel: window.innerWidth + shipWidth * 1.5 }
      : { type: 'lantern', start: performance.now(), duration: 1_800 };
    startLoop();
  }

  function cancelActiveEvent() {
    activeEvent = null;
    crystalPulse = false;
    resetEventVisuals();
  }

  function pulseCrystal() {
    clearEventTimer();
    if (!motionEnabled) {
      const charged = crystal.dataset.charged !== 'true';
      crystal.dataset.charged = String(charged);
      crystal.setAttribute('aria-pressed', String(charged));
      return;
    }
    cancelActiveEvent();
    crystalPulse = true;
    crystal.setAttribute('aria-pressed', 'true');
    activeEvent = { type: 'crystal', start: performance.now(), duration: 1_150 };
    startLoop();
  }

  const onScroll = () => {
    updateParallaxTarget();
    scrollQuietUntil = performance.now() + 850;
  };
  const onPointerOver = (event) => {
    readingPointer = Boolean(event.target?.closest?.('.reading-plate p, .reading-plate li, .reading-plate blockquote'));
    if (readingPointer && activeEvent?.type !== 'crystal') cancelActiveEvent();
  };
  const onPointerOut = (event) => {
    if (!event.relatedTarget?.closest?.('.reading-plate p, .reading-plate li, .reading-plate blockquote')) readingPointer = false;
  };
  const onFocusIn = (event) => {
    readingFocus = Boolean(event.target?.closest?.('.reading-plate'));
    if (readingFocus && activeEvent?.type !== 'crystal') cancelActiveEvent();
  };
  const onFocusOut = (event) => {
    readingFocus = Boolean(event.relatedTarget?.closest?.('.reading-plate'));
  };
  const onVisibility = () => {
    if (document.hidden) {
      stopLoop();
      clearEventTimer();
    } else {
      startLoop();
      scheduleEvent(randomBetween(45_000, 75_000));
    }
  };
  const onMotionPreference = () => setEffects(effects);
  const onResize = () => updateParallaxTarget();

  function setEffects(next) {
    effects = next;
    motionEnabled = !mediaQuery.matches && effects !== 'off';
    body.dataset.laputaMotion = motionEnabled ? 'on' : 'off';
    if (!motionEnabled) {
      clearEventTimer();
      stopLoop();
      cancelActiveEvent();
    } else {
      startLoop();
      scheduleEvent(randomBetween(45_000, 75_000));
    }
  }

  const worldObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(([entry]) => {
      zoneVisible = entry.isIntersecting;
      if (zoneVisible) startLoop();
      else stopLoop();
    }, { threshold: 0 })
    : null;
  worldObserver?.observe(world.layer);

  const heroObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; }, { threshold: 0 })
    : null;
  heroObserver?.observe(root);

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

  updateParallaxTarget();
  body.dataset.laputaMotion = motionEnabled ? 'on' : 'off';
  startLoop();
  scheduleEvent(randomBetween(45_000, 75_000));

  window.__laputaStats = () => ({
    rafLoops: rafId ? 1 : 0,
    ambientRaf: 0,
    activeEvents: activeEvent ? 1 : 0,
    canvas: root.querySelectorAll('canvas').length,
    parallaxScrub: PARALLAX_SCRUB,
    effects: motionEnabled ? effects : 'off',
    inViewport: zoneVisible,
    readingDeferred: readingPointer || readingFocus || performance.now() < scrollQuietUntil,
  });

  return {
    unmount() {
      clearEventTimer();
      stopLoop();
      cancelActiveEvent();
      worldObserver?.disconnect();
      heroObserver?.disconnect();
      unsubscribeSettings?.();
      crystal.removeEventListener('click', pulseCrystal);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibility);
      mediaQuery.removeEventListener?.('change', onMotionPreference);
      world.layer.remove();
      root.classList.remove('laputa-hero');
      root.style.background = oldHeroBackground;
      body.classList.remove('laputa-room');
      delete body.dataset.laputaMotion;
      delete window.__laputaStats;
      nav?.restore();
      mapPlate?.figure.remove();
      record.remove();
      content?.classList.remove('laputa-journal');
      sections.forEach((section) => {
        section.classList.remove('reading-plate');
        delete section.dataset.laputaArtifact;
      });
      if (actTwo) actTwo.hidden = oldActTwoHidden;
      cta.remove();
      crystal.remove();
      document.querySelector('link[data-laputa-style]')?.remove();
    },
    resize: onResize,
    onEffects: setEffects,
  };
}
