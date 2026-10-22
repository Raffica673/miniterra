import { useState, useCallback } from 'react';
import { getInfraDefinition } from '../data/infrastructure';
import { getEnvironmentalData } from '../data/environmentalModels';

let nextId = 1;

/**
 * Hook for managing infrastructure placements on real map coordinates.
 * Each placement has: id, type, lat, lng, envData, efficiency, isConnected, warnings
 */
export function useInfraPlacement() {
  const [placements, setPlacements] = useState([]);
  const [placementLog, setPlacementLog] = useState([]);
  const [manualLinks, setManualLinks] = useState([]); // Array<[idA, idB]>

  const addPlacement = useCallback((type, lat, lng) => {
    const def = getInfraDefinition(type);
    if (!def) return null;

    const envData = getEnvironmentalData(lat, lng);
    const placeResult = def.canPlace(envData);
    if (!placeResult.valid) return placeResult;

    const efficiency = def.getEfficiency(envData);
    const warnings = [];
    if (placeResult.suboptimal) warnings.push(placeResult.reason);
    if (envData.floodRisk > 50) warnings.push(`Flood risk: ${envData.floodRisk}%`);

    const id = `infra-${nextId++}`;
    const placement = {
      id,
      type,
      lat,
      lng,
      envData,
      efficiency,
      isConnected: type === 'substation', // Substations are always connected
      warnings,
      placedAt: Date.now(),
    };

    setPlacements(prev => {
      const next = [...prev, placement];
      return recalculateConnections(next, manualLinks);
    });

    // Log entry
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setPlacementLog(prev => [...prev, {
      time,
      text: `Placed ${def.name} at ${lat.toFixed(4)}°, ${lng.toFixed(4)}°${efficiency !== 100 ? ` — Eff: ${efficiency}%` : ''}`,
      type,
    }]);

    return { valid: true, placement };
  }, [manualLinks]);

  const removePlacement = useCallback((id) => {
    setPlacements(prev => {
      const item = prev.find(p => p.id === id);
      if (!item) return prev;
      const next = prev.filter(p => p.id !== id);
      const filteredLinks = manualLinks.filter(([a, b]) => a !== id && b !== id);
      if (filteredLinks.length !== manualLinks.length) setManualLinks(filteredLinks);
      return recalculateConnections(next, filteredLinks);
    });
    setPlacementLog(prev => [...prev, {
      time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      text: `Removed infrastructure ${id}`,
      type: 'remove',
    }]);
  }, [manualLinks]);

  const undoLast = useCallback(() => {
    setPlacements(prev => {
      if (prev.length === 0) return prev;
      const removed = prev[prev.length - 1];
      const next = prev.slice(0, -1);
      const filteredLinks = manualLinks.filter(([a, b]) => a !== removed.id && b !== removed.id);
      setManualLinks(filteredLinks);
      return recalculateConnections(next, filteredLinks);
    });
    setPlacementLog(prev => prev.slice(0, -1));
  }, [manualLinks]);

  const clearAll = useCallback(() => {
    setPlacements([]);
    setPlacementLog([]);
    setManualLinks([]);
    nextId = 1;
  }, []);

  /**
   * Toggle a manual link between two transmission lines (by their placement id).
   * If a link already exists between them, it is removed (disconnected).
   * Otherwise, a new link is created (connected), bypassing the normal distance rule.
   * Returns true if the pair is now linked, false if it was just unlinked.
   */
  const toggleManualLink = useCallback((idA, idB) => {
    if (!idA || !idB || idA === idB) return null;
    const exists = manualLinks.some(([a, b]) => (a === idA && b === idB) || (a === idB && b === idA));
    const nextLinks = exists
      ? manualLinks.filter(([a, b]) => !((a === idA && b === idB) || (a === idB && b === idA)))
      : [...manualLinks, [idA, idB]];

    setManualLinks(nextLinks);
    setPlacements(placementsPrev => recalculateConnections(placementsPrev, nextLinks));

    return !exists;
  }, [manualLinks]);

  return {
    placements,
    placementLog,
    addPlacement,
    removePlacement,
    undoLast,
    clearAll,
    manualLinks,
    toggleManualLink,
  };
}

/**
 * Connection range in degrees (~500m at Santiago's latitude)
 * 1 degree latitude ≈ 111km, so 0.005° ≈ 550m
 */
const CONNECTION_RANGE = 0.008; // ~890m

function getDistance(a, b) {
  return Math.sqrt(Math.pow(a.lat - b.lat, 2) + Math.pow(a.lng - b.lng, 2));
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
 * Recalculate which placements are connected to the grid.
 *
 * New rule:
 * - Substations are always connected (root anchor of "the grid").
 * - Transmission lines are connected only if within range of a substation,
 *   or within range of another already-connected transmission line
 *   (i.e. they chain back to a substation), OR if manually linked
 *   (via manualLinks) to another already-connected transmission line —
 *   manual links bypass the distance requirement entirely.
 * - All other infrastructure (solar, wind, battery, hydro, geothermal,
 *   weather stations, flood barriers, etc.) is connected ONLY if within
 *   range of a connected transmission line. Being near a substation
 *   directly (with no transmission line) is NOT enough.
 */
function recalculateConnections(placements, manualLinks = []) {
  const substations = placements.filter(p => p.type === 'substation');
  const transmissions = placements.filter(p => p.type === 'transmission');
  const manualAdj = buildManualAdjacency(manualLinks);

  const connectedSet = new Set(substations.map(s => s.id));

  // BFS through transmission lines (only transmission lines extend the substation network)
  let changed = true;
  while (changed) {
    changed = false;
    for (const t of transmissions) {
      if (connectedSet.has(t.id)) continue;

      const isNearConnected = placements.some(c =>
        connectedSet.has(c.id) && getDistance(t, c) <= CONNECTION_RANGE
      );

      const linkedIds = manualAdj.get(t.id);
      const isManuallyLinked = linkedIds && [...linkedIds].some(linkedId => connectedSet.has(linkedId));

      if (isNearConnected || isManuallyLinked) {
        connectedSet.add(t.id);
        changed = true;
      }
    }
  }

  const connectedTransmissionIds = new Set(
    transmissions.filter(t => connectedSet.has(t.id)).map(t => t.id)
  );

  // Now check all other infrastructure — must be near a CONNECTED transmission line
  return placements.map(p => {
    if (p.type === 'substation') return { ...p, isConnected: true };
    if (p.type === 'transmission') return { ...p, isConnected: connectedSet.has(p.id) };

    const isConnected = placements.some(c =>
      connectedTransmissionIds.has(c.id) && getDistance(p, c) <= CONNECTION_RANGE
    );

    return { ...p, isConnected };
  });
}

/**
 * Get power line connections for rendering
 */
export function getConnectionLines(placements, manualLinks = []) {
  const connected = placements.filter(p => p.isConnected);
  const substations = connected.filter(p => p.type === 'substation');
  const transmissions = connected.filter(p => p.type === 'transmission');
  const lines = [];

  for (const p of connected) {
    if (p.type === 'substation') continue;

    if (p.type === 'transmission') {
      // Transmission lines connect to nearest connected substation
      let nearest = null;
      let minDist = Infinity;
      for (const s of substations) {
        const d = getDistance(p, s);
        if (d < minDist && d <= CONNECTION_RANGE * 2) {
          minDist = d;
          nearest = s;
        }
      }
      if (nearest) {
        lines.push({
          from: { lat: p.lat, lng: p.lng },
          to: { lat: nearest.lat, lng: nearest.lng },
          fromType: p.type,
          toType: nearest.type,
        });
      }
      continue;
    }

    // All other infra connects to nearest connected transmission line
    let nearest = null;
    let minDist = Infinity;
    for (const t of transmissions) {
      const d = getDistance(p, t);
      if (d < minDist && d <= CONNECTION_RANGE * 2) {
        minDist = d;
        nearest = t;
      }
    }

    if (nearest) {
      lines.push({
        from: { lat: p.lat, lng: p.lng },
        to: { lat: nearest.lat, lng: nearest.lng },
        fromType: p.type,
        toType: nearest.type,
      });
    }
  }

  // Explicit manual links between transmission lines (drawn regardless of distance)
  const allById = new Map(placements.map(p => [p.id, p]));
  for (const [idA, idB] of manualLinks) {
    const a = allById.get(idA);
    const b = allById.get(idB);
    if (a && b) {
      lines.push({
        from: { lat: a.lat, lng: a.lng },
        to: { lat: b.lat, lng: b.lng },
        fromType: a.type,
        toType: b.type,
        manual: true,
      });
    }
  }

  return lines;
}
