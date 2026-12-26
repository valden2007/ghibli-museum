# Главные треки для фонового плеера (14 фильмов не-Миядзаки)

Скачать по одному треку на фильм, MP3 128 kbps или выше, один файл на фильм.
Положить файлы в эту папку (`docs/audio/import/`) с именами из колонки «Имя файла».
После этого треки будут подключены как `main_track` к залам и плееру.

| № | Фильм | Трек | Исполнитель / композитор | Имя файла |
|---:|---|---|---|---|
| 01 | Могила светлячков (`grave-fireflies`) | **Home Sweet Home** | Amelita Galli-Curci / Michio Mamiya | `grave-fireflies.mp3` |
| 02 | Только вчера (`only-yesterday`) | **愛は花、君はその種子** / *Ai wa Hana, Kimi wa Sono Tane* | 都はるみ (Harumi Miyako) / Katz Hoshi | `only-yesterday.mp3` |
| 03 | Помпоко (`pom-poko`) | **いつでも誰かが** / *Itsudemo Dareka ga* | 上々颱風 (Shang Shang Typhoon) | `pom-poko.mp3` |
| 04 | Мои соседи Ямада (`yamadas`) | **ひとりぼっちはやめた** / *Hitoribocchi wa Yameta* | 矢野顕子 (Akiko Yano) | `yamadas.mp3` |
| 05 | Сказание о принцессе Кагуя (`kaguya`) | **いのちの記憶** / *When I Remember This Life* | 二階堂和美 (Kazumi Nikaido) / Joe Hisaishi | `kaguya.mp3` |
| 06 | Морские волны (`ocean-waves`) | **海になれたら** / *Umi ni Naretara* | 坂本洋子 (Yōko Sakamoto) / Shigeru Nagata | `ocean-waves.mp3` |
| 07 | Шёпот сердца (`whisper-of-the-heart`) | **Take Me Home, Country Roads (Theme Song)** | 本名陽子 (Yoko Honna) / Yuji Nomi | `whisper-of-the-heart.mp3` |
| 08 | Возвращение кота (`the-cat-returns`) | **風になる** / *Kaze ni Naru* | つじあやの (Ayano Tsuji) / Yuji Nomi | `the-cat-returns.mp3` |
| 09 | Сказания Земноморья (`tales-from-earthsea`) | **テルーの唄** / *Teru no Uta* | 手嶌葵 (Aoi Teshima) / Tamiya Terashima | `tales-from-earthsea.mp3` |
| 10 | Ариэтти из страны лилипутов (`arrietty`) | **Arrietty's Song** | Cécile Corbel | `arrietty.mp3` |
| 11 | Со склона Кокуррико (`poppy-hill`) | **さよならの夏 〜コクリコ坂から〜** / *Summer of Farewells - From Up on Poppy Hill* | 手嶌葵 (Aoi Teshima) / Satoshi Takebe | `poppy-hill.mp3` |
| 12 | Красная черепаха (`the-red-turtle`) | **The Red Turtle** (Main Title) | Laurent Perez del Mar | `the-red-turtle.mp3` |
| 13 | Воспоминания о Марни (`marnie`) | **Fine on the Outside** | Priscilla Ahn / Takatsugu Muramatsu | `marnie.mp3` |
| 14 | Ая и ведьма (`earwig`) | **Don't Disturb Me** | Sherina Munaf / Satoshi Takebe | `earwig.mp3` |

Если найдётся другой вариант главной темы — кладите с тем же именем файла, подпишем в `audio.json` по факту.

Когда файлы на месте, подключение одной командой из корня репозитория:

```bash
python tools/import-main-tracks.py
```
