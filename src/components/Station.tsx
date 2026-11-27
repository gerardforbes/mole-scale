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
  element: Element | null;
  centigrams: number;
}

/** One balance with its moles box, atoms box, and the conversion wires. */
export function Station({ layout, benchTop, element, centigrams }: StationProps) {
  const readouts = computeReadouts(centigrams, element?.molarMass ?? 1);
  const gramsLabel = element
    ? `÷ ${element.molarMass} ${text.units.molarMass}`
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
}
