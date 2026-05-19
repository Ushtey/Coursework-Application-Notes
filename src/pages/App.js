import { Header } from '../components/Header.js';
import { renderFilteredNotes, Sidebar } from '../components/Sidebar.js';
import { Workspace } from '../components/Workspace.js';
import { mergeExternalNotes, startNotesRealtimeSync } from '../api/notesApi.js';
import { syncStorage } from '../api/storage.js';
import { renderGraph } from '../graph/renderGraph.js';
import { getState, setState, subscribe } from '../state.js';
import { createNote } from '../utils/createNote.js';
import { filterNotes } from '../utils/filterNotes.js';
import { addDirectedLink, removeDirectedLink, removeLink } from '../utils/links.js';
import { sortNotes } from '../utils/sortNotes.js';

export function App() {
  const app = document.createElement('div');
  app.className = 'app';

  const headerSlot = document.createElement('div');
  headerSlot.className = 'app__header-slot';

  const layout = document.createElement('main');
  layout.className = 'app__layout';

  const sidebarSlot = document.createElement('div');
  sidebarSlot.className = 'app__sidebar-slot';

  const content = document.createElement('div');
  content.className = 'app__content';

  const workspaceSlot = document.createElement('div');
  workspaceSlot.className = 'app__workspace-slot';

  const graphSlot = document.createElement('div');
  graphSlot.className = 'app__graph-slot';

  const getActiveNote = (state) =>
    state.notes.find((note) => note.id === state.activeNoteId) ?? null;

  const getVisibleNotes = (state) => sortNotes(filterNotes(state.searchQuery, state.notes), state.sortMode);

  const renderHeader = (state) => {
    const previousSearch = document.activeElement?.classList?.contains('header__search');
    const selectionStart = previousSearch ? document.activeElement.selectionStart : null;

    headerSlot.replaceChildren(
      Header({
        searchQuery: state.searchQuery,
        sortMode: state.sortMode,
        theme: state.theme,
        apiStatus: state.apiStatus,
        apiUpdatedAt: state.apiUpdatedAt,
        apiError: state.apiError,
        onCreateNote: addNote,
        onSearch: searchNotes,
        onSort: sortNoteList,
        onToggleTheme: toggleTheme,
      }),
    );

    if (previousSearch) {
      const input = headerSlot.querySelector('.header__search');
      input.focus();
      input.setSelectionRange(selectionStart, selectionStart);
    }
  };

  const renderSidebar = (state) => {
    if (sidebarSlot.childElementCount === 0) {
      sidebarSlot.append(Sidebar());
    }

    renderFilteredNotes({
      container: sidebarSlot,
      notes: getVisibleNotes(state),
      activeNoteId: state.activeNoteId,
      onSelectNote: selectNote,
    });
  };

  const renderWorkspace = (state) => {
    workspaceSlot.replaceChildren(
      Workspace({
        note: getActiveNote(state),
        notes: state.notes,
        onAddLink: linkActiveNote,
        onRemoveLink: unlinkNotes,
        onSelectNote: selectNote,
        onUpdateNote: updateActiveNote,
        onDeleteNote: deleteActiveNote,
      }),
    );
  };

  const renderAll = (state) => {
    app.dataset.theme = state.theme;
    renderHeader(state);
    renderSidebar(state);
    renderWorkspace(state);
    renderGraph(graphSlot, state);
  };

  const selectNote = (noteId) => {
    setState({ activeNoteId: noteId });
  };

  const searchNotes = (query) => {
    setState({ searchQuery: query });
  };

  const sortNoteList = (mode) => {
    setState({ sortMode: mode });
  };

  const toggleTheme = () => {
    const state = getState();
    setState({ theme: state.theme === 'dark' ? 'light' : 'dark' });
  };

  const addNote = () => {
    const state = getState();
    const newNote = createNote(state.notes.length + 1);

    setState({
      notes: [newNote, ...state.notes],
      activeNoteId: newNote.id,
    });
  };

  const updateActiveNote = (payload) => {
    const state = getState();
    const now = new Date().toISOString();

    setState({
      notes: state.notes.map((note) =>
        note.id === state.activeNoteId ? { ...note, ...payload, updatedAt: now } : note,
      ),
    });
  };

  const linkActiveNote = (targetNoteId, mode) => {
    const state = getState();
    const fromId = mode === 'incoming' ? targetNoteId : state.activeNoteId;
    const toId = mode === 'incoming' ? state.activeNoteId : targetNoteId;

    setState({
      notes: addDirectedLink(fromId, toId, state.notes, {
        bidirectional: mode === 'bidirectional',
      }),
    });
  };

  const unlinkNotes = (fromId, toId) => {
    const state = getState();
    setState({ notes: removeDirectedLink(fromId, toId, state.notes) });
  };

  const deleteActiveNote = () => {
    const state = getState();
    const noteId = state.activeNoteId;
    const notes = removeLink(noteId, state.notes).filter((note) => note.id !== noteId);

    setState({
      notes,
      activeNoteId: notes[0]?.id ?? null,
    });
  };

  const syncExternalNotes = () => {
    setState({ apiStatus: 'loading', apiError: '' });

    startNotesRealtimeSync({
      onData: (externalNotes) => {
        const state = getState();

        setState({
          notes: mergeExternalNotes(state.notes, externalNotes),
          apiStatus: 'synced',
          apiUpdatedAt: new Date().toISOString(),
          apiError: '',
        });
      },
      onError: (error) => {
        setState({
          apiStatus: 'error',
          apiError: error.message,
        });
      },
    });
  };

  subscribe((state, previousState) => {
    app.dataset.theme = state.theme;
    renderHeader(state);
    renderSidebar(state);
    renderGraph(graphSlot, state);
    syncStorage(state.notes);

    if (shouldRenderWorkspace(state, previousState)) {
      renderWorkspace(state);
    }
  });

  content.append(workspaceSlot, graphSlot);
  layout.append(sidebarSlot, content);
  app.append(headerSlot, layout);
  renderAll(getState());
  syncExternalNotes();

  return app;
}

function shouldRenderWorkspace(state, previousState) {
  if (state.activeNoteId !== previousState.activeNoteId) {
    return true;
  }

  const currentNote = state.notes.find((note) => note.id === state.activeNoteId);
  const previousNote = previousState.notes.find((note) => note.id === state.activeNoteId);

  if (!currentNote || !previousNote) {
    return true;
  }

  return serializeLinks(currentNote.links) !== serializeLinks(previousNote.links);
}

function serializeLinks(links) {
  return links.map((link) => `${link.from}->${link.to}`).sort().join('|');
}
