import { ELEMENTS, type Element } from '../chemistry/elements';
import text from '../content/text.json';
import { LAYOUTS } from './layout';
import { Shelf } from './Shelf';
import { Station } from './Station';
import { useOrientation } from './useOrientation';

export interface ScaleContents {
  element: Element | null;
  centigrams: number;
}

/** How far the wall and bench extend past the always-visible area, to fill any screen shape. */
const BLEED = 3000;

/** The whole lab: wall, bench, shelf of jars, and one station per scale. */
export function LabScene({ scales }: { scales: ScaleContents[] }) {
  const layout = LAYOUTS[useOrientation()];
  const { width, height, benchTop } = layout;

  return (
    <svg
      className="scene"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      role="group"
      aria-label={text.appName}
    >
      {/* Wall and bench, extending past the edges */}
      <rect x={-BLEED} y={-BLEED} width={width + BLEED * 2} height={benchTop + BLEED} className="wall" />
      <rect x={-BLEED} y={benchTop} width={width + BLEED * 2} height={BLEED} className="bench-front" />
      <rect x={-BLEED} y={benchTop} width={width + BLEED * 2} height={16} className="bench-top" />
      <rect x={-BLEED} y={benchTop + 16} width={width + BLEED * 2} height={3} className="bench-edge" />

      <Shelf elements={ELEMENTS} shelf={layout.shelf} />
      {layout.stations.map((station, i) => {
        const scale = scales[i] ?? { element: null, centigrams: 0 };
        return (
          <Station
            key={i}
            layout={station}
            benchTop={benchTop}
            element={scale.element}
            centigrams={scale.centigrams}
          />
        );
      })}
    </svg>
  );
}
