// A full character roster for every hall. The strip scrolls horizontally with
// the mouse wheel; a click opens the longer profile in a dialog.

import { getLang } from './i18n.js';

const VERSION = '20261208-studio6';
const cache = new Map();
let sequence = 0;
let dialogEl = null;

const TEXT = {
  ru: {
    hint: 'Все персонажи · колесо мыши — прокрутить',
    more: 'Подробнее',
    close: 'Закрыть',
    previous: '← Предыдущий',
    next: 'Следующий →',
    source: 'Источник',
    chronicle: 'Полная хроника →',
    role: 'Роль',
    noDetail: 'Подробная биография доступна в хронике зала.',
  },
  en: {
    hint: 'All characters · mouse wheel to scroll',
    more: 'Read more',
    close: 'Close',
    previous: '← Previous',
    next: 'Next →',
    source: 'Source',
    chronicle: 'Full chronicle →',
    role: 'Role',
    noDetail: 'A longer biography is available in the hall chronicle.',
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

function ensureDialog() {
  if (dialogEl) return dialogEl;
  dialogEl = document.createElement('dialog');
  dialogEl.className = 'hall-person-dialog';
  dialogEl.setAttribute('aria-labelledby', 'hall-person-name');
  dialogEl.innerHTML = `
    <div class="hall-person-dialog__inner">
      <button type="button" class="hall-person-dialog__close" aria-label="Close">×</button>
      <div class="hall-person-dialog__portrait"></div>
      <div class="hall-person-dialog__body">
        <p class="hall-person-dialog__kicker"></p>
        <h2 class="hall-person-dialog__name" id="hall-person-name"></h2>
        <p class="hall-person-dialog__role"></p>
        <p class="hall-person-dialog__description"></p>
        <p class="hall-person-dialog__detail"></p>
        <div class="hall-person-dialog__actions"></div>
      </div>
      <div class="hall-person-dialog__step">
        <button type="button" data-step="prev"></button>
        <button type="button" data-step="next"></button>
      </div>
    </div>`;
  document.body.append(dialogEl);
  dialogEl.querySelector('.hall-person-dialog__close').addEventListener('click', () => dialogEl.close());
  dialogEl.addEventListener('click', (event) => {
    if (event.target === dialogEl) dialogEl.close();
  });
  return dialogEl;
}

function renderDialog(film, roster, lang, index) {
  const dialog = ensureDialog();
  const ui = TEXT[lang] || TEXT.ru;
  const character = roster[index];
  if (!character) return;
  const name = character.name?.[lang] || character.name?.ru || character.id;
  const role = character.role?.[lang] || character.role?.ru || '';
  const description = character.description?.[lang] || character.description?.ru || '';
  const detail = character.detail?.[lang] || character.detail?.ru || ui.noDetail;

  const portrait = dialog.querySelector('.hall-person-dialog__portrait');
  portrait.replaceChildren();
  if (character.image) {
    const img = document.createElement('img');
    img.src = character.image;
    img.alt = name;
    img.width = 160;
    img.height = 224;
    img.decoding = 'async';
    portrait.append(img);
  } else {
    const monogram = tag('span', 'hall-person-dialog__monogram', name.trim().charAt(0).toUpperCase());
    monogram.setAttribute('aria-hidden', 'true');
    portrait.append(monogram);
  }

  dialog.querySelector('.hall-person-dialog__kicker').textContent = `${film.title[lang] || film.title.ru} · ${film.year}`;
  dialog.querySelector('.hall-person-dialog__name').textContent = name;
  dialog.querySelector('.hall-person-dialog__role').textContent = role;
  dialog.querySelector('.hall-person-dialog__description').textContent = description;
  dialog.querySelector('.hall-person-dialog__detail').textContent = detail;

  const actions = dialog.querySelector('.hall-person-dialog__actions');
  actions.replaceChildren();
  const chronicle = tag('a', '', ui.chronicle);
  chronicle.href = `character.html?id=${encodeURIComponent(film.id)}&character=${encodeURIComponent(character.id)}#${encodeURIComponent(character.id)}`;
  actions.append(chronicle);
  if (character.sourcePage) {
    const source = tag('a', '', ui.source);
    source.href = character.sourcePage;
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    actions.append(source);
  }

  const prev = dialog.querySelector('[data-step="prev"]');
  const next = dialog.querySelector('[data-step="next"]');
  prev.textContent = ui.previous;
  next.textContent = ui.next;
  prev.disabled = index <= 0;
  next.disabled = index >= roster.length - 1;
  prev.onclick = () => {
    if (index > 0) renderDialog(film, roster, lang, index - 1);
  };
  next.onclick = () => {
    if (index < roster.length - 1) renderDialog(film, roster, lang, index + 1);
  };

  if (!dialog.open) dialog.showModal();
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
  rail.setAttribute('data-lenis-prevent', '');
  rail.setAttribute('role', 'list');
  rail.setAttribute('aria-label', ui.hint);

  roster.forEach((character, index) => {
    const name = character.name?.[lang] || character.name?.ru || character.id;
    const role = character.role?.[lang] || character.role?.ru || '';
    const card = tag('button', 'hall-person');
    card.type = 'button';
    card.setAttribute('role', 'listitem');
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
    card.addEventListener('click', () => renderDialog(film, roster, lang, index));
    rail.append(card);
  });

  const scrollBy = (direction) => {
    const amount = Math.max(180, Math.round(rail.clientWidth * 0.8));
    rail.scrollBy({ left: direction * amount, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', () => scrollBy(-1));
  next.addEventListener('click', () => scrollBy(1));

  rail.addEventListener('wheel', (event) => {
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    event.stopPropagation();
    rail.scrollLeft += event.deltaY;
  }, { passive: false });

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
  const oldDialog = document.querySelector('.hall-person-dialog');
  if (oldDialog) oldDialog.remove();
  dialogEl = null;

  // Hide the hall's old character cards, but keep the section heading and
  // introduction. The roster then lives inside that same section, not in a
  // second block below it.
  const oldRosterSelectors = [
    '#film-characters',
    '.th-people',
    '.prc-teaser',
    '.kik-teaser',
    '.tot-teaser',
    '.howl-artifacts',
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
