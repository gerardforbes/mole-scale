import { useEffect, useRef } from 'react';
import text from '../content/text.json';

interface IntroCardProps {
  open: boolean;
  onClose: () => void;
}

/** "What's a mole?": shown on first launch, and again from the help button. */
export function IntroCard({ open, onClose }: IntroCardProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || typeof dialog.showModal !== 'function') return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="intro-card"
      aria-labelledby="intro-title"
      aria-describedby="intro-body"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id="intro-title">{text.intro.title}</h2>
      <p id="intro-body">{text.intro.body}</p>
      <div className="dialog-buttons">
        <button type="button" className="primary" onClick={onClose}>
          {text.intro.startButton}
        </button>
      </div>
    </dialog>
  );
}

/** The small (?) button that reopens the intro card. */
export function HelpButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="help-button" aria-label={text.intro.helpButton} onClick={onClick}>
      ?
    </button>
  );
}
