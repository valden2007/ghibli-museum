// Fourteen small hall games. Loaded only when a game dialog is opened.
// Rules: no external libraries, no procedural faces, no autoplay audio.

function h(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(className, text, onClick) {
  const node = h('button', className, text);
  node.type = 'button';
  if (onClick) node.addEventListener('click', onClick);
  return node;
}

function canvasGame(width = 440, height = 330) {
  const canvas = h('canvas', 'mg-canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function pointerPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/* 1. Grave of the Fireflies — quiet fireflies in a jar. */
function mountFireflies(api) {
  const wrap = h('div', 'mg-game');
  const canvas = canvasGame();
  const hint = h('p', 'mg-hint', api.t(
    'Нажимай на огоньки — они перелетят в банку. Таймера и проигрыша нет.',
    'Tap the lights and they move into the jar. No timer, no failure.',
  ));
  wrap.append(canvas, hint);
  api.stage.append(wrap);
  const ctx = canvas.getContext('2d');
  const jar = { x: 220, y: 178, r: 72 };
  const flies = Array.from({ length: 7 }, (_, index) => ({
    x: 36 + (index * 61) % 370,
    y: 40 + (index * 47) % 230,
    vx: (Math.random() > 0.5 ? 1 : -1) * (22 + Math.random() * 18),
    vy: (Math.random() > 0.5 ? 1 : -1) * (16 + Math.random() * 14),
    phase: Math.random() * 6,
    alive: true,
  }));
  let caught = 0;

  function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, '#12130f');
    bg.addColorStop(1, '#070807');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // jar
    ctx.strokeStyle = 'rgba(232, 207, 154, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(jar.x - jar.r, jar.y - jar.r, jar.r * 2, jar.r * 2.1, 22);
    ctx.stroke();
    ctx.fillStyle = `rgba(232, 207, 154, ${0.03 + caught * 0.018})`;
    ctx.fillRect(jar.x - jar.r + 4, jar.y - jar.r + 4, jar.r * 2 - 8, jar.r * 2.1 - 8);
    // caught dots inside jar
    for (let i = 0; i < caught; i += 1) {
      const a = (i / 7) * Math.PI * 2;
      const gx = jar.x + Math.cos(a) * (18 + (i % 3) * 10);
      const gy = jar.y + Math.sin(a) * (18 + (i % 2) * 12);
      ctx.fillStyle = 'rgba(242, 201, 106, 0.85)';
      ctx.beginPath();
      ctx.arc(gx, gy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // flying fireflies
    flies.filter((f) => f.alive).forEach((f) => {
      const pulse = 0.65 + Math.sin(time * 0.004 + f.phase) * 0.25;
      ctx.fillStyle = `rgba(242, 201, 106, ${pulse})`;
      ctx.shadowColor = 'rgba(242, 201, 106, 0.9)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });
  }

  function step(dt, time) {
    flies.forEach((f) => {
      if (!f.alive) return;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < 18 || f.x > canvas.width - 18) f.vx *= -1;
      if (f.y < 18 || f.y > canvas.height - 18) f.vy *= -1;
    });
    draw(time);
  }

  canvas.addEventListener('pointerdown', (event) => {
    const p = pointerPos(canvas, event);
    let hit = null;
    let best = 26;
    flies.forEach((f) => {
      if (!f.alive) return;
      const dist = Math.hypot(f.x - p.x, f.y - p.y);
      if (dist < best) { best = dist; hit = f; }
    });
    if (!hit) return;
    hit.alive = false;
    caught += 1;
    api.tone(560 + caught * 35, 0.12, 'sine', 0.035);
    api.status(api.t(caught >= 7 ? 'Банка светится.' : `В банке огоньков: ${caught}/7`, `Fireflies in the jar: ${caught}/7`));
    if (caught >= 7) api.complete();
  });
  api.status(api.t('В банке огоньков: 0/7', 'Fireflies in the jar: 0/7'));
  api.loop(step);
}

/* 2. Only Yesterday — stop the reel on the right frame. */
function mountReel(api) {
  const wrap = h('div', 'mg-game');
  const hint = h('p', 'mg-hint', api.t(
    'Нажимай «Стоп» или пробел, когда рамка окажется на подсвеченном кадре. Пять воспоминаний.',
    'Press Stop or Space when the gate is on the highlighted frame. Five memories.',
  ));
  const reel = h('div', 'mg-reel');
  const strip = h('div', 'mg-reel__strip');
  const gate = h('div', 'mg-reel__gate');
  const labels = ['1966', 'школа', '1982', 'поезд', 'поле'];
  const cells = labels.map((label) => {
    const cell = h('div', 'mg-reel__cell', label);
    strip.append(cell);
    return cell;
  });
  strip.append(gate);
  reel.append(strip);
  const stop = button('mg-btn mg-btn--gold', api.t('Стоп', 'Stop'), () => stopReel());
  wrap.append(hint, reel, stop);
  api.stage.append(wrap);

  let pos = Math.random() * 4;
  let dir = 1;
  let target = Math.floor(Math.random() * 5);
  let round = 0;
  let running = true;
  let locked = false;

  function newTarget() {
    target = Math.floor(Math.random() * 5);
    cells.forEach((cell, index) => cell.classList.toggle('is-target', index === target));
  }

  function stopReel() {
    if (!running || locked) return;
    const chosen = Math.round(pos);
    if (chosen === target) {
      round += 1;
      api.tone(660 + round * 40, 0.1);
      locked = true;
      stop.disabled = true;
      if (round >= 5) {
        running = false;
        api.status(api.t('Все пять кадров на месте.', 'All five frames are in place.'));
        api.complete();
        return;
      }
      api.status(api.t(`Верно. Кадр ${round}/5`, `Correct. Frame ${round}/5`));
      setTimeout(() => {
        if (!running) return;
        newTarget();
        locked = false;
        stop.disabled = false;
      }, 520);
    } else {
      api.tone(180, 0.12, 'sawtooth', 0.03);
      api.status(api.t('Мимо. Попробуй ещё раз.', 'Missed. Try again.'));
    }
  }

  function onKey(event) {
    if (event.code === 'Space' || event.key === 'Enter') {
      event.preventDefault();
      stopReel();
    }
  }
  window.addEventListener('keydown', onKey);
  api.onCleanup(() => window.removeEventListener('keydown', onKey));

  function step(dt) {
    if (locked) return;
    pos += dir * dt * 1.75;
    if (pos >= 4) { pos = 4; dir = -1; }
    if (pos <= 0) { pos = 0; dir = 1; }
    gate.style.left = `${((pos + 0.5) / 5) * 100}%`;
  }
  newTarget();
  api.status(api.t('Кадр 0/5', 'Frame 0/5'));
  api.loop(step);
}

/* 3. Pom Poko — belly drum sequence. */
function mountPomPoko(api) {
  const wrap = h('div', 'mg-game');
  const hint = h('p', 'mg-hint', api.t(
    'Смотри, какие барабаны загораются, и повтори ритм. Ошибка просто повторяет раунд.',
    'Watch which drums light up and repeat the rhythm. A mistake only repeats the round.',
  ));
  const padsWrap = h('div', 'mg-pads');
  const labels = ['ぽ', 'ん', 'ぽ', 'こ'];
  const freqs = [196, 233, 294, 349];
  const pads = labels.map((label, index) => {
    const pad = button('mg-pad', label, () => press(index));
    pad.setAttribute('aria-label', api.t(`Барабан ${index + 1}`, `Drum ${index + 1}`));
    padsWrap.append(pad);
    return pad;
  });
  wrap.append(hint, padsWrap);
  api.stage.append(wrap);

  let sequence = [Math.floor(Math.random() * 4), Math.floor(Math.random() * 4), Math.floor(Math.random() * 4)];
  let inputIndex = 0;
  let round = 1;
  let inputEnabled = false;
  let timers = [];

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }
  api.onCleanup(clearTimers);

  function flash(index, ms = 260) {
    pads[index].classList.add('is-lit');
    api.tone(freqs[index], 0.12, 'triangle', 0.05);
    timers.push(setTimeout(() => pads[index].classList.remove('is-lit'), ms));
  }

  function play() {
    inputEnabled = false;
    inputIndex = 0;
    api.status(api.t(`Раунд ${round}/4 · слушай`, `Round ${round}/4 · listen`));
    sequence.forEach((pad, index) => {
      timers.push(setTimeout(() => flash(pad), 420 + index * 420));
    });
    timers.push(setTimeout(() => {
      inputEnabled = true;
      api.status(api.t('Теперь повтори', 'Now repeat'));
    }, 420 + sequence.length * 420));
  }

  function press(index) {
    if (!inputEnabled) return;
    flash(index, 160);
    if (sequence[inputIndex] !== index) {
      inputEnabled = false;
      api.status(api.t('Не тот барабан. Слушай ещё раз.', 'Wrong drum. Listen again.'));
      timers.push(setTimeout(play, 760));
      return;
    }
    inputIndex += 1;
    if (inputIndex < sequence.length) return;
    inputEnabled = false;
    if (round >= 4) {
      api.status(api.t('Превращение удалось!', 'The transformation worked!'));
      api.complete();
      return;
    }
    round += 1;
    sequence = [...sequence, Math.floor(Math.random() * 4)];
    timers.push(setTimeout(play, 620));
  }

  function onKey(event) {
    const map = { '1': 0, '2': 1, '3': 2, '4': 3 };
    if (event.key in map) press(map[event.key]);
  }
  window.addEventListener('keydown', onKey);
  api.onCleanup(() => window.removeEventListener('keydown', onKey));
  play();
}

/* 4. My Neighbors the Yamadas — order the 4-koma. */
function mountYamadas(api) {
  const wrap = h('div', 'mg-game');
  const hint = h('p', 'mg-hint', api.t(
    'Нажми две панели, чтобы поменять их местами. Собери комикс по порядку.',
    'Tap two panels to swap them. Put the comic back in order.',
  ));
  const board = h('div', 'mg-comic');
  const texts = api.lang === 'en'
    ? ['Morning. Everyone is late.', 'Mum has already found the socks.', 'Dad pretends to look for them.', 'Everyone leaves at the same time.']
    : ['Утро. Все опаздывают.', 'Мама уже нашла носки.', 'Папа делает вид, что ищет.', 'Все выходят одновременно.'];
  let order = [0, 1, 2, 3];
  do { order = shuffle(order); } while (order.every((v, i) => v === i));
  let picked = null;

  function render() {
    board.replaceChildren();
    order.forEach((original, position) => {
      const panel = button('mg-comic__panel', texts[original], () => pick(position));
      panel.style.font = 'inherit';
      if (picked === position) panel.classList.add('is-picked');
      const no = h('span', 'mg-comic__no', String(position + 1));
      panel.prepend(no);
      board.append(panel);
    });
  }

  function pick(position) {
    if (picked === null) {
      picked = position;
      render();
      return;
    }
    if (picked === position) {
      picked = null;
      render();
      return;
    }
    [order[picked], order[position]] = [order[position], order[picked]];
    picked = null;
    api.tone(430, 0.06, 'triangle', 0.03);
    render();
    if (order.every((value, index) => value === index)) {
      api.status(api.t('Шутка сложилась.', 'The joke works.'));
      api.complete();
    } else {
      api.status(api.t('Ещё не тот порядок.', 'Not quite the right order.'));
    }
  }

  wrap.append(hint, board);
  api.stage.append(wrap);
  render();
  api.status(api.t('Панели можно менять местами', 'Panels can be swapped'));
}

/* 5. Princess Kaguya — one brush stroke around the moon. */
function mountBrush(api) {
  const wrap = h('div', 'mg-game');
  const hint = h('p', 'mg-hint', api.t(
    'Проведи один непрерывный штрих по кругу. Отпустишь палец раньше — начнём заново.',
    'Draw one uninterrupted stroke around the circle. Lift your finger early and we start again.',
  ));
  const canvas = canvasGame();
  wrap.append(canvas, hint);
  api.stage.append(wrap);
  const ctx = canvas.getContext('2d');
  const cx = 220;
  const cy = 165;
  const radius = 104;
  const N = 56;
  const points = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    return { x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius, visited: false };
  });
  let drawing = false;
  let ink = [];
  let visited = 0;

  function draw(progress = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0b1012';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.setLineDash([4, 7]);
    ctx.strokeStyle = 'rgba(232, 207, 154, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    if (progress > 0) {
      ctx.fillStyle = `rgba(232, 207, 154, ${0.05 + progress * 0.2})`;
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#e8cf9a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (ink.length > 1) {
      ctx.beginPath();
      ctx.moveTo(ink[0].x, ink[0].y);
      ink.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.stroke();
    }
    ctx.strokeStyle = '#b8553a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  function visit(p) {
    points.forEach((point) => {
      if (point.visited) return;
      if (Math.hypot(point.x - p.x, point.y - p.y) < 28) {
        point.visited = true;
        visited += 1;
      }
    });
    const progress = visited / N;
    api.status(api.t(`Луна: ${Math.round(progress * 100)}%`, `Moon: ${Math.round(progress * 100)}%`));
    draw(progress);
    if (progress >= 0.9 && drawing) {
      drawing = false;
      api.complete();
    }
  }

  canvas.addEventListener('pointerdown', (event) => {
    const p = pointerPos(canvas, event);
    if (Math.hypot(p.x - cx, p.y - cy) > radius + 44) return;
    canvas.setPointerCapture?.(event.pointerId);
    drawing = true;
    ink = [p];
    visit(p);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drawing) return;
    const p = pointerPos(canvas, event);
    ink.push(p);
    if (ink.length > 900) ink.shift();
    visit(p);
  });
  const cancel = () => {
    if (!drawing) return;
    drawing = false;
    ink = [];
    points.forEach((point) => { point.visited = false; });
    visited = 0;
    api.status(api.t('Штрих прервался. Начни с любой точки круга.', 'The stroke broke. Start anywhere on the circle.'));
    draw(0);
  };
  canvas.addEventListener('pointerup', cancel);
  canvas.addEventListener('pointercancel', cancel);
  api.onCleanup(() => {
    drawing = false;
  });
  api.status(api.t('Луна: 0%', 'Moon: 0%'));
  draw(0);
}

/* 6. Ocean Waves — tune the radio to three stations. */
function mountRadio(api) {
  const wrap = h('div', 'mg-game');
  const hint = h('p', 'mg-hint', api.t(
    'Двигай ползунок: когда частота совпадёт со станцией, помехи исчезнут.',
    'Move the slider: when the frequency meets a station, the static clears.',
  ));
  const radio = h('div', 'mg-radio');
  const screen = h('div', 'mg-radio__screen', '···');
  const input = document.createElement('input');
  input.type = 'range';
  input.min = '88';
  input.max = '108';
  input.step = '0.1';
  input.value = '88';
  input.setAttribute('aria-label', api.t('Частота приёмника', 'Radio frequency'));
  const stationsWrap = h('div', 'mg-stations');
  radio.append(screen, input, stationsWrap);
  wrap.append(hint, radio);
  api.stage.append(wrap);

  const stations = api.lang === 'en'
    ? [
      { freq: 91.5, name: 'School radio', line: '«The sea is louder than the classroom.»' },
      { freq: 97.3, name: 'Kochi FM', line: '«Summer, seventeen, a train to Tokyo.»' },
      { freq: 103.7, name: 'Tokyo wave', line: '«I can hear the ocean here too.»' },
    ]
    : [
      { freq: 91.5, name: 'Школьное радио', line: '«Море громче школьного коридора.»' },
      { freq: 97.3, name: 'Коти FM', line: '«Лето, семнадцать, поезд в Токио.»' },
      { freq: 103.7, name: 'Токийская волна', line: '«Здесь тоже слышно океан.»' },
    ];
  let found = 0;

  function update() {
    const value = Number(input.value);
    const nearest = stations.reduce((best, station) => (
      Math.abs(station.freq - value) < Math.abs(best.freq - value) ? station : best
    ), stations[0]);
    if (!nearest.found && Math.abs(nearest.freq - value) <= 0.45) {
      nearest.found = true;
      found += 1;
      api.tone(520 + found * 90, 0.16, 'sine', 0.04);
      const pill = h('span', 'mg-pill', `${nearest.name} · ${nearest.freq.toFixed(1)}`);
      stationsWrap.append(pill);
      api.status(`${nearest.line} ${api.t(`Найдено: ${found}/3`, `Found: ${found}/3`)}`);
      if (found >= 3) api.complete();
    }
    const locked = stations.find((s) => s.found && Math.abs(s.freq - value) <= 0.45);
    if (locked) {
      screen.textContent = `${locked.freq.toFixed(1)} · ${locked.name}`;
    } else {
      const bars = '░▒▓█';
      const noise = Array.from({ length: 6 }, () => bars[Math.floor(Math.abs(Math.sin(value * 13 + 2)) * 4)]).join('');
      screen.textContent = `${value.toFixed(1)} · ${noise}`;
    }
  }
  input.addEventListener('input', update);
  input.addEventListener('change', update);
  update();
  api.status(api.t('Найдено станций: 0/3', 'Stations found: 0/3'));
}

/* 7. Whisper of the Heart — library card pairs. */
function mountCards(api) {
  const wrap = h('div', 'mg-game');
  const hint = h('p', 'mg-hint', api.t(
    'Открой две карточки. Если книги совпали, они останутся открытыми.',
    'Open two cards. If the books match, they stay face up.',
  ));
  const board = h('div', 'mg-cards');
  const words = api.lang === 'en'
    ? ['Luna', 'Cat', 'Violin', 'Book', 'Letter', 'Ticket']
    : ['Луна', 'Кот', 'Скрипка', 'Книга', 'Письмо', 'Билет'];
  const cards = shuffle([...words, ...words].map((word, index) => ({ id: index, word })));
  let open = [];
  let done = 0;
  let lock = false;
  const timers = [];

  cards.forEach((card, index) => {
    const el = button('mg-card', '', () => flip(index));
    el.setAttribute('aria-label', api.t('Закрытая карточка', 'Closed card'));
    board.append(el);
  });
  const elements = [...board.children];

  function flip(index) {
    if (lock) return;
    const el = elements[index];
    if (el.classList.contains('is-open') || el.classList.contains('is-done')) return;
    el.textContent = cards[index].word;
    el.classList.add('is-open');
    el.setAttribute('aria-label', cards[index].word);
    api.tone(420 + (index % 4) * 60, 0.06, 'triangle', 0.025);
    open.push(index);
    if (open.length < 2) return;
    const [a, b] = open;
    if (cards[a].word === cards[b].word) {
      elements[a].classList.add('is-done');
      elements[b].classList.add('is-done');
      open = [];
      done += 1;
      api.status(api.t(`Совпадений: ${done}/6`, `Matches: ${done}/6`));
      if (done === 6) api.complete();
      return;
    }
    lock = true;
    timers.push(setTimeout(() => {
      elements[a].classList.remove('is-open');
      elements[b].classList.remove('is-open');
      elements[a].textContent = '';
      elements[b].textContent = '';
      open = [];
      lock = false;
    }, 720));
  }
  api.onCleanup(() => timers.forEach(clearTimeout));
  wrap.append(hint, board);
  api.stage.append(wrap);
  api.status(api.t('Совпадений: 0/6', 'Matches: 0/6'));
}

/* 8. The Cat Returns — a small turn-based maze. */
function mountMaze(api) {
  const rows = [
    '#######',
    '#.....#',
    '#.###.#',
    '#.#...#',
    '#.#.#.#',
    '#...#G#',
    '#######',
  ];
  const items = [
    { x: 3, y: 1, taken: false },
    { x: 1, y: 4, taken: false },
    { x: 3, y: 5, taken: false },
  ];
  const guard = { x: 5, y: 3, dir: -1 };
  const start = { x: 1, y: 1 };
  const player = { ...start };
  const cols = 7;
  const rowsCount = 7;

  const wrap = h('div', 'mg-game');
  const hint = h('p', 'mg-hint', api.t(
    'Стрелки, WASD или кнопки. Собери три вещи (◆), обойди стражу (✕) и дойди до портала (◇).',
    'Arrow keys, WASD or the buttons. Collect three things (◆), avoid the guard (✕) and reach the portal (◇).',
  ));
  const grid = h('div', 'mg-grid');
  grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  const dpad = h('div', 'mg-dpad');
  const up = button('', '↑', () => move(0, -1));
  const left = button('', '←', () => move(-1, 0));
  const down = button('', '↓', () => move(0, 1));
  const right = button('', '→', () => move(1, 0));
  [up, left, down, right].forEach((b) => { b.setAttribute('aria-label', b.textContent); });
  dpad.append(up, left, down, right);
  wrap.append(hint, grid, dpad);
  api.stage.append(wrap);

  const walls = rows.map((row) => [...row]);
  const open = (x, y) => y >= 0 && y < rowsCount && x >= 0 && x < cols && walls[y][x] !== '#';

  function move(dx, dy) {
    const nx = player.x + dx;
    const ny = player.y + dy;
    if (!open(nx, ny)) return;
    if (nx === guard.x && ny === guard.y) return;
    player.x = nx;
    player.y = ny;
    items.forEach((item) => {
      if (!item.taken && item.x === nx && item.y === ny) {
        item.taken = true;
        api.tone(660, 0.1);
      }
    });
    // guard steps after the player
    const gx = guard.x + guard.dir;
    if (gx <= 3 || gx >= 5) guard.dir *= -1;
    guard.x = clamp(gx, 3, 5);
    if (guard.x === player.x && guard.y === player.y) {
      player.x = start.x;
      player.y = start.y;
      api.status(api.t('Стража заметила. Хару вернулась к входу.', 'The guard noticed. Haru is back at the entrance.'));
    } else {
      const left = items.filter((item) => !item.taken).length;
      if (left === 0 && nx === 5 && ny === 5) {
        api.status(api.t('Портал открыт!', 'The portal is open!'));
        api.complete();
        return;
      }
      api.status(api.t(`Осталось вещей: ${left}`, `Things left: ${left}`));
    }
    render();
  }

  function render() {
    grid.replaceChildren();
    const itemAt = (x, y) => items.some((item) => !item.taken && item.x === x && item.y === y);
    for (let y = 0; y < rowsCount; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const cell = h('div', 'mg-cell');
        if (walls[y][x] === '#') cell.classList.add('is-wall');
        if (x === 5 && y === 5) { cell.classList.add('is-goal'); cell.textContent = '◇'; }
        if (itemAt(x, y)) { cell.classList.add('is-item'); cell.textContent = '◆'; }
        if (x === guard.x && y === guard.y) { cell.classList.add('is-guard'); cell.textContent = '✕'; }
        if (x === player.x && y === player.y) { cell.classList.add('is-hero'); cell.textContent = '✦'; }
        grid.append(cell);
      }
    }
  }

  function onKey(event) {
    const key = event.key.toLowerCase();
    if (['arrowup', 'w'].includes(key)) { event.preventDefault(); move(0, -1); }
    else if (['arrowdown', 's'].includes(key)) { event.preventDefault(); move(0, 1); }
    else if (['arrowleft', 'a'].includes(key)) { event.preventDefault(); move(-1, 0); }
    else if (['arrowright', 'd'].includes(key)) { event.preventDefault(); move(1, 0); }
  }
  window.addEventListener('keydown', onKey);
  api.onCleanup(() => window.removeEventListener('keydown', onKey));
  render();
  api.status(api.t('Осталось вещей: 3', 'Things left: 3'));
}

/* 9. From Up on Poppy Hill — read the semaphore flags. */
function mountSemaphore(api) {
  const wrap = h('div', 'mg-game');
  const hint = h('p', 'mg-hint', api.t(
    'Посмотри на положение флажков и выбери букву, которую они передают. Пять сигналов.',
    'Look at the flag positions and choose the letter they send. Five signals.',
  ));
  const board = h('div', 'mg-flags');
  const armA = h('div', 'mg-flags__arm mg-flags__arm--a');
  const armB = h('div', 'mg-flags__arm mg-flags__arm--b');
  board.append(armA, armB);
  const options = h('div', 'mg-options');
  wrap.append(hint, board, options);
  api.stage.append(wrap);

  const alphabet = {
    A: [180, 270], B: [180, 0], C: [90, 225], D: [0, 270],
    E: [90, 180], K: [45, 135], L: [270, 45], M: [315, 225],
  };
  const letters = Object.keys(alphabet);
  let round = 0;
  let current = '';

  function next() {
    current = letters[Math.floor(Math.random() * letters.length)];
    const wrong = shuffle(letters.filter((l) => l !== current)).slice(0, 3);
    const choices = shuffle([current, ...wrong]);
    const [a, b] = alphabet[current];
    armA.style.setProperty('--a', `${a}deg`);
    armB.style.setProperty('--b', `${b}deg`);
    options.replaceChildren();
    choices.forEach((letter) => {
      options.append(button('mg-btn', letter, () => choose(letter)));
    });
  }

  function choose(letter) {
    if (letter !== current) {
      api.tone(170, 0.1, 'sawtooth', 0.025);
      api.status(api.t('Не эта буква. Посмотри на флажки ещё раз.', 'Not this letter. Look at the flags again.'));
      return;
    }
    round += 1;
    api.tone(640 + round * 35, 0.1);
    if (round >= 5) {
      api.status(api.t('Сигнал принят.', 'Signal received.'));
      api.complete();
      return;
    }
    api.status(api.t(`Верно. Сигнал ${round}/5`, `Correct. Signal ${round}/5`));
    next();
  }

  next();
  api.status(api.t('Сигнал 0/5', 'Signal 0/5'));
}

/* 10. Tales from Earthsea — keep the boat in balance. */
function mountBalance(api) {
  const wrap = h('div', 'mg-game');
  const hint = h('p', 'mg-hint', api.t(
    'Держи лодку в равновесии: стрелки ← → или кнопки. Продержись 18 секунд.',
    'Keep the boat balanced: ← → keys or the buttons. Hold for 18 seconds.',
  ));
  const canvas = canvasGame();
  const bar = h('div', 'mg-bar');
  const fill = h('i');
  bar.append(fill);
  const row = h('div', 'mg-row');
  const btnLeft = button('mg-btn', '←', () => { input = -1; });
  const btnRight = button('mg-btn', '→', () => { input = 1; });
  [btnLeft, btnRight].forEach((b) => {
    b.addEventListener('pointerup', () => { input = 0; });
    b.addEventListener('pointerleave', () => { input = 0; });
    b.addEventListener('pointercancel', () => { input = 0; });
  });
  row.append(btnLeft, btnRight);
  wrap.append(hint, canvas, bar, row);
  api.stage.append(wrap);
  const ctx = canvas.getContext('2d');
  let x = 0;
  let v = 0;
  let input = 0;
  let held = 0;
  let survival = 0;

  function onDown(event) {
    if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') { event.preventDefault(); held = -1; }
    if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') { event.preventDefault(); held = 1; }
  }
  function onUp(event) {
    if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(event.key.toLowerCase())) held = 0;
  }
  window.addEventListener('keydown', onDown);
  window.addEventListener('keyup', onUp);
  api.onCleanup(() => {
    window.removeEventListener('keydown', onDown);
    window.removeEventListener('keyup', onUp);
  });

  function step(dt, time) {
    const seconds = time / 1000;
    const wind = Math.sin(seconds * 0.9) * 115 + Math.sin(seconds * 2.2) * 45;
    const force = wind + (input || held) * 220;
    v += force * dt;
    v *= 0.94;
    x = clamp(x + v * dt, -150, 150);
    if (Math.abs(x) > 112) {
      x = 0;
      v = 0;
      survival = Math.max(0, survival - 2.5);
      api.status(api.t('Лодка качнулась. Держи равновесие!', 'The boat tipped. Hold the balance!'));
    } else {
      survival += dt;
      const heading = Math.abs(x) < 24 ? api.t('ровно', 'steady') : x < 0 ? api.t('влево', 'left') : api.t('вправо', 'right');
      api.status(`${api.t('Равновесие', 'Balance')}: ${Math.min(18, survival).toFixed(1)} / 18 · ${heading}`);
    }
    fill.style.width = `${clamp(survival / 18, 0, 1) * 100}%`;
    if (survival >= 18) {
      api.complete();
      return;
    }
    // draw
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, '#16232b');
    sky.addColorStop(1, '#070c0f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(232, 207, 154, 0.18)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i += 1) {
      const y = 210 + i * 22;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(110, y - 6, 220, y + 6, 440, y - 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(220 + x, 198);
    ctx.rotate(clamp(x / 600 + v / 900, -0.25, 0.25));
    ctx.fillStyle = '#e8cf9a';
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.quadraticCurveTo(0, 26, 46, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b8553a';
    ctx.fillRect(-3, -44, 6, 44);
    ctx.beginPath();
    ctx.moveTo(3, -42);
    ctx.lineTo(30, -28);
    ctx.lineTo(3, -18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  api.status(api.t('Равновесие: 0.0 / 18', 'Balance: 0.0 / 18'));
  api.loop(step);
}

/* 11. Earwig — mix the potion exactly. */
function mountRecipe(api) {
  const wrap = h('div', 'mg-game');
  const hint = h('p', 'mg-hint', api.t(
    'Собери зелье по рецепту: добавляй и убирай ингредиенты, потом нажми «Сварить». Четыре заклинания.',
    'Mix the potion to the recipe: add or remove ingredients, then press Brew. Four spells.',
  ));
  const recipeEl = h('p', 'mg-hint');
  const list = h('div', 'mg-row');
  list.style.flexDirection = 'column';
  list.style.alignItems = 'stretch';
  const brew = button('mg-btn mg-btn--gold', api.t('Сварить', 'Brew'), () => check());
  wrap.append(hint, recipeEl, list, brew);
  api.stage.append(wrap);

  const names = api.lang === 'en'
    ? { dew: 'Moon dew', wing: 'Moth wing', root: 'Black root' }
    : { dew: 'Лунная роса', wing: 'Крыло мотылька', root: 'Чёрный корень' };
  const recipes = api.lang === 'en'
    ? [
      { dew: 2, wing: 1, root: 0 },
      { dew: 1, wing: 2, root: 1 },
      { dew: 3, wing: 0, root: 2 },
      { dew: 2, wing: 2, root: 2 },
    ]
    : [
      { dew: 2, wing: 1, root: 0 },
      { dew: 1, wing: 2, root: 1 },
      { dew: 3, wing: 0, root: 2 },
      { dew: 2, wing: 2, root: 2 },
    ];
  let round = 0;
  const counts = { dew: 0, wing: 0, root: 0 };
  const countEls = {};

  function renderRecipe() {
    const r = recipes[round];
    recipeEl.textContent = api.t(
      `Рецепт ${round + 1}/4: ${names.dew} — ${r.dew}, ${names.wing} — ${r.wing}, ${names.root} — ${r.root}.`,
      `Recipe ${round + 1}/4: ${names.dew} — ${r.dew}, ${names.wing} — ${r.wing}, ${names.root} — ${r.root}.`,
    );
  }

  function renderList() {
    list.replaceChildren();
    Object.keys(names).forEach((key) => {
      const row = h('div', 'mg-row');
      const label = h('span', 'mg-pill', names[key]);
      const minus = button('mg-btn', '−', () => change(key, -1));
      const value = h('strong', '', String(counts[key]));
      value.style.minWidth = '22px';
      value.style.textAlign = 'center';
      const plus = button('mg-btn', '+', () => change(key, 1));
      countEls[key] = value;
      row.append(label, minus, value, plus);
      list.append(row);
    });
  }

  function change(key, delta) {
    counts[key] = clamp(counts[key] + delta, 0, 5);
    if (countEls[key]) countEls[key].textContent = String(counts[key]);
    api.tone(300 + counts[key] * 40, 0.05, 'triangle', 0.025);
  }

  function check() {
    const need = recipes[round];
    const ok = Object.keys(need).every((key) => counts[key] === need[key]);
    if (!ok) {
      api.tone(160, 0.14, 'sawtooth', 0.03);
      api.status(api.t('Зелье шипит и гаснет. Проверь рецепт.', 'The potion hisses and fades. Check the recipe.'));
      return;
    }
    round += 1;
    api.tone(620 + round * 60, 0.16);
    if (round >= recipes.length) {
      api.status(api.t('Все четыре зелья готовы.', 'All four potions are ready.'));
      api.complete();
      return;
    }
    counts.dew = 0;
    counts.wing = 0;
    counts.root = 0;
    renderRecipe();
    renderList();
    api.status(api.t(`Зелье готово. Осталось рецептов: ${recipes.length - round}`, `Potion brewed. Recipes left: ${recipes.length - round}`));
  }

  renderRecipe();
  renderList();
  api.status(api.t('Зелье 0/4', 'Potions 0/4'));
}

/* 12. Arrietty — quiet borrowing on a grid. */
function mountBorrow(api) {
  const cols = 8;
  const rows = 5;
  const wallRows = [
    '........',
    '.##..##.',
    '........',
    '..####..',
    '........',
  ];
  const walls = wallRows.map((row) => [...row]);
  const items = [
    { x: 7, y: 0, got: false },
    { x: 0, y: 0, got: false },
    { x: 3, y: 2, got: false },
  ];
  const start = { x: 0, y: 4 };
  const exit = { x: 7, y: 4 };
  const player = { ...start };
  const guard = { x: 2, y: 2, dir: 1 };

  const wrap = h('div', 'mg-game');
  const hint = h('p', 'mg-hint', api.t(
    'Стрелки, WASD или кнопки. Собери три вещи (◆) и дойди до выхода (◇). Свет сторожа виден на его ряду.',
    'Arrow keys, WASD or the buttons. Collect three things (◆) and reach the exit (◇). The guard’s light marks his row.',
  ));
  const grid = h('div', 'mg-grid');
  grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  const dpad = h('div', 'mg-dpad');
  const up = button('', '↑', () => move(0, -1));
  const left = button('', '←', () => move(-1, 0));
  const down = button('', '↓', () => move(0, 1));
  const right = button('', '→', () => move(1, 0));
  dpad.append(up, left, down, right);
  wrap.append(hint, grid, dpad);
  api.stage.append(wrap);

  const open = (x, y) => x >= 0 && x < cols && y >= 0 && y < rows && walls[y][x] !== '#';

  function move(dx, dy) {
    const nx = player.x + dx;
    const ny = player.y + dy;
    if (!open(nx, ny)) return;
    if (nx === guard.x && ny === guard.y) return;
    player.x = nx;
    player.y = ny;
    items.forEach((item) => {
      if (!item.got && item.x === nx && item.y === ny) {
        item.got = true;
        api.tone(680, 0.09);
      }
    });
    guard.x += guard.dir;
    if (guard.x >= 6 || guard.x <= 1) guard.dir *= -1;
    if (guard.x === player.x && guard.y === player.y) {
      player.x = start.x;
      player.y = start.y;
      api.status(api.t('Хару заметила. Вернись к выходу тихо.', 'Haru noticed. Go back to the exit quietly.'));
    } else {
      const left = items.filter((item) => !item.got).length;
      if (left === 0 && nx === exit.x && ny === exit.y) {
        api.status(api.t('Ариэтти вернулась с добычей.', 'Arrietty is back with her borrowings.'));
        api.complete();
        return;
      }
      api.status(api.t(`Осталось вещей: ${left}`, `Things left: ${left}`));
    }
    render();
  }

  function render() {
    grid.replaceChildren();
    const itemAt = (x, y) => items.some((item) => !item.got && item.x === x && item.y === y);
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const cell = h('div', 'mg-cell');
        if (walls[y][x] === '#') cell.classList.add('is-wall');
        if (y === guard.y) cell.classList.add('is-visible');
        if (x === exit.x && y === exit.y) { cell.classList.add('is-goal'); cell.textContent = '◇'; }
        if (itemAt(x, y)) { cell.classList.add('is-item'); cell.textContent = '◆'; }
        if (x === guard.x && y === guard.y) { cell.classList.add('is-guard'); cell.textContent = '✕'; }
        if (x === player.x && y === player.y) { cell.classList.add('is-hero'); cell.textContent = '✦'; }
        grid.append(cell);
      }
    }
  }

  function onKey(event) {
    const key = event.key.toLowerCase();
    if (['arrowup', 'w'].includes(key)) { event.preventDefault(); move(0, -1); }
    else if (['arrowdown', 's'].includes(key)) { event.preventDefault(); move(0, 1); }
    else if (['arrowleft', 'a'].includes(key)) { event.preventDefault(); move(-1, 0); }
    else if (['arrowright', 'd'].includes(key)) { event.preventDefault(); move(1, 0); }
  }
  window.addEventListener('keydown', onKey);
  api.onCleanup(() => window.removeEventListener('keydown', onKey));
  render();
  api.status(api.t('Осталось вещей: 3', 'Things left: 3'));
}

/* 13. When Marnie Was There — 3x3 sliding picture. */
function mountSlide(api) {
  const wrap = h('div', 'mg-game');
  const hint = h('p', 'mg-hint', api.t(
    'Нажимай на фрагмент рядом с пустым местом, чтобы переставить его. Собери картину.',
    'Tap a tile next to the empty space to move it. Restore the picture.',
  ));
  const board = h('div', 'mg-slide');
  const image = 'url("img/scenes/marnie/still-4.webp")';
  let tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  // Shuffle with legal moves so the puzzle stays solvable.
  const neighbours = (i) => {
    const x = i % 3;
    const y = Math.floor(i / 3);
    const out = [];
    if (x > 0) out.push(i - 1);
    if (x < 2) out.push(i + 1);
    if (y > 0) out.push(i - 3);
    if (y < 2) out.push(i + 3);
    return out;
  };
  for (let i = 0; i < 90; i += 1) {
    const blank = tiles.indexOf(8);
    const choices = neighbours(blank);
    const pick = choices[Math.floor(Math.random() * choices.length)];
    [tiles[blank], tiles[pick]] = [tiles[pick], tiles[blank]];
  }
  if (tiles.every((v, i) => v === i)) {
    const blank = tiles.indexOf(8);
    const pick = neighbours(blank)[0];
    [tiles[blank], tiles[pick]] = [tiles[pick], tiles[blank]];
  }

  function render() {
    board.replaceChildren();
    tiles.forEach((tile, index) => {
      const el = button(tile === 8 ? 'is-blank' : '', '', () => click(index));
      if (tile !== 8) {
        el.style.backgroundImage = image;
        el.style.backgroundPosition = `${(tile % 3) * 50}% ${Math.floor(tile / 3) * 50}%`;
        el.setAttribute('aria-label', api.t(`Фрагмент ${tile + 1}`, `Tile ${tile + 1}`));
      }
      board.append(el);
    });
  }

  function click(index) {
    const blank = tiles.indexOf(8);
    if (!neighbours(blank).includes(index)) return;
    [tiles[blank], tiles[index]] = [tiles[index], tiles[blank]];
    api.tone(360, 0.05, 'triangle', 0.02);
    render();
    if (tiles.every((value, i) => value === i)) {
      api.status(api.t('Картина собрана.', 'The picture is restored.'));
      api.complete();
    }
  }

  wrap.append(hint, board);
  api.stage.append(wrap);
  render();
  api.status(api.t('Фрагментов на месте: 0/8', 'Tiles in place: 0/8'));
}

/* 14. The Red Turtle — draw one continuous line to the island. */
function mountTrace(api) {
  const wrap = h('div', 'mg-game');
  const hint = h('p', 'mg-hint', api.t(
    'Начни на плоту и веди линию к острову, обходя камни. Отпустишь — след сотрётся.',
    'Start on the raft and draw a line to the island around the rocks. Lift your hand and the trace fades.',
  ));
  const canvas = canvasGame();
  wrap.append(canvas, hint);
  api.stage.append(wrap);
  const ctx = canvas.getContext('2d');
  const start = { x: 34, y: 165, r: 26 };
  const goal = { x: 404, y: 165, r: 24 };
  const rocks = [
    { x: 118, y: 105, r: 24 }, { x: 150, y: 225, r: 28 },
    { x: 220, y: 150, r: 20 }, { x: 282, y: 88, r: 26 },
    { x: 296, y: 236, r: 24 }, { x: 350, y: 150, r: 18 },
  ];
  let drawing = false;
  let trail = [];
  let won = false;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sand = ctx.createLinearGradient(0, 0, canvas.width, 0);
    sand.addColorStop(0, '#1a2423');
    sand.addColorStop(0.5, '#1d2828');
    sand.addColorStop(1, '#2a3330');
    ctx.fillStyle = sand;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // tide bands
    ctx.strokeStyle = 'rgba(232, 207, 154, 0.12)';
    ctx.lineWidth = 1;
    for (let y = 40; y < canvas.height; y += 42) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(120, y - 8, 300, y + 8, 440, y);
      ctx.stroke();
    }
    // raft
    ctx.fillStyle = '#b8553a';
    ctx.beginPath();
    ctx.ellipse(start.x, start.y, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // island
    ctx.fillStyle = 'rgba(232, 207, 154, 0.22)';
    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8cf9a';
    ctx.stroke();
    // rocks
    rocks.forEach((rock) => {
      ctx.fillStyle = '#0a0e0f';
      ctx.beginPath();
      ctx.arc(rock.x, rock.y, rock.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(184, 85, 58, 0.55)';
      ctx.stroke();
    });
    // trail
    ctx.strokeStyle = '#e8cf9a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);
      trail.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.stroke();
    }
  }

  function reset(message) {
    drawing = false;
    trail = [];
    api.status(message);
    draw();
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (won) return;
    const p = pointerPos(canvas, event);
    if (Math.hypot(p.x - start.x, p.y - start.y) > start.r + 22) {
      api.status(api.t('Начни с плота слева.', 'Start from the raft on the left.'));
      return;
    }
    canvas.setPointerCapture?.(event.pointerId);
    drawing = true;
    trail = [p];
    draw();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drawing || won) return;
    const p = pointerPos(canvas, event);
    const last = trail[trail.length - 1];
    if (last && Math.hypot(p.x - last.x, p.y - last.y) < 3) return;
    const rockHit = rocks.find((rock) => Math.hypot(p.x - rock.x, p.y - rock.y) < rock.r + 4);
    if (rockHit) {
      reset(api.t('След коснулся камня. Начни заново.', 'The line touched a rock. Start again.'));
      return;
    }
    trail.push(p);
    draw();
    if (Math.hypot(p.x - goal.x, p.y - goal.y) < goal.r) {
      won = true;
      drawing = false;
      api.status(api.t('След дошёл до острова.', 'The line reached the island.'));
      api.complete();
    }
  });
  canvas.addEventListener('pointerup', () => {
    if (!drawing || won) return;
    reset(api.t('Линия оборвалась. Проведи её одним движением.', 'The line broke. Draw it in one movement.'));
  });
  canvas.addEventListener('pointercancel', () => {
    if (drawing && !won) reset(api.t('Линия оборвалась. Попробуй ещё раз.', 'The line broke. Try again.'));
  });
  api.onCleanup(() => { drawing = false; });
  draw();
  api.status(api.t('Начни с плота слева.', 'Start from the raft on the left.'));
}

export const games = {
  'grave-fireflies': mountFireflies,
  'only-yesterday': mountReel,
  'pom-poko': mountPomPoko,
  'yamadas': mountYamadas,
  'kaguya': mountBrush,
  'ocean-waves': mountRadio,
  'whisper-of-the-heart': mountCards,
  'the-cat-returns': mountMaze,
  'poppy-hill': mountSemaphore,
  'tales-from-earthsea': mountBalance,
  'earwig': mountRecipe,
  'arrietty': mountBorrow,
  'marnie': mountSlide,
  'the-red-turtle': mountTrace,
};
