export function NoteCard({ note, isActive, linkCount, onSelect }) {
  const card = document.createElement('button');
  card.className = isActive ? 'note-card note-card--active' : 'note-card';
  card.type = 'button';
  card.addEventListener('click', onSelect);

  const top = document.createElement('span');
  top.className = 'note-card__top';

  const title = document.createElement('span');
  title.className = 'note-card__title';
  title.textContent = note.title || 'Untitled note';

  const indicator = document.createElement('span');
  indicator.className = 'note-card__indicator';

  const preview = document.createElement('span');
  preview.className = 'note-card__preview';
  preview.textContent = note.content || 'Empty note';

  const meta = document.createElement('span');
  meta.className = 'note-card__meta';
  meta.textContent = `${linkCount} directed links`;

  top.append(indicator, title);
  card.append(top, preview, meta);

  return card;
}
