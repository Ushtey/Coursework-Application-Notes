export const notes = [
  {
    id: 'note-1',
    title: 'Graph idea',
    content:
      'Represent notes as connected nodes. Later this area can power a graph view and link navigation.',
    createdAt: '2026-05-17T09:00:00.000Z',
    updatedAt: '2026-05-17T09:00:00.000Z',
    links: [{ from: 'note-1', to: 'note-2' }],
  },
  {
    id: 'note-2',
    title: 'Project structure',
    content:
      'Keep UI components, page composition, styles, graph helpers, API functions, and utilities in separate modules.',
    createdAt: '2026-05-17T09:05:00.000Z',
    updatedAt: '2026-05-17T09:05:00.000Z',
    links: [{ from: 'note-2', to: 'note-3' }],
  },
  {
    id: 'note-3',
    title: 'Next step',
    content:
      'Add local persistence, link editing, and a graph renderer after the core note system is stable.',
    createdAt: '2026-05-17T09:10:00.000Z',
    updatedAt: '2026-05-17T09:10:00.000Z',
    links: [],
  },
];
