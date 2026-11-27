import { memo, type PointerEvent } from 'react';
import type { Element } from '../chemistry/elements';
import { Jar } from './Jar';
import { jarSlots, type SceneLayout } from './layout';

interface ShelfProps {
  elements: readonly Element[];
  shelf: SceneLayout['shelf'];
  selected: string | null;
  /** The jar currently off the shelf, if any. */
  heldSymbol: string | null;
  onJarPointerDown: (symbol: string, event: PointerEvent<SVGGElement>) => void;
  onJarActivate: (symbol: string) => void;
}

/** The jars, spread evenly across the shelf rows. Adding an element adds a jar. */
export const Shelf = memo(function Shelf({
  elements,
  shelf,
  selected,
  heldSymbol,
  onJarPointerDown,
  onJarActivate,
}: ShelfProps) {
  const slots = jarSlots(elements.length, shelf);

  return (
    <g className="shelf">
      {shelf.boards.map((y) => (
        <g key={y}>
          <rect x={shelf.x - 14} y={y} width={shelf.width + 28} height={12} className="shelf-board" />
          <rect x={shelf.x - 14} y={y + 12} width={shelf.width + 28} height={3} className="shelf-edge" />
          <path d={`M ${shelf.x + 20} ${y + 15} l 0 26 l 22 -26 Z`} className="shelf-bracket" />
          <path
            d={`M ${shelf.x + shelf.width - 20} ${y + 15} l 0 26 l -22 -26 Z`}
            className="shelf-bracket"
          />
        </g>
      ))}
      {elements.map((element, i) => (
        <Jar
          key={element.symbol}
          element={element}
          x={slots[i].x}
          baseY={slots[i].baseY}
          width={slots[i].width}
          selected={selected === element.symbol}
          hidden={heldSymbol === element.symbol}
          onPointerDown={onJarPointerDown}
          onActivate={onJarActivate}
        />
      ))}
    </g>
  );
});
