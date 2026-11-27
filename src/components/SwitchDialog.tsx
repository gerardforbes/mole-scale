import { useEffect, useRef } from 'react';
import { ELEMENTS } from '../chemistry/elements';
import text from '../content/text.json';
import type { LabAction, PendingSwitch } from '../state/labState';

interface SwitchDialogProps {
  pending: PendingSwitch | null;
  dispatch: (action: LabAction) => void;
}

/** "Empty the boat and switch to Zinc?" */
export function SwitchDialog({ pending, dispatch }: SwitchDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || typeof dialog.showModal !== 'function') return;
    if (pending && !dialog.open) dialog.showModal();
    if (!pending && dialog.open) dialog.close();
  }, [pending]);

  const name = ELEMENTS.find((e) => e.symbol === pending?.symbol)?.name ?? '';
  const cancel = () => dispatch({ type: 'cancelSwitch' });

  return (
    <dialog
      ref={ref}
      className="switch-dialog"
      aria-labelledby="switch-question"
      onCancel={(event) => {
        event.preventDefault();
        cancel();
      }}
    >
      <p id="switch-question">{text.switchElement.question.replace('{element}', name)}</p>
      <div className="dialog-buttons">
        <button type="button" onClick={cancel}>
          {text.switchElement.cancel}
        </button>
        <button type="button" className="primary" onClick={() => dispatch({ type: 'confirmSwitch' })}>
          {text.switchElement.confirm}
        </button>
      </div>
    </dialog>
  );
}
