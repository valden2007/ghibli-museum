import { get as getSettings, set as setSettings } from './settings.js';

let audioData = null;
let filmsData = null;
let globalAudio = null;
let muted = localStorage.getItem('ghibli.muted') === '1';
let fading = false;
let fadeToken = 0;
let playInProgress = false;
let applyingMuted = false;

const GLOBAL_VOLUME = 0.25;
const FADE_MS = 1500;

async function loadData() {
  if (audioData) return audioData;
  try {
    const res = await fetch('data/audio.json');
    audioData = await res.json();
  } catch (e) {
    audioData = { global: { theme_file: 'audio/global/mononoke_theme.mp3', volume_default: 0.25, loop: true }, films: {} };
  }
  return audioData;
}

async function loadFilmsData() {
  if (filmsData) return filmsData;
  try {
    const res = await fetch('data/films.json');
    filmsData = await res.json();
  } catch (e) {
    filmsData = [];
  }
  return filmsData;
}

function filmTitle(filmId) {
  const film = (filmsData || []).find((f) => f.id === filmId);
  return film?.title?.ru || film?.title?.en || filmId;
}

function globalSrc() {
  const chosen = getSettings().globalTrack;
  if (chosen) return chosen;
  return (audioData?.global?.theme_file) || 'audio/global/mononoke_theme.mp3';
}

function globalVolume() {
  return audioData?.global?.volume_default ?? GLOBAL_VOLUME;
}

function ensureGlobal() {
  if (globalAudio) return globalAudio;
  globalAudio = new Audio(globalSrc());
  globalAudio.loop = audioData?.global?.loop !== false;
  globalAudio.volume = muted ? 0 : globalVolume();
  globalAudio.preload = 'auto';
  // Drive the UI from the real media element, not only from the call sites.
  globalAudio.addEventListener('play', () => emitGlobalState(true));
  globalAudio.addEventListener('pause', () => emitGlobalState(false));
  return globalAudio;
}

function emitGlobalState(playing) {
  window.dispatchEvent(new CustomEvent('ghibli:global-state', { detail: { playing: Boolean(playing) } }));
}

function fade(audio, from, to, ms, onDone) {
  if (!audio) { onDone?.(); return; }
  const id = ++fadeToken;
  fading = true;
  const start = performance.now();
  const tick = (now) => {
    if (id !== fadeToken) return; // cancelled by a newer fade
    const t = Math.min(1, (now - start) / ms);
    audio.volume = Math.max(0, Math.min(1, from + (to - from) * t));
    if (t < 1) requestAnimationFrame(tick);
    else { fading = false; onDone?.(); }
  };
  requestAnimationFrame(tick);
}

export function isMuted() { return muted; }

export function setMuted(v) {
  muted = Boolean(v);
  localStorage.setItem('ghibli.muted', muted ? '1' : '0');
  if (globalAudio) {
    if (muted) globalAudio.volume = 0;
    else setVolume(getSettings().volume);
  }
  document.dispatchEvent(new CustomEvent('ghibli:mute', { detail: { muted } }));
  updateMuteButton();
  if (!applyingMuted) {
    const desiredSound = !muted;
    if (getSettings().sound !== desiredSound) {
      applyingMuted = true;
      try { setSettings({ sound: desiredSound }); } catch (e) {}
      applyingMuted = false;
    }
  }
}

export function toggleMute() { setMuted(!muted); }

export function setVolume(v) {
  if (!globalAudio) return;
  if (muted) { globalAudio.volume = 0; return; }
  const base = globalVolume();
  const factor = (typeof v === 'number' ? v : 0.5) / 0.5;
  globalAudio.volume = Math.max(0, Math.min(1, base * factor));
}

export function isGlobalPlaying() {
  return Boolean(globalAudio && !globalAudio.paused);
}

export async function playGlobal() {
  if (muted || playInProgress) {
    if (muted) emitGlobalState(false);
    return;
  }
  playInProgress = true;
  try {
    await loadData();
    const a = ensureGlobal();
    if (muted) return;
    // cancel any in-progress fade (e.g. fade-out from muting)
    fadeToken++;
    fading = false;
    try {
      const wasPaused = a.paused;
      if (wasPaused) {
        a.volume = 0;
        await a.play();
      }
      const prevVol = a.volume;
      setVolume(getSettings().volume);
      const targetVol = a.volume;
      if (!applyingMuted) {
        const desiredSound = true;
        if (getSettings().sound !== desiredSound) {
          applyingMuted = true;
          try { setSettings({ sound: desiredSound }); } catch (e) {}
          applyingMuted = false;
        }
      }
      fade(a, wasPaused ? 0 : prevVol, targetVol, FADE_MS);
      emitGlobalState(true);
      window.dispatchEvent(new CustomEvent('ghibli-audio-play', { detail: { id: 'global' } }));
    } catch (e) {
      /* autoplay blocked */
      emitGlobalState(false);
    }
  } finally {
    playInProgress = false;
  }
}

export function fadeOutGlobal(ms = FADE_MS) {
  if (!globalAudio || globalAudio.paused) {
    emitGlobalState(false);
    return;
  }
  fade(globalAudio, globalAudio.volume, 0, ms, () => {
    try { globalAudio.pause(); globalAudio.currentTime = 0; } catch (e) {}
    emitGlobalState(false);
  });
}

export function pauseGlobal() {
  fadeOutGlobal();
}

// Pause keeps the current position, unlike the navigation fade-out.
export function pauseGlobalKeep() {
  if (!globalAudio) { emitGlobalState(false); return; }
  try { globalAudio.pause(); } catch (error) { /* noop */ }
  emitGlobalState(false);
}

export function toggleGlobalPlay() {
  if (!globalAudio) return playGlobal();
  if (!globalAudio.paused) pauseGlobalKeep();
  else return playGlobal();
  return undefined;
}

export function seekGlobal(seconds) {
  const audio = ensureGlobal();
  const duration = Number(audio.duration);
  if (!Number.isFinite(duration) || duration <= 0) return;
  const target = Math.max(0, Math.min(duration, Number(seconds) || 0));
  const ranges = audio.seekable;
  if (ranges && ranges.length) {
    const end = ranges.end(ranges.length - 1);
    if (target > end + 0.5) return;
  }
  audio.currentTime = target;
}

export function fadeInGlobal(ms = FADE_MS) {
  const a = ensureGlobal();
  a.volume = 0;
  a.play().then(() => fade(a, 0, muted ? 0 : globalVolume(), ms)).catch(() => {});
}

export function getGlobalAudio() { return globalAudio; }

export async function getAvailableTracks() {
  await loadData();
  await loadFilmsData();
  const list = [{ label: 'Музыкальная тема сайта', file: null }];
  for (const [filmId, info] of Object.entries(audioData?.films || {})) {
    for (const t of (info?.tracks || [])) {
      list.push({ label: filmTitle(filmId) + ' — ' + t.title, file: t.file });
    }
  }
  return list;
}

export async function setGlobalTrack(file) {
  setSettings({ globalTrack: file || null });
  if (!globalAudio) return;
  const wasPlaying = !globalAudio.paused;
  try { globalAudio.pause(); } catch (e) {}
  globalAudio.src = globalSrc();
  globalAudio.load();
  if (!muted && getSettings().sound) {
    globalAudio.volume = 0;
    try {
      await globalAudio.play();
      setVolume(getSettings().volume);
      fade(globalAudio, 0, globalAudio.volume, FADE_MS);
      emitGlobalState(true);
    } catch (e) {
      /* autoplay blocked */
      emitGlobalState(false);
    }
  } else {
    emitGlobalState(false);
  }
}

function updateMuteButton() {
  const btn = document.getElementById('mute-toggle');
  if (!btn) return;
  btn.textContent = muted ? 'Muted' : 'Sound';
  btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
}

export function initAudioManager() {
  window.audioManager = { setMuted, toggleMute, playGlobal, pauseGlobal, pauseGlobalKeep, toggleGlobalPlay, stopGlobal: pauseGlobal, fadeOutGlobal, seekGlobal, isGlobalPlaying, isMuted, setVolume, getGlobalAudio, getAvailableTracks, setGlobalTrack };
  window.addEventListener('ghibli-audio-play', (e) => {
    if (e?.detail?.id === 'global') return;
    fadeOutGlobal();
  });
  loadData().then(() => {
    // mute button
    const btn = document.getElementById('mute-toggle');
    if (btn) {
      btn.addEventListener('click', toggleMute);
      updateMuteButton();
    }
    const isIndex = /index\.html$/.test(location.pathname) || location.pathname.endsWith('/');
    const isFilm = /film\.html$/.test(location.pathname);
    if (isIndex) {
      let started = false;
      const startOnce = (event) => {
        if (event?.target?.closest?.('.site-theme, .settings-panel, .settings-btn')) return;
        if (started) return;
        started = true;
        playGlobal();
        document.removeEventListener('pointerdown', startOnce);
        document.removeEventListener('keydown', startOnce);
      };
      document.addEventListener('pointerdown', startOnce);
      document.addEventListener('keydown', startOnce);
      // fade out on navigation to film
      document.addEventListener('click', (e) => {
        const a = e.target.closest('a');
        if (a && /film\.html/.test(a.getAttribute('href') || '')) {
          e.preventDefault();
          fadeOutGlobal();
          setTimeout(() => { window.location.href = a.href; }, FADE_MS);
        }
      });
    }
    if (isFilm) {
      // fade out if a global was playing (best-effort: none on fresh load)
      // register mute for film player later via event
    }
  });
}

// auto-init
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAudioManager);
else initAudioManager();