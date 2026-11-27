import { memo, useMemo } from 'react';
import type { Element } from '../chemistry/elements';
import { formatGrams } from '../chemistry/format';
import text from '../content/text.json';
import { grainStyle, makeGrains } from './grains';
import { GrainShape } from './GrainShape';
import { CAPACITY_CENTIGRAMS } from '../state/labState';
import { moundHeightAt, moundPath, pileSize } from './pile';

/** Most grains drawn in the pile at once, to stay smooth on older iPads. */
const MAX_PILE_GRAINS = 180;
/** Where the pile's base sits, measured up from the bench. */
export const PILE_BASE_Y = -118;

export const BALANCE_HALF_WIDTH = 115;

interface BalanceProps {
  /** Center of the balance; it stands on the bench at baseY. */
  x: number;
  baseY: number;
  element: Element | null;
  centigrams: number;
}

/** A digital lab balance with a weigh boat and a dark display showing grams. */
export const Balance = memo(function Balance({ x, baseY, element, centigrams }: BalanceProps) {
  return (
    <g className="balance" transform={`translate(${x} ${baseY})`}>
      <ellipse cx={0} cy={0} rx={122} ry={5} className="shadow" />
      <rect x={-104} y={-6} width={16} height={6} rx={1} className="balance-foot" />
      <rect x={88} y={-6} width={16} height={6} rx={1} className="balance-foot" />

      {/* Body */}
      <rect x={-BALANCE_HALF_WIDTH} y={-74} width={BALANCE_HALF_WIDTH * 2} height={68} rx={8} className="balance-body" />
      <rect x={-BALANCE_HALF_WIDTH} y={-74} width={BALANCE_HALF_WIDTH * 2} height={10} rx={5} className="balance-top" />

      {/* Display */}
      <rect x={-84} y={-60} width={168} height={46} rx={4} className="balance-bezel" />
      <rect x={-80} y={-57} width={160} height={40} rx={2} className="lcd" />
      <text x={52} y={-27} textAnchor="end" fontSize={26} className="lcd-text">
        {formatGrams(centigrams)}
      </text>
      <text x={60} y={-27} fontSize={18} className="lcd-text">
        {text.units.grams}
      </text>
      {centigrams >= CAPACITY_CENTIGRAMS && (
        <text x={-75} y={-27} fontSize={13} className="lcd-text lcd-max">
          {text.balance.max}
        </text>
      )}

      {/* Pan and weigh boat */}
      <rect x={-8} y={-86} width={16} height={12} className="balance-pillar" />
      <rect x={-88} y={-94} width={176} height={8} rx={3} className="balance-pan" />
      <path d="M -66 -126 L 66 -126 L 52 -94 L -52 -94 Z" className="weigh-boat" />
      <path d="M -63 -123 L 63 -123" className="weigh-boat-rim" />

      {element && centigrams > 0 && <Pile element={element} centigrams={centigrams} />}
    </g>
  );
});

function Pile({ element, centigrams }: { element: Element; centigrams: number }) {
  const size = pileSize(centigrams);
  const style = grainStyle(element.texture);
  const grains = useMemo(
    () => makeGrains(element.symbol + '-pile', element.color, element.texture, MAX_PILE_GRAINS),
    [element.symbol, element.color, element.texture],
  );
  // More grains as the pile grows, up to the cap.
  const area = size.halfWidth * size.height;
  const shown = Math.min(MAX_PILE_GRAINS, Math.round(area / 18));

  return (
    <g transform={`translate(0 ${PILE_BASE_Y})`}>
      <path d={moundPath(size)} fill={element.color} />
      {grains.slice(0, shown).map((grain, i) => {
        const gx = (grain.u * 2 - 1) * size.halfWidth * 0.95;
        const gy = -grain.v * moundHeightAt(gx, size);
        return <GrainShape key={i} grain={grain} style={style} x={gx} y={gy} />;
      })}
    </g>
  );
}
