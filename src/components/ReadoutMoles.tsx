import text from '../content/text.json';
import { FitText } from './FitText';
import type { Box } from './layout';

const PADDING = 20;

/** The moles instrument display: "1.02 mol". */
export function ReadoutMoles({ box, moles }: { box: Box; moles: string }) {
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
      <text x={box.x + PADDING} y={box.y + 38} fontSize={17} className="readout-caption">
        {text.readouts.molesCaption}
      </text>
      <FitText
        x={box.x + box.width - PADDING}
        y={box.y + box.height - 30}
        maxWidth={box.width - PADDING * 2}
        anchor="end"
        fontSize={58}
        className="readout-value"
      >
        {moles}
        <tspan fontSize={28} className="readout-unit">
          {' '}
          {text.units.moles}
        </tspan>
      </FitText>
    </g>
  );
}
