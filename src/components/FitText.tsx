import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

interface FitTextProps {
  x: number;
  y: number;
  /** The text shrinks evenly if it would be wider than this. */
  maxWidth: number;
  anchor?: 'start' | 'middle' | 'end';
  className?: string;
  fontSize: number;
  children: ReactNode;
}

/** SVG text that shrinks to fit its box instead of overflowing it. */
export function FitText({ x, y, maxWidth, anchor = 'start', className, fontSize, children }: FitTextProps) {
  const ref = useRef<SVGTextElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const text = ref.current;
    if (!text || typeof text.getBBox !== 'function') return;
    const width = text.getBBox().width;
    const next = width > maxWidth ? maxWidth / width : 1;
    setScale((previous) => (Math.abs(previous - next) < 0.001 ? previous : next));
  });

  const transform =
    scale === 1 ? undefined : `translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})`;
  return (
    <g transform={transform}>
      <text ref={ref} x={x} y={y} textAnchor={anchor} className={className} fontSize={fontSize}>
        {children}
      </text>
    </g>
  );
}
