// Porco hall navigation: a leather flight log with a brass altimeter.
// One toggle, one panel, one IntersectionObserver; no rAF, no canvas.

import { getLang } from '../i18n.js';

const SHEETS = [
  {
    id: 'prc-sea', ru: 'Море', en: 'Sea',
    noteRu: 'Соль, лазурь и гидросамолёт', noteEn: 'Salt, azure and a seaplane',
  },
  {
    id: 'prc-hangar', ru: 'Мастерская', en: 'Workshop',
    noteRu: 'Клёпка, дерево, руки', noteEn: 'Rivets, wood, hands',
  },
  {
    id: 'prc-flight', ru: 'Высота', en: 'Altitude',
    noteRu: 'Облака и один нырок', noteEn: 'Clouds and one dive',
  },
  {
    id: 'prc-hotel', ru: 'Отель', en: 'Hotel',
    noteRu: 'Джаз и ожидание', noteEn: 'Jazz and waiting',
  },
  {
    id: 'prc-news', ru: 'Газета', en: 'Paper',
    noteRu: 'Рекорды, долги, слухи', noteEn: 'Records, debts, rumours',
  },
  {
    id: 'prc-war', ru: 'Тень', en: 'Shadow',
    noteRu: 'Война на горизонте', noteEn: 'War on the horizon',
  },
  {
    id: 'prc-people', ru: 'Люди', en: 'People',
    noteRu: 'Пилот, девочка, певица', noteEn: 'Pilot, girl, singer',
  },
  {
    id: 'prc-cockpit', ru: 'Радио', en: 'Radio',
    noteRu: 'Джаз и шкалы', noteEn: 'Jazz and dials',
  },
  {
    id: 'prc-archive', ru: 'Журнал', en: 'Log',
    noteRu: 'Карта, высоты, вырезки', noteEn: 'Map, altitudes, clippings',
  },
];

const UI = {
  ru: {
    kicker: 'Порко Россо · борт', title: 'Бортовой журнал', meta: 'девять листов',
    now: 'лист', button: 'журнал', sheet: 'лист', open: 'Открыть бортовой журнал: главы зала',
    close: 'Закрыть журнал', nav: 'Главы зала Порко Россо', top: 'К началу полёта', hint: 'выбери лист',
  },
  en: {
    kicker: 'Porco Rosso · on board', title: 'Flight log', meta: 'nine sheets',
    now: 'sheet', button: 'log', sheet: 'sheet', open: 'Open the flight log: chapters of the hall',
    close: 'Close the log', nav: 'Chapters of the Porco Rosso hall', top: 'Back to the start of the flight', hint: 'pick a sheet',
  },
};

function headingText(node) {
  if (!node) return '';
  const clone = node.cloneNode(true);
  clone.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
  return clone.textContent.replace(/\s+/g, ' ').trim();
}

export function mountPorcoLog(route, { reduced } = {}) {
  if (!route) return { update() {}, destroy() {}, stats: () => ({}) };
  const motion = reduced || window.matchMedia('(prefers-reduced-motion: reduce)');
  const sheets = SHEETS.map((sheet, index) => {
    const section = route.querySelector(`#${sheet.id}`);
    return section ? { ...sheet, index, section } : null;
  }).filter(Boolean);
  if (!sheets.length) return { update() {}, destroy() {}, stats: () => ({}) };

  const root = document.createElement('div');
  root.className = 'prc-log';
  root.dataset.prcLogRoot = '';
  root.innerHTML = `
    <button class="prc-log__button" type="button" aria-expanded="false" aria-controls="prc-log-panel">
      <span class="prc-log__dial" aria-hidden="true">
        <span class="prc-log__needle" data-prc-log-needle></span>
        <span class="prc-log__cap"></span>
      </span>
      <span class="prc-log__button-text">
        <span class="prc-log__label" data-prc-log-label></span>
        <span class="prc-log__sheet" data-prc-log-sheet></span>
      </span>
    </button>
    <div class="prc-log__panel" id="prc-log-panel" hidden>
      <header class="prc-log__head">
        <p class="prc-log__kicker" data-prc-log-kicker></p>
        <h2 class="prc-log__title" data-prc-log-title></h2>
        <p class="prc-log__now"><span data-prc-log-now-label></span> <strong data-prc-log-now></strong></p>
        <button class="prc-log__close" type="button" data-prc-log-close aria-label="Закрыть">×</button>
      </header>
      <nav class="prc-log__list" data-prc-log-list aria-label="Главы зала"></nav>
      <footer class="prc-log__foot">
        <span class="prc-log__hint" data-prc-log-hint></span>
        <button class="prc-log__top" type="button" data-prc-log-top></button>
      </footer>
    </div>`;
  document.body.append(root);

  const button = root.querySelector('.prc-log__button');
  const panel = root.querySelector('.prc-log__panel');
  const list = root.querySelector('[data-prc-log-list]');
  const dial = root.querySelector('.prc-log__dial');
  const sheetEl = root.querySelector('[data-prc-log-sheet]');
  const closeBtn = root.querySelector('[data-prc-log-close]');
  const topBtn = root.querySelector('[data-prc-log-top]');
  const nowEl = root.querySelector('[data-prc-log-now]');
  const nowLabel = root.querySelector('[data-prc-log-now-label]');
  const reducedNow = () => motion.matches;

  let current = 0;
  let language = getLang();
  let rows = [];

  function render() {
    const text = UI[language] || UI.ru;
    root.querySelector('[data-prc-log-label]').textContent = text.button;
    root.querySelector('[data-prc-log-kicker]').textContent = `${text.kicker} · ${text.meta}`;
    root.querySelector('[data-prc-log-title]').textContent = text.title;
    root.querySelector('[data-prc-log-hint]').textContent = text.hint;
    nowLabel.textContent = `${text.now}:`;
    closeBtn.setAttribute('aria-label', text.close);
    topBtn.textContent = text.top;
    list.setAttribute('aria-label', text.nav);

    list.replaceChildren();
    rows = sheets.map((sheet, index) => {
      const link = document.createElement('a');
      link.className = 'prc-log__row';
      link.href = `#${sheet.id}`;
      link.dataset.prcLogSheet = sheet.id;
      const no = document.createElement('span');
      no.className = 'prc-log__no';
      no.textContent = String(index + 1).padStart(2, '0');
      const body = document.createElement('span');
      body.className = 'prc-log__body';
      const name = document.createElement('span');
      name.className = 'prc-log__name';
      name.textContent = sheet[language] || sheet.ru;
      const note = document.createElement('span');
      note.className = 'prc-log__note';
      note.textContent = language === 'en' ? sheet.noteEn : sheet.noteRu;
      body.append(name, note);
      link.append(no, body);
      link.addEventListener('click', (event) => {
        event.preventDefault();
        close(false);
        setCurrent(index);
        sheet.section.scrollIntoView({ behavior: reducedNow() ? 'auto' : 'smooth', block: 'start' });
        history.replaceState(null, '', `${location.pathname}${location.search}#${sheet.id}`);
        const heading = sheet.section.querySelector('h2');
        if (heading) {
          heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
      });
      list.append(link);
      return link;
    });
    updateCurrent();
    if (!panel.hidden) rows[current]?.focus({ preventScroll: true });
  }

  function updateCurrent() {
    const text = UI[language] || UI.ru;
    rows.forEach((row, index) => {
      const active = index === current;
      row.classList.toggle('is-current', active);
      if (active) row.setAttribute('aria-current', 'location');
      else row.removeAttribute('aria-current');
    });
    const sheet = sheets[current];
    if (!sheet) return;
    const full = headingText(sheet.section.querySelector('h2')) || sheet[language] || sheet.ru;
    dial.style.setProperty('--needle', `${(-70 + current * 17.5).toFixed(1)}deg`);
    sheetEl.textContent = `${text.sheet} ${String(current + 1).padStart(2, '0')}`;
    nowEl.textContent = full;
    button.setAttribute('aria-label', `${text.open}. ${full}`);
    topBtn.setAttribute('aria-label', text.top);
  }

  function setCurrent(index) {
    if (index < 0 || index >= sheets.length) return;
    current = index;
    updateCurrent();
  }

  function open() {
    panel.hidden = false;
    root.classList.add('is-open');
    button.setAttribute('aria-expanded', 'true');
  }

  function close(returnFocus = true) {
    panel.hidden = true;
    root.classList.remove('is-open');
    button.setAttribute('aria-expanded', 'false');
    if (returnFocus) button.focus({ preventScroll: true });
  }

  button.addEventListener('click', () => {
    if (panel.hidden) open();
    else close();
  });
  closeBtn.addEventListener('click', () => close());
  topBtn.addEventListener('click', () => {
    close(false);
    window.scrollTo({ top: 0, behavior: reducedNow() ? 'auto' : 'smooth' });
  });

  const onDoc = (event) => {
    if (panel.hidden) return;
    if (event.type === 'keydown' && event.key === 'Escape') {
      close();
      return;
    }
    if (event.type === 'pointerdown' && !root.contains(event.target)) close(false);
  };
  document.addEventListener('keydown', onDoc);
  document.addEventListener('pointerdown', onDoc);

  let observer = null;
  if (typeof IntersectionObserver === 'function') {
    observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const index = sheets.findIndex((sheet) => sheet.section === visible.target);
      if (index >= 0) setCurrent(index);
    }, { rootMargin: '-24% 0px -58% 0px', threshold: [0, 0.15, 0.4] });
    sheets.forEach((sheet) => observer.observe(sheet.section));
  }

  render();

  return {
    update(lang = getLang()) {
      language = lang;
      render();
    },
    destroy() {
      observer?.disconnect();
      document.removeEventListener('keydown', onDoc);
      document.removeEventListener('pointerdown', onDoc);
      root.remove();
    },
    stats: () => ({
      sheets: sheets.length,
      current: current + 1,
      open: !panel.hidden,
      needle: dial.style.getPropertyValue('--needle'),
    }),
  };
}
