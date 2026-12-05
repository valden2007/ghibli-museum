// Boy and the Heron: step-1 tower-layers frame. Real stills only; no canvas,
// no procedural scenery. The only ambient movement is a CSS water ripple on
// the floor borders, paused by IntersectionObserver when a floor is away.
import { getLang, onLangChange } from '../i18n.js';

const DATA_URL = 'data/boy-stills.json?v=20261210-boy2';
const NAV_LABEL = { ru: 'Этажи', en: 'Floors' };
const MANUAL_EN = 'still: distant parakeet wave — manual drop';
const REPLACED = [
  'world', 'plot', 'characters', 'creation', 'inspiration', 'crew',
  'music', 'facts', 'themes', 'gallery', 'opinion', 'trailer', 'sources',
];

function tag(name, className, text) {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function artifactFigure(item, className = 'boy-artifact') {
  const figure = tag('figure', className);
  const image = tag('img');
  image.src = item.file;
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  figure.append(image);
  const caption = tag('figcaption');
  figure.append(caption);
  return { figure, caption };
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
    // The frame still renders as manual slots if the map is unavailable.
  }

  const floors = Array.isArray(data?.floors) ? data.floors : [];
  const heroFile = data?.hero?.file || 'img/scenes/boy/boy-tower-scaffold-bg.webp';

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
  const nav = tag('nav', 'boy-tower-nav');
  nav.dataset.boyInjected = 'nav';
  nav.setAttribute('aria-label', NAV_LABEL[getLang()] || NAV_LABEL.ru);
  const navLabel = tag('span', 'boy-tower-nav__label', NAV_LABEL[getLang()] || NAV_LABEL.ru);
  const navList = tag('ol', 'boy-tower-nav__list');
  nav.append(navLabel, navList);

  const floorEls = [];
  const links = [];
  const captions = [];

  floors.forEach((floor) => {
    const section = tag('section', 'boy-floor');
    section.id = `boy-floor-${floor.id}`;
    section.dataset.boyFloor = floor.id;
    if (floor.artifactOnly) section.classList.add('boy-floor--artifact');
    if (!floor.file && !floor.artifactOnly) section.classList.add('boy-floor--manual');

    const stage = tag('div', 'boy-floor__stage');

    if (floor.file) {
      const figure = tag('figure', 'boy-floor__still');
      const image = tag('img');
      image.src = floor.file;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      figure.append(image);
      if (floor.artifact) {
        const art = artifactFigure(floor.artifact, 'boy-floor__artifact');
        figure.append(art.figure);
        captions.push({ node: art.caption, item: floor.artifact });
      }
      stage.append(figure);
    } else if (floor.artifactOnly && floor.artifact) {
      if (floor.bg) {
        const backdrop = tag('img', 'boy-floor__backdrop');
        backdrop.src = floor.bg;
        backdrop.alt = '';
        backdrop.loading = 'lazy';
        backdrop.decoding = 'async';
        backdrop.setAttribute('aria-hidden', 'true');
        stage.append(backdrop);
      }
      const art = artifactFigure(floor.artifact, 'boy-artifact boy-floor__artifact-card');
      stage.append(art.figure);
      captions.push({ node: art.caption, item: floor.artifact });
    } else {
      if (floor.bg) {
        const backdrop = tag('img', 'boy-floor__backdrop');
        backdrop.src = floor.bg;
        backdrop.alt = '';
        backdrop.loading = 'lazy';
        backdrop.decoding = 'async';
        backdrop.setAttribute('aria-hidden', 'true');
        stage.append(backdrop);
      }
      const slot = tag('div', 'boy-floor__manual');
      slot.dataset.manual = 'true';
      stage.append(slot);
      captions.push({ node: slot, item: null, manual: floor.manual });
    }

    section.append(stage);

    const water = tag('div', 'boy-floor__water');

    const copy = tag('div', 'boy-floor__copy boy-glass');
    const index = tag('p', 'boy-floor__index', floor.id);
    const title = tag('h2', 'boy-floor__title');
    const lead = tag('p', 'boy-floor__lead');
    copy.append(index, title, lead);
    water.append(copy);
    section.append(water);

    route.append(section);
    floorEls.push(section);

    const li = tag('li');
    const link = tag('a');
    link.href = `#boy-floor-${floor.id}`;
    link.textContent = floor.id;
    link.dataset.boyNav = floor.id;
    li.append(link);
    navList.append(li);
    links.push(link);

    section.__boyCopy = { title, lead };
  });

  if (!floors.length) {
    route.append(tag('p', 'boy-route__fallback', 'Карта башни не загрузилась. Обнови страницу.'));
  }

  content.prepend(route);
  document.body.append(nav);

  const replaced = REPLACED.map((id) => {
    const node = document.getElementById(id);
    if (!node) return null;
    const wasHidden = node.hidden;
    node.hidden = true;
    node.classList.add('boy-replaced');
    return { node, wasHidden };
  }).filter(Boolean);

  const applyLang = (lang = getLang()) => {
    navLabel.textContent = NAV_LABEL[lang] || NAV_LABEL.ru;
    nav.setAttribute('aria-label', NAV_LABEL[lang] || NAV_LABEL.ru);
    floors.forEach((floor, index) => {
      const section = floorEls[index];
      const titleText = floor.title?.[lang] || floor.title?.ru || floor.title?.en || '';
      const leadText = floor.lead?.[lang] || floor.lead?.ru || floor.lead?.en || '';
      section.__boyCopy.title.textContent = titleText;
      section.__boyCopy.lead.textContent = leadText;
      section.__boyCopy.title.dataset.boyLang = lang;
      links[index].setAttribute(
        'aria-label',
        `${lang === 'ru' ? 'Этаж' : 'Floor'} ${floor.id}: ${titleText}`,
      );
    });
    captions.forEach(({ node, item, manual }) => {
      if (item) {
        node.textContent = item.caption?.[lang] || item.caption?.ru || '';
      } else {
        node.textContent = lang === 'en' ? MANUAL_EN : (manual || MANUAL_EN);
      }
    });
  };

  const header = document.querySelector('.site-header');
  const measure = () => {
    if (header) {
      document.body.style.setProperty('--boy-nav-height', `${Math.ceil(header.getBoundingClientRect().height)}px`);
    }
  };
  measure();
  const navObserver = typeof ResizeObserver === 'function' && header
    ? new ResizeObserver(measure)
    : null;
  navObserver?.observe(header);

  let activeObserver = null;
  let ambientObserver = null;
  if ('IntersectionObserver' in window) {
    activeObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const index = floorEls.indexOf(entry.target);
        if (index < 0) return;
        floorEls.forEach((floor) => floor.classList.remove('is-active'));
        links.forEach((link) => {
          link.classList.remove('is-active');
          link.removeAttribute('aria-current');
        });
        entry.target.classList.add('is-active');
        links[index]?.classList.add('is-active');
        links[index]?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });

    ambientObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-near', entry.isIntersecting);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.04 });

    floorEls.forEach((section) => {
      activeObserver.observe(section);
      ambientObserver.observe(section);
    });
  }

  applyLang();
  links[0]?.classList.add('is-active');
  links[0]?.setAttribute('aria-current', 'true');
  floorEls[0]?.classList.add('is-active', 'is-near');
  document.body.classList.add('boy-ready');

  const offLang = onLangChange(applyLang);

  return {
    unmount() {
      activeObserver?.disconnect();
      ambientObserver?.disconnect();
      navObserver?.disconnect();
      offLang?.();
      heroMedia.remove();
      nav.remove();
      route.remove();
      replaced.forEach(({ node, wasHidden }) => {
        node.classList.remove('boy-replaced');
        node.hidden = wasHidden;
      });
      document.body.classList.remove('boy-hall', 'boy-ready');
      document.body.style.removeProperty('--boy-nav-height');
    },
    onEffects() {
      // Ambient water is CSS-only; reduced-motion handles it.
    },
    resize: measure,
  };
}
