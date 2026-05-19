export function addDirectedLink(fromId, toId, notes, options = {}) {
  if (!fromId || !toId || fromId === toId) {
    return notes;
  }

  const nextNotes = cloneNotes(notes);
  addLinkToNotes(nextNotes, fromId, toId);

  if (options.bidirectional) {
    addLinkToNotes(nextNotes, toId, fromId);
  }

  return nextNotes;
}

export function removeDirectedLink(fromId, toId, notes) {
  return cloneNotes(notes).map((note) => ({
    ...note,
    links: note.links.filter((link) => link.from !== fromId || link.to !== toId),
  }));
}

export function removeLink(noteId, notes) {
  return cloneNotes(notes).map((note) => ({
    ...note,
    links: note.links.filter((link) => link.from !== noteId && link.to !== noteId),
  }));
}

export function getLinkCount(note) {
  return note.links.length;
}

export function getNodeDegree(noteId, notes) {
  return notes.reduce((count, note) => {
    const relatedLinks = note.links.filter(
      (link) => link.from === noteId || link.to === noteId,
    );

    return count + relatedLinks.length;
  }, 0);
}

export function getRelatedNotes(noteId, notes) {
  const relatedIds = new Set();

  notes.forEach((note) => {
    note.links.forEach((link) => {
      if (link.from === noteId) {
        relatedIds.add(link.to);
      }

      if (link.to === noteId) {
        relatedIds.add(link.from);
      }
    });
  });

  return notes.filter((note) => relatedIds.has(note.id));
}

function addLinkToNotes(notes, fromId, toId) {
  const source = notes.find((note) => note.id === fromId);

  if (!source || !notes.some((note) => note.id === toId)) {
    return;
  }

  const exists = source.links.some((link) => link.from === fromId && link.to === toId);

  if (!exists) {
    source.links = [...source.links, { from: fromId, to: toId }];
  }
}

function cloneNotes(notes) {
  return notes.map((note) => ({
    ...note,
    links: note.links.map((link) => ({ ...link })),
  }));
}
