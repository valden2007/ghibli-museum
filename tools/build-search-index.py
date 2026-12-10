# -*- coding: utf-8 -*-
"""Build the client-side search index from the museum data.

Run from the repository root:
    python tools/build-search-index.py

The output is static JSON so the header search does not have to fetch every
film and character file on first open.
"""
import glob
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'docs', 'data')
OUT = os.path.join(DATA, 'search-index.json')

films = []
for name in ('films.json', 'takahata-films.json', 'other-films.json'):
    with open(os.path.join(DATA, name), encoding='utf-8') as f:
        films.extend(json.load(f))

with open(os.path.join(DATA, 'directors.json'), encoding='utf-8') as f:
    directors = json.load(f)
director_en_by_ru = {}
for director in directors:
    name = director.get('name') or {}
    if name.get('ru') and name.get('en'):
        director_en_by_ru[name['ru']] = name['en']

# One row per film, even if a film appears in more than one source file.
films_by_id = {}
for film in films:
    films_by_id[film['id']] = film
films = sorted(films_by_id.values(), key=lambda f: (f.get('year') or 0, f.get('id')))

items = []

for film in films:
    title = film.get('title') or {}
    director = film.get('director') or ''
    director_en = director_en_by_ru.get(director, director)
    year = film.get('year') or ''
    themes = film.get('themes') or []
    theme_text = ' '.join(
        f"{theme.get('ru', '')} {theme.get('en', '')}" if isinstance(theme, dict) else str(theme)
        for theme in themes
    )
    tagline = film.get('tagline') or {}
    items.append({
        'type': 'film',
        'id': film['id'],
        'title': title,
        'subtitle': {
            'ru': f'{year} · {director}'.strip(' ·'),
            'en': f'{year} · {director_en}'.strip(' ·'),
        },
        'href': f"film.html?id={film['id']}",
        'image': film.get('cover') or '',
        'year': year,
        'keywords': [
            title.get('ru', ''), title.get('en', ''),
            director, director_en, str(year), theme_text,
            tagline.get('ru', '') if isinstance(tagline, dict) else '',
            tagline.get('en', '') if isinstance(tagline, dict) else '',
        ],
    })

for path in sorted(glob.glob(os.path.join(DATA, '*-characters.json'))):
    with open(path, encoding='utf-8') as f:
        data = json.load(f)
    film_id = data.get('film') or os.path.basename(path).replace('-characters.json', '')
    film = films_by_id.get(film_id, {})
    film_title = film.get('title') or data.get('title') or {}
    for character in data.get('characters') or []:
        name = character.get('name') or {}
        role = character.get('role') or {}
        description = character.get('description') or {}
        items.append({
            'type': 'character',
            'id': character.get('id', ''),
            'filmId': film_id,
            'title': name,
            'subtitle': {
                'ru': f"{role.get('ru', '')} · {film_title.get('ru', '')}".strip(' ·'),
                'en': f"{role.get('en', '')} · {film_title.get('en', '')}".strip(' ·'),
            },
            'href': f"character.html?id={film_id}&character={character.get('id', '')}#{character.get('id', '')}",
            'image': character.get('image') or '',
            'keywords': [
                name.get('ru', ''), name.get('en', ''),
                role.get('ru', ''), role.get('en', ''),
                film_title.get('ru', ''), film_title.get('en', ''),
                description.get('ru', ''), description.get('en', ''),
            ],
        })

for director in directors:
    name = director.get('name') or {}
    count = len(director.get('filmIds') or [])
    items.append({
        'type': 'director',
        'id': director.get('id', ''),
        'title': name,
        'subtitle': {
            'ru': f'режиссёр · {count} фильмов',
            'en': f'director · {count} films',
        },
        'href': 'index.html#films',
        'image': '',
        'keywords': [
            name.get('ru', ''), name.get('en', ''),
            director.get('wing', {}).get('ru', '') if isinstance(director.get('wing'), dict) else '',
            director.get('wing', {}).get('en', '') if isinstance(director.get('wing'), dict) else '',
        ],
    })

pages = [
    ('index.html#timeline', {'ru': 'Таймлайн', 'en': 'Timeline'}, {'ru': 'История студии по годам', 'en': 'The studio year by year'}, ['история', 'хронология', 'history', 'timeline']),
    ('index.html#films', {'ru': 'Фильмография', 'en': 'Filmography'}, {'ru': 'Все залы и режиссёры', 'en': 'All halls and directors'}, ['фильмы', 'залы', 'films', 'halls']),
    ('history.html', {'ru': 'История Ghibli', 'en': 'Ghibli history'}, {'ru': 'Длинная хроника студии', 'en': 'The long studio chronicle'}, ['история', 'студия', 'history', 'studio']),
    ('index.html#about', {'ru': 'О проекте', 'en': 'About'}, {'ru': 'Как устроен музей', 'en': 'How the museum works'}, ['проект', 'about', 'museum']),
]
for href, title, subtitle, keywords in pages:
    items.append({
        'type': 'page',
        'id': href,
        'title': title,
        'subtitle': subtitle,
        'href': href,
        'image': '',
        'keywords': keywords,
    })

with open(OUT, 'w', encoding='utf-8') as f:
    json.dump({'version': 1, 'items': items}, f, ensure_ascii=False, separators=(',', ':'))
    f.write('\n')

print(f'{len(items)} search entries -> {OUT} ({os.path.getsize(OUT)} bytes)')
