// Local "museum ticket": one stamp per mini-game completed.
// No backend, no account — only localStorage on this device.
const KEY = 'ghibli.museum.ticket.v1';

function read() {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (value && typeof value === 'object') {
      return {
        stamps: value.stamps && typeof value.stamps === 'object' ? value.stamps : {},
        visited: value.visited && typeof value.visited === 'object' ? value.visited : {},
        last: typeof value.last === 'string' ? value.last : '',
      };
    }
  } catch (error) {
    /* fall through */
  }
  return { stamps: {}, visited: {}, last: '' };
}

function write(value) {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch (error) {
    /* private mode or full storage */
  }
}

export function getTicket() {
  return read();
}

export function hasStamp(filmId) {
  return Boolean(read().stamps?.[filmId]);
}

export function addStamp(filmId) {
  const ticket = read();
  if (!ticket.stamps[filmId]) {
    ticket.stamps[filmId] = new Date().toISOString();
    write(ticket);
  }
  return ticket;
}

export function countStamps(ids) {
  const stamps = read().stamps || {};
  return ids.reduce((sum, id) => sum + (stamps[id] ? 1 : 0), 0);
}

export function recordVisit(filmId) {
  const ticket = read();
  ticket.visited[filmId] = new Date().toISOString();
  ticket.last = filmId;
  write(ticket);
  return ticket;
}

export function getVisited() {
  return read().visited || {};
}
