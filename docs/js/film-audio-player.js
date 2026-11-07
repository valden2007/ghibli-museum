const AUDIO_JSON = 'data/audio.json';

function filmIdFromUrl() {
  try { return new URLSearchParams(location.search).get('id'); } catch (e) { return null; }
}

class FilmAudioPlayer extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.state = { tracks: [], current: null, playing: false, open: false };
    this.audio = null;
  }

  connectedCallback() {
    const id = this.getAttribute('film-id') || filmIdFromUrl();
    this.renderShell();
    this.load(id);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  disconnectedCallback() {
    document.removeEventListener('visibilitychange', this.onVisibility);
    if (this.audio) { try { this.audio.pause(); } catch (e) {} }
  }

  onVisibility = () => {
    if (!this.audio) return;
    if (document.hidden) {
      if (!this.audio.paused) { this._wasPlaying = true; this.audio.pause(); }
    } else if (this._wasPlaying) {
      this.audio.play().catch(() => {});
      this._wasPlaying = false;
    }
  };

  renderShell() {
    this.shadowRoot.innerHTML = `
      <style>
        :host { position: fixed; right: 16px; bottom: 16px; z-index: 60; font-family: system-ui, sans-serif; }
        .widget { background: rgba(20,24,20,0.85); color: #e8e4d7; border-radius: 12px; padding: 10px 12px; min-width: 220px; box-shadow: 0 8px 24px rgba(0,0,0,.35); backdrop-filter: blur(6px); }
        .row { display: flex; align-items: center; gap: 10px; }
        .play { width: 40px; height: 40px; border-radius: 50%; border: none; background: #4a7c59; color: #fff; font-size: 16px; cursor: pointer; }
        .play.playing { animation: pulse 1.4s ease-in-out infinite; }
        @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.08); } }
        .title { flex: 1; font-size: 13px; line-height: 1.2; }
        .arrow { background: none; border: none; color: #e8e4d7; cursor: pointer; font-size: 14px; }
        .list { margin-top: 8px; max-height: 220px; overflow: auto; display: none; flex-direction: column; gap: 4px; }
        .widget.open .list { display: flex; }
        .item { background: none; border: none; color: #e8e4d7; text-align: left; padding: 6px 8px; border-radius: 6px; cursor: pointer; font-size: 12px; }
        .item:hover { background: rgba(255,255,255,.08); }
        .item.active { background: rgba(74,124,89,.35); }
        .placeholder { font-size: 12px; opacity: .7; }
        .error { font-size: 12px; color: #ffb3b3; }
      </style>
      <div class="widget" id="widget">
        <div class="row">
          <button class="play" id="play">▶</button>
          <div class="title" id="title">Loading…</div>
          <button class="arrow" id="arrow">▾</button>
        </div>
        <div class="list" id="list"></div>
      </div>
    `;
    this.widget = this.shadowRoot.getElementById('widget');
    this.playBtn = this.shadowRoot.getElementById('play');
    this.titleEl = this.shadowRoot.getElementById('title');
    this.listEl = this.shadowRoot.getElementById('list');
    this.playBtn.addEventListener('click', () => this.togglePlay());
    this.shadowRoot.getElementById('arrow').addEventListener('click', () => this.toggleList());
  }

  async load(filmId) {
    try {
      const res = await fetch(AUDIO_JSON);
      const data = await res.json();
      const info = data.films?.[filmId];
      const tracks = info?.tracks || [];
      if (!tracks.length) {
        this.widget.innerHTML = '<div class="placeholder">Soundtrack coming soon</div>';
        return;
      }
      this.state.tracks = tracks;
      const mainId = info.main_track_id;
      const main = tracks.find(t => t.id === mainId) || tracks.find(t => t.is_main) || tracks[0];
      this.state.current = main;
      this.titleEl.textContent = main.title;
      this.buildList();
      this.audio = new Audio(main.file);
      this.audio.addEventListener('error', () => {
        this.playBtn.disabled = true;
        this.titleEl.textContent = main.title + ' (file missing)';
        this.playBtn.classList.remove('playing');
      });
      this.audio.addEventListener('ended', () => { this.state.playing = false; this.updatePlay(); });
    } catch (e) {
      this.widget.innerHTML = '<div class="error">Audio manifest missing</div>';
    }
  }

  buildList() {
    this.listEl.innerHTML = '';
    this.state.tracks.forEach((t) => {
      const btn = document.createElement('button');
      btn.className = 'item' + (t.id === this.state.current?.id ? ' active' : '');
      btn.textContent = t.title;
      btn.addEventListener('click', () => this.selectTrack(t));
      this.listEl.append(btn);
    });
  }

  toggleList() {
    this.state.open = !this.state.open;
    this.widget.classList.toggle('open', this.state.open);
  }

  selectTrack(track) {
    const wasPlaying = this.state.playing;
    this.state.current = track;
    this.titleEl.textContent = track.title;
    if (this.audio) {
      this.audio.pause();
      this.audio.src = track.file;
      this.audio.load();
      if (wasPlaying) this.audio.play().catch(() => {});
    }
    this.buildList();
  }

  togglePlay() {
    if (!this.audio) return;
    if (this.state.playing) {
      this.audio.pause();
      this.state.playing = false;
    } else {
      this.audio.play().then(() => { this.state.playing = true; this.updatePlay(); }).catch(() => {});
      this.state.playing = true;
    }
    this.updatePlay();
  }

  updatePlay() {
    this.playBtn.textContent = this.state.playing ? '⏸' : '▶';
    this.playBtn.classList.toggle('playing', this.state.playing);
  }
}

if (!customElements.get('film-audio-player')) {
  customElements.define('film-audio-player', FilmAudioPlayer);
}

// auto-mount on film pages
if (/film\.html$/.test(location.pathname)) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
}
function mount() {
  if (document.querySelector('film-audio-player')) return;
  const el = document.createElement('film-audio-player');
  document.body.append(el);
}