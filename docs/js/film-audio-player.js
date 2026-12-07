import { get as getSettings } from './settings.js';

const AUDIO_JSON = 'data/audio.json';

const HANDOFF_KEY = 'ghibli.audio.handoff';
const HANDOFF_TTL = 15 * 60 * 1000;

function savePlayerHandoff(player) {
  if (!player?.audio || !player.state?.current) return false;
  try {
    sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({
      filmId: player.filmId,
      trackId: player.state.current.id,
      file: player.state.current.file,
      time: player.audio.currentTime || 0,
      playing: !player.audio.paused,
      muted: player.audio.muted || localStorage.getItem('ghibli.muted') === '1',
      at: Date.now(),
    }));
    return true;
  } catch (error) {
    return false;
  }
}

function stashPlayingHandoff() {
  const players = [...document.querySelectorAll('film-audio-player')];
  const playing = players.find((player) => player.audio && !player.audio.paused);
  const source = playing || players.find((player) => player.audio && player.state?.current);
  if (source) savePlayerHandoff(source);
}

window.addEventListener('pagehide', stashPlayingHandoff);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stashPlayingHandoff();
});

function filmIdFromUrl() {
  try { return new URLSearchParams(location.search).get('id'); } catch (e) { return null; }
}

class FilmAudioPlayer extends HTMLElement {
  constructor() {
    super();
    this.state = { tracks: [], current: null, playing: false, open: false };
    this.audio = null;
    this.filmId = null;
    this.compact = false;
    this.uid = Math.random().toString(36).slice(2);
  }

  connectedCallback() {
    this.filmId = this.getAttribute('film-id') || filmIdFromUrl();
    this.compact = this.hasAttribute('compact');
    this.resume = this.hasAttribute('resume') || (this.compact && /film\.html$/.test(location.pathname));
    if (!this.compact && this.parentElement && this.parentElement !== document.body) {
      document.body.append(this);
      return;
    }
    this.renderShell();
    this.load(this.filmId);
    document.addEventListener('visibilitychange', this.onVisibility);
    document.addEventListener('ghibli:mute', this.onMute);
    document.addEventListener('settings:change', this.onSettings);
    window.addEventListener('ghibli-audio-play', this.onAudioPlay);
    this._stopClick = (e) => { e.preventDefault(); };
    this.addEventListener('click', this._stopClick, true);
  }

  disconnectedCallback() {
    document.removeEventListener('visibilitychange', this.onVisibility);
    document.removeEventListener('ghibli:mute', this.onMute);
    document.removeEventListener('settings:change', this.onSettings);
    window.removeEventListener('ghibli-audio-play', this.onAudioPlay);
    this.removeEventListener('click', this._stopClick, true);
    if (this.audio) { try { this.audio.pause(); } catch (e) {} }
  }

  onMute = (e) => {
    if (!this.audio) return;
    this.audio.muted = !!e.detail?.muted;
    if (e.detail?.muted) {
      this.audio.pause();
      this.state.playing = false;
      this.updatePlay();
    }
  };

  onVisibility = () => {
    if (!this.audio) return;
    if (document.hidden) {
      if (!this.audio.paused) { this._wasPlaying = true; this.audio.pause(); }
    } else if (this._wasPlaying) {
      this.audio.play().catch(() => {});
      this._wasPlaying = false;
    }
  };

  onAudioPlay = (e) => {
    if (!this.audio || e?.detail?.uid === this.uid) return;
    try { this.audio.pause(); } catch (e) { /* ignore */ }
    this.state.playing = false;
    this.updatePlay();
  };

  onSettings = (e) => {
    if (!this.audio) return;
    const s = e?.detail || {};
    this.audio.volume = (typeof s.volume === 'number') ? s.volume : getSettings().volume;
    if (s.sound === false) {
      try { this.audio.pause(); } catch (e) { /* ignore */ }
      this.state.playing = false;
      this.updatePlay();
    }
  };

  renderShell() {
    if (this.compact) {
      this.innerHTML = `
        <div class="fap-compact">
          <button class="fap-play" type="button" aria-label="Play">▶</button>
          <div class="fap-title">Loading…</div>
          <button class="fap-arrow" type="button" aria-label="Tracks" aria-expanded="false">Треки ▾</button>
        </div>
        <div class="fap-progress">
          <input class="fap-seek" type="range" min="0" max="1000" value="0" aria-label="Seek">
          <span class="fap-time">0:00 / 0:00</span>
        </div>
        <div class="fap-list-wrap">
          <div class="fap-list"></div>
        </div>
      `;
    } else {
      this.innerHTML = `
        <div class="fap-widget">
          <div class="fap-row">
            <button class="fap-play" type="button">▶</button>
            <div class="fap-title">Loading…</div>
            <button class="fap-min" type="button" aria-label="Свернуть плеер" title="Свернуть">−</button>
            <button class="fap-arrow" type="button">▾</button>
          </div>
          <div class="fap-progress">
            <input class="fap-seek" type="range" min="0" max="1000" value="0" aria-label="Seek">
            <span class="fap-time">0:00 / 0:00</span>
          </div>
          <div class="fap-list"></div>
        </div>
      `;
    }
    this.playBtn = this.querySelector('.fap-play');
    this.titleEl = this.querySelector('.fap-title');
    this.listEl = this.querySelector('.fap-list');
    this.seekEl = this.querySelector('.fap-seek');
    this.timeEl = this.querySelector('.fap-time');
    this._scrubbing = false;
    this.playBtn.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); this.togglePlay(); });
    const arrow = this.querySelector('.fap-arrow');
    if (arrow) arrow.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); this.toggleList(); });
    this.minBtn = this.querySelector('.fap-min');
    this.bubbleBtn = this.querySelector('.fap-bubble');
    if (!this.compact) {
      this.bubbleBtn = document.createElement('button');
      this.bubbleBtn.className = 'fap-bubble';
      this.bubbleBtn.type = 'button';
      this.bubbleBtn.setAttribute('aria-label', 'Открыть плеер');
      this.bubbleBtn.textContent = '♪';
      this.bubbleBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (this._suppressBubbleClick) { this._suppressBubbleClick = false; return; }
        this.setMin(false);
      });
      this.append(this.bubbleBtn);
      this.bindBubbleDrag();
    }
    if (this.minBtn) {
      this.minBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        this.setMin(!this.classList.contains('is-min'));
      });
      try {
        const storedMin = localStorage.getItem('fap-min');
        if (storedMin === '1') this.setMin(true);
        // On phones and short landscape screens the full floating panel is
        // too large for the first paint: start as the small bubble so it
        // cannot cover the hero copy or cause a large layout shift.
        else if (storedMin === null && window.matchMedia('(max-width: 720px), (max-height: 520px)').matches) {
          this.setMin(true);
          // Park it above the hall map / trail instead of on top of them.
          if (this.bubbleBtn) {
            this.bubbleBtn.style.setProperty('left', 'auto', 'important');
            this.bubbleBtn.style.setProperty('top', 'auto', 'important');
            this.bubbleBtn.style.setProperty('right', '16px', 'important');
            this.bubbleBtn.style.setProperty('bottom', '80px', 'important');
          }
        }
      } catch (e) { /* private mode */ }
    }
    if (this.seekEl) {
      ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((ev) => {
        this.seekEl.addEventListener(ev, (e) => { e.stopPropagation(); });
      });
      this.seekEl.addEventListener('input', () => { this._scrubbing = true; });
      this.seekEl.addEventListener('change', () => {
        if (this.audio && Number.isFinite(this.audio.duration)) {
          this.audio.currentTime = (Number(this.seekEl.value) / 1000) * this.audio.duration;
        }
        this._scrubbing = false;
        this.updateProgress();
      });
    }
    const progressWrap = this.querySelector('.fap-progress');
    if (progressWrap) {
      ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((ev) => {
        progressWrap.addEventListener(ev, (e) => { e.stopPropagation(); });
      });
    }
    this.initDrag();
  }

  initDrag() {
    const widget = this.querySelector('.fap-widget') || this.querySelector('.fap-compact');
    if (!widget) return;
    if (!this.compact && this.filmId === 'nausicaa') widget.style.positionAnchor = 'none';
    widget.style.touchAction = 'none';
    let dragging = false;
    let startX = 0, startY = 0, startLeft = 0, startTop = 0;
    widget.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, input, select, a, .fap-list')) return;
      dragging = true;
      try { widget.setPointerCapture(e.pointerId); } catch (err) {}
      const rect = widget.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      startLeft = rect.left;
      startTop = rect.top;
      widget.style.right = 'auto';
      widget.style.bottom = 'auto';
      widget.style.left = startLeft + 'px';
      widget.style.top = startTop + 'px';
      e.preventDefault();
    });
    widget.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      widget.style.left = (startLeft + (e.clientX - startX)) + 'px';
      widget.style.top = (startTop + (e.clientY - startY)) + 'px';
    });
    const finish = (e) => {
      if (!dragging) return;
      dragging = false;
      try { widget.releasePointerCapture(e.pointerId); } catch (err) {}
      if (!this.compact) {
        try { localStorage.setItem('ghibli-audio-player-pos', JSON.stringify({ left: widget.style.left, top: widget.style.top })); } catch (err) {}
      }
    };
    widget.addEventListener('pointerup', finish);
    widget.addEventListener('pointercancel', finish);
    let restored = false;
    try {
      if (this.filmId === 'nausicaa') localStorage.removeItem('ghibli-audio-player-pos');
      const saved = this.filmId === 'nausicaa' ? null : JSON.parse(localStorage.getItem('ghibli-audio-player-pos') || 'null');
      if (!this.compact && saved && saved.left && saved.top) {
        const maxLeft = Math.max(8, window.innerWidth - widget.offsetWidth - 8);
        const maxTop = Math.max(8, window.innerHeight - widget.offsetHeight - 8);
        const left = Math.min(maxLeft, Math.max(8, parseFloat(saved.left) || 16));
        const top = Math.min(maxTop, Math.max(8, parseFloat(saved.top) || 16));
        widget.style.right = 'auto';
        widget.style.bottom = 'auto';
        widget.style.left = left + 'px';
        widget.style.top = top + 'px';
        restored = true;
      }
    } catch (e) {}
    if (!restored && !this.compact && this.filmId === 'nausicaa') {
      widget.style.right = '16px';
      widget.style.bottom = '16px';
      widget.style.left = 'auto';
      widget.style.top = 'auto';
    }
  }

  async load(filmId) {
    try {
      const res = await fetch(AUDIO_JSON);
      const data = await res.json();
      const info = data.films?.[filmId];
      const tracks = info?.tracks || [];
      if (!tracks.length) {
        this.titleEl.textContent = 'Soundtrack coming soon';
        this.playBtn.disabled = true;
        const arrow = this.querySelector('.fap-arrow');
        if (arrow) arrow.disabled = true;
        return;
      }
      this.state.tracks = tracks;
      const mainId = info.main_track_id;
      const main = tracks.find(t => t.id === mainId) || tracks.find(t => t.is_main) || tracks[0];
      this.state.current = main;
      this.titleEl.textContent = main.title;
      this.buildList();
      this.audio = new Audio();
      if (this.filmId === 'laputa') this.audio.preload = 'none';
      this.audio.src = main.file;
      this.audio.volume = getSettings().volume;
      this.audio.addEventListener('error', () => {
        this.playBtn.disabled = true;
        this.titleEl.textContent = main.title + ' (file missing)';
        this.playBtn.classList.remove('playing');
      });
      this.audio.addEventListener('ended', () => {
        const list = Array.isArray(this.state.tracks) ? this.state.tracks : [];
        if (list.length < 2) { this.state.playing = false; this.updatePlay(); return; }
        const main = list.find((t) => t.id === info.main_track_id) || list.find((t) => t.is_main) || list[0];
        const ordered = [main, ...list.filter((t) => t !== main)];
        const idx = ordered.findIndex((t) => t.id === this.state.current?.id);
        const next = ordered[(idx + 1) % ordered.length];
        this.state.current = next; this.titleEl.textContent = next.title; this.audio.src = next.file; this.buildList();
        this.audio.play().then(() => { this.state.playing = true; this.updatePlay(); window.dispatchEvent(new CustomEvent('ghibli-audio-play', { detail: { id: this.filmId, uid: this.uid } })); }).catch(() => { this.state.playing = false; this.updatePlay(); });
      });
      this.audio.addEventListener('timeupdate', () => this.updateProgress());
      this.audio.addEventListener('loadedmetadata', () => this.updateProgress());

      if (this.resume) this.restoreHandoff();

      if (!this.compact && getSettings().sound && !(window.audioManager && window.audioManager.isMuted && window.audioManager.isMuted())) {
        this.audio.play().then(() => {
          this.state.playing = true;
          this.updatePlay();
          window.dispatchEvent(new CustomEvent('ghibli-audio-play', { detail: { id: this.filmId, uid: this.uid } }));
        }).catch(() => { this.state.playing = false; this.updatePlay(); });
      }
    } catch (e) {
      this.titleEl.textContent = 'Audio manifest missing';
      this.playBtn.disabled = true;
    }
  }

  restoreHandoff() {
    let handoff = null;
    try { handoff = JSON.parse(sessionStorage.getItem(HANDOFF_KEY) || 'null'); } catch (error) { /* private */ }
    if (!handoff || handoff.filmId !== this.filmId) return;
    if (!Number.isFinite(handoff.at) || Date.now() - handoff.at > HANDOFF_TTL) return;
    const track = this.state.tracks.find((item) => item.id === handoff.trackId)
      || this.state.tracks.find((item) => item.file === handoff.file);
    if (!track) return;
    this.state.current = track;
    this.titleEl.textContent = track.title;
    this.audio.src = track.file;
    this.audio.load();
    this.buildList();
    const applyTime = () => {
      try { this.audio.currentTime = Math.max(0, Number(handoff.time) || 0); } catch (error) { /* metadata */ }
      this.updateProgress();
    };
    if (this.audio.readyState >= 1) applyTime();
    else this.audio.addEventListener('loadedmetadata', applyTime, { once: true });
    if (!handoff.playing || handoff.muted) {
      this.state.playing = false;
      this.updatePlay();
      return;
    }
    this.audio.volume = getSettings().volume;
    this.audio.play().then(() => {
      this.state.playing = true;
      this.updatePlay();
      this.updateProgress();
      window.dispatchEvent(new CustomEvent('ghibli-audio-play', { detail: { id: this.filmId, uid: this.uid } }));
    }).catch(() => {
      // A new document may block unmuted playback. Start muted at the same
      // position and restore sound on the first real gesture.
      this.audio.muted = true;
      this.audio.play().then(() => {
        this.state.playing = true;
        this.updatePlay();
        const unmute = () => {
          if (!this.audio) return;
          this.audio.muted = false;
          this.audio.volume = getSettings().volume;
          this.updatePlay();
          document.removeEventListener('pointerdown', unmute);
          document.removeEventListener('keydown', unmute);
        };
        document.addEventListener('pointerdown', unmute, { once: true });
        document.addEventListener('keydown', unmute, { once: true });
      }).catch(() => {
        this.state.playing = false;
        this.updatePlay();
      });
    });
  }

  saveHandoff() { return savePlayerHandoff(this); }

  buildList() {
    this.listEl.innerHTML = '';
    this.state.tracks.forEach((t) => {
      const btn = document.createElement('button');
      btn.className = 'fap-item' + (t.id === this.state.current?.id ? ' active' : '');
      btn.type = 'button';
      btn.textContent = t.title;
      btn.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); this.selectTrack(t); });
      this.listEl.append(btn);
    });
  }

  toggleList() {
    if (!this.state.tracks.length) return;
    this.state.open = !this.state.open;
    this.classList.toggle('fap-open', this.state.open);
    const wrap = this.querySelector('.fap-list-wrap');
    if (wrap) wrap.classList.toggle('open', this.state.open);
    const arrow = this.querySelector('.fap-arrow');
    if (arrow) {
      arrow.setAttribute('aria-expanded', this.state.open ? 'true' : 'false');
      arrow.textContent = this.state.open ? 'Скрыть ▴' : 'Треки ▾';
    }
  }

  selectTrack(track) {
    const wasPlaying = this.state.playing;
    this.state.current = track;
    this.titleEl.textContent = track.title;
    if (this.audio) {
      this.audio.pause();
      this.audio.src = track.file;
      this.audio.load();
      if (wasPlaying) {
        this.audio.play().then(() => {
          this.state.playing = true;
          this.updatePlay();
          window.dispatchEvent(new CustomEvent('ghibli-audio-play', { detail: { id: this.filmId, uid: this.uid } }));
        }).catch(() => {});
      }
    }
    this.buildList();
  }

  togglePlay() {
    if (!this.audio) return;
    if (this.state.playing) {
      this.audio.pause();
      this.state.playing = false;
    } else {
      this.audio.play().then(() => {
        this.state.playing = true;
        this.updatePlay();
        window.dispatchEvent(new CustomEvent('ghibli-audio-play', { detail: { id: this.filmId, uid: this.uid } }));
      }).catch(() => {});
      this.state.playing = true;
    }
    this.updatePlay();
  }

  setMin(min) {
    const widget = this.querySelector('.fap-widget');
    if (!min && this.classList.contains('is-min') && widget && this.bubbleBtn) {
      const b = this.bubbleBtn.getBoundingClientRect();
      const w = Math.min(340, Math.max(240, widget.offsetWidth || 320));
      const left = Math.max(8, Math.min(window.innerWidth - w - 8, b.left));
      const top = Math.max(8, Math.min(window.innerHeight - 140, b.top));
      widget.style.setProperty('left', `${left}px`, 'important');
      widget.style.setProperty('top', `${top}px`, 'important');
      widget.style.setProperty('right', 'auto', 'important');
      widget.style.setProperty('bottom', 'auto', 'important');
      widget.style.setProperty('position-anchor', 'none', 'important');
      try { localStorage.setItem('ghibli-audio-player-pos', JSON.stringify({ left: widget.style.left, top: widget.style.top })); } catch (e) { /* private */ }
    }
    if (min && widget && this.bubbleBtn) {
      const r = widget.getBoundingClientRect();
      const left = Math.max(8, Math.min(window.innerWidth - 62, r.left));
      const top = Math.max(8, Math.min(window.innerHeight - 62, r.top));
      this.bubbleBtn.style.left = `${left}px`;
      this.bubbleBtn.style.top = `${top}px`;
      this.bubbleBtn.style.right = 'auto';
      this.bubbleBtn.style.bottom = 'auto';
      try { localStorage.setItem('fap-bubble-pos', JSON.stringify({ left, top })); } catch (e) { /* private */ }
    }
    this.classList.toggle('is-min', min);
    if (this.minBtn) {
      this.minBtn.textContent = min ? '+' : '−';
      this.minBtn.setAttribute('aria-label', min ? 'Развернуть плеер' : 'Свернуть плеер');
      this.minBtn.title = min ? 'Развернуть' : 'Свернуть';
    }
    try { localStorage.setItem('fap-min', min ? '1' : '0'); } catch (e) { /* private mode */ }
  }

  bindBubbleDrag() {
    const el = this.bubbleBtn;
    if (!el) return;
    try {
      const saved = JSON.parse(localStorage.getItem('fap-bubble-pos') || 'null');
      if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
        el.style.left = `${saved.left}px`;
        el.style.top = `${saved.top}px`;
        el.style.right = 'auto';
        el.style.bottom = 'auto';
      }
    } catch (e) { /* private */ }
    let drag = null;
    el.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0) return;
      ev.preventDefault();
      const r = el.getBoundingClientRect();
      drag = { dx: ev.clientX - r.left, dy: ev.clientY - r.top, x0: ev.clientX, y0: ev.clientY, moved: false };
      try { el.setPointerCapture(ev.pointerId); } catch (e) { drag = null; }
    });
    el.addEventListener('pointermove', (ev) => {
      if (!drag) return;
      if (Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) > 6) drag.moved = true;
      const left = Math.max(8, Math.min(window.innerWidth - 62, ev.clientX - drag.dx));
      const top = Math.max(8, Math.min(window.innerHeight - 62, ev.clientY - drag.dy));
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
      el.style.right = 'auto';
      el.style.bottom = 'auto';
    });
    el.addEventListener('pointerup', (ev) => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      if (moved) this._suppressBubbleClick = true;
      const left = parseFloat(el.style.left) || 16;
      const top = parseFloat(el.style.top) || 16;
      try { localStorage.setItem('fap-bubble-pos', JSON.stringify({ left, top })); } catch (e) { /* private */ }
      try { el.releasePointerCapture(ev.pointerId); } catch (e) { /* noop */ }
    });
  }

  updatePlay() {
    if (this.bubbleBtn) this.bubbleBtn.textContent = this.state.playing ? '❚❚' : '♪';
    this.playBtn.textContent = this.state.playing ? '⏸' : '▶';
    this.playBtn.classList.toggle('playing', this.state.playing);
  }

  formatTime(sec) {
    if (!Number.isFinite(sec)) return '0:00';
    const s = Math.max(0, Math.floor(sec));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  updateProgress() {
    if (!this.audio || !this.seekEl || !this.timeEl) return;
    const dur = this.audio.duration;
    const cur = this.audio.currentTime;
    if (!this._scrubbing && Number.isFinite(dur) && dur > 0) {
      this.seekEl.value = String(Math.round((cur / dur) * 1000));
    }
    this.timeEl.textContent = this.formatTime(cur) + ' / ' + this.formatTime(dur);
  }
}

if (!customElements.get('film-audio-player')) {
  customElements.define('film-audio-player', FilmAudioPlayer);
}

// auto-mount on film pages
if (/film\.html$/.test(location.pathname)) {
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
}
function mount() {
  if (document.querySelector('film-audio-player')) return;
  const el = document.createElement('film-audio-player');
  document.body.append(el);
}
