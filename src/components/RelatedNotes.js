export function RelatedNotes({
  note,
  notes,
  onAddLink,
  onRemoveLink,
  onSelectNote,
}) {
  const section = document.createElement('section');
  section.className = 'related-notes';

  const title = document.createElement('h3');
  title.className = 'related-notes__title';
  title.textContent = 'Directed links';

  const list = document.createElement('div');
  list.className = 'related-notes__list';

  const links = collectVisibleLinks(note, notes);

  if (links.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'related-notes__empty';
    empty.textContent = 'No links yet.';
    list.append(empty);
  } else {
    links.forEach(({ link, target, label }) => {
      const item = document.createElement('div');
      item.className = 'related-notes__row';

      const button = document.createElement('button');
      button.className = 'related-notes__item';
      button.type = 'button';
      button.textContent = `${label} ${target.title || 'Untitled note'}`;
      button.addEventListener('click', () => onSelectNote(target.id));

      const removeButton = document.createElement('button');
      removeButton.className = 'related-notes__remove';
      removeButton.type = 'button';
      removeButton.textContent = 'Remove';
      removeButton.addEventListener('click', () => onRemoveLink(link.from, link.to));

      item.append(button, removeButton);
      list.append(item);
    });
  }

  const form = document.createElement('div');
  form.className = 'related-notes__form';

  const select = document.createElement('select');
  select.className = 'related-notes__select';

  notes
    .filter((item) => item.id !== note.id)
    .forEach((item) => {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.title || 'Untitled note';
      select.append(option);
    });

  const direction = document.createElement('select');
  direction.className = 'related-notes__select related-notes__select--direction';

  [
    ['outgoing', 'A -> B'],
    ['incoming', 'B -> A'],
    ['bidirectional', 'Bidirectional'],
  ].forEach(([value, label]) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    direction.append(option);
  });

  const addButton = document.createElement('button');
  addButton.className = 'related-notes__button';
  addButton.type = 'button';
  addButton.textContent = 'Add';
  addButton.disabled = select.options.length === 0;
  addButton.addEventListener('click', () => {
    if (!select.value) {
      return;
    }

    onAddLink(select.value, direction.value);
  });

  form.append(select, direction, addButton);
  section.append(title, list, form);

  return section;
}

function collectVisibleLinks(note, notes) {
  const noteById = new Map(notes.map((item) => [item.id, item]));
  const links = [];

  notes.forEach((item) => {
    item.links.forEach((link) => {
      if (link.from !== note.id && link.to !== note.id) {
        return;
      }

      const targetId = link.from === note.id ? link.to : link.from;
      const target = noteById.get(targetId);

      if (!target) {
        return;
      }

      links.push({
        link,
        target,
        label: link.from === note.id ? 'Out to' : 'In from',
      });
    });
  });

  return links;
}
