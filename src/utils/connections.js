import { GRID_COLS, GRID_ROWS } from './gridGenerator';

function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function buildManualAdjacency(manualLinks) {
  const adj = new Map();
  manualLinks.forEach(([a, b]) => {
    if (!adj.has(a)) adj.set(a, new Set());
    if (!adj.has(b)) adj.set(b, new Set());
    adj.get(a).add(b);
    adj.get(b).add(a);
  });
  return adj;
}

/**
 * Calculates connectivity for all placed infrastructure.
 *
 * New rule:
 * - Substations are always connected (the root anchor of "the grid").
 * - Transmission lines are connected only if within range of a substation,
 *   or within range of another already-connected transmission line
 *   (i.e. they chain back to a substation), OR if manually linked
 *   (via manualLinks) to another already-connected transmission line —
 *   manual links bypass the distance requirement entirely.
 * - All other infrastructure (solar, wind, battery, hydro, geothermal,
 *   weather stations, flood barriers, etc.) is connected ONLY if within
 *   range of a connected transmission line. Being near a substation
 *   directly (with no transmission line) is NOT enough.
 *
 * @param {Array} cells
 * @param {Array<[string,string]>} manualLinks - pairs of transmission placedInfra ids that are manually linked
 */
export function calculateConnections(cells, manualLinks = []) {
  const placed = cells.filter(c => c.placedInfra);
  const substations = placed.filter(c => c.placedInfra.type === 'substation');
  const transmissions = placed.filter(c => c.placedInfra.type === 'transmission');
  const others = placed.filter(c => c.placedInfra.type !== 'substation' && c.placedInfra.type !== 'transmission');

  // Mark substations as always connected
  substations.forEach(s => { s.placedInfra.isConnected = true; });

  const transById = new Map(transmissions.map(t => [t.placedInfra.id, t]));
  const manualAdj = buildManualAdjacency(manualLinks);

  // Build connectivity graph using BFS from substations through transmission lines
  const connectedSet = new Set();
  substations.forEach(s => connectedSet.add(`${s.x},${s.y}`));

  // Expand through transmission lines (only transmission lines can extend the substation network)
  let changed = true;
  while (changed) {
    changed = false;
    for (const t of transmissions) {
      const key = `${t.x},${t.y}`;
      if (connectedSet.has(key)) continue;

      // Check if within 4 cells of any connected node
      const isNearConnected = [...connectedSet].some(k => {
        const [cx, cy] = k.split(',').map(Number);
        return distance({ x: t.x, y: t.y }, { x: cx, y: cy }) <= 4;
      });

      // Check if manually linked to an already-connected transmission line
      const linkedIds = manualAdj.get(t.placedInfra.id);
      const isManuallyLinked = linkedIds && [...linkedIds].some(linkedId => {
        const linkedCell = transById.get(linkedId);
        return linkedCell && connectedSet.has(`${linkedCell.x},${linkedCell.y}`);
      });

      if (isNearConnected || isManuallyLinked) {
        connectedSet.add(key);
        t.placedInfra.isConnected = true;
        changed = true;
      }
    }
  }

  // Mark transmission lines not in connected set
  transmissions.forEach(t => {
    if (!connectedSet.has(`${t.x},${t.y}`)) {
      t.placedInfra.isConnected = false;
    }
  });

  // Only connected transmission lines can grant connectivity to other infrastructure
  const connectedTransmissions = transmissions.filter(t => t.placedInfra.isConnected);

  // Check all other infrastructure — must be near a CONNECTED transmission line
  for (const cell of others) {
    const isConnected = connectedTransmissions.some(t =>
      distance({ x: cell.x, y: cell.y }, { x: t.x, y: t.y }) <= 4
    );
    cell.placedInfra.isConnected = isConnected;
  }

  return cells;
}

export function getConnectionLines(cells, manualLinks = []) {
  const placed = cells.filter(c => c.placedInfra && c.placedInfra.isConnected);
  const substations = placed.filter(c => c.placedInfra.type === 'substation');
  const transmissions = placed.filter(c => c.placedInfra.type === 'transmission');
  const lines = [];

  for (const cell of placed) {
    if (cell.placedInfra.type === 'substation') continue;

    if (cell.placedInfra.type === 'transmission') {
      // Transmission lines connect to nearest connected substation (or another transmission)
      let nearest = null;
      let minDist = Infinity;
      for (const s of substations) {
        const d = distance(cell, s);
        if (d < minDist && d <= 8) {
          minDist = d;
          nearest = s;
        }
      }
      if (nearest) {
        lines.push({ from: { x: cell.x, y: cell.y }, to: { x: nearest.x, y: nearest.y } });
      }
      continue;
    }

    // All other infra connects to the nearest connected transmission line
    let nearest = null;
    let minDist = Infinity;
    for (const t of transmissions) {
      const d = distance(cell, t);
      if (d < minDist && d <= 8) {
        minDist = d;
        nearest = t;
      }
    }
    if (nearest) {
      lines.push({ from: { x: cell.x, y: cell.y }, to: { x: nearest.x, y: nearest.y } });
    }
  }

  // Explicit manual links between transmission lines (drawn regardless of distance)
  const allById = new Map(cells.filter(c => c.placedInfra).map(c => [c.placedInfra.id, c]));
  for (const [idA, idB] of manualLinks) {
    const a = allById.get(idA);
    const b = allById.get(idB);
    if (a && b) {
      lines.push({ from: { x: a.x, y: a.y }, to: { x: b.x, y: b.y }, manual: true });
    }
  }

  return lines;
}

