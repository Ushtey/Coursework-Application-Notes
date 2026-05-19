export function filterNotes(query, notes) {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return notes;
  }

  return notes.filter((note) => {
    const title = note.title.toLowerCase();
    const content = note.content.toLowerCase();

    return title.includes(normalizedQuery) || content.includes(normalizedQuery);
  });
}
