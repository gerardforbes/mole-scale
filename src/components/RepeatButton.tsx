import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';

/** Wait this long before a held button starts repeating. */
const REPEAT_DELAY_MS = 400;
/** Then repeat at this steady interval. */
const REPEAT_INTERVAL_MS = 100;

interface RepeatButtonProps {
  onStep: () => void;
  disabled: boolean;
  label: string;
  className?: string;
  children: ReactNode;
}

/** A button that acts once when pressed, then repeats steadily while held. */
export function RepeatButton({ onStep, disabled, label, className, children }: RepeatButtonProps) {
  const timer = useRef<number | null>(null);
  const handledByPointer = useRef(false);
  const step = useRef(onStep);
  step.current = onStep;

  const stop = () => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      clearInterval(timer.current);
      timer.current = null;
    }
  };

  useEffect(() => {
    if (disabled) stop();
  }, [disabled]);
  useEffect(() => stop, []);

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (disabled || event.button > 0) return;
    handledByPointer.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    step.current();
    stop();
    timer.current = window.setTimeout(() => {
      timer.current = window.setInterval(() => step.current(), REPEAT_INTERVAL_MS);
    }, REPEAT_DELAY_MS);
  };

  return (
    <button
      type="button"
      className={className}
      disabled={disabled}
      aria-label={label}
      onPointerDown={onPointerDown}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onClick={() => {
        // Keyboard and screen-reader presses arrive as a click with no pointer press.
        if (handledByPointer.current) {
          handledByPointer.current = false;
          return;
        }
        step.current();
      }}
    >
      {children}
    </button>
  );
}
