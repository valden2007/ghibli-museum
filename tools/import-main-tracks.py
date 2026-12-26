# -*- coding: utf-8 -*-
"""Wire the 14 main themes dropped into docs/audio/import/ into the museum.

Usage (from the repository root):
    python tools/import-main-tracks.py
"""
import json
import os
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(ROOT, 'docs')
IMPORT = os.path.join(DOCS, 'audio', 'import')
DATA = os.path.join(DOCS, 'data')

TRACKS = {
    'grave-fireflies': ('Home Sweet Home', 'Home Sweet Home'),
    'only-yesterday': ('愛は花、君はその種子 (Ai wa Hana, Kimi wa Sono Tane)', 'Love Is a Flower, You Are the Seed'),
    'pom-poko': ('いつでも誰かが (Itsudemo Dareka ga)', 'Itsudemo Dareka ga'),
    'yamadas': ('ひとりぼっちはやめた (Hitoribocchi wa Yameta)', 'Hitoribocchi wa Yameta'),
    'kaguya': ('いのちの記憶 (When I Remember This Life)', 'When I Remember This Life'),
    'ocean-waves': ('海になれたら (Umi ni Naretara)', 'Umi ni Naretara'),
    'whisper-of-the-heart': ('Take Me Home, Country Roads (Theme Song)', 'Take Me Home, Country Roads'),
    'the-cat-returns': ('風になる (Kaze ni Naru)', 'Kaze ni Naru'),
    'tales-from-earthsea': ('テルーの唄 (Teru no Uta)', 'Teru no Uta'),
    'arrietty': ("Arrietty's Song", "Arrietty's Song"),
    'poppy-hill': ('さよならの夏 〜コクリコ坂から〜', 'Summer of Farewells - From Up on Poppy Hill'),
    'the-red-turtle': ('The Red Turtle', 'The Red Turtle'),
    'marnie': ('Fine on the Outside', 'Fine on the Outside'),
    'earwig': ("Don't Disturb Me", "Don't Disturb Me"),
}


def main():
    audio_path = os.path.join(DATA, 'audio.json')
    with open(audio_path, encoding='utf-8') as f:
        audio = json.load(f)
    audio.setdefault('films', {})
    imported = []
    missing = []
    for film_id, (title_ru, title_en) in TRACKS.items():
        src = None
        for ext in ('.mp3', '.ogg', '.m4a', '.wav'):
            candidate = os.path.join(IMPORT, film_id + ext)
            if os.path.exists(candidate) and os.path.getsize(candidate) > 10000:
                src = candidate
                break
        if not src:
            missing.append(film_id)
            continue
        out_dir = os.path.join(DOCS, 'audio', film_id)
        os.makedirs(out_dir, exist_ok=True)
        ext = os.path.splitext(src)[1].lower()
        dest_name = 'track_01' + ext
        dest = os.path.join(out_dir, dest_name)
        shutil.copy2(src, dest)
        audio['films'][film_id] = {
            'main_track_id': 'track_01',
            'tracks': [{
                'id': 'track_01',
                'title': title_en if isinstance(title_ru, str) and title_ru == title_en else {'ru': title_ru, 'en': title_en},
                'file': f'audio/{film_id}/{dest_name}',
                'is_main': True,
            }],
        }
        char_path = os.path.join(DATA, f'{film_id}-characters.json')
        if os.path.exists(char_path):
            with open(char_path, encoding='utf-8') as f:
                chars = json.load(f)
            if chars.get('noAudio'):
                chars['noAudio'] = False
                with open(char_path, 'w', encoding='utf-8', newline='') as f:
                    json.dump(chars, f, ensure_ascii=False, indent=2)
                    f.write('\n')
        imported.append((film_id, os.path.getsize(dest)))

    if imported:
        with open(audio_path, 'w', encoding='utf-8', newline='') as f:
            json.dump(audio, f, ensure_ascii=False, indent=2)
            f.write('\n')
    print(f'imported {len(imported)} / {len(TRACKS)}')
    for film_id, size in imported:
        print(f'  ok  {film_id}  {size / 1024:.0f} KB')
    if missing:
        print('missing:')
        for film_id in missing:
            print('  -', film_id)


if __name__ == '__main__':
    main()
