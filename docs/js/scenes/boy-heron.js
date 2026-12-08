// Boy and the Heron: step-1 "tower inside" frame + step-2 heron-call moment.
// Each floor is a niche in the tower wall; labels are mounted plaques/swatches.
// Real stills only: no procedural scenery; one rAF impulse for the heron call.
import { getLang, onLangChange } from '../i18n.js';

const DATA_URL = 'data/boy-stills.json?v=20261207-qa12';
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
const HERON_REVEAL = {
  label: { ru: 'Показать истинный облик цапли', en: 'Show the heron’s true form' },
  hint: { ru: 'Коснись цапли · истинный облик', en: 'Touch the heron · true form' },
  trueHint: { ru: 'Вернуть облик птицы', en: 'Return to the bird' },
};
const CHARACTERS_URL = 'data/boy-heron-characters.json?v=20261207-qa12';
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
    note: { ru: 'Дзё Хисаиси · музыка башни', en: 'Joe Hisaishi · the tower score' },
    manual: { ru: 'кадр: огонь в каменном очаге', en: 'still: fire in the stone hearth' },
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

const BUILD_COPY = {
  ru: {
    label: 'сложи башню',
    aria: 'Сложить башню из камней',
    stages: ['поставить камень', 'камень 1 / 3', 'камень 2 / 3', 'башня держится'],
  },
  en: {
    label: 'build the tower',
    aria: 'Build the tower from stones',
    stages: ['place a stone', 'stone 1 / 3', 'stone 2 / 3', 'the tower holds'],
  },
};

function createBlockTower() {
  const button = tag('button', 'boy-build');
  button.type = 'button';
  button.dataset.stage = '0';
  const label = tag('span', 'boy-build__label');
  const stack = tag('span', 'boy-build__stack');
  const glow = tag('span', 'boy-build__glow');
  glow.setAttribute('aria-hidden', 'true');
  [1, 2, 3].forEach((n) => {
    const block = tag('span', `boy-build__block boy-build__block--${n}`);
    block.setAttribute('aria-hidden', 'true');
    stack.append(block);
  });
  stack.append(glow);
  const read = tag('span', 'boy-build__read');
  read.setAttribute('aria-live', 'polite');
  button.append(label, stack, read);

  let stage = 0;
  const apply = (lang = getLang()) => {
    const copy = BUILD_COPY[lang] || BUILD_COPY.ru;
    button.dataset.stage = String(stage);
    button.setAttribute('aria-label', `${copy.aria}: ${copy.stages[stage]}`);
    label.textContent = copy.label;
    read.textContent = copy.stages[stage];
    button.classList.toggle('is-complete', stage === 3);
  };
  const onClick = () => {
    stage = stage >= 3 ? 0 : stage + 1;
    apply();
  };
  button.addEventListener('click', onClick);
  apply();
  return { element: button, applyLang: apply };
}

function setupHeronReveal(windowEl, hint) {
  if (!windowEl) return null;
  const toggle = (force) => {
    const next = typeof force === 'boolean' ? force : !windowEl.classList.contains('is-true');
    windowEl.classList.toggle('is-true', next);
    windowEl.setAttribute('aria-pressed', String(next));
    const lang = getLang();
    windowEl.setAttribute('aria-label', HERON_REVEAL[next ? 'trueHint' : 'label'][lang] || HERON_REVEAL.label.ru);
    if (hint) hint.textContent = HERON_REVEAL[next ? 'trueHint' : 'hint'][lang] || HERON_REVEAL.hint.ru;
    return next;
  };
  const onClick = () => toggle();
  const onKey = (event) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault();
      toggle();
    }
  };
  windowEl.addEventListener('click', onClick);
  windowEl.addEventListener('keydown', onKey);
  return {
    toggle,
    applyLang(lang = getLang()) {
      const trueForm = windowEl.classList.contains('is-true');
      windowEl.setAttribute('aria-label', HERON_REVEAL[trueForm ? 'trueHint' : 'label'][lang] || HERON_REVEAL.label.ru);
      if (hint) hint.textContent = HERON_REVEAL[trueForm ? 'trueHint' : 'hint'][lang] || HERON_REVEAL.hint.ru;
    },
    cleanup() {
      windowEl.removeEventListener('click', onClick);
      windowEl.removeEventListener('keydown', onKey);
      windowEl.classList.remove('is-true');
      windowEl.removeAttribute('aria-pressed');
      windowEl.removeAttribute('aria-label');
      windowEl.removeAttribute('role');
      windowEl.removeAttribute('tabindex');
      windowEl.classList.remove('boy-heron-reveal');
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

  const depth = tag('nav', 'boy-depth boy-depth--drawer');
  depth.dataset.boyInjected = 'depth';
  const depthCap = tag('span', 'boy-depth__cap', NAV_LABEL[getLang()] || NAV_LABEL.ru);
  const depthPanel = tag('div', 'boy-depth__panel');
  const depthTitle = tag('p', 'boy-depth__title');
  const depthList = tag('ol', 'boy-depth__list');
  depthList.id = 'boy-depth-list';
  const depthClose = tag('button', 'boy-depth__close', '×');
  depthClose.type = 'button';
  depthClose.setAttribute('aria-label', getLang() === 'en' ? 'Close the tower levels' : 'Закрыть уровни башни');
  depthClose.addEventListener('click', () => setDepthOpen(false));
  depthPanel.append(depthTitle, depthClose, depthList);

  const depthToggle = tag('button', 'boy-depth__toggle');
  depthToggle.type = 'button';
  depthToggle.setAttribute('aria-expanded', 'false');
  depthToggle.setAttribute('aria-controls', 'boy-depth-list');
  const depthIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  depthIcon.setAttribute('viewBox', '0 0 24 24');
  depthIcon.setAttribute('aria-hidden', 'true');
  depthIcon.innerHTML = '<path d="M9 2h6v3H9zM8 6h8v3H8zM7 10h10v3H7zM6 14h12v3H6zM5 18h14v3H5z"/>';
  depthToggle.append(depthIcon, depthCap);

  const setDepthOpen = (open) => {
    depth.classList.toggle('is-open', open);
    depthToggle.setAttribute('aria-expanded', String(open));
  };
  depthToggle.addEventListener('click', () => {
    setDepthOpen(!depth.classList.contains('is-open'));
  });
  const onDepthKey = (event) => {
    if (event.key === 'Escape' && depth.classList.contains('is-open')) {
      setDepthOpen(false);
      depthToggle.focus();
    }
  };
  const onDepthPointer = (event) => {
    if (depth.classList.contains('is-open') && !depth.contains(event.target)) {
      setDepthOpen(false);
    }
  };
  document.addEventListener('keydown', onDepthKey);
  document.addEventListener('pointerdown', onDepthPointer);

  depth.append(depthToggle, depthPanel);
  depthPanel.addEventListener('click', (event) => {
    if (event.target.closest('a')) setDepthOpen(false);
  });
  route.append(depth);

  const sections = [];
  const links = [];
  const names = [];
  let builder = null;
  let heronWindow = null;
  let heronTrue = null;
  let heronHint = null;

  floors.forEach((floor, index) => {
    const layout = floor.layout || 'wide';
    const section = tag('section', `boy-floor boy-floor--${layout}`);
    section.id = `boy-floor-${floor.id}`;
    section.dataset.boyFloor = floor.id;
    section.classList.add(`boy-tone-${floor.tone || 'dark'}`);
    if (floor.plaqueSide === 'right') section.classList.add('boy-plaque-right');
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
      if (floor.id === '02') {
        heronTrue = tag('img', 'boy-niche__true');
        heronTrue.src = 'img/scenes/boy/boy-heron-true.webp';
        heronTrue.alt = '';
        heronTrue.loading = 'lazy';
        heronTrue.decoding = 'async';
        windowEl.append(heronTrue);
        heronHint = tag('span', 'boy-heron-hint');
        windowEl.classList.add('boy-heron-reveal');
        windowEl.setAttribute('role', 'button');
        windowEl.tabIndex = 0;
        windowEl.setAttribute('aria-pressed', 'false');
        heronWindow = windowEl;
      }
      niche.append(windowEl);
      if (floor.id === '04') {
        builder = createBlockTower();
        windowEl.append(builder.element);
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
    if (layout === 'page' || floor.id === '08') plaque.classList.add('boy-plaque--paper');
    const number = tag('p', 'boy-plaque__no', floor.id);
    const title = tag('h2', 'boy-plaque__title');
    title.id = `boy-floor-title-${floor.id}`;
    const lead = tag('p', 'boy-plaque__lead');
    plaque.append(number, title, lead);
    if (floor.id === '02' && heronHint) plaque.append(heronHint);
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

    route.append(section);
    sections.push(section);

    const li = tag('li');
    const link = tag('a');
    link.href = `#boy-floor-${floor.id}`;
    link.dataset.boyDepth = floor.id;
    const no = tag('span', 'boy-depth__no', floor.id);
    const name = tag('span', 'boy-depth__name');
    link.append(no, name);
    link.addEventListener('click', () => setDepthOpen(false));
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

  const section09 = tag('section', 'boy-floor boy-floor--radio boy-floor--manual boy-tone-dark');
  section09.id = 'boy-floor-09';
  section09.dataset.boyFloor = '09';
  section09.style.setProperty('--boy-glow', EXTRA['09'].glow);
  const room09 = tag('div', 'boy-room boy-room--radio');
  const manual09 = tag('div', 'boy-manual boy-manual--hearth');
  const hearth09 = tag('img', 'boy-manual__img');
  hearth09.src = 'img/scenes/boy/boy-hearth.webp?v=20261207-qa12';
  hearth09.alt = '';
  hearth09.loading = 'lazy';
  hearth09.decoding = 'async';
  const manualText09 = tag('p', 'boy-manual__text');
  manual09.append(hearth09, manualText09);
  const radio = tag('div', 'boy-radio');
  const radioLabel = tag('p', 'boy-radio__label');
  const radioPlayer = document.createElement('film-audio-player');
  radioPlayer.setAttribute('compact', '');
  radioPlayer.setAttribute('film-id', 'boy-heron');
  const radioNote = tag('p', 'boy-radio__note');
  radio.append(radioLabel, radioPlayer, radioNote);
  const plaque09 = extraPlaque(EXTRA['09'], '09');
  room09.append(manual09, plaque09.plaque, radio);
  section09.append(room09);
  const sill09 = tag('div', 'boy-sill');
  sill09.setAttribute('aria-hidden', 'true');
  sill09.append(tag('span', 'boy-sill__no', '10'));
  sill09.append(tag('span', 'boy-sill__ripple'));
  section09.append(sill09);
  section09.setAttribute('aria-labelledby', plaque09.title.id);
  section09.__copy = { title: plaque09.title, lead: plaque09.lead };
  route.append(section09);

  const section10 = tag('section', 'boy-floor boy-floor--trailer boy-tone-light');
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
  // Label and lead sit above the trailer frame, not below it.
  room10.append(plaque10.plaque, trailer);
  section10.append(room10);
  const sill10 = tag('div', 'boy-sill boy-sill--end');
  sill10.setAttribute('aria-hidden', 'true');
  sill10.append(tag('span', 'boy-sill__no', ''));
  section10.append(sill10);
  section10.setAttribute('aria-labelledby', plaque10.title.id);
  section10.__copy = { title: plaque10.title, lead: plaque10.lead };
  route.append(section10);

  let trailerResizer = null;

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
    link.addEventListener('click', () => setDepthOpen(false));
    li.append(link);
    depthList.append(li);
    links.push(link);
    names.push(name);
  });

  content.prepend(route);

  // The generic "Музыка и создатели" tab should land on the radio floor
  // that owns the music, not on the removed legacy section.
  const musicNav = document.querySelector('#film-subnav a[href="#crew"]');
  if (musicNav) musicNav.setAttribute('href', '#boy-floor-09');

  trailerResizer = setupTrailerResizer(trailerFrame, trailerHandle);

  const replaced = REPLACED.map((id) => {
    const node = document.getElementById(id);
    if (!node) return null;
    const wasHidden = node.hidden;
    node.hidden = true;
    node.classList.add('boy-replaced');
    return { node, wasHidden };
  }).filter(Boolean);

  const heronReveal = setupHeronReveal(heronWindow, heronHint);

  const applyLang = (lang = getLang()) => {
    const floorsLabel = NAV_LABEL[lang] || NAV_LABEL.ru;
    const total = links.length;
    const floorsWord = lang === 'en'
      ? (total === 1 ? 'level' : 'levels')
      : (total % 10 === 1 && total % 100 !== 11
        ? 'этаж'
        : [2, 3, 4].includes(total % 10) && ![12, 13, 14].includes(total % 100)
          ? 'этажа'
          : 'этажей');
    depthCap.textContent = floorsLabel;
    depthTitle.textContent = lang === 'en'
      ? `Tower · ${total} ${floorsWord}`
      : `Башня · ${total} ${floorsWord}`;
    depthClose.setAttribute(
      'aria-label',
      lang === 'en' ? 'Close the tower levels' : 'Закрыть уровни башни',
    );
    depth.setAttribute('aria-label', floorsLabel);
    depthToggle.setAttribute(
      'aria-label',
      lang === 'en' ? `${floorsLabel}: open the tower levels` : `${floorsLabel}: открыть уровни башни`,
    );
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
    builder?.applyLang(lang);
    radioLabel.textContent = EXTRA['09'].label[lang] || EXTRA['09'].label.ru;
    radioNote.textContent = EXTRA['09'].note[lang] || EXTRA['09'].note.ru;
    manualText09.textContent = EXTRA['09'].manual[lang] || EXTRA['09'].manual.ru;
    trailerHint.textContent = EXTRA['10'].hint[lang] || EXTRA['10'].hint.ru;
    trailerCredit.textContent = EXTRA['10'].credit[lang] || EXTRA['10'].credit.ru;
    trailerHandle.setAttribute('aria-label', EXTRA['10'].handle[lang] || EXTRA['10'].handle.ru);
    heronReveal?.applyLang(lang);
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
      document.removeEventListener('keydown', onDepthKey);
      document.removeEventListener('pointerdown', onDepthPointer);
      heronReveal?.cleanup();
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
