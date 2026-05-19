import {
  GRAPH_HEIGHT,
  GRAPH_WIDTH,
  NODE_RADIUS,
  createGraphModel,
  getEdgePoints,
  tickGraph,
} from './graph.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const MIN_SCALE = 0.5;
const MAX_SCALE = 2.5;
const viewStates = new WeakMap();
const simulations = new WeakMap();
const interactions = new WeakMap();

export function renderGraphView(container, { notes, activeNoteId }) {
  stopSimulation(container);
  stopInteraction(container);

  const graph = document.createElement('section');
  graph.className = 'graph';

  const title = document.createElement('h2');
  title.className = 'graph__title';
  title.textContent = 'Graph';

  if (notes.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'graph__empty';
    empty.textContent = 'Create notes to build the graph.';
    graph.append(title, empty);
    container.replaceChildren(graph);
    return;
  }

  const viewState = getViewState(container);
  const model = createGraphModel(notes);
  const svg = createSvg();
  const viewport = createSvgElement('g', { class: 'graph__viewport' });
  const edgesLayer = createSvgElement('g', { class: 'graph__edges-layer' });
  const nodesLayer = createSvgElement('g', { class: 'graph__nodes-layer' });
  const edgeElements = createEdgeElements(model, activeNoteId);
  const nodeElements = createNodeElements(model, activeNoteId);

  edgeElements.forEach((edge) => edgesLayer.append(edge.line));
  nodeElements.forEach((node) => nodesLayer.append(node.group));
  viewport.append(edgesLayer, nodesLayer);
  svg.append(createArrowMarker(), createBackground(), viewport);

  const stats = document.createElement('p');
  stats.className = 'graph__stats';
  stats.textContent = `${notes.length} nodes, ${model.edges.length} directed links`;

  graph.append(title, svg, stats);
  container.replaceChildren(graph);
  bindPanZoom(container, svg, viewport, viewState);
  updateGraphPosition(viewport, viewState);
  startSimulation(container, model, edgeElements, nodeElements);
}

function bindPanZoom(container, svg, viewport, viewState) {
  const controller = new AbortController();
  const options = { signal: controller.signal };

  interactions.set(container, controller);
  svg.addEventListener('mousedown', (event) => onMouseDown(event, svg, viewState), options);
  window.addEventListener(
    'mousemove',
    (event) => onMouseMove(event, viewport, viewState),
    options,
  );
  window.addEventListener('mouseup', () => onMouseUp(svg, viewState), options);
  svg.addEventListener('wheel', (event) => onWheel(event, svg, viewport, viewState), {
    passive: false,
    signal: controller.signal,
  });
}

function onMouseDown(event, svg, viewState) {
  if (event.button !== 0 || event.target.closest('.graph__node')) {
    return;
  }

  viewState.isPanning = true;
  viewState.startX = event.clientX;
  viewState.startY = event.clientY;
  viewState.startOffsetX = viewState.offsetX;
  viewState.startOffsetY = viewState.offsetY;
  svg.classList.add('graph__svg--panning');
}

function onMouseMove(event, viewport, viewState) {
  if (!viewState.isPanning) {
    return;
  }

  viewState.offsetX = viewState.startOffsetX + event.clientX - viewState.startX;
  viewState.offsetY = viewState.startOffsetY + event.clientY - viewState.startY;
  updateGraphPosition(viewport, viewState);
}

function onMouseUp(svg, viewState) {
  viewState.isPanning = false;
  svg.classList.remove('graph__svg--panning');
}

function onWheel(event, svg, viewport, viewState) {
  event.preventDefault();

  const point = getSvgPoint(event, svg);
  const previousScale = viewState.scale;
  const nextScale = clamp(
    previousScale * (event.deltaY > 0 ? 0.9 : 1.1),
    MIN_SCALE,
    MAX_SCALE,
  );

  if (nextScale === previousScale) {
    return;
  }

  viewState.offsetX = point.x - ((point.x - viewState.offsetX) / previousScale) * nextScale;
  viewState.offsetY = point.y - ((point.y - viewState.offsetY) / previousScale) * nextScale;
  viewState.scale = nextScale;
  updateGraphPosition(viewport, viewState);
}

export function updateGraphPosition(viewport, viewState) {
  viewport.setAttribute(
    'transform',
    `translate(${viewState.offsetX}, ${viewState.offsetY}) scale(${viewState.scale})`,
  );
}

function startSimulation(container, model, edgeElements, nodeElements) {
  let frameId = null;

  const animate = () => {
    const shouldContinue = tickGraph(model);
    updateSvg(edgeElements, nodeElements);

    if (shouldContinue) {
      frameId = requestAnimationFrame(animate);
      simulations.set(container, frameId);
    } else {
      simulations.delete(container);
    }
  };

  frameId = requestAnimationFrame(animate);
  simulations.set(container, frameId);
}

function stopSimulation(container) {
  const frameId = simulations.get(container);

  if (frameId) {
    cancelAnimationFrame(frameId);
    simulations.delete(container);
  }
}

function stopInteraction(container) {
  const controller = interactions.get(container);

  if (controller) {
    controller.abort();
    interactions.delete(container);
  }
}

function updateSvg(edgeElements, nodeElements) {
  edgeElements.forEach(({ line, source, target }) => {
    const points = getEdgePoints(source, target);
    line.setAttribute('x1', points.x1);
    line.setAttribute('y1', points.y1);
    line.setAttribute('x2', points.x2);
    line.setAttribute('y2', points.y2);
  });

  nodeElements.forEach(({ group, node }) => {
    group.setAttribute('transform', `translate(${node.x}, ${node.y})`);
  });
}

function createSvg() {
  return createSvgElement('svg', {
    class: 'graph__svg',
    viewBox: `0 0 ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`,
    role: 'img',
    'aria-label': 'Directed notes graph visualization',
  });
}

function createBackground() {
  return createSvgElement('rect', {
    class: 'graph__background',
    x: 0,
    y: 0,
    width: GRAPH_WIDTH,
    height: GRAPH_HEIGHT,
  });
}

function createArrowMarker() {
  const defs = createSvgElement('defs');
  const marker = createSvgElement('marker', {
    id: 'graph-arrow',
    markerWidth: 10,
    markerHeight: 10,
    refX: 8,
    refY: 3,
    orient: 'auto',
    markerUnits: 'strokeWidth',
  });
  const path = createSvgElement('path', {
    class: 'graph__arrow',
    d: 'M0,0 L0,6 L9,3 z',
  });

  marker.append(path);
  defs.append(marker);

  return defs;
}

function createEdgeElements(model, activeNoteId) {
  const nodeById = new Map(model.nodes.map((node) => [node.id, node]));

  return model.edges
    .map((edge) => {
      const source = nodeById.get(edge.from);
      const target = nodeById.get(edge.to);

      if (!source || !target) {
        return null;
      }

      const points = getEdgePoints(source, target);
      const isActive = edge.from === activeNoteId || edge.to === activeNoteId;

      return {
        source,
        target,
        line: createSvgElement('line', {
          class: isActive ? 'graph__edge' : 'graph__edge graph__edge--muted',
          x1: points.x1,
          y1: points.y1,
          x2: points.x2,
          y2: points.y2,
          'marker-end': 'url(#graph-arrow)',
        }),
      };
    })
    .filter(Boolean);
}

function createNodeElements(model, activeNoteId) {
  const activeRelated = getActiveRelatedIds(model.edges, activeNoteId);

  return model.nodes.map((node) => {
    const isActive = node.id === activeNoteId;
    const isRelated = activeRelated.has(node.id);
    const className = [
      'graph__node',
      isActive ? 'graph__node--active' : '',
      activeNoteId && !isActive && !isRelated ? 'graph__node--muted' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const group = createSvgElement('g', {
      class: className,
      transform: `translate(${node.x}, ${node.y})`,
    });
    const circle = createSvgElement('circle', {
      class: 'graph__node-circle',
      r: NODE_RADIUS,
    });
    const label = createSvgElement('text', {
      class: 'graph__node-label',
      x: 0,
      y: 4,
      'text-anchor': 'middle',
    });

    label.textContent = shortenTitle(node.title);
    group.append(circle, label);

    return { group, node };
  });
}

function getActiveRelatedIds(edges, activeNoteId) {
  const ids = new Set();

  edges.forEach((edge) => {
    if (edge.from === activeNoteId) {
      ids.add(edge.to);
    }

    if (edge.to === activeNoteId) {
      ids.add(edge.from);
    }
  });

  return ids;
}

function getSvgPoint(event, svg) {
  const rect = svg.getBoundingClientRect();

  return {
    x: ((event.clientX - rect.left) / rect.width) * GRAPH_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * GRAPH_HEIGHT,
  };
}

function getViewState(container) {
  if (!viewStates.has(container)) {
    viewStates.set(container, {
      offsetX: 0,
      offsetY: 0,
      scale: 1,
      isPanning: false,
      startX: 0,
      startY: 0,
      startOffsetX: 0,
      startOffsetY: 0,
    });
  }

  return viewStates.get(container);
}

function createSvgElement(tagName, attributes = {}) {
  const element = document.createElementNS(SVG_NS, tagName);

  Object.entries(attributes).forEach(([name, value]) => {
    element.setAttribute(name, String(value));
  });

  return element;
}

function shortenTitle(title) {
  return title.length > 14 ? `${title.slice(0, 13)}...` : title;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
