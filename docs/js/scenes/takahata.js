import { getLang } from '../i18n.js';

const HALLS = new Set(['grave-fireflies', 'only-yesterday', 'pom-poko', 'yamadas', 'kaguya']);

// The hall shows only a teaser; the complete roster lives in character.html.
const TEASER = {
  'grave-fireflies': {
    ids: ['seita', 'setsuko', 'aunt'],
    lead: {
      ru: 'Трое, вокруг которых держится дом: брат, сестра и тётя, у которой заканчивается терпение.',
      en: 'Three people around one house: a brother, a sister and an aunt whose patience is running out.'
    },
    more: { ru: 'Все персонажи →', en: 'All characters →' }
  },
  'only-yesterday': {
    ids: ['taeko', 'toshio', 'young-taeko'],
    lead: {
      ru: 'Взрослая Таэко, её детство и фермер, рядом с которым можно не торопиться.',
      en: 'Adult Taeko, her childhood and the farmer next to whom she does not have to hurry.'
    },
    more: { ru: 'Все персонажи →', en: 'All characters →' }
  },
  'pom-poko': {
    ids: ['shoukichi', 'ogin', 'gonta'],
    lead: {
      ru: 'Трое тануки, которые по-разному пытаются спасти лес.',
      en: 'Three tanuki trying to save the forest in very different ways.'
    },
    more: { ru: 'Все персонажи →', en: 'All characters →' }
  },
  yamadas: {
    ids: ['takashi', 'matsuko', 'shige'],
    lead: {
      ru: 'Отец, мать и бабушка — три опоры одного дома.',
      en: 'Father, mother and grandmother — three supports of one home.'
    },
    more: { ru: 'Все персонажи →', en: 'All characters →' }
  },
  kaguya: {
    ids: ['kaguya', 'sutemaru', 'sanuki'],
    lead: {
      ru: 'Кагуя, друг детства и приёмный отец — три взгляда на одну судьбу.',
      en: 'Kaguya, her childhood friend and her adoptive father — three views of one fate.'
    },
    more: { ru: 'Все персонажи →', en: 'All characters →' }
  }
};

const COPY = {
  'grave-fireflies': {
    ru: {
      kicker: 'Артефакт · банка',
      title: 'Светлячки в банке',
      lede: 'Свет не заменяет дом, но пока он горит, дети не одни.',
      mark: '螢',
      heroKicker: 'пепел · светлячки · память',
      heroCta: 'Войти в зал ↓',
      toggle: 'Зажечь светлячков',
      toggleOn: 'Погасить',
      frames: [
        { file: 'img/scenes/grave-fireflies/still-1.webp', alt: 'Сайта и Сэцуко', caption: 'Сайта и Сэцуко' },
        { file: 'img/scenes/grave-fireflies/still-2.webp', alt: 'Светлячки в темноте', caption: 'Светлячки' }
      ],
      notes: [
        'В банке — несколько огоньков. Завтра их не будет.',
        'Темнота возвращается, но дети всё ещё вместе.'
      ]
    },
    en: {
      kicker: 'Artifact · jar',
      title: 'Fireflies in a jar',
      lede: 'Light does not replace a home, but while it burns the children are not alone.',
      mark: '螢',
      heroKicker: 'ash · fireflies · memory',
      heroCta: 'Enter the hall ↓',
      toggle: 'Light the fireflies',
      toggleOn: 'Put them out',
      frames: [
        { file: 'img/scenes/grave-fireflies/still-1.webp', alt: 'Seita and Setsuko', caption: 'Seita and Setsuko' },
        { file: 'img/scenes/grave-fireflies/still-2.webp', alt: 'Fireflies in the dark', caption: 'Fireflies' }
      ],
      notes: [
        'A few lights in a jar. Tomorrow they will be gone.',
        'The dark returns, but the children are still together.'
      ]
    }
  },
  'only-yesterday': {
    ru: {
      kicker: 'Артефакт · катушка',
      title: 'Катушка памяти',
      lede: 'Один кадр — 1982, другой — 1966. Нажми, чтобы перевернуть.',
      mark: '1966',
      heroKicker: 'поезд · поле · пятый класс',
      heroCta: 'Войти в зал ↓',
      toggle: 'Перевернуть катушку',
      toggleOn: 'Вернуться в 1982',
      frames: [
        { file: 'img/scenes/only-yesterday/still-1.webp', alt: 'Таэко в деревне', caption: '1982 · деревня' },
        { file: 'img/scenes/only-yesterday/still-2.webp', alt: 'Школьные подруги', caption: '1966 · пятый класс' }
      ],
      notes: [
        'Взрослая Таэко смотрит на поле и не знает, что делать с памятью.',
        'Девочка из 1966-го всё ещё ждёт, что её услышат.'
      ]
    },
    en: {
      kicker: 'Artifact · reel',
      title: 'Memory reel',
      lede: 'One frame is 1982, the other is 1966. Press to turn the reel.',
      mark: '1966',
      heroKicker: 'train · field · fifth grade',
      heroCta: 'Enter the hall ↓',
      toggle: 'Turn the reel',
      toggleOn: 'Back to 1982',
      frames: [
        { file: 'img/scenes/only-yesterday/still-1.webp', alt: 'Taeko in the country', caption: '1982 · the country' },
        { file: 'img/scenes/only-yesterday/still-2.webp', alt: 'School friends', caption: '1966 · fifth grade' }
      ],
      notes: [
        'Adult Taeko looks at the field and does not know what to do with memory.',
        'The girl from 1966 is still waiting to be heard.'
      ]
    }
  },
  'pom-poko': {
    ru: {
      kicker: 'Артефакт · печать',
      title: 'Превращение',
      lede: 'Лес смотрит на город. Нажми на печать, чтобы увидеть, во что он превращается.',
      mark: '狸',
      heroKicker: 'лес · тануки · праздник',
      heroCta: 'Войти в зал ↓',
      toggle: 'Превратить',
      toggleOn: 'Вернуть лес',
      frames: [
        { file: 'img/scenes/pom-poko/still-1.webp', alt: 'Тануки в лесу', caption: 'Тануки в лесу' },
        { file: 'img/scenes/pom-poko/still-2.webp', alt: 'Тануки в траве', caption: 'Взгляд снизу' }
      ],
      notes: [
        'Лес ещё умеет быть собой. Пока.',
        'Чем ближе город, тем чаще приходится быть кем-то другим.'
      ]
    },
    en: {
      kicker: 'Artifact · seal',
      title: 'Transformation',
      lede: 'The forest looks at the city. Press the seal to see what it turns into.',
      mark: '狸',
      heroKicker: 'forest · tanuki · festival',
      heroCta: 'Enter the hall ↓',
      toggle: 'Transform',
      toggleOn: 'Bring the forest back',
      frames: [
        { file: 'img/scenes/pom-poko/still-1.webp', alt: 'Tanuki in the forest', caption: 'Tanuki in the forest' },
        { file: 'img/scenes/pom-poko/still-2.webp', alt: 'Tanuki in the grass', caption: 'A view from below' }
      ],
      notes: [
        'The forest can still be itself. For now.',
        'The closer the city, the more often you have to be someone else.'
      ]
    }
  },
  yamadas: {
    ru: {
      kicker: 'Артефакт · четыре панели',
      title: 'Четыре панели',
      lede: 'Одна семья, четыре кадра. Нажми, чтобы листать.',
      mark: '山田',
      heroKicker: 'дом · быт · тишина',
      heroCta: 'Войти в зал ↓',
      toggle: 'Следующая панель',
      toggleOn: 'Следующая панель',
      frames: [
        { file: 'img/scenes/yamadas/still-1.webp', alt: 'Семья Ямада', caption: 'Утро' },
        { file: 'img/scenes/yamadas/still-2.webp', alt: 'Бабушка и семья', caption: 'Дом' },
        { file: 'img/scenes/yamadas/hero.webp', alt: 'Семья Ямада вместе', caption: 'Все вместе' },
        { file: 'img/films-covers/yamadas.webp', alt: 'Постер «Мои соседи Ямада»', caption: 'Афиша' }
      ],
      notes: [
        'Утро начинается с того, что кто-то забыл купить молоко.',
        'Дом держится не на порядке, а на привычке возвращаться.',
        'Все вместе — уже сюжет.',
        'Четыре панели, одна жизнь.'
      ]
    },
    en: {
      kicker: 'Artifact · four panels',
      title: 'Four panels',
      lede: 'One family, four frames. Press to turn the page.',
      mark: '山田',
      heroKicker: 'home · daily life · quiet',
      heroCta: 'Enter the hall ↓',
      toggle: 'Next panel',
      toggleOn: 'Next panel',
      frames: [
        { file: 'img/scenes/yamadas/still-1.webp', alt: 'The Yamada family', caption: 'Morning' },
        { file: 'img/scenes/yamadas/still-2.webp', alt: 'Grandmother and family', caption: 'Home' },
        { file: 'img/scenes/yamadas/hero.webp', alt: 'The Yamada family together', caption: 'Together' },
        { file: 'img/films-covers/yamadas.webp', alt: 'My Neighbors the Yamadas poster', caption: 'The bill' }
      ],
      notes: [
        'Morning begins with someone forgetting to buy milk.',
        'A home is held together not by order but by the habit of returning.',
        'Together is already a plot.',
        'Four panels, one life.'
      ]
    }
  },
  kaguya: {
    ru: {
      kicker: 'Артефакт · печать луны',
      title: 'Луна и бамбук',
      lede: 'Земля и луна в одном кадре. Нажми на печать, чтобы сменить свет.',
      mark: '竹',
      heroKicker: 'бамбук · двор · луна',
      heroCta: 'Войти в зал ↓',
      toggle: 'Позвать луну',
      toggleOn: 'Вернуться на землю',
      frames: [
        { file: 'img/scenes/kaguya/still-2.webp', alt: 'Праздник под цветами', caption: 'Земля' },
        { file: 'img/scenes/kaguya/still-3.webp', alt: 'Кагуя и луна', caption: 'Луна' }
      ],
      notes: [
        'Земля пахнет травой и обещает остаться.',
        'Луна не спрашивает, хочет ли она возвращаться.'
      ]
    },
    en: {
      kicker: 'Artifact · moon seal',
      title: 'Moon and bamboo',
      lede: 'Earth and moon in one frame. Press the seal to change the light.',
      mark: '竹',
      heroKicker: 'bamboo · court · moon',
      heroCta: 'Enter the hall ↓',
      toggle: 'Call the moon',
      toggleOn: 'Return to earth',
      frames: [
        { file: 'img/scenes/kaguya/still-2.webp', alt: 'A festival under blossoms', caption: 'Earth' },
        { file: 'img/scenes/kaguya/still-3.webp', alt: 'Kaguya and the moon', caption: 'Moon' }
      ],
      notes: [
        'Earth smells of grass and promises to stay.',
        'The moon does not ask whether she wants to return.'
      ]
    }
  }
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function buildArtifact(id, lang) {
  const copy = COPY[id][lang] || COPY[id].ru;
  const section = el('section', `th-moment th-moment--${id}`);
  section.id = 'th-moment';
  const inner = el('div', 'container th-moment__inner');

  inner.append(
    el('p', 'th-moment__kicker', copy.kicker),
    el('h2', 'th-moment__title', copy.title),
    el('p', 'th-moment__lede', copy.lede)
  );

  const stage = el('div', `th-stage th-stage--${id}`);
  const toggle = el('button', 'th-stage__toggle');
  toggle.type = 'button';
  const frames = el('div', 'th-stage__frames');

  copy.frames.forEach((frame, index) => {
    const figure = el('figure', `th-stage__frame${index === 0 ? ' is-active' : ''}`);
    const img = document.createElement('img');
    img.src = frame.file;
    img.alt = frame.alt;
    img.width = 720;
    img.height = 405;
    img.loading = 'eager';
    img.decoding = 'async';
    figure.append(img);
    frames.append(figure);
  });

  const caption = el('span', 'th-stage__caption', copy.frames[0].caption);
  frames.append(caption);
  if (id === 'grave-fireflies') {
    const glow = el('span', 'th-stage__glow');
    for (let i = 0; i < 7; i += 1) glow.append(el('i'));
    stage.append(glow);
  }
  if (id === 'only-yesterday') stage.append(el('span', 'th-stage__year', '1982 / 1966'));
  if (id === 'pom-poko') stage.append(el('span', 'th-stage__seal', copy.mark));
  if (id === 'kaguya') stage.append(el('span', 'th-stage__moon', copy.mark));

  toggle.append(frames);
  const note = el('p', 'th-stage__note', copy.notes[0]);
  note.setAttribute('aria-live', 'polite');
  stage.append(toggle, note);
  inner.append(stage);
  section.append(inner);

  let index = 0;
  const binary = copy.frames.length === 2;
  const setIndex = (next) => {
    index = (next + copy.frames.length) % copy.frames.length;
    frames.querySelectorAll('.th-stage__frame').forEach((figure, i) => {
      figure.classList.toggle('is-active', i === index);
    });
    caption.textContent = copy.frames[index].caption;
    note.textContent = copy.notes[index];
    stage.classList.toggle('is-on', binary && index % 2 === 1);
    if (binary) toggle.setAttribute('aria-pressed', String(index % 2 === 1));
    else toggle.removeAttribute('aria-pressed');
    toggle.setAttribute('aria-label', `${copy.toggle}: ${copy.frames[index].caption}`);
  };
  toggle.addEventListener('click', () => setIndex(index + 1));
  setIndex(0);

  return {
    section,
    destroy() { section.remove(); }
  };
}

function addHeroExtras(root, id, lang) {
  const copy = COPY[id][lang] || COPY[id].ru;
  const content = root.querySelector('.film-hero-content');
  if (!content) return null;
  const box = el('div', 'th-hero__extras');
  const kicker = el('p', 'th-hero__kicker', copy.heroKicker);
  const mark = el('span', 'th-hero__mark', copy.mark);
  mark.setAttribute('aria-hidden', 'true');
  const cta = el('a', 'th-hero__cta', copy.heroCta);
  cta.href = '#th-moment';
  box.append(kicker, mark, cta);
  content.append(box);
  return box;
}

function buildPeople(film, id, lang) {
  const config = TEASER[id];
  const section = document.getElementById('characters');
  if (!config || !section) return null;
  const roster = Array.isArray(film?.characters) ? film.characters : [];
  const entries = config.ids
    .map((characterId) => roster.find((character) => character.id === characterId))
    .filter(Boolean);
  if (!entries.length) return null;

  // The generic film renderer has already filled the full grid; the hall keeps
  // only the teaser and sends the reader to the chronicle for everyone else.
  section.querySelector('#film-characters')?.setAttribute('hidden', '');
  section.querySelector('.th-people')?.remove();

  const wrap = el('div', 'th-people');
  const lead = el('p', 'th-people__lead', config.lead[lang] || config.lead.ru);
  const grid = el('div', 'th-people__grid');

  entries.forEach((character) => {
    const name = character.name?.[lang] || character.name?.ru || character.id;
    const role = character.role?.[lang] || character.role?.ru || '';
    const link = el('a', 'th-person');
    link.href = `character.html?id=${encodeURIComponent(film.id)}&character=${encodeURIComponent(character.id)}#${encodeURIComponent(character.id)}`;
    const monogram = el('span', 'th-person__monogram', name.trim().charAt(0).toUpperCase());
    monogram.setAttribute('aria-hidden', 'true');
    const text = el('span', 'th-person__text');
    text.append(
      el('strong', 'th-person__name', name),
      el('span', 'th-person__role', role)
    );
    link.append(monogram, text);
    grid.append(link);
  });

  const more = el('a', 'th-people__more', config.more[lang] || config.more.ru);
  more.href = `character.html?id=${encodeURIComponent(film.id)}`;
  wrap.append(lead, grid, more);
  section.append(wrap);
  return wrap;
}

function addSubnavLink(subnav, id, lang) {
  if (!subnav) return null;
  const link = el('a', 'th-subnav-artifact', lang === 'en' ? 'Artifact' : 'Артефакт');
  link.href = '#th-moment';
  subnav.prepend(link);
  return link;
}

export async function mount(ctx) {
  const { root } = ctx;
  const id = document.body.dataset.filmWorld || '';
  if (!root || !HALLS.has(id)) return { unmount() {} };

  root.classList.add('th-hero', `th-hero--${id}`);
  document.body.classList.add('th-hall');

  const subnav = document.getElementById('film-subnav');
  let artifact = buildArtifact(id, getLang());
  let heroBox = addHeroExtras(root, id, getLang());
  let subnavLink = addSubnavLink(subnav, id, getLang());
  let people = null;
  if (subnav) subnav.after(artifact.section);
  else root.after(artifact.section);

  return {
    updateContent(film, lang = getLang()) {
      const next = buildArtifact(id, lang);
      artifact.section.replaceWith(next.section);
      artifact = next;
      heroBox?.remove();
      heroBox = addHeroExtras(root, id, lang);
      subnavLink?.remove();
      subnavLink = addSubnavLink(subnav, id, lang);
      people?.remove();
      people = buildPeople(film, id, lang);
    },
    onEffects() {},
    destroy() {
      artifact.destroy();
      heroBox?.remove();
      subnavLink?.remove();
      people?.remove();
      document.getElementById('film-characters')?.removeAttribute('hidden');
      root.classList.remove('th-hero', `th-hero--${id}`);
      document.body.classList.remove('th-hall');
    }
  };
}
