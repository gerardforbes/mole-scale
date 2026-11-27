import type { Element } from '../chemistry/elements';
import { Jar } from './Jar';
import type { SceneLayout } from './layout';

interface ShelfProps {
  elements: readonly Element[];
  shelf: SceneLayout['shelf'];
}

/** The jars, spread evenly across the shelf rows. Adding an element adds a jar. */
export function Shelf({ elements, shelf }: ShelfProps) {
  const perRow = Math.ceil(elements.length / shelf.rows.length);
  const slot = shelf.width / perRow;
  const jarWidth = Math.min(shelf.jarWidth, slot * 0.9);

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
      {elements.map((element, i) => {
        const row = Math.floor(i / perRow);
        const column = i % perRow;
        return (
          <Jar
            key={element.symbol}
            element={element}
            x={shelf.x + slot * (column + 0.5)}
            baseY={shelf.rows[row]}
            width={jarWidth}
          />
        );
      })}
    </g>
  );
}
