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
  try {
    const response = await fetch(DATA_URL);
    if (response.ok) data = await response.json();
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

  content.prepend(route);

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
