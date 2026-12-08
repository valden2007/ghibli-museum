import { createCatalogCard } from './catalog-card.js?v=20261208-studio12';

function filmCount(count, lang) {
  if (lang === 'en') return `${count} ${count === 1 ? 'film' : 'films'}`;
  const mod10 = count % 10;
  const mod100 = count % 100;
  let noun = 'фильмов';
  if (mod10 === 1 && mod100 !== 11) noun = 'фильм';
  else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) noun = 'фильма';
  return `${count} ${noun}`;
}

function directorName(director, lang) {
  return director.name[lang] || director.name.ru;
}

function titleName(director, lang) {
  return director.genitive?.[lang] || directorName(director, lang);
}

export function renderDirectorWings({ root, directors, films, imagesData, lang, era = 'all', onCard }) {
  if (!root) return [];
  root.replaceChildren();
  const instances = [];
  const filmById = new Map((films || []).map((film) => [film.id, film]));
  const byId = new Map((directors || []).map((director) => [director.id, director]));

  // A wing map at the top of the filmography: the transitions are visible
  // before the first card, not only after the last row.
  const indexNav = document.createElement('nav');
  indexNav.className = 'director-index';
  indexNav.setAttribute('aria-label', lang === 'en' ? 'Director wings' : 'Крылья режиссёров');
  directors.forEach((director) => {
    const link = document.createElement('a');
    link.href = `#director-${director.id}`;
    link.style.setProperty('--idx-accent', director.theme?.accent || 'var(--color-accent)');
    const wing = document.createElement('span');
    wing.className = 'director-index__wing';
    wing.textContent = director.wing?.[lang] || director.wing?.ru || '';
    const name = document.createElement('strong');
    name.className = 'director-index__name';
    name.textContent = directorName(director, lang);
    const meta = document.createElement('span');
    meta.className = 'director-index__meta';
    meta.textContent = filmCount(director.filmIds?.length || director.films?.length || 0, lang);
    link.append(wing, name, meta);
    indexNav.append(link);
  });
  root.append(indexNav);

  directors.forEach((director) => {
    const source = director.films || (director.filmIds || []).map((id) => filmById.get(id)).filter(Boolean);
    const visible = era === 'all' ? source : source.filter((film) => film.era === era);

    const section = document.createElement('section');
    section.className = `director-wing director-wing--${director.id}`;
    section.id = `director-${director.id}`;
    section.dataset.director = director.id;
    if (director.theme && !['miyazaki', 'takahata'].includes(director.id)) {
      section.classList.add('director-wing--theme');
      section.style.setProperty('--wing-accent', director.theme.accent);
      section.style.setProperty('--wing-paper', director.theme.paper);
      section.style.setProperty('--wing-ink', director.theme.ink);
      section.style.setProperty('--wing-muted', director.theme.muted);
    }

    const head = document.createElement('header');
    head.className = 'director-wing__head';

    const kicker = document.createElement('p');
    kicker.className = 'director-wing__kicker';
    kicker.textContent = (director.wing && (director.wing[lang] || director.wing.ru)) || '';

    const title = document.createElement('h3');
    title.className = 'director-wing__title';
    title.textContent = lang === 'en'
      ? `${titleName(director, lang)} filmography`
      : `Фильмография ${titleName(director, lang)}`;

    const meta = document.createElement('p');
    meta.className = 'director-wing__meta';
    meta.textContent = `${director.years} · ${filmCount(visible.length, lang)}`;

    head.append(kicker, title, meta);

    if (director.statusText) {
      const status = document.createElement('p');
      status.className = `director-wing__status${director.status === 'building' ? ' is-building' : ''}`;
      status.textContent = director.statusText[lang] || director.statusText.ru;
      head.append(status);
    }

    if (director.theme?.seal) {
      const seal = document.createElement('span');
      seal.className = 'director-wing__seal';
      seal.setAttribute('aria-hidden', 'true');
      seal.dataset.label = (director.wing?.[lang] || director.wing?.ru || '').toUpperCase();
      seal.textContent = director.theme.seal;
      head.append(seal);
    }

    const grid = document.createElement('div');
    grid.className = 'director-wing__grid';

    if (!visible.length) {
      const empty = document.createElement('p');
      empty.className = 'director-wing__empty';
      empty.textContent = lang === 'en'
        ? 'No films in this era.'
        : 'В этой эпохе фильмов нет.';
      grid.append(empty);
    }

    visible.forEach((film, index) => {
      // Live halls use the curated card manifest; films without one (the
      // Takahata wing) fall back to their archive poster.
      const manifest = imagesData[film.id];
      const imageInfo = manifest || (film.cover
        ? {
          file: film.cover,
          altRu: `Постер «${film.title.ru}»`,
          altEn: `Poster for ${film.title.en}`,
        }
        : null);
      const instance = createCatalogCard(film, imageInfo, lang);
      instances.push(instance);
      const element = instance.element;
      // The first row and the short queued wing should never greet the reader
      // with empty colour frames while lazy loading waits for a scroll event.
      const image = element.querySelector('.catalog-prototype__image');
      if (image && (index < 4 || film.queued || visible.length <= 5)) {
        image.loading = 'eager';
        image.fetchPriority = 'high';
      }
      element.addEventListener('mouseenter', () => onCard?.(film));
      element.addEventListener('mouseleave', () => onCard?.(null));
      element.addEventListener('focusin', () => onCard?.(film));
      element.addEventListener('focusout', () => onCard?.(null));
      grid.append(element);
    });

    const foot = document.createElement('footer');
    foot.className = 'director-wing__foot';

    if (director.prev) {
      const previous = byId.get(director.prev);
      if (previous) {
        const link = document.createElement('a');
        link.className = 'director-wing__jump';
        link.href = `#director-${previous.id}`;
        link.textContent = lang === 'en'
          ? `← ${titleName(previous, lang)} filmography`
          : `← Фильмография ${titleName(previous, lang)}`;
        foot.append(link);
      }
    }

    if (director.next) {
      const next = byId.get(director.next);
      if (next) {
        const link = document.createElement('a');
        link.className = 'director-wing__jump director-wing__jump--next';
        link.href = `#director-${next.id}`;
        link.textContent = lang === 'en'
          ? `${titleName(next, lang)} filmography →`
          : `Фильмография ${titleName(next, lang)} →`;
        foot.append(link);
      }
    } else {
      const note = document.createElement('span');
      note.className = 'director-wing__next-note';
      note.textContent = lang === 'en' ? 'Next wing is being prepared' : 'Следующее крыло ещё собирается';
      foot.append(note);
    }

    section.append(head, grid, foot);
    root.append(section);

    // A full-width bridge makes the move from one director's wing to the next
    // visible instead of hiding it in a small footer link.
    if (director.next) {
      const next = byId.get(director.next);
      if (next) {
        const bridge = document.createElement('a');
        bridge.className = 'director-bridge';
        bridge.href = `#director-${next.id}`;
        bridge.style.setProperty('--bridge-accent', next.theme?.accent || 'var(--color-accent)');
        bridge.style.setProperty('--bridge-paper', next.theme?.paper || 'var(--color-surface)');
        bridge.style.setProperty('--bridge-ink', next.theme?.ink || 'var(--color-text)');
        bridge.style.setProperty('--bridge-from', director.theme?.accent || 'var(--color-accent)');
        const copy = document.createElement('span');
        copy.className = 'director-bridge__copy';
        const kicker = document.createElement('span');
        kicker.className = 'director-bridge__kicker';
        kicker.textContent = lang === 'en' ? 'Next wing' : 'Следующее крыло';
        const title = document.createElement('strong');
        title.className = 'director-bridge__title';
        title.textContent = lang === 'en'
          ? `${titleName(next, lang)} filmography`
          : `Фильмография ${titleName(next, lang)}`;
        const meta = document.createElement('span');
        meta.className = 'director-bridge__meta';
        meta.textContent = `${next.years} · ${filmCount(next.filmIds?.length || next.films?.length || 0, lang)}`;
        copy.append(kicker, title, meta);

        const films = document.createElement('span');
        films.className = 'director-bridge__films';
        films.setAttribute('aria-hidden', 'true');
        (next.filmIds || []).slice(0, 3).forEach((id) => {
          const film = filmById.get(id);
          if (!film?.cover) return;
          const img = document.createElement('img');
          img.src = film.cover;
          img.alt = '';
          img.loading = 'lazy';
          img.decoding = 'async';
          films.append(img);
        });

        const seal = document.createElement('span');
        seal.className = 'director-bridge__seal';
        seal.setAttribute('aria-hidden', 'true');
        seal.textContent = next.theme?.seal || '';

        const arrow = document.createElement('span');
        arrow.className = 'director-bridge__arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '→';
        bridge.append(copy, films, seal, arrow);
        root.append(bridge);
      }
    } else {
      const end = document.createElement('div');
      end.className = 'director-bridge director-bridge--end';
      const copy = document.createElement('span');
      copy.className = 'director-bridge__copy';
      const kicker = document.createElement('span');
      kicker.className = 'director-bridge__kicker';
      kicker.textContent = lang === 'en' ? 'All wings' : 'Все крылья';
      const title = document.createElement('strong');
      title.className = 'director-bridge__title';
      title.textContent = lang === 'en' ? 'Back to the filmography' : 'В начало фильмографии';
      const seals = document.createElement('span');
      seals.className = 'director-bridge__seals';
      seals.setAttribute('aria-hidden', 'true');
      directors.forEach((item) => {
        if (!item.theme?.seal) return;
        const seal = document.createElement('span');
        seal.textContent = item.theme.seal;
        seals.append(seal);
      });
      copy.append(kicker, title, seals);
      const link = document.createElement('a');
      link.className = 'director-bridge__arrow';
      link.href = '#director-miyazaki';
      link.textContent = '↑';
      link.setAttribute('aria-label', lang === 'en' ? 'Back to the filmography' : 'В начало фильмографии');
      end.append(copy, link);
      root.append(end);
    }
  });

  return instances;
}
