import { memo, useId, useMemo, type KeyboardEvent, type PointerEvent } from 'react';
import type { Element } from '../chemistry/elements';
import text from '../content/text.json';
import { grainStyle, makeGrains } from './grains';
import { GrainShape } from './GrainShape';

// The jar is drawn 100 units wide and 160 tall, then scaled to size.
export const JAR_DRAWN_WIDTH = 100;
export const JAR_DRAWN_HEIGHT = 160;

const BODY_PATH =
  'M 32 30 L 32 37 C 32 45, 6 45, 6 56 L 6 150 Q 6 160 16 160 L 84 160 Q 94 160 94 150 L 94 56 C 94 45, 68 45, 68 37 L 68 30 Z';
const FILL_TOP = 58;
const GRAIN_COUNT = 70;

interface JarProps {
  element: Element;
  /** Center of the jar's base. */
  x: number;
  baseY: number;
  width: number;
  /** Tapped by the student: lifted slightly with a heavy outline. */
  selected?: boolean;
  /** Taken off the shelf (it is being held or carried back). */
  hidden?: boolean;
  /** Lid off, for the jar in the student's hand. Not a button. */
  inHand?: boolean;
  onPointerDown?: (symbol: string, event: PointerEvent<SVGGElement>) => void;
  /** Tap, click, or Enter/Space: select or unselect this jar. */
  onActivate?: (symbol: string) => void;
}

/** Lift for a selected jar, in drawing units. */
const SELECTED_LIFT = 10;

/** A glass reagent jar with a periodic-table-style label. */
export const Jar = memo(function Jar({
  element,
  x,
  baseY,
  width,
  selected = false,
  hidden = false,
  inHand = false,
  onPointerDown,
  onActivate,
}: JarProps) {
  const clipId = useId();
  const scale = width / JAR_DRAWN_WIDTH;
  const style = grainStyle(element.texture);
  const grains = useMemo(
    () => makeGrains(element.symbol, element.color, element.texture, GRAIN_COUNT),
    [element.symbol, element.color, element.texture],
  );
  const accessibleName = `${element.name}, ${element.molarMass} ${text.units.gramsPerMole}`;
  const longName = element.name.length > 9;

  const lift = selected ? SELECTED_LIFT * scale : 0;
  const buttonProps = inHand
    ? { 'aria-hidden': true }
    : {
        role: 'button',
        tabIndex: 0,
        'aria-label': accessibleName,
        'aria-pressed': selected,
        onPointerDown: (event: PointerEvent<SVGGElement>) => onPointerDown?.(element.symbol, event),
        onClick: () => onActivate?.(element.symbol),
        onKeyDown: (event: KeyboardEvent<SVGGElement>) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onActivate?.(element.symbol);
          }
        },
      };

  return (
    <g
      className={`jar${selected ? ' jar-selected' : ''}${inHand ? ' jar-in-hand' : ''}`}
      visibility={hidden ? 'hidden' : undefined}
      transform={`translate(${x - width / 2} ${baseY - JAR_DRAWN_HEIGHT * scale - lift}) scale(${scale})`}
      {...buttonProps}
    >
      {!inHand && <ellipse cx={50} cy={160 + lift / scale} rx={46} ry={4} className="shadow" />}
      <clipPath id={clipId}>
        <path d={BODY_PATH} />
      </clipPath>

      {/* Contents, seen through the glass */}
      <g clipPath={`url(#${clipId})`}>
        <rect x={0} y={FILL_TOP} width={100} height={110} fill={element.color} />
        {grains.map((grain, i) => (
          <GrainShape
            key={i}
            grain={grain}
            style={style}
            x={8 + grain.u * 84}
            y={FILL_TOP + 2 + grain.v * 98}
          />
        ))}
      </g>

      {/* Glass */}
      <path d={BODY_PATH} className="jar-glass" />
      <rect x={11} y={60} width={5} height={86} rx={2.5} className="jar-highlight" />

      {/* Screw-top lid (off while pouring) */}
      {!inHand && (
        <>
          <rect x={26} y={8} width={48} height={24} rx={3} className="jar-lid" />
          {[32, 38, 44, 50, 56, 62, 68].map((lx) => (
            <line key={lx} x1={lx} y1={11} x2={lx} y2={29} className="jar-lid-ridge" />
          ))}
        </>
      )}

      {/* Label tile */}
      <rect x={13} y={70} width={74} height={76} rx={2} className="jar-label" />
      <text x={50} y={105} textAnchor="middle" fontSize={34} className="jar-symbol">
        {element.symbol}
      </text>
      <text
        x={50}
        y={124}
        textAnchor="middle"
        fontSize={12.5}
        className="jar-name"
        textLength={longName ? 68 : undefined}
        lengthAdjust={longName ? 'spacingAndGlyphs' : undefined}
      >
        {element.name}
      </text>
      <text x={50} y={140} textAnchor="middle" fontSize={12} className="jar-mass">
        {element.molarMass}
      </text>
    </g>
  );
});
