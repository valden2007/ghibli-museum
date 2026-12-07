import { loadTimeline, loadFilms } from './data.js';
import { getLang, onLangChange } from './i18n.js';

const NEUTRAL_PALETTE = ['#2f5d3a', '#6b8f4e', '#a8c09a', '#d9c9a3', '#7a6a55'];
let timelineLangBound = false;

function eraFor(year) {
  const y = Number(year) || 0;
  if (y <= 1992) return { ru: '1985–1992 · Основание', en: '1985–1992 · Founding' };
  if (y <= 2004) return { ru: '1995–2004 · Признание', en: '1995–2004 · Recognition' };
  if (y <= 2014) return { ru: '2006–2014 · Смена поколений', en: '2006–2014 · Generations' };
  return { ru: '2016–2024 · Новая эра', en: '2016–2024 · New era' };
}

export async function initTimeline() {
  const container = document.querySelector('#timeline-list');
  const yearEl = document.querySelector('#timeline-year');
  const titleEl = document.querySelector('#timeline-title');
  const eraEl = document.querySelector('#timeline-era');
  const leadEl = document.querySelector('#timeline-lead');
  const frameEl = document.querySelector('#timeline-frame');
  const imageEl = document.querySelector('#timeline-image');
  const linkEl = document.querySelector('#timeline-link');
  const filmLinkEl = document.querySelector('#timeline-film-link');
  const reelEl = document.querySelector('#timeline-reel');
  const section = document.querySelector('#timeline');
  const timeline = document.querySelector('.timeline');
  if (!container || !timeline) return;

  let items;
  let films = [];
  try {
    const tr = await fetch('data/timeline.json?v=5');
    const data = tr.ok ? await tr.json() : null;
    items = Array.isArray(data) ? data : (data && data.milestones) ? data.milestones : await loadTimeline();
    films = await loadFilms();
  } catch (e) {
    console.error(e);
    return;
  }

  const lang = getLang();
  container.innerHTML = '';

  // weather + creature layer host (created once)
  let weatherHost = section.querySelector('.timeline-weather');
  if (!weatherHost) {
    weatherHost = document.createElement('div');
    weatherHost.className = 'timeline-weather';
    weatherHost.setAttribute('aria-hidden', 'true');
    section.prepend(weatherHost);
  }
  let creatureEl = null;

  function paletteFor(item) {
    const fid = item.relatedFilms && item.relatedFilms[0];
    const film = fid ? films.find((f) => f.id === fid) : null;
    return film && Array.isArray(film.palette) ? film.palette : NEUTRAL_PALETTE;
  }

  function applyWorld(item) {
    const pal = paletteFor(item);
    pal.forEach((c, i) => section.style.setProperty(`--c${i + 1}`, c));

    // Keep the era palette and optional static image slot; home stays calm.
    weatherHost.innerHTML = '';

    // creature
    if (creatureEl) { creatureEl.remove(); creatureEl = null; }
    const creature = item.creature;
    if (creature && creature.file) {
      const img = new Image();
      img.onload = () => {
        creatureEl = document.createElement('img');
        creatureEl.className = 'timeline-creature';
        creatureEl.src = creature.file;
        creatureEl.alt = creature.alt ? (creature.alt[lang] || creature.alt.ru) : '';
        creatureEl.setAttribute('aria-hidden', 'true');
        weatherHost.append(creatureEl);
      };
      img.onerror = () => {
        console.log(`missing creature: ${creature.file}`);
      };
      img.src = creature.file;
    } else if (creature && (creature.file === null || creature.file === undefined)) {
      console.log(`missing creature: docs/img/milestones/creatures/${item.slug}.png`);
    }
  }

  const pad = (value) => String(value).padStart(2, '0');
  items.forEach((item, index) => {
    const el = document.createElement('article');
    el.className = 'timeline-item';
    el.dataset.index = String(index);
    const title = item.title[lang] || item.title.ru;
    const filmId = item.relatedFilms && item.relatedFilms[0];
    const image = item.image || item.still || '';
    const era = eraFor(item.year);
    const eraText = era[lang] || era.ru;
    el.innerHTML = `
      <div class="timeline-item-media">
        ${image ? `<img src="${image}" alt="${title}" loading="lazy" decoding="async">` : '<span class="timeline-item-media__empty" aria-hidden="true"></span>'}
        <span class="timeline-item-frame">${pad(index + 1)}</span>
      </div>
      <div class="timeline-item-body">
        <p class="timeline-item-era">${eraText}</p>
        <div class="timeline-item-year">${item.year}</div>
        <h3 class="timeline-item-title">${title}</h3>
        <p class="timeline-item-text">${item.text[lang] || item.text.ru}</p>
        <div class="timeline-item-links">
          <a class="timeline-item-more" href="history.html#${encodeURIComponent(item.slug)}">${lang === 'en' ? 'Details →' : 'Подробнее →'}</a>
          ${filmId ? `<a class="timeline-item-hall" href="film.html?id=${encodeURIComponent(filmId)}">${lang === 'en' ? 'Enter the hall →' : 'Смотреть зал →'}</a>` : ''}
        </div>
      </div>
    `;
    container.append(el);
  });

  // rail + nodes
  let rail = timeline.querySelector('.timeline-rail');
  if (rail) rail.remove();
  rail = document.createElement('div');
  rail.className = 'timeline-rail';
  rail.innerHTML = '<svg preserveAspectRatio="none"><line x1="50%" y1="0" x2="50%" y2="100%" stroke="var(--color-border)" stroke-width="2" stroke-dasharray="6 6"/><line class="rail-progress" x1="50%" y1="0" x2="50%" y2="100%" stroke="var(--timeline-accent, var(--color-accent))" stroke-width="2" stroke-dasharray="1000" stroke-dashoffset="1000"/></svg>';
  timeline.append(rail);
  const progressLine = rail.querySelector('.rail-progress');

  container.querySelectorAll('.timeline-item').forEach((el) => {
    const node = document.createElement('span');
    node.className = 'timeline-node';
    node.style.top = '12px';
    el.prepend(node);
  });

  function positionNodes() {
    const timelineRect = timeline.getBoundingClientRect();
    container.querySelectorAll('.timeline-item').forEach((el) => {
      const node = el.querySelector('.timeline-node');
      if (!node) return;
      const r = el.getBoundingClientRect();
      const top = r.top - timelineRect.top + 14;
      node.style.top = `${top}px`;
    });
  }
  positionNodes();
  window.addEventListener('resize', positionNodes, { passive: true });

  // Reveal only; the active state is driven by the reading line below.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });

  container.querySelectorAll('.timeline-item').forEach((el) => io.observe(el));

  let activeIndex = -1;

  function setActive(index) {
    if (index === activeIndex) return;
    activeIndex = index;
    const item = items[index];
    if (!item) return;
    updatePanel(item, section, yearEl, titleEl);
    applyWorld(item);
    container.querySelectorAll('.timeline-node').forEach((node, i) => {
      node.classList.toggle('active', i === index);
    });
    container.querySelectorAll('.timeline-item').forEach((el, i) => {
      el.classList.toggle('is-active', i === index);
    });
    if (reelEl) {
      const langNow = getLang();
      reelEl.textContent = `${langNow === 'en' ? 'frame' : 'кадр'} ${pad(index + 1)} / ${pad(items.length)}`;
    }
  }

  function computeActive() {
    const line = window.innerHeight * 0.35;
    let index = 0;
    container.querySelectorAll('.timeline-item').forEach((el, i) => {
      if (el.getBoundingClientRect().top <= line) index = i;
    });
    setActive(index);
  }

  function updateRail() {
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = rect.height;
    const passed = Math.min(total, Math.max(0, vh * 0.5 - rect.top));
    const pct = total > 0 ? passed / total : 0;
    if (progressLine) {
      const len = 1000;
      progressLine.style.strokeDashoffset = String(len * (1 - pct));
    }
  }

  function onScroll() {
    updateRail();
    computeActive();
  }

  function onResize() {
    positionNodes();
    computeActive();
  }

  if (window.__timelineScroll) window.removeEventListener('scroll', window.__timelineScroll);
  if (window.__timelineResize) window.removeEventListener('resize', window.__timelineResize);
  window.__timelineScroll = onScroll;
  window.__timelineResize = onResize;
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  updateRail();
  if (items[0]) setActive(0);
  computeActive();

  if (!timelineLangBound) {
    timelineLangBound = true;
    onLangChange(() => {
      initTimeline();
    });
  }
}

function updatePanel(item, section, yearEl, titleEl) {
  const lang = getLang();
  if (yearEl) {
    yearEl.classList.remove('roll');
    void yearEl.offsetWidth;
    yearEl.textContent = item.year;
    yearEl.classList.add('roll');
  }
  if (titleEl) titleEl.textContent = item.title[lang] || item.title.ru;

  const eraEl = document.querySelector('#timeline-era');
  const leadEl = document.querySelector('#timeline-lead');
  const frameEl = document.querySelector('#timeline-frame');
  const imageEl = document.querySelector('#timeline-image');
  const linkEl = document.querySelector('#timeline-link');
  const filmLinkEl = document.querySelector('#timeline-film-link');

  if (eraEl) {
    const era = eraFor(item.year);
    eraEl.textContent = era[lang] || era.ru;
  }
  if (leadEl) leadEl.textContent = item.text[lang] || item.text.ru;
  if (imageEl) {
    if (item.still || item.image) {
      imageEl.src = item.still || item.image;
      imageEl.alt = item.title[lang] || item.title.ru;
      if (frameEl) frameEl.hidden = false;
    } else {
      imageEl.removeAttribute('src');
      imageEl.alt = '';
      if (frameEl) frameEl.hidden = true;
    }
  }
  if (linkEl) linkEl.href = `history.html#${encodeURIComponent(item.slug)}`;

  if (filmLinkEl) {
    const filmId = item.relatedFilms && item.relatedFilms[0];
    if (filmId) {
      filmLinkEl.href = `film.html?id=${encodeURIComponent(filmId)}`;
      filmLinkEl.hidden = false;
    } else {
      filmLinkEl.hidden = true;
    }
  }

  if (section) {
    section.style.setProperty('--timeline-accent', item.accent || '#c9a227');
  }
}
