// Milestone 1 placeholder. Replaced by the lab bench in Milestone 2.
import text from './content/text.json';
import { ELEMENTS } from './chemistry/elements';
import { computeReadouts } from './chemistry';

const carbon = ELEMENTS.find((e) => e.symbol === 'C') ?? ELEMENTS[0];
const sample = computeReadouts(1230, carbon.molarMass);

export default function App() {
  return (
    <main className="placeholder">
      <h1>{text.appName}</h1>
      <p>{text.placeholder.heading}</p>
      <p>{text.placeholder.body}</p>
      <dl>
        <dt>{carbon.name}</dt>
        <dd>
          {sample.grams} {text.units.grams}
        </dd>
        <dd>
          {sample.moles} {text.units.moles}
        </dd>
        <dd className="atoms">
          {sample.atoms} {text.units.atoms}
        </dd>
        <dd className="scientific">
          {sample.atomsScientific} {text.units.atoms}
        </dd>
      </dl>
    </main>
  );
}
