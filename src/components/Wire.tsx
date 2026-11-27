import { useLayoutEffect, useRef, useState } from 'react';
import type { Point } from './layout';

const LABEL_FONT_SIZE = 17;
const LABEL_HEIGHT = 30;
const LABEL_PADDING = 10;

interface WireProps {
  points: Point[];
  label: string;
  labelAt: Point;
}

/** A cable between two instruments, carrying a tag that shows the conversion step. */
export function Wire({ points, label, labelAt }: WireProps) {
  const textRef = useRef<SVGTextElement>(null);
  const [textWidth, setTextWidth] = useState(label.length * LABEL_FONT_SIZE * 0.55);

  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el || typeof el.getBBox !== 'function') return;
    const width = el.getBBox().width;
    setTextWidth((previous) => (Math.abs(previous - width) < 0.5 ? previous : width));
  }, [label]);

  const start = points[0];
  const end = points[points.length - 1];
  const tagWidth = textWidth + LABEL_PADDING * 2;

  return (
    <g className="wire-group">
      <polyline points={points.map((p) => `${p.x},${p.y}`).join(' ')} className="wire" />
      <circle cx={start.x} cy={start.y} r={5} className="wire-plug" />
      <circle cx={end.x} cy={end.y} r={5} className="wire-plug" />
      <rect
        x={labelAt.x - tagWidth / 2}
        y={labelAt.y - LABEL_HEIGHT / 2}
        width={tagWidth}
        height={LABEL_HEIGHT}
        rx={5}
        className="wire-label-bg"
      />
      <text
        ref={textRef}
        x={labelAt.x}
        y={labelAt.y + LABEL_FONT_SIZE * 0.35}
        textAnchor="middle"
        fontSize={LABEL_FONT_SIZE}
        className="wire-label-text"
      >
        {label}
      </text>
    </g>
  );
}
