import { Fragment, useRef } from 'react';
import { ELEMENTS, type Element } from '../chemistry/elements';
import text from '../content/text.json';
import { CAPACITY_CENTIGRAMS, type LabAction, type LabState } from '../state/labState';
import { Jar, JAR_DRAWN_HEIGHT, JAR_DRAWN_WIDTH } from './Jar';
import { PILE_BASE_Y } from './Balance';
import { LAYOUTS, pourMouth, type SceneLayout } from './layout';
import { pileSize } from './pile';
import { PourStream } from './PourStream';
import { ScaleControls } from './ScaleControls';
import { describeScale, scaleName } from './scaleSummary';
import { Shelf } from './Shelf';
import { Station } from './Station';
import { useJarDrag } from './useJarDrag';
import { useOrientation } from './useOrientation';
import { useReducedMotion } from './useReducedMotion';
import { useSettledAnnouncement } from './useSettledAnnouncement';
import { useSceneFit } from './useSceneFit';

/** How far the wall and bench extend past the always-visible area, to fill any screen shape. */
const BLEED = 3000;

function findElement(symbol: string | null): Element | null {
  return ELEMENTS.find((e) => e.symbol === symbol) ?? null;
}

interface LabSceneProps {
  state: LabState;
  dispatch: (action: LabAction) => void;
}

/** The whole lab: wall, bench, shelf of jars, one station per scale, and their buttons. */
export function LabScene({ state, dispatch }: LabSceneProps) {
  const layout = LAYOUTS[useOrientation()][state.compare ? 'compare' : 'single'];
  const { width, height } = layout;
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const fit = useSceneFit(stageRef, width, height);
  const drag = useJarDrag({ svgRef, layout, elements: ELEMENTS, state, dispatch });
  const selectedElement = findElement(state.selected);
  const stations = layout.stations.slice(0, state.scales.length);
  const reducedMotion = useReducedMotion();

  // VoiceOver: one sentence per scale, announced once the values settle.
  const summaries = state.scales.map((scale, i) => describeScale(i, scale));
  const announcement = useSettledAnnouncement(summaries, drag.held?.pouringOn != null);

  return (
    <div className="stage" ref={stageRef}>
      <svg
        ref={svgRef}
        className="scene"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={text.accessibility.shelfLabel}
        {...drag.svgHandlers}
      >
        {/* Wall and benches, extending past the edges */}
        <rect x={-BLEED} y={-BLEED} width={width + BLEED * 2} height={height + BLEED * 2} className="wall" />
        {layout.benches.map((bench) => {
          const frontHeight = (bench.bottom ?? height + BLEED) - bench.top;
          return (
            <g key={bench.top}>
              <rect x={-BLEED} y={bench.top} width={width + BLEED * 2} height={frontHeight} className="bench-front" />
              <rect x={-BLEED} y={bench.top} width={width + BLEED * 2} height={16} className="bench-top" />
              <rect x={-BLEED} y={bench.top + 16} width={width + BLEED * 2} height={3} className="bench-edge" />
              {bench.bottom !== null && (
                <rect x={-BLEED} y={bench.bottom - 4} width={width + BLEED * 2} height={4} className="bench-edge" />
              )}
            </g>
          );
        })}

        <Shelf
          elements={ELEMENTS}
          shelf={layout.shelf}
          selected={state.selected}
          heldSymbol={drag.held?.symbol ?? null}
          onJarPointerDown={drag.onJarPointerDown}
          onJarActivate={drag.onJarActivate}
        />

        {stations.map((station, i) => {
          const scale = state.scales[i];
          const element = findElement(scale.element);
          return (
            <Station
              key={i}
              layout={station}
              element={element}
              wireElement={element ?? selectedElement}
              centigrams={scale.centigrams}
              pouring={drag.held?.pouringOn === i && scale.centigrams < CAPACITY_CENTIGRAMS}
            />
          );
        })}

        {drag.held && (
          <HeldJarView
            held={drag.held}
            now={drag.now}
            state={state}
            layout={layout}
            reducedMotion={reducedMotion}
          />
        )}
      </svg>

      {stations.map((station, i) => (
        <Fragment key={i}>
          {/* What VoiceOver reads for this scale (the drawn readouts are hidden from it). */}
          <section className="sr-only" aria-label={scaleName(i)}>
            <p>{summaries[i]}</p>
          </section>
          <ScaleControls
            box={station.controls}
            fit={fit}
            scaleIndex={i}
            scale={state.scales[i]}
            selected={state.selected}
            dispatch={dispatch}
          />
        </Fragment>
      ))}

      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>
    </div>
  );
}

interface HeldJarViewProps {
  held: NonNullable<ReturnType<typeof useJarDrag>['held']>;
  now: number;
  state: LabState;
  layout: SceneLayout;
  reducedMotion: boolean;
}

/** The jar in the student's hand, and the stream of powder while it pours. */
function HeldJarView({ held, now, state, layout, reducedMotion }: HeldJarViewProps) {
  const element = findElement(held.symbol);
  if (!element) return null;
  const { pose, jarWidth } = held;
  const jarScale = jarWidth / JAR_DRAWN_WIDTH;

  let stream = null;
  if (held.pouringOn !== null) {
    const scale = state.scales[held.pouringOn];
    if (scale && scale.centigrams < CAPACITY_CENTIGRAMS) {
      const station = layout.stations[held.pouringOn];
      const pileTop = station.benchTop + PILE_BASE_Y - pileSize(scale.centigrams).height;
      stream = (
        <PourStream
          element={element}
          from={pourMouth(station, layout.mouthHeight)}
          toY={pileTop + 4}
          elapsed={now - held.pourStartedAt}
          reducedMotion={reducedMotion}
        />
      );
    }
  }

  return (
    <g className="held-jar">
      {stream}
      <g transform={`translate(${pose.x} ${pose.y}) rotate(${pose.angle})`}>
        <Jar
          element={element}
          x={0}
          baseY={(JAR_DRAWN_HEIGHT / 2) * jarScale}
          width={jarWidth}
          inHand
        />
      </g>
    </g>
  );
}
