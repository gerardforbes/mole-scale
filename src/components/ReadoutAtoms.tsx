import text from '../content/text.json';
import { FitText } from './FitText';
import type { Box } from './layout';

const PADDING = 22;

interface ReadoutAtomsProps {
  box: Box;
  fontSize: number;
  /** "617,000,000,000,000,000,000,000" */
  atoms: string;
  /** "6.17 × 10²³" */
  atomsScientific: string;
}

/** The atoms display, the hero of the screen: the number written out in full. */
export function ReadoutAtoms({ box, fontSize, atoms, atomsScientific }: ReadoutAtomsProps) {
  const maxWidth = box.width - PADDING * 2;
  return (
    <g className="readout">
      <rect x={box.x} y={box.y} width={box.width} height={box.height} rx={8} className="readout-case" />
      <rect
        x={box.x + 8}
        y={box.y + 8}
        width={box.width - 16}
        height={box.height - 16}
        rx={4}
        className="readout-screen"
      />
      <text x={box.x + PADDING} y={box.y + 40} fontSize={17} className="readout-caption">
        {text.readouts.atomsCaption}
      </text>
      <FitText
        x={box.x + PADDING}
        y={box.y + 40 + fontSize * 1.25}
        maxWidth={maxWidth}
        fontSize={fontSize}
        className="readout-value"
      >
        {atoms}
        <tspan fontSize={fontSize * 0.6} className="readout-unit">
          {' '}
          {text.units.atoms}
        </tspan>
      </FitText>
      <FitText
        x={box.x + PADDING}
        y={box.y + box.height - 26}
        maxWidth={maxWidth}
        fontSize={fontSize * 0.6}
        className="readout-secondary"
      >
        {atomsScientific} {text.units.atoms}
      </FitText>
    </g>
  );
}
