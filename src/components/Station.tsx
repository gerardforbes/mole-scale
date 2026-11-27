import { memo, useEffect, useRef, useState } from 'react';
import { computeReadouts, AVOGADRO_LABEL } from '../chemistry';
import type { Element } from '../chemistry/elements';
import text from '../content/text.json';
import { Balance } from './Balance';
import type { StationLayout } from './layout';
import { ReadoutAtoms } from './ReadoutAtoms';
import { ReadoutMoles } from './ReadoutMoles';
import { crossesWholeMole, type ScaleReading } from '../state/milestone';
import { Wire } from './Wire';

interface StationProps {
  layout: StationLayout;
  /** The element in the boat (null when empty). */
  element: Element | null;
  /** The element whose molar mass the wire shows: what's in the boat, or else the selected jar. */
  wireElement: Element | null;
  centigrams: number;
  /** A jar is pouring onto this balance right now. */
  pouring: boolean;
}

/** The wire pulse reaches the moles box, then carries on to the atoms box. */
const SECOND_WIRE_DELAY_MS = 450;

/** One balance with its moles box, atoms box, and the conversion wires. */
export const Station = memo(function Station({
  layout,
  element,
  wireElement,
  centigrams,
  pouring,
}: StationProps) {
  const milestoneCount = useMilestones({
    symbol: element?.symbol ?? null,
    molarMass: element?.molarMass ?? null,
    centigrams,
  });
  // An empty boat reads 0 whatever the element, so any molar mass works here.
  const readouts = computeReadouts(centigrams, element?.molarMass ?? 1);
  const gramsLabel = wireElement
    ? `÷ ${wireElement.molarMass} ${text.units.molarMass}`
    : text.wires.molarMassPlaceholder;

  return (
    // Hidden from VoiceOver: LabScene provides one clear spoken summary per scale instead.
    <g className="station" aria-hidden="true">
      <Wire points={layout.gramsWire} label={gramsLabel} labelAt={layout.gramsLabel} active={pouring} />
      <Wire
        points={layout.atomsWire}
        label={`× ${AVOGADRO_LABEL}`}
        labelAt={layout.atomsLabel}
        active={pouring}
        pulseDelayMs={SECOND_WIRE_DELAY_MS}
      />
      <Balance x={layout.balanceX} baseY={layout.benchTop} element={element} centigrams={centigrams} />
      <ReadoutMoles box={layout.moles} moles={readouts.moles} milestoneCount={milestoneCount} />
      <ReadoutAtoms
        box={layout.atoms}
        fontSize={layout.atomsFontSize}
        atoms={readouts.atoms}
        atomsScientific={readouts.atomsScientific}
      />
    </g>
  );
});

/** Counts how many times the displayed moles have crossed a whole number. */
function useMilestones(reading: ScaleReading): number {
  const [count, setCount] = useState(0);
  const previous = useRef(reading);
  const { symbol, molarMass, centigrams } = reading;

  useEffect(() => {
    const current = { symbol, molarMass, centigrams };
    if (crossesWholeMole(previous.current, current)) setCount((n) => n + 1);
    previous.current = current;
  }, [symbol, molarMass, centigrams]);

  return count;
}
