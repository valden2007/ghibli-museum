import './audio-manager.js';

const root = document.getElementById('site-theme');
if (root) {
  const toggle = document.getElementById('site-theme-toggle');
  const seek = document.getElementById('site-theme-seek');
  const time = document.getElementById('site-theme-time');
  let audio = null;

  const fmt = (value) => {
    const seconds = Math.max(0, Math.floor(Number(value) || 0));
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  };

  const sync = () => {
    const manager = window.audioManager;
    const next = manager?.getGlobalAudio?.();
    if (next && next !== audio) {
      audio = next;
      ['timeupdate', 'loadedmetadata', 'play', 'pause'].forEach((type) => audio.addEventListener(type, sync));
    }
    const duration = Number(audio?.duration) || 0;
    const current = Number(audio?.currentTime) || 0;
    const playing = Boolean(manager?.isGlobalPlaying?.());
    toggle.textContent = playing ? '⏸' : '▶';
    toggle.setAttribute('aria-label', playing ? 'Пауза музыкальной темы сайта' : 'Играть музыкальную тему сайта');
    toggle.setAttribute('aria-pressed', String(playing));
    seek.value = duration ? String(Math.round((current / duration) * 1000)) : '0';
    time.textContent = `${fmt(current)} / ${fmt(duration)}`;
  };

  toggle.addEventListener('click', (event) => {
    event.stopPropagation();
    if (window.audioManager?.isMuted?.()) window.audioManager.setMuted(false);
    window.audioManager?.toggleGlobalPlay?.();
    sync();
  });

  seek.addEventListener('input', () => {
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    window.audioManager?.seekGlobal?.((Number(seek.value) / 1000) * audio.duration);
  });

  window.addEventListener('ghibli:global-state', sync);
  sync();
}
