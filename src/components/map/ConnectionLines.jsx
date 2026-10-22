import { memo } from 'react';
import { gridToScreen, TILE_WIDTH, TILE_HEIGHT } from '../../utils/isometric';
import { getConnectionLines } from '../../utils/connections';

const ConnectionLines = memo(function ConnectionLines({ cells, manualLinks = [] }) {
  const lines = getConnectionLines(cells, manualLinks).map(l => {
    const from = gridToScreen(l.from.x, l.from.y, 0);
    const to = gridToScreen(l.to.x, l.to.y, 0);
    return {
      key: `${l.from.x},${l.from.y}-${l.to.x},${l.to.y}`,
      x1: from.screenX + TILE_WIDTH / 2,
      y1: from.screenY + TILE_HEIGHT / 2,
      x2: to.screenX + TILE_WIDTH / 2,
      y2: to.screenY + TILE_HEIGHT / 2,
      manual: l.manual,
    };
  });

  return (
    <g>
      {lines.map(l => (
        <line
          key={l.key}
          x1={l.x1} y1={l.y1}
          x2={l.x2} y2={l.y2}
          stroke={l.manual ? '#4FC3F7' : '#00E676'}
          strokeWidth={l.manual ? 1.5 : 1}
          opacity={l.manual ? 0.6 : 0.25}
          strokeDasharray={l.manual ? undefined : '4 3'}
        />
      ))}
    </g>
  );
});

export default ConnectionLines;

