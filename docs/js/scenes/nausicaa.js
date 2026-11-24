import { getLang } from '../i18n.js';

const PEOPLE_IDS = ['yupa', 'asbel', 'kushana'];
const randomBetween = (min, max) => min + Math.random() * (max - min);

function makeSpores() {
  return Array.from({ length: 14 }, (_, index) => {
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
    people: ['plot'],
    trailer: ['trailer'],
    archive: ['creation', 'inspiration', 'crew', 'themes', 'gallery', 'opinion', 'sources'],
  };
  Object.entries(assignments).forEach(([slotName, ids]) => {
    const slot = route.querySelector(`[data-nau-slot="${slotName}"]`);
    if (!slot) return;
    ids.forEach((id) => {
      const section = document.getElementById(id);
      if (section) slot.append(section);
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
    let figure = container.children[index];
    if (!figure) {
      figure = document.createElement('figure');
      figure.className = `nau-person nau-person--${character.id}`;
      if (character.image) {
        const image = document.createElement('img');
        image.src = character.image;
        image.width = character.id === 'yupa' ? 220 : 200;
        image.height = character.id === 'yupa' ? 124 : 280;
        image.loading = 'lazy';
        image.decoding = 'async';
        figure.append(image);
      } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'nau-person__placeholder';
        placeholder.textContent = name;
        placeholder.setAttribute('aria-hidden', 'true');
        figure.append(placeholder);
      }
      const hidden = document.createElement('span');
      hidden.className = 'nau-person__name';
      hidden.textContent = name;
      figure.append(hidden);
      container.append(figure);
    }
    figure.setAttribute('aria-label', [name, role].filter(Boolean).join(', '));
    const image = figure.querySelector('img');
    if (image) image.alt = name;
    figure.querySelector('.nau-person__name').textContent = name;
  });
}

export async function mount(ctx) {
  const { root, route, film, settings } = ctx;
  if (!route) throw new Error('Nausicaa route template is missing');
  const body = document.body;
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let effects = settings.get().effects;
  let motionEnabled = !mediaQuery.matches && effects !== 'off';
  let animationContext = null;
  let eventTimer = 0;
  let activeEvent = null;
  let pointerReading = false;
  let focusReading = false;
  let scrollQuietUntil = 0;
  let heroVisible = true;
  let forestVisible = false;

  const forest = route.querySelector('#nau-forest');
  const people = route.querySelector('[data-nau-portraits]');
  const othersButton = route.querySelector('[data-nau-others]');
  const returnButton = route.querySelector('[data-nau-top]');
  const sporesHost = route.querySelector('[data-nau-spores]');
  const heroArt = makeHeroArt(root);
  const heroActions = makeHeroCta(route);
  const restoreSections = moveSections(route);
  const spores = makeSpores();
  sporesHost?.append(...spores);
  renderPeople(people, film, getLang());
  const ohmuFly = route.querySelector('.nau-ohmu-fly');
  const beacon = route.querySelector('.nau-beacon');
  const beaconCore = beacon?.querySelector('.nau-beacon__core');

  body.classList.add('nau-room');
  body.dataset.nauMotion = motionEnabled ? 'on' : 'off';
  root.classList.add('nau-hero');

  const setOthersOpen = (open, lang = getLang()) => {
    if (!othersButton || !people) return;
    people.hidden = !open;
    othersButton.setAttribute('aria-expanded', String(open));
    const label = othersButton.querySelector('[data-nau-others-label]');
    if (label) label.textContent = open ? (lang === 'ru' ? 'Свернуть' : 'Close') : (lang === 'ru' ? 'Остальные' : 'Others');
  };

  const bindAudio = () => {
    const player = document.querySelector('film-audio-player:not([compact])');
    if (player?.audio && player.audio.preload !== 'none') player.audio.preload = 'none';
  };
  bindAudio();
  const audioObserver = new MutationObserver(() => bindAudio());
  audioObserver.observe(document.body, { childList: true, subtree: true });

  const trailerScreen = route.querySelector('.nau-screen');
  const bindTrailer = () => {
    const iframe = trailerScreen?.querySelector('iframe');
    if (!iframe || iframe.dataset.nauBound === 'true') return;
    iframe.dataset.nauBound = 'true';
    iframe.addEventListener('load', () => { trailerScreen.dataset.trailerReady = 'true'; }, { once: true });
  };
  bindTrailer();
  const trailerObserver = new MutationObserver(bindTrailer);
  if (trailerScreen) trailerObserver.observe(trailerScreen, { childList: true });

  const clearEventTimer = () => {
    if (eventTimer) window.clearTimeout(eventTimer);
    eventTimer = 0;
  };

  const scheduleEvent = (delay = randomBetween(30_000, 90_000)) => {
    clearEventTimer();
    if (motionEnabled && !document.hidden) eventTimer = window.setTimeout(tryEvent, delay);
  };

  const finishEvent = () => {
    activeEvent = null;
    if (beacon) {
      beacon.setAttribute('aria-pressed', 'false');
      if (window.gsap) window.gsap.set(beacon, { scale: 1 });
    }
    if (ohmuFly && window.gsap) window.gsap.set(ohmuFly, { opacity: 0, x: 0, y: 0 });
    scheduleEvent();
  };

  const tryEvent = () => {
    eventTimer = 0;
    if (!motionEnabled || document.hidden || activeEvent) return;
    if (!forestVisible || pointerReading || focusReading || performance.now() < scrollQuietUntil) {
      eventTimer = window.setTimeout(tryEvent, 5_000);
      return;
    }
    const gsap = window.gsap;
    if (!gsap || !ohmuFly) return;
    const timeline = gsap.timeline({ onComplete: finishEvent });
    activeEvent = { type: 'ohmu', timeline };
    timeline.fromTo(ohmuFly, { x: -window.innerWidth * 0.35, y: '2vh', opacity: 0 }, {
      x: window.innerWidth * 1.15,
      y: '-3vh',
      opacity: 0.52,
      duration: 17,
      ease: 'none',
    }).to(ohmuFly, { opacity: 0, duration: 1.2, ease: 'none' });
  };

  const stopEvent = () => {
    activeEvent?.timeline?.kill();
    activeEvent = null;
    if (beacon && window.gsap) window.gsap.set(beacon, { scale: 1 });
    if (ohmuFly && window.gsap) window.gsap.set(ohmuFly, { opacity: 0, x: 0, y: 0 });
  };

  const pulseBeacon = () => {
    if (!motionEnabled || !window.gsap) {
      if (beacon) beacon.setAttribute('aria-pressed', beacon.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      return;
    }
    clearEventTimer();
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

  const onScroll = () => {
    scrollQuietUntil = performance.now() + 900;
  };

  const readingSelector = '.nau-copy, .nau-archive, .nau-slot, .nau-screen, .nau-people__main, .nau-artifact, .nau-threshold';
  const onPointerOver = (event) => {
    pointerReading = Boolean(event.target?.closest?.(readingSelector));
  };
  const onPointerOut = (event) => {
    if (!event.relatedTarget?.closest?.(readingSelector)) pointerReading = false;
  };
  const onFocusIn = (event) => { focusReading = Boolean(event.target?.closest?.(readingSelector)); };
  const onFocusOut = (event) => { focusReading = Boolean(event.relatedTarget?.closest?.(readingSelector)); };

  const visibilityObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => entries.forEach((entry) => {
      entry.target.classList.toggle('is-near', entry.isIntersecting);
      if (entry.target === root) heroVisible = entry.isIntersecting;
      if (entry.target === forest) {
        forestVisible = entry.isIntersecting;
        if (!forestVisible && activeEvent?.type === 'ohmu') activeEvent.timeline.pause();
        if (forestVisible && activeEvent?.type === 'ohmu') activeEvent.timeline.resume();
      }
      body.dataset.nauVisible = String(Boolean(heroVisible || forestVisible || route.querySelector('.nau-chapter.is-near')));
    }), { threshold: 0 })
    : null;
  visibilityObserver?.observe(root);
  route.querySelectorAll('.nau-chapter').forEach((chapter) => visibilityObserver?.observe(chapter));

  const onVisibility = () => {
    if (document.hidden) {
      clearEventTimer();
      activeEvent?.timeline?.pause();
    } else {
      activeEvent?.timeline?.resume();
      scheduleEvent();
    }
  };

  const updateContent = (nextFilm, lang = getLang()) => {
    renderPeople(people, nextFilm || film, lang);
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
    clearEventTimer();
    stopEvent();
    destroyAnimations();
    if (motionEnabled) {
      buildAnimations();
      scheduleEvent();
    } else {
      heroArt.style.removeProperty('transform');
    }
  }

  const onOthersToggle = () => setOthersOpen(Boolean(people?.hidden), getLang());
  const onReturn = () => root.scrollIntoView({
    behavior: mediaQuery.matches ? 'auto' : 'smooth',
    block: 'start',
  });
  beacon?.addEventListener('click', pulseBeacon);
  othersButton?.addEventListener('click', onOthersToggle);
  returnButton?.addEventListener('click', onReturn);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('pointerover', onPointerOver, { passive: true });
  document.addEventListener('pointerout', onPointerOut, { passive: true });
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onFocusOut);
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
      othersOpen: Boolean(people && !people.hidden),
      artifacts: document.querySelectorAll('.nau-artifact').length,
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
      clearEventTimer();
      stopEvent();
      destroyAnimations();
      visibilityObserver?.disconnect();
      audioObserver.disconnect();
      trailerObserver.disconnect();
      unsubscribeSettings?.();
      beacon?.removeEventListener('click', pulseBeacon);
      othersButton?.removeEventListener('click', onOthersToggle);
      returnButton?.removeEventListener('click', onReturn);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibility);
      mediaQuery.removeEventListener?.('change', onMotionPreference);
      heroArt.remove();
      heroActions?.remove();
      restoreSections();
      root.classList.remove('nau-hero', 'is-active');
      body.classList.remove('nau-room');
      delete body.dataset.nauMotion;
      delete body.dataset.nauVisible;
      delete window.__nausicaaStats;
    },
  };
}
