// Dragging a jar off the shelf, pouring it over a weigh boat, and carrying it back.
//
// A press that doesn't move is a tap (it selects the jar). Once the finger moves,
// the jar follows it. Held over a weigh boat, the jar tips and pours at a constant
// rate. Letting go stops the pour at once and the jar glides back to its shelf spot.

import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import type { Element } from '../chemistry/elements';
import { needsSwitch, type LabAction, type LabState } from '../state/labState';
import { centigramsPouredAfter } from '../state/pour';
import { isInside, jarSlots, pourPose, type Point, type Pose, type SceneLayout } from './layout';
import { JAR_DRAWN_HEIGHT, JAR_DRAWN_WIDTH } from './Jar';

/** How far (in scene units) a press must move before it counts as a drag. */
const DRAG_START_DISTANCE = 10;
/** How quickly the jar catches up with its target, in milliseconds (smaller = snappier). */
const FOLLOW_TIME = 35;
const RETURN_TIME = 60;
/** After a drag ends, ignore the stray "click" the browser may send. */
const CLICK_SUPPRESS_MS = 400;

interface Held {
  symbol: string;
  phase: 'pressing' | 'dragging' | 'returning';
  pointerId: number;
  pressAt: Point;
  pointer: Point;
  /** Where on the jar the finger grabbed it, so the jar doesn't jump. */
  grabOffset: Point;
  pose: Pose;
  /** Which station the jar is pouring onto, if any. */
  pouringOn: number | null;
  pourStartedAt: number;
  pouredSoFar: number;
}

/** What to draw for the jar in the student's hand. */
export interface HeldJar {
  symbol: string;
  pose: Pose;
  jarWidth: number;
  pouringOn: number | null;
  pourStartedAt: number;
}

interface Options {
  svgRef: RefObject<SVGSVGElement | null>;
  layout: SceneLayout;
  elements: readonly Element[];
  state: LabState;
  dispatch: (action: LabAction) => void;
}

export function useJarDrag({ svgRef, layout, elements, state, dispatch }: Options) {
  const heldRef = useRef<Held | null>(null);
  const frameRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);
  const suppressClickUntil = useRef(0);
  const [view, setView] = useState<{ held: HeldJar | null; now: number }>({ held: null, now: 0 });

  // The animation loop reads the latest values through refs.
  const latest = useRef({ layout, elements, state, dispatch });
  latest.current = { layout, elements, state, dispatch };

  const toScene = useCallback(
    (clientX: number, clientY: number): Point => {
      const matrix = svgRef.current?.getScreenCTM();
      if (!matrix) return { x: clientX, y: clientY };
      const p = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
      return { x: p.x, y: p.y };
    },
    [svgRef],
  );

  const shelfPose = (symbol: string): { pose: Pose; jarWidth: number } => {
    const { layout, elements } = latest.current;
    const slots = jarSlots(elements.length, layout.shelf);
    const slot = slots[Math.max(0, elements.findIndex((e) => e.symbol === symbol))];
    const scale = slot.width / JAR_DRAWN_WIDTH;
    return {
      pose: { x: slot.x, y: slot.baseY - (JAR_DRAWN_HEIGHT / 2) * scale, angle: 0 },
      jarWidth: slot.width,
    };
  };

  const frame = (time: number) => {
    frameRef.current = null;
    const held = heldRef.current;
    if (!held) return;
    const { layout, state, dispatch } = latest.current;
    const dt = Math.min(50, time - (lastFrameRef.current || time));
    lastFrameRef.current = time;
    const { pose: home, jarWidth } = shelfPose(held.symbol);

    let target: Pose;
    if (held.phase === 'dragging') {
      const stationIndex = layout.stations.findIndex(
        (station, i) => i < state.scales.length && isInside(held.pointer, station.pourZone),
      );
      const scale = state.scales[stationIndex];
      if (stationIndex >= 0 && (state.pendingSwitch || needsSwitch(scale, held.symbol))) {
        // A different element is already in this boat: ask first, and send the jar home.
        if (!state.pendingSwitch) {
          dispatch({ type: 'requestSwitch', scaleIndex: stationIndex, symbol: held.symbol, centigrams: 0 });
        }
        held.phase = 'returning';
        held.pouringOn = null;
        target = home;
      } else if (stationIndex >= 0) {
        target = pourPose(layout.stations[stationIndex], layout.mouthHeight, jarWidth);
        if (held.pouringOn !== stationIndex) {
          held.pouringOn = stationIndex;
          held.pourStartedAt = time;
          held.pouredSoFar = 0;
        }
        const total = centigramsPouredAfter(time - held.pourStartedAt);
        if (total > held.pouredSoFar) {
          dispatch({
            type: 'add',
            scaleIndex: stationIndex,
            symbol: held.symbol,
            centigrams: total - held.pouredSoFar,
          });
          held.pouredSoFar = total;
        }
      } else {
        held.pouringOn = null;
        target = {
          x: held.pointer.x - held.grabOffset.x,
          y: held.pointer.y - held.grabOffset.y,
          angle: 0,
        };
      }
    } else {
      held.pouringOn = null;
      target = home;
    }

    const follow = 1 - Math.exp(-dt / (held.phase === 'returning' ? RETURN_TIME : FOLLOW_TIME));
    held.pose = {
      x: held.pose.x + (target.x - held.pose.x) * follow,
      y: held.pose.y + (target.y - held.pose.y) * follow,
      angle: held.pose.angle + (target.angle - held.pose.angle) * follow,
    };

    const arrived =
      held.phase === 'returning' &&
      Math.hypot(held.pose.x - home.x, held.pose.y - home.y) < 0.5 &&
      Math.abs(held.pose.angle) < 0.5;
    if (arrived) {
      heldRef.current = null;
      setView({ held: null, now: time });
      return;
    }

    setView({
      held: {
        symbol: held.symbol,
        pose: held.pose,
        jarWidth,
        pouringOn: held.pouringOn,
        pourStartedAt: held.pourStartedAt,
      },
      now: time,
    });
    frameRef.current = requestAnimationFrame(frame);
  };

  const startLoop = () => {
    if (frameRef.current === null) {
      lastFrameRef.current = 0;
      frameRef.current = requestAnimationFrame(frame);
    }
  };

  useEffect(
    () => () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    },
    [],
  );

  const onJarPointerDown = useCallback(
    (symbol: string, event: PointerEvent<SVGGElement>) => {
      if (heldRef.current || event.button > 0) return;
      const point = toScene(event.clientX, event.clientY);
      const { pose } = shelfPose(symbol);
      heldRef.current = {
        symbol,
        phase: 'pressing',
        pointerId: event.pointerId,
        pressAt: point,
        pointer: point,
        grabOffset: { x: point.x - pose.x, y: point.y - pose.y },
        pose,
        pouringOn: null,
        pourStartedAt: 0,
        pouredSoFar: 0,
      };
    },
    [toScene],
  );

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const held = heldRef.current;
    if (!held || held.pointerId !== event.pointerId || held.phase === 'returning') return;
    held.pointer = toScene(event.clientX, event.clientY);
    if (held.phase === 'pressing') {
      const moved = Math.hypot(held.pointer.x - held.pressAt.x, held.pointer.y - held.pressAt.y);
      if (moved < DRAG_START_DISTANCE) return;
      held.phase = 'dragging';
      svgRef.current?.setPointerCapture(event.pointerId);
      latest.current.dispatch({ type: 'select', symbol: held.symbol });
      startLoop();
    }
  };

  const release = (event: PointerEvent<SVGSVGElement>) => {
    const held = heldRef.current;
    if (!held || held.pointerId !== event.pointerId) return;
    if (held.phase === 'pressing') {
      // A tap: the jar's click handler selects it.
      heldRef.current = null;
      return;
    }
    if (held.phase === 'dragging') {
      held.phase = 'returning';
      held.pouringOn = null; // stop pouring immediately
      suppressClickUntil.current = performance.now() + CLICK_SUPPRESS_MS;
      startLoop();
    }
  };

  const onJarActivate = useCallback((symbol: string) => {
    if (performance.now() < suppressClickUntil.current) return;
    latest.current.dispatch({ type: 'toggleSelect', symbol });
  }, []);

  return {
    held: view.held,
    now: view.now,
    onJarPointerDown,
    onJarActivate,
    svgHandlers: {
      onPointerMove,
      onPointerUp: release,
      onPointerCancel: release,
      // On touch screens the browser first ties the finger to the jar itself. When the
      // drag starts we hand the finger to the whole scene, and the jar reports "lost
      // capture". That notice bubbles up here, but it is not the finger lifting, so only
      // the scene itself losing the finger ends the drag.
      onLostPointerCapture: (event: PointerEvent<SVGSVGElement>) => {
        if (event.target === event.currentTarget) release(event);
      },
    },
  };
}
