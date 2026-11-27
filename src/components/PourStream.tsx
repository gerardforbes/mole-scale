import { useMemo } from 'react';
import type { Element } from '../chemistry/elements';
import { grainStyle, makeGrains } from './grains';
import { GrainShape } from './GrainShape';
import type { Point } from './layout';

/** Most particles drawn in the stream at once, to stay smooth on older iPads. */
const STREAM_PARTICLES = 36;
/** How fast particles fall, in scene units per second. Steady, like the pour rate. */
const FALL_SPEED = 520;

interface PourStreamProps {
  element: Element;
  from: Point;
  /** Where the stream lands (the top of the pile). */
  toY: number;
  /** Milliseconds since this pour started. */
  elapsed: number;
  /** Reduce Motion is on: show a soft, still column that fades in, instead of falling particles. */
  reducedMotion?: boolean;
}

/** The falling stream of powder between the jar's mouth and the pile. */
export function PourStream({ element, from, toY, elapsed, reducedMotion = false }: PourStreamProps) {
  const style = grainStyle(element.texture);
  const grains = useMemo(
    () => makeGrains(element.symbol + '-stream', element.color, element.texture, STREAM_PARTICLES),
    [element.symbol, element.color, element.texture],
  );
  const length = Math.max(10, toY - from.y);

  if (reducedMotion) {
    return (
      <rect
        className="pour-fade"
        aria-hidden="true"
        x={from.x - 4}
        y={from.y}
        width={8}
        height={length}
        rx={4}
        fill={element.color}
      />
    );
  }

  const fallen = (elapsed / 1000) * FALL_SPEED;
  const spacing = length / STREAM_PARTICLES;

  return (
    <g className="pour-stream" aria-hidden="true">
      {grains.map((grain, i) => {
        const travelled = fallen - i * spacing;
        if (travelled < 0) return null; // this particle hasn't left the jar yet
        const d = travelled % length;
        const spread = (grain.u - 0.5) * (3 + (d / length) * 9);
        return <GrainShape key={i} grain={grain} style={style} x={from.x + spread} y={from.y + d} />;
      })}
    </g>
  );
}
