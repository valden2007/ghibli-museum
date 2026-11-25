let apiPromise = null;

export function createYouTubeAdapter(container, videoId, options = {}) {
  return new Promise((resolve, reject) => {
    if (!videoId) {
      reject(new Error('YouTube videoId is missing'));
      return;
    }
    const host = 'https://www.youtube-nocookie.com';

    function loadAPI() {
      if (window.YT && window.YT.Player) return Promise.resolve();
      if (apiPromise) return apiPromise;
      apiPromise = new Promise((res, rej) => {
        const src = 'https://www.youtube.com/iframe_api';
        const timeout = setTimeout(() => rej(new Error('YouTube IFrame API timed out')), 12000);
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          clearTimeout(timeout);
          if (prev) prev();
          res();
        };
        let tag = document.querySelector(`script[src="${src}"]`);
        if (!tag) {
          tag = document.createElement('script');
          tag.src = src;
          tag.addEventListener('error', () => {
            clearTimeout(timeout);
            rej(new Error('YouTube IFrame API failed to load'));
          }, { once: true });
          document.head.append(tag);
        }
      });
      return apiPromise;
    }

    loadAPI().then(() => {
      const player = new window.YT.Player(container, {
        host,
        videoId,
        playerVars: {
          controls: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          fs: 1,
          iv_load_policy: 3,
        },
        events: {
          onReady: () => {
            const iframe = container.querySelector('iframe');
            const applyAttrs = () => {
              if (!iframe) return;
              iframe.setAttribute('allowfullscreen', '');
              iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen');
            };
            applyAttrs();
            setTimeout(applyAttrs, 0);
            setTimeout(applyAttrs, 500);
            resolve(makeAdapter(player));
          },
          onError: (e) => reject(new Error('YouTube error ' + e.data)),
        },
      });
    }).catch((error) => {
      apiPromise = null;
      reject(error);
    });
  });
}

function makeAdapter(player) {
  let state = 0;
  const listeners = { play: [], pause: [], time: [], ended: [], error: [], ready: [] };
  function emit(name, payload) {
    (listeners[name] || []).forEach((fn) => fn(payload));
  }
  player.addEventListener('onStateChange', (e) => {
    state = e.data;
    if (e.data === window.YT.PlayerState.PLAYING) emit('play');
    if (e.data === window.YT.PlayerState.PAUSED) emit('pause');
    if (e.data === window.YT.PlayerState.ENDED) emit('ended');
  });
  player.addEventListener('onError', (e) => emit('error', e.data));

  return {
    type: 'youtube',
    supportsRate: true,
    async play() { player.playVideo(); },
    pause() { player.pauseVideo(); },
    seek(t) { player.seekTo(t, true); },
    setVolume(v) { player.setVolume(Math.round(v * 100)); },
    getVolume() { return (player.getVolume() || 0) / 100; },
    mute() { player.mute(); },
    unmute() { player.unMute(); },
    isMuted() { return player.isMuted(); },
    setRate(r) { player.setPlaybackRate(r); },
    getRate() { return player.getPlaybackRate(); },
    getDuration() { return player.getDuration() || 0; },
    getCurrentTime() { return player.getCurrentTime() || 0; },
    destroy() { try { player.destroy(); } catch (e) {} },
    on(name, fn) { if (listeners[name]) listeners[name].push(fn); },
    off(name, fn) { if (listeners[name]) listeners[name] = listeners[name].filter((f) => f !== fn); },
  };
}