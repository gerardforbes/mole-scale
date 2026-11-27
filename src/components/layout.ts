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
    },
  ],
};

const PORTRAIT: SceneLayout = {
  width: 800,
  height: 1100,
  benchTop: 780,
  shelf: { x: 30, width: 740, rows: [250, 450], boards: [250, 450], jarWidth: 104 },
  stations: [
    {
      balanceX: 230,
      moles: { x: 500, y: 640, width: 270, height: 140 },
      atoms: { x: 30, y: 850, width: 740, height: 180 },
      atomsFontSize: 34,
      gramsWire: [
        { x: 345, y: 742 },
        { x: 500, y: 742 },
      ],
      gramsLabel: { x: 423, y: 742 },
      atomsWire: [
        { x: 635, y: 780 },
        { x: 635, y: 850 },
      ],
      atomsLabel: { x: 635, y: 815 },
    },
  ],
};

export const LAYOUTS: Record<Orientation, SceneLayout> = {
  landscape: LANDSCAPE,
  portrait: PORTRAIT,
};
