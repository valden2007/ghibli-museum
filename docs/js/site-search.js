// Site-wide search: a small magnifier in the header and a command-palette
// style dialog. The index is static JSON; no framework, no build step.
import { initI18n, getLang, onLangChange } from './i18n.js';

const INDEX_URL = 'data/search-index.json?v=20261212-search3';
const FEATURED = ['totoro', 'spirited-away', 'howl', 'mononoke', 'kaguya', 'grave-fireflies'];

const LABELS = {
  ru: {
    open: 'Поиск по сайту',
    placeholder: 'Фильм, персонаж, режиссёр…',
    close: 'Закрыть поиск',
    films: 'Фильмы',
    characters: 'Персонажи',
    directors: 'Режиссёры',
    pages: 'Страницы',
    empty: 'Ничего не найдено. Попробуйте другое имя или название.',
    hint: 'Начните вводить название или имя. Например: Тоторо, Сайта, Кагуя.',
    loading: 'Загрузка поиска…',
    error: 'Поиск временно недоступен.',
    found: 'Найдено',
    featured: 'Смотрите также',
  },
  en: {
    open: 'Search the site',
    placeholder: 'Film, character, director…',
    close: 'Close search',
    films: 'Films',
    characters: 'Characters',
    directors: 'Directors',
    pages: 'Pages',
    empty: 'Nothing found. Try another name or title.',
    hint: 'Start typing a title or a name. For example: Totoro, Seita, Kaguya.',
    loading: 'Loading search…',
    error: 'Search is temporarily unavailable.',
    found: 'Found',
    featured: 'See also',
  },
};

const TYPE_ORDER = ['film', 'character', 'director', 'page'];
const TYPE_LABEL = {
  film: 'films',
  character: 'characters',
  director: 'directors',
  page: 'pages',
};

let items = null;
let loadPromise = null;
let trigger = null;
let dialog = null;
let input = null;
let results = null;
let hint = null;
let status = null;
let activeQuery = '';

function label(key) {
  return (LABELS[getLang()] || LABELS.ru)[key];
}

function normalize(value) {
  return String(value || '')
    .toLocaleLowerCase('ru')
    .replace(/ё/g, 'е')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function titleOf(item) {
  return item.title?.[getLang()] || item.title?.ru || item.title?.en || item.id || '';
}

function subtitleOf(item) {
  return item.subtitle?.[getLang()] || item.subtitle?.ru || item.subtitle?.en || '';
}

function indexItem(item) {
  const title = `${item.title?.ru || ''} ${item.title?.en || ''}`;
  const subtitle = `${item.subtitle?.ru || ''} ${item.subtitle?.en || ''}`;
  const keywords = Array.isArray(item.keywords) ? item.keywords.join(' ') : '';
  return { ...item, _title: normalize(title), _hay: normalize(`${title} ${subtitle} ${keywords}`) };
}

function loadIndex() {
  if (items) return Promise.resolve(items);
  if (loadPromise) return loadPromise;
  loadPromise = fetch(INDEX_URL, { cache: 'force-cache' })
    .then((response) => {
      if (!response.ok) throw new Error(`search index ${response.status}`);
      return response.json();
    })
    .then((data) => {
      items = (data.items || []).map(indexItem);
      return items;
    })
    .catch((error) => {
      console.warn('Site search unavailable:', error);
      loadPromise = null;
      throw error;
    });
  return loadPromise;
}

function createTrigger() {
  const header = document.querySelector('.site-header');
  if (!header || header.querySelector('.site-search-toggle')) return;
  trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'site-search-toggle';
  trigger.setAttribute('aria-label', label('open'));
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.4"></circle><path d="m15.6 15.6 4.6 4.6"></path></svg>';
  trigger.addEventListener('click', open);
  const langSwitch = header.querySelector('.lang-switch');
  if (langSwitch) langSwitch.after(trigger);
  else header.append(trigger);
}

function createDialog() {
  dialog = document.createElement('dialog');
  dialog.className = 'site-search';
  dialog.id = 'site-search';
  dialog.setAttribute('aria-labelledby', 'site-search-title');
  dialog.innerHTML = `
    <div class="site-search__panel">
      <h2 class="site-search__sr" id="site-search-title"></h2>
      <div class="site-search__head">
        <svg class="site-search__glass" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.4"></circle><path d="m15.6 15.6 4.6 4.6"></path></svg>
        <input class="site-search__input" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search">
        <button class="site-search__close" type="button" aria-label=""></button>
      </div>
      <p class="site-search__hint"></p>
      <p class="site-search__status" aria-live="polite"></p>
      <div class="site-search__results" aria-label=""></div>
    </div>`;
  document.body.append(dialog);

  input = dialog.querySelector('.site-search__input');
  results = dialog.querySelector('.site-search__results');
  hint = dialog.querySelector('.site-search__hint');
  status = dialog.querySelector('.site-search__status');

  dialog.querySelector('.site-search__close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('site-search-open');
    trigger?.focus({ preventScroll: true });
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dialog.close();
    }
  });
  input.addEventListener('input', () => {
    activeQuery = input.value.trim();
    render(activeQuery);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      const first = results.querySelector('a');
      if (first) {
        event.preventDefault();
        first.focus();
      }
    } else if (event.key === 'Enter') {
      const first = results.querySelector('a');
      if (first) {
        event.preventDefault();
        first.click();
      }
    }
  });
  results.addEventListener('keydown', (event) => {
    const links = [...results.querySelectorAll('a')];
    const index = links.indexOf(document.activeElement);
    if (index < 0) return;
    if (event.key === 'ArrowDown' && index < links.length - 1) {
      event.preventDefault();
      links[index + 1].focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (index === 0) input.focus();
      else links[index - 1].focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      links[0].focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      links[links.length - 1].focus();
    }
  });
  results.addEventListener('click', (event) => {
    if (event.target.closest('a')) dialog.close();
  });
}

function updateLabels() {
  if (!trigger || !dialog) return;
  trigger.setAttribute('aria-label', label('open'));
  dialog.querySelector('#site-search-title').textContent = label('open');
  input.placeholder = label('placeholder');
  input.setAttribute('aria-label', label('placeholder'));
  dialog.querySelector('.site-search__close').setAttribute('aria-label', label('close'));
  dialog.querySelector('.site-search__close').textContent = '×';
  hint.textContent = label('hint');
  results.setAttribute('aria-label', label('open'));
}

function thumb(item) {
  const box = document.createElement('span');
  box.className = 'site-search__thumb';
  if (item.image) {
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    box.append(img);
  } else {
    box.textContent = titleOf(item).trim().charAt(0).toUpperCase();
    box.classList.add('is-monogram');
  }
  return box;
}

function resultLink(item) {
  const link = document.createElement('a');
  link.className = 'site-search__result';
  link.href = item.href;
  const copy = document.createElement('span');
  copy.className = 'site-search__copy';
  const strong = document.createElement('strong');
  strong.textContent = titleOf(item);
  const small = document.createElement('small');
  small.textContent = subtitleOf(item);
  copy.append(strong, small);
  link.append(thumb(item), copy);
  return link;
}

function group(type, list) {
  if (!list.length) return null;
  const section = document.createElement('section');
  section.className = 'site-search__group';
  const heading = document.createElement('h3');
  heading.textContent = label(TYPE_LABEL[type]);
  const listEl = document.createElement('div');
  listEl.className = 'site-search__list';
  list.forEach((item) => listEl.append(resultLink(item)));
  section.append(heading, listEl);
  return section;
}

function render(query) {
  if (!results) return;
  results.replaceChildren();
  status.textContent = '';
  hint.hidden = Boolean(query);

  if (!items) {
    const loading = document.createElement('p');
    loading.className = 'site-search__message';
    loading.textContent = label('loading');
    results.append(loading);
    loadIndex()
      .then(() => render(activeQuery))
      .catch(() => {
        results.replaceChildren();
        const error = document.createElement('p');
        error.className = 'site-search__message';
        error.textContent = label('error');
        results.append(error);
      });
    return;
  }

  const q = normalize(query);
  if (!q) {
    const featured = FEATURED.map((id) => items.find((item) => item.type === 'film' && item.id === id)).filter(Boolean);
    const fallback = items.filter((item) => item.type === 'film').slice(0, 6);
    const section = group('film', (featured.length ? featured : fallback).slice(0, 6));
    if (section) {
      section.querySelector('h3').textContent = label('featured');
      results.append(section);
    }
    return;
  }

  const tokens = q.split(/\s+/).filter(Boolean);
  const matches = items.filter((item) => tokens.every((token) => item._hay.includes(token)));
  matches.sort((a, b) => {
    const aTitle = a._title;
    const bTitle = b._title;
    const aScore = aTitle === q ? 0 : aTitle.startsWith(q) ? 1 : aTitle.includes(q) ? 2 : 3;
    const bScore = bTitle === q ? 0 : bTitle.startsWith(q) ? 1 : bTitle.includes(q) ? 2 : 3;
    if (aScore !== bScore) return aScore - bScore;
    const typeDelta = TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type);
    if (typeDelta) return typeDelta;
    return aTitle.localeCompare(bTitle, getLang());
  });

  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'site-search__message';
    empty.textContent = label('empty');
    results.append(empty);
    return;
  }

  let count = 0;
  for (const type of TYPE_ORDER) {
    const list = matches.filter((item) => item.type === type).slice(0, 8);
    if (!list.length) continue;
    const section = group(type, list);
    if (section) {
      results.append(section);
      count += list.length;
    }
    if (count >= 24) break;
  }
  status.textContent = `${label('found')}: ${count}`;
}

async function open() {
  if (!dialog) createDialog();
  updateLabels();
  document.body.classList.add('site-search-open');
  activeQuery = '';
  input.value = '';
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
  input.focus({ preventScroll: true });
  render('');
  loadIndex()
    .then(() => {
      if (dialog.open) render(activeQuery);
    })
    .catch(() => {});
}

function isTyping(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function mount() {
  createTrigger();
  createDialog();
  updateLabels();
  initI18n().then(() => {
    updateLabels();
    if (activeQuery) render(activeQuery);
  }).catch(() => {});
  onLangChange(() => {
    updateLabels();
    if (dialog?.open) render(activeQuery);
  });
  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      open();
      return;
    }
    if (event.key === '/' && !isTyping(event.target)) {
      event.preventDefault();
      open();
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount, { once: true });
} else {
  mount();
}
