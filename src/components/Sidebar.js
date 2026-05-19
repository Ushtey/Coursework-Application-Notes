import { NoteCard } from './NoteCard.js';
import { getNodeDegree } from '../utils/links.js';

export function Sidebar() {
  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';

  const header = document.createElement('div');
  header.className = 'sidebar__header';

  const title = document.createElement('h2');
  title.className = 'sidebar__title';
  title.textContent = 'Notes';

  const count = document.createElement('span');
  count.className = 'sidebar__count';
  count.dataset.sidebarCount = 'true';
  count.textContent = '0';

  const list = document.createElement('div');
  list.className = 'sidebar__list';
  list.dataset.sidebarList = 'true';

  header.append(title, count);
  sidebar.append(header, list);

  return sidebar;
}

export function renderFilteredNotes({
  container,
  notes,
  activeNoteId,
  onSelectNote,
}) {
  const list = container.querySelector('[data-sidebar-list="true"]');
  const count = container.querySelector('[data-sidebar-count="true"]');

  count.textContent = String(notes.length);
  list.replaceChildren();

  if (notes.length === 0) {
    list.append(createEmptyMessage('No notes found.'));
    return;
  }

  notes.forEach((note) => {
    list.append(
      NoteCard({
        note,
        isActive: note.id === activeNoteId,
        linkCount: getNodeDegree(note.id, notes),
        onSelect: () => onSelectNote(note.id),
      }),
    );
  });
}

function createEmptyMessage(text) {
  const empty = document.createElement('p');
  empty.className = 'sidebar__empty';
  empty.textContent = text;
  return empty;
}
