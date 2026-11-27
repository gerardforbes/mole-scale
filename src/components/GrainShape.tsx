import type { Grain, GrainStyle } from './grains';

/** Draw one grain at (x, y) in the given style. */
export function GrainShape({ grain, x, y, style }: { grain: Grain; x: number; y: number; style: GrainStyle }) {
  const { size, angle, color } = grain;
  switch (style) {
    case 'filings':
      return (
        <line
          x1={x - size / 2}
          y1={y}
          x2={x + size / 2}
          y2={y}
          stroke={color}
          strokeWidth={1.1}
          strokeLinecap="round"
          transform={`rotate(${angle} ${x} ${y})`}
        />
      );
    case 'turnings':
      return (
        <path
          d={`M ${x - size / 2} ${y} q ${size / 2} ${-size * 0.7} ${size} 0`}
          fill="none"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          transform={`rotate(${angle} ${x} ${y})`}
        />
      );
    default:
      return <circle cx={x} cy={y} r={size} fill={color} />;
  }
}
