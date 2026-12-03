# Handoff — Nausicaa place hall

## Деплой / почему сайт показывает старую версию

- Локальная ветка `design-v2` содержит все новые залы, но у неё нет upstream; remote `origin` имеет только `main`, и `main` отстаёт на 82 коммита (`8cc1e12`). GitHub Pages в проекте отдаёт `main/docs`, поэтому в браузере на сайте виден старый Мононоке. Локальный `http://127.0.0.1:8000/` показывает новую версию.
- Попытка `git push origin design-v2:main` не прошла: pack 582 МБ, соединение сбрасывается. Основной вес — `docs/tests` (≈470 МБ скриншотов) и история аудио/кадров. Нужен отдельный деплой-план: вынести `docs/tests` из публикуемого дерева/истории, либо пушить историю частями, либо включить Pages на отдельную ветку. Без этого пушить 82 коммита целиком нецелесообразно.

## Ф-9v2 — Ходячий замок, вариант 2: room-switcher, шаг 1

- Ярик выбрал вариант 2 «меняется всё, но мир один». Реализован **один** документ `film.html?id=howl`: `html[data-room=garden|city|war|void]`, `localStorage howl-room`, inline boot-gate до paint, `?room=` для проверки. Отдельных room-страниц/файлов/URL/навигаций/звуков/хроник нет; `player/*`, `film.js`, audio-core, `films.json.howl.characters/audio`, `audio.json`, `character-images.json` не тронуты.
- Своп комнаты меняет взгляд целиком: реальные кадры `worlds`/`heroes` по комнате, форма и материал рамы (garden arch, city casement, war taped/boarded, void portal), раскладка окон (garden 2×2, city 4×2, war 3 slats, void portal), doorlight в проёме, плашки/кайма, стена, акцент, мотив, поворот rotor. Навигация-колесо, шрифт, хроника, звук, трейлер, scroll-margin и DOM — одни.
- CLS-резерв: витрина — фиксированный слот (`contain: layout paint`), секция с min-height, `html[data-room] { scrollbar-gutter: stable }`, boot-gate применяет комнату до paint, hero-copy и footprint аудио зарезервированы. Замер: своп комнаты CLS **0** на 1440/1024/768/390; reload с сохранённой комнатой — 0 (390) / 0.0002–0.0006 (header), не room-swap. Переполнения нет (docW ≤ winW; gutter 15 px).
- Мобильный / 390: колесо = свёрнутая ручка сверху справа, панель «Комнаты замка» с 4 комнатами и 9 главами; выбор комнаты закрывает панель, своп идёт с CLS 0. Аудио-виджет ограничен `calc(100vw - 32px)` и получил min-height/ellipsis — это CSS-обёртка, не логика плеера (радио/трейлер — шаг 3).
- Проверка: 4 комнаты × 4 ширины, canvas 0, 0 локальных ≥400, консоль 0, остальные 7 залов целы; `data-theme`/`howl-theme` в Howl = 0. Скриншоты: `docs/tests/shots/howl-s1-{garden,city,war,void}-{1440,1024,768,390}-*.png` (hero/world/characters/themes/nav). CSS cache — `?v=20261203-howl21`.
- Вход после «шаг 1 ок»: шаг 2 — волна открытия двери (свет льётся/дверь отворяется CSS-волной на реальном кадре, один оборот, повтор = replay, reduced-motion конечный вид) + CSS-дым/угольки ambient 0 rAF IO-pause; шаг 3 — радио у камина + трейлер-drag (player-logic untouched, seek = dev-server 206); шаг 4 — тизер 4 + `howl-characters.json` (имена только из источника) + хроника boot-gate CLS=0; шаг 5 — финальная проверка ×4 комнаты, контраст, CLS, 404, вес. Докидка кадров = manual-drop 1:1. Шаги 2–5 не начаты.

## Ф-9 — Ходячий замок, шаг 1: каркас + карта + колесо-тема

- Шаг 1 выполнен как каркас + карта + рабочая theme-механика без волны-анимации/дыма/радио/трейлер-drag/хроники. Canvas-hero удалён кодом: `canvas/getContext/requestAnimationFrame` в `js/scenes/howl.js` = 0, на странице canvas 0; hero = реальный кадр замка.
- Итерация 1 по фидбеку Ярика «мир должен перестраиваться, а не только фон»: тема меняет **реальный кадр мира внутри витрин и hero**. `data/howl-stills.json` получил `worlds` (кадры для world/plot/inspiration/facts/themes) и `heroes`. Интерьерные комнаты сохраняют кадр. Один шаблон с `data-theme`.
- Итерация 2 по фидбеку «оранжевая только цвет, должен меняться дизайн, а места за дверью разные»: добавлены новые реальные кадры `city-roofs` (howl004), `war-street` (howl038), `void-stars` (howl044), `void-feathers` (howl040), `void-sky` (howl045); hero теперь показывает место двери: garden = замок, city = город, war = улица в дыму, void = звёздное поле. `worlds`: city = город/улица/крыши, war = дирижабли/улица, void = звёзды/крылья/край неба. Все кадры без крупных лиц.
- Итерация 3 по фидбеку «проверь фотки: где-то повторяются, где-то не подходят»: проведён аудит всех 4 тем по 9 секциям. Убраны повторы внутри темы (было: war — airships ×3 и street ×3; city — city ×3; void — stars ×2; garden — hero/plot один и тот же castle) и несоответствия (stars в «Фактах» garden, rooftops в «Вдохновении» city, airships в «Темах» war, яркие облака в void, город вместо мастерской в «Истории создания»). Новые реальные кадры: `green-valley` (howl009), `sunset-hill` (howl010), `sky-clouds` (howl035), `cloud-sea` (howl049), `void-comet` (howl043), `workshop` теперь реальный захламлённый ателье (howl019, без лица). Итог: **0 точных повторов файлов внутри каждой темы**; garden = замок/луг/город/долина/дирижабли/облака, city = город/крыши/улица/долина/дирижабли/облака, war = улица/дирижабли/город/закат/замок/облака, void = пустота/звёзды/крылья/край неба/замок/комета. Повторы между темами остались только у мета-кадров (airships, castle, sky/clouds, story town) и интерьеров — они перекрашиваются темой; дубликаты `war-bg`/`sky-flight`/`meadow` удалены.
- Итерация 4 по фидбеку «зачем приближать жёстко, давай полный кадр»: убраны крайние кропы-текстуры. `war-street` теперь **полный кадр** howl038 (Софи видна со спины, лица нет); `city world` — полная рыночная улица howl006, `city plot` — полный замок howl049; `void plot` — широкая комета вместо пера-кропа; `city-roofs` и `void-feathers` удалены, `void-stars` расширен. Там, где полный кадр содержит лицо Софи (звёздные 043/044/045), по-прежнему берётся максимально широкий кадр без лица — иначе нарушается запрет «лицо = не фон». В остальных секциях — полные кадры или широкие сцены, не жёсткие приближения. Итог: garden = castle / meadow / town / valley / airships / clouds; city = town / market / castle / valley / airships / cloud sea; war = full street / airships / town / sunset hill / castle / clouds; void = star void / star burst / comet / sky edge / airships / castle.
- Дизайн тем различается не только цветом: garden — арочное окно + лист на раме + скруглённая плашка; city — прямоугольное окно с сеткой и угловыми кронштейнами + «билетная» пунктирная плашка; war — окно, заклеенное полосами скотча + предупреждающая полоса на плашке + диагональная стена; void — скруглённый портал + звёздная кромка/двойное кольцо + точечная плашка. Стиль зала (iron-wall, сериф, glass-plate, колесо) остаётся общим; меняются форма окна, орнамент, кайма плашки и рисунок стены. Это CSS, без canvas/procedural location art.
- «Картинка на картинке» убрана: фон секции = CSS-стена (клёпка/панели), единственное фото — кадр мира в витрине; тематический soft-light поверх витрины удалён. Постер остаётся отдельным артефактом-врезкой.
- Переключение постепенное: rotor колеса начинает поворот сразу по клику (inline `--howl-turn`), тема коммитится через 260 мс, затем 0.9 с кроссфейд кадра hero/витрин и 0.9 с переход цвета/формы рамы, плашки, стены, акцента, мотива. При `prefers-reduced-motion` — мгновенный конечный вид.
- Палитра/материал ×4: garden — мох/медь; city — синяя сталь; war — ржавый терракота-дым (не алый); void — индиго/звёзды. Плашки — glass-plate alpha 0.68 + blur, текст на подложке, КИРПИЧ/overlap нет; на 1024 колесо отодвинуто от колонки, на ≤768 панель закрывается после выбора темы.
- Theme-механика: **ОДИН** шаблон, `html[data-theme=garden|city|war|void]` + `body[data-howl-theme]` для формы окна; переменные `--howl-accent`, `--howl-motif`, `--howl-tint`, `--howl-turn`, `--howl-image-filter`, `--howl-plate`, `--howl-frame`, `--howl-wall`, `--howl-light`, `--howl-frame-radius`, `--howl-plate-radius`, `--howl-plate-band`, `--howl-wall-extra`. Структура/позиции плашек/сетка/шрифт/навигация не двигаются: CLS при переключении = **0** (до/после, все 4 ширины). `localStorage howl-theme` + inline boot-gate до paint + `?theme=`.
- Колесо двери: 4 сектора = theme-controller (desktop, клик/Enter), хаб открывает «Комнаты замка» (9 глав), активная комната по IO; на ≤768 колесо сжато до 54 px сверху справа, тема — кнопками в панели. Не rail/pin/scroll-linked. Ротор — CSS `conic-gradient` + `transform: rotate(var(--howl-turn))`, без canvas/rAF.
- Данные не трогали: `films.json` howl — 5 персонажей, soundtrack 0; `audio.json` films.howl — 1 трек (`track_01.opus`); `player/*`, `film.js`, audio-core, characters/audio JSON diff пустой. Хроника/тизер и радио — шаг 4/3.
- Проверка: 1440/1024/768/390 ×4 темы — canvas 0, 9 глав, 8 витрин, 4 артефакта, постер в 01, ширина 390 без переполнения, 0 локальных ≥400, консоль 0, остальные 7 залов целы. Скриншоты: `docs/tests/shots/howl-s1-{garden,city,war,void}-{1440,1024,768,390}-*.png` (hero/world/characters/themes/nav). CSS cache — `?v=20261203-howl13`.
- Остаточный CLS первого paint (≈0.005–0.03) — от подстановки заголовка/языка на общей странице, не от theme-switch (delta 0); не чинил в этом раунде.
- Вход после «шаг 1 ок»: шаг 2 — волна-поворот колеса + смена цвета проёма на реальном кадре (reduced-motion = конечный вид) + CSS-дым/угольки ambient 0 rAF IO-pause; шаг 3 — радио у камина + трейлер-drag; шаг 4 — тизер 4 + `howl-characters.json` (имена из источника) + хроника boot-gate; шаг 5 — финальная проверка ×4 темы, контраст, CLS, 404, вес. Докидка PNG/кадров = замена manual-drop 1:1; мотивы/мини-игры отдельно.

## Ф-8 — Унесённые призраками, шаг 1: каркас + карта кадров

- Шаг 1 выполнен только как каркас: hero, витрины, стены, плашки, карта кадров, угловая навигация, артефакты-врезки. Момент-фонарь, CSS-пар/сажа, радио, трейлер-drag, тизер 4 и хроника **не начаты** — ждут живого подтверждения Ярика по шагу 1.
- Canvas-hero удалён кодом: `js/scenes/spirited-away.js` больше не рисует сцену; `canvas`/`getContext`/`requestAnimationFrame` в файле 0, на странице canvas 0. Hero = реальный кадр `bath-facade-bg.webp`, без процедурного силуэта под ним.
- Карта кадров: 8 фонов + постер из официальной галереи `ghibli.jp/works/chihiro/` — `chihiro011` (фасад ночью), `005` (красный мост), `007` (зал бани), `013` (котельная Камадзи), `044` (полный кадр дома Дзенибы), `008` (фонарный переулок), `043` (поезд над водой), `042` (полный кадр поезда с Тихиро и Безликим) + официальный постер. WebP 1280w, ≤250 КиБ; карта `data/spirited-away-stills.json`; нет безопасного кадра = manual-drop слот, сцена кодом не рисуется.
- Лицо-фон: **правило снято Яриком** после шага 1 — лица можно, но только реальные кадры/PNG; процедурные лица по-прежнему не рисуем. Текущие фоны остаются без крупных лиц (зал 03 — пустой зал; глава 08 — вагон; вдохновение — чайный стол), но это уже не запрет, а выбранная композиция. Безликий/Юбаба остаются врезками.
- Каркас: деревянные витрины-паспарту на сегментированной стене (`sa-wall`), glass-plate `width` по объёму текста в пределах витрины, инсет `clamp(18px,2.4vw,40px)`, без наложения плашек; `scroll-margin-top` = замер высоты sticky-nav на desktop/mobile. Навигация = угловой билет/ключ `湯` + панель «Этажи бани», активный этаж только классом по IO, без scroll-linked/pin; на 390 — свёрнутый бургер-билет, поднятый над `--hall-map-bottom` и аудио-виджетом.
- Адаптив: ≤980 витрины встают в поток (16:10, на 768 — 4:3), ≤768 — компактная мобильная навигация; переполнения 390 нет. Tablet-плашки коротких глав уже (480/360 px), чтобы не было мёртвого поля.
- Аудио = данные: в `data/audio.json` у `films.spirited-away` ровно **1 трек** (`track_01`, `is_main`). Код audio-core/player/film.js не менялся; расширение плейлиста — только добавлением в `audio.json`, не правкой JS. `film.js` diff пустой.
- Проверка: 1440/1024/768/390 — canvas 0, 8 витрин с real stills + постер, manual-drop 0, legacy-секций 0, 9 этажей, артефактов 5, ширина без переполнения, 0 локальных ≥400, консоль 0. Якоря встают под nav: 1440/1024 темы top 75 при nav 63; 390 top 84 при nav 72. CLS: 0.004 (1440) / 0.013 (1024, заголовок+глобальный header) / 0.016 (768, в основном глобальный `fap-widget`) / 0.0003 (390). `consistency.mjs --page place`: PASS `empty-visual`, `overlap-text`, `contrast`, `scroll-linked`, `pinned`, `webgl`, `assets`; ожидаемые place/rhythm/CTA/4-card FAIL не чинились по брифу. Реальные правки по отчёту: title overflow, kicker edge, hero fold, tablet plate widths; Yubaba оставлена cover-кропом (исходник 220×118 низкий, апскейл остаётся, но без пустых полей).
- Скриншоты шага 1: `docs/tests/shots/spirited-away-s1-*.png` (before/after hero/world/themes/trailer + 1440/1024/768/390 по главам и навигации).
- Вход после подтверждения: шаг 2/3 — момент-фонарь на реальном кадре, CSS-пар/сажа, радио/трейлер-drag; шаг 4 — тизер 4 + `data/spirited-away-characters.json` + хроника boot-gate; шаг 5 — финальная проверка 1440/1024/768/390, контраст, CLS, 404, вес. Докидка PNG/кадров Яриком по карте = замена manual-drop 1:1; мотивы/мини-игры Унесённых — отдельно.

## Ф-8a — Унесённые, шаг 2a: сажа-интерактив

- Шаг 1 подтверждён Яриком. Правило «лицо-фон запрещено» снято: реальные лица в кадрах разрешены; процедурные лица нет.
- В главе 04 «Работа в бане» на реальном кадре котельной добавлены 7 сажевых шариков (CSS, без canvas). Курсор разгоняет их в стороны, после ухода — мягкий возврат; клик/тап даёт один «пуф» и возврат. `touch-action: pan-y`, слушатель `pointermove` вешается только на `pointerenter`, снимается на `pointerleave`; rAF 0, canvas 0.
- `prefers-reduced-motion`: слой `.is-static`, указатель отключён, подсказка скрыта, шарики стоят на месте. Таймер пуфа чистится на unmount.
- Радио, момент-фонарь, пар, трейлер-drag, хроника и тизер 4 не начинались. После подтверждения шага 1 переподобраны два кадра: 05 — полный `044` (дом Дзенибы, лица разрешены), 08 — полный `042` (поезд с Тихиро и Безликим); отдельная врезка Безликого в 08 убрана, чтобы не дублировать. Проверка: 1440/390 — сажа видна, 7 шариков, 0 canvas, 390 без переполнения; размеры 22–28 px на desktop и компактный кластер на mobile. CSS cache — `?v=20261202-sa8`.
- Скриншоты: `docs/tests/shots/spirited-away-s1-1440-creation.png`, `spirited-away-s1-390-creation.png`, `spirited-away-s1-1440-soot.png`, `spirited-away-s1-390-soot.png`.

## Ф-8b — Унесённые, шаг 2b: трейлер, постер, поля текста

- Трейлер получил drag-resize как в остальных залах: CSS-обёртка 16:9, 4 угловые ручки только desktop, `localStorage` ключ `spirited-away-trailer-width`, дефолт 760 px (чтобы нижняя ручка не уходила под плавающее аудио), мобильный — fluid без ручек. `player/*`, `film.js` и audio-core не менялись.
- Постер убран из трейлера и перенесён в главу 01 «Мир фильма»: верхний правый угол витрины, 170–210 px, подпись внизу; на ≤980 скрыт, чтобы не загромождать мобильный.
- Поля текста увеличены: `--sa-plate-inset` `clamp(30px, 3.6vw, 66px)`, padding плашки `clamp(24px, 3.2vw, 38px)`, верх/низ секции `56/64px`; mobile 24 px, зазор витрина→плашка 24 px. Края самих плашек больше не липнут к рамке: снизу 44 px, сбоку ~52 px на 1440.
- «Факты»: плашка 520 px, кадр поезда смещён `object-position: center 66%`, чтобы состав был виден, а не только небо.
- Проверка: 1440/1024/768/390 — постер только в 01, в трейлере его нет; drag 760 → 612 px сохраняется в localStorage; ручки видны на ≥1000, скрыты на 768/390; 390 без переполнения; canvas 0, консоль 0. CSS cache — `?v=20261202-sa11`.
- Скриншоты: `spirited-away-s1-1440-trailer.png`, `...-trailer-resized.png`, `...-world.png`, `...-facts.png` и те же 1024/768/390.

## Ф-7 — Мононоке: вкладочная кульминация без унификации

- Архитектура: 9 вкладок сохранены как разделы, но постоянная полоса убрана — вкладки открываются из **уголка-«печати»** (кнопка M 01/09 внизу слева на desktop, сбоку справа на мобиле): панель «Листы зала» I–IX, активный лист, Esc/клик мимо, возврат фокуса. Это не rail, не pin и не новая диорама; скачок по листу = замер nav + 12 px. Старые `#act-2`, `#music`, `#gallery`, `#opinion`, `#sources` и `#film-lightbox` **удаляются из DOM** при монтировании (не только скрываются), их ссылки вырезаются из `#film-subnav`; плюс CSS-страховка `.film-section[hidden] { display:none !important }` на случай кэша.
- Композиция — как в севших залах: каждый лист = **реальный кадр в витрине-паспарту на стене**, а не full-bleed фон. Кадр лежит в `.mon-vitrine` (рамка 10 px, тонкий outline, скругление 3, тень), секция — матовая материальная стена с верхним/нижним рельсом, **без решётки** (сетка осталась только у трейлера). Glass-plate с текстом (alpha .68, blur, радиус 10, height:auto) не прижата к рамке: инсет `clamp(18px, 2.4vw, 42px)`, ширина 580 px (сюжет — 560, мир — 520; «История», «Вдохновение» — 400, «Темы» — 240 с компактными строками, чтобы плашка не заходила на лица). Плашки опущены в нижнюю часть кадра, чтобы **не закрывать лица** (Сан/Аситака, Сисигами, кабаны, Эбоси); «Факты» — сверху (лица кодама ниже), «Персонажи» — широкая по центру, «Сюжет» — внизу слева + момент внизу справа. Стороны чередуются; на ≤1250 сюжет сохраняет нижнюю плашку и момент сбоку, на ≤980 плашка встаёт под витриной. Без split-экспериментов, без буквиц, без гигантских заглавных. Шрифт заголовков/навигации — Palatino/Book Antiqua, тело — системный sans; малые фолио «ЛИСТ 01…09» и красная линейка остались.
- Персонажи: 4 скруглённые карточки (Сан, Аситака, Эбоси, Моро, радиус 10, портреты 5:7) + «Люди и боги →»; полный список — только в хронике. В «Музыке и создателях» — **Радио Иронтауна**: существующий compact `film-audio-player` (33 трека, один звук на страницу), без изменений audio-core.
- Кадры: 10 реальных stills официальной галереи (`mononoke023/010/043/014/012/026/024/034/049/002`), WebP 1280w, 30–69 КБ, карта `data/mononoke-stills.json`; фон героя = реальный лес кодама. Процедурный canvas-лес, рисованные духи и `curse-tendril` удалены (canvas 0). Нет кадра = manual-drop слот, сцена кодом не рисуется.
- Идентичность: изумрудно-тёмный лес + охра + кровь-красный + сталь + призрачно-белый; мох/кора/кузнечное железо/маска; Palatino + моно; клык/руда/маска/дерево-бог/кодама/дым; «святилище + журнал Иронтауна». Не зелень-дождь Тоторо и не бурый миазм Навсикаи.
- Этический замок: гнев/проклятие = тень, дым, цвет-намёк. Нет крупной крови/увечий как фона; кадр Нago не выводится; боевой кадр Иронтауна не используется.
- Момент: реальный кадр Сан, клик/Enter → одна CSS-волна «вдох леса», повтор = replay. Ambient: 6 контурных кодама без лиц, CSS-keyframes + IO pause, rAF 0, canvas 0, WebGL 0.
- Трейлер: лишний кадр убран; только существующий YouTube-плеер в CSS-обёртке 16:9 + dark still-фон. drag-ручки только desktop, localStorage, 390 fluid; `player/*`, `film.js`, audio-core не менялись; seek = среда без 206.
- Хроника: 7 профилей (Сан, Аситака, Эбоси, Моро, Шисигами, Дзиго, Наго), 5 PNG + 2 монограммы + fandom-источники, master-detail, boot-gate + scrollbar-gutter, CLS 0, EN 0 кириллицы, якорь 87 px при nav 63/57.
- Проверка: 1440/1024/768/390 — canvas 0, 9 листов, 8 витрин с реальными кадрами, manual-drop 0, legacy-секций 0, 4 карточки, хроника 7, ширина 390 без переполнения; все 9 якорей встают под nav. CLS зала 0.005 (1440) / 0.012 (390), хроника 0; поздний сдвиг темы снят preflight-загрузкой `css/films/mononoke.css?v=20261202-hall9` (cache-bust и в `film.js`).
- Осталось: PNG для Дзиго/Наго (сейчас монограммы), мотивы/мини-игры Мононоке — отдельными раундами; оставшиеся залы `films.json` — per-film по эталону, со своей картой сцен и этическими границами. Скриншоты: `docs/tests/shots/mononoke-*.png`.

## Навигация внутри залов — Тоторо и Порко

- Тоторо: «Тропа через лес» — бумажная карта с девятью пеньками (I–IX), горизонтальная на desktop и вертикальная на мобильном. Кнопка-указатель «тропа» слева внизу; активный пенёк — янтарный, в шапке панели строка «сейчас: …». Текущая глава ведётся одним IntersectionObserver, без rAF. Файлы: `js/scenes/totoro-trail.js`, `css/scene-totoro.css`.
- Порко: «Бортовой журнал» — кожаная панель с девятью листами 01–09 и короткими заметками; кнопка — латунный высотомер со стрелкой, которая поворачивается к текущей главе. Активный лист подсвечен, в шапке «лист: …». Файлы: `js/scenes/porco-log.js`, `css/scene-porco.css`.
- Оба: фиксированная кнопка слева внизу, панель над ней; на ≤760 кнопка поднимается над плавающим аудиоплеером по `--hall-map-bottom`, панель занимает ширину экрана. Esc/клик мимо закрывают и возвращают фокус на кнопку; клик по главе скроллит с учётом fixed-nav и пишет hash; reduced-motion отключает переходы; язык пересобирает подписи; rAF 0, canvas 0.
- Исправлен общий для этих залов offset: измеренная высота nav писалась в `documentElement`, но локальная переменная на `body` её перекрывала (scroll-margin оставался 69 px). Теперь пишется в `body`; на Porco 390 цель встаёт на 102 px при nav 94 px, на 1440 — 72/63 px.
- Проверка: Тоторо 9 остановок, панель 664×270 на 1440 и 355×506 на 390, переход на «Котобус» — top 77 при nav 64; Порко 9 листов, стрелка −70°…+70°, переход на «Тень» — top 102 при nav 94 (390) и 72 при nav 63 (1440); ошибок 0. Шесть статейных страниц (Мононоке, Унесённые, Хаул, Поньо, Ветер, Мальчик) пока остаются на общем `.film-subnav`.

## Навигация — «план музея» во всех 11 залах

- Новый общий слой `js/hall-map.js` + `css/hall-map.css`: билет «План музея · 04/11» с prev/next зала и модальный «План экспозиции» — кинолента из 11 кадров (год, римский номер, палитра фильма, перфорация), текущий зал помечен «вы здесь».
- План даёт обе навигации: переход между залами и главы текущего зала (для Тоторо/Порко и остальных, где своего toc не было). На страницах со старым `.film-subnav` главы берутся из него; на place-залах — из `.tot-chapter/.prc-chapter/...`, включая архив. На хронике главы скрыты, внизу — «К экспозиции».
- Клавиатура: Enter по билету, стрелки/Home/End внутри ленты, Esc и клик по фону закрывают, фокус возвращается на билет. Клик по текущему кадру закрывает план и возвращает к началу зала.
- Мобильный билет сжат до «план 04/11» и поднимается над плавающим аудиоплеером по его реальной высоте (`--hall-map-bottom`, ResizeObserver); конфликтов с `.kik-toc` (85), `.nau-radar-toggle` (90) и `.fap-widget` (60) нет.
- rAF 0, canvas 0, сторонних библиотек 0; reduced-motion отключает переходы и smooth-scroll. Язык берётся из `ghibli-lang`; RU/EN пересобирают билет и план.
- Проверка: 11 залов × 1440/390 — 11 кадров, 1 текущий, 7–10 глав, ширина без переполнения (кроме уже существующих 3 px Mononoke от `.curse-tendril--right`), ошибок 0. Хроники 1440/390 — план открывается, главы скрыты, «К экспозиции». CLS от плана = 0 (fixed + top-layer; фоновая 0.245 — существующий hero-shift).
- Файлы: `docs/css/hall-map.css`, `docs/js/hall-map.js`; подключение — `film.html`, `character.html`.

## Ф-5 — зал Порко Россо (пятая страница по эталону)

- `film.html?id=porco-rosso`: 8 глав на реальных кадрах официальной галереи (porco007/041/001/002/042/008/010/015), WebP 22–50 КБ, без процедурного арта; карта — `docs/data/porco-stills.json`; manual-drop слоты подключены.
- Идентичность: лазурь/охра/бордо/медь-кожа, узкий плакатный гротеск + моно, волна/прибор/очки; композиция «бортовой журнал». Не копия Кики/Тоторо/Лапуты/Навсики.
- Этический замок: глава «Тень» — атмосфера (тень над морем), без военной символики в кадрах/артефактах/коде.
- Момент: клик/Enter по реальному кадру кабины → волна + один крен артефакта + стрелка высотомера (4 положения), replay, reduced-motion = финал.
- Ambient: CSS-рябь на главе моря, пауза по IO, без rAF.
- Cockpit: радио с компактным джаз-плеером + трейлер 16:9 с drag-ручками (desktop-only, localStorage).
- Хроника: `porco-rosso-characters.json` — 6 профилей (Порко, Фио, Джина, Кёртис, Пикколо, пираты Мамма Айуто), 4 PNG + 2 монограммы; тема `--char-porco-rosso` + goggles-курсор; тизер 4 + «Люди и свинья →».
- Проверка: 8 глав, 6 кадров, 0 слотов, rAF 0, canvas 0, ширина 1425/1440 и 375/390; хроника 6 записей, якорь 87 px, ошибок нет.
- Скриншоты: `docs/tests/shots/porco-*.png`.

### Вход в Ф-6

Порко подтвердил эталон: реальные кадры + своя палитра, free не рисовал и не копировал Кики. Остальные залы — по той же схеме (галерея по slug, WebP, manual-drop, хроника из источника). Докидка PNG/кадров — 1:1 по `porco-stills.json`.

## Ф-4 — зал Кики (третья страница по эталону, проверка масштабируемости)

- Кики собран по эталону Тоторо/Навсикаи: реальные кадры официальной галереи (majo014/046/028/011/012/024/047/022/018), WebP 1280, 8–110 КБ; карта — `docs/data/kiki-stills.json`.
- Per-film идентичность: морская синь/терракота/крем/янтарь, черепица/камень/бумага, мотив марки и пунктирного маршрута, сериф + моноширинный, «витрины-открытки». Не копия Тоторо/Лапуты/Навсики.
- Главы: Корико → пекарня → первый полёт → ночь над морем → площадь/часы → доставка → люди и кот (тизер 4) → радио → журнал доставок.
- Тон: тёплые главы на glass-plate, ночная — text-shadow. Момент — метла: один клик, ветер + один жест артефакта + сдвиг точки маршрута, replay без накопления, reduced-motion = финальный кадр.
- Ambient — три CSS-чайки на главе Корико, пауза по IO, без rAF.
- Cockpit: радио с компактным плеером + трейлер 16:9 с drag-ручками (skip на ≤1000), второй интерфейс звука уже общий.
- Хроника: `data/kiki-characters.json` — 10 профилей (Кики, Дзидзи, Томбо, Осоно, Урсула, Фукуо, Мадам, Кокири, Окино, Джефф), 5 PNG + монограммы, тема `--char-kiki` + broom-курсор. В зале тизер 4 + «Люди и кот →».
- Проверка: `__kikiStats` — 8 глав, 4 тизера, 6 кадров, 0 manual-drop слотов, rAF 0, canvas 0; ширина 1425/1440; локальных 400 нет.
- Скриншоты: `docs/tests/shots/kiki-*.png`.

### Вход в Ф-5

Кики доказала масштабируемость: эталон + карта кадров работают без процедурного арта → остальные залы по той же схеме (кадры из официальной галереи по slug, WebP, manual-drop при отсутствии). Докидка PNG и замена кадров — 1:1 по `kiki-stills.json`.

## Ф-3 — Тоторо переведён с нарисованных сцен на реальные кадры

- `AGENTS.md`: новый замок «Фон зала = реальный кадр» для всех 11 залов: процедурный CSS/SVG-фон/рисунок локации = 0, нет кадра = manual-drop слот с подписью, ambient = CSS-keyframes, момент = клик по реальному артефакту.
- Все нарисованные сцены Тоторо удалены (домик/яйца/треугольник-тропа/нарисованная капля): `grep` по `tot-house|tot-ridge|tot-sky|tot-field|tot-shelter|tot-puddle|tot-camphor-tree|tot-acorn|tot-trunks|tot-pathway|tot-spirit|tot-soot|tot-leaves|tot-road|tot-window|tot-branch|tot-letter` = 0.
- Фоны глав = реальные кадры официальной галереи Studio Ghibli (ghibli.jp/works/totoro), сжаты в WebP 1280w, 38–83 КБ: village=001, stop=035, camphor=020, forest=018, catbus=041, hospital=047. Карта и источники: `docs/data/totoro-stills.json`.
- Артефакт момента = кроп реального кадра (totoro036) `stop-totoro-artifact.webp`; капля = SVG-контур, не «яйцо». Клик/Enter → одна волна: дождь (CSS) громче + один жест артефакта; replay без накопления; reduced-motion = мгновенный кадр.
- Котобус сохранён как ОДИН ambient: тёмный CSS-силуэт поверх реального кадра поля, `@keyframes` translateX, без rAF, один проход по IO-классу.
- Manual-drop: у каждой главы `<img data-tot-frame>` + скрытый слот «кадр: [сцена] — manual drop · путь»; при `error` картинка убирается и слот показывается. Докидка файла по имени в `docs/img/scenes/totoro/` включает кадр без правок кода.
- Текст поверх пёстрых кадров: glass 0.55 + левый скрим, колонка ≤62ch; хроника/тизер/кабинет/архив не менялись по структуре.

### Verification (Ф-3)

- `__totoroStats`: stills 6/6, manual-drop слотов 0, rAF 0, ambient 0, events 0, canvas 0, тизер 4, «Остальных» 0.
- Ширина: 1425/1440 и 375/390 (переполнения нет); консоль 0 кроме ожидаемого YouTube IFrame timeout в headless без VPN.
- Вес: зал `1 004 363` Б (< 1 МиБ), хроника `225 641` Б.
- `consistency.mjs --page place` (1440/768/390): реальные замки чистые; остались place-эвристики (no-visual на текстовых секциях, empty hero, spill декоративного сигила, cut-text h3 триптиха, collide с фикс-плеером) — по whitelist не чиним; контраст подписи радио исправлен на cream.
- Скриншоты: `docs/tests/shots/totoro-rework-*.png` (до/после по главам, 1440/390); отчёт: `docs/tests/consistency-totoro-rework/report.json`.

### Вход в Ф-4

Замок «реальный кадр, не рисуй» действует для остальных 8 залов: искать кадры по карте сцен (`docs/data/<film>-stills.json`), иначе manual-drop слот. Ярику: докидка PNG-персонажей Тоторо и замена кадров по map = 1:1 без правок кода. Мотивы/мини-игры — отдельно.

## Ф-2 — зал Тоторо + хроника по place-эталону

- Branch: `design-v2`; это текущий коммит. База — `6702662` (хроника = обязательный слой, дубли убраны).
- Зал `film.html?id=totoro` пересобран из generic-canvas в place-маршрут: `totoro-route` + `css/scene-totoro.css` + `js/scenes/totoro.js`; hero с CTA «Войти в лето», 8 глав + архив, `hall-wall`-полосы, glass-плакетки, паспарту.
- Главы: деревня (холмы/дом/поле) → дождь на остановке → камфорное дерево → лес духов → котобус → письмо маме → люди и духи (тизер) → тихая радиостанция (cockpit) → полевые заметки (архив).
- Фирменный момент: ОДИН клик по капле `[data-tot-drop]` → одна CSS-волна (дождь усиливается, PNG-Тоторо делает один жест), повторный клик = replay, `activeEvents` 1→0; reduced-motion = мгновенный финальный кадр; rAF-циклов 0, ambient 0.
- Дискретный маршрут: без rail/pin/scroll-linked; котобус проезжает один раз по IO-классу `is-crossing`; архив статичный (без reveal-on-scroll).
- Cockpit: радио-плакетка (CSS-приёмник) + экран трейлера 16:9 с drag-ручками (desktop-only, `localStorage`, pointer-слушатели только во время drag, `pointer-events:none` на экране при drag); на ≤900 стек, ручки скрыты, fluid 100%. Player/YT/audio-js не тронуты.
- Per-film идентичность: зелёный/кремовый/дерево/дождь, курсор-жёлудь (`img/icons/acorn.svg`), без латуни Лапуты и спор Навсикаи.
- Хроника `character.html?id=totoro`: `data/totoro-characters.json` (10 профилей: Сацуки, Мэй, Тоторо, Котобус, Отец, Мать, Бабушка, Канта, Малый и Средний Тоторо), 5 PNG + 5 монограмм; тема `--char-totoro` + acorn-курсор/сигил; ссылка из зала «Люди и духи Тоторо →» ведёт на первый профиль, `87px` под nav.
- Общий код хроники: добавлен монограмм-фолбэк для профилей без PNG (раньше получался запрос `/undefined`); `boot-gate` + `scrollbar-gutter` закреплены в AGENTS.md.

### Verification

- Зал 1440/768/390: `scrollWidth == viewport`, консоль 0 (кроме наблюдаемого view-transition abort на dev), canvas 0, WebGL/THREE 0, `__totoroStats`: rAF 0, ambient 0, events 0, каналов 8, тизер 4, кнопок «Остальные» 0.
- Момент: on → `activeEvents 1` + `aria-pressed=true`, off через 1.3с → 0; повторный клик = 1 волна (без накопления).
- Cockpit: 710 → 557 px drag, `localStorage=557`, после reload 557, aspect 0.563 (16:9); на 390 ручек нет, ширина 346.
- Хроника 1440/768/390: 10 профилей, CLS 0, контраст 13.97/9.41, canvas 0, `scrollWidth ≤ viewport`, смена профиля 87px под nav; EN без кириллицы (0).
- Вес: зал `637001` Б, хроника `225641` Б (< 1 МБ).
- `consistency.mjs --page place --widths 1440,768,390`: реальные замки PASS (spill/off-viewport/cut-text/contrast/scroll-linked/pinned/webgl на хронике — 0). Остались эвристики place-аудита (hero-fill, section-height/air, one-section, no-visual на текстовых карточках, tilt-сигил, cut-text на h3 триптиха, spill арт-слоёв, collide с фикс-плеером) — по whitelist не чиним. Отчёты: `docs/tests/consistency-totoro-{hall,chronicle}/report.json`.
- Скриншоты: `docs/tests/shots/totoro-f2-*.png` (hero, village, rain, camphor, forest, catbus, hospital, people, cockpit, archive, moment, chronicle 1440/768/390, monogram, EN).

### Ф-2 commit scope

Stage only `AGENTS.md`, `HANDOFF.md`, `docs/film.html`, `docs/js/scenes/totoro.js`, `docs/css/scene-totoro.css`, `docs/css/character-chronicle.css`, `docs/js/character-chronicle.js`, `docs/data/totoro-characters.json`, `docs/img/icons/acorn.svg`, `docs/img/scenes/portraits/totoro/*.png`, `docs/tests/shots/totoro-f2-*.png`, `docs/tests/consistency-totoro-*/report.json`. `film.js`, player/audio/js-ядро, films.json/timeline/history, Навсикая/Лапута/Мононоке — не трогать. Не пушить.

### Вход в Ф-3

Следующий зал (Кики) тем же шаблоном: `data/kiki-characters.json` (или сразу 10 профилей) + палитра `--char-kiki` + главы/тизер/хроника. PNG-докидка Тоторо от Ярика по fandom-списку = замена монограмм 1:1 (Мать, Бабушка, Канта, Малый/Средний Тоторо). Мотивы/мини-игры Тоторо — отдельным раундом. `@view-transition` проверить на GitHub Pages при пуше.

## Ф-1 — хроника закреплена как обязательный слой, дубли в залах убраны

- Branch: `design-v2`; this is the current commit. База — цепочка Лапуты + севшая хроника `character.html`.
- `AGENTS.md`: добавлен раздел «Хроника персонажей — обязательный слой place-эталона» (master-detail, адаптив 768/390, все gre-замки эталона, per-film палитры, конвейер). Пункт place-эталона про персонажей переписан: в зале только тизер 2–4 + ссылка. Фраза «страница уже не нужна» разрешена явно: не нужна глава-список внутри зала, `character.html` нужна всегда.
- Зал Навсикаи: 12 карточек с «Остальные» → тизер 4 главных (Навсикая, Асбел, Кушана, Юпа) + «Люди долины →». Secondary-карточки, кнопка и её CSS/JS удалены.
- Зал Лапуты: 10 карточек с «Остальные» → тизер 4 главных (Пазу, Шита, Муска, Дола) + «Весь экипаж →». То же удаление secondary-слоя.
- Обе ссылки ведут сразу на первый профиль: `character.html?id=<film>&character=<id>#<id>`; профиль встаёт `87px` под fixed-nav (nav 63 desktop / 57 mobile).
- `character.html`: master-detail сохранён; на ≤768 плакетка = портрет+имя в первой строке, текст во всю ширину ниже. CLS = 0 за счёт boot-gate (данные рендерятся до показа) и `scrollbar-gutter: stable`; nav-высота для layout статична (`--char-nav-space`), измеренная — только для scroll-margin.
- Конвейер: у всех 11 фильмов есть `films.json.<film>.characters` (4–12), `character-images.json` (73 PNG, пропусков нет) и палитра `--char-*` в `character-chronicle.css`. Мононоке: вкладки не тронуты, хроника обязательна по AGENTS, реализация — в конвейере.

### Verification

- Хроника 1440/768/390 на обоих фильмах: 12/18 профилей, `scrollWidth ≤ viewport`, CLS 0, rAF 0, canvas 0, WebGL/THREE 0, консоль 0, контраст paper 13.38–14.42 / muted 8.99–9.81.
- Залы 1440/390: ровно 4 карточки, 0 кнопок «Остальные», 0 secondary, `__*Stats`: rAF 1, ambient 0, events 0, canvas 0; трейлер-ручки (4), аудио-виджет и ширина целы; консоль 0.
- Вес хроники: Лапута `389116` Б, Навсикая `177599` Б (< 1 МБ).
- Известное и не чинилось: pageerror `Transition was aborted because of invalid state. ViewTransition opt-in disabled` при уходе с `film.html` — предсуществующее поведение `@view-transition { navigation: auto }` в `film.html` (воспроизводится и на ссылке в `index.html`), вне этого раунда.
- `@view-transition { navigation: auto }` = наблюдаемое только на dev-сервере (pageerror Transition aborted), НЕ регресс и НЕ чинить вслепую: это плавные переходы между залами, ценные для музея. Проверить на GitHub Pages при пуше; если ошибка остаётся и мешает продакшену — чинить по факту, не отключать заранее. Урок слоя «среда/сеть/код» — как перемотка-206 и VPN-youtube.
- Скрин-пары: `docs/tests/shots/nausicaa-laputa-chronicle-fix-{before,after}-*-hall-{1440,390}.png`, `…-character-{film}-{1440,768,390}.png`, `…-landing-*.png`.

### Ф-1 commit scope

Stage only `AGENTS.md`, `HANDOFF.md`, `docs/character.html`, `docs/css/character-chronicle.css`, `docs/css/scene-{nausicaa,laputa}.css`, `docs/js/character-chronicle.js`, `docs/js/scenes/{nausicaa,laputa}.js`, `docs/film.html` и `docs/tests/shots/nausicaa-laputa-chronicle-fix-*.png`. Звук-ядро, `player/*`, `films.json`, `character-images.json`, вкладочная Мононоке и прочие залы — не трогать. Не пушить.

### Вход в Ф-2: `data/totoro-characters.json` + палитра `--char-*` (уже есть `totoro`) + тизер 2–4 с ссылкой на `character.html?id=totoro`. Далее остальные залы тем же шаблоном: профиль + палитра + хроника. Мотивы/мини-игры — отдельными раундами.

## Chronicle Round 7 — halls dressed as film rooms

- Branch: `design-v2`; this is the current commit.
- The chronicle now reads as a room of the museum, not a document: a film sign (kicker with title and year), a faint film sigil, a wall band (`character-wall`) above and below the exhibits, framed profile plates and a numbered wall directory.
- Every film has its own palette block in `character-chronicle.css` (`--char-*` tokens only): Laputa dark teal/brass with the crystal cursor, Nausicaa forest green/ivory with the leaf cursor, plus ready token sets for Totoro, Kiki, Porco Rosso, Mononoke, Spirited Away, Howl, Ponyo, The Wind Rises and The Boy and the Heron.
- The default (unknown world) palette is neutral, so a hall without data or tokens still renders correctly.
- `character.html?id=<film>` without a character now opens on the film sign with the first profile selected instead of jumping past the intro; index clicks and deep links still write `&character=…#…` and land `87px` below the fixed nav.
- Desktop directory is short-height safe: it scrolls inside `calc(100dvh - nav - 84px)` so 18 Laputa names stay reachable at 720px.
- Mobile profile plates: portrait + name/role on the first row, description and actions full width below (`grid-template-areas`), so text lines are no longer squeezed into ~200px.
- Meta files gained a `kicker` (film title + year) in RU/EN.

### Verification

- 1440/390 for both films: no horizontal overflow (`scrollWidth == viewport`), no console errors, no failed requests.
- Deep link: selected profile top `87px` (nav 57/63px + gap) on both widths; EN ledger 0 Cyrillic; directory reachable at 720px height.
- Contrast on plates: paper `13.38:1` / muted `8.99:1` (Laputa), `14.42:1` / `9.81:1` (Nausicaa).
- Weight: Laputa chronicle `387622` bytes, Nausicaa `176105` bytes, both below 1 MB.
- Evidence: `docs/tests/shots/character-{laputa,nausicaa}-r7-{1440,390}.png`, `…-r7-top-{1440,390}.png`, `character-nausicaa-r7-top-en-390.png`, `…-r7-foot-1440.png`, `character-laputa-r7-short-1440.png`.

### Round 7 commit scope

Stage only `HANDOFF.md`, `docs/character.html`, `docs/css/character-chronicle.css`, `docs/js/character-chronicle.js`, `docs/data/{laputa,nausicaa}-characters.json` and `docs/tests/shots/character-*-r7-*.png`. Player/audio/films data and unrelated dirty files stay unstaged. Do not push.

## Chronicle Round — shared character codex, Nausicaa added

- Branch: `design-v2`; this is the current commit.
- The character page is now generic: `character.html?id=<film>&character=<id>#<id>` loads `data/<film>-characters.json`, applies the film’s own palette and keeps the selected profile anchored below the fixed nav.
- Laputa chronicle is no longer white: it uses the hall’s dark teal, brass rules and warm paper text.
- Nausicaa chronicle uses a separate forest-green/ivory theme, leaf cursor and the same reading structure.
- Nausicaa has a new `docs/data/nausicaa-characters.json` with 12 authored RU/EN profiles: Nausicaä, Asbel, Kushana, Yupa, Ohmu, Kurotowa, Mito, Jihl, Lastelle, Teto, Vai Emperor and Oh-baba.
- Nausicaa People figures are now links; each card has “Подробнее”, and the People chapter has a “Вся хроника” link.
- Old Laputa-only chronicle CSS/JS were replaced by `character-chronicle.css` and `character-chronicle.js`; the same path will serve future halls once their data/meta files exist.

### Verification

- Laputa chronicle: 18 profiles, selected Muska anchor at ~`93px` below nav at 1440/390, EN ledger 0 Cyrillic, width 390/1440.
- Nausicaa chronicle: 12 profiles, selected Asbel anchor at ~`93px`, EN ledger 0 Cyrillic, width 390/1440.
- Click from Nausicaa hall card opens `character.html?id=nausicaa&character=nausicaa#nausicaa` with the selected profile.
- Character weight: Laputa `377580` bytes, Nausicaa `165649` bytes, both below 1 MB.
- No console errors or local HTTP failures in the chronicle tests.
- Evidence: `docs/tests/shots/character-laputa-r6-1440.png`, `character-laputa-r6-390.png`, `character-nausicaa-r6-1440.png`, `character-nausicaa-r6-390.png`, `character-nausicaa-hall-r6-1440.png`.

### Chronicle commit scope

Stage only:

- `HANDOFF.md`, `docs/character.html`
- `docs/css/character-chronicle.css`, deleted `docs/css/scene-laputa-characters.css`
- `docs/js/character-chronicle.js`, deleted `docs/js/laputa-characters.js`
- `docs/data/laputa-characters.json`, `docs/data/nausicaa-characters.json`
- `docs/film.html`, `docs/css/scene-nausicaa.css`, `docs/js/scenes/nausicaa.js`
- `docs/tests/shots/character-*-r6-*.png`

Do not push. Leave unrelated working-tree changes unstaged.

## Laputa Round 5 — roots frame and non-invasive reveal

- Branch: `design-v2`; Round 5 is the current commit.
- The tower’s second photo now uses a true floating-island roots frame (`laputa-roots.webp`, Fandom source recorded in `docs/data/scenes.json`). The previous wide roots still is kept separately as `laputa-roots-wide.webp` for the crew background.
- The flower no longer blooms over the characters. Crystal activation now keeps the two photographs intact, brightens them, reveals a separate star-seal in the empty lower zone, and shows “Память камня просыпается.”
- No robot cutout, no face-adjacent effect, no extra ambient animation.
- Flight chart, cockpit fill/resize/theater, dark archive and Laputa-only roster from Round 4 remain unchanged.

### Verification

- Film smoke at 1440/768/390: CLS `0`, console errors `0`, page width equals viewport.
- Runtime locks: `rAF=1`, ambient rAF `0`, active events return to `0` after awakening; camera/text/figure rails `0`, scroll-linked transforms `0`, canvas/WebGL `0`.
- Tower photos/log intersection `0`; seal appears in the empty lower zone, not over faces or captions.
- Film page weight: `905027` bytes raw / `510555` bytes gzip, below 1 MB.
- Character chronicle: `375867` bytes, 18 Laputa-only profiles.
- Real taste locks remain PASS, including `spill`, `contrast`, `text-contrast`, `photo-upscale`, `overlap-text` and `empty-visual`.
- Evidence: `docs/tests/shots/laputa-r5-*.png`.

### Round 5 commit scope

Stage only:

- `HANDOFF.md`
- `docs/film.html`, `docs/css/scene-laputa.css`, `docs/js/scenes/laputa.js`
- `docs/data/scenes.json`, `docs/img/scenes/laputa/CREDITS.md`
- `docs/img/scenes/laputa-roots.webp`, `docs/img/scenes/laputa-roots-wide.webp`
- `docs/tests/shots/laputa-r5-*.png`

Do not push. Leave unrelated working-tree changes unstaged.

## Laputa Round 4 — map navigation, tower reveal, functional cockpit

- Branch: `design-v2`; Round 4 is the current commit.
- Restored the old map-navigation idea as a polished fixed flight chart: crystal toggle, dark teal panel, brass route drawing, explicit numbered waypoint list and backing shade. No bright white labels, no floating chapter bar.
- Tower no longer uses a cutout robot or a full-bleed castle background. It now shows two framed photographs — the robot/children tree scene and the roots of Laputa — over a dark teal mechanism ground. Crystal activation brightens the photographs, blooms a flower over the tree image and reveals the line “Память камня просыпается.”
- Cockpit background is now the cloud frame. The iframe fills the full screen after removing the inherited `max-width:62ch` constraint. Default width is `880px`; resize range is `320px…bay width`, with four-corner drag and persisted width.
- Fullscreen is a guaranteed CSS theater mode rather than a browser-permission API: fixed viewport stage, 16:9 kept, header/chart/audio hidden, Escape or the same button exits.
- Field archive is back in the room palette: dark teal ground, brass rules, warm parchment text; no white/bright panel.
- Added `laputa-tower-tree.webp` from the Ghibli Wiki; removed now-unused `laputa-castle.webp` and `laputa-airship.webp`.
- Current roster remains Laputa-only: **10 PNG characters in the film strip / 18 profiles in the chronicle**.

### Verification

- Film smoke at 1440/768/390: CLS `0`, console errors `0`, page width equals viewport.
- Runtime locks: `rAF=1`, ambient rAF `0`, active events `0` at rest / `1` during awakening; camera/text/figure rails `0`, scroll-linked transforms `0`, canvas/WebGL `0`.
- Flight chart: opens/closes by crystal button, Escape and shade; active waypoint follows the chapter; panel remains within 390 viewport.
- Tower: photo/log intersection `0`; crystal replay reveals flower and whisper; no robot cutout in the hall.
- Cockpit: screen and internal film section both fill `878px` of the `880px` screen at 1440; drag changed `880→983px`, kept `16:9`, stored width and iframe identity. Theater mode filled `1440×900`, kept a `1440×810` 16:9 screen, set `aria-pressed=true`, and Escape restored the page.
- Pixel contrast after final pass: minimum `4.86:1`; archive remains ≥`7.9:1` at the tested sizes.
- Real taste locks PASS: `empty-visual`, `spill`, `overlap-text`, `cut-text`, `contrast`, `text-contrast`, `button-contrast`, `card-layout`, `empty-area`, `tap-size` and `photo-upscale`. The open chart intentionally covers text like any modal map.
- Film page weight: `891339` bytes raw / `496687` bytes gzip, below 1 MB.
- Character chronicle with all 18 portraits eager: `375867` bytes, below 1 MB.
- Evidence: `docs/tests/shots/laputa-r4-*.png`.

### Round 4 commit scope

Stage only:

- `HANDOFF.md`
- `docs/film.html`, `docs/css/scene-laputa.css`, `docs/js/scenes/laputa.js`
- `docs/data/scenes.json`
- `docs/img/scenes/laputa-tower-tree.webp`
- `docs/img/scenes/laputa/CREDITS.md`
- deleted `docs/img/scenes/laputa-castle.webp` and `laputa-airship.webp`
- `docs/tests/shots/laputa-r4-*.png`

Do not push. Leave unrelated working-tree changes unstaged.

## Laputa Round 3 — regression repair

- Branch: `design-v2`; Round 3 is the current commit.
- Scope: only the regressions reported from the Round 2 screenshots. No new motif or mini-game work.
- Hero is back to the Round 1 cloud frame and sans-serif title; the castle close-up was removed.
- The garden is quiet again. The robot cutout now lives in the tower as a separate artifact slot, below the journal on mobile and at the lower-right on desktop. The crystal still drives the same single awakening timeline.
- Tower and crew no longer share a background: tower uses the castle wide frame, crew uses the roots frame.
- Cockpit background is now the Goliath airship frame; the giant Pazu close-up was removed. Radio/trailer/fullscreen/resize behavior is unchanged.
- The floating map overlay was removed completely. A quiet chapter bar now links Sky → Island → Garden → Tower → Airship → Archive, with a crystal sigil, muted brass labels and an IntersectionObserver active state. No modal map, bright white route labels, rAF, pin or scrub.
- Canon audit found that `Kurotowa` and `Mito` on the Ghibli Wiki pages used in Round 2 are Nausicaä characters, not Laputa characters. Both entries and PNGs were removed from the Laputa roster/manifest. Current state: **10 PNG characters in the film strip / 18 profiles in the chronicle**.
- Character chronicle still anchors on the selected profile and keeps previous/next navigation.

### Verification

- Film smoke at 1440/768/390: CLS `0`, console errors `0`, local HTTP ≥400 `0`, page width equals viewport.
- Runtime locks: `rAF=1`, ambient rAF `0`, active events `0` at rest / `1` during awakening; camera/text/figure rails `0`, scroll-linked transforms `0`, canvas/WebGL `0`.
- Crew lock: `10 PNG / 0 monograms`; `4` visible collapsed / `10` expanded.
- Character lock: `18` Laputa-only profiles; selected Muska/Pazu anchors land below the measured nav at 1440 and 390; EN ledger has zero Cyrillic.
- Audio lock remains `track_02`, 23 tracks, one `Audio`, `preload="none"`.
- Cockpit lock remains `960×540` default at 1440, four-corner `468→539px` resize, `16:9`, iframe identity/src, CLS `0`, reload persistence and fullscreen `aria-pressed`.
- Real taste locks PASS: `empty-visual`, `spill`, `overlap-text`, `cut-text`, `contrast`, `text-contrast`, `button-contrast`, `card-layout`, `empty-area`, `tap-size`, `photo-upscale` and `nav-covers`.
- `layout/check.mjs` passes the film page at 1440/1024/768/390.
- Film page weight: `992342` bytes raw / `604225` bytes gzip, below 1 MB.
- Character chronicle with all 18 portraits eager: `375867` bytes, below 1 MB.
- Evidence: `docs/tests/shots/laputa-r3-*.png`.

### Round 3 commit scope

Stage only:

- `HANDOFF.md`
- `docs/film.html`, `docs/css/scene-laputa.css`, `docs/js/scenes/laputa.js`
- `docs/data/laputa-characters.json`, `docs/data/character-images.json`, `docs/data/scenes.json`
- `docs/img/scenes/laputa-castle.webp`, `laputa-garden.webp`, `laputa-airship.webp`
- deleted `docs/img/scenes/portraits/laputa/kurotowa.png` and `mito.png`
- `docs/tests/shots/laputa-r3-*.png`

Do not push. Leave unrelated working-tree changes unstaged.

## Laputa Round 2 — ancient flight chronicle

- Branch: `design-v2`; Round 2 is the current commit.
- Page: `film.html?id=laputa`.
- Hidden character page: `character.html?id=laputa&character=<id>#<id>`.
- Direction: an ancient expedition chronicle, not a generic dark dashboard. Castle/roots/garden/airship stills, serif editorial headings, day-log entries, crystal wayfinding and a parchment archive carry the mood. The floating compass was replaced by the Laputa crystal sigil.
- The scene keeps the Round 1 diorama/hall-wall grammar, one awakening moment, discrete route marker and protected player/audio integration.

### Round 2 changes

- Added five local reference frames: `laputa-castle.webp`, `laputa-island.webp`, `laputa-roots.webp`, `laputa-garden.webp`, `laputa-airship.webp`. Exact provenance is in `docs/data/scenes.json` and `docs/img/scenes/laputa/CREDITS.md`.
- Removed the white matte from `robot-cutout.png` and re-quantized the transparent PNG; no procedural face or replacement anatomy was introduced.
- Expanded the film strip to 12 real PNG characters: Pazu, Sheeta, Muska, Dola, General Muoro, Kurotowa, Mito, Uncle Pom, Duffi, Okami, Louis and Charles. Every slot links to its chronicle entry.
- Added `docs/data/laputa-characters.json` with 20 authored RU/EN profiles: the 12 above plus Henri, Madge, Pazu’s father, Sheeta’s grandmother, Motro, the ancient train operator, the fox squirrel and the garden robot.
- Added `docs/character.html`, `docs/css/scene-laputa-characters.css` and `docs/js/laputa-characters.js`. The page is a vertical field chronicle with a sticky index, previous/next links, RU/EN switching and instant anchoring on the selected character. Other entries remain above and below.
- Cockpit now uses a small journal note at top-left, compact radio at top-right and a large trailer below. Default desktop width is `960px`, handles can grow to the bay width, and a visible Fullscreen button preserves 16:9. Mobile keeps the fluid stack and hides resize handles.
- The glass-plate opacity was raised to `0.72` after pixel measurement; art remains visible through it. Archive and character pages use a quiet parchment ground with dark ink.

### Verification

- Film smoke at 1440/768/390: CLS `0`, console errors `0`, local HTTP ≥400 `0`, page width equals viewport.
- Runtime locks: `rAF=1`, ambient rAF `0`, active events `0` at rest / `1` during awakening; camera/text/figure rails `0`, scroll-linked transforms `0`, canvas/WebGL `0`.
- Pixel contrast after the final pass: minimum `4.97:1` across hero, vitrines and archive at 1440/768/390; robot/journal intersection `0`.
- Cockpit: default `960×540` at 1440, fluid `627px` at 768 and `308px` at 390. Four corners independently resize `468→539px`, keep 16:9, keep iframe identity/src and CLS `0`; reload restores the chosen width. Fullscreen enters/exits with `aria-pressed` and keeps 16:9.
- Audio lock: `track_02`, 23 tracks, one `Audio`, `preload="none"`, playback advances, drawer and collapsed widget remain intact.
- Audio block hash remains `4aafa9e34d53a81d1b6b053cf30af9d86905f2f4cd6ba2877fe13c6dd48e0a24` (`11421` bytes), identical to Round 1 `HEAD`.
- Crew lock: `12 PNG / 0 monograms` in the film strip; `4` visible collapsed / `12` expanded. Character chronicle renders `20` profiles and opens Muska/Pazu anchors below the measured fixed nav at 1440 and 390.
- Character RU/EN check: zero Cyrillic in the EN ledger; width remains 390. Character body ink `#233536` on parchment measures `9.60:1`.
- `layout/check.mjs` passes the film page at 1440/1024/768/390. The character document intentionally uses book margins rather than the generic landing-page grid; its browser checks show no overflow.
- Taste film pass: `empty-visual`, `spill`, `overlap-text`, `cut-text`, `contrast`, `text-contrast`, `button-contrast`, `card-layout`, `empty-area`, `tap-size` and `photo-upscale` PASS. Remaining reports are expected place/document artifacts: once-only IO reveals, intentional crystal-map coverage, required portrait captions, tilted archive motifs and inherited film-section typography.
- Evidence: `docs/tests/shots/laputa-r2-*.png`.

### Weight

- Film page, fully expanded crew and drawer: `977416` bytes raw / `581563` bytes gzip, below 1 MB.
- Character chronicle with all 20 portraits eager: `408565` bytes, below 1 MB.

### Next round

1. Keep the 20-profile chronicle as the single source for future portrait replacement; do not return to monograms unless an image is genuinely missing.
2. Any Laputa mini-game or new motif remains a separate round.
3. Do not restore the compass HUD, camera rail, poster mode, Nausicaä radar/spores or procedural faces.
4. Keep `player/*.js`, `film.js`, `audio*.js`, `audio-manager.js`, `audio.json`, consent/drawer and protected film data out of the diff.

### Round 2 commit scope

Stage only:

- `HANDOFF.md`
- `docs/film.html`, `docs/character.html`
- `docs/css/scene-laputa.css`, `docs/css/scene-laputa-characters.css`
- `docs/js/scenes/laputa.js`, `docs/js/laputa-characters.js`
- `docs/data/laputa-characters.json`, `docs/data/character-images.json`, `docs/data/scenes.json`
- `docs/img/scenes/laputa-castle.webp`, `laputa-island.webp`, `laputa-roots.webp`, `laputa-garden.webp`, `laputa-airship.webp`, `laputa/robot-cutout.png`, `laputa/CREDITS.md`
- `docs/img/scenes/portraits/laputa/*.png`
- `docs/tests/shots/laputa-r2-*.png`

Do not push. Leave unrelated working-tree changes unstaged.

## Laputa Round 1 — flight-logbook expedition

- Branch: `design-v2`.
- Page: `film.html?id=laputa`.
- Base commit: `b1bf259`; Round 1 is the current commit.
- Reference: the Nausicaä `place`-etalon fixed in `AGENTS.md`. Laputa keeps its own brass/paper/blueprint material, compass/crystal/gear motifs, industrial tracking and diorama composition; no Nausicaä radar, spores, clay or poster rhetoric was copied.
- Scene files: `docs/css/scene-laputa.css`, `docs/js/scenes/laputa.js`; integration: `docs/film.html`.

### BEFORE audit

| Element | BEFORE mechanism | Role | Round 1 verdict |
|---|---|---|---|
| `lap-camera-flight` | CSS 3D perspective + ScrollTrigger `pin/scrub` | camera rail | removed; static diorama vitrines on `.hall-wall` |
| HUD ship | position calculated from `scrollY` | scroll-linked marker | discrete IntersectionObserver chapter coordinates |
| Figure entry | ScrollTrigger reveal | scroll-driven entrance | removed; native crew snap-strip |
| Island / map | layered camera world | background | island vitrine + field-log entry |
| Garden | forest/ruins layers + robot PNG | background + artifact | quiet garden vitrine; robot is the only animated character |
| Tower | map/ruins/gears world | background + artifacts | mechanism vitrine + one crystal interaction |
| Cockpit | radio + trailer in camera world | artifacts | brass radio + fixed 16:9 trailer bay with four-corner resize |
| Archive | film sections after camera journey | editorial content | field ledger, map sheet and editorial archive without pin/scrub |

### Round 1 state

- Six route chapters: Sky → Island → Garden → Crew → Tower → Airship → Archive. The HUD ship jumps between fixed coordinates; no scroll listener, `scrollY`, pin or scrub remains in the scene.
- Each location is a passe-partout vitrine on a material `.hall-wall`. Journal copy uses content-height glass-plates; mobile removes the extra ruins layer and reserves a separate robot area below the text.
- One signature artifact: the tower crystal. One GSAP timeline runs crystal glow → one wave → one robot gesture → flower reveal. Repeat clicks kill/replay the same timeline. Reduced motion shows the final state immediately with no wave/rAF.
- The awakened sky is a static class toggle. Gears are static SVG. There is no ambient rAF or second garden cascade.
- Crew is a native `overflow-x:auto` / `scroll-snap-type:x mandatory` catalog. Four PNG principals are fully visible at 1440; 390 shows two complete slots without clipped captions. “Остальные” reveals six canonical monograms. Captions stay below slots.
- Cockpit keeps the existing player/audio nodes. The trailer uses a CSS wrapper, fixed `aspect-ratio:16/9` bay, `localStorage`, desktop-only four-corner handles and temporary pointer listeners only during drag.
- Archive now has an explicit five-entry ledger: field notes, island scheme, mechanism report, music record and photo album, plus the existing map sheet and editorial film sections. Entries reveal once via IntersectionObserver.
- Hero title/meta/tagline/CTA are initialized synchronously. A translucent content-height glass-plate guarantees contrast without hiding the sky art.
- Laputa no longer loads ScrollTrigger or Lenis. GSAP remains for the single awakening. Other halls keep their previous loader behavior.
- Existing Laputa JPEG/WebP frames were optimized without changing composition: map/bg `1360×736`, forest `1200×649` WebP, sky `1120×617` WebP, ruins `680×680` WebP. Original JPEGs remain untouched but unused. Portraits and the robot PNG were not changed.

### Verification

- `layout/check.mjs`: no findings at 1440×900, 1024×768, 768×1024 and 390×844.
- Responsive smoke at 1440/768/390: CLS `0`, page width equals viewport, console errors `0`, local HTTP ≥400 `0`.
- Runtime locks: `rAF=1`, ambient rAF `0`, active events `0` at rest and `1` during awakening; camera/text/figure rails `0`, scroll-linked transforms `0`, canvas/WebGL `0`.
- Reduced motion: rAF `0`, active events `0`, flower/sky final state visible, wave opacity `0`.
- Pixel contrast after the final glass-plate pass: minimum `6.02:1` across hero, vitrines and archive at 1440/768/390. Robot/journal intersection area is `0` at all three widths.
- Cockpit: default `590×331.875` at 1440; fluid `627px` at 768 and `308px` at 390. Every corner independently resized `468→539px`, kept `16:9`, kept the same iframe identity/src, preserved bay height and CLS `0`; reload restored `539`. Added pointer listeners returned to baseline after pointerup.
- Audio lock: `track_02`, 23 tracks, drawer list 23, one `Audio`, `preload="none"`, playback advanced beyond `1s`, collapsed-widget state preserved.
- Audio block in `laputa.js` is byte-identical to `HEAD`: SHA-256 `4aafa9e34d53a81d1b6b053cf30af9d86905f2f4cd6ba2877fe13c6dd48e0a24`, `11421` bytes.
- Fully expanded page weight including HTML: `950612` bytes raw / `574707` bytes gzip, below 1 MB. Audio transfer is `0` until play.
- Crew lock: `4 PNG + 6 monograms`, `4` visible collapsed / `10` expanded; four principals fully inside the strip at 1440.
- RU/EN: chapter days, ledger, map caption, crew, HUD and awakening labels switch. The only remaining Cyrillic inside the route is protected player/audio UI (`Авто`, `Загрузка…`).
- Cross-hall smoke: Nausicaä keeps its own route and no Laputa route/CSS; Mononoke and Howl still load with their previous ScrollTrigger path. No protected player/audio/Nausicaa file is part of the Round 1 diff.
- Screenshot evidence: `docs/tests/shots/laputa-r1-before-*.png` and `docs/tests/shots/laputa-r1-after-*.png`.

### Taste checker status

- `consistency.mjs --page place --quick --widths 390`: `30 FAIL / 13 WARN`. All real Round 1 layout locks pass: `empty-visual`, `spill`, `overlap-text`, `cut-text`, `contrast`, `text-contrast`, `button-contrast`, `card-layout`, `empty-area`, `tap-size`, `pinned` and `webgl`.
- Remaining reports are expected or outside this round: allowed once-only IntersectionObserver reveals; intentional map-modal coverage; required bottom crew captions; tilted archive/artifact motifs; fullscreen chapter gaps; inherited film-section heading styles; static source scans that still see library names in the shared loader; protected player focus/loading UI; and the pre-existing 320px global header/theme overflow. The required 390px viewport has no horizontal overflow.

### Crew manual-drop list

The four principals already use `docs/data/character-images.json` PNGs: Pazu, Sheeta, Muska and Dola. The six monograms are canonical placeholders for Yariks’s manual drop:

| Slot | Canonical source for a future PNG |
|---|---|
| Duffi / Даффи | https://ghibli.fandom.com/wiki/Duffi |
| Okami / Оками | https://ghibli.fandom.com/wiki/Okami |
| Louis / Луи | https://ghibli.fandom.com/wiki/Louis |
| Charles / Чарльз | https://ghibli.fandom.com/wiki/Charles |
| Henri / Анри | https://ghibli.fandom.com/wiki/Henri |
| Madge / Мэдж | https://ghibli.fandom.com/wiki/Madge_(Castle_in_the_Sky) |

Replace monograms 1:1 in Round 2; keep the strip hierarchy and update portrait provenance. Do not generate procedural faces.

### Known local limitation / live checklist

- `python -m http.server` answers MP3 `Range` requests with `200 OK` instead of `206 Partial Content`, so Chrome restarts instead of seeking. This is a dev-server limitation, not an audio-core bug. GitHub Pages supports `206`; no seek code was changed.
- With VPN: open Laputa → cockpit → drag each trailer corner → reload → confirm 16:9 and no handles at 390.
- Radio play must start `track_02`; local seek is not a PASS criterion.
- Tower crystal must produce one awakening; a repeated click must replay, not accumulate.
- Garden must remain quiet except for that same crystal moment.
- Crew must scroll sideways with complete captions and monograms without black holes.
- Check 768/390 and confirm Nausicaä/Mononoke remain unchanged.

### Next round

1. Drop the six crew PNGs from the list above and replace monograms 1:1.
2. Treat Laputa motifs or a mini-game as a separate round; do not mix them into layout fixes.
3. Do not restore the camera rail, poster mode, Nausicaä radar/spores/“охму” rhetoric, brick panels, seam haze or procedural faces.
4. Keep `player/*.js`, `film.js`, `audio*.js`, `audio-manager.js`, `audio.json`, drawer/consent and protected film data out of the diff.

### Round 1 commit scope

Stage only:

- `AGENTS.md`, `HANDOFF.md`
- `docs/film.html`, `docs/css/scene-laputa.css`, `docs/js/scenes/laputa.js`
- `docs/img/scenes/laputa-map.webp`, `docs/img/scenes/laputa-bg.webp`
- `docs/img/scenes/laputa/forest.webp`, `docs/img/scenes/laputa/sky.webp`, `docs/img/scenes/laputa/ruins.webp`
- `docs/tests/shots/laputa-r1-*.png`

Leave every unrelated working-tree change unstaged, especially player/audio/Nausicaa/other-hall files and unrelated assets. Do not push.

## State

- Branch: `design-v2`
- Page: `film.html?id=nausicaa`
- Base feature commit: `752e680`
- Round A commit: `40a96a8`
- Round B commit: `e92fcd7` — final museum-wall and taste-layout pass.
- Round B2 commit: `398e78a` — glass-plate restoration, unclipped threshold and mirrored cursor.
- Round V polish commit: `5d204a3` — measured nav offset, readable collage, YouTube mount repair, gallery/credits.
- Round G commit: `c7dabc1` — unclip text, nav gap, large Voice artifact, archive alignment, gallery 2×2, visible YouTube error state.
- Round D1 commit: `373733e` — audio regression proof + CSS isolation, remove stray People arcs, full roster/URL handoff.
- Final commit: `e7f98dc` — Voice CSS/structure, Yupa catalog with monogram fallback, clean voids, responsive 768/390.
- Round E commit: `629facf` — drag-resizable trailer, People horizontal snap-strip, local MP3 seek limitation note.
- Round F commit: `88c82a9` — corner-resizable trailer up to 1200px, wider/larger People strip, all 12 roster portraits filled with real PNGs.
- Round G commit: `02c4a1c` — four-corner trailer resize on a fixed centered 16:9 stage.
- Round H commit: `5198208` — thematic wind-map TOC, mobile settings/a11y fixes, complete EN scene copy.
- Round I: this commit — always-on radar navigator with current-chapter dot and radial point menu.
- Local server: `http://127.0.0.1:8000/film.html?id=nausicaa`
- Scene files: `docs/css/scene-nausicaa.css`, `docs/js/scenes/nausicaa.js`
- Integration: `docs/film.html`
- The five confirmed stills are local WebP assets in `docs/img/scenes/nausicaa/`.
- Sound core files were not edited in Round B, B2, V-polish, G, D1, Final, Round E, F, G or H. The scene keeps one `Audio`, 13 tracks, `track_01`, `preload="none"`, and the existing drawer/collapsed-widget behavior. The widget is visually anchored into the radio artifact with CSS anchor positioning instead of moving the custom element and recreating its `Audio`.

## Confirmed frame roles

| File | Role | Text placement |
|---|---|---|
| `nausicaa-valley-bg.webp` | Hero background | Title and lead upper-centre on sky/sea |
| `nausicaa-forest-bg.webp` | Forest background | Left dark trunk zone, white text shadow |
| `nausicaa-flight-bg.webp` | Forest → crypt threshold | Short copy on the light sky at left; Ohmu mass stays right |
| `nausicaa-crypt-scene.webp` | Tilted crypt artifact | Caption on a narrow dark gradient |
| `nausicaa-ohmu-icon.webp` | Tilted Ohmu artifact | Caption on a narrow dark gradient |

The crypt ground itself is procedural SVG/CSS: sand, roots and blue mushroom light. No WebGL, three.js, camera rail, pin chain or mini-game.

## Route slots

- `forest` → existing `#world`
- `under` → existing `#facts`
- `plot` → existing `#plot`, now its own editorial chapter
- `trailer` → existing `#trailer`
- `archive` → `#creation`, `#inspiration`, `#crew`, `#themes`, `#gallery`, `#opinion`; Sources are replaced by one archive credits disclosure.
- People are rendered from `films.json` into the separate collage chapter; there is no `people` content slot.

## Moments

- Ambient: 26 CSS spores in the forest, no rAF.
- Hero: small CSS scroll-driven parallax on a clipped pseudo-layer, no JS rAF and no hero scroll overflow.
- Rare automatic Ohmu event: removed in Round A. Ohmu now appears only in the confirmed flight still, crypt artifact and roster PNG.
- Signature interaction: seed beacon button, Enter/Space, one GSAP timeline at a time, repeat clicks do not accumulate.
- People: Nausicaä, Yupa, Asbel and Kushana lead a native horizontal snap-strip. “Остальные” reveals the other eight entries to the right. All 12 slots now use real PNG portraits; captions stay below the avatars. No monograms or procedural faces remain.

## Round B — final museum-wall and taste-layout pass

- Six narrow `.hall-wall` separators plus passe-partout borders replace the Round A gradient seam folds.
- Section heights are content-driven; no dead fullscreen partitions were added.
- Plot is a separate editorial chapter. People are a separate collage chapter with a full 12-entry roster.
- Archive flat panels are absorbed into editorial, triptych, statement and collage layouts. No brick panels remain under story/inspiration/music/theme groups.
- `.nau-audio` is larger and reads as a wooden/clay radio artifact. Resizing is CSS-only; `.nau-screen` was not changed.
- Forest spore count increased from 14 to 26.
- `teto.png` was cleaned into a transparent cutout and added to the roster and portrait manifest.
- Four Nausicaä WebPs were recompressed for budget. Teto was reduced from 25,719 to 16,579 bytes.
- Hero parallax moved to a clipped pseudo-layer: `scrollHeight == clientHeight` at 1440, 1024, 768, 390 and 320.
- Mobile crypt ground was reframed and its scrim lightened. Hiding the SVG now changes 4.87% of the rendered crypt pixels instead of 0%.
- Final screenshots: `docs/tests/shots/nausicaa-final-after-*.png`.

## Round B2 — readable glass, whole Ohmu, left-pointing cursor

- `AGENTS.md` now defines the brick lock by outcome: opaque text panels (alpha ≥ 0.85) and fixed/min-height void panels fail; translucent content-height glass-plates are allowed and required where bare contrast is below 4.5:1.
- Restored `.nau-glass-plate` on valley, forest, threshold, crypt, people and voice. Dark plates use `rgba(7,16,11,.46)`; light valley/threshold plates use `rgba(250,246,224,.5)`. All have `height:auto`, `min-height:0`, 14px radius, 1px border and 4px blur.
- Artifact captions and manual-drop slots were also lightened below the opaque threshold; their text contrast remains above 15:1.
- Threshold is now a passe-partout showcase: the full `nausicaa-flight-bg.webp` is shown with `object-fit:contain` on the hall-wall ground. The image bounds stay inside the section at 1440 and 390; no CSS crop cuts the Ohmu mass.
- The cursor uses a separate `leaf-cursor-left.svg`; the original `leaf.svg` remains unchanged for the People sigil. Hotspot is `4 4`, aligned with the mirrored leaf tip.
- Screenshots: `docs/tests/shots/nausicaa-fixB2-*.png`.
- Live confirmation by Yariks is still required for the perceived cursor direction and reading comfort.

## Round V polish — nav, collage, trailer, archive

- Fixed-nav height is measured with `getBoundingClientRect()` and published as `--nau-nav-height` (69px desktop, 64px mobile in headless). All Nausicaä chapters/titles and the `#crypt`, `#people`, `#voice` aliases use it as `scroll-margin-top`.
- The character collage now shows four principal portraits by default and eight others after the button. Captions are one line below each slot; manual-drop labels are below material frames. Image/image and image/foreign-caption intersections are zero.
- The YouTube trailer was mounted twice: once in `init()` and again in `renderText()`, which cleared the first async player. The duplicate mount is removed. The IFrame API loader now shares one promise, registers readiness before inserting the script and rejects a missing `videoId`.
- Headless YT stub proof: one `YT.Player` with `zaskbIZtfxQ`, one iframe inside `.nau-screen`, no poster, and the play click calls `playVideo`. Live YouTube playback still requires Yariks’s browser.
- Gallery uses the five existing local Nausicaä WebPs with world-material captions. Sources are removed from the archive and replaced by one expandable credits line.
- Mobile “Voice” keeps its glass-plate but is back in normal flow, so heading, radio and trailer read in order.
- Screenshots: `docs/tests/shots/nausicaa-fixV-*.png`.

## Round G — text, nav gap, Voice, archive, gallery

- Editorial blocks are vertical label→content stacks. This removed the 3px glass-plate overflow at 1440 and the dead horizontal gap in History/Crew. Text columns stay ≤62ch, glass keeps `overflow:visible` and extra right padding.
- Scroll margin is measured nav height + 10px: `79px` desktop, `74px` mobile. `#archive` alias added; `#crypt/#people/#voice/#archive` keep headings clear of the fixed nav.
- Voice is a two-column artifact: title left, radio and 16:9 trailer right. At 1440 the trailer is `507×285`; radio is `285×190`. Mobile stacks title, radio, trailer.
- YouTube loading/error is no longer hidden by the global `.player-youtube` rule. A blocked/failed API shows a visible message and direct YouTube link. The loader has a 12s timeout and runtime `onError` events reach the UI.
- Headless YT stub: one constructor, `zaskbIZtfxQ`, `playVideo`, iframe inside screen, no poster. Blocked-API proof shows the error/link state instead of a black square.
- Triptych columns share one top edge. History/Crew labels sit directly above content.
- Gallery is a real 2-column grid: four frames in 2×2 and the fifth Ohmu frame full-width. All five src files load; no empty slots.
- People root contour was made slightly more visible at 768px to clear the remaining false `empty-visual`; roster/collage structure is unchanged.
- Screenshots: `docs/tests/shots/nausicaa-fixG-*.png`.

## Round D1 — isolate G regressions only

- Audio regression was not reproducible in headless: radio play advances `track_01`, drawer opens 13 tracks, and exactly one `Audio` exists at 1440/390. Committed diff `HEAD~1..HEAD` for audio-core/audio-manager/film.js/audio.json is empty.
- Added CSS-only isolation anyway: `.nau-audio` z-index `4`, `film-audio-player` z-index `70`, `pointer-events:auto`, and `.nau-console` isolation. No audio JS, drawer JS, track data or `Audio` construction changed.
- Removed the `.nau-roots` decorative SVG and its CSS from People. Section voids no longer carry green vine arcs; hall-wall dividers, cursor and icons remain untouched.
- Full project roster and manual-drop search URLs are documented below. No faces were generated or substituted.
- Screenshots: `docs/tests/shots/nausicaa-fixD1-*.png`.

## Final — Voice, Yupa catalog, clean voids, responsive

- Voice is now a two-column artifact: title + radio in the left column, large 16:9 iframe trailer on the right. At 1440 the trailer is `703×396`; radio is `489×190` collapsed. At 768/390 the section stacks title → radio → trailer.
- Embed logic was not touched. Headless created one iframe with no poster; live playback is confirmed by Yariks with VPN. The existing error fallback remains a quiet secondary branch only.
- People is now Yupa’s editorial catalog: one row per character, round PNG avatar or material monogram, name + role on one line. Four principal rows are visible by default; eight compact rows open with “Остальные”.
- Manual-drop holes are gone: six monogram avatars replace the full-size empty vitrines. No faces were generated.
- Decorative roots remain absent (`nau-roots=0`, People background SVG `0`).
- Responsive: gallery is 2 columns at 1440/768 and a single stack at 390; triptych stacks at 390; Voice stacks at 768/390; no horizontal overflow or CLS.
- Screenshots: `docs/tests/shots/nausicaa-final-*.png`.

## Round E — trailer resize, People snap-strip, local seek note

- Voice keeps a fixed 16:9 bay, so resizing its child cannot reflow the section. At 1440 the default trailer is `762×428.625`; the handle clamps width to `480…column max`, height follows `aspect-ratio`, and `nausicaa-trailer-width` persists the chosen width. The handle is desktop-only from `1000px`; at 768/390 the trailer is fluid and the handle is hidden.
- Temporary pointer listeners live on the handle and window only during a drag and detach on pointerup, pointercancel or lost pointer capture. The iframe is never recreated: identity and `src` stay the same through `762→562px`, with CLS `0`.
- People is now a native `overflow-x:auto` strip with `scroll-snap-type:x mandatory`. Principal four stay first; avatars are `132/108px` on desktop and `104/88px` on mobile, with captions below. There is no vertical pin, sticky stage, scrub or 3D rail.
- The local MP3 seek diagnosis is documentation-only; see “Известное ограничение локальной разработки” below.
- Screenshots: `docs/tests/shots/nausicaa-fixE-*.png`.

## Round F — corner resize, larger People, complete portrait roster

- Voice now uses a full-width scene up to `1200px`. The trailer defaults to `960×540` at 1440 and can grow to `1200×675` from either bottom corner; height follows `16:9`, width persists in `nausicaa-trailer-width`, and the iframe keeps its identity/src. At 768/390 the trailer stays fluid and both handles are hidden.
- People is a full-width strip up to `1200px` with larger `176/144px` desktop avatars and `132/112px` mobile avatars. It remains native horizontal snap-scroll with no vertical pin, sticky stage, scrub or 3D rail.
- All six former manual-drop slots now use real wiki-sourced PNGs: Kurotowa, Mito, Jihl, Lastelle, Vai Emperor and Oh-baba. The roster is now `12 PNG / 0 monograms`; provenance is in `docs/data/character-images.json`.
- All Nausicaä portraits were normalized to optimized `160×224` PNGs. Fully expanded page weight including HTML is `982440` bytes, below 1 MB.
- Screenshots: `docs/tests/shots/nausicaa-roundF-*.png`.

## Round G — four-corner trailer resize

- The trailer now centers inside a fixed `1200×675` maximum 16:9 stage. All four corner handles resize width from either X or Y movement; the stage, section height and iframe stay fixed, so CLS remains `0`.
- Each corner was tested independently at `960→1020px`; ratio stays `16:9`, `localStorage` restores the width, and temporary pointer listeners return to zero after drag.
- At 768/390 all four handles remain hidden and the trailer stays fluid.
- Screenshot: `docs/tests/shots/nausicaa-roundG-trailer-four-corners-1440.png`.

## Round H — wind-map TOC and UX/accessibility fixes

- Added a thematic “Wind map” contents compass. Desktop uses a compact fixed rail in the right gutter with hover/focus labels and active chapter state; mobile/tablet uses an in-flow 3×2 map after the hero, so it never covers text.
- Chapter links deep-link to Forest, Ohmu, Path, People, Voice and Field notes. Active state uses IntersectionObserver only; no rAF, pin or scrub.
- Mobile settings now stay inside the viewport with wrapped rows. The audio widget hides outside the radio zone and never crosses the fixed header.
- Gallery figures are keyboard-focusable buttons, the lightbox moves to `body` while Nausicaa is mounted and traps focus, the People strip supports Arrow/Home/End, and the audio playlist toggle exposes `aria-label`/`aria-expanded`.
- Static Nausicaa chapter copy, TOC, trailer handle labels, gallery/lightbox labels and audio states now switch to English with the film data.
- Portraits were re-quantized to a 16-colour palette to keep the fully expanded page at `979773` bytes including HTML.
- Screenshots: `docs/tests/shots/nausicaa-roundH-map-*.png`.

## Round I — always-on radar navigator

- Replaced the desktop rail and mobile in-flow map with one always-visible fixed radar button. Its six dots show the current chapter through IntersectionObserver; the active dot is gold.
- Clicking the radar opens a radial point menu. Each point deep-links to Forest, Ohmu, Path, People, Voice or Field notes, then closes the menu. Esc/backdrop close restores focus to the radar.
- The radar uses CSS/SVG only, with a transform sweep and reduced-motion fallback; no rAF, pin or scrub.
- Screenshots: `docs/tests/shots/nausicaa-roundI-radar-*.png`.

## Full Nausicaä roster

Source of truth: `docs/data/films.json` (`nausicaa.characters`) plus `docs/data/character-images.json`. No names were added outside project data/canon.

| Name | Role | Portrait status | File / cutout search |
|---|---|---|---|
| Навсикая | принцесса Долины ветров | есть портрет | `img/scenes/portraits/nausicaa/nausicaa.png` |
| Асбел | принц Педжите | есть портрет | `img/scenes/portraits/nausicaa/asbel.png` |
| Кушана | командующая | есть портрет | `img/scenes/portraits/nausicaa/kushana.png` |
| Юпа | наставник | есть портрет | `img/scenes/portraits/nausicaa/yupa.png` |
| Ом | стражи леса | есть портрет | `img/scenes/portraits/nausicaa/ohmu.png` |
| Кротан | советник | есть портрет | `img/scenes/portraits/nausicaa/kurotowa.png` |
| Мито | пилот Долины | есть портрет | `img/scenes/portraits/nausicaa/mito.png` |
| Джил | правитель Долины | есть портрет | `img/scenes/portraits/nausicaa/jihl.png` |
| Ластель | принцесса Педжите | есть портрет | `img/scenes/portraits/nausicaa/lastelle.png` |
| Тэто | спутник Навсикаи | есть портрет | `img/scenes/portraits/nausicaa/teto.png` |
| Император Вай | правитель Тормекии | есть портрет | `img/scenes/portraits/nausicaa/vai-emperor.png` |
| О-баба | мудрая женщина Долины | есть портрет | `img/scenes/portraits/nausicaa/oh-baba.png` |

General cutout search: https://ghibli.fandom.com/wiki/Nausica%C3%A4_of_the_Valley_of_the_Wind/Gallery and https://wiki.ghibli.jp/works/%E9%A2%A8%E3%81%AE%E8%B0%B7%E3%81%AE%E3%83%8A%E3%82%A6%E3%82%B7%E3%82%AB

All 12 roster slots now use real PNG portraits. Do not replace them with procedural faces. Future portrait updates can replace the files 1:1 and update provenance in `docs/data/character-images.json`; the strip layout does not need to change.

## Verification

- CLS: `0` at 1440×900, 1024×768, 768×1024 and 390×844, including simulated trailer resize.
- Width: `390 == 390`; no horizontal page overflow at 1440, 1024, 768, 390 or 320.
- Console errors: `0`; local HTTP ≥400: `0`.
- rAF: `1` maximum; ambient rAF: `0`; active events: `0` at rest and ≤1.
- Canvas/WebGL: `0`.
- Text contrast after Round H: minimum `5.30:1` at 1440/768/390; People titles `≥7.55:1`, leads `≥7.48:1`, names `≥14.00:1`, roles `≥10.07:1`; TOC labels were lightened after the quick checker caught a `3.9:1` case.
- Fully expanded page weight after Round I: `982554` bytes including HTML; audio transfer `0`. Below 1 MB.
- Audio lock: radio `currentTime > 1s`, `paused=false`, `track_01`, 13 tracks, drawer open, one `Audio`, `preload="none"`.
- Void lock: `.nau-roots` count `0`; People background SVG count `0`.
- Text overflow lock: `scrollWidth == clientWidth` for forest/crypt/voice containers and their text at 1440/390.
- Nav lock: measured `69/64px`; applied scroll margin `79/74px`; anchor headings not clipped.
- Voice lock: default `960×540` at 1440, maximum `1200×675`; fluid `660.5×371.531` at 768 and `346×194.625` at 390. All four corners independently resize `960→1020` while the fixed stage/section bounds, `16:9`, iframe identity/src and CLS `0` remain unchanged; reload restores the chosen width. Home/End clamp to `480×270` / `1200×675`.
- Listener lock: added window/handle `pointermove/pointerup/cancel` counts are `0` at rest, present only during drag, and return to baseline after pointerup or lost pointer capture.
- People lock: full-width native horizontal snap strip (`1200px` at 1440), 4 visible collapsed, 12 expanded, `12 PNG / 0 monograms`, captions below. Avatars are `176/144px` desktop and `132/112px` mobile. At 390 a synthesized touch swipe moves `scrollLeft 0→296` while page `scrollY` stays unchanged.
- TOC lock: always-visible radar button with six chapter dots and a radial point menu. Active chapter updates by the 35% viewport line; point clicks deep-link and close the menu; Esc/backdrop restore focus. No rAF, pin or scrub.
- Settings lock: panel stays inside 390/320 viewports; audio widget is hidden outside the radio zone and has zero header overlap when active.
- Accessibility lock: gallery figures are focusable buttons, lightbox is parented to `body` and traps focus, People supports keyboard scroll, audio playlist exposes `aria-label`/`aria-expanded`.
- Archive lock: triptych top edges equal at 1440 and stacked at 390; History/Crew label and content share one column.
- Gallery lock: 2 columns at 1440/768, 1 column at 390, five loaded images, no empty slots.
- Trailer DOM proof: one YT constructor, `videoId=zaskbIZtfxQ`, `playVideo`, iframe inside screen, no poster; blocked API shows direct YouTube link.
- Audio: one `Audio`, one player, 13 tracks, main `track_01`, `preload="none"`.
- Other hall guard: Laputa loads no Nausicaä CSS/route/stats.
- Reduced motion: rAF `0`, no portrait/spore/hero animation, width `390`, console `0`.
- Layout stress: `layout/check.mjs` passes at 1440×900, 1024×768, 768×1024 and 390×844 with no findings.
- RU/EN toggle updates all 12 roster labels, static chapter copy, TOC, trailer handles, gallery/lightbox and audio states without overflow; the checked scene copy contains zero Cyrillic characters in EN.

## Taste checker status

- `consistency.mjs --quick --widths 1440,390`: `FAIL 62 / WARN 30` after Round I; 320px narrow findings are empty.
- The only relevant remaining warning is intentional `nav-covers` from the always-on mobile radar over a passing line of plot copy. This is the requested floating navigator tradeoff; it does not cause page overflow or block the reading flow.
- Raw People reports are expected native-strip artifacts: mandatory horizontal snap, sideways scroller, a card clipped at the viewport edge, and lazy PNGs beyond the horizontal viewport. A targeted swipe probe loads all 12 PNGs and confirms captions fit once their card is in view.
- Remaining failures are expected universal place-template conflicts: fullscreen chapters, CSS parallax, ambient particles, finite avatar motion, tilted artifacts, required captions, forest photo upscale and inherited global film-page structure.
- `layout/check.mjs` passes 1440×900, 1024×768, 768×1024 and 390×844 with no findings.
- `impeccable detect` reports only pre-existing global warnings in `film.html` (broken-image template, gradient text, dark glow, radial halo); none is introduced by the Round I diff.
- `gate.mjs` was not rerun for Round I; the quick consistency pass, layout check and radar/regression probes are the acceptance evidence.

## Известное ограничение локальной разработки

- `python -m http.server` answers MP3 `Range` requests with `200 OK` instead of `206 Partial Content`, so Chrome restarts the track instead of seeking. This is a development-server limitation, not an audio-core bug.
- On the temporary Range-capable server, the same main-page control moved `1.117s → 195.65s`.
- GitHub Pages was confirmed to return `206 Partial Content` with `Content-Range` for a static asset, so seeking works after publication. For a local check, use a Range-capable server such as `npx serve docs` or a small Node server with Range headers.
- No audio-core, audio-manager, consent, drawer, track manifest or seek logic was changed. The live local checklist does not require seek PASS; it requires only `track_01` playback, 13 drawer tracks and one `Audio`.

## Next rounds

### Portrait roster
1. Completed in Round F: all 12 slots use real PNGs with provenance.
2. Keep future replacements 1:1 and preserve the horizontal-strip hierarchy.

### Motifs 1/3
1. Journal contents / TOC is complete in Round I; wind navigation remains.
2. Do **not** return the rejected poster mode or floating Ohmu child. Embed works with VPN.
3. Do not add brick panels, dead partitions, solid canvases, seam haze or procedural faces.
4. Keep the protected audio/consent/drawer/player-logic layer untouched.
5. Radio seeking works on GitHub Pages; locally it needs a Range-capable server.

## Commit scope

Stage only:

- `HANDOFF.md`
- `docs/film.html`
- `docs/css/scene-nausicaa.css`
- `docs/js/scenes/nausicaa.js`
- `docs/data/i18n.json`
- `docs/tests/shots/nausicaa-roundI-radar-*.png`

Leave all unrelated working-tree changes unstaged, especially `docs/js/audio*.js`, `docs/js/audio-manager.js`, `docs/data/audio.json`, `docs/js/player/*.js`, `docs/js/film.js`, consent/drawer/settings files, other halls, audio data and unrelated assets. Protected paths must be absent from the commit diff.
