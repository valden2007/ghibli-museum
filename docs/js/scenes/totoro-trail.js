// Totoro hall navigation: a paper trail map with nine stops.
// One toggle, one panel, one IntersectionObserver; no rAF, no canvas.

import { getLang } from '../i18n.js';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];

const STOPS = [
  { id: 'tot-village', ru: 'Дом', en: 'House' },
  { id: 'tot-rain', ru: 'Дождь', en: 'Rain' },
  { id: 'tot-camphor', ru: 'Дерево', en: 'Tree' },
  { id: 'tot-forest', ru: 'Лес', en: 'Forest' },
  { id: 'tot-catbus', ru: 'Котобус', en: 'Catbus' },
  { id: 'tot-hospital', ru: 'Письмо', en: 'Letter' },
  { id: 'tot-people', ru: 'Люди', en: 'People' },
  { id: 'tot-cockpit', ru: 'Радио', en: 'Radio' },
  { id: 'tot-archive', ru: 'Архив', en: 'Archive' },
];

const UI = {
  ru: {
    kicker: 'Тоторо · тропа', title: 'Тропа через лес', meta: 'девять остановок',
    now: 'сейчас', button: 'тропа', open: 'Открыть тропу: главы зала', close: 'Закрыть тропу',
    nav: 'Главы зала Тоторо', top: 'К началу лета', hint: 'выбери пенёк',
  },
  en: {
    kicker: 'Totoro · trail', title: 'The forest trail', meta: 'nine stops',
    now: 'now', button: 'trail', open: 'Open the trail: chapters of the hall', close: 'Close the trail',
    nav: 'Chapters of the Totoro hall', top: 'Back to the start of summer', hint: 'pick a stump',
  },
};

function headingText(node) {
  if (!node) return '';
  const clone = node.cloneNode(true);
  clone.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
  return clone.textContent.replace(/\s+/g, ' ').trim();
}

export function mountTotoroTrail(route, { reduced } = {}) {
  if (!route) return { update() {}, destroy() {}, stats: () => ({}) };
  const motion = reduced || window.matchMedia('(prefers-reduced-motion: reduce)');
  const stops = STOPS.map((stop, index) => {
    const section = route.querySelector(`#${stop.id}`);
    return section ? { ...stop, index, section } : null;
  }).filter(Boolean);
  if (!stops.length) return { update() {}, destroy() {}, stats: () => ({}) };

  const root = document.createElement('div');
  root.className = 'tot-trail';
  root.dataset.totTrailRoot = '';
  root.innerHTML = `
    <button class="tot-trail__button" type="button" aria-expanded="false" aria-controls="tot-trail-panel">
      <span class="tot-trail__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M12 21V5"/><path d="M6 7h9l3 2.5L15 12H6z"/><path d="M18 14H9l-3 2.5L9 19h9z"/></svg>
      </span>
      <span class="tot-trail__label" data-tot-trail-label></span>
      <span class="tot-trail__badge" data-tot-trail-badge aria-hidden="true"></span>
    </button>
    <div class="tot-trail__panel" id="tot-trail-panel" hidden>
      <header class="tot-trail__head">
        <p class="tot-trail__kicker" data-tot-trail-kicker></p>
        <h2 class="tot-trail__title" data-tot-trail-title></h2>
        <p class="tot-trail__now"><span data-tot-trail-now-label></span> <strong data-tot-trail-now></strong></p>
        <button class="tot-trail__close" type="button" data-tot-trail-close aria-label="Закрыть">×</button>
      </header>
      <div class="tot-trail__map">
        <nav class="tot-trail__stops" data-tot-trail-stops aria-label="Главы зала Тоторо">
          <span class="tot-trail__path" aria-hidden="true"></span>
        </nav>
      </div>
      <footer class="tot-trail__foot">
        <span class="tot-trail__hint" data-tot-trail-hint></span>
        <button class="tot-trail__top" type="button" data-tot-trail-top></button>
      </footer>
    </div>`;
  document.body.append(root);

  const button = root.querySelector('.tot-trail__button');
  const panel = root.querySelector('.tot-trail__panel');
  const closeBtn = root.querySelector('[data-tot-trail-close]');
  const list = root.querySelector('[data-tot-trail-stops]');
  const badge = root.querySelector('[data-tot-trail-badge]');
  const topBtn = root.querySelector('[data-tot-trail-top]');
  const nowEl = root.querySelector('[data-tot-trail-now]');
  const nowLabel = root.querySelector('[data-tot-trail-now-label]');
  const reducedNow = () => motion.matches;

  let current = 0;
  let language = getLang();
  let links = [];

  function render() {
    const text = UI[language] || UI.ru;
    root.querySelector('[data-tot-trail-label]').textContent = text.button;
    root.querySelector('[data-tot-trail-kicker]').textContent = `${text.kicker} · ${text.meta}`;
    root.querySelector('[data-tot-trail-title]').textContent = text.title;
    root.querySelector('[data-tot-trail-hint]').textContent = text.hint;
    nowLabel.textContent = `${text.now}:`;
    closeBtn.setAttribute('aria-label', text.close);
    topBtn.textContent = text.top;
    list.setAttribute('aria-label', text.nav);
    root.dataset.totTrailMeta = text.meta;

    list.querySelectorAll('.tot-trail__stop').forEach((link) => link.remove());
    links = stops.map((stop, index) => {
      const link = document.createElement('a');
      link.className = 'tot-trail__stop';
      link.href = `#${stop.id}`;
      link.dataset.totTrailStop = stop.id;
      const circle = document.createElement('span');
      circle.className = 'tot-trail__circle';
      circle.textContent = ROMAN[index] || index + 1;
      const name = document.createElement('span');
      name.className = 'tot-trail__name';
      name.textContent = stop[language] || stop.ru;
      link.append(circle, name);
      link.addEventListener('click', (event) => {
        event.preventDefault();
        close(false);
        setCurrent(index);
        stop.section.scrollIntoView({ behavior: reducedNow() ? 'auto' : 'smooth', block: 'start' });
        history.replaceState(null, '', `${location.pathname}${location.search}#${stop.id}`);
        const heading = stop.section.querySelector('h2');
        if (heading) {
          heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
      });
      list.append(link);
      return link;
    });
    updateCurrent();
    if (!panel.hidden) links[current]?.focus({ preventScroll: true });
  }

  function updateCurrent() {
    const text = UI[language] || UI.ru;
    links.forEach((link, index) => {
      const active = index === current;
      link.classList.toggle('is-current', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const stop = stops[current];
    if (!stop) return;
    const full = headingText(stop.section.querySelector('h2')) || stop[language] || stop.ru;
    badge.textContent = ROMAN[current] || current + 1;
    nowEl.textContent = full;
    button.setAttribute('aria-label', `${text.open}. ${full}`);
    topBtn.setAttribute('aria-label', text.top);
  }

  function setCurrent(index) {
    if (index < 0 || index >= stops.length) return;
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
      const index = stops.findIndex((stop) => stop.section === visible.target);
      if (index >= 0) setCurrent(index);
    }, { rootMargin: '-24% 0px -58% 0px', threshold: [0, 0.15, 0.4] });
    stops.forEach((stop) => observer.observe(stop.section));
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
      stops: stops.length,
      current: current + 1,
      open: !panel.hidden,
    }),
  };
}
