export function createNote(index) {
  const now = new Date().toISOString();

  return {
    id: createId(),
    title: `New note ${index}`,
    content: '',
    createdAt: now,
    updatedAt: now,
    links: [],
  };
}

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `note-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
