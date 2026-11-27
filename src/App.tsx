import { ELEMENTS } from './chemistry/elements';
import { LabScene } from './components/LabScene';

// Milestone 2: a fixed sample (12.30 g of carbon) so the readouts show real values.
// Milestone 3 replaces this with live state from pouring and the + / − buttons.
const sample = {
  element: ELEMENTS.find((e) => e.symbol === 'C') ?? ELEMENTS[0],
  centigrams: 1230,
};

export default function App() {
  return (
    <div className="app">
      <LabScene scales={[sample]} />
    </div>
  );
}
