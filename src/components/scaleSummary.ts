// What VoiceOver says about a scale: one clear sentence with the element and all three readouts.

import { computeReadouts } from '../chemistry';
import { ELEMENTS } from '../chemistry/elements';
import text from '../content/text.json';
import { CAPACITY_CENTIGRAMS, type ScaleState } from '../state/labState';

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
}

export function scaleName(index: number): string {
  return fill(text.accessibility.scaleName, { number: index + 1 });
}

export function describeScale(index: number, scale: ScaleState): string {
  const name = scaleName(index);
  const element = ELEMENTS.find((e) => e.symbol === scale.element);
  if (!element || scale.centigrams === 0) return fill(text.accessibility.emptySummary, { scale: name });
  const r = computeReadouts(scale.centigrams, element.molarMass);
  const summary = fill(text.accessibility.scaleSummary, {
    scale: name,
    element: element.name,
    grams: r.grams,
    moles: r.moles,
    atoms: r.atoms,
    mantissa: r.atomsMantissa,
    exponent: r.atomsExponent,
  });
  return scale.centigrams >= CAPACITY_CENTIGRAMS ? `${summary} ${text.accessibility.atMaximum}` : summary;
}
