export function initHero() {
  const scene = document.querySelector('.hero-scene');
  if (!scene) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // A 24 MB loop is wasted on a phone: use a real frame from the same film
  // instead, and keep the moving version for wide, fine-pointer screens.
  const compact = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;

  const overlay = document.createElement('div');
  overlay.className = 'hero-overlay';

  if (reduce || compact) {
    const poster = document.createElement('img');
    poster.className = 'hero-poster';
    poster.src = 'img/scenes/hero-still.webp';
    poster.alt = '';
    poster.decoding = 'async';
    scene.append(poster);
    scene.append(overlay);
    return;
  }

  // local video background
  const wrap = document.createElement('div');
  wrap.className = 'hero-video-bg';
  const video = document.createElement('video');
  video.src = 'img/scenes/hero-bg.mp4';
  video.poster = 'img/scenes/hero-still.webp';
  video.autoplay = true;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'auto';
  wrap.append(video);
  scene.append(wrap);
  scene.append(overlay);
}
