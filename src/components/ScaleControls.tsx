import { gramsToCentigrams } from '../chemistry';
import { TAP_STEPS_GRAMS } from '../config';
import text from '../content/text.json';
import { CAPACITY_CENTIGRAMS, needsSwitch, type LabAction, type ScaleState } from '../state/labState';
import type { Box } from './layout';
import { RepeatButton } from './RepeatButton';
import { scaleName } from './scaleSummary';
import type { SceneFit } from './useSceneFit';

interface ScaleControlsProps {
  box: Box;
  fit: SceneFit;
  scaleIndex: number;
  scale: ScaleState;
  selected: string | null;
  dispatch: (action: LabAction) => void;
}

/** The + and − buttons and the Empty button beside a balance. */
export function ScaleControls({ box, fit, scaleIndex, scale, selected, dispatch }: ScaleControlsProps) {
  // + adds the selected jar's element, or more of what's already in the boat.
  const addSymbol = selected ?? scale.element;
  const showSteps = addSymbol !== null || scale.centigrams > 0;
  const isEmpty = scale.centigrams === 0;
  const isFull =
    scale.centigrams >= CAPACITY_CENTIGRAMS && !(addSymbol !== null && needsSwitch(scale, addSymbol));

  const style = {
    left: fit.offsetX + box.x * fit.scale,
    top: fit.offsetY + box.y * fit.scale,
    width: box.width * fit.scale,
    height: box.height * fit.scale,
    fontSize: Math.max(14, 17 * fit.scale),
  };

  return (
    <div className="scale-controls" style={style} role="group" aria-label={scaleName(scaleIndex)}>
      {showSteps && (
        <>
          {TAP_STEPS_GRAMS.map((grams) => (
            <RepeatButton
              key={`add-${grams}`}
              className="step-button"
              label={text.buttons.addLabel.replace('{amount}', String(grams))}
              disabled={addSymbol === null || isFull}
              onStep={() =>
                addSymbol &&
                dispatch({ type: 'add', scaleIndex, symbol: addSymbol, centigrams: gramsToCentigrams(grams) })
              }
            >
              +{grams}
            </RepeatButton>
          ))}
          {TAP_STEPS_GRAMS.map((grams) => (
            <RepeatButton
              key={`remove-${grams}`}
              className="step-button"
              label={text.buttons.removeLabel.replace('{amount}', String(grams))}
              disabled={isEmpty}
              onStep={() => dispatch({ type: 'remove', scaleIndex, centigrams: gramsToCentigrams(grams) })}
            >
              −{grams}
            </RepeatButton>
          ))}
        </>
      )}
      <button
        type="button"
        className="empty-button"
        disabled={isEmpty}
        onClick={() => dispatch({ type: 'empty', scaleIndex })}
      >
        {text.buttons.empty}
      </button>
    </div>
  );
}
