# Mole Scale

A web app that helps high school chemistry students understand the mole **conceptually**. Students pour an element onto a virtual lab balance and watch three readouts move together: **grams**, **moles**, and **number of atoms**. Used on school iPads (Safari, added to the home screen) and on a classroom projector.

The long-term maintainer is a chemistry teacher, not a developer. Explain every change in plain language, and keep the code simple.

The original spec is in `BUILD PROMPT/BUILD_PROMPT.md`, with the teacher's layout sketch in `BUILD PROMPT/molebench.jpg`. The guides for people are `README.md`, `SETUP.md` (one-time setup, school IT) and `MAINTAINING.md` (the teacher's guide).

## Chemistry rules (do not change without the teacher's approval)

A wrong number teaches students something false. Correct chemistry comes first.

- moles = grams ÷ molar mass. atoms = moles × Avogadro's number.
- Avogadro's number is **6.022 × 10²³**, defined once as `AVOGADRO_NUMBER` in `src/config.ts`.
- The particle unit is always "atoms".
- Mass is stored as a **whole number of hundredths of a gram** (centigrams). Everything else is derived from it. The balance reads to 0.01 g and holds at most 500.00 g.
- All chemistry math uses **exact fractions** (`src/chemistry/fraction.ts`), not floating point. Halves round up (9.995 → 10.0).
- Atoms are calculated from the **exact** moles, not the rounded moles on screen (12.30 g of carbon → 1.02 mol → 6.17 × 10²³ atoms, not 6.14).
- **Moles readout:** 3 significant figures, plain decimal (`0.385`, `1.00`, `16.6`). Empty scale → `0 mol`.
- **Atoms readout:** written out in full, 3 significant figures then zeros, commas every three digits (`617,000,000,000,000,000,000,000 atoms`). Beneath it, smaller, scientific notation with a real superscript (`6.17 × 10²³ atoms`). Empty → `0 atoms`. Never use JavaScript's built-in number-to-text for these values. Must fit 26 digits (500 g of carbon).
- The whole-mole milestone pulse follows the **displayed** moles value (12.01 g of carbon shows 1.00 mol, so it pulses there; sulfur pulses at 32.05 g because that already shows 1.00 mol).
- The approved molar masses of the original ten elements are locked by a test (`APPROVED_MOLAR_MASS` in `src/chemistry/chemistry.test.ts`) so a typo can't be published. Changing one needs the teacher's approval; then update `elements.json`, that test, and the table in `README.md` together.

## Design rules

- Realistic lab bench, not cartoonish. No mascots, bright game colors, bouncy animations, confetti or sounds.
- Pouring runs at a **constant rate** (`POUR_RATE_GRAMS_PER_SECOND`), with no acceleration. It's driven by `requestAnimationFrame` and elapsed time.
- **One element per scale.** Switching asks first, then empties the boat.
- The pile in the weigh boat uses the **same size scale for every element**. Equal masses look the same.
- Every drag action is also possible by tapping (+ / − buttons on each scale). + adds the selected jar's element, or more of what's in the boat. Holding a button repeats steadily.
- Dragging and pouring live in `src/components/useJarDrag.ts`. A press that doesn't move is a tap (selects the jar).
- The scene is drawn in SVG. Supports light and dark mode, landscape and portrait, iPad 10.2-inch and up, with no page scrolling.
- **No student data, ever.** No accounts, analytics, tracking, or network calls at runtime. Only localStorage (try/catch-guarded) to remember that the intro card was dismissed.

## File map

| Path | What it is | Teacher edits directly? |
| --- | --- | --- |
| `src/data/elements.json` | The element shelf. Adding an entry adds a jar; the shelf rebalances its rows. Keep it to 12 elements or fewer (beyond that, jars drop below 44 pt in portrait Compare). | **Yes** |
| `src/content/text.json` | Every word shown on screen, plus what VoiceOver says. `{placeholders}` are filled in by the app. | **Yes** |
| `src/config.ts` | Pour rate, balance capacity, tap step sizes, Avogadro's number. Sanity-checked by tests. | **Yes** (pour rate) |
| `src/chemistry/` | Pure conversion and formatting functions plus their tests. No React. | No |
| `src/components/` | The scene is one SVG (`LabScene.tsx`) made of Shelf, Jar, Station (Balance, ReadoutMoles, ReadoutAtoms, Wire) and PourStream. HTML on top of it: ScaleControls (+ / − / Empty), CompareToggle, IntroCard and HelpButton, SwitchDialog. Positions for landscape and portrait, with one scale or two (Compare), live in `layout.ts`; the pile-size rule in `pile.ts`; grain textures in `grains.ts`. | No |
| `src/state/` | App state in a `useReducer` (`labState.ts`): per scale the element and mass, plus selected jar and the pending "switch element?" question. All mass rules (0 to 500 g, one element per scale, Compare adding/removing the second scale) live in the reducer and are tested there. `pour.ts` turns elapsed time into grams poured. `milestone.ts` decides when the whole-mole pulse fires (not on Empty or element switch). `introStorage.ts` is the only use of storage. | No |
| `.github/workflows/publish.yml` | On every push to `main`: test, build, publish to GitHub Pages. Failed tests stop the publish. | No |
| `.githooks/pre-commit` | Runs the tests before each local commit. | No |

Other files: `src/serviceWorker.ts` registers offline support (no auto-reload: a new version is used on the next launch). `public/icon.svg` is the app icon source; the PNG sizes (152, 167, 180, 192, 512) in `public/` were rendered from it and must be re-rendered if it changes. The PWA manifest is configured in `vite.config.ts`.

## Accessibility

- Jars are SVG buttons with names like "Sulfur, 32.06 grams per mole" and `aria-pressed` when selected.
- The drawn station (balance, readouts, wires) is hidden from screen readers. Instead each scale has one visually hidden sentence (`src/components/scaleSummary.ts`, worded in `text.json` under `accessibility`), and a polite live region announces it once values settle (not every frame, not while pouring).
- Reduce Motion replaces the particle stream and wire pulses with fades; readouts still update live.
- All UI text meets WCAG AA in light and dark mode. Recheck contrast when changing colors in `src/styles.css`.

The live app is at https://gerardforbes.github.io/mole-scale/. The Vite `base` in `vite.config.ts` must match the repository name.

## Commands

- `npm install`: set up (also turns on the pre-commit test hook)
- `npm run dev`: run locally
- `npm test`: run the tests
- `npm run build`: type-check and build into `dist/`
- `npm run preview`: serve the built app (with offline support) at http://localhost:4173/mole-scale/

Publishing needs **both** `npm test` and `npm run build` to pass. A JSON typo in `elements.json` fails both; a typo in `text.json` fails the build (TypeScript checks it).

## Checking visual changes

Tests cover the chemistry and the rules, not the look. After any visual or layout change, build and preview the app and look at it at iPad sizes in light and dark mode, with Compare off and on: 1080 × 740 and 810 × 1010 (10.2-inch iPad in Safari), and 1366 × 950 and 1024 × 1270 (13-inch). Check that nothing scrolls or overlaps, every button is at least 44 × 44 pt, and the longest values fit (500 g of carbon = 26-digit atoms; 0.01 g of gold = `0.0000508 mol`). Don't add browser-testing libraries to the project for this; use a temporary folder.

**Always test dragging with real touch input, not only a mouse.** On touch screens the browser ties the finger to the element it first touched (implicit pointer capture), which a mouse never does. A drag that works with a mouse can fail completely on an iPad. In Chrome, simulate a finger with the DevTools protocol (`Input.dispatchTouchEvent` in a touch-enabled browser context).

## Workflow rules

- Run `npm test` before every commit. The pre-commit hook does this automatically.
- Keep changes small. Build one thing at a time.
- Explain changes in plain language for a non-developer.
- Update `MAINTAINING.md` whenever anything it describes changes (file names, steps, error messages, limits).
- Don't add features, settings, or libraries that aren't in the spec. Suggest them instead.
- If anything about the chemistry is unclear, ask. Never guess.

## Future ideas (not yet approved; do not build or add hooks for them)

- Compounds and molecules
- Challenge or quiz mode
- Teacher dashboard
