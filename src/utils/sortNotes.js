import { getNodeDegree } from './links.js';

export function sortNotes(notes, mode) {
  const sortedNotes = [...notes];

  if (mode === 'title-desc') {
    return sortedNotes.sort((a, b) => compareText(b.title, a.title));
  }

  if (mode === 'created-desc') {
    return sortedNotes.sort((a, b) => getTime(b.createdAt) - getTime(a.createdAt));
  }

  if (mode === 'links-desc') {
    return sortedNotes.sort((a, b) => getNodeDegree(b.id, notes) - getNodeDegree(a.id, notes));
  }

  if (mode === 'updated-desc') {
    return sortedNotes.sort((a, b) => getTime(b.updatedAt) - getTime(a.updatedAt));
  }

  return sortedNotes.sort((a, b) => compareText(a.title, b.title));
}

function compareText(a, b) {
  return (a || '').localeCompare(b || '', 'en', { sensitivity: 'base' });
}

function getTime(value) {
  return value ? new Date(value).getTime() : 0;
}
