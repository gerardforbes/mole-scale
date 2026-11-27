// Where everything sits in the lab scene, for each iPad orientation.
// Units are "scene units": the whole drawing is scaled to fit the screen,
// so these numbers are relative, not pixels.

export type Orientation = 'landscape' | 'portrait';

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
  /** Center of the balance, left to right. It stands on the bench top. */
  balanceX: number;
  moles: Box;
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

export interface SceneLayout {
  /** The area that is always visible. The wall and bench extend beyond it. */
  width: number;
  height: number;
  /** Height of the bench's top surface. */
  benchTop: number;
  shelf: {
    x: number;
    width: number;
    /** The surfaces jars stand on, top row first. */
    rows: number[];
    /** Wall-mounted shelf boards to draw (the bench itself is not one). */
    boards: number[];
    jarWidth: number;
  };
  stations: StationLayout[];
}

const LANDSCAPE: SceneLayout = {
  width: 1200,
  height: 760,
  benchTop: 470,
  shelf: { x: 30, width: 470, rows: [250, 470], boards: [250], jarWidth: 84 },
  stations: [
    {
      balanceX: 620,
      moles: { x: 900, y: 335, width: 270, height: 135 },
      atoms: { x: 300, y: 545, width: 870, height: 180 },
      atomsFontSize: 40,
      gramsWire: [
        { x: 735, y: 432 },
        { x: 900, y: 432 },
      ],
      gramsLabel: { x: 818, y: 432 },
      atomsWire: [
        { x: 1035, y: 470 },
        { x: 1035, y: 545 },
      ],
      atomsLabel: { x: 1035, y: 507 },
      controls: { x: 880, y: 190, width: 310, height: 112 },
      pourZone: { x: 495, y: 40, width: 250, height: 370 },
    },
  ],
};

const PORTRAIT: SceneLayout = {
  width: 800,
  height: 1100,
  benchTop: 800,
  shelf: { x: 30, width: 740, rows: [250, 450], boards: [250, 450], jarWidth: 104 },
  stations: [
    {
      balanceX: 230,
      moles: { x: 500, y: 660, width: 270, height: 140 },
      atoms: { x: 30, y: 870, width: 740, height: 180 },
      atomsFontSize: 34,
      gramsWire: [
        { x: 345, y: 762 },
        { x: 500, y: 762 },
      ],
      gramsLabel: { x: 423, y: 762 },
      atomsWire: [
        { x: 635, y: 800 },
        { x: 635, y: 870 },
      ],
      atomsLabel: { x: 635, y: 835 },
      controls: { x: 470, y: 522, width: 310, height: 112 },
      pourZone: { x: 90, y: 470, width: 280, height: 290 },
    },
  ],
};

export const LAYOUTS: Record<Orientation, SceneLayout> = {
  landscape: LANDSCAPE,
  portrait: PORTRAIT,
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
/** How high above the bench the jar's mouth is while pouring. */
const MOUTH_HEIGHT = 240;

/** Where the stream of powder starts while pouring onto a station. */
export function pourMouth(station: StationLayout, benchTop: number): Point {
  return { x: station.balanceX, y: benchTop - MOUTH_HEIGHT };
}

/** The tipped jar's pose, placed so its mouth sits above the weigh boat. */
export function pourPose(station: StationLayout, benchTop: number, jarWidth: number): Pose {
  const mouth = pourMouth(station, benchTop);
  const reach = MOUTH_FROM_CENTER * (jarWidth / 100);
  const radians = (POUR_ANGLE * Math.PI) / 180;
  return {
    x: mouth.x - reach * Math.sin(radians),
    y: mouth.y + reach * Math.cos(radians),
    angle: POUR_ANGLE,
  };
}
