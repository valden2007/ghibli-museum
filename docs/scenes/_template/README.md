# Scene template (design-v2)

Анатомия сцены зала фильма:

- Фон (background): процедурный или png-слот из docs/img/scenes/
- Декор (decor): SVG/CSS/canvas-слои по краям, не под колонкой текста
- События (event): фирменные моменты режиссёра, ≤1 одновременно, интервал 30–90с
- Подложка текста (reading-plate): бумага/дерево/пергамент/дымка, контраст ≥4.5

Слои описываются в docs/data/scenes.json (манифест). rAF-контракт:
≤1 активный rAF-цикл на зону; ambient на CSS-transform/opacity без rAF;
DPR≤2; transform/opacity only; пауза при document.hidden/вне viewport (IO).

Заглушка рендерится пустой бумажной сценой без ошибок.