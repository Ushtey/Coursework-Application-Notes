const DEFAULT_API_URL = 'https://jsonplaceholder.typicode.com/posts?_limit=6';
const DEFAULT_SYNC_INTERVAL = 15000;

export async function fetchExternalNotes(endpoint = DEFAULT_API_URL) {
  const response = await fetch(endpoint);

  if (!response.ok) {
    throw new Error(`External API error: ${response.status}`);
  }

  const data = await response.json();
  const items = Array.isArray(data) ? data : data.notes;

  if (!Array.isArray(items)) {
    return [];
  }

  return items.map(normalizeExternalNote).filter(Boolean);
}

export function startNotesRealtimeSync({
  endpoint = DEFAULT_API_URL,
  interval = DEFAULT_SYNC_INTERVAL,
  onData,
  onError,
}) {
  let isStopped = false;

  const sync = async () => {
    try {
      const notes = await fetchExternalNotes(endpoint);

      if (!isStopped) {
        onData(notes);
      }
    } catch (error) {
      if (!isStopped) {
        onError(error);
      }
    }
  };

  sync();
  const timerId = setInterval(sync, interval);

  return () => {
    isStopped = true;
    clearInterval(timerId);
  };
}

export function mergeExternalNotes(currentNotes, externalNotes) {
  const localNotes = currentNotes.filter((note) => !note.id.startsWith('api-'));
  const externalById = new Map(externalNotes.map((note) => [note.id, note]));

  currentNotes
    .filter((note) => note.id.startsWith('api-'))
    .forEach((note) => {
      const freshNote = externalById.get(note.id);

      if (!freshNote) {
        return;
      }

      externalById.set(note.id, {
        ...freshNote,
        links: note.links,
      });
    });

  return [...localNotes, ...externalById.values()];
}

function normalizeExternalNote(item) {
  if (!item || typeof item !== 'object' || item.id == null) {
    return null;
  }

  const now = new Date().toISOString();

  return {
    id: `api-${String(item.id)}`,
    title: String(item.title || 'External note'),
    content: String(item.body || item.content || ''),
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : now,
    updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : now,
    links: normalizeExternalLinks(item.links),
  };
}

function normalizeExternalLinks(links) {
  if (!Array.isArray(links)) {
    return [];
  }

  return links
    .map((link) => {
      if (!link?.from || !link?.to) {
        return null;
      }

      return {
        from: String(link.from),
        to: String(link.to),
      };
    })
    .filter(Boolean);
}
