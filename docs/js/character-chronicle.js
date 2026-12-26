import { initI18n, getLang, setLang, onLangChange } from './i18n.js';

const UI = {
  ru: { index: 'Персонажи', prev: 'Предыдущий', next: 'Следующий', hall: 'К экспозиции', source: 'Источник', audio: 'Музыка зала', error: 'Хроника персонажей пока недоступна.' },
  en: { index: 'Characters', prev: 'Previous', next: 'Next', hall: 'To the exhibition', source: 'Source', audio: 'Hall music', error: 'The character chronicle is not available yet.' },
};

const ledger = document.getElementById('character-ledger');
const indexList = document.getElementById('character-index-list');
const nav = document.querySelector('.character-header');
const params = new URLSearchParams(location.search);
const filmId = params.get('id') || 'laputa';
// Bump together with the entry script in character.html when chronicle data changes.
const DATA_VERSION = '20261212-chars2';
const CHARACTER_ANCHORS = {
  nausicaa: 'nau-people',
  totoro: 'tot-people',
  kiki: 'kik-people',
  'porco-rosso': 'prc-people',
  laputa: 'lap-crew',
  'boy-heron': 'boy-inhabitants',
  'grave-fireflies': 'characters',
  'only-yesterday': 'characters',
  'pom-poko': 'characters',
  yamadas: 'characters',
  kaguya: 'characters',
  'ocean-waves': 'characters',
  'whisper-of-the-heart': 'characters',
  'the-cat-returns': 'characters',
  'tales-from-earthsea': 'characters',
  arrietty: 'characters',
  'poppy-hill': 'characters',
  'the-red-turtle': 'characters',
  marnie: 'characters',
  earwig: 'characters',
};
const characterAnchor = CHARACTER_ANCHORS[filmId] || 'characters';
let meta = null;
let characters = [];
let noAudio = false;
let selectedId = '';
let currentId = '';
let anchored = true;
let intersectionObserver = null;

function updateNavHeight() {
  if (nav) document.documentElement.style.setProperty('--char-nav-height', `${Math.ceil(nav.getBoundingClientRect().height)}px`);
}

function copy(lang) {
  const filmMeta = meta?.[lang] || meta?.ru || {};
  return {
    ...UI[lang],
    title: filmMeta.title || UI[lang].index,
    kicker: filmMeta.kicker || '',
    intro: filmMeta.intro || '',
    back: filmMeta.back || UI[lang].hall,
    hall: filmMeta.hall || UI[lang].hall,
    footer: filmMeta.footer || '',
  };
}

function characterHref(id) {
  return `character.html?id=${encodeURIComponent(filmId)}&character=${encodeURIComponent(id)}#${encodeURIComponent(id)}`;
}

function renderIndex() {
  const lang = getLang();
  const ui = copy(lang);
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
      anchored = true;
      history.replaceState(null, '', `?id=${encodeURIComponent(filmId)}&character=${encodeURIComponent(character.id)}#${encodeURIComponent(character.id)}`);
      renderLedger();
      document.getElementById(character.id)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    indexList.append(link);
  });
  indexList.parentElement?.setAttribute('aria-label', ui.index);
}

function renderLedger() {
  const lang = getLang();
  const ui = copy(lang);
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
    if (character.image) {
      portrait.dataset.portrait = 'png';
      const image = document.createElement('img');
      image.src = character.image;
      image.alt = name;
      image.width = 160;
      image.height = 220;
      image.loading = index < 3 ? 'eager' : 'lazy';
      if (index < 3) image.fetchPriority = 'high';
      image.decoding = 'async';
      image.dataset.character = character.id;
      portrait.append(image);
    } else {
      portrait.dataset.portrait = 'monogram';
      const monogram = document.createElement('span');
      monogram.className = 'character-entry__monogram';
      monogram.textContent = name.trim().charAt(0).toUpperCase();
      monogram.setAttribute('aria-hidden', 'true');
      portrait.append(monogram);
    }

    const body = document.createElement('div');
    body.className = 'character-entry__body';
    const head = document.createElement('div');
    head.className = 'character-entry__head';
    const text = document.createElement('div');
    text.className = 'character-entry__text';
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
      link.href = characterHref(previous.id);
      link.textContent = `← ${ui.prev}: ${previous.name[lang] || previous.name.ru}`;
      actions.append(link);
    }
    if (index < characters.length - 1) {
      const next = characters[index + 1];
      const link = document.createElement('a');
      link.href = characterHref(next.id);
      link.textContent = `${ui.next}: ${next.name[lang] || next.name.ru} →`;
      actions.append(link);
    }
    const back = document.createElement('a');
    back.href = `film.html?id=${encodeURIComponent(filmId)}#${characterAnchor}`;
    back.textContent = ui.hall;
    actions.append(back);

    if (character.sourcePage) {
      const source = document.createElement('a');
      source.href = character.sourcePage;
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      source.textContent = ui.source;
      actions.append(source);
    }

    head.append(heading, roleEl);
    text.append(description, detail, actions);
    body.append(head, text);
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
  const audioLabel = document.querySelector('.character-audio__label');
  if (audioLabel) audioLabel.textContent = UI[getLang()].audio;
  const lang = getLang();
  const ui = copy(lang);
  document.documentElement.lang = lang;
  document.documentElement.dataset.chronicleWorld = filmId;
  document.body.dataset.chronicleWorld = filmId;
  document.body.dataset.filmWorld = filmId;
  document.title = [ui.title, ui.kicker, 'Ghibli Museum'].filter(Boolean).join(' — ');
  document.getElementById('character-title').textContent = ui.title;
  const kicker = document.getElementById('character-kicker');
  kicker.textContent = ui.kicker;
  kicker.hidden = !ui.kicker;
  document.getElementById('character-index-cap').textContent = ui.index;
  document.querySelector('.character-intro__lead').textContent = ui.intro;
  document.querySelector('.character-back').textContent = ui.back;
  const backHref = `film.html?id=${encodeURIComponent(filmId)}#${characterAnchor}`;
  document.querySelector('.character-back').href = backHref;
  document.querySelector('.character-footer p').textContent = ui.footer;
  document.querySelector('.character-footer a').textContent = ui.hall;
  document.querySelector('.character-footer a').href = backHref;
  document.querySelectorAll('[data-lang]').forEach((button) => {
    const active = button.dataset.lang === lang;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const keepY = window.scrollY;
  renderIndex();
  renderLedger();
  if (anchored && selectedId) {
    document.getElementById(selectedId)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    requestAnimationFrame(() => document.getElementById(selectedId)?.scrollIntoView({ block: 'start', behavior: 'instant' }));
  } else {
    window.scrollTo(0, keepY);
  }
}

function mountChronicleAudio() {
  if (noAudio) return;
  const host = document.querySelector('.character-intro__inner > div');
  if (!host || document.querySelector('.character-audio')) return;
  const wrap = document.createElement('div');
  wrap.className = 'character-audio';
  const label = document.createElement('p');
  label.className = 'character-audio__label';
  label.textContent = UI[getLang()].audio;
  const player = document.createElement('film-audio-player');
  player.setAttribute('compact', '');
  player.setAttribute('resume', '');
  player.setAttribute('film-id', filmId);
  wrap.append(label, player);
  host.append(wrap);
}

function openSelected() {
  const hashId = decodeURIComponent(location.hash.replace(/^#/, '')).split('&')[0];
  const queryId = params.get('character') || '';
  anchored = Boolean(hashId || queryId);
  const candidate = hashId || queryId || characters[0]?.id || '';
  selectedId = characters.some((character) => character.id === candidate) ? candidate : characters[0]?.id || '';
  currentId = selectedId;
  if (anchored && selectedId) {
    history.replaceState(null, '', `?id=${encodeURIComponent(filmId)}&character=${encodeURIComponent(selectedId)}#${encodeURIComponent(selectedId)}`);
  }
  renderPage();
  document.documentElement.classList.remove('character-booting');
  mountChronicleAudio();
}

updateNavHeight();
if ('ResizeObserver' in window && nav) new ResizeObserver(updateNavHeight).observe(nav);
document.querySelectorAll('[data-lang]').forEach((button) => button.addEventListener('click', () => setLang(button.dataset.lang)));
onLangChange(renderPage);

(async () => {
  await initI18n();
  try {
    const response = await fetch(`data/${filmId}-characters.json?v=${DATA_VERSION}`);
    if (!response.ok) throw new Error(`${filmId}-characters.json ${response.status}`);
    const data = await response.json();
    meta = data.meta || null;
    noAudio = data.noAudio === true;
    characters = Array.isArray(data.characters) ? data.characters : [];
  } catch (error) {
    console.warn(`Character chronicle unavailable: data/${filmId}-characters.json`);
  }
  openSelected();
})().catch((error) => console.error(error));
