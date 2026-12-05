// Boy and the Heron: step-1 "tower inside" frame + step-2 heron-call moment.
// Each floor is a niche in the tower wall; labels are mounted plaques/swatches.
// Real stills only: no procedural scenery; one rAF impulse for the heron call.
import { getLang, onLangChange } from '../i18n.js';

const DATA_URL = 'data/boy-stills.json?v=20261211-boy9';
const FALLBACK_HERO = 'img/scenes/boy/boy-estate-bg.webp';
const NAV_LABEL = { ru: 'Этажи', en: 'Floors' };
const MANUAL_FALLBACK = {
  ru: 'кадр: далёкая волна попугаев — manual drop',
  en: 'still: distant parakeet wave — manual drop',
};
const HERON_LABEL = {
  ru: 'Цапля-проводник: позвать к башне',
  en: 'The Heron: call to the tower',
};
const HERON_TITLE = {
  ru: 'Позвать к башне',
  en: 'Call to the tower',
};
const HERON_HINT = {
  ru: 'позвать к башне',
  en: 'call to the tower',
};
const HERON_STATUS = {
  ru: 'Башня приоткрылась',
  en: 'The tower opens a crack',
};
const CHARACTERS_URL = 'data/boy-heron-characters.json?v=20261212-boy39';
const TEASER_IDS = ['mahito', 'heron', 'natsuko', 'great-granduncle'];
const INHABITANTS = {
  kicker: { ru: 'Врезка · между этажами', en: 'Inset · between floors' },
  title: { ru: 'Обитатели башни', en: 'Inhabitants of the tower' },
  lead: {
    ru: 'Четыре тени у воды башни: мальчик, цапля, мачеха и старый хранитель. Полная хроника — за этой дверью.',
    en: 'Four figures by the tower’s water: a boy, a heron, a stepmother and the old keeper. The full chronicle is behind this door.',
  },
  link: { ru: 'Все обитатели башни', en: 'All inhabitants of the tower' },
};
const EXTRA = {
  '09': {
    title: { ru: 'Радио у каменной печи', en: 'Radio by the stone hearth' },
    lead: {
      ru: 'Эфир башни: мокрый камень, туман и голоса, которые остались в стенах.',
      en: 'The tower broadcast: wet stone, fog and the voices left in the walls.',
    },
    glow: '#d99a4e',
    label: { ru: 'Эфир башни', en: 'Tower broadcast' },
    note: { ru: 'Каменная печь · треки из данных зала', en: 'Stone hearth · tracks from the hall data' },
    fire: { ru: 'очаг', en: 'hearth' },
  },
  '10': {
    title: { ru: 'Трейлер', en: 'Trailer' },
    lead: {
      ru: 'Официальный трейлер — в тонкой рамке башни.',
      en: 'The official trailer in the tower’s thin frame.',
    },
    glow: '#a9c2c1',
    hint: { ru: 'Потяни угол · рамка запоминает размер', en: 'Drag a corner · the frame remembers its size' },
    credit: { ru: 'YouTube · официальный трейлер', en: 'YouTube · official trailer' },
    posterAlt: { ru: 'Официальный постер «Мальчик и птица»', en: 'The Boy and the Heron official poster' },
    handle: { ru: 'Изменить размер трейлера', en: 'Resize the trailer' },
  },
};
const TRAILER_STORAGE = 'boy-trailer-width';
const REPLACED = [
  'world', 'plot', 'characters', 'creation', 'inspiration', 'crew',
  'music', 'facts', 'themes', 'gallery', 'opinion', 'trailer', 'sources', 'act-2',
];

function tag(name, className, text) {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function artifactFigure(item) {
  const position = item.position === 'tr' ? 'tr' : 'bl';
  const kind = item.kind ? ` boy-inset--${item.kind}` : '';
  const figure = tag('figure', `boy-inset boy-inset--${position}${kind}`);
  const image = tag('img');
  image.src = item.file;
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  const frame = tag('span', 'boy-inset__frame');
  frame.append(image);
  figure.append(frame);
  const caption = tag('figcaption');
  figure.append(caption);
  return { figure, caption, image };
}

function setupTrailerResizer(frame, handle) {
  if (!frame || !handle) return null;
  const desktop = window.matchMedia('(min-width: 1000px)');
  const minWidth = 300;
  let width = 0;
  let hasCustom = false;
  let dragging = false;
  let startX = 0;
  let startWidth = 0;

  const maxWidth = () => Math.max(minWidth, frame.parentElement?.getBoundingClientRect().width || 960);

  const apply = (value, persist = false) => {
    if (!desktop.matches) {
      frame.style.removeProperty('width');
      frame.style.removeProperty('max-width');
      handle.hidden = true;
      return;
    }
    handle.hidden = false;
    const available = frame.parentElement?.getBoundingClientRect().width || 0;
    const limit = available > 0 ? Math.max(minWidth, available) : Number.MAX_SAFE_INTEGER;
    width = Math.round(Math.max(minWidth, Math.min(limit, value)));
    hasCustom = true;
    frame.style.width = `${width}px`;
    frame.style.maxWidth = '100%';
    if (persist) {
      try { localStorage.setItem(TRAILER_STORAGE, String(width)); } catch (error) { /* private mode */ }
    }
  };

  const restore = () => {
    if (!desktop.matches) {
      apply(0);
      return;
    }
    handle.hidden = false;
    let saved = 0;
    try { saved = Number(localStorage.getItem(TRAILER_STORAGE)) || 0; } catch (error) { /* private */ }
    if (saved) {
      apply(saved);
      return;
    }
    hasCustom = false;
    width = 0;
    frame.style.removeProperty('width');
    frame.style.maxWidth = '100%';
  };

  const detach = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    handle.removeEventListener('lostpointercapture', onUp);
  };

  const onMove = (event) => {
    if (!dragging) return;
    event.preventDefault();
    apply(startWidth + (event.clientX - startX));
  };

  const onUp = (event) => {
    if (!dragging) return;
    dragging = false;
    frame.classList.remove('is-dragging');
    detach();
    try { handle.releasePointerCapture(event.pointerId); } catch (error) { /* already released */ }
    apply(frame.getBoundingClientRect().width, true);
  };

  const onDown = (event) => {
    if (!desktop.matches) return;
    event.preventDefault();
    dragging = true;
    startX = event.clientX;
    startWidth = frame.getBoundingClientRect().width;
    frame.classList.add('is-dragging');
    try {
      handle.setPointerCapture(event.pointerId);
    } catch (error) {
      dragging = false;
      frame.classList.remove('is-dragging');
      return;
    }
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    handle.addEventListener('lostpointercapture', onUp);
  };

  const onKey = (event) => {
    if (!desktop.matches) return;
    const current = frame.getBoundingClientRect().width;
    let next = null;
    if (event.key === 'ArrowLeft') next = current - 24;
    if (event.key === 'ArrowRight') next = current + 24;
    if (event.key === 'Home') next = minWidth;
    if (event.key === 'End') next = maxWidth();
    if (next === null) return;
    event.preventDefault();
    apply(next, true);
  };

  handle.addEventListener('pointerdown', onDown);
  handle.addEventListener('keydown', onKey);
  const onMedia = () => (desktop.matches ? restore() : apply(0));
  desktop.addEventListener?.('change', onMedia);
  const observer = typeof ResizeObserver === 'function' && frame.parentElement
    ? new ResizeObserver(() => {
      if (desktop.matches && !dragging && hasCustom) apply(width);
    })
    : null;
  observer?.observe(frame.parentElement);
  restore();

  return {
    get width() { return Math.round(frame.getBoundingClientRect().width); },
    get dragging() { return dragging; },
    destroy() {
      observer?.disconnect();
      desktop.removeEventListener?.('change', onMedia);
      handle.removeEventListener('pointerdown', onDown);
      handle.removeEventListener('keydown', onKey);
      detach();
      dragging = false;
      frame.classList.remove('is-dragging');
      frame.style.removeProperty('width');
      frame.style.removeProperty('max-width');
    },
  };
}

function buildInhabitants(roster) {
  const byId = new Map(roster.map((character) => [character.id, character]));
  const data = TEASER_IDS.map((id) => byId.get(id) || {
    id,
    name: { ru: id, en: id },
    role: { ru: '', en: '' },
    image: null,
  });

  const section = tag('section', 'boy-inhabitants');
  section.id = 'boy-inhabitants';
  section.setAttribute('aria-labelledby', 'boy-inhabitants-title');

  const backdrop = tag('img', 'boy-inhabitants__bg');
  backdrop.src = 'img/scenes/boy/boy-water-crossing.webp';
  backdrop.alt = '';
  backdrop.loading = 'lazy';
  backdrop.decoding = 'async';
  backdrop.setAttribute('aria-hidden', 'true');

  const inner = tag('div', 'boy-inhabitants__inner');
  const plate = tag('div', 'boy-inhabitants__plate boy-glass');
  const kicker = tag('p', 'boy-inhabitants__kicker');
  const title = tag('h2', 'boy-inhabitants__title');
  title.id = 'boy-inhabitants-title';
  const lead = tag('p', 'boy-inhabitants__lead');
  const grid = tag('div', 'boy-inhabitants__grid');
  const cards = [];

  data.forEach((character) => {
    const figure = tag('figure', 'boy-inhabitants__card');
    figure.dataset.character = character.id;
    const media = tag('span', 'boy-inhabitants__media');
    if (character.image) {
      const image = tag('img');
      image.src = character.image;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      media.append(image);
    } else {
      const monogram = tag('span', 'boy-inhabitants__monogram');
      monogram.setAttribute('aria-hidden', 'true');
      media.append(monogram);
    }
    const caption = tag('figcaption', 'boy-inhabitants__caption');
    const name = tag('strong');
    const role = tag('span');
    caption.append(name, role);
    figure.append(media, caption);
    grid.append(figure);
    cards.push({ character, name, role, monogram: media.querySelector('.boy-inhabitants__monogram') });
  });

  const link = tag('a', 'boy-inhabitants__link');
  link.href = `character.html?id=boy-heron&character=${encodeURIComponent(TEASER_IDS[0])}`;

  plate.append(kicker, title, lead, grid, link);
  inner.append(plate);
  section.append(backdrop, inner);

  return {
    section,
    applyLang(lang = getLang()) {
      kicker.textContent = INHABITANTS.kicker[lang] || INHABITANTS.kicker.ru;
      title.textContent = INHABITANTS.title[lang] || INHABITANTS.title.ru;
      lead.textContent = INHABITANTS.lead[lang] || INHABITANTS.lead.ru;
      link.textContent = `${INHABITANTS.link[lang] || INHABITANTS.link.ru} →`;
      cards.forEach(({ character, name, role, monogram }) => {
        const nameText = character.name?.[lang] || character.name?.ru || '';
        name.textContent = nameText;
        role.textContent = character.role?.[lang] || character.role?.ru || '';
        if (monogram) monogram.textContent = nameText.trim().charAt(0).toUpperCase();
      });
    },
  };
}

function extraPlaque(extra, no) {
  const plaque = tag('div', 'boy-plaque boy-plaque--stone');
  const number = tag('p', 'boy-plaque__no', no);
  const title = tag('h2', 'boy-plaque__title');
  title.id = `boy-floor-title-${no}`;
  const lead = tag('p', 'boy-plaque__lead');
  plaque.append(number, title, lead);
  return { plaque, title, lead };
}

function setupHeronMoment({ heronArt, heronImage, sill02, section02, window04 }) {
  if (!heronArt || !heronImage || !sill02 || !section02 || !window04) return null;

  heronArt.classList.add('boy-inset--call');
  heronArt.setAttribute('role', 'button');
  heronArt.tabIndex = 0;

  const hint = tag('span', 'boy-inset__hint');
  heronArt.append(hint);

  const status = tag('span', 'boy-sr');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  section02.append(status);

  const wave = tag('span', 'boy-wave');
  wave.setAttribute('aria-hidden', 'true');
  sill02.append(wave);

  const block = tag('span', 'boy-lift');
  block.setAttribute('aria-hidden', 'true');
  const blockImage = tag('img');
  blockImage.src = 'img/scenes/boy/boy-block.webp';
  blockImage.alt = '';
  blockImage.loading = 'lazy';
  blockImage.decoding = 'async';
  block.append(blockImage);
  window04.append(block);

  let rafId = 0;
  let running = false;

  const ease = (p) => 1 - Math.pow(1 - p, 3);

  const apply = (p) => {
    const e = ease(p);
    heronImage.style.transform = `rotate(${(-5 * e).toFixed(2)}deg) scale(${(1 - 0.03 * e).toFixed(3)}) translateY(${(-2 * e).toFixed(2)}px)`;
    heronImage.style.filter = `brightness(${(1 + 0.08 * e).toFixed(3)})`;
    wave.style.transform = `translate3d(${(-12 * e).toFixed(2)}%, 0, 0)`;
    wave.style.opacity = (0.72 * e).toFixed(2);
    block.style.transform = `translate3d(0, ${(-18 * e).toFixed(2)}px, 0) rotate(${(1.5 * e).toFixed(2)}deg)`;
  };

  const reset = () => {
    heronImage.style.transform = '';
    heronImage.style.filter = '';
    wave.style.transform = '';
    wave.style.opacity = '';
    block.style.transform = '';
    heronArt.classList.remove('is-called');
    document.body.classList.remove('boy-heron-called');
    void heronArt.offsetWidth;
  };

  const stop = () => {
    running = false;
    rafId = 0;
  };

  const activate = () => {
    if (running) return;
    reset();
    running = true;
    heronArt.classList.add('is-called');
    document.body.classList.add('boy-heron-called');
    status.textContent = '';
    status.textContent = HERON_STATUS[getLang()] || HERON_STATUS.ru;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply(1);
      stop();
      return;
    }

    const start = performance.now();
    const duration = 1150;
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      apply(p);
      if (p < 1) rafId = requestAnimationFrame(step);
      else stop();
    };
    rafId = requestAnimationFrame(step);
  };

  const onKey = (event) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault();
      activate();
    }
  };

  heronArt.addEventListener('click', activate);
  heronArt.addEventListener('keydown', onKey);

  return {
    applyLang(lang = getLang()) {
      heronArt.setAttribute('aria-label', HERON_LABEL[lang] || HERON_LABEL.ru);
      heronArt.setAttribute('title', HERON_TITLE[lang] || HERON_TITLE.ru);
      hint.textContent = HERON_HINT[lang] || HERON_HINT.ru;
    },
    cleanup() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      running = false;
      heronArt.removeEventListener('click', activate);
      heronArt.removeEventListener('keydown', onKey);
      heronArt.classList.remove('boy-inset--call', 'is-called');
      document.body.classList.remove('boy-heron-called');
      heronImage.style.transform = '';
      heronImage.style.filter = '';
      wave.remove();
      block.remove();
      hint.remove();
      status.remove();
    },
  };
}

export async function mount(ctx) {
  const { root } = ctx;
  const content = document.getElementById('film-content');
  if (!content || !root) return { unmount() {} };

  document.body.classList.add('boy-hall');

  let data = null;
  let roster = [];
  try {
    const [stillsResponse, charactersResponse] = await Promise.all([
      fetch(DATA_URL),
      fetch(CHARACTERS_URL).catch(() => null),
    ]);
    if (stillsResponse.ok) data = await stillsResponse.json();
    if (charactersResponse?.ok) {
      const charactersData = await charactersResponse.json();
      roster = Array.isArray(charactersData?.characters) ? charactersData.characters : [];
    }
  } catch (error) {
    // The route still renders a fallback line if the map is unavailable.
  }

  const floors = Array.isArray(data?.floors) ? data.floors : [];
  const heroFile = data?.hero?.file || FALLBACK_HERO;

  const heroMedia = tag('div', 'boy-hero__media');
  heroMedia.dataset.boyInjected = 'hero';
  heroMedia.setAttribute('aria-hidden', 'true');
  const heroImage = tag('img');
  heroImage.src = heroFile;
  heroImage.alt = '';
  heroImage.decoding = 'async';
  heroMedia.append(heroImage);
  root.prepend(heroMedia);

  const route = tag('div', 'boy-route');
  route.dataset.boyInjected = 'route';

  const depth = tag('nav', 'boy-depth');
  depth.dataset.boyInjected = 'depth';
  const depthCap = tag('span', 'boy-depth__cap', NAV_LABEL[getLang()] || NAV_LABEL.ru);
  const depthList = tag('ol', 'boy-depth__list');
  depth.append(depthCap, depthList);
  route.append(depth);

  const sections = [];
  const links = [];
  const names = [];
  const captions = [];
  let heronArt = null;
  let heronImage = null;
  let sill02 = null;
  let section02 = null;
  let window04 = null;

  floors.forEach((floor, index) => {
    const layout = floor.layout || 'wide';
    const section = tag('section', `boy-floor boy-floor--${layout}`);
    section.id = `boy-floor-${floor.id}`;
    section.dataset.boyFloor = floor.id;
    if (floor.deepSill) section.classList.add('boy-floor--deep-sill');
    if (floor.glow) section.style.setProperty('--boy-glow', floor.glow);

    const room = tag('div', 'boy-room');

    if (floor.still) {
      const niche = tag('figure', 'boy-niche');
      const windowEl = tag('div', 'boy-niche__window');
      const image = tag('img', 'boy-niche__img');
      image.src = floor.still;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      windowEl.append(image);
      niche.append(windowEl);
      if (floor.id === '04') window04 = windowEl;
      if (floor.artifact) {
        const art = artifactFigure(floor.artifact);
        niche.append(art.figure);
        captions.push({ node: art.caption, item: floor.artifact });
        if (floor.id === '02') {
          heronArt = art.figure;
          heronImage = art.image;
        }
      }
      room.append(niche);
    } else if (layout === 'manual') {
      const manual = tag('div', 'boy-manual');
      const manualText = tag('p', 'boy-manual__text');
      manual.append(manualText);
      room.append(manual);
      section.__manual = manualText;
    }

    const plaque = tag('div', 'boy-plaque');
    if (layout === 'page') plaque.classList.add('boy-plaque--paper');
    const number = tag('p', 'boy-plaque__no', floor.id);
    const title = tag('h2', 'boy-plaque__title');
    title.id = `boy-floor-title-${floor.id}`;
    const lead = tag('p', 'boy-plaque__lead');
    plaque.append(number, title, lead);
    room.append(plaque);
    section.setAttribute('aria-labelledby', title.id);
    section.__copy = { title, lead };

    section.append(room);

    const sill = tag('div', 'boy-sill');
    sill.setAttribute('aria-hidden', 'true');
    const nextId = floors[index + 1]?.id;
    if (!nextId) sill.classList.add('boy-sill--end');
    sill.append(tag('span', 'boy-sill__no', nextId || ''));
    sill.append(tag('span', 'boy-sill__ripple'));
    section.append(sill);
    if (floor.id === '02') {
      sill02 = sill;
      section02 = section;
    }

    route.append(section);
    sections.push(section);

    const li = tag('li');
    const link = tag('a');
    link.href = `#boy-floor-${floor.id}`;
    link.dataset.boyDepth = floor.id;
    const no = tag('span', 'boy-depth__no', floor.id);
    const name = tag('span', 'boy-depth__name');
    link.append(no, name);
    li.append(link);
    depthList.append(li);
    links.push(link);
    names.push(name);
  });

  if (!floors.length) {
    route.append(tag('p', 'boy-route__fallback', 'Карта башни не загрузилась. Обнови страницу.'));
  }

  // Step 3: the character teaser is an inset inside the 07 narrative,
  // between the room and the 07->08 water border. No generic section, no full list.
  let inhabitants = null;
  const section07 = sections[6];
  if (section07) {
    inhabitants = buildInhabitants(roster);
    const sill07 = section07.querySelector('.boy-sill');
    if (sill07) section07.insertBefore(inhabitants.section, sill07);
    else section07.append(inhabitants.section);
  }

  // Step 4: the two final floors of the tower. The 08 sill now points to 09.
  const section08 = sections[7];
  if (section08) {
    const sill08 = section08.querySelector('.boy-sill');
    if (sill08) {
      sill08.classList.remove('boy-sill--end');
      const number = sill08.querySelector('.boy-sill__no');
      if (number) number.textContent = '09';
    }
  }

  const section09 = tag('section', 'boy-floor boy-floor--radio');
  section09.id = 'boy-floor-09';
  section09.dataset.boyFloor = '09';
  section09.style.setProperty('--boy-glow', EXTRA['09'].glow);
  const room09 = tag('div', 'boy-room boy-room--radio');
  const niche09 = tag('figure', 'boy-niche boy-niche--radio');
  const window09 = tag('div', 'boy-niche__window');
  const stone09 = tag('img', 'boy-niche__img');
  stone09.src = 'img/scenes/boy/boy-stone-world.webp';
  stone09.alt = '';
  stone09.loading = 'lazy';
  stone09.decoding = 'async';
  window09.append(stone09);
  niche09.append(window09);
  const fire09 = artifactFigure({
    file: 'img/scenes/boy/boy-fire-glow-artifact.webp',
    position: 'tr',
    kind: 'fire',
    caption: EXTRA['09'].fire,
  });
  niche09.append(fire09.figure);
  captions.push({ node: fire09.caption, item: EXTRA['09'].fire });
  const radio = tag('div', 'boy-radio');
  const radioLabel = tag('p', 'boy-radio__label');
  const radioPlayer = document.createElement('film-audio-player');
  radioPlayer.setAttribute('compact', '');
  radioPlayer.setAttribute('film-id', 'boy-heron');
  const radioNote = tag('p', 'boy-radio__note');
  radio.append(radioLabel, radioPlayer, radioNote);
  const plaque09 = extraPlaque(EXTRA['09'], '09');
  room09.append(niche09, plaque09.plaque, radio);
  section09.append(room09);
  const sill09 = tag('div', 'boy-sill');
  sill09.setAttribute('aria-hidden', 'true');
  sill09.append(tag('span', 'boy-sill__no', '10'));
  sill09.append(tag('span', 'boy-sill__ripple'));
  section09.append(sill09);
  section09.setAttribute('aria-labelledby', plaque09.title.id);
  section09.__copy = { title: plaque09.title, lead: plaque09.lead };
  route.append(section09);

  const section10 = tag('section', 'boy-floor boy-floor--trailer');
  section10.id = 'boy-floor-10';
  section10.dataset.boyFloor = '10';
  section10.style.setProperty('--boy-glow', EXTRA['10'].glow);
  const room10 = tag('div', 'boy-room boy-room--trailer');
  const world10 = tag('img', 'boy-trailer__world');
  world10.src = 'img/scenes/boy/boy-estate-bg.webp';
  world10.alt = '';
  world10.loading = 'lazy';
  world10.decoding = 'async';
  world10.setAttribute('aria-hidden', 'true');
  room10.append(world10);
  const trailer = tag('div', 'boy-trailer');
  const trailerFrame = tag('div', 'boy-trailer__frame');
  trailerFrame.dataset.boyTrailerFrame = '';
  const trailerPoster = tag('div', 'boy-trailer__poster');
  trailerPoster.style.backgroundImage = "url('img/covers/boy-heron.webp')";
  trailerPoster.setAttribute('aria-hidden', 'true');
  const trailerSlot = tag('div', 'boy-trailer__slot');
  const filmPlayerSlot = document.getElementById('film-player-slot');
  if (filmPlayerSlot) trailerSlot.append(filmPlayerSlot);
  const trailerHandle = tag('button', 'boy-trailer__handle');
  trailerHandle.type = 'button';
  trailerHandle.dataset.boyTrailerHandle = '';
  trailerHandle.setAttribute('aria-label', EXTRA['10'].handle.ru);
  trailerHandle.append(tag('span', 'boy-trailer__handle-grip'));
  trailerFrame.append(trailerPoster, trailerSlot, trailerHandle);
  const trailerHint = tag('p', 'boy-trailer__hint');
  const trailerCredit = tag('p', 'boy-trailer__credit');
  trailer.append(trailerFrame, trailerHint, trailerCredit);
  const plaque10 = extraPlaque(EXTRA['10'], '10');
  room10.append(trailer, plaque10.plaque);
  section10.append(room10);
  const sill10 = tag('div', 'boy-sill boy-sill--end');
  sill10.setAttribute('aria-hidden', 'true');
  sill10.append(tag('span', 'boy-sill__no', ''));
  section10.append(sill10);
  section10.setAttribute('aria-labelledby', plaque10.title.id);
  section10.__copy = { title: plaque10.title, lead: plaque10.lead };
  route.append(section10);

  let trailerResizer = null;

  // One film audio core: the radio floor owns the compact player; drop the
  // generic auto-mounted fixed widget if it appeared before this scene.
  document.querySelectorAll('film-audio-player:not([compact])').forEach((element) => element.remove());

  const extraSections = [section09, section10];
  const extraIds = ['09', '10'];
  extraSections.forEach((section, index) => {
    const id = extraIds[index];
    sections.push(section);
    const li = tag('li');
    const link = tag('a');
    link.href = `#boy-floor-${id}`;
    link.dataset.boyDepth = id;
    const no = tag('span', 'boy-depth__no', id);
    const name = tag('span', 'boy-depth__name');
    link.append(no, name);
    li.append(link);
    depthList.append(li);
    links.push(link);
    names.push(name);
  });

  content.prepend(route);
  trailerResizer = setupTrailerResizer(trailerFrame, trailerHandle);

  const replaced = REPLACED.map((id) => {
    const node = document.getElementById(id);
    if (!node) return null;
    const wasHidden = node.hidden;
    node.hidden = true;
    node.classList.add('boy-replaced');
    return { node, wasHidden };
  }).filter(Boolean);

  const moment = setupHeronMoment({ heronArt, heronImage, sill02, section02, window04 });

  const applyLang = (lang = getLang()) => {
    depthCap.textContent = NAV_LABEL[lang] || NAV_LABEL.ru;
    depth.setAttribute('aria-label', NAV_LABEL[lang] || NAV_LABEL.ru);
    floors.forEach((floor, index) => {
      const titleText = floor.title?.[lang] || floor.title?.ru || '';
      const leadText = floor.lead?.[lang] || floor.lead?.ru || '';
      sections[index].__copy.title.textContent = titleText;
      sections[index].__copy.lead.textContent = leadText;
      names[index].textContent = titleText;
      links[index].setAttribute(
        'aria-label',
        `${lang === 'ru' ? 'Этаж' : 'Floor'} ${floor.id}: ${titleText}`,
      );
      links[index].title = `${floor.id} · ${titleText}`;
      if (sections[index].__manual) {
        const manual = floor.manual?.[lang] || floor.manual?.ru
          || MANUAL_FALLBACK[lang] || MANUAL_FALLBACK.ru;
        sections[index].__manual.textContent = manual;
      }
    });
    captions.forEach(({ node, item }) => {
      node.textContent = item.caption?.[lang] || item.caption?.ru || '';
    });
    extraSections.forEach((section, index) => {
      const id = extraIds[index];
      const extra = EXTRA[id];
      const titleText = extra.title[lang] || extra.title.ru;
      const leadText = extra.lead[lang] || extra.lead.ru;
      section.__copy.title.textContent = titleText;
      section.__copy.lead.textContent = leadText;
      const navIndex = 8 + index;
      names[navIndex].textContent = titleText;
      links[navIndex].setAttribute(
        'aria-label',
        `${lang === 'ru' ? 'Этаж' : 'Floor'} ${id}: ${titleText}`,
      );
      links[navIndex].title = `${id} · ${titleText}`;
    });
    inhabitants?.applyLang(lang);
    radioLabel.textContent = EXTRA['09'].label[lang] || EXTRA['09'].label.ru;
    radioNote.textContent = EXTRA['09'].note[lang] || EXTRA['09'].note.ru;
    trailerHint.textContent = EXTRA['10'].hint[lang] || EXTRA['10'].hint.ru;
    trailerCredit.textContent = EXTRA['10'].credit[lang] || EXTRA['10'].credit.ru;
    trailerHandle.setAttribute('aria-label', EXTRA['10'].handle[lang] || EXTRA['10'].handle.ru);
    moment?.applyLang(lang);
  };

  const header = document.querySelector('.site-header');
  const measure = () => {
    if (header) {
      document.body.style.setProperty(
        '--boy-nav-height',
        `${Math.ceil(header.getBoundingClientRect().height)}px`,
      );
    }
    const mobile = window.matchMedia('(max-width: 900px)').matches;
    const depthHeight = mobile ? Math.ceil(depth.getBoundingClientRect().height) : 0;
    const navHeight = header ? Math.ceil(header.getBoundingClientRect().height) : 63;
    document.body.style.setProperty(
      '--boy-anchor-offset',
      `${navHeight + depthHeight + 14}px`,
    );
  };
  measure();

  const navObserver = typeof ResizeObserver === 'function' && header
    ? new ResizeObserver(measure)
    : null;
  navObserver?.observe(header);
  const media = window.matchMedia('(max-width: 900px)');
  const onMedia = () => measure();
  media.addEventListener?.('change', onMedia);

  let activeObserver = null;
  let ambientObserver = null;
  if ('IntersectionObserver' in window) {
    activeObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const index = sections.indexOf(entry.target);
        if (index < 0) return;
        sections.forEach((section) => section.classList.remove('is-active'));
        links.forEach((link) => {
          link.classList.remove('is-active');
          link.removeAttribute('aria-current');
        });
        entry.target.classList.add('is-active');
        links[index]?.classList.add('is-active');
        links[index]?.setAttribute('aria-current', 'true');
        if (window.matchMedia('(max-width: 900px)').matches && links[index]) {
          // Scroll the strip itself, never the page: scrollIntoView would
          // move the document and read as a scroll-reveal while reading a floor.
          const link = links[index];
          const left = link.offsetLeft - (depth.clientWidth - link.offsetWidth) / 2;
          depth.scrollTo({ left: Math.max(0, left), behavior: 'auto' });
        }
      });
    }, { rootMargin: '-46% 0px -46% 0px', threshold: 0 });

    ambientObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-near', entry.isIntersecting);
      });
    }, { rootMargin: '140px 0px 140px 0px', threshold: 0 });

    sections.forEach((section) => {
      activeObserver.observe(section);
      ambientObserver.observe(section);
    });
  }

  applyLang();
  sections[0]?.classList.add('is-active', 'is-near');
  links[0]?.classList.add('is-active');
  links[0]?.setAttribute('aria-current', 'true');
  document.body.classList.add('boy-ready');

  const offLang = onLangChange(applyLang);

  return {
    unmount() {
      activeObserver?.disconnect();
      ambientObserver?.disconnect();
      navObserver?.disconnect();
      media.removeEventListener?.('change', onMedia);
      moment?.cleanup();
      trailerResizer?.destroy();
      offLang?.();
      heroMedia.remove();
      route.remove();
      replaced.forEach(({ node, wasHidden }) => {
        node.classList.remove('boy-replaced');
        node.hidden = wasHidden;
      });
      document.body.classList.remove('boy-hall', 'boy-ready');
      document.body.style.removeProperty('--boy-nav-height');
      document.body.style.removeProperty('--boy-anchor-offset');
    },
    onEffects() {
      // Ambient sills are CSS-only; reduced motion restores a still frame.
    },
    resize: measure,
  };
}
