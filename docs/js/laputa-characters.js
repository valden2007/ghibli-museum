import { initI18n, getLang, setLang, onLangChange } from './i18n.js';

const UI = {
  ru: {
    title: 'Экипаж и свидетели',
    intro: 'Люди, пираты, мечтатели и древние стражи, которые встречаются на пути к Лапуте.',
    back: 'Вернуться в зал Лапуты',
    index: 'Персонажи',
    prev: 'Предыдущий',
    next: 'Следующиющий',
    hall: 'К экспозиции',
    footer: 'Небесный замок Лапута · 1986 · Хаяо Миядзаки',
    error: 'Хроника персонажей пока недоступна.',
  },
  en: {
    title: 'Crew and witnesses',
    intro: 'Pirates, dreamers and ancient guardians met on the way to Laputa.',
    back: 'Back to the Laputa hall',
    index: 'Characters',
    prev: 'Previous',
    next: 'Next',
    hall: 'To the exhibition',
    footer: 'Castle in the Sky · 1986 · Hayao Miyazaki',
    error: 'The character chronicle is not available yet.',
  },
};

const ledger = document.getElementById('character-ledger');
const indexList = document.getElementById('character-index-list');
const nav = document.querySelector('.character-header');
let characters = [];
let selectedId = '';
let currentId = '';
let intersectionObserver = null;

function updateNavHeight() {
  if (nav) document.documentElement.style.setProperty('--char-nav-height', `${Math.ceil(nav.getBoundingClientRect().height)}px`);
}

function renderIndex() {
  const lang = getLang();
  const ui = UI[lang];
  indexList.replaceChildren();
  characters.forEach((character) => {
    const link = document.createElement('a');
    link.href = `#${encodeURIComponent(character.id)}`;
    link.textContent = character.name[lang] || character.name.ru;
    link.dataset.characterIndex = character.id;
    link.classList.toggle('is-current', character.id === currentId);
    link.addEventListener('click', (event) => {
      event.preventDefault();
      selectedId = character.id;
      currentId = character.id;
      history.replaceState(null, '', `?id=laputa&character=${encodeURIComponent(character.id)}#${encodeURIComponent(character.id)}`);
      renderLedger();
      document.getElementById(character.id)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    indexList.append(link);
  });
  indexList.parentElement?.setAttribute('aria-label', ui.index);
}

function renderLedger() {
  const lang = getLang();
  const ui = UI[lang];
  if (!characters.length) {
    const message = document.createElement('p');
    message.textContent = ui.error;
    ledger.replaceChildren(message);
    return;
  }
  ledger.replaceChildren();
  characters.forEach((character, index) => {
    const name = character.name[lang] || character.name.ru;
    const role = character.role[lang] || character.role.ru;
    const article = document.createElement('article');
    article.className = `character-entry${character.id === selectedId ? ' is-selected' : ''}`;
    article.id = character.id;
    article.dataset.character = character.id;

    const portrait = document.createElement('div');
    portrait.className = 'character-entry__portrait';
    const image = document.createElement('img');
    image.src = character.image;
    image.alt = name;
    image.width = 128;
    image.height = 176;
    image.loading = 'eager';
    image.decoding = 'async';
    image.dataset.character = character.id;
    portrait.append(image);

    const body = document.createElement('div');
    body.className = 'character-entry__body';
    const heading = document.createElement('h2');
    heading.textContent = name;
    const roleEl = document.createElement('p');
    roleEl.className = 'character-entry__role';
    roleEl.textContent = role;
    const description = document.createElement('p');
    description.className = 'character-entry__description';
    description.textContent = character.description[lang] || character.description.ru;
    const detail = document.createElement('p');
    detail.className = 'character-entry__detail';
    detail.textContent = character.detail[lang] || character.detail.ru;
    const actions = document.createElement('div');
    actions.className = 'character-entry__actions';

    if (index > 0) {
      const previous = characters[index - 1];
      const link = document.createElement('a');
      link.href = `?id=laputa&character=${encodeURIComponent(previous.id)}#${encodeURIComponent(previous.id)}`;
      link.textContent = `← ${ui.prev}: ${previous.name[lang] || previous.name.ru}`;
      actions.append(link);
    }
    if (index < characters.length - 1) {
      const next = characters[index + 1];
      const link = document.createElement('a');
      link.href = `?id=laputa&character=${encodeURIComponent(next.id)}#${encodeURIComponent(next.id)}`;
      link.textContent = `${ui.next}: ${next.name[lang] || next.name.ru} →`;
      actions.append(link);
    }
    const back = document.createElement('a');
    back.href = 'film.html?id=laputa';
    back.textContent = ui.hall;
    actions.append(back);

    body.append(heading, roleEl, description, detail, actions);
    article.append(portrait, body);
    ledger.append(article);
  });

  intersectionObserver?.disconnect();
  if ('IntersectionObserver' in window) {
    intersectionObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!visible) return;
      currentId = visible.target.id;
      indexList.querySelectorAll('[data-character-index]').forEach((link) => link.classList.toggle('is-current', link.dataset.characterIndex === currentId));
    }, { rootMargin: '-18% 0px -66% 0px', threshold: 0 });
    ledger.querySelectorAll('.character-entry').forEach((entry) => intersectionObserver.observe(entry));
  }
}

function renderPage() {
  const lang = getLang();
  const ui = UI[lang];
  document.documentElement.lang = lang;
  document.title = `${ui.title} — Лапута`;
  document.getElementById('character-title').textContent = ui.title;
  document.querySelector('.character-intro p').textContent = ui.intro;
  document.querySelector('.character-back').textContent = ui.back;
  document.querySelector('.character-footer p').textContent = ui.footer;
  document.querySelector('.character-footer a').textContent = ui.hall;
  document.querySelectorAll('[data-lang]').forEach((button) => {
    const active = button.dataset.lang === lang;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  renderIndex();
  renderLedger();
  if (selectedId) {
    document.getElementById(selectedId)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    requestAnimationFrame(() => document.getElementById(selectedId)?.scrollIntoView({ block: 'start', behavior: 'instant' }));
  }
}

function openSelected() {
  const params = new URLSearchParams(location.search);
  const hashId = decodeURIComponent(location.hash.replace(/^#/, '')).split('&')[0];
  const queryId = params.get('character') || '';
  const candidate = hashId || queryId || characters[0]?.id || '';
  selectedId = characters.some((character) => character.id === candidate) ? candidate : characters[0]?.id || '';
  currentId = selectedId;
  if (selectedId) {
    history.replaceState(null, '', `?id=laputa&character=${encodeURIComponent(selectedId)}#${encodeURIComponent(selectedId)}`);
  }
  renderPage();
}

updateNavHeight();
if ('ResizeObserver' in window && nav) new ResizeObserver(updateNavHeight).observe(nav);
document.querySelectorAll('[data-lang]').forEach((button) => button.addEventListener('click', () => setLang(button.dataset.lang)));
onLangChange(renderPage);

(async () => {
  await initI18n();
  try {
    const response = await fetch('data/laputa-characters.json');
    if (!response.ok) throw new Error(`laputa-characters.json ${response.status}`);
    const data = await response.json();
    characters = Array.isArray(data.characters) ? data.characters : [];
  } catch (error) {
    console.warn('Laputa character chronicle unavailable: data/laputa-characters.json');
  }
  openSelected();
})().catch((error) => console.error(error));
