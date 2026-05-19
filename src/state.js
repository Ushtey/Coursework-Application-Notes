import { loadNotes } from './api/storage.js';

const initialNotes = loadNotes();

let state = {
  notes: initialNotes,
  activeNoteId: initialNotes[0]?.id ?? null,
  searchQuery: '',
  sortMode: 'updated-desc',
  theme: 'light',
  apiStatus: 'idle',
  apiUpdatedAt: '',
  apiError: '',
};

const subscribers = new Set();

export function setState(partial) {
  const previousState = getState();

  state = {
    ...state,
    ...partial,
    notes: partial.notes ? cloneNotes(partial.notes) : state.notes,
  };

  subscribers.forEach((callback) => {
    callback(getState(), previousState);
  });
}

export function getState() {
  return {
    ...state,
    notes: cloneNotes(state.notes),
  };
}

export function subscribe(callback) {
  subscribers.add(callback);

  return () => {
    subscribers.delete(callback);
  };
}

function cloneNotes(notes) {
  return notes.map((note) => ({
    ...note,
    links: note.links.map((link) => ({ ...link })),
  }));
}
