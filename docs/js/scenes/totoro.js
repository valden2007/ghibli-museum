// Totoro hall: a summer place route painted in CSS. The scene owns layout,
// copy switching, the single rain gesture and the trailer resizer; audio and
// the YouTube player stay in their own modules.

import { getLang } from '../i18n.js';
import { mountTotoroTrail } from './totoro-trail.js';

const TEASER_IDS = ['satsuki', 'mei', 'totoro', 'catbus'];

const COPY = {
  ru: {
    villageOverline: 'Глава I · деревня',
    villageTitle: 'Дом<br>на холме',
    villageLead: 'Грузовик, узкая дорога, дом, который скрипит на ветру. Здесь начинается лето, в котором взрослые заняты, а дети — свободны.',
    rainOverline: 'Глава II · дождь',
    rainTitle: 'Автобус<br>не пришёл',
    rainLead: 'Фонарь, зонт на двоих и мокрые листья. Терпение здесь — тоже форма смелости.',
    dropLabel: 'капля с листа',
    dropAria: 'Уронить каплю с листа: дождь станет громче, Тоторо ответит одним жестом',
    dropStatus: 'Капля упала. Дождь стал громче, Тоторо склонил голову.',
    actorCaption: 'Тоторо · один жест',
    camphorOverline: 'Глава III · камфорное дерево',
    camphorTitle: 'Дерево,<br>которое старше дома',
    camphorLead: 'Оно стоит на холме так давно, что деревня давно перестала считать его своим. Внутри ствола — тёплая нора и ещё один мир.',
    forestOverline: 'Глава IV · лес духов',
    forestTitle: 'Тропа,<br>которую видно только детям',
    forestLead: 'Между корнями живут маленькие духи. Они не показываются взрослым — не из хитрости, а потому что взрослые уже не смотрят под ноги.',
    catbusOverline: 'Глава V · котобус',
    catbusTitle: 'Транспорт,<br>который приходит сам',
    catbusLead: 'Он не ждёт на остановке и не спрашивает адрес. Он появляется, когда путь важнее расписания, и уносит в темноту, где горит табло с именем.',
    catbusHint: 'котобус · кадр · нажми',
    catbusAwake: 'котобус проснулся',
    hospitalOverline: 'Глава VI · письмо',
    hospitalTitle: 'Письмо<br>маме',
    hospitalLead: 'Тихая палата, куст у окна и кукуруза, которую несут через поля. Самое важное здесь происходит без слов.',
    peopleOverline: 'Глава VII · люди и духи',
    peopleTitle: 'Кто живёт<br>рядом',
    peopleLead: 'Сестры, отец, соседи и духи леса. Каждый по-своему учит смотреть на мир без спешки.',
    codex: 'Обитатели леса Тоторо →',
    cockpitOverline: 'Глава VIII · борт',
    cockpitTitle: 'Тихая<br>радиостанция',
    cockpitLead: 'Приёмник на подоконнике и экран, на котором можно растянуть картинку. Музыка Дзё Хисаиси остаётся главным прибором этого зала.',
    archiveOverline: 'Приложение · находки',
    archiveTitle: 'Полевые<br>заметки',
    archiveLead: 'Схема дерева, отчёт о дожде, запись музыки и тихие вещи, которые остаются после лета.',
    note1Title: 'Схема камфорного дерева',
    note1Text: 'Толстый ствол, дупло на высоте двух детей и корни, под которыми тепло даже в дождь.',
    note2Title: 'Отчёт о дожде',
    note2Text: 'Остановка, один зонт, мокрая шерсть и капли, которые падают с листьев громче, чем кажется.',
    note3Title: 'Запись музыки',
    note3Text: 'Тема деревни и тема Тоторо — два способа сказать одно и то же без слов.',
    hint: 'Потяни угол, чтобы изменить размер · сохраняется',
    audioLabel: 'Приёмник · музыка',
    audioNote: 'Треки Дзё Хисаиси — прямо в приёмнике: играй, сворачивай, перетаскивай.',
    creditsSummary: 'Материалы и права',
    creditsText: 'Портреты — источники перечислены в <a href="data/character-images.json">манифесте проекта</a>. Музыка — Дзё Хисаиси. Сцены зала нарисованы CSS/SVG по мотивам фильма.',
    seal1: 'дерево',
    seal2: 'дождь',
    seal3: 'музыка',
    returnLabel: 'К началу лета',
    cta: 'Войти в лето',
    more: 'Подробнее',
  },
  en: {
    villageOverline: 'Chapter I · the village',
    villageTitle: 'A house<br>on the hill',
    villageLead: 'A truck, a narrow road, a house that creaks in the wind. A summer begins in which the adults are busy and the children are free.',
    rainOverline: 'Chapter II · rain',
    rainTitle: 'The bus<br>never came',
    rainLead: 'A lamp, one umbrella for two and wet leaves. Patience here is another kind of courage.',
    dropLabel: 'a drop from the leaf',
    dropAria: 'Drop the leaf: the rain grows louder and Totoro answers with one gesture',
    dropStatus: 'The drop fell. The rain grew louder, Totoro bowed his head.',
    actorCaption: 'Totoro · one gesture',
    camphorOverline: 'Chapter III · the camphor tree',
    camphorTitle: 'A tree<br>older than the house',
    camphorLead: 'It has stood on the hill so long that the village stopped thinking of it as theirs. Inside the trunk there is a warm hollow and another world.',
    forestOverline: 'Chapter IV · the forest of spirits',
    forestTitle: 'A path<br>only children see',
    forestLead: 'Small spirits live between the roots. They do not show themselves to adults — not out of cunning, but because adults no longer look at their feet.',
    catbusOverline: 'Chapter V · the catbus',
    catbusTitle: 'Transport<br>that arrives by itself',
    catbusLead: 'It does not wait at the stop or ask for an address. It appears when the journey matters more than the timetable and carries you into the dark where a sign glows with a name.',
    catbusHint: 'catbus · still · press',
    catbusAwake: 'the catbus woke up',
    hospitalOverline: 'Chapter VI · the letter',
    hospitalTitle: 'A letter<br>to mother',
    hospitalLead: 'A quiet ward, a bush by the window and corn carried across the fields. The most important things here happen without words.',
    peopleOverline: 'Chapter VII · people and spirits',
    peopleTitle: 'Who lives<br>nearby',
    peopleLead: 'Two sisters, their father, the neighbours and the spirits of the forest. Each of them teaches you to look at the world unhurried.',
    codex: 'Inhabitants of Totoro’s forest →',
    cockpitOverline: 'Chapter VIII · on board',
    cockpitTitle: 'The quiet<br>radio station',
    cockpitLead: 'A receiver on the windowsill and a screen you can stretch. Joe Hisaishi’s music remains the main instrument of this hall.',
    archiveOverline: 'Appendix · finds',
    archiveTitle: 'Field<br>notes',
    archiveLead: 'A tree diagram, a rain report, a music recording and the quiet things that stay after summer.',
    note1Title: 'Camphor tree diagram',
    note1Text: 'A thick trunk, a hollow at the height of two children and roots that stay warm even in the rain.',
    note2Title: 'Rain report',
    note2Text: 'One stop, one umbrella, wet fur and drops that fall from the leaves louder than you expect.',
    note3Title: 'Music recording',
    note3Text: 'The village theme and the Totoro theme — two ways of saying the same thing without words.',
    hint: 'Drag a corner to resize · remembered',
    audioLabel: 'Receiver · music',
    audioNote: 'Joe Hisaishi’s tracks live in the receiver itself — play, collapse, drag.',
    creditsSummary: 'Materials and rights',
    creditsText: 'Portraits — sources are listed in the <a href="data/character-images.json">project manifest</a>. Music — Joe Hisaishi. The hall’s scenes are painted in CSS/SVG after the film.',
    seal1: 'tree',
    seal2: 'rain',
    seal3: 'music',
    returnLabel: 'Back to the start of summer',
    cta: 'Enter the summer',
    more: 'Read more',
  },
};

function moveSections(route) {
  const content = document.getElementById('film-content');
  if (!content) return () => {};
  const original = [...content.children];
  const assignments = {
    world: ['world'],
    plot: ['plot'],
    facts: ['facts'],
    creation: ['creation'],
    inspiration: ['inspiration'],
    themes: ['themes'],
    crew: ['crew'],
    archive: ['gallery', 'opinion', 'sources'],
    audio: ['music'],
    trailer: ['trailer'],
  };
  Object.entries(assignments).forEach(([slotName, ids]) => {
    const slot = route.querySelector(`[data-tot-slot="${slotName}"]`);
    if (!slot) return;
    ids.forEach((id) => {
      const section = document.getElementById(id);
      if (section) slot.append(section);
    });
  });
  return () => content.replaceChildren(...original);
}

function renderTeaser(container, characters, lang) {
  if (!container) return;
  const entries = TEASER_IDS
    .map((id) => (Array.isArray(characters) ? characters.find((character) => character.id === id) : null))
    .filter(Boolean);
  const current = [...container.children];
  if (current.length !== entries.length) container.replaceChildren();
  entries.forEach((character, index) => {
    const name = character.name?.[lang] || character.name?.ru || character.id;
    const role = character.role?.[lang] || character.role?.ru || '';
    let figure = container.children[index];
    if (!figure) {
      figure = document.createElement('figure');
      figure.className = 'tot-person';
      const link = document.createElement('a');
      link.className = 'tot-person__link';
      const avatar = document.createElement('div');
      avatar.className = 'tot-person__avatar';
      if (character.image) {
        const image = document.createElement('img');
        image.src = character.image;
        image.width = 160;
        image.height = 224;
        image.loading = 'lazy';
        image.decoding = 'async';
        avatar.append(image);
      } else {
        const monogram = document.createElement('span');
        monogram.className = 'tot-person__monogram';
        monogram.setAttribute('aria-hidden', 'true');
        avatar.append(monogram);
      }
      const caption = document.createElement('figcaption');
      caption.className = 'tot-person__caption';
      const nameEl = document.createElement('span');
      nameEl.className = 'tot-person__name';
      const roleEl = document.createElement('span');
      roleEl.className = 'tot-person__role';
      const more = document.createElement('span');
      more.className = 'tot-person__more';
      caption.append(nameEl, roleEl, more);
      link.append(avatar, caption);
      figure.append(link);
      container.append(figure);
    }
    const link = figure.querySelector('.tot-person__link');
    figure.dataset.portrait = character.image ? 'png' : 'monogram';
    link.href = `character.html?id=totoro&character=${encodeURIComponent(character.id)}#${encodeURIComponent(character.id)}`;
    link.setAttribute('aria-label', `${[name, role].filter(Boolean).join(', ')}. ${lang === 'ru' ? 'Открыть описание' : 'Open profile'}`);
    const image = figure.querySelector('img');
    if (image) image.alt = name;
    const monogram = figure.querySelector('.tot-person__monogram');
    if (monogram) monogram.textContent = name.trim().charAt(0).toUpperCase();
    figure.querySelector('.tot-person__name').textContent = name;
    figure.querySelector('.tot-person__role').textContent = role;
    figure.querySelector('.tot-person__more').textContent = COPY[lang].more;
  });
}

function makeHeroCta(root, label, reduced) {
  const host = root.querySelector('.film-hero-content');
  if (!host) return null;
  const wrap = document.createElement('div');
  wrap.className = 'tot-hero-actions';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'tot-cta';
  button.innerHTML = `<span data-tot-cta-label>${label}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5"/></svg>`;
  button.addEventListener('click', () => {
    document.getElementById('tot-village')?.scrollIntoView({
      behavior: reduced.matches ? 'auto' : 'smooth',
      block: 'start',
    });
  });
  wrap.append(button);
  host.append(wrap);
  return wrap;
}

function mountTrailerResizer(route) {
  const bay = route.querySelector('[data-tot-trailer-bay]');
  const resizer = route.querySelector('[data-tot-trailer-resizer]');
  const handles = [...route.querySelectorAll('[data-tot-trailer-handle]')];
  if (!bay || !resizer || !handles.length) return { dragging: false, width: 0, destroy() {} };

  const storageKey = 'totoro-trailer-width';
  const desktop = window.matchMedia('(min-width: 1000px)');
  let dragging = false;
  let activeHandle = null;
  let corner = 'bottom-right';
  let startX = 0;
  let startY = 0;
  let startWidth = 0;

  const isDesktop = () => desktop.matches && handles.some((handle) => getComputedStyle(handle).display !== 'none');
  const limits = () => {
    const max = Math.max(1, Math.floor(bay.getBoundingClientRect().width));
    return { min: Math.min(480, max), max };
  };
  const applyWidth = (value, persist = false) => {
    const { min, max } = limits();
    const width = Math.round(Math.max(min, Math.min(max, value)));
    resizer.style.width = `${width}px`;
    resizer.dataset.width = String(width);
    if (persist) {
      try { localStorage.setItem(storageKey, String(width)); } catch (error) { /* private mode */ }
    }
  };
  const restore = () => {
    if (!isDesktop()) {
      resizer.style.removeProperty('width');
      delete resizer.dataset.width;
      return;
    }
    let stored = 0;
    try { stored = Number(localStorage.getItem(storageKey)); } catch (error) { /* private mode */ }
    const { max } = limits();
    applyWidth(Number.isFinite(stored) && stored > 0 ? stored : Math.min(max, 1120));
  };
  const detach = () => {
    if (activeHandle) {
      activeHandle.removeEventListener('pointermove', onMove);
      activeHandle.removeEventListener('pointerup', onEnd);
      activeHandle.removeEventListener('pointercancel', onEnd);
    }
    window.removeEventListener('pointermove', onMove, true);
    window.removeEventListener('pointerup', onEnd, true);
    window.removeEventListener('pointercancel', onEnd, true);
    activeHandle = null;
  };
  const onMove = (event) => {
    if (!dragging) return;
    event.preventDefault();
    const horizontal = corner.endsWith('left') ? startX - event.clientX : event.clientX - startX;
    const vertical = corner.startsWith('top') ? startY - event.clientY : event.clientY - startY;
    const widthDelta = Math.abs(horizontal) >= Math.abs(vertical * 16 / 9) ? horizontal : vertical * 16 / 9;
    applyWidth(startWidth + widthDelta);
  };
  const onEnd = (event) => {
    if (!dragging) return;
    const handle = activeHandle;
    dragging = false;
    resizer.classList.remove('is-dragging');
    detach();
    try { handle?.releasePointerCapture(event.pointerId); } catch (error) { /* noop */ }
    applyWidth(resizer.getBoundingClientRect().width, true);
  };
  const onDown = (event) => {
    if (!isDesktop() || event.button !== 0) return;
    event.preventDefault();
    activeHandle = event.currentTarget;
    corner = activeHandle.dataset.totTrailerHandle;
    dragging = true;
    startX = event.clientX;
    startY = event.clientY;
    startWidth = resizer.getBoundingClientRect().width;
    resizer.classList.add('is-dragging');
    try {
      activeHandle.setPointerCapture(event.pointerId);
    } catch (error) {
      dragging = false;
      resizer.classList.remove('is-dragging');
      activeHandle = null;
      return;
    }
    activeHandle.addEventListener('pointermove', onMove, { passive: false });
    activeHandle.addEventListener('pointerup', onEnd);
    activeHandle.addEventListener('pointercancel', onEnd);
    window.addEventListener('pointermove', onMove, { capture: true, passive: false });
    window.addEventListener('pointerup', onEnd, true);
    window.addEventListener('pointercancel', onEnd, true);
  };
  const onKey = (event) => {
    if (!isDesktop()) return;
    const { min, max } = limits();
    const current = resizer.getBoundingClientRect().width;
    const next = event.key === 'ArrowLeft' ? current - 24
      : event.key === 'ArrowRight' ? current + 24
        : event.key === 'Home' ? min
          : event.key === 'End' ? max : null;
    if (next === null) return;
    event.preventDefault();
    applyWidth(next, true);
  };

  handles.forEach((handle) => {
    handle.addEventListener('pointerdown', onDown);
    handle.addEventListener('keydown', onKey);
    handle.addEventListener('lostpointercapture', onEnd);
  });
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (!dragging) restore(); }) : null;
  observer?.observe(bay);
  desktop.addEventListener?.('change', restore);
  restore();

  return {
    get dragging() { return dragging; },
    get width() { return Math.round(resizer.getBoundingClientRect().width); },
    destroy() {
      observer?.disconnect();
      desktop.removeEventListener?.('change', restore);
      handles.forEach((handle) => {
        handle.removeEventListener('pointerdown', onDown);
        handle.removeEventListener('keydown', onKey);
        handle.removeEventListener('lostpointercapture', onEnd);
      });
      detach();
      resizer.classList.remove('is-dragging');
      resizer.style.removeProperty('width');
      delete resizer.dataset.width;
    },
  };
}

export async function mount(ctx) {
  const { root, settings } = ctx;
  const template = document.getElementById('totoro-route');
  if (!template || !root) return { unmount() {} };
  const route = template.content.firstElementChild.cloneNode(true);
  route.dataset.totRoute = '';
  root.after(route);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nav = document.querySelector('.site-header');
  const updateNavHeight = () => {
    if (nav) document.body.style.setProperty('--tot-nav-height', `${Math.ceil(nav.getBoundingClientRect().height)}px`);
  };
  updateNavHeight();
  const navObserver = typeof ResizeObserver === 'function' && nav ? new ResizeObserver(updateNavHeight) : null;
  navObserver?.observe(nav);

  let characters = [];
  try {
    const response = await fetch('data/totoro-characters.json');
    if (response.ok) {
      const data = await response.json();
      characters = Array.isArray(data.characters) ? data.characters : [];
    }
  } catch (error) {
    console.warn('Totoro profiles unavailable: data/totoro-characters.json');
  }

  const restoreSections = moveSections(route);
  const teaser = route.querySelector('[data-tot-teaser]');
  const frames = [...route.querySelectorAll('[data-tot-frame]')];
  frames.forEach((figure) => {
    const image = figure.querySelector('.tot-frame__img');
    const slot = figure.querySelector('[data-tot-frame-slot]');
    if (!image || !slot) return;
    const markMissing = () => {
      figure.classList.add('is-missing');
      slot.hidden = false;
      image.remove();
    };
    const markLoaded = () => {
      slot.hidden = true;
      figure.classList.add('is-loaded');
    };
    if (image.complete) {
      if (image.naturalWidth > 0) markLoaded();
      else markMissing();
      return;
    }
    image.addEventListener('load', markLoaded, { once: true });
    image.addEventListener('error', markMissing, { once: true });
  });
  const codex = route.querySelector('[data-tot-codex]');
  const drop = route.querySelector('[data-tot-drop]');
  const status = route.querySelector('[data-tot-status]');
  const rainChapter = route.querySelector('#tot-rain');
  const catbus = route.querySelector('[data-tot-catbus]');
  const catbusFrame = catbus?.querySelector('.tot-catbus-artifact__frame');
  const catbusCaption = catbus?.querySelector('[data-tot-catbus-caption]');
  const returnButton = route.querySelector('[data-tot-top]');
  const trailerResizer = mountTrailerResizer(route);

  let ringTimer = 0;
  let ringing = false;
  let catbusAwake = false;
  let catbusTimer = 0;

  const applyCopy = (lang = getLang()) => {
    const copy = COPY[lang] || COPY.ru;
    const put = (selector, html) => {
      const el = route.querySelector(selector);
      if (el) el.innerHTML = html;
    };
    put('#tot-village .tot-overline', copy.villageOverline);
    put('#tot-village .tot-title', copy.villageTitle);
    put('#tot-village .tot-lead', copy.villageLead);
    put('#tot-rain .tot-overline', copy.rainOverline);
    put('#tot-rain .tot-title', copy.rainTitle);
    put('#tot-rain .tot-lead', copy.rainLead);
    put('#tot-camphor .tot-overline', copy.camphorOverline);
    put('#tot-camphor .tot-title', copy.camphorTitle);
    put('#tot-camphor .tot-lead', copy.camphorLead);
    put('#tot-forest .tot-overline', copy.forestOverline);
    put('#tot-forest .tot-title', copy.forestTitle);
    put('#tot-forest .tot-lead', copy.forestLead);
    put('#tot-catbus .tot-overline', copy.catbusOverline);
    put('#tot-catbus .tot-title', copy.catbusTitle);
    put('#tot-catbus .tot-lead', copy.catbusLead);
    if (catbusCaption) catbusCaption.textContent = catbusAwake ? copy.catbusAwake : copy.catbusHint;
    put('#tot-hospital .tot-overline', copy.hospitalOverline);
    put('#tot-hospital .tot-title', copy.hospitalTitle);
    put('#tot-hospital .tot-lead', copy.hospitalLead);
    put('#tot-people .tot-overline', copy.peopleOverline);
    put('#tot-people .tot-title', copy.peopleTitle);
    put('#tot-people .tot-lead', copy.peopleLead);
    put('#tot-cockpit .tot-overline', copy.cockpitOverline);
    put('#tot-cockpit .tot-title', copy.cockpitTitle);
    put('#tot-cockpit .tot-lead', copy.cockpitLead);
    put('#tot-archive .tot-overline', copy.archiveOverline);
    put('#tot-archive .tot-title', copy.archiveTitle);
    put('#tot-archive .tot-lead', copy.archiveLead);
    put('.tot-note:nth-of-type(1) h3', copy.note1Title);
    put('.tot-note:nth-of-type(1) p', copy.note1Text);
    put('.tot-note:nth-of-type(2) h3', copy.note2Title);
    put('.tot-note:nth-of-type(2) p', copy.note2Text);
    put('.tot-note:nth-of-type(3) h3', copy.note3Title);
    put('.tot-note:nth-of-type(3) p', copy.note3Text);
    const label = route.querySelector('.tot-drop__label');
    if (label) label.textContent = copy.dropLabel;
    if (drop) drop.setAttribute('aria-label', copy.dropAria);
    const actorCaption = route.querySelector('.tot-actor figcaption');
    if (actorCaption) actorCaption.textContent = copy.actorCaption;
    const hint = route.querySelector('.tot-bay__hint');
    if (hint) hint.textContent = copy.hint;
    const audioLabel = route.querySelector('.tot-audio__label');
    if (audioLabel) audioLabel.textContent = copy.audioLabel;
    const audioNote = route.querySelector('.tot-audio__note');
    if (audioNote) audioNote.textContent = copy.audioNote;
    const creditsSummary = route.querySelector('.tot-credits summary span');
    if (creditsSummary) creditsSummary.textContent = copy.creditsSummary;
    const creditsText = route.querySelector('.tot-credits p');
    if (creditsText) creditsText.innerHTML = copy.creditsText;
    const seals = [...route.querySelectorAll('.tot-note__seal')];
    [copy.seal1, copy.seal2, copy.seal3].forEach((text, i) => { if (seals[i]) seals[i].textContent = text; });
    const returnLabel = route.querySelector('[data-tot-top-label]');
    if (returnLabel) returnLabel.textContent = copy.returnLabel;
    const ctaLabel = root.querySelector('[data-tot-cta-label]');
    if (ctaLabel) ctaLabel.textContent = copy.cta;
    if (codex) {
      codex.textContent = copy.codex;      const lead = Array.isArray(characters) ? characters.find((character) => character.id === 'satsuki') : null;
      const id = lead?.id || 'satsuki';
      codex.href = `character.html?id=totoro&character=${encodeURIComponent(id)}#${encodeURIComponent(id)}`;
    }
    renderTeaser(teaser, characters, lang);
  };

  const ring = () => {
    window.clearTimeout(ringTimer);
    ringing = true;
    if (drop) drop.setAttribute('aria-pressed', 'true');
    if (status) status.textContent = COPY[getLang()].dropStatus;
    // Restart a single CSS animation: remove, force layout, add.
    rainChapter?.classList.remove('is-ringing');
    drop?.classList.remove('is-active');
    void rainChapter?.offsetWidth;
    rainChapter?.classList.add('is-ringing');
    drop?.classList.add('is-active');
    ringTimer = window.setTimeout(() => {
      ringing = false;
      rainChapter?.classList.remove('is-ringing');
      drop?.classList.remove('is-active');
      if (drop) drop.setAttribute('aria-pressed', 'false');
    }, reduced.matches ? 0 : 1300);
  };

  const onDrop = () => {
    const effects = settings.get().effects;
    if (effects === 'off') return;
    ring();
  };

  const onReturn = () => root.scrollIntoView({
    behavior: reduced.matches ? 'auto' : 'smooth',
    block: 'start',
  });

  drop?.addEventListener('click', onDrop);
  returnButton?.addEventListener('click', onReturn);

  const wakeCatbus = () => {
    if (!catbus || !catbusFrame) return;
    window.clearTimeout(catbusTimer);
    catbusAwake = true;
    catbus.classList.remove('is-awake');
    void catbus.offsetWidth;
    catbus.classList.add('is-awake');
    catbusFrame.setAttribute('aria-pressed', 'true');
    if (catbusCaption) catbusCaption.textContent = COPY[getLang()].catbusAwake;
    catbusTimer = window.setTimeout(() => {
      catbusAwake = false;
      catbus.classList.remove('is-awake');
      catbusFrame.setAttribute('aria-pressed', 'false');
      if (catbusCaption) catbusCaption.textContent = COPY[getLang()].catbusHint;
    }, reduced.matches ? 1200 : 2800);
  };
  catbusFrame?.addEventListener('click', wakeCatbus);

  const cockpitSection = route.querySelector('#tot-cockpit');
  const radioObserver = typeof IntersectionObserver === 'function' && cockpitSection
    ? new IntersectionObserver(([entry]) => {
      document.body.classList.toggle('tot-radio-away', !entry.isIntersecting);
    }, { rootMargin: '-15% 0px -35% 0px' })
    : null;
  radioObserver?.observe(cockpitSection);

  applyCopy(getLang());
  const trail = mountTotoroTrail(route, { reduced });
  const heroCta = makeHeroCta(root, COPY[getLang()].cta, reduced);

  window.__totoroStats = () => ({
    rafLoops: 0,
    ambientRaf: 0,
    activeEvents: ringing ? 1 : 0,
    canvas: document.querySelectorAll('canvas').length,
    chapters: route.querySelectorAll('.tot-chapter').length,
    teaser: teaser?.children.length || 0,
    teaserPng: teaser?.querySelectorAll('.tot-person img').length || 0,
    stills: route.querySelectorAll('.tot-frame__img').length,
    stillsLoaded: [...route.querySelectorAll('.tot-frame__img')].filter((img) => img.complete && img.naturalWidth > 0).length,
    frameSlots: route.querySelectorAll('[data-tot-frame-slot]:not([hidden])').length,
    rosterButtons: route.querySelectorAll('[data-tot-others]').length,
    catbusAwake,
    trailerWidth: trailerResizer.width,
    trailerDragging: trailerResizer.dragging,
    trailStops: trail.stats().stops,
    trailCurrent: trail.stats().current,
    trailOpen: trail.stats().open,
    navHeight: Math.ceil(nav?.getBoundingClientRect().height || 0),
    audioWidgets: document.querySelectorAll('film-audio-player').length,
    width: document.documentElement.scrollWidth,
  });

  return {
    updateContent(nextFilm, lang = getLang()) {
      applyCopy(lang);
      renderTeaser(teaser, characters, lang);
      trail.update(lang);
    },
    onEffects() {},
    resize() {
      updateNavHeight();
    },
    unmount() {
      window.clearTimeout(ringTimer);
      window.clearTimeout(catbusTimer);
      catbusFrame?.removeEventListener('click', wakeCatbus);
      navObserver?.disconnect();
      trailerResizer.destroy();
      drop?.removeEventListener('click', onDrop);
      radioObserver?.disconnect();
      document.body.classList.remove('tot-radio-away');
      returnButton?.removeEventListener('click', onReturn);
      heroCta?.remove();
      trail.destroy();
      route.remove();
      restoreSections();
      document.body.style.removeProperty('--tot-nav-height');
      delete window.__totoroStats;
    },
  };
}
