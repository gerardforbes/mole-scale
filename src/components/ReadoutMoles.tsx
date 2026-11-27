import text from '../content/text.json';
import { FitText } from './FitText';
import type { Box } from './layout';

const PADDING = 20;

interface ReadoutMolesProps {
  box: Box;
  moles: string;
  /** Goes up by one each time the moles cross a whole number; each change plays one pulse. */
  milestoneCount: number;
}

/** The moles instrument display: "1.02 mol". */
export function ReadoutMoles({ box, moles, milestoneCount }: ReadoutMolesProps) {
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
      {milestoneCount > 0 && (
        // A new key restarts the animation: one calm glow plus a thicker border.
        <g key={milestoneCount} className="milestone-pulse" data-pulses={milestoneCount} aria-hidden="true">
          <rect
            x={box.x + 8}
            y={box.y + 8}
            width={box.width - 16}
            height={box.height - 16}
            rx={4}
            className="milestone-glow"
          />
          <rect x={box.x} y={box.y} width={box.width} height={box.height} rx={8} className="milestone-border" />
        </g>
      )}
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
