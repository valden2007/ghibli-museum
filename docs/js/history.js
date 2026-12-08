import { loadTimeline, loadFilms, loadHistory } from './data.js?v=20261208-studio12';
import { initI18n, getLang, onLangChange, setLang, t } from './i18n.js';
import { initNav } from './nav.js?v=20261208-studio12';
import { initReveal } from './reveal.js';

const listEl = document.querySelector('#history-list');
const tocEl = document.querySelector('#history-toc');
const tocMobileEl = document.querySelector('#history-toc-mobile');
const progressEl = document.querySelector('#history-progress-fill');

let milestones = [];
let films = [];
let chapters = [];
let chapterEls = [];
let tocLinks = [];

const NEUTRAL_PALETTE = ['#2f5d3a', '#6b8f4e', '#a8c09a', '#d9c9a3', '#7a6a55'];

const EXTRA_FILMS = {
  'grave-fireflies': { year: 1988, title: { ru: 'Могила светлячков', en: 'Grave of the Fireflies' } },
  'only-yesterday': { year: 1991, title: { ru: 'Только вчера', en: 'Only Yesterday' } },
  'ocean-waves': { year: 1993, title: { ru: 'Шёпот океана', en: 'Ocean Waves' } },
  'pom-poko': { year: 1994, title: { ru: 'Помпоко', en: 'Pom Poko' } },
  'whisper-of-the-heart': { year: 1995, title: { ru: 'Шёпот сердца', en: 'Whisper of the Heart' } },
  'the-cat-returns': { year: 2002, title: { ru: 'Возвращение кота', en: 'The Cat Returns' } },
  'tales-from-earthsea': { year: 2006, title: { ru: 'Сказания Земноморья', en: 'Tales from Earthsea' } },
  arrietty: { year: 2010, title: { ru: 'Ариэтти из страны лилипутов', en: 'Arrietty' } },
  'poppy-hill': { year: 2011, title: { ru: 'Со склона Кокуррико', en: 'From Up on Poppy Hill' } },
  kaguya: { year: 2013, title: { ru: 'Сказание о принцессе Кагуя', en: 'The Tale of the Princess Kaguya' } },
  marnie: { year: 2014, title: { ru: 'Воспоминания о Марни', en: 'When Marnie Was There' } },
  earwig: { year: 2020, title: { ru: 'Ая и ведьма', en: 'Earwig and the Witch' } },
  'red-turtle': { year: 2016, title: { ru: 'Красная черепаха', en: 'The Red Turtle' } },
  yamadas: { year: 1999, title: { ru: 'Мои соседи Ямада', en: 'My Neighbors the Yamadas' } },
};

const CHAPTER_FILMS = {
  roots: ['nausicaa'],
  founding: ['laputa'],
  'first-decade': ['totoro', 'grave-fireflies', 'kiki', 'only-yesterday', 'porco-rosso', 'ocean-waves', 'pom-poko', 'whisper-of-the-heart'],
  'mononoke-world': ['mononoke'],
  'golden-age': ['spirited-away', 'the-cat-returns', 'howl', 'tales-from-earthsea', 'ponyo'],
  generations: ['arrietty', 'poppy-hill', 'wind-rises', 'kaguya'],
  'pause-loss': ['marnie', 'the-red-turtle'],
  'digital-era': ['earwig', 'boy-heron'],
  'boy-heron-new-era': ['boy-heron'],
  '2026': ['boy-heron'],
  method: ['totoro', 'spirited-away', 'boy-heron'],
};

const FILMOGRAPHY_ORDER = [
  'nausicaa', 'laputa', 'grave-fireflies', 'totoro', 'kiki', 'only-yesterday',
  'porco-rosso', 'ocean-waves', 'pom-poko', 'whisper-of-the-heart', 'mononoke',
  'yamadas', 'spirited-away', 'the-cat-returns', 'howl', 'tales-from-earthsea',
  'ponyo', 'arrietty', 'poppy-hill', 'wind-rises', 'kaguya', 'marnie',
  'the-red-turtle', 'earwig', 'boy-heron',
];

function filmEntry(id) {
  const film = films.find((f) => f.id === id);
  if (film) {
    return {
      id,
      year: film.year,
      title: film.title,
      cover: film.cover || `img/films/${id}.webp`,
      href: `film.html?id=${encodeURIComponent(id)}`,
    };
  }
  const extra = EXTRA_FILMS[id];
  if (!extra) return null;
  return {
    id,
    year: extra.year,
    title: extra.title,
    cover: `img/films-covers/${id}.webp`,
    href: null,
  };
}

const CHAPTER_META = {
  roots: {
    years: '1941–1984',
    image: 'img/scenes/nausicaa/nausicaa-valley-bg.webp',
    wide: true,
    accent: '#6b8f4e',
    caption: {
      ru: 'Долина Навсикаи. Кадр из фильма «Навсикая из Долины ветров».',
      en: 'The Valley of the Wind. Still from “Nausicaä of the Valley of the Wind”.',
    },
  },
  founding: {
    years: '1985–1987',
    image: 'img/scenes/nausicaa/nausicaa-forest-bg.webp',
    wide: true,
    accent: '#c9a227',
    caption: {
      ru: 'Лес Навсикаи — мир, с которого началась студия.',
      en: 'Nausicaä’s forest — the world the studio began with.',
    },
  },
  'first-decade': {
    years: '1988–1996',
    image: 'img/scenes/totoro/hero.webp',
    wide: true,
    accent: '#6b8f4e',
    caption: {
      ru: '«Мой сосед Тоторо» — первый большой символ студии.',
      en: '“My Neighbor Totoro” — the studio’s first great symbol.',
    },
  },
  'mononoke-world': {
    years: '1996–2000',
    image: 'img/scenes/mononoke/forest.webp',
    wide: true,
    accent: '#2f5d3a',
    caption: {
      ru: '«Принцесса Мононоке» — лес, люди и цена мира.',
      en: '“Princess Mononoke” — the forest, people and the price of peace.',
    },
  },
  'golden-age': {
    years: '2001–2008',
    image: 'img/scenes/spirited-away/noface-train-bg.webp',
    wide: true,
    accent: '#c9a227',
    caption: {
      ru: '«Унесённые призраками» — мир, который не отпускает.',
      en: '“Spirited Away” — a world that does not let go.',
    },
  },
  generations: {
    years: '2009–2014',
    image: 'img/scenes/wind-rises/hero.webp',
    wide: true,
    accent: '#4a6fa5',
    caption: {
      ru: '«Ветер крепчает» — прощание Миядзаки с авиацией.',
      en: '“The Wind Rises” — Miyazaki’s farewell to aviation.',
    },
  },
  'pause-loss': {
    years: '2014–2018',
    image: 'img/scenes/ponyo/hero.webp',
    wide: true,
    accent: '#4a6fa5',
    caption: {
      ru: '«Поньо на утёсе» — море, которое возвращает детство.',
      en: '“Ponyo” — the sea that brings childhood back.',
    },
  },
  'digital-era': {
    years: '2018–2022',
    image: 'img/milestones/2022-ghibli-park.webp',
    accent: '#a9c2c1',
    caption: {
      ru: 'Парк Ghibli в Нагакуте — мир студии в физическом пространстве.',
      en: 'Ghibli Park in Nagakute — the studio’s world in physical space.',
    },
  },
  'boy-heron-new-era': {
    years: '2023–2025',
    image: 'img/scenes/boy/boy-tower-worlds.webp',
    wide: true,
    accent: '#d99a4e',
    caption: {
      ru: '«Мальчик и птица» — новая эра и новая исповедь.',
      en: '“The Boy and the Heron” — a new era and a new confession.',
    },
  },
  '2026': {
    years: '2026',
    image: 'img/scenes/boy/boy-estate-bg.webp',
    wide: true,
    accent: '#4a6fa5',
    caption: {
      ru: 'Усадьба Махито. Кадр из «Мальчика и птицы».',
      en: 'Mahito’s estate. Still from “The Boy and the Heron”.',
    },
  },
  method: {
    years: 'Ремесло',
    image: 'img/scenes/totoro/hero.webp',
    wide: true,
    accent: '#c9a227',
    caption: {
      ru: 'Лес Тоторо. Кадр из фильма «Мой сосед Тоторо».',
      en: 'Totoro’s forest. Still from “My Neighbor Totoro”.',
    },
  },
};

function initLangSwitch() {
  document.querySelectorAll('.lang-switch button[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
    btn.classList.toggle('active', btn.dataset.lang === getLang());
  });
  onLangChange((lang) => {
    document.querySelectorAll('.lang-switch button[data-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
  });
}

function paletteFor(slug) {
  const ms = milestones.find((m) => m.slug === slug);
  const fid = ms && ms.relatedFilms && ms.relatedFilms[0];
  const film = fid ? films.find((f) => f.id === fid) : null;
  return film && Array.isArray(film.palette) ? film.palette : NEUTRAL_PALETTE;
}

function toParagraphs(text) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  const sentences = clean.match(/[^.!?…]+[.!?…]+[»”"]?/g) || [clean];
  const out = [];
  let buffer = '';
  sentences.forEach((sentence) => {
    const next = `${buffer} ${sentence.trim()}`.trim();
    if (buffer && next.length > 300) {
      out.push(buffer);
      buffer = sentence.trim();
    } else {
      buffer = next;
    }
  });
  if (buffer) out.push(buffer);
  return out;
}

function shortTitle(title) {
  return String(title || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
}

function renderMilestoneInlay(ms) {
  const lang = getLang();
  const wrap = document.createElement('article');
  wrap.className = 'history-milestone-inlay chron-inlay';
  wrap.id = ms.slug;

  const fid = ms.relatedFilms && ms.relatedFilms[0];
  const film = fid ? films.find((f) => f.id === fid) : null;
  const tones = film && Array.isArray(film.palette) ? film.palette : NEUTRAL_PALETTE;
  tones.forEach((tone, i) => wrap.style.setProperty(`--tone-${i + 1}`, tone));

  const frame = document.createElement('div');
  frame.className = 'history-frame';
  frame.setAttribute('aria-label', ms.title[lang] || ms.title.ru);

  if (ms.image) {
    const img = document.createElement('img');
    img.className = 'history-frame-img';
    img.alt = ms.title[lang] || ms.title.ru;
    img.loading = 'lazy';
    img.decoding = 'async';
    const crop = ms.crop || {};
    const scale = typeof crop.scale === 'number' ? crop.scale : 1;
    img.style.objectPosition = `${crop.positionX || 'center'} ${crop.positionY || 'center'}`;
    if (scale !== 1) img.style.transform = `scale(${scale})`;
    img.addEventListener('error', () => {
      img.remove();
      const ph = document.createElement('div');
      ph.className = 'milestone-placeholder';
      ph.textContent = lang === 'en' ? 'Image expected' : 'Изображение ожидается';
      frame.append(ph);
    }, { once: true });
    img.src = ms.image;
    frame.append(img);

    const duotone = document.createElement('span');
    duotone.className = 'history-duotone';
    duotone.setAttribute('aria-hidden', 'true');
    const print = document.createElement('span');
    print.className = 'history-print';
    print.setAttribute('aria-hidden', 'true');
    frame.append(duotone, print);
  } else {
    const ph = document.createElement('div');
    ph.className = 'milestone-placeholder';
    ph.textContent = lang === 'en' ? 'Image expected' : 'Изображение ожидается';
    frame.append(ph);
  }

  const year = document.createElement('p');
  year.className = 'history-year';
  year.textContent = ms.year;

  const title = document.createElement('h3');
  title.className = 'history-title';
  title.textContent = ms.title[lang] || ms.title.ru;

  const detail = document.createElement('p');
  detail.className = 'history-detail';
  detail.textContent = ms.detail[lang] || ms.detail.ru;

  const related = document.createElement('div');
  related.className = 'history-related';
  (ms.relatedFilms || []).forEach((filmId) => {
    const relatedFilm = films.find((f) => f.id === filmId);
    if (!relatedFilm) return;
    const a = document.createElement('a');
    a.className = 'btn';
    a.href = `film.html?id=${encodeURIComponent(filmId)}`;
    a.textContent = relatedFilm.title[lang] || relatedFilm.title.ru;
    related.append(a);
  });

  const body = document.createElement('div');
  body.className = 'chron-inlay__body';
  body.append(year, title, detail, related);
  wrap.append(frame, body);
  return wrap;
}

function createTocItem(ch, index, target) {
  const meta = CHAPTER_META[ch.id] || {};
  const lang = getLang();
  const li = document.createElement('li');
  const a = document.createElement('a');
  a.href = `#chapter-${ch.id}`;
  a.dataset.target = `chapter-${ch.id}`;

  const no = document.createElement('span');
  no.className = 'chron-toc__no';
  no.textContent = String(index + 1).padStart(2, '0');

  const body = document.createElement('span');
  body.className = 'chron-toc__body';
  const years = document.createElement('span');
  years.className = 'chron-toc__years';
  years.textContent = meta.years || '';
  const title = document.createElement('span');
  title.className = 'chron-toc__title';
  title.textContent = shortTitle(ch.title[lang] || ch.title.ru);

  body.append(years, title);
  a.append(no, body);
  li.append(a);
  target.append(li);
}

function buildToc() {
  [tocEl, tocMobileEl].forEach((target) => {
    if (!target) return;
    target.innerHTML = '';
    chapters.forEach((ch, index) => createTocItem(ch, index, target));
    if (chapters.filmography && chapters.filmography.length) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#filmography';
      a.dataset.target = 'filmography';
      const no = document.createElement('span');
      no.className = 'chron-toc__no';
      no.textContent = 'A';
      const body = document.createElement('span');
      body.className = 'chron-toc__body';
      const years = document.createElement('span');
      years.className = 'chron-toc__years';
      years.textContent = getLang() === 'en' ? 'Appendix' : 'Приложение';
      const title = document.createElement('span');
      title.className = 'chron-toc__title';
      title.textContent = t('history.filmographyTitle') || (getLang() === 'en' ? 'Studio Filmography' : 'Фильмография студии');
      body.append(years, title);
      a.append(no, body);
      li.append(a);
      target.append(li);
    }
  });
  tocLinks = Array.from(document.querySelectorAll('.chron-toc a[data-target]'));
}

function renderFilmography() {
  const filmog = chapters.filmography || [];
  if (!filmog.length) return;
  const lang = getLang();

  const section = document.createElement('section');
  section.className = 'chron-filmography';
  section.id = 'filmography';

  const head = document.createElement('div');
  head.className = 'chron-filmography__head';
  const kicker = document.createElement('p');
  kicker.className = 'chron-years';
  kicker.textContent = getLang() === 'en' ? 'Appendix' : 'Приложение';
  const h = document.createElement('h2');
  h.textContent = t('history.filmographyTitle') || (lang === 'en' ? 'Studio Filmography' : 'Фильмография студии');
  head.append(kicker, h);

  const wrap = document.createElement('div');
  wrap.className = 'chron-table-wrap';
  const table = document.createElement('table');
  table.className = 'history-table';
  const thead = document.createElement('thead');
  const hr = document.createElement('tr');
  const thYear = document.createElement('th');
  thYear.textContent = t('table.year') || (lang === 'en' ? 'Year' : 'Год');
  const thFilm = document.createElement('th');
  thFilm.textContent = t('table.film') || (lang === 'en' ? 'Film' : 'Фильм');
  const thDir = document.createElement('th');
  thDir.textContent = t('table.director') || (lang === 'en' ? 'Director' : 'Режиссёр');
  hr.append(thYear, thFilm, thDir);
  thead.append(hr);
  table.append(thead);

  const tbody = document.createElement('tbody');
  filmog.forEach((row) => {
    const tr = document.createElement('tr');
    const tdYear = document.createElement('td');
    tdYear.textContent = row.year;
    const tdFilm = document.createElement('td');
    tdFilm.textContent = row.title[lang] || row.title.ru;
    const tdDir = document.createElement('td');
    tdDir.textContent = row.director[lang] || row.director.ru;
    tr.append(tdYear, tdFilm, tdDir);
    tbody.append(tr);
  });
  table.append(tbody);
  wrap.append(table);
  section.append(head, wrap, renderFilmWall(lang));

  const special = chapters.filmographySpecial || [];
  if (special.length) {
    const foot = document.createElement('div');
    foot.className = 'history-special';
    const fh = document.createElement('h3');
    fh.textContent = t('history.specialTitles') || (lang === 'en' ? 'Special titles' : 'Особые позиции');
    foot.append(fh);
    special.forEach((row) => {
      const p = document.createElement('p');
      p.textContent = `${row.year} — ${row.title[lang] || row.title.ru} (${row.director[lang] || row.director.ru}) — ${row.note[lang] || row.note.ru}`;
      foot.append(p);
    });
    section.append(foot);
  }

  listEl.append(section);
}

function makeFilmCard(entry, lang) {
  if (!entry) return null;
  const card = document.createElement(entry.href ? 'a' : 'div');
  card.className = 'chron-film';
  if (entry.href) card.href = entry.href;

  const cover = document.createElement('div');
  cover.className = 'chron-film__cover';
  const img = document.createElement('img');
  img.src = entry.cover;
  img.alt = entry.title[lang] || entry.title.ru;
  img.loading = 'lazy';
  img.decoding = 'async';
  cover.append(img);

  const year = document.createElement('span');
  year.className = 'chron-film__year';
  year.textContent = entry.year;
  const title = document.createElement('span');
  title.className = 'chron-film__title';
  title.textContent = entry.title[lang] || entry.title.ru;

  card.append(cover, year, title);
  return card;
}

function renderChapterFilms(chapterId, lang) {
  const ids = CHAPTER_FILMS[chapterId];
  if (!ids || !ids.length) return null;
  const wrap = document.createElement('div');
  wrap.className = 'chron-films';
  const label = document.createElement('p');
  label.className = 'chron-films__label';
  label.textContent = lang === 'en' ? 'Films of this chapter' : 'Фильмы этой главы';
  const grid = document.createElement('div');
  grid.className = 'chron-films__grid';
  ids.forEach((id) => {
    const card = makeFilmCard(filmEntry(id), lang);
    if (card) grid.append(card);
  });
  if (!grid.children.length) return null;
  wrap.append(label, grid);
  return wrap;
}

function renderFilmWall(lang) {
  const wall = document.createElement('div');
  wall.className = 'chron-film-wall';
  const label = document.createElement('p');
  label.className = 'chron-film-wall__label';
  label.textContent = lang === 'en' ? 'The studio in covers' : 'Студия в обложках';
  const grid = document.createElement('div');
  grid.className = 'chron-films__grid chron-films__grid--wall';
  FILMOGRAPHY_ORDER.forEach((id) => {
    const card = makeFilmCard(filmEntry(id), lang);
    if (card) grid.append(card);
  });
  wall.append(label, grid);
  return wall;
}

function render() {
  if (!listEl) return;
  const lang = getLang();
  listEl.innerHTML = '';
  chapterEls = [];

  chapters.forEach((ch, index) => {
    const meta = CHAPTER_META[ch.id] || {};
    const section = document.createElement('section');
    section.className = 'chron-chapter';
    section.id = `chapter-${ch.id}`;
    if (meta.accent) section.style.setProperty('--chron-accent', meta.accent);

    const head = document.createElement('header');
    head.className = 'chron-head';
    const headBody = document.createElement('div');
    if (meta.years) {
      const years = document.createElement('p');
      years.className = 'chron-years';
      years.textContent = meta.years;
      headBody.append(years);
    }
    const title = document.createElement('h2');
    title.className = 'chron-heading';
    title.textContent = ch.title[lang] || ch.title.ru;
    headBody.append(title);
    head.append(headBody);
    const file = document.createElement('span');
    file.className = 'chron-file';
    file.textContent = `${lang === 'en' ? 'FILE' : 'ДОСЬЕ'} ${String(index + 1).padStart(2, '0')}`;
    file.title = meta.years || '';
    head.append(file);

    const grid = document.createElement('div');
    grid.className = `chron-grid${index % 2 ? ' is-flip' : ''}`;

    if (meta.image) {
      const figure = document.createElement('figure');
      figure.className = `chron-plate${meta.wide ? ' is-wide' : ''}`;
      const img = document.createElement('img');
      img.src = meta.image;
      img.alt = meta.caption ? (meta.caption[lang] || meta.caption.ru) : title.textContent;
      img.loading = index < 2 ? 'eager' : 'lazy';
      img.decoding = 'async';
      figure.append(img);
      if (meta.caption) {
        const cap = document.createElement('figcaption');
        cap.className = 'chron-caption';
        cap.textContent = meta.caption[lang] || meta.caption.ru;
        figure.append(cap);
      }
      const stamp = document.createElement('span');
      stamp.className = 'chron-stamp';
      stamp.textContent = lang === 'en' ? 'ARCHIVE' : 'АРХИВ';
      stamp.setAttribute('aria-hidden', 'true');
      figure.append(stamp);
      grid.append(figure);
    }

    const body = document.createElement('div');
    body.className = 'chron-body';
    toParagraphs(ch.body[lang] || ch.body.ru).forEach((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      body.append(p);
    });
    grid.append(body);
    section.append(head, grid);

    const chapterFilms = renderChapterFilms(ch.id, lang);
    if (chapterFilms) section.append(chapterFilms);

    const slugs = ch.milestoneSlugs || [];
    if (slugs.length) {
      const archive = document.createElement('div');
      archive.className = 'chron-archive';
      slugs.forEach((slug) => {
        const ms = milestones.find((m) => m.slug === slug);
        if (ms) archive.append(renderMilestoneInlay(ms));
      });
      if (archive.children.length) section.append(archive);
    }

    const foot = document.createElement('div');
    foot.className = 'chron-chapter__foot';
    const top = document.createElement('a');
    top.href = '#history-hero';
    top.textContent = getLang() === 'en' ? 'Back to top' : 'Наверх';
    foot.append(top);
    const next = chapters[index + 1];
    if (next) {
      const nextLink = document.createElement('a');
      nextLink.href = `#chapter-${next.id}`;
      nextLink.textContent = `${getLang() === 'en' ? 'Next' : 'Следующая глава'} →`;
      foot.append(nextLink);
    }
    section.append(foot);

    listEl.append(section);
    chapterEls.push(section);
  });

  renderFilmography();
  buildToc();
  updateScrollUI();
  if (location.hash) setTimeout(markHash, 0);
}

function updateScrollUI() {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  if (progressEl) progressEl.style.transform = `scaleX(${pct})`;

  if (!chapterEls.length) return;
  const line = window.innerHeight * 0.3;
  let active = chapterEls[0];
  chapterEls.forEach((el) => {
    if (el.getBoundingClientRect().top <= line) active = el;
  });
  if (active) {
    let activeId = active.id;
    const filmography = document.getElementById('filmography');
    if (filmography && filmography.getBoundingClientRect().top <= line) activeId = 'filmography';
    tocLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.target === activeId);
    });
  }
}

function markHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('is-target');
  setTimeout(() => el.classList.remove('is-target'), 4200);
}

async function init() {
  let lenis = null;
  if (window.Lenis && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
  }
  window.__lenis = lenis;

  await initI18n();
  initNav(lenis);
  initLangSwitch();
  initReveal();

  try {
    milestones = await loadTimeline();
    films = await loadFilms();
    chapters = await loadHistory();
  } catch (error) {
    console.error(error);
    return;
  }

  render();
  onLangChange(render);

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', updateScrollUI, { passive: true });
  updateScrollUI();

  function applyHashScroll() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!h) return;
    const el = document.getElementById(h);
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = el.getBoundingClientRect().top + window.scrollY - 80;
    if (lenis) {
      try { lenis.resize(); } catch (e) { /* noop */ }
      try { lenis.scrollTo(target, { immediate: true }); } catch (e) { /* fallback */ }
    } else {
      window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
    }
  }

  window.applyHashScroll = applyHashScroll;
  applyHashScroll();
  markHash();
}

init().catch((error) => console.error(error));
