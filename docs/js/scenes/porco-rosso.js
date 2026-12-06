// Porco hall: real Adriatic stills, aviation panel, one dive gesture.

import { getLang } from '../i18n.js';
import { mountPorcoLog } from './porco-log.js';

const TEASER_IDS = ['porco', 'gina', 'fio', 'curtis'];

const COPY = {
  ru: {
    seaOverline: 'Глава I · Адриатика', seaTitle: 'Море<br>между войнами',
    seaLead: 'Лазурь, соль и гидросамолёт на воде. Здесь никто не спрашивает, кем ты был на войне.',
    hangarOverline: 'Глава II · мастерская', hangarTitle: 'Клёпка<br>и кожа',
    hangarLead: 'Железо, дерево и руки, которые собирают самолёт заново. Здесь чинят не только машину.',
    flightOverline: 'Глава III · кабина', flightTitle: 'Высота<br>и крен',
    flightLead: 'Облака, приборы и один нырок, после которого море снова становится целым.',
    hotelOverline: 'Глава IV · отель', hotelTitle: 'Джаз<br>и ожидание',
    hotelLead: 'Сцена, свет и женщина, которая поёт о потерях, не жалуясь на свои.',
    newsOverline: 'Глава V · газета', newsTitle: 'Заголовки<br>и слухи',
    newsLead: 'Пока в Европе считают самолёты, на Адриатике считают долги и рекорды.',
    warOverline: 'Глава VI · тень', warTitle: 'Война<br>на горизонте',
    warLead: 'Не фронт, а его тень: тревожное небо, чужие сводки и желание не участвовать.',
    peopleOverline: 'Глава VII · люди и свинья', peopleTitle: 'Кто<br>рядом',
    peopleLead: 'Пилот-изгой, девочка-механик, певица и пират, который боится жены.',
    cockpitOverline: 'Глава VIII · борт', cockpitTitle: 'Радио<br>в кабине',
    cockpitLead: 'Джаз, шкалы и экран, который можно растянуть. Музыка Хисаиси держит высоту.',
    archiveOverline: 'Приложение · бортовой журнал', archiveTitle: 'Полёты<br>и вырезки',
    archiveLead: 'Карта Адриатики, высоты, газета и открытки с берега.',
    momentHint: 'нажми на кадр кабины — нырок и стрелка высотомера',
    status: 'Нырок: волна, один крен и стрелка высотомера.',
    artifactCaption: 'Порко · один нырок', diveAria: 'Нырнуть: волна от самолёта, один жест и стрелка высотомера',
    codex: 'Обитатели неба и моря →', hint: 'Потяни угол, чтобы изменить размер · сохраняется',
    audioLabel: 'Приёмник · джаз', audioNote: 'Треки Дзэ Хисаиси — прямо в приёмнике.',
    returnLabel: 'К началу полёта', more: 'Подробнее',
  },
  en: {
    seaOverline: 'Chapter I · the Adriatic', seaTitle: 'A sea<br>between wars',
    seaLead: 'Azure, salt and a seaplane on the water. Here nobody asks what you did in the war.',
    hangarOverline: 'Chapter II · the workshop', hangarTitle: 'Rivets<br>and leather',
    hangarLead: 'Iron, wood and hands that build the plane again. They repair more than the machine.',
    flightOverline: 'Chapter III · cockpit', flightTitle: 'Altitude<br>and bank',
    flightLead: 'Clouds, gauges and one dive after which the sea becomes whole again.',
    hotelOverline: 'Chapter IV · the hotel', hotelTitle: 'Jazz<br>and waiting',
    hotelLead: 'A stage, a light and a woman singing about loss without complaining about her own.',
    newsOverline: 'Chapter V · the newspaper', newsTitle: 'Headlines<br>and rumours',
    newsLead: 'While Europe counts planes, the Adriatic counts debts and records.',
    warOverline: 'Chapter VI · the shadow', warTitle: 'War<br>on the horizon',
    warLead: 'Not the front but its shadow: an uneasy sky, foreign bulletins and the wish to stay out.',
    peopleOverline: 'Chapter VII · people and the pig', peopleTitle: 'Who is<br>nearby',
    peopleLead: 'An outcast pilot, a girl mechanic, a singer and a pirate afraid of his wife.',
    cockpitOverline: 'Chapter VIII · on board', cockpitTitle: 'Radio<br>in the cockpit',
    cockpitLead: 'Jazz, dials and a screen you can stretch. Hisaishi keeps the altitude.',
    archiveOverline: 'Appendix · flight log', archiveTitle: 'Flights<br>and clippings',
    archiveLead: 'A map of the Adriatic, altitudes, a newspaper and postcards from the shore.',
    momentHint: 'click the cockpit frame — a dive and the altimeter needle',
    status: 'Dive: a wave, one bank and the altimeter needle.',
    artifactCaption: 'Porco · one dive', diveAria: 'Dive: a wave from the plane, one gesture and the altimeter needle',
    codex: 'Inhabitants of sky and sea →', hint: 'Drag a corner to resize · remembered',
    audioLabel: 'Receiver · jazz', audioNote: 'Joe Hisaishi’s tracks live in the receiver itself.',
    returnLabel: 'Back to the start of the flight', more: 'Read more',
  },
};

function moveSections(route) {
  const content = document.getElementById('film-content');
  if (!content) return () => {};
  const original = [...content.children];
  const assignments = {
    world: ['world'], plot: ['plot'], facts: ['facts'], inspiration: ['inspiration'],
    themes: ['themes'], crew: ['crew'], archive: ['gallery', 'opinion', 'sources'],
    audio: ['music'], trailer: ['trailer'],
  };
  Object.entries(assignments).forEach(([slotName, ids]) => {
    const slot = route.querySelector(`[data-prc-slot="${slotName}"]`);
    if (!slot) return;
    ids.forEach((id) => { const section = document.getElementById(id); if (section) slot.append(section); });
  });
  return () => content.replaceChildren(...original);
}

function renderTeaser(container, characters, lang) {
  if (!container) return;
  const entries = TEASER_IDS.map((id) => (Array.isArray(characters) ? characters.find((c) => c.id === id) : null)).filter(Boolean);
  const current = [...container.children];
  if (current.length !== entries.length) container.replaceChildren();
  entries.forEach((character, index) => {
    const name = character.name?.[lang] || character.name?.ru || character.id;
    const role = character.role?.[lang] || character.role?.ru || '';
    let figure = container.children[index];
    if (!figure) {
      figure = document.createElement('figure');
      figure.className = 'prc-person';
      const link = document.createElement('a');
      link.className = 'prc-person__link';
      const avatar = document.createElement('div');
      avatar.className = 'prc-person__avatar';
      if (character.image) {
        const image = document.createElement('img');
        image.src = character.image; image.width = 160; image.height = 224; image.loading = 'lazy'; image.decoding = 'async';
        avatar.append(image);
      } else {
        const monogram = document.createElement('span');
        monogram.className = 'prc-person__monogram';
        monogram.setAttribute('aria-hidden', 'true');
        avatar.append(monogram);
      }
      const caption = document.createElement('figcaption');
      caption.className = 'prc-person__caption';
      const nameEl = document.createElement('span');
      nameEl.className = 'prc-person__name';
      const roleEl = document.createElement('span');
      roleEl.className = 'prc-person__role';
      const more = document.createElement('span');
      more.className = 'prc-person__more';
      caption.append(nameEl, roleEl, more);
      link.append(avatar, caption);
      figure.append(link);
      container.append(figure);
    }
    const link = figure.querySelector('.prc-person__link');
    link.href = `character.html?id=porco-rosso&character=${encodeURIComponent(character.id)}#${encodeURIComponent(character.id)}`;
    link.setAttribute('aria-label', `${[name, role].filter(Boolean).join(', ')}. ${lang === 'ru' ? 'Открыть описание' : 'Open profile'}`);
    const image = figure.querySelector('img');
    if (image) image.alt = name;
    const monogram = figure.querySelector('.prc-person__monogram');
    if (monogram) monogram.textContent = name.trim().charAt(0).toUpperCase();
    figure.querySelector('.prc-person__name').textContent = name;
    figure.querySelector('.prc-person__role').textContent = role;
    figure.querySelector('.prc-person__more').textContent = COPY[lang].more;
  });
}

function mountTrailerResizer(route) {
  const bay = route.querySelector('[data-prc-trailer-bay]');
  const resizer = route.querySelector('[data-prc-trailer-resizer]');
  const handles = [...route.querySelectorAll('[data-prc-trailer-handle]')];
  if (!bay || !resizer || !handles.length) return { dragging: false, width: 0, destroy() {} };
  const storageKey = 'porco-trailer-width';
  const desktop = window.matchMedia('(min-width: 1000px)');
  let dragging = false, activeHandle = null, corner = 'bottom-right', startX = 0, startY = 0, startWidth = 0;
  const isDesktop = () => desktop.matches && handles.some((h) => getComputedStyle(h).display !== 'none');
  const limits = () => { const max = Math.max(1, Math.floor(bay.getBoundingClientRect().width)); return { min: Math.min(480, max), max }; };
  const applyWidth = (value, persist = false) => {
    const { min, max } = limits();
    const width = Math.round(Math.max(min, Math.min(max, value)));
    resizer.style.width = `${width}px`; resizer.dataset.width = String(width);
    if (persist) { try { localStorage.setItem(storageKey, String(width)); } catch (e) { /* ignore */ } }
  };
  const restore = () => {
    if (!isDesktop()) { resizer.style.removeProperty('width'); delete resizer.dataset.width; return; }
    let stored = 0; try { stored = Number(localStorage.getItem(storageKey)); } catch (e) { /* ignore */ }
    applyWidth(Number.isFinite(stored) && stored > 0 ? stored : Math.min(limits().max, 760));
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
    applyWidth(startWidth + (Math.abs(horizontal) >= Math.abs(vertical * 16 / 9) ? horizontal : vertical * 16 / 9));
  };
  const onEnd = (event) => {
    if (!dragging) return;
    const handle = activeHandle;
    dragging = false; resizer.classList.remove('is-dragging'); detach();
    try { handle?.releasePointerCapture(event.pointerId); } catch (e) { /* ignore */ }
    applyWidth(resizer.getBoundingClientRect().width, true);
  };
  const onDown = (event) => {
    if (!isDesktop() || event.button !== 0) return;
    event.preventDefault();
    activeHandle = event.currentTarget; corner = activeHandle.dataset.prcTrailerHandle; dragging = true;
    startX = event.clientX; startY = event.clientY; startWidth = resizer.getBoundingClientRect().width;
    resizer.classList.add('is-dragging');
    try { activeHandle.setPointerCapture(event.pointerId); } catch (e) { dragging = false; resizer.classList.remove('is-dragging'); activeHandle = null; return; }
    activeHandle.addEventListener('pointermove', onMove, { passive: false });
    activeHandle.addEventListener('pointerup', onEnd);
    activeHandle.addEventListener('pointercancel', onEnd);
    window.addEventListener('pointermove', onMove, { capture: true, passive: false });
    window.addEventListener('pointerup', onEnd, true);
    window.addEventListener('pointercancel', onEnd, true);
  };
  handles.forEach((h) => { h.addEventListener('pointerdown', onDown); h.addEventListener('lostpointercapture', onEnd); });
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (!dragging) restore(); }) : null;
  observer?.observe(bay);
  desktop.addEventListener?.('change', restore);
  restore();
  return {
    get dragging() { return dragging; },
    get width() { return Math.round(resizer.getBoundingClientRect().width); },
    destroy() {
      observer?.disconnect(); desktop.removeEventListener?.('change', restore);
      handles.forEach((h) => { h.removeEventListener('pointerdown', onDown); h.removeEventListener('lostpointercapture', onEnd); });
      detach(); resizer.classList.remove('is-dragging'); resizer.style.removeProperty('width'); delete resizer.dataset.width;
    },
  };
}

export async function mount(ctx) {
  const { root, settings } = ctx;
  const template = document.getElementById('porco-route');
  if (!template || !root) return { unmount() {} };
  const route = template.content.firstElementChild.cloneNode(true);
  route.dataset.prcRoute = '';
  root.after(route);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nav = document.querySelector('.site-header');
  const updateNavHeight = () => { if (nav) document.body.style.setProperty('--prc-nav-height', `${Math.ceil(nav.getBoundingClientRect().height)}px`); };
  updateNavHeight();
  const navObserver = typeof ResizeObserver === 'function' && nav ? new ResizeObserver(updateNavHeight) : null;
  navObserver?.observe(nav);

  let characters = [];
  try {
    const response = await fetch('data/porco-rosso-characters.json');
    if (response.ok) { const data = await response.json(); characters = Array.isArray(data.characters) ? data.characters : []; }
  } catch (error) { console.warn('Porco profiles unavailable'); }

  const restoreSections = moveSections(route);
  const teaser = route.querySelector('[data-prc-teaser]');
  const codex = route.querySelector('[data-prc-codex]');
  const flight = route.querySelector('#prc-flight');
  const artifact = route.querySelector('[data-prc-artifact]');
  const needle = route.querySelector('[data-prc-needle]');
  const status = route.querySelector('[data-prc-status]');
  const sea = route.querySelector('#prc-sea');
  const returnButton = route.querySelector('[data-prc-top]');
  const trailerResizer = mountTrailerResizer(route);

  const audio = route.querySelector('[data-prc-audio]');
  if (audio && !audio.querySelector('film-audio-player')) {
    const label = document.createElement('p');
    label.className = 'prc-audio__label';
    label.textContent = 'Приёмник · джаз';
    const player = document.createElement('film-audio-player');
    player.setAttribute('compact', '');
    player.setAttribute('film-id', 'porco-rosso');
    const note = document.createElement('p');
    note.className = 'prc-audio__note';
    audio.prepend(label);
    audio.append(player, note);
  }

  route.querySelectorAll('[data-prc-frame]').forEach((figure) => {
    const image = figure.querySelector('.prc-frame__img');
    const slot = figure.querySelector('[data-prc-frame-slot]');
    if (!image || !slot) return;
    const missing = () => { figure.classList.add('is-missing'); slot.hidden = false; image.remove(); };
    const loaded = () => { slot.hidden = true; figure.classList.add('is-loaded'); };
    if (image.complete) { if (image.naturalWidth > 0) loaded(); else missing(); return; }
    image.addEventListener('load', loaded, { once: true });
    image.addEventListener('error', missing, { once: true });
  });

  const ANGLES = [-46, -6, 34, 74];
  let step = 0;
  let diving = false;
  let timer = 0;

  const applyCopy = (lang = getLang()) => {
    const copy = COPY[lang] || COPY.ru;
    const put = (sel, html) => { const el = route.querySelector(sel); if (el) el.innerHTML = html; };
    put('#prc-sea .prc-overline', copy.seaOverline); put('#prc-sea .prc-title', copy.seaTitle); put('#prc-sea .prc-lead', copy.seaLead);
    put('#prc-hangar .prc-overline', copy.hangarOverline); put('#prc-hangar .prc-title', copy.hangarTitle); put('#prc-hangar .prc-lead', copy.hangarLead);
    put('#prc-flight .prc-overline', copy.flightOverline); put('#prc-flight .prc-title', copy.flightTitle); put('#prc-flight .prc-lead', copy.flightLead);
    put('#prc-hotel .prc-overline', copy.hotelOverline); put('#prc-hotel .prc-title', copy.hotelTitle); put('#prc-hotel .prc-lead', copy.hotelLead);
    put('#prc-news .prc-overline', copy.newsOverline); put('#prc-news .prc-title', copy.newsTitle); put('#prc-news .prc-lead', copy.newsLead);
    put('#prc-war .prc-overline', copy.warOverline); put('#prc-war .prc-title', copy.warTitle); put('#prc-war .prc-lead', copy.warLead);
    put('#prc-people .prc-overline', copy.peopleOverline); put('#prc-people .prc-title', copy.peopleTitle); put('#prc-people .prc-lead', copy.peopleLead);
    put('#prc-cockpit .prc-overline', copy.cockpitOverline); put('#prc-cockpit .prc-title', copy.cockpitTitle); put('#prc-cockpit .prc-lead', copy.cockpitLead);
    put('#prc-archive .prc-overline', copy.archiveOverline); put('#prc-archive .prc-title', copy.archiveTitle); put('#prc-archive .prc-lead', copy.archiveLead);
    const hint = route.querySelector('.prc-moment__hint'); if (hint) hint.textContent = copy.momentHint;
    if (artifact) artifact.setAttribute('aria-label', copy.diveAria);
    const cap = route.querySelector('.prc-artifact figcaption'); if (cap) cap.textContent = copy.artifactCaption;
    const bayHint = route.querySelector('.prc-bay__hint'); if (bayHint) bayHint.textContent = copy.hint;
    const audioLabel = route.querySelector('.prc-audio__label'); if (audioLabel) audioLabel.textContent = copy.audioLabel;
    const audioNote = route.querySelector('.prc-audio__note'); if (audioNote) audioNote.textContent = copy.audioNote;
    const returnLabel = route.querySelector('[data-prc-top-label]'); if (returnLabel) returnLabel.textContent = copy.returnLabel;
    if (codex) {
      codex.textContent = copy.codex;
      const lead = characters.find((c) => c.id === 'porco') || characters[0];
      const id = lead?.id || 'porco';
      codex.href = `character.html?id=porco-rosso&character=${encodeURIComponent(id)}#${encodeURIComponent(id)}`;
    }
    renderTeaser(teaser, characters, lang);
  };

  const dive = () => {
    window.clearTimeout(timer);
    diving = true;
    if (artifact) artifact.setAttribute('aria-pressed', 'true');
    if (status) status.textContent = COPY[getLang()].status;
    flight?.classList.remove('is-diving');
    void flight?.offsetWidth;
    flight?.classList.add('is-diving');
    step = (step + 1) % ANGLES.length;
    if (needle) needle.style.setProperty('--needle', `${ANGLES[step]}deg`);
    timer = window.setTimeout(() => {
      diving = false;
      flight?.classList.remove('is-diving');
      if (artifact) artifact.setAttribute('aria-pressed', 'false');
    }, reduced.matches ? 0 : 1100);
  };

  const onDive = () => { if (settings.get().effects === 'off') return; dive(); };
  const onKey = (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onDive(); } };
  const onReturn = () => root.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });

  artifact?.addEventListener('click', onDive);
  artifact?.addEventListener('keydown', onKey);
  returnButton?.addEventListener('click', onReturn);

  const observers = [];
  if (sea && typeof IntersectionObserver === 'function') {
    const rippleObserver = new IntersectionObserver(([entry]) => sea.classList.toggle('is-paused', !entry.isIntersecting), { threshold: 0.01 });
    rippleObserver.observe(sea);
    observers.push(rippleObserver);
  }

  applyCopy(getLang());
  const log = mountPorcoLog(route, { reduced });
  const saveScroll = () => { try { sessionStorage.setItem('film-scroll:porco-rosso', String(Math.round(window.scrollY))); } catch (e) { /* private */ } };
  window.addEventListener('scroll', saveScroll, { passive: true });
  const fromChronicle = /character\.html/.test(document.referrer);
  const wanted = Number(new URLSearchParams(location.search).get('scroll'));
  if (fromChronicle && Number.isFinite(wanted) && wanted > 0) window.setTimeout(() => window.scrollTo(0, wanted), 60);

  window.__porcoStats = () => ({
    rafLoops: 0,
    ambientRaf: 0,
    activeEvents: diving ? 1 : 0,
    canvas: document.querySelectorAll('canvas').length,
    chapters: route.querySelectorAll('.prc-chapter').length,
    teaser: teaser?.children.length || 0,
    stills: route.querySelectorAll('.prc-frame__img').length,
    slots: route.querySelectorAll('[data-prc-frame-slot]:not([hidden])').length,
    needle: needle ? needle.style.getPropertyValue('--needle') : '',
    logSheets: log.stats().sheets,
    logCurrent: log.stats().current,
    logOpen: log.stats().open,
    trailerWidth: trailerResizer.width,
    trailerDragging: trailerResizer.dragging,
    width: document.documentElement.scrollWidth,
  });

  return {
    updateContent(_film, lang = getLang()) { applyCopy(lang); log.update(lang); },
    onEffects() {},
    resize() { updateNavHeight(); },
    unmount() {
      window.clearTimeout(timer);
      observers.forEach((o) => o.disconnect());
      navObserver?.disconnect();
      trailerResizer.destroy();
      artifact?.removeEventListener('click', onDive);
      artifact?.removeEventListener('keydown', onKey);
      returnButton?.removeEventListener('click', onReturn);
      window.removeEventListener('scroll', saveScroll);
      log.destroy();
      restoreSections();
      document.body.style.removeProperty('--prc-nav-height');
      delete window.__porcoStats;
      route.remove();
    },
  };
}
