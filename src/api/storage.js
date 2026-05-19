const STORAGE_KEY = 'notes-graph-data';

export function saveNotes(notes) {
  if (!hasStorage()) {
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export function loadNotes() {
  if (!hasStorage()) {
    return [];
  }

  const rawData = localStorage.getItem(STORAGE_KEY);

  if (!rawData) {
    saveNotes([]);
    return [];
  }

  try {
    const notes = JSON.parse(rawData);

    if (!Array.isArray(notes)) {
      saveNotes([]);
      return [];
    }

    return notes.map(normalizeNote).filter(Boolean);
  } catch {
    saveNotes([]);
    return [];
  }
}

export function syncStorage(notes = loadNotes()) {
  saveNotes(notes);
  return notes;
}

function normalizeNote(note) {
  if (!note || typeof note !== 'object' || !note.id) {
    return null;
  }

  return {
    id: String(note.id),
    title: typeof note.title === 'string' ? note.title : '',
    content: typeof note.content === 'string' ? note.content : '',
    createdAt: typeof note.createdAt === 'string' ? note.createdAt : '',
    updatedAt: typeof note.updatedAt === 'string' ? note.updatedAt : '',
    links: normalizeLinks(note),
  };
}

function normalizeLinks(note) {
  if (!Array.isArray(note.links)) {
    return [];
  }

  const links = note.links
    .map((link) => {
      if (typeof link === 'string') {
        return { from: String(note.id), to: link };
      }

      if (link && typeof link === 'object' && link.from && link.to) {
        return {
          from: String(link.from),
          to: String(link.to),
        };
      }

      return null;
    })
    .filter(Boolean);

  return [...new Map(links.map((link) => [`${link.from}->${link.to}`, link])).values()];
}

function hasStorage() {
  return typeof localStorage !== 'undefined';
}
