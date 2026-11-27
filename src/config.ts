// Settings a teacher may want to adjust.
// After changing a value here, save the file. The app republishes in about 2 minutes.

/** How fast a tilted jar pours, in grams per second. Constant: no speeding up. */
export const POUR_RATE_GRAMS_PER_SECOND = 2.0;

/** The most the balance can hold, in grams. Pouring stops here and the balance shows "Max". */
export const BALANCE_CAPACITY_GRAMS = 500.0;

/** The sizes of the + and − buttons, in grams. */
export const TAP_STEPS_GRAMS = [0.01, 0.1, 1, 10];

/** Avogadro's number: how many atoms are in one mole. Used everywhere in the app. */
export const AVOGADRO_NUMBER = 6.022e23;
