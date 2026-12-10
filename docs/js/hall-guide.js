// A per-film guide: a themed chapter drawer that replaces the generic
// subnav on the non-Miyazaki halls. Each hall gets its own icon, palette and
// one small interactive artifact; the section list comes from the real subnav.

import { getLang } from './i18n.js';

const CONFIG = {
  'grave-fireflies': {
    label: { ru: 'Главы', en: 'Chapters' },
    icon: 'lantern',
    vars: { accent: '#c96a2a', paper: '#141210', ink: '#f2e6d0', muted: '#b8a88c' },
    artifact: {
      label: { ru: 'Фонарь', en: 'Lantern' },
      kind: 'cycle',
      states: [
        { ru: 'Тишина', en: 'Silence' },
        { ru: 'Светлячки', en: 'Fireflies' },
        { ru: 'Пепел', en: 'Ash' },
      ],
    },
  },
  'only-yesterday': {
    label: { ru: 'Главы', en: 'Chapters' },
    icon: 'reel',
    vars: { accent: '#c98a3a', paper: '#f4ead6', ink: '#2a2118', muted: '#6b5a46' },
    artifact: {
      label: { ru: 'Память', en: 'Memory' },
      kind: 'cycle',
      states: [
        { ru: '1966', en: '1966' },
        { ru: '1982', en: '1982' },
        { ru: 'Между', en: 'Between' },
      ],
    },
  },
  'pom-poko': {
    label: { ru: 'Тропы', en: 'Trails' },
    icon: 'leaf',
    vars: { accent: '#9aa84a', paper: '#1a241a', ink: '#f0ead2', muted: '#b8c09a' },
    artifact: {
      label: { ru: 'Превращение', en: 'Transformation' },
      kind: 'cycle',
      states: [
        { ru: 'Тануки', en: 'Tanuki' },
        { ru: 'Лист', en: 'Leaf' },
        { ru: 'Парад', en: 'Parade' },
      ],
    },
  },
  yamadas: {
    label: { ru: 'Панели', en: 'Panels' },
    icon: 'comic',
    vars: { accent: '#c96a3a', paper: '#f4efe2', ink: '#2a2418', muted: '#6b5f42' },
    artifact: {
      label: { ru: 'Комiks', en: 'Comic' },
      kind: 'cycle',
      states: [
        { ru: 'Панель 1', en: 'Panel 1' },
        { ru: 'Панель 2', en: 'Panel 2' },
        { ru: 'Панель 3', en: 'Panel 3' },
      ],
    },
  },
  kaguya: {
    label: { ru: 'Главы', en: 'Chapters' },
    icon: 'moon',
    vars: { accent: '#c9a84a', paper: '#f4ead6', ink: '#2a2418', muted: '#6b5a46' },
    artifact: {
      label: { ru: 'Фаза', en: 'Phase' },
      kind: 'cycle',
      states: [
        { ru: 'Луна', en: 'Moon' },
        { ru: 'Земля', en: 'Earth' },
        { ru: 'Бамбук', en: 'Bamboo' },
      ],
    },
  },
  'ocean-waves': {
    label: { ru: 'Каналы', en: 'Channels' },
    icon: 'tv',
    vars: { accent: '#7fb6c4', paper: '#0d1f26', ink: '#e7e2d4', muted: '#b7c4c4' },
    artifact: {
      label: { ru: 'Канал', en: 'Channel' },
      kind: 'cycle',
      states: [
        { ru: 'Канал 1', en: 'Channel 1' },
        { ru: 'Канал 2', en: 'Channel 2' },
        { ru: 'Канал 3', en: 'Channel 3' },
      ],
    },
  },
  'whisper-of-the-heart': {
    label: { ru: 'Страницы', en: 'Pages' },
    icon: 'card',
    vars: { accent: '#8a4326', paper: '#f3e8d4', ink: '#2a211b', muted: '#6b5a46' },
    artifact: {
      label: { ru: 'Библиотека', en: 'Library' },
      kind: 'stamp',
      states: [
        { ru: 'Чистый лист', en: 'Blank card' },
        { ru: 'Штамп', en: 'Stamped' },
        { ru: 'Дата', en: 'Dated' },
      ],
    },
  },
  'the-cat-returns': {
    label: { ru: 'Билеты', en: 'Tickets' },
    icon: 'ticket',
    vars: { accent: '#d7b65a', paper: '#12201f', ink: '#f7eccd', muted: '#c0b38d' },
    artifact: {
      label: { ru: 'Билет', en: 'Ticket' },
      kind: 'stamp',
      states: [
        { ru: 'Целый', en: 'Whole' },
        { ru: 'Проколот', en: 'Punched' },
        { ru: 'Вход', en: 'Admit' },
      ],
    },
  },
  'tales-from-earthsea': {
    label: { ru: 'Главы', en: 'Chapters' },
    icon: 'scale',
    vars: { accent: '#b09a62', paper: '#0c1515', ink: '#eee8d8', muted: '#b3ac97' },
    artifact: {
      label: { ru: 'Равновесие', en: 'Balance' },
      kind: 'cycle',
      states: [
        { ru: 'Равновесие', en: 'Balanced' },
        { ru: 'Перекос', en: 'Tilted' },
      ],
    },
  },
  'poppy-hill': {
    label: { ru: 'Главы', en: 'Chapters' },
    icon: 'flag',
    vars: { accent: '#3a6a8a', paper: '#f4f5ef', ink: '#1a2a3a', muted: '#4a5f6b' },
    artifact: {
      label: { ru: 'Флаги', en: 'Flags' },
      kind: 'cycle',
      states: [
        { ru: 'U · поднимайся', en: 'U · raise' },
        { ru: 'W · жди', en: 'W · wait' },
        { ru: 'P · прилив', en: 'P · tide' },
        { ru: 'H · помощь', en: 'H · help' },
      ],
    },
  },
  arrietty: {
    label: { ru: 'Главы', en: 'Chapters' },
    icon: 'lens',
    vars: { accent: '#5f7a3a', paper: '#f7f8ee', ink: '#1f2e1a', muted: '#5d6b4a' },
    artifact: {
      label: { ru: 'Лупа', en: 'Lens' },
      kind: 'cycle',
      states: [
        { ru: 'Обычный', en: 'Normal' },
        { ru: 'Лупа', en: 'Magnified' },
      ],
    },
  },
  marnie: {
    label: { ru: 'Страницы', en: 'Pages' },
    icon: 'diary',
    vars: { accent: '#8a4a3a', paper: '#f1f4f0', ink: '#14262a', muted: '#4a5f5f' },
    artifact: {
      label: { ru: 'Дневник', en: 'Diary' },
      kind: 'cycle',
      states: [
        { ru: 'Дневник', en: 'Diary' },
        { ru: 'Письмо', en: 'Letter' },
        { ru: 'Прилив', en: 'Tide' },
      ],
    },
  },
  'the-red-turtle': {
    label: { ru: 'Главы', en: 'Chapters' },
    icon: 'tide',
    vars: { accent: '#d06a52', paper: '#081418', ink: '#f2ecdc', muted: '#b8bdae' },
    artifact: {
      label: { ru: 'Прилив', en: 'Tide' },
      kind: 'cycle',
      states: [
        { ru: 'Отлив', en: 'Low tide' },
        { ru: 'Штиль', en: 'Calm' },
        { ru: 'Прилив', en: 'High tide' },
      ],
    },
  },
  earwig: {
    label: { ru: 'Рецепт', en: 'Recipe' },
    icon: 'bottle',
    vars: { accent: '#c9d96a', paper: '#130d18', ink: '#f6edd8', muted: '#c5b8a2' },
    artifact: {
      label: { ru: 'Зелье', en: 'Potion' },
      kind: 'cycle',
      states: [
        { ru: 'Травы', en: 'Herbs' },
        { ru: 'Кость', en: 'Bone' },
        { ru: 'Луна', en: 'Moon' },
      ],
    },
  },
};

// Four small objects to find in each film's world. The guide records each
// find and reveals a closing line when the set is complete.
const HUNTS = {
  'grave-fireflies': {
    title: { ru: 'Найди четыре следа', en: 'Find four traces' },
    done: { ru: 'Светлячки собраны. Помни.', en: 'The fireflies are gathered. Remember.' },
    objects: [
      { label: { ru: 'Фонарь', en: 'Lantern' }, icon: 'lantern' },
      { label: { ru: 'Жестянка', en: 'Tin can' }, icon: 'bottle' },
      { label: { ru: 'Слива', en: 'Plum' }, icon: 'leaf' },
      { label: { ru: 'Светлячок', en: 'Firefly' }, icon: 'moon' },
    ],
  },
  'only-yesterday': {
    title: { ru: 'Собери память', en: 'Gather a memory' },
    done: { ru: '1966-й снова рядом.', en: '1966 is close again.' },
    objects: [
      { label: { ru: 'Билет', en: 'Ticket' }, icon: 'ticket' },
      { label: { ru: 'Кинолента', en: 'Film reel' }, icon: 'reel' },
      { label: { ru: 'Яблоко', en: 'Apple' }, icon: 'leaf' },
      { label: { ru: 'Дневник', en: 'Diary' }, icon: 'diary' },
    ],
  },
  'pom-poko': {
    title: { ru: 'Найди четыре превращения', en: 'Find four transformations' },
    done: { ru: 'Парад начинается.', en: 'The parade begins.' },
    objects: [
      { label: { ru: 'Лист', en: 'Leaf' }, icon: 'leaf' },
      { label: { ru: 'Барабан', en: 'Drum' }, icon: 'reel' },
      { label: { ru: 'Луна', en: 'Moon' }, icon: 'moon' },
      { label: { ru: 'Хвост', en: 'Tail' }, icon: 'tide' },
    ],
  },
  yamadas: {
    title: { ru: 'Разложи четыре сцены', en: 'Lay out four scenes' },
    done: { ru: 'Большая жизнь в маленьких сценах.', en: 'A big life in small scenes.' },
    objects: [
      { label: { ru: 'Зонт', en: 'Umbrella' }, icon: 'moon' },
      { label: { ru: 'Кот', en: 'Cat' }, icon: 'comic' },
      { label: { ru: 'Татами', en: 'Tatami' }, icon: 'card' },
      { label: { ru: 'Чай', en: 'Tea' }, icon: 'bottle' },
    ],
  },
  kaguya: {
    title: { ru: 'Собери лунный набор', en: 'Gather the moon set' },
    done: { ru: 'Луна помнит своё имя.', en: 'The moon remembers its name.' },
    objects: [
      { label: { ru: 'Бамбук', en: 'Bamboo' }, icon: 'leaf' },
      { label: { ru: 'Луна', en: 'Moon' }, icon: 'moon' },
      { label: { ru: 'Веер', en: 'Fan' }, icon: 'flag' },
      { label: { ru: 'Ткань', en: 'Cloth' }, icon: 'card' },
    ],
  },
  'ocean-waves': {
    title: { ru: 'Настрой четыре канала', en: 'Tune four channels' },
    done: { ru: 'Море помнит тот год.', en: 'The sea remembers that year.' },
    objects: [
      { label: { ru: 'Кассета', en: 'Cassette' }, icon: 'reel' },
      { label: { ru: 'Велосипед', en: 'Bicycle' }, icon: 'comic' },
      { label: { ru: 'Билет', en: 'Ticket' }, icon: 'ticket' },
      { label: { ru: 'Письмо', en: 'Letter' }, icon: 'card' },
    ],
  },
  'whisper-of-the-heart': {
    title: { ru: 'Собери библиотечную карточку', en: 'Complete the library card' },
    done: { ru: 'История нашла свой голос.', en: 'The story found its voice.' },
    objects: [
      { label: { ru: 'Книга', en: 'Book' }, icon: 'card' },
      { label: { ru: 'Скрипка', en: 'Violin' }, icon: 'reel' },
      { label: { ru: 'Карта', en: 'Map' }, icon: 'diary' },
      { label: { ru: 'Штамп', en: 'Stamp' }, icon: 'ticket' },
    ],
  },
  'the-cat-returns': {
    title: { ru: 'Собери кошачий билет', en: 'Collect the cat ticket' },
    done: { ru: 'Вход в Кошачье королевство открыт.', en: 'The Cat Kingdom is open.' },
    objects: [
      { label: { ru: 'Билет', en: 'Ticket' }, icon: 'ticket' },
      { label: { ru: 'Колокольчик', en: 'Bell' }, icon: 'moon' },
      { label: { ru: 'Рыба', en: 'Fish' }, icon: 'tide' },
      { label: { ru: 'Корона', en: 'Crown' }, icon: 'flag' },
    ],
  },
  'tales-from-earthsea': {
    title: { ru: 'Восстанови равновесие', en: 'Restore the balance' },
    done: { ru: 'Жизнь драгоценна, потому что у неё есть конец.', en: 'Life is precious because it ends.' },
    objects: [
      { label: { ru: 'Посох', en: 'Staff' }, icon: 'scale' },
      { label: { ru: 'Дракон', en: 'Dragon' }, icon: 'tide' },
      { label: { ru: 'Меч', en: 'Sword' }, icon: 'flag' },
      { label: { ru: 'Книга', en: 'Book' }, icon: 'card' },
    ],
  },
  'poppy-hill': {
    title: { ru: 'Подними четыре флага', en: 'Raise four flags' },
    done: { ru: 'Прошлое названо — можно плыть дальше.', en: 'The past is named; the ship can sail.' },
    objects: [
      { label: { ru: 'Флаг', en: 'Flag' }, icon: 'flag' },
      { label: { ru: 'Якорь', en: 'Anchor' }, icon: 'scale' },
      { label: { ru: 'Письмо', en: 'Letter' }, icon: 'card' },
      { label: { ru: 'Море', en: 'Sea' }, icon: 'tide' },
    ],
  },
  arrietty: {
    title: { ru: 'Найди четыре маленькие вещи', en: 'Find four tiny things' },
    done: { ru: 'Маленький мир больше, чем кажется.', en: 'The small world is larger than it seems.' },
    objects: [
      { label: { ru: 'Булавка', en: 'Pin' }, icon: 'lens' },
      { label: { ru: 'Лист', en: 'Leaf' }, icon: 'leaf' },
      { label: { ru: 'Сахар', en: 'Sugar' }, icon: 'card' },
      { label: { ru: 'Лупа', en: 'Lens' }, icon: 'lens' },
    ],
  },
  marnie: {
    title: { ru: 'Найди четыре страницы', en: 'Find four pages' },
    done: { ru: 'Дружба, которую никто не должен узнать.', en: 'A friendship no one should know.' },
    objects: [
      { label: { ru: 'Дневник', en: 'Diary' }, icon: 'diary' },
      { label: { ru: 'Письмо', en: 'Letter' }, icon: 'card' },
      { label: { ru: 'Лодка', en: 'Boat' }, icon: 'tide' },
      { label: { ru: 'Шкатулка', en: 'Box' }, icon: 'bottle' },
    ],
  },
  'the-red-turtle': {
    title: { ru: 'Дождись четырёх волн', en: 'Wait for four waves' },
    done: { ru: 'Человек, море и черепаха.', en: 'A man, the sea and a turtle.' },
    objects: [
      { label: { ru: 'Черепаха', en: 'Turtle' }, icon: 'tide' },
      { label: { ru: 'Бамбук', en: 'Bamboo' }, icon: 'leaf' },
      { label: { ru: 'Звезда', en: 'Star' }, icon: 'moon' },
      { label: { ru: 'Волна', en: 'Wave' }, icon: 'scale' },
    ],
  },
  earwig: {
    title: { ru: 'Собери четыре ингредиента', en: 'Collect four ingredients' },
    done: { ru: 'Зелье готово. Ученица нашла свой путь.', en: 'The potion is ready. The apprentice found her way.' },
    objects: [
      { label: { ru: 'Котёл', en: 'Cauldron' }, icon: 'bottle' },
      { label: { ru: 'Трава', en: 'Herb' }, icon: 'leaf' },
      { label: { ru: 'Кость', en: 'Bone' }, icon: 'scale' },
      { label: { ru: 'Луна', en: 'Moon' }, icon: 'moon' },
    ],
  },
};

const ICONS = {
  lantern: '<path d="M9 2h6v2H9zM8 5h8v2H8zM7 8h10v12H7zM9 20h6v2H9z"/><path d="M10 11h4v6h-4z"/>',
  reel: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4v4M12 16v4M4 12h4M16 12h4"/>',
  leaf: '<path d="M20 4C10 4 5 10 5 18c8 0 14-5 15-14z"/><path d="M6 18c3-4 7-7 11-9"/>',
  comic: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  moon: '<path d="M16 3a9 9 0 1 0 0 18 9 9 0 0 1 0-18z"/>',
  tv: '<rect x="3" y="6" width="18" height="12" rx="1"/><path d="M8 3l4 3 4-3M8 10h8M8 13h5"/>',
  card: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M6 9h12M6 13h8M6 17h5"/>',
  ticket: '<path d="M3 7h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z"/><path d="M8 7v14" stroke-dasharray="2 3"/>',
  scale: '<path d="M12 3v18M5 6h14M5 6l-2 6h4zM19 6l-2 6h4zM8 21h8"/>',
  flag: '<path d="M6 3v18M6 4h11l-2 4 2 4H6"/>',
  bottle: '<path d="M9 3h6v4l2 3v11H7V10l2-3z"/><path d="M9 13h6M9 16h4"/>',
  lens: '<circle cx="10" cy="10" r="6"/><path d="M14 14l6 6"/>',
  diary: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 8h12M5 12h10M5 16h7"/>',
  tide: '<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 14c3-3 6 3 9 0s6 3 9 0M3 20c3-3 6 3 9 0s6 3 9 0"/>',
};

let cleanup = null;

function tag(name, className, text) {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function iconSvg(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('hg-icon');
  svg.innerHTML = `<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.comic}</g>`;
  return svg;
}

function localized(value, lang) {
  if (!value) return '';
  return value[lang] || value.ru || value.en || '';
}

function buildHunt(hunt, lang, guide) {
  const box = tag('div', 'hg-hunt');
  box.dataset.found = '0';
  const head = tag('div', 'hg-hunt__head');
  head.append(
    tag('p', 'hg-hunt__title', localized(hunt.title, lang)),
    tag('span', 'hg-hunt__counter', `0 / ${hunt.objects.length}`),
  );
  const counter = head.querySelector('.hg-hunt__counter');
  const stage = tag('div', 'hg-artifact__stage hg-hunt__stage');
  const positions = [[18, 28], [72, 24], [26, 72], [74, 68]];
  const log = tag('p', 'hg-hunt__log', '');
  log.setAttribute('aria-live', 'polite');
  const done = tag('p', 'hg-hunt__done', localized(hunt.done, lang));
  done.hidden = true;

  const objects = hunt.objects.map((object, index) => {
    const button = tag('button', 'hg-hunt__object');
    button.type = 'button';
    button.style.setProperty('--x', `${positions[index % positions.length][0]}%`);
    button.style.setProperty('--y', `${positions[index % positions.length][1]}%`);
    button.setAttribute('aria-label', localized(object.label, lang));
    button.append(iconSvg(object.icon));
    button.append(tag('span', 'hg-hunt__tip', localized(object.label, lang)));
    button.addEventListener('click', () => {
      if (button.classList.contains('is-found')) return;
      button.classList.add('is-found');
      button.disabled = true;
      const found = Number(box.dataset.found) + 1;
      box.dataset.found = String(found);
      counter.textContent = `${found} / ${hunt.objects.length}`;
      log.textContent = lang === 'en'
        ? `Found: ${localized(object.label, lang)}`
        : `Найдено: ${localized(object.label, lang)}`;
      if (found === hunt.objects.length) {
        box.classList.add('is-complete');
        done.hidden = false;
        guide.dataset.huntState = 'done';
      }
    });
    stage.append(button);
    return button;
  });

  const reset = tag('button', 'hg-hunt__reset', lang === 'en' ? 'Reset' : 'Сбросить');
  reset.type = 'button';
  reset.addEventListener('click', () => {
    box.dataset.found = '0';
    box.classList.remove('is-complete');
    guide.dataset.huntState = '0';
    counter.textContent = `0 / ${hunt.objects.length}`;
    log.textContent = '';
    done.hidden = true;
    objects.forEach((object) => {
      object.classList.remove('is-found');
      object.disabled = false;
    });
  });

  box.append(head, stage, log, done, reset);
  return box;
}

export function mountHallGuide(film, lang = getLang()) {
  if (cleanup) {
    cleanup();
    cleanup = null;
  }
  if (!film?.id) return;
  const config = CONFIG[film.id];
  if (!config) return;
  const subnav = document.getElementById('film-subnav');
  if (!subnav) return;

  const links = [...subnav.querySelectorAll('a[href^="#"]')]
    .filter((link) => {
      if (link.hidden) return false;
      const target = document.getElementById(link.hash.slice(1));
      return Boolean(target) && getComputedStyle(target).display !== 'none';
    });
  if (links.length < 2) return;

  const guide = tag('nav', `hall-guide hall-guide--${film.id}`);
  guide.setAttribute('aria-label', localized(config.label, lang));
  guide.style.setProperty('--hg-accent', config.vars.accent);
  guide.style.setProperty('--hg-paper', config.vars.paper);
  guide.style.setProperty('--hg-ink', config.vars.ink);
  guide.style.setProperty('--hg-muted', config.vars.muted);
  guide.dataset.artifactState = '0';

  const toggle = tag('button', 'hall-guide__toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-label', localized(config.label, lang));
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', `hall-guide-panel-${film.id}`);
  const icon = iconSvg(config.icon);
  const toggleLabel = tag('span', 'hall-guide__label', localized(config.label, lang));
  const toggleCurrent = tag('span', 'hall-guide__current', links[0].textContent.trim());
  toggle.append(icon, toggleLabel, toggleCurrent);

  const panel = tag('div', 'hall-guide__panel');
  panel.id = `hall-guide-panel-${film.id}`;
  panel.setAttribute('data-lenis-prevent', '');
  const close = tag('button', 'hall-guide__close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', lang === 'en' ? 'Close the guide' : 'Закрыть навигацию');
  const kicker = tag('p', 'hall-guide__kicker', lang === 'en' ? 'Film guide' : 'Навигация по фильму');
  const current = tag('p', 'hall-guide__now');
  current.append(
    tag('span', 'hall-guide__now-label', lang === 'en' ? 'Now' : 'Сейчас'),
    tag('strong', 'hall-guide__now-name', links[0].textContent.trim()),
  );

  const list = tag('ol', 'hall-guide__list');
  links.forEach((link, index) => {
    const li = tag('li', 'hg-item');
    const item = document.createElement('a');
    item.href = link.getAttribute('href');
    item.dataset.section = link.hash.slice(1);
    item.append(
      tag('span', 'hg-item__no', String(index + 1).padStart(2, '0')),
      tag('span', 'hg-item__name', link.textContent.trim()),
    );
    li.append(item);
    list.append(li);
  });

  panel.append(close, kicker, current, list);
  guide.append(toggle, panel);
  document.body.append(guide);
  document.body.classList.add('hall-guide-on');

  // Wheeling over the chapter list scrolls the list; the film page underneath
  // stays still, including at the list's ends.
  const onPanelWheel = (event) => {
    const max = panel.scrollHeight - panel.clientHeight;
    if (max <= 1) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const atTop = panel.scrollTop <= 0;
    const atBottom = panel.scrollTop >= max - 1;
    if ((event.deltaY < 0 && atTop) || (event.deltaY > 0 && atBottom)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    event.stopPropagation();
  };
  panel.addEventListener('wheel', onPanelWheel, { passive: false });

  const setOpen = (open) => {
    guide.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };

  const mobile = window.matchMedia('(max-width: 900px)');
  const header = document.querySelector('.site-header');
  const measure = () => {
    const headerHeight = header ? Math.ceil(header.getBoundingClientRect().height) : 0;
    guide.style.setProperty('--hg-top', `${headerHeight}px`);
    document.documentElement.style.scrollPaddingTop = `${headerHeight + 14}px`;
  };
  measure();

  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    if (!target) return;
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 14;
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
  };

  const onListClick = (event) => {
    const link = event.target.closest('a[data-section]');
    if (!link) return;
    event.preventDefault();
    setOpen(false);
    scrollToSection(link.dataset.section);
    history.replaceState(null, '', `#${link.dataset.section}`);
  };

  const onToggle = () => setOpen(!guide.classList.contains('is-open'));
  const onClose = () => {
    setOpen(false);
    toggle.focus();
  };
  const onKey = (event) => {
    if (event.key === 'Escape' && guide.classList.contains('is-open')) onClose();
  };
  const onPointer = (event) => {
    if (guide.classList.contains('is-open') && !guide.contains(event.target)) setOpen(false);
  };

  toggle.addEventListener('click', onToggle);
  close.addEventListener('click', onClose);
  list.addEventListener('click', onListClick);
  document.addEventListener('keydown', onKey);
  document.addEventListener('pointerdown', onPointer);
  mobile.addEventListener?.('change', measure);
  window.addEventListener('resize', measure, { passive: true });

  const linkMap = new Map(links.map((link) => [link.hash.slice(1), link]));
  const items = [...list.querySelectorAll('a[data-section]')];
  items[0]?.classList.add('is-active');
  items[0]?.setAttribute('aria-current', 'true');
  let observer = null;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        const name = linkMap.get(id)?.textContent.trim() || '';
        toggleCurrent.textContent = name;
        current.querySelector('.hall-guide__now-name').textContent = name;
        items.forEach((item) => {
          const active = item.dataset.section === id;
          item.classList.toggle('is-active', active);
          if (active) item.setAttribute('aria-current', 'true');
          else item.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-42% 0px -50% 0px', threshold: 0 });
    links.forEach((link) => {
      const section = document.getElementById(link.hash.slice(1));
      if (section) observer.observe(section);
    });
  }

  cleanup = () => {
    observer?.disconnect();
    mobile.removeEventListener?.('change', measure);
    window.removeEventListener('resize', measure);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('pointerdown', onPointer);
    panel.removeEventListener('wheel', onPanelWheel);
    guide.remove();
    document.body.classList.remove('hall-guide-on');
    document.documentElement.style.removeProperty('scroll-padding-top');
  };
}
