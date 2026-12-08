// A full character roster for every hall. The strip scrolls horizontally with
// the mouse wheel and each card links to that character's chronicle entry.

import { getLang } from './i18n.js';

const VERSION = '20261208-studio20';
const cache = new Map();
let sequence = 0;

const TEXT = {
  ru: {
    hint: 'Все персонажи · колесо мыши — прокрутить',
    more: 'Подробнее',
    previous: '← Предыдущий',
    next: 'Следующий →',
  },
  en: {
    hint: 'All characters · mouse wheel to scroll',
    more: 'Read more',
    previous: '← Previous',
    next: 'Next →',
  },
};

function tag(name, className, text) {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function loadRoster(filmId) {
  if (cache.has(filmId)) return cache.get(filmId);
  const response = await fetch(`data/${filmId}-characters.json?v=${VERSION}`);
  if (!response.ok) throw new Error(`No character roster for ${filmId}`);
  const data = await response.json();
  cache.set(filmId, data);
  return data;
}

function portraitNode(character, name, className) {
  const media = tag('span', className);
  if (character.image) {
    const img = document.createElement('img');
    img.src = character.image;
    img.alt = name;
    img.width = 160;
    img.height = 224;
    img.loading = 'lazy';
    img.decoding = 'async';
    media.append(img);
  } else {
    const monogram = tag('span', `${className.replace('media', 'monogram')}`, name.trim().charAt(0).toUpperCase());
    monogram.setAttribute('aria-hidden', 'true');
    media.append(monogram);
  }
  return media;
}

// The wheel drives the strip only while the strip has somewhere to go. At
// either end the event is released, so the page keeps scrolling instead of
// trapping the visitor on the roster.
function handleWheel(event, rail) {
  const raw = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (!raw) return;
  // Line-mode wheels report 1–3 per notch; 48px keeps one notch readable.
  const unit = event.deltaMode === 1 ? 48 : event.deltaMode === 2 ? rail.clientWidth : 1;
  const delta = raw * unit;
  const max = rail.scrollWidth - rail.clientWidth;
  if (max <= 4) return;
  // Scroll-snap can leave a couple of pixels at either edge.
  const atStart = rail.scrollLeft <= 4;
  const atEnd = rail.scrollLeft >= max - 4;
  if ((delta < 0 && atStart) || (delta > 0 && atEnd)) return;
  event.preventDefault();
  event.stopPropagation();
  rail.scrollLeft += delta;
}

function trapWheel(container, rail) {
  container.addEventListener('wheel', (event) => handleWheel(event, rail), { passive: false });
}

function buildStrip(film, roster, lang) {
  const ui = TEXT[lang] || TEXT.ru;
  const wrap = tag('div', 'hall-people');

  const bar = tag('div', 'hall-people__bar');
  bar.append(tag('p', 'hall-people__hint', ui.hint));

  const nav = tag('div', 'hall-people__nav');
  const prev = tag('button', '', '←');
  const next = tag('button', '', '→');
  prev.type = 'button';
  next.type = 'button';
  prev.setAttribute('aria-label', ui.previous);
  next.setAttribute('aria-label', ui.next);
  nav.append(prev, next);
  bar.append(nav);

  const rail = tag('div', 'hall-people__rail');
  rail.tabIndex = 0;
  rail.setAttribute('role', 'list');
  rail.setAttribute('aria-label', ui.hint);

  roster.forEach((character, index) => {
    const name = character.name?.[lang] || character.name?.ru || character.id;
    const role = character.role?.[lang] || character.role?.ru || '';
    const card = document.createElement('a');
    card.className = 'hall-person';
    card.href = `character.html?id=${encodeURIComponent(film.id)}&character=${encodeURIComponent(character.id)}#${encodeURIComponent(character.id)}`;
    card.setAttribute('role', 'listitem');
    card.setAttribute('aria-label', `${name}${role ? `, ${role}` : ''}. ${ui.more}`);
    const media = portraitNode(character, name, 'hall-person__media');
    const img = media.querySelector('img');
    if (img && index < 8) {
      img.loading = 'eager';
      img.fetchPriority = 'high';
    }
    card.append(
      media,
      tag('span', 'hall-person__name', name),
      tag('span', 'hall-person__role', role),
      tag('span', 'hall-person__more', ui.more)
    );
    rail.append(card);
  });

  const scrollBy = (direction) => {
    const amount = Math.max(180, Math.round(rail.clientWidth * 0.8));
    rail.scrollBy({
      left: direction * amount,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };
  prev.addEventListener('click', () => scrollBy(-1));
  next.addEventListener('click', () => scrollBy(1));

  trapWheel(wrap, rail);

  rail.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollBy(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollBy(-1);
    }
  });

  wrap.append(bar, rail);
  return wrap;
}

export async function renderHallCharacters(film, lang = getLang()) {
  const section = document.getElementById('characters');
  if (!section || !film?.id) return;
  const token = ++sequence;
  let data;
  try {
    data = await loadRoster(film.id);
  } catch (error) {
    console.warn(error.message);
    return;
  }
  if (token !== sequence) return;
  const roster = Array.isArray(data.characters) ? data.characters : [];
  if (!roster.length) return;

  const isVisible = (el) => {
    if (!el) return false;
    const s = getComputedStyle(el);
    return s.display !== 'none' && s.visibility !== 'hidden' && el.getClientRects().length > 0;
  };
  const custom = ['lap-crew', 'nau-people', 'kik-people', 'tot-people', 'prc-people', 'boy-inhabitants'];
  let host = isVisible(section) ? section : null;
  if (!host) {
    for (const id of custom) {
      const el = document.getElementById(id);
      if (isVisible(el)) { host = el; break; }
    }
  }
  if (!host) host = document.querySelector('#film-content, main');

  const oldStrip = document.querySelector('.hall-people');
  if (oldStrip) oldStrip.remove();
  document.querySelector('.hall-person-dialog')?.remove();

  // Hide the hall's old character cards, but keep the section heading and
  // introduction. The roster then lives inside that same section.
  const oldRosterSelectors = [
    '#film-characters',
    '.th-people',
    '.prc-teaser',
    '.kik-teaser',
    '.tot-teaser',
    '.howl-artifacts',
    '.ponyo-artifacts',
    '.wind-artifacts',
    '.sa-artifacts',
    '#nau-people-list',
    '#lap-crew-strip',
    '.boy-inhabitants__grid',
  ];
  for (const selector of oldRosterSelectors) {
    host.querySelectorAll(selector).forEach((node) => {
      node.hidden = true;
      node.style.display = 'none';
    });
  }
  const grid = document.getElementById('film-characters');
  if (grid) {
    grid.hidden = true;
    grid.style.display = 'none';
  }

  const strip = buildStrip(film, roster, lang);

  // Hovering the heading or the intro should still drive the roster, not just
  // the card rail. The strip itself stops the event first, so this never
  // double-scrolls.
  if (!host.matches('main, #film-content') && !host.dataset.rosterWheel) {
    host.dataset.rosterWheel = '1';
    host.addEventListener('wheel', (event) => {
      const rail = host.querySelector('.hall-people__rail');
      if (rail) handleWheel(event, rail);
    }, { passive: false });
  }

  if (host.id === 'characters') {
    host.removeAttribute('hidden');
    host.hidden = false;
    const heading = host.querySelector('h2');
    if (heading) heading.after(strip);
    else host.append(strip);
    return;
  }

  const after = host.querySelector(
    '.prc-people__main, .nau-people__main, .kik-people__main, .tot-people__main, .boy-inhabitants__lead, .lap-log'
  );
  if (after) after.after(strip);
  else host.append(strip);
}
