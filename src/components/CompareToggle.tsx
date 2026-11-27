import text from '../content/text.json';

interface CompareToggleProps {
  on: boolean;
  onToggle: () => void;
}

/** Shows or hides the second scale. The knob's position shows on/off, not just its color. */
export function CompareToggle({ on, onToggle }: CompareToggleProps) {
  return (
    <button type="button" role="switch" aria-checked={on} className="compare-toggle" onClick={onToggle}>
      <span className="compare-label">{text.buttons.compare}</span>
      <span className={`switch-track${on ? ' switch-on' : ''}`} aria-hidden="true">
        <span className="switch-knob" />
      </span>
    </button>
  );
}
