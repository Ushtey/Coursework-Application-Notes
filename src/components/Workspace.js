import { RelatedNotes } from './RelatedNotes.js';

export function Workspace({
  note,
  notes,
  onAddLink,
  onRemoveLink,
  onSelectNote,
  onUpdateNote,
  onDeleteNote,
}) {
  const workspace = document.createElement('section');
  workspace.className = 'workspace';

  if (!note) {
    const empty = document.createElement('p');
    empty.className = 'workspace__empty';
    empty.textContent = 'Select a note or create a new one.';
    workspace.append(empty);
    return workspace;
  }

  const header = document.createElement('div');
  header.className = 'workspace__header';

  const titleGroup = document.createElement('label');
  titleGroup.className = 'workspace__field workspace__field--title';

  const titleLabel = document.createElement('span');
  titleLabel.className = 'workspace__label';
  titleLabel.textContent = 'Title';

  const titleInput = document.createElement('input');
  titleInput.className = 'workspace__title-input';
  titleInput.type = 'text';
  titleInput.value = note.title;
  titleInput.placeholder = 'Untitled note';
  titleInput.addEventListener('input', () => {
    onUpdateNote({ title: titleInput.value });
  });

  const deleteButton = document.createElement('button');
  deleteButton.className = 'workspace__delete';
  deleteButton.type = 'button';
  deleteButton.textContent = 'Delete';
  deleteButton.addEventListener('click', onDeleteNote);

  const contentGroup = document.createElement('label');
  contentGroup.className = 'workspace__field';

  const contentLabel = document.createElement('span');
  contentLabel.className = 'workspace__label';
  contentLabel.textContent = 'Content';

  const contentInput = document.createElement('textarea');
  contentInput.className = 'workspace__content-input';
  contentInput.value = note.content;
  contentInput.placeholder = 'Write your note here...';
  contentInput.rows = 12;
  contentInput.addEventListener('input', () => {
    onUpdateNote({ content: contentInput.value });
  });

  const relatedNotes = RelatedNotes({
    note,
    notes,
    onAddLink,
    onRemoveLink,
    onSelectNote,
  });

  titleGroup.append(titleLabel, titleInput);
  contentGroup.append(contentLabel, contentInput);
  header.append(titleGroup, deleteButton);
  workspace.append(header, contentGroup, relatedNotes);

  return workspace;
}
