import { memo } from 'react';
import { computeReadouts, AVOGADRO_LABEL } from '../chemistry';
import type { Element } from '../chemistry/elements';
import text from '../content/text.json';
import { Balance } from './Balance';
import type { StationLayout } from './layout';
import { ReadoutAtoms } from './ReadoutAtoms';
import { ReadoutMoles } from './ReadoutMoles';
import { Wire } from './Wire';

interface StationProps {
  layout: StationLayout;
  benchTop: number;
  /** The element in the boat (null when empty). */
  element: Element | null;
  /** The element whose molar mass the wire shows: what's in the boat, or else the selected jar. */
  wireElement: Element | null;
  centigrams: number;
}

/** One balance with its moles box, atoms box, and the conversion wires. */
export const Station = memo(function Station({
  layout,
  benchTop,
  element,
  wireElement,
  centigrams,
}: StationProps) {
  // An empty boat reads 0 whatever the element, so any molar mass works here.
  const readouts = computeReadouts(centigrams, element?.molarMass ?? 1);
  const gramsLabel = wireElement
    ? `÷ ${wireElement.molarMass} ${text.units.molarMass}`
    : text.wires.molarMassPlaceholder;

  return (
    <g className="station">
      <Wire points={layout.gramsWire} label={gramsLabel} labelAt={layout.gramsLabel} />
      <Wire points={layout.atomsWire} label={`× ${AVOGADRO_LABEL}`} labelAt={layout.atomsLabel} />
      <Balance x={layout.balanceX} baseY={benchTop} element={element} centigrams={centigrams} />
      <ReadoutMoles box={layout.moles} moles={readouts.moles} />
      <ReadoutAtoms
        box={layout.atoms}
        fontSize={layout.atomsFontSize}
        atoms={readouts.atoms}
        atomsScientific={readouts.atomsScientific}
      />
    </g>
  );
});
