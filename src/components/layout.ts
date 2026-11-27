// Where everything sits in the lab scene, for each iPad orientation, with one
// scale or two (Compare). Units are "scene units": the whole drawing is scaled
// to fit the screen, so these numbers are relative, not pixels.

export type Orientation = 'landscape' | 'portrait';
export type ScaleMode = 'single' | 'compare';

export interface Point {
  x: number;
  y: number;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** One balance with its moles box, atoms box, and the two wires between them. */
export interface StationLayout {
  /** Height of the bench top this station stands on. */
  benchTop: number;
  /** Center of the balance, left to right. */
  balanceX: number;
  /** The moles box stands on the bench beside the balance. */
  moles: Box;
  /** The atoms box is mounted on the bench front, below. */
  atoms: Box;
  /** Font size of the big atoms number (shrinks automatically if it ever wouldn't fit). */
  atomsFontSize: number;
  /** Wire from balance to moles box, and where its "÷ molar mass" label sits. */
  gramsWire: Point[];
  gramsLabel: Point;
  /** Wire from moles box to atoms box, and where its "× 6.022 × 10²³" label sits. */
  atomsWire: Point[];
  atomsLabel: Point;
  /** Where the + / − buttons and Empty button sit. */
  controls: Box;
  /** Holding a jar anywhere in here tips it over this balance's weigh boat. */
  pourZone: Box;
}

/** A bench: its top surface, and where its front panel ends (null = runs off the bottom). */
export interface Bench {
  top: number;
  bottom: number | null;
}

export interface SceneLayout {
  /** The area that is always visible. The wall and bench extend beyond it. */
  width: number;
  height: number;
  benches: Bench[];
  shelf: {
    x: number;
    width: number;
    /** The surfaces jars stand on, top row first. */
    rows: number[];
    /** Wall-mounted shelf boards to draw. */
    boards: number[];
    jarWidth: number;
  };
  /** How high above the bench a pouring jar's mouth is. */
  mouthHeight: number;
  stations: StationLayout[];
}

const BALANCE_HALF_WIDTH = 115;
/** The grams wire leaves the balance this far above the bench. */
const GRAMS_WIRE_HEIGHT = 38;

interface StationSpec {
  benchTop: number;
  balanceX: number;
  moles: { x: number; width: number; height: number };
  atoms: Box;
  atomsFontSize: number;
  controls: Box;
  pourZone: Box;
}

/** Work out a station's wires and label positions from where its boxes are. */
function station(spec: StationSpec): StationLayout {
  const { benchTop, balanceX, atoms } = spec;
  const moles: Box = { ...spec.moles, y: benchTop - spec.moles.height };
  const wireY = benchTop - GRAMS_WIRE_HEIGHT;
  const balanceRight = balanceX + BALANCE_HALF_WIDTH;
  const molesCenter = moles.x + moles.width / 2;
  return {
    benchTop,
    balanceX,
    moles,
    atoms,
    atomsFontSize: spec.atomsFontSize,
    gramsWire: [
      { x: balanceRight, y: wireY },
      { x: moles.x, y: wireY },
    ],
    // The tag sits just above the wire, so the pulse along the wire stays visible.
    gramsLabel: { x: (balanceRight + moles.x) / 2, y: wireY - 29 },
    atomsWire: [
      { x: molesCenter, y: benchTop },
      { x: molesCenter, y: atoms.y },
    ],
    // The tag sits just left of the wire.
    atomsLabel: { x: molesCenter - 90, y: (benchTop + atoms.y) / 2 },
    controls: spec.controls,
    pourZone: spec.pourZone,
  };
}

const LANDSCAPE: SceneLayout = {
  width: 1200,
  height: 760,
  benches: [{ top: 470, bottom: null }],
  shelf: { x: 30, width: 470, rows: [250, 470], boards: [250], jarWidth: 84 },
  mouthHeight: 240,
  stations: [
    station({
      benchTop: 470,
      balanceX: 620,
      moles: { x: 900, width: 270, height: 135 },
      atoms: { x: 300, y: 545, width: 870, height: 180 },
      atomsFontSize: 40,
      controls: { x: 880, y: 190, width: 310, height: 112 },
      pourZone: { x: 495, y: 40, width: 250, height: 370 },
    }),
  ],
};

const PORTRAIT: SceneLayout = {
  width: 800,
  height: 1100,
  benches: [{ top: 800, bottom: null }],
  shelf: { x: 30, width: 740, rows: [250, 450], boards: [250, 450], jarWidth: 104 },
  mouthHeight: 240,
  stations: [
    station({
      benchTop: 800,
      balanceX: 230,
      moles: { x: 500, width: 270, height: 140 },
      atoms: { x: 30, y: 870, width: 740, height: 180 },
      atomsFontSize: 34,
      controls: { x: 470, y: 522, width: 310, height: 112 },
      pourZone: { x: 90, y: 470, width: 280, height: 290 },
    }),
  ],
};

// Compare, landscape: one row of jars across the top, two stations side by side.
const LANDSCAPE_COMPARE: SceneLayout = {
  width: 1300,
  height: 830,
  benches: [{ top: 560, bottom: null }],
  shelf: { x: 30, width: 1030, rows: [200], boards: [200], jarWidth: 84 },
  mouthHeight: 240,
  stations: [
    station({
      benchTop: 560,
      balanceX: 190,
      moles: { x: 455, width: 200, height: 135 },
      atoms: { x: 20, y: 640, width: 625, height: 165 },
      atomsFontSize: 27,
      controls: { x: 365, y: 290, width: 290, height: 112 },
      pourZone: { x: 60, y: 250, width: 270, height: 270 },
    }),
    station({
      benchTop: 560,
      balanceX: 830,
      moles: { x: 1095, width: 200, height: 135 },
      atoms: { x: 655, y: 640, width: 625, height: 165 },
      atomsFontSize: 27,
      controls: { x: 1000, y: 290, width: 290, height: 112 },
      pourZone: { x: 700, y: 250, width: 270, height: 270 },
    }),
  ],
};

// Compare, portrait: the shelf stays at the top; two benches stacked below it.
const PORTRAIT_COMPARE: SceneLayout = {
  width: 800,
  height: 1275,
  benches: [
    { top: 600, bottom: 805 },
    { top: 1060, bottom: null },
  ],
  shelf: { x: 30, width: 430, rows: [160, 330], boards: [160, 330], jarWidth: 80 },
  mouthHeight: 200,
  stations: [
    station({
      benchTop: 600,
      balanceX: 200,
      moles: { x: 470, width: 300, height: 135 },
      atoms: { x: 30, y: 640, width: 740, height: 160 },
      atomsFontSize: 32,
      controls: { x: 470, y: 345, width: 310, height: 112 },
      pourZone: { x: 70, y: 350, width: 270, height: 215 },
    }),
    station({
      benchTop: 1060,
      balanceX: 200,
      moles: { x: 470, width: 300, height: 135 },
      atoms: { x: 30, y: 1100, width: 740, height: 160 },
      atomsFontSize: 32,
      controls: { x: 470, y: 812, width: 310, height: 110 },
      pourZone: { x: 70, y: 830, width: 270, height: 210 },
    }),
  ],
};

export const LAYOUTS: Record<Orientation, Record<ScaleMode, SceneLayout>> = {
  landscape: { single: LANDSCAPE, compare: LANDSCAPE_COMPARE },
  portrait: { single: PORTRAIT, compare: PORTRAIT_COMPARE },
};

export function isInside(point: Point, box: Box): boolean {
  return (
    point.x >= box.x && point.x <= box.x + box.width && point.y >= box.y && point.y <= box.y + box.height
  );
}

/** Where each jar stands on the shelf: center of its base, and its width. */
export interface JarSlot {
  x: number;
  baseY: number;
  width: number;
}

export function jarSlots(count: number, shelf: SceneLayout['shelf']): JarSlot[] {
  const perRow = Math.ceil(count / shelf.rows.length);
  const slot = shelf.width / perRow;
  const width = Math.min(shelf.jarWidth, slot * 0.9);
  return Array.from({ length: count }, (_, i) => ({
    x: shelf.x + slot * ((i % perRow) + 0.5),
    baseY: shelf.rows[Math.floor(i / perRow)],
    width,
  }));
}

/** A held jar's position (its center) and tilt in degrees, clockwise. */
export interface Pose {
  x: number;
  y: number;
  angle: number;
}

/** How far a pouring jar tips. */
export const POUR_ANGLE = 115;
/** The jar's mouth, measured from its center, before scaling (the jar is drawn 100 × 160). */
const MOUTH_FROM_CENTER = 50;

/** Where the stream of powder starts while pouring onto a station. */
export function pourMouth(station: StationLayout, mouthHeight: number): Point {
  return { x: station.balanceX, y: station.benchTop - mouthHeight };
}

/** The tipped jar's pose, placed so its mouth sits above the weigh boat. */
export function pourPose(station: StationLayout, mouthHeight: number, jarWidth: number): Pose {
  const mouth = pourMouth(station, mouthHeight);
  const reach = MOUTH_FROM_CENTER * (jarWidth / 100);
  const radians = (POUR_ANGLE * Math.PI) / 180;
  return {
    x: mouth.x - reach * Math.sin(radians),
    y: mouth.y + reach * Math.cos(radians),
    angle: POUR_ANGLE,
  };
}
