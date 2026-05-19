export function Header({
  searchQuery,
  sortMode,
  theme,
  apiStatus,
  apiUpdatedAt,
  apiError,
  onCreateNote,
  onSearch,
  onSort,
  onToggleTheme,
}) {
  const header = document.createElement('header');
  header.className = 'header';

  const brand = document.createElement('div');
  brand.className = 'header__brand';

  const title = document.createElement('h1');
  title.className = 'header__title';
  title.textContent = 'Notes Graph App';

  const subtitle = document.createElement('p');
  subtitle.className = 'header__subtitle';
  subtitle.textContent = 'Directed notes and connections';

  const controls = document.createElement('div');
  controls.className = 'header__controls';

  const api = document.createElement('span');
  api.className = `header__api header__api--${apiStatus}`;
  api.title = apiError || '';
  api.textContent = getApiLabel(apiStatus, apiUpdatedAt);

  const searchInput = document.createElement('input');
  searchInput.className = 'header__search';
  searchInput.type = 'search';
  searchInput.placeholder = 'Search notes';
  searchInput.value = searchQuery;
  searchInput.addEventListener('input', () => onSearch(searchInput.value));

  const sortSelect = document.createElement('select');
  sortSelect.className = 'header__select';
  sortSelect.value = sortMode;
  sortSelect.addEventListener('change', () => onSort(sortSelect.value));

  [
    ['updated-desc', 'Updated'],
    ['created-desc', 'Created'],
    ['title-asc', 'Title A-Z'],
    ['title-desc', 'Title Z-A'],
    ['links-desc', 'Most links'],
  ].forEach(([value, label]) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    sortSelect.append(option);
  });

  const themeButton = document.createElement('button');
  themeButton.className = 'header__ghost-button';
  themeButton.type = 'button';
  themeButton.textContent = theme === 'dark' ? 'Light' : 'Dark';
  themeButton.addEventListener('click', onToggleTheme);

  const button = document.createElement('button');
  button.className = 'header__button';
  button.type = 'button';
  button.textContent = 'Create note';
  button.addEventListener('click', onCreateNote);

  brand.append(title, subtitle);
  controls.append(searchInput, sortSelect, api, themeButton, button);
  header.append(brand, controls);

  return header;
}

function getApiLabel(status, updatedAt) {
  if (status === 'loading') {
    return 'Syncing';
  }

  if (status === 'error') {
    return 'API error';
  }

  if (status === 'synced' && updatedAt) {
    return 'Live';
  }

  return 'Offline';
}
