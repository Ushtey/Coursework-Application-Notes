export const GRAPH_WIDTH = 900;
export const GRAPH_HEIGHT = 480;
export const NODE_RADIUS = 26;
export const MIN_NODE_DISTANCE = 76;

const CENTER_X = GRAPH_WIDTH / 2;
const CENTER_Y = GRAPH_HEIGHT / 2;
const MAX_SPEED = 4.2;
const STOP_VELOCITY = 0.018;

export function createGraphModel(notes) {
  const edges = createEdges(notes);
  const nodes = createInitialNodes(notes);

  separateInitialOverlaps(nodes);

  return {
    edges,
    nodes,
    tick: 0,
    stableFrames: 0,
  };
}

export function tickGraph(model) {
  applyRepulsion(model.nodes);
  applyAttraction(model.nodes, model.edges);
  applyCentering(model.nodes);
  const movement = integrate(model.nodes);

  model.tick += 1;
  model.stableFrames = movement < STOP_VELOCITY ? model.stableFrames + 1 : 0;

  return model.tick < 900 && model.stableFrames < 80;
}

export function getEdgePoints(source, target) {
  const dx = target.x - source.x || 0.01;
  const dy = target.y - source.y || 0.01;
  const distance = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
  const offsetX = (dx / distance) * NODE_RADIUS;
  const offsetY = (dy / distance) * NODE_RADIUS;

  return {
    x1: source.x + offsetX,
    y1: source.y + offsetY,
    x2: target.x - offsetX,
    y2: target.y - offsetY,
  };
}

function createInitialNodes(notes) {
  const orbit = Math.min(GRAPH_WIDTH, GRAPH_HEIGHT) * 0.34;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  return notes.map((note, index) => {
    const radius = orbit * Math.sqrt((index + 1) / Math.max(notes.length, 1));
    const angle = index * goldenAngle;
    const jitterX = seededJitter(note.id, 0) * 34;
    const jitterY = seededJitter(note.id, 1) * 34;

    return {
      id: note.id,
      title: note.title || 'Untitled note',
      x: CENTER_X + Math.cos(angle) * radius + jitterX,
      y: CENTER_Y + Math.sin(angle) * radius + jitterY,
      vx: 0,
      vy: 0,
    };
  });
}

function separateInitialOverlaps(nodes) {
  for (let pass = 0; pass < 18; pass += 1) {
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = b.x - a.x || 0.01;
        const dy = b.y - a.y || 0.01;
        const distance = Math.max(Math.sqrt(dx * dx + dy * dy), 1);

        if (distance >= MIN_NODE_DISTANCE) {
          continue;
        }

        const push = (MIN_NODE_DISTANCE - distance) / 2;
        const nx = dx / distance;
        const ny = dy / distance;

        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
      }
    }
  }

  nodes.forEach(clampNode);
}

function createEdges(notes) {
  const noteIds = new Set(notes.map((note) => note.id));
  const uniqueEdges = new Map();

  notes.forEach((note) => {
    note.links.forEach((link) => {
      if (!noteIds.has(link.from) || !noteIds.has(link.to) || link.from === link.to) {
        return;
      }

      uniqueEdges.set(`${link.from}->${link.to}`, { from: link.from, to: link.to });
    });
  });

  return [...uniqueEdges.values()];
}

function applyRepulsion(nodes) {
  const baseStrength = 1800;
  const overlapStrength = 0.42;

  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i];
      const b = nodes[j];
      const dx = b.x - a.x || 0.01;
      const dy = b.y - a.y || 0.01;
      const distanceSq = Math.max(dx * dx + dy * dy, 64);
      const distance = Math.sqrt(distanceSq);
      let force = baseStrength / distanceSq;

      if (distance < MIN_NODE_DISTANCE) {
        force += (MIN_NODE_DISTANCE - distance) * overlapStrength;
      }

      const fx = (dx / distance) * force;
      const fy = (dy / distance) * force;

      a.vx -= fx;
      a.vy -= fy;
      b.vx += fx;
      b.vy += fy;
    }
  }
}

function applyAttraction(nodes, edges) {
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const desiredDistance = 165;
  const strength = 0.014;

  edges.forEach(({ from, to }) => {
    const source = nodeById.get(from);
    const target = nodeById.get(to);

    if (!source || !target) {
      return;
    }

    const dx = target.x - source.x || 0.01;
    const dy = target.y - source.y || 0.01;
    const distance = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
    const force = (distance - desiredDistance) * strength;
    const fx = (dx / distance) * force;
    const fy = (dy / distance) * force;

    source.vx += fx;
    source.vy += fy;
    target.vx -= fx;
    target.vy -= fy;
  });
}

function applyCentering(nodes) {
  const strength = 0.0045;

  nodes.forEach((node) => {
    node.vx += (CENTER_X - node.x) * strength;
    node.vy += (CENTER_Y - node.y) * strength;
  });
}

function integrate(nodes) {
  const damping = 0.78;
  let totalMovement = 0;

  nodes.forEach((node) => {
    node.vx = clamp(node.vx * damping, -MAX_SPEED, MAX_SPEED);
    node.vy = clamp(node.vy * damping, -MAX_SPEED, MAX_SPEED);
    node.x += node.vx;
    node.y += node.vy;
    totalMovement += Math.abs(node.vx) + Math.abs(node.vy);
    clampNode(node);
  });

  return totalMovement / Math.max(nodes.length, 1);
}

function clampNode(node) {
  node.x = clamp(node.x, NODE_RADIUS, GRAPH_WIDTH - NODE_RADIUS);
  node.y = clamp(node.y, NODE_RADIUS, GRAPH_HEIGHT - NODE_RADIUS);
}

function seededJitter(id, salt) {
  let hash = 0;
  const value = `${id}:${salt}`;

  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }

  return (hash / 0xffffffff - 0.5) * 2;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
