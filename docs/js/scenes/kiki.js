// Kiki hall: real stills, postcard artifact, one broom gesture, CSS gulls.

import { getLang } from '../i18n.js';

const TEASER_IDS = ['kiki', 'jiji', 'tombo', 'osono'];

const COPY = {
  ru: {
    harborOverline: 'Глава I · Корико', harborTitle: 'Город<br>у моря',
    harborLead: 'Черепица, порт и ветер с воды. Здесь девочка на метле впервые остаётся одна — и начинает работать.',
    bakeryOverline: 'Глава II · пекарня', bakeryTitle: 'Хлеб<br>и работа',
    bakeryLead: 'Тёплый прилавок, мука на полу и первая комната над чужим делом. Здесь ведьма учится не летать, а быть нужной.',
    flightOverline: 'Глава III · первый полёт', flightTitle: 'Небо<br>над городом',
    flightLead: 'Метла, ветер в плаще и город, который видно целиком. Один жест — и маршрут сдвигается на точку вперёд.',
    nightOverline: 'Глава IV · ночь', nightTitle: 'Море<br>без огней',
    nightLead: 'Синяя темнота, редкие окна и тишина, в которой слышно только ветер. Ночью город принадлежит тем, кто летит.',
    clockOverline: 'Глава V · площадь', clockTitle: 'Часы<br>и люди',
    clockLead: 'Башня считает время, а площадь живёт по своему: велосипед, толпа, случайная встреча. Город запоминает её раньше, чем она сама.',
    parcelOverline: 'Глава VI · доставка', parcelTitle: 'Свёртки<br>и адреса',
    parcelLead: 'Пирог, коробка, записка. Работа ведьмы — это чужие просьбы, которые надо донести вовремя и не потерять по дороге.',
    peopleOverline: 'Глава VII · люди и кот', peopleTitle: 'Кто живёт<br>рядом',
    peopleLead: 'Пекарня, художница, мальчик с велосипедом и кот, который говорит правду.',
    cockpitOverline: 'Глава VIII · борт', cockpitTitle: 'Радио<br>на крыше',
    cockpitLead: 'Приёмник у окна и экран, который можно растянуть. Музыка Дзэ Хисаиси держит высоту.',
    archiveOverline: 'Приложение · журнал доставок', archiveTitle: 'Маршрут<br>и адреса',
    archiveLead: 'Карта Корико, отметки о доставках и кадры, которые остаются после полёта.',
    broomLabel: 'отправить', broomAria: 'Поставить штемпель и отправить открытку: маршрут сдвинется на одну точку',
    status: 'Открытка отправлена: штемпель и одна точка маршрута.',
    artifactCaption: 'Кики · один жест',
    windKicker: 'флюгер · нажми',
    windCards: ['С', 'В', 'Ю', 'З'],
    windAria: 'Повернуть флюгер и сменить ветер',
    windStatus: 'Ветер: {name}. {note}.',
    winds: [
      { key: 'ne', name: 'северо-восток', note: 'попутный, к гавани' },
      { key: 'nw', name: 'северо-запад', note: 'боковой, над черепицей' },
      { key: 'sw', name: 'юго-запад', note: 'тянет к площади' },
      { key: 'se', name: 'юго-восток', note: 'тихий, держит высоту' },
    ],
    codex: 'Люди и кот →', hint: 'Потяни угол, чтобы изменить размер · сохраняется',
    audioLabel: 'Приёмник · музыка', audioNote: 'Треки Дзэ Хисаиси — прямо в приёмнике.',
    returnLabel: 'К началу маршрута', more: 'Подробнее',
  },
  en: {
    harborOverline: 'Chapter I · Koriko', harborTitle: 'A town<br>by the sea',
    harborLead: 'Tiles, harbour and wind from the water. Here a girl on a broom is alone for the first time — and starts to work.',
    bakeryOverline: 'Chapter II · the bakery', bakeryTitle: 'Bread<br>and work',
    bakeryLead: 'A warm counter, flour on the floor and a first room above someone else’s trade. Here the witch learns not to fly but to be needed.',
    flightOverline: 'Chapter III · first flight', flightTitle: 'Sky<br>above the town',
    flightLead: 'A broom, wind in the cape and a town seen whole. One gesture — and the route moves one dot forward.',
    nightOverline: 'Chapter IV · night', nightTitle: 'Sea<br>without lights',
    nightLead: 'Blue darkness, rare windows and a silence where only the wind is heard. At night the town belongs to those who fly.',
    clockOverline: 'Chapter V · the square', clockTitle: 'Clocks<br>and people',
    clockLead: 'The tower counts time while the square lives its own: a bicycle, a crowd, a chance meeting. The town remembers her before she does.',
    parcelOverline: 'Chapter VI · delivery', parcelTitle: 'Parcels<br>and addresses',
    parcelLead: 'A pie, a box, a note. A witch’s work is other people’s requests, to be carried on time and not lost on the way.',
    peopleOverline: 'Chapter VII · people and the cat', peopleTitle: 'Who lives<br>nearby',
    peopleLead: 'The bakery, the artist, the boy with a bicycle and the cat who tells the truth.',
    cockpitOverline: 'Chapter VIII · on board', cockpitTitle: 'Radio<br>on the roof',
    cockpitLead: 'A receiver by the window and a screen you can stretch. Joe Hisaishi’s music keeps the altitude.',
    archiveOverline: 'Appendix · delivery log', archiveTitle: 'Route<br>and addresses',
    archiveLead: 'A map of Koriko, delivery marks and the frames that stay after a flight.',
    broomLabel: 'send', broomAria: 'Stamp and send the postcard: the route moves one dot forward',
    status: 'Postcard sent: the stamp and one route dot.',
    artifactCaption: 'Kiki · one gesture',
    windKicker: 'weather vane · tap',
    windCards: ['N', 'E', 'S', 'W'],
    windAria: 'Turn the weather vane and change the wind',
    windStatus: 'Wind: {name}. {note}.',
    winds: [
      { key: 'ne', name: 'north-east', note: 'fair, toward the harbour' },
      { key: 'nw', name: 'north-west', note: 'crosswind over the tiles' },
      { key: 'sw', name: 'south-west', note: 'pulls to the square' },
      { key: 'se', name: 'south-east', note: 'light, holds the height' },
    ],
    codex: 'People and the cat →', hint: 'Drag a corner to resize · remembered',
    audioLabel: 'Receiver · music', audioNote: 'Joe Hisaishi’s tracks live in the receiver itself.',
    returnLabel: 'Back to the start of the route', more: 'Read more',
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
    const slot = route.querySelector(`[data-kik-slot="${slotName}"]`);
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
  const entries = TEASER_IDS.map((id) => (Array.isArray(characters) ? characters.find((c) => c.id === id) : null)).filter(Boolean);
  const current = [...container.children];
  if (current.length !== entries.length) container.replaceChildren();
  entries.forEach((character, index) => {
    const name = character.name?.[lang] || character.name?.ru || character.id;
    const role = character.role?.[lang] || character.role?.ru || '';
    let figure = container.children[index];
    if (!figure) {
      figure = document.createElement('figure');
      figure.className = 'kik-person';
      const link = document.createElement('a');
      link.className = 'kik-person__link';
      const avatar = document.createElement('div');
      avatar.className = 'kik-person__avatar';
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
        monogram.className = 'kik-person__monogram';
        monogram.setAttribute('aria-hidden', 'true');
        avatar.append(monogram);
      }
      const caption = document.createElement('figcaption');
      caption.className = 'kik-person__caption';
      const nameEl = document.createElement('span');
      nameEl.className = 'kik-person__name';
      const roleEl = document.createElement('span');
      roleEl.className = 'kik-person__role';
      const more = document.createElement('span');
      more.className = 'kik-person__more';
      caption.append(nameEl, roleEl, more);
      link.append(avatar, caption);
      figure.append(link);
      container.append(figure);
    }
    const link = figure.querySelector('.kik-person__link');
    link.href = `character.html?id=kiki&character=${encodeURIComponent(character.id)}#${encodeURIComponent(character.id)}`;
    link.setAttribute('aria-label', `${[name, role].filter(Boolean).join(', ')}. ${lang === 'ru' ? 'Открыть описание' : 'Open profile'}`);
    const image = figure.querySelector('img');
    if (image) image.alt = name;
    const monogram = figure.querySelector('.kik-person__monogram');
    if (monogram) monogram.textContent = name.trim().charAt(0).toUpperCase();
    figure.querySelector('.kik-person__name').textContent = name;
    figure.querySelector('.kik-person__role').textContent = role;
    figure.querySelector('.kik-person__more').textContent = COPY[lang].more;
  });
}

function mountTrailerResizer(route) {
  const bay = route.querySelector('[data-kik-trailer-bay]');
  const resizer = route.querySelector('[data-kik-trailer-resizer]');
  const handles = [...route.querySelectorAll('[data-kik-trailer-handle]')];
  if (!bay || !resizer || !handles.length) return { dragging: false, width: 0, destroy() {} };
  const storageKey = 'kiki-trailer-width';
  const desktop = window.matchMedia('(min-width: 1000px)');
  let dragging = false; let activeHandle = null; let corner = 'bottom-right';
  let startX = 0; let startY = 0; let startWidth = 0;
  const isDesktop = () => desktop.matches && handles.some((h) => getComputedStyle(h).display !== 'none');
  const limits = () => { const max = Math.max(1, Math.floor(bay.getBoundingClientRect().width)); return { min: Math.min(480, max), max }; };
  const applyWidth = (value, persist = false) => {
    const { min, max } = limits();
    const width = Math.round(Math.max(min, Math.min(max, value)));
    resizer.style.width = `${width}px`;
    resizer.dataset.width = String(width);
    if (persist) { try { localStorage.setItem(storageKey, String(width)); } catch (e) { /* private */ } }
  };
  const restore = () => {
    if (!isDesktop()) { resizer.style.removeProperty('width'); delete resizer.dataset.width; return; }
    let stored = 0;
    try { stored = Number(localStorage.getItem(storageKey)); } catch (e) { /* private */ }
    const { max } = limits();
    applyWidth(Number.isFinite(stored) && stored > 0 ? stored : max);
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
    dragging = false;
    resizer.classList.remove('is-dragging');
    detach();
    try { handle?.releasePointerCapture(event.pointerId); } catch (e) { /* noop */ }
    applyWidth(resizer.getBoundingClientRect().width, true);
  };
  const onDown = (event) => {
    if (!isDesktop() || event.button !== 0) return;
    event.preventDefault();
    activeHandle = event.currentTarget;
    corner = activeHandle.dataset.kikTrailerHandle;
    dragging = true;
    startX = event.clientX; startY = event.clientY;
    startWidth = resizer.getBoundingClientRect().width;
    resizer.classList.add('is-dragging');
    try { activeHandle.setPointerCapture(event.pointerId); } catch (e) { dragging = false; resizer.classList.remove('is-dragging'); activeHandle = null; return; }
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
    const next = event.key === 'ArrowLeft' ? current - 24 : event.key === 'ArrowRight' ? current + 24 : event.key === 'Home' ? min : event.key === 'End' ? max : null;
    if (next === null) return;
    event.preventDefault();
    applyWidth(next, true);
  };
  handles.forEach((h) => { h.addEventListener('pointerdown', onDown); h.addEventListener('keydown', onKey); h.addEventListener('lostpointercapture', onEnd); });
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
      handles.forEach((h) => { h.removeEventListener('pointerdown', onDown); h.removeEventListener('keydown', onKey); h.removeEventListener('lostpointercapture', onEnd); });
      detach();
      resizer.classList.remove('is-dragging');
      resizer.style.removeProperty('width');
      delete resizer.dataset.width;
    },
  };
}

export async function mount(ctx) {
  const { root, settings } = ctx;
  const template = document.getElementById('kiki-route');
  if (!template || !root) return { unmount() {} };
  const route = template.content.firstElementChild.cloneNode(true);
  route.dataset.kikRoute = '';
  root.after(route);
  document.documentElement.dataset.kikiTexture = 'on';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nav = document.querySelector('.site-header');
  const updateNavHeight = () => { if (nav) document.documentElement.style.setProperty('--kik-nav-height', `${Math.ceil(nav.getBoundingClientRect().height)}px`); };
  updateNavHeight();
  const navObserver = typeof ResizeObserver === 'function' && nav ? new ResizeObserver(updateNavHeight) : null;
  navObserver?.observe(nav);

  let characters = [];
  try {
    const response = await fetch('data/kiki-characters.json');
    if (response.ok) { const data = await response.json(); characters = Array.isArray(data.characters) ? data.characters : []; }
  } catch (error) { console.warn('Kiki profiles unavailable'); }

  const restoreSections = moveSections(route);
  const teaser = route.querySelector('[data-kik-teaser]');
  const codex = route.querySelector('[data-kik-codex]');
  const flight = route.querySelector('#kik-flight');
  const momentEl = route.querySelector('[data-kik-artifact]');
  const status = route.querySelector('[data-kik-status]');
  const dots = [...route.querySelectorAll('.kik-route-dots i')];
  const harbor = route.querySelector('#kik-harbor');
  const returnButton = route.querySelector('[data-kik-top]');
  const trailerResizer = mountTrailerResizer(route);

  // Compact music player lives in the radio plate.
  const audio = route.querySelector('[data-kik-audio]');
  if (audio && !audio.querySelector('film-audio-player')) {
    const label = document.createElement('p');
    label.className = 'kik-audio__label';
    label.textContent = 'Приёмник · музыка';
    const player = document.createElement('film-audio-player');
    player.setAttribute('compact', '');
    player.setAttribute('film-id', 'kiki');
    const note = document.createElement('p');
    note.className = 'kik-audio__note';
    audio.prepend(label);
    audio.append(player, note);
  }

  const frames = [...route.querySelectorAll('[data-kik-frame]')];
  frames.forEach((figure) => {
    const image = figure.querySelector('.kik-frame__img');
    const slot = figure.querySelector('[data-kik-frame-slot]');
    if (!image || !slot) return;
    const missing = () => { figure.classList.add('is-missing'); slot.hidden = false; image.remove(); };
    const loaded = () => { slot.hidden = true; figure.classList.add('is-loaded'); };
    if (image.complete) { if (image.naturalWidth > 0) loaded(); else missing(); return; }
    image.addEventListener('load', loaded, { once: true });
    image.addEventListener('error', missing, { once: true });
  });

  let dotIndex = 0;
  let ringTimer = 0;
  let lifting = false;

  // Weather vane: one click turns the wind; the needle and the readout answer.
  const windRose = route.querySelector('[data-kik-windrose]');
  const windKicker = route.querySelector('[data-kik-wind-kicker]');
  const windName = route.querySelector('[data-kik-wind-name]');
  const windNote = route.querySelector('[data-kik-wind-note]');
  const windStatus = route.querySelector('[data-kik-wind-status]');
  const windCards = [...route.querySelectorAll('[data-kik-wind-card]')];
  let windIndex = 0;

  const applyWind = (lang = getLang()) => {
    const copy = COPY[lang] || COPY.ru;
    const wind = copy.winds[windIndex];
    if (!windRose || !wind || !windName || !windNote) return;
    windRose.dataset.wind = wind.key;
    windRose.setAttribute('aria-label', `${copy.windAria}. ${wind.name}, ${wind.note}`);
    if (windKicker) windKicker.textContent = copy.windKicker;
    windCards.forEach((card, index) => { card.textContent = copy.windCards[index]; });
    windName.textContent = wind.name;
    windNote.textContent = wind.note;
    if (windStatus) {
      windStatus.textContent = copy.windStatus.replace('{name}', wind.name).replace('{note}', wind.note);
    }
  };

  const applyCopy = (lang = getLang()) => {
    const copy = COPY[lang] || COPY.ru;
    const put = (selector, html) => { const el = route.querySelector(selector); if (el) el.innerHTML = html; };
    const pairs = [
      ['#kik-harbor .kik-overline', copy.harborOverline], ['#kik-harbor .kik-title', copy.harborTitle], ['#kik-harbor .kik-lead', copy.harborLead],
      ['#kik-bakery .kik-overline', copy.bakeryOverline], ['#kik-bakery .kik-title', copy.bakeryTitle], ['#kik-bakery .kik-lead', copy.bakeryLead],
      ['#kik-flight .kik-overline', copy.flightOverline], ['#kik-flight .kik-title', copy.flightTitle], ['#kik-flight .kik-lead', copy.flightLead],
      ['#kik-night .kik-overline', copy.nightOverline], ['#kik-night .kik-title', copy.nightTitle], ['#kik-night .kik-lead', copy.nightLead],
      ['#kik-clock .kik-overline', copy.clockOverline], ['#kik-clock .kik-title', copy.clockTitle], ['#kik-clock .kik-lead', copy.clockLead],
      ['#kik-parcel .kik-overline', copy.parcelOverline], ['#kik-parcel .kik-title', copy.parcelTitle], ['#kik-parcel .kik-lead', copy.parcelLead],
      ['#kik-people .kik-overline', copy.peopleOverline], ['#kik-people .kik-title', copy.peopleTitle], ['#kik-people .kik-lead', copy.peopleLead],
      ['#kik-cockpit .kik-overline', copy.cockpitOverline], ['#kik-cockpit .kik-title', copy.cockpitTitle], ['#kik-cockpit .kik-lead', copy.cockpitLead],
      ['#kik-archive .kik-overline', copy.archiveOverline], ['#kik-archive .kik-title', copy.archiveTitle], ['#kik-archive .kik-lead', copy.archiveLead],
    ];
    pairs.forEach(([sel, html]) => put(sel, html));
    if (momentEl) momentEl.setAttribute('aria-label', copy.broomAria);
    const artifactCaption = route.querySelector('.kik-artifact figcaption'); if (artifactCaption) artifactCaption.textContent = copy.artifactCaption;
    const hint = route.querySelector('.kik-bay__hint'); if (hint) hint.textContent = copy.hint;
    const audioLabel = route.querySelector('.kik-audio__label'); if (audioLabel) audioLabel.textContent = copy.audioLabel;
    const audioNote = route.querySelector('.kik-audio__note'); if (audioNote) audioNote.textContent = copy.audioNote;
    const returnLabel = route.querySelector('[data-kik-top-label]'); if (returnLabel) returnLabel.textContent = copy.returnLabel;
    if (codex) {
      codex.textContent = copy.codex;
      const lead = characters.find((c) => c.id === 'kiki') || characters[0];
      const id = lead?.id || 'kiki';
      codex.href = `character.html?id=kiki&character=${encodeURIComponent(id)}#${encodeURIComponent(id)}`;
    }
    const tocNames = lang === 'ru'
      ? ['Корико', 'Пекарня', 'Первый полёт', 'Ночь', 'Площадь', 'Доставка', 'Люди и кот', 'Радио', 'Журнал']
      : ['Koriko', 'Bakery', 'First flight', 'Night', 'Square', 'Delivery', 'People and the cat', 'Radio', 'Journal'];
    const tocHead = route.querySelector('.kik-toc__head');
    if (tocHead) tocHead.textContent = lang === 'ru' ? 'Корико · маршрут доставки' : 'Koriko · delivery route';
    route.querySelectorAll('.kik-toc__panel a span').forEach((el, i) => { if (tocNames[i]) el.textContent = tocNames[i]; });
    const tocToggleEl = route.querySelector('[data-kik-toc-toggle]');
    if (tocToggleEl) tocToggleEl.setAttribute('aria-label', lang === 'ru' ? 'Маршрут зала' : 'Hall route');
    renderTeaser(teaser, characters, lang);
    applyWind(lang);
  };

  const lift = () => {
    window.clearTimeout(ringTimer);
    lifting = true;
    if (momentEl) { momentEl.setAttribute('aria-pressed', 'true'); momentEl.classList.add('has-stamp'); }
    if (status) status.textContent = COPY[getLang()].status;
    flight?.classList.remove('is-sending');
    void flight?.offsetWidth;
    flight?.classList.add('is-sending');
    dotIndex = (dotIndex + 1) % (dots.length || 1);
    dots.forEach((dot, i) => dot.classList.toggle('is-on', i === dotIndex));
    ringTimer = window.setTimeout(() => {
      lifting = false;
      flight?.classList.remove('is-sending');
      if (momentEl) momentEl.setAttribute('aria-pressed', 'false');
    }, reduced.matches ? 0 : 1150);
  };

  const onMoment = () => { if (settings.get().effects === 'off') return; lift(); };
  const onMomentKey = (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onMoment(); } };
  const onReturn = () => root.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });

  const onWind = () => {
    const copy = COPY[getLang()] || COPY.ru;
    windIndex = (windIndex + 1) % copy.winds.length;
    applyWind(getLang());
  };
  const onWindKey = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onWind();
    }
  };

  momentEl?.addEventListener('click', onMoment);
  momentEl?.addEventListener('keydown', onMomentKey);
  windRose?.addEventListener('click', onWind);
  windRose?.addEventListener('keydown', onWindKey);
  returnButton?.addEventListener('click', onReturn);

  const observers = [];
  if (harbor && typeof IntersectionObserver === 'function') {
    const gullObserver = new IntersectionObserver(([entry]) => harbor.classList.toggle('is-paused', !entry.isIntersecting), { threshold: 0.01 });
    gullObserver.observe(harbor);
    observers.push(gullObserver);
  }

  applyCopy(getLang());

  // Themed route navigation (postal panel).
  const toc = route.querySelector('[data-kik-toc]');
  const tocToggle = route.querySelector('[data-kik-toc-toggle]');
  const tocPanel = route.querySelector('[data-kik-toc-panel]');
  const setToc = (open) => {
    if (!tocPanel || !tocToggle) return;
    tocPanel.hidden = !open;
    tocToggle.setAttribute('aria-expanded', String(open));
    toc?.classList.toggle('is-open', open);
  };
  const onTocToggle = (event) => { event.preventDefault(); setToc(Boolean(tocPanel?.hidden)); };
  const onTocDoc = (event) => {
    if (!tocPanel || tocPanel.hidden) return;
    if (event.key === 'Escape') { setToc(false); tocToggle?.focus(); return; }
    if (event.type === 'pointerdown' && toc && !toc.contains(event.target)) setToc(false);
  };
  tocToggle?.addEventListener('click', onTocToggle);
  tocPanel?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setToc(false)));
  document.addEventListener('keydown', onTocDoc);
  document.addEventListener('pointerdown', onTocDoc);
  if (typeof IntersectionObserver === 'function' && tocPanel) {
    const tocObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        tocPanel.querySelectorAll('a').forEach((a) => a.classList.toggle('is-current', a.dataset.kikToc === entry.target.id));
      });
    }, { rootMargin: '-30% 0px -55% 0px' });
    route.querySelectorAll('.kik-chapter, .kik-archive').forEach((section) => tocObserver.observe(section));
    observers.push(tocObserver);
  }

  // Delivery orders toy: a mail slot that hands out the next request.
  const ORDERS = {
    ru: [
      ['Пирог мадам', 'Ещё тёплый, завёрнут в бумагу и перевязан бечёвкой. Не трясти.'],
      ['Свёрток с адресом', 'Улица за площадью, третий дом с синей дверью. Отдать лично.'],
      ['Коробка для художницы', 'Ящик с красками и холстом. Держать ровно, не переворачивать.'],
      ['Письмо без имени', 'Только улица и чернильный штемпель. Спросить у пекаря.'],
      ['Мелкий пакет', 'Специи для кухни. Пахнет так, что Дзидзи чихает.'],
      ['Хлеб для бабушки', 'Каравай из пекарни у гавани. Отнести до полудня, пока не остыл.'],
      ['Письмо в аптеку', 'Рецепт на синей бумаге. Печать сова, адресат — старый аптекарь.'],
      ['Посылка с пластинкой', 'Хрупкая пластинка в картонном конверте. Не оставлять под дождём.'],
      ['Букет для мадам', 'Полевые цветы, перевязаны лентой. Поставить в воду сразу.'],
      ['Кот в коробке', 'Нет, не Дзидзи. Просто кот. Коробку не открывать до места.'],
    ],
    en: [
      ['Madame’s pie', 'Still warm, wrapped in paper and tied with string. Do not shake.'],
      ['A parcel with an address', 'The street behind the square, third house with a blue door. Hand it over in person.'],
      ['A box for the artist', 'Paints and a canvas. Keep it level, do not turn it over.'],
      ['A letter without a name', 'Only a street and an ink stamp. Ask the baker.'],
      ['A small packet', 'Spices for the kitchen. It smells so much that Jiji sneezes.'],
      ['Bread for the grandmother', 'A loaf from the harbour bakery. Deliver before noon, while it is still warm.'],
      ['A letter to the apothecary', 'A prescription on blue paper. An owl seal, the old apothecary is the addressee.'],
      ['A parcel with a record', 'A fragile record in a cardboard sleeve. Do not leave it in the rain.'],
      ['Flowers for madame', 'Wildflowers tied with a ribbon. Put them in water at once.'],
      ['A cat in a box', 'No, not Jiji. Just a cat. Do not open the box until you arrive.'],
    ],
  };
  const ordersBox = route.querySelector('[data-kik-orders]');
  const orderTitle = route.querySelector('[data-kik-order-title]');
  const orderText = route.querySelector('[data-kik-order-text]');
  const orderStatus = route.querySelector('[data-kik-order-status]');
  let orderIndex = 0;
  function showOrder(advance) {
    const list = ORDERS[getLang()] || ORDERS.ru;
    if (advance) orderIndex = (orderIndex + 1) % list.length;
    const [title, text] = list[orderIndex];
    if (orderTitle) orderTitle.textContent = title;
    if (orderText) orderText.textContent = text;
    if (orderStatus) orderStatus.textContent = `${title}. ${text}`;
    const orderLabel = ordersBox?.querySelector('.kik-orders__label');
    if (orderLabel) orderLabel.textContent = (getLang() === 'en' ? 'LETTER ' : 'ПИСЬМО ') + (orderIndex + 1) + ' / ' + list.length;
    if (ordersBox) { ordersBox.classList.remove('is-new'); void ordersBox.offsetWidth; ordersBox.classList.add('is-new'); }
  }
  const onNextOrder = () => showOrder(true);
  route.querySelector('[data-kik-order-next]')?.addEventListener('click', onNextOrder);
  showOrder(false);

  window.__kikiStats = () => ({
    rafLoops: 0,
    ambientRaf: 0,
    activeEvents: lifting ? 1 : 0,
    canvas: document.querySelectorAll('canvas').length,
    chapters: route.querySelectorAll('.kik-chapter').length,
    teaser: teaser?.children.length || 0,
    stills: route.querySelectorAll('.kik-frame__img').length,
    slots: route.querySelectorAll('[data-kik-frame-slot]:not([hidden])').length,
    dots: dotIndex,
    wind: windIndex + 1,
    trailerWidth: trailerResizer.width,
    trailerDragging: trailerResizer.dragging,
    audioWidgets: document.querySelectorAll('film-audio-player').length,
    width: document.documentElement.scrollWidth,
  });

  return {
    updateContent(_film, lang = getLang()) { applyCopy(lang); showOrder(false); },
    onEffects() {},
    resize() { updateNavHeight(); },
    unmount() {
      window.clearTimeout(ringTimer);
      observers.forEach((o) => o.disconnect());
      navObserver?.disconnect();
      trailerResizer.destroy();
      momentEl?.removeEventListener('click', onMoment);
      momentEl?.removeEventListener('keydown', onMomentKey);
      windRose?.removeEventListener('click', onWind);
      windRose?.removeEventListener('keydown', onWindKey);
      tocToggle?.removeEventListener('click', onTocToggle);
      document.removeEventListener('keydown', onTocDoc);
      document.removeEventListener('pointerdown', onTocDoc);
      route.querySelector('[data-kik-order-next]')?.removeEventListener('click', onNextOrder);
      returnButton?.removeEventListener('click', onReturn);
      restoreSections();
      document.documentElement.style.removeProperty('--kik-nav-height');
      delete window.__kikiStats;
      delete document.documentElement.dataset.kikiTexture;
      route.remove();
    },
  };
}
