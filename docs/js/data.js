export async function loadFilms() {
  const [baseResponse, takahataResponse, otherResponse] = await Promise.all([
    fetch('data/films.json?v=20261208-studio21'),
    fetch('data/takahata-films.json?v=20261208-studio21'),
    fetch('data/other-films.json?v=20261208-studio21'),
  ]);
  if (!baseResponse.ok) {
    throw new Error('Не удалось загрузить films.json');
  }
  const base = await baseResponse.json();
  const extras = [];
  for (const [label, response] of [['Takahata', takahataResponse], ['directors', otherResponse]]) {
    if (response.ok) extras.push(...(await response.json()));
    else console.warn(`${label} film data is not available`);
  }
  // Wings keep their own order; the shared film list is chronological so the
  // hall plan and history cards stay in release order across all directors.
  return [...base, ...extras].sort((a, b) => (a.year || 0) - (b.year || 0));
}

export async function loadDirectors() {
  const response = await fetch('data/directors.json?v=20261208-studio21');
  if (!response.ok) {
    throw new Error('Не удалось загрузить directors.json');
  }
  return response.json();
}

export async function loadTimeline() {
  const response = await fetch('data/timeline.json?v=20261208-studio12');
  if (!response.ok) {
    throw new Error('Не удалось загрузить timeline.json');
  }
  const data = await response.json();
  if (Array.isArray(data)) return data;
  const list = data.milestones || [];
  if (data.intro) list.intro = data.intro;
  return list;
}

export async function loadHistory() {
  const response = await fetch('data/history.json');
  if (!response.ok) throw new Error('Не удалось загрузить history.json');
  const data = await response.json();
  const list = Array.isArray(data) ? data : (data.chapters || []);
  if (!Array.isArray(data)) {
    if (data.filmography) list.filmography = data.filmography;
    if (data.filmographySpecial) list.filmographySpecial = data.filmographySpecial;
  }
  return list;
}

export async function loadImages() {
  const response = await fetch('data/images.json?v=20261208-studio21');
  if (!response.ok) throw new Error('Не удалось загрузить images.json');
  return response.json();
}

export async function loadI18n() {
  const response = await fetch('data/i18n.json?v=20261206-history1');
  if (!response.ok) {
    throw new Error('Не удалось загрузить i18n.json');
  }
  return response.json();
}

export async function loadScenes() {
  const response = await fetch('data/scenes.json');
  if (!response.ok) {
    throw new Error('Не удалось загрузить scenes.json');
  }
  const data = await response.json();
  return Array.isArray(data?.scenes) ? data.scenes : [];
}