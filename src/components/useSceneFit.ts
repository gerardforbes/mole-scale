import { useLayoutEffect, useState, type RefObject } from 'react';

export interface SceneFit {
  /** Screen points per scene unit. */
  scale: number;
  /** Where the scene's always-visible area starts on screen, within the stage. */
  offsetX: number;
  offsetY: number;
}

/**
 * How the scene drawing is scaled to fit the screen, so on-screen buttons can be
 * placed exactly where the drawing expects them.
 */
export function useSceneFit(stageRef: RefObject<HTMLElement | null>, width: number, height: number): SceneFit {
  const [size, setSize] = useState({ w: width, h: height });

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => setSize({ w: stage.clientWidth, h: stage.clientHeight });
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [stageRef]);

  const scale = Math.min(size.w / width, size.h / height) || 1;
  return {
    scale,
    offsetX: (size.w - width * scale) / 2,
    offsetY: (size.h - height * scale) / 2,
  };
}
