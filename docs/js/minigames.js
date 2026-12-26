// Mini-game host for the 14 non-Miyazaki halls.
// One compact ticket card per hall; games load lazily only when opened.
import { addStamp, countStamps, getTicket, recordVisit } from './museum-ticket.js';

const GAMES_URL = './minigames/games.js?v=20261226-games5';

const GAMES = {
  'grave-fireflies': {
    title: { ru: 'Светлячки в банке', en: 'Fireflies in a jar' },
    lede: {
      ru: 'Тихая игра без таймера: поймай семь огоньков и зажги банку.',
      en: 'A quiet game without a timer: catch seven lights and fill the jar.',
    },
  },
  'only-yesterday': {
    title: { ru: 'Катушка памяти', en: 'Reel of memory' },
    lede: {
      ru: 'Останови плёнку на нужном кадре — пять воспоминаний 1966 и 1982 года.',
      en: 'Stop the film on the right frame — five memories from 1966 and 1982.',
    },
  },
  'pom-poko': {
    title: { ru: 'Барабан тануки', en: 'Tanuki drum' },
    lede: {
      ru: 'Повтори ритм на четырёх барабанах и помоги тануки превратиться.',
      en: 'Repeat the rhythm on four drums and help the tanuki transform.',
    },
  },
  'yamadas': {
    title: { ru: 'Собери 4-када', en: 'Order the 4-koma' },
    lede: {
      ru: 'Переставь панели комикса так, чтобы семейная шутка зазвучала по порядку.',
      en: 'Put the comic panels back in the order that makes the family joke work.',
    },
  },
  'kaguya': {
    title: { ru: 'Лунная кисть', en: 'Moon brush' },
    lede: {
      ru: 'Проведи один непрерывный штрих по контуру — и луна вспыхнет.',
      en: 'Draw one uninterrupted brush stroke along the line and let the moon appear.',
    },
  },
  'ocean-waves': {
    title: { ru: 'Настройка волны', en: 'Tuning the wave' },
    lede: {
      ru: 'Крути ручку приёмника и найди три станции среди помех.',
      en: 'Turn the radio dial and find three stations through the static.',
    },
  },
  'whisper-of-the-heart': {
    title: { ru: 'Картотека', en: 'Card catalogue' },
    lede: {
      ru: 'Открой шесть пар библиотечных карточек — как в старом формуляре.',
      en: 'Match six pairs of library cards, just like an old checkout tray.',
    },
  },
  'the-cat-returns': {
    title: { ru: 'Лабиринт Кошачьего королевства', en: 'Cat Kingdom maze' },
    lede: {
      ru: 'Проведи Хару к порталу, собери три вещи и не попадись страже.',
      en: 'Guide Haru to the portal, collect three things and avoid the guards.',
    },
  },
  'poppy-hill': {
    title: { ru: 'Семафор', en: 'Semaphore' },
    lede: {
      ru: 'Прочитай сигнал флажков и выбери нужную букву — пять сигналов.',
      en: 'Read the flag signal and pick the right letter — five signals.',
    },
  },
  'tales-from-earthsea': {
    title: { ru: 'Равновесие', en: 'Balance' },
    lede: {
      ru: 'Удержи лодку под порывами ветра: равновесие — главный закон архипелага.',
      en: 'Keep the boat steady in the gusts: balance is the archipelago’s first law.',
    },
  },
  'earwig': {
    title: { ru: 'Ведьмин рецепт', en: 'Witch’s recipe' },
    lede: {
      ru: 'Собери зелье точно по рецепту — четыре заклинания.',
      en: 'Mix each potion exactly to the recipe — four spells.',
    },
  },
  'arrietty': {
    title: { ru: 'Тихое заимствование', en: 'A quiet borrow' },
    lede: {
      ru: 'Собери сахар, салфетку и булавку, не попадаясь на свет и коту.',
      en: 'Collect sugar, tissue and a pin without being seen by the light or the cat.',
    },
  },
  'marnie': {
    title: { ru: 'Окно в марши', en: 'Window on the marshes' },
    lede: {
      ru: 'Собери картину из девяти фрагментов — как окно, открытое в прошлое.',
      en: 'Restore the picture from nine fragments, like a window opened on the past.',
    },
  },
  'the-red-turtle': {
    title: { ru: 'След на песке', en: 'Trace in the sand' },
    lede: {
      ru: 'Проведи непрерывный след от плота к острову через приливы.',
      en: 'Draw one continuous line from the raft to the island through the tides.',
    },
  },
};

const IDS = Object.keys(GAMES);

const FILM_NAMES = {
  'grave-fireflies': { ru: 'Могила светлячков', en: 'Grave of the Fireflies' },
  'only-yesterday': { ru: 'Только вчера', en: 'Only Yesterday' },
  'pom-poko': { ru: 'Помпоко', en: 'Pom Poko' },
  'yamadas': { ru: 'Мои соседи Ямада', en: 'My Neighbors the Yamadas' },
  'kaguya': { ru: 'Сказание о принцессе Кагуя', en: 'The Tale of the Princess Kaguya' },
  'ocean-waves': { ru: 'Морские волны', en: 'Ocean Waves' },
  'whisper-of-the-heart': { ru: 'Шёпот сердца', en: 'Whisper of the Heart' },
  'the-cat-returns': { ru: 'Возвращение кота', en: 'The Cat Returns' },
  'poppy-hill': { ru: 'Со склона Кокуррико', en: 'From Up on Poppy Hill' },
  'tales-from-earthsea': { ru: 'Сказания Земноморья', en: 'Tales from Earthsea' },
  'earwig': { ru: 'Ая и ведьма', en: 'Earwig and the Witch' },
  'arrietty': { ru: 'Ариэтти из страны лилипутов', en: 'Arrietty' },
  'marnie': { ru: 'Воспоминания о Марни', en: 'When Marnie Was There' },
  'the-red-turtle': { ru: 'Красная черепаха', en: 'The Red Turtle' },
};

let currentFilm = null;
let currentLang = 'ru';
let card = null;
let dialog = null;
let ticketDialog = null;
let stage = null;
let statusEl = null;
let titleEl = null;
let kickerEl = null;
let winEl = null;
let playButton = null;
let ticketButton = null;
let loopFn = null;
let rafId = 0;
let lastTs = 0;
let cleanups = [];
let audioCtx = null;

function t(ru, en) {
  return currentLang === 'en' ? en : ru;
}

function gameTitle(filmId) {
  const game = GAMES[filmId];
  return game ? (game.title[currentLang] || game.title.ru) : '';
}

function filmShortTitle() {
  return currentFilm ? (currentFilm.title?.[currentLang] || currentFilm.title?.ru || '') : '';
}

function stopLoop() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
  loopFn = null;
}

function startLoop(fn) {
  loopFn = fn;
  if (rafId) return;
  lastTs = 0;
  const frame = (ts) => {
    if (!dialog?.open || document.hidden) {
      rafId = 0;
      return;
    }
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    loopFn?.(dt, ts);
    if (loopFn) rafId = requestAnimationFrame(frame);
    else rafId = 0;
  };
  rafId = requestAnimationFrame(frame);
}

function cleanupGame() {
  stopLoop();
  cleanups.forEach((fn) => {
    try { fn(); } catch (error) { /* ignore */ }
  });
  cleanups = [];
  if (stage) stage.replaceChildren();
  winEl?.classList.remove('is-visible');
}

function refreshCard() {
  if (!card || !currentFilm) return;
  const id = currentFilm.id;
  const game = GAMES[id];
  if (!game) return;
  const count = countStamps(IDS);
  if (playButton) playButton.textContent = t('Играть', 'Play');
  if (ticketButton) ticketButton.textContent = t(`Билет музея · ${count}/14`, `Museum ticket · ${count}/14`);
  const title = card.querySelector('.hall-game__title');
  if (title) title.textContent = gameTitle(id);
  const lede = card.querySelector('.hall-game__lede');
  if (lede) lede.textContent = game.lede[currentLang] || game.lede.ru;
  const kicker = card.querySelector('.hall-game__kicker');
  if (kicker) kicker.textContent = t('Игротека зала', 'Hall playroom');
  const note = card.querySelector('.hall-game__note');
  if (note) note.textContent = t('Мини-игра · 1–3 минуты', 'Mini-game · 1–3 minutes');
  const stamped = countStamps([id]) > 0;
  const stampEl = card.querySelector('.hall-game__stamp');
  if (stampEl) stampEl.textContent = stamped ? '◆' : '◇';
  card.classList.toggle('is-stamped', stamped);
}

function buildCard(film) {
  const old = document.getElementById('hall-game');
  if (old) old.remove();
  card = document.createElement('section');
  card.className = 'hall-game';
  card.id = 'hall-game';
  card.setAttribute('aria-labelledby', 'hall-game-title');
  card.innerHTML = `
    <div class="hall-game__stub" aria-hidden="true">
      <span>GHIBLI</span>
      <span class="hall-game__stamp">◇</span>
      <span class="hall-game__note"></span>
    </div>
    <div class="hall-game__body">
      <p class="hall-game__kicker"></p>
      <h2 class="hall-game__title" id="hall-game-title"></h2>
      <p class="hall-game__lede"></p>
      <div class="hall-game__actions">
        <button class="hall-game__play" type="button"></button>
        <button class="hall-game__ticket" type="button"></button>
      </div>
    </div>`;
  playButton = card.querySelector('.hall-game__play');
  ticketButton = card.querySelector('.hall-game__ticket');
  playButton.addEventListener('click', () => openGame());
  ticketButton.addEventListener('click', () => openTicket());
  const content = document.getElementById('film-content');
  const world = document.getElementById('world');
  if (world && world.parentElement) world.after(card);
  else if (content) content.prepend(card);
  refreshCard();
}

function buildDialogs() {
  if (dialog) return;
  dialog = document.createElement('dialog');
  dialog.className = 'mg-dialog';
  dialog.id = 'mg-dialog';
  dialog.setAttribute('aria-labelledby', 'mg-title');
  dialog.innerHTML = `
    <div class="mg-panel">
      <header class="mg-head">
        <div>
          <p class="mg-kicker"></p>
          <h2 class="mg-title" id="mg-title"></h2>
        </div>
        <button class="mg-close" type="button" aria-label=""></button>
      </header>
      <div class="mg-stage" aria-live="off"></div>
      <div class="mg-win" role="status">
        <span class="mg-win__seal" aria-hidden="true">◇</span>
        <div>
          <strong class="mg-win__title"></strong>
          <p class="mg-win__text"></p>
        </div>
      </div>
      <footer class="mg-foot">
        <p class="mg-status" aria-live="polite"></p>
        <div class="mg-actions">
          <button class="mg-restart" type="button"></button>
          <button class="mg-again" type="button"></button>
        </div>
      </footer>
    </div>`;
  document.body.append(dialog);
  stage = dialog.querySelector('.mg-stage');
  statusEl = dialog.querySelector('.mg-status');
  titleEl = dialog.querySelector('.mg-title');
  kickerEl = dialog.querySelector('.mg-kicker');
  winEl = dialog.querySelector('.mg-win');
  dialog.querySelector('.mg-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.mg-restart').addEventListener('click', () => launchGame());
  dialog.querySelector('.mg-again').addEventListener('click', () => launchGame());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    cleanupGame();
    document.body.classList.remove('mg-open');
    playButton?.focus({ preventScroll: true });
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
    }
  });

  ticketDialog = document.createElement('dialog');
  ticketDialog.className = 'mg-ticket-dialog';
  ticketDialog.innerHTML = `
    <div class="mg-ticket-panel">
      <header class="mg-ticket-head">
        <div>
          <p class="mg-kicker"></p>
          <h2></h2>
        </div>
        <button type="button" class="mg-close" aria-label=""></button>
      </header>
      <div class="mg-ticket-list"></div>
      <p class="mg-ticket-last"></p>
      <p class="mg-ticket-foot"></p>
    </div>`;
  document.body.append(ticketDialog);
  ticketDialog.querySelector('.mg-close').addEventListener('click', () => ticketDialog.close());
  ticketDialog.addEventListener('click', (event) => {
    if (event.target === ticketDialog) ticketDialog.close();
  });
}

function labelDialogs() {
  if (!dialog) return;
  dialog.querySelector('.mg-close').setAttribute('aria-label', t('Закрыть игру', 'Close game'));
  dialog.querySelector('.mg-restart').textContent = t('Заново', 'Restart');
  dialog.querySelector('.mg-again').textContent = t('Сыграть ещё', 'Play again');
  dialog.querySelector('.mg-win__title').textContent = t('Штамп получен', 'Stamp collected');
  dialog.querySelector('.mg-win__text').textContent = t(
    'Билет музея пополнился. Загляни в игротеку другого зала.',
    'Your museum ticket has a new stamp. Visit another hall’s playroom.',
  );
  ticketDialog.querySelector('.mg-ticket-head .mg-kicker').textContent = t('Билет музея', 'Museum ticket');
  ticketDialog.querySelector('.mg-ticket-head h2').textContent = t('Штампы игротеки', 'Playroom stamps');
  ticketDialog.querySelector('.mg-close').setAttribute('aria-label', t('Закрыть билет', 'Close ticket'));
  ticketDialog.querySelector('.mg-ticket-foot').textContent = t(
    'Штамп ставится за пройденную игру и хранится только в этом браузере.',
    'A stamp is added for each finished game and stays only in this browser.',
  );
}

function updateStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function completeGame() {
  if (!currentFilm) return;
  stopLoop();
  const ticket = addStamp(currentFilm.id);
  const count = countStamps(IDS);
  winEl.classList.add('is-visible');
  updateStatus(t(`Готово. Штамп в билете: ${count}/14.`, `Done. Ticket stamps: ${count}/14.`));
  refreshCard();
  dialog.classList.add('is-won');
  if (ticketDialog?.open) renderTicket();
}

function dispose() {
  cleanupGame();
}

function tone(freq = 440, duration = 0.09, type = 'sine', volume = 0.045) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (error) { /* audio is optional */ }
}

function apiForGame() {
  return {
    get lang() { return currentLang; },
    t,
    film: currentFilm,
    stage,
    loop: startLoop,
    stopLoop,
    onCleanup: (fn) => cleanups.push(fn),
    status: updateStatus,
    complete: completeGame,
    tone,
    restart: () => launchGame(),
  };
}

async function launchGame() {
  if (!currentFilm || !GAMES[currentFilm.id]) return;
  cleanupGame();
  dialog.classList.remove('is-won');
  const game = GAMES[currentFilm.id];
  const title = gameTitle(currentFilm.id);
  if (titleEl) titleEl.textContent = title;
  if (kickerEl) kickerEl.textContent = `${filmShortTitle()} · ${t('мини-игра', 'mini-game')}`;
  updateStatus(t('Загрузка игры…', 'Loading game…'));
  let module;
  try {
    module = await import(GAMES_URL);
  } catch (error) {
    updateStatus(t('Игра не загрузилась.', 'The game failed to load.'));
    return;
  }
  const mount = module.games?.[currentFilm.id];
  if (typeof mount !== 'function') {
    updateStatus(t('Игра не найдена.', 'Game not found.'));
    return;
  }
  statusEl.textContent = t('Игра началась', 'Game started');
  try {
    const result = mount(apiForGame());
    if (typeof result === 'function') cleanups.push(result);
  } catch (error) {
    console.warn('Mini-game error:', error);
    updateStatus(t('Ошибка игры.', 'Game error.'));
  }
}

function openGame() {
  if (!dialog) buildDialogs();
  labelDialogs();
  document.body.classList.add('mg-open');
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
  launchGame();
}

function renderTicket() {
  if (!ticketDialog) return;
  const items = ticketDialog.querySelector('.mg-ticket-list');
  const ticket = getTicket();
  const stamps = ticket.stamps || {};
  const visited = ticket.visited || {};
  items.replaceChildren();
  IDS.forEach((id, index) => {
    const label = FILM_NAMES[id]?.[currentLang] || FILM_NAMES[id]?.ru || id;
    const row = document.createElement('a');
    row.className = `mg-ticket-row${stamps[id] ? ' is-stamped' : ''}${visited[id] ? ' is-visited' : ''}`;
    row.href = `film.html?id=${encodeURIComponent(id)}`;
    const no = document.createElement('span');
    no.className = 'mg-ticket-no';
    no.textContent = String(index + 1).padStart(2, '0');
    const name = document.createElement('span');
    name.className = 'mg-ticket-name';
    name.textContent = label;
    const mark = document.createElement('span');
    mark.className = 'mg-ticket-mark';
    mark.textContent = stamps[id] ? '◆' : '◇';
    row.append(no, name, mark);
    items.append(row);
  });
  const lastEl = ticketDialog.querySelector('.mg-ticket-last');
  lastEl.replaceChildren();
  if (ticket.last && IDS.includes(ticket.last)) {
    const label = FILM_NAMES[ticket.last]?.[currentLang] || FILM_NAMES[ticket.last]?.ru || ticket.last;
    const link = document.createElement('a');
    link.href = `film.html?id=${encodeURIComponent(ticket.last)}`;
    link.textContent = t(`Продолжить маршрут: ${label} →`, `Continue the route: ${label} →`);
    lastEl.append(link);
  }
}

function openTicket() {
  if (!ticketDialog) buildDialogs();
  labelDialogs();
  renderTicket();
  if (typeof ticketDialog.showModal === 'function') ticketDialog.showModal();
  else ticketDialog.setAttribute('open', '');
}

export function mountMinigames(film, lang = 'ru') {
  if (!film?.id || !GAMES[film.id]) return;
  const same = currentFilm?.id === film.id;
  currentFilm = film;
  currentLang = lang;
  recordVisit(film.id);
  if (!same) {
    stopLoop();
    buildDialogs();
    buildCard(film);
  }
  labelDialogs();
  refreshCard();
  if (dialog?.open) {
    if (titleEl) titleEl.textContent = gameTitle(film.id);
    if (kickerEl) kickerEl.textContent = `${filmShortTitle()} · ${t('мини-игра', 'mini-game')}`;
  }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && dialog?.open && loopFn && !rafId) startLoop(loopFn);
});
