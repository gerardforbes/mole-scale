# Mole Scale — Build Prompt

## Part 1: Project context and scope

You are building **Mole Scale**, a web app that helps high school chemistry students understand the mole *conceptually*. You'll work with me milestone by milestone. I am not a professional developer, and the app will be maintained long-term by a chemistry teacher who is not a developer either. Explain decisions in plain language and keep the codebase simple.

**The problem.** Students can follow mole conversion steps but don't understand what a mole *is*. The difficulty is conceptual, not arithmetic. They memorize steps and fall apart when a problem is worded differently.

**The solution.** A realistic virtual lab bench. Students pour an element from a reagent jar onto a digital balance, and three readouts update together in real time: **grams**, **moles**, and **number of atoms**. Seeing all three move together, with the conversions shown on the lines connecting them, builds intuition for what a mole is.

**Users.** High school students on school-issued iPads in Safari, plus the teacher demonstrating on a classroom projector.

**In scope for v1:**

- Explore mode only: a free-play virtual lab.
- 10 elements (no compounds).
- Live grams, moles, and atoms readouts with visible conversion steps.
- Teaching aids: conversion wires, whole-mole milestones, a comparison scale, an intro card.
- An installable, offline-capable web app (PWA) for iPad.
- Automatic publishing to GitHub Pages, plus guides for a non-developer maintainer.

**Out of scope for v1 (do not build, and do not add hooks or placeholders for them):** compounds and molecules, challenge or quiz modes, teacher dashboard, student accounts, logins, analytics, or any data collection. The app must collect no student data of any kind.

## Part 2: Chemistry rules

Correct chemistry is the top priority. A wrong value teaches students something false. Put all chemistry math in one pure TypeScript module (`src/chemistry/`) with no UI code, fully covered by automated tests.

**Elements.** Store in one plain file, `src/data/elements.json`, that a teacher can edit on github.com. Each entry has: symbol, name, molar mass (g/mol), display color, and a short texture description used for the visuals. The app reads the shelf from this file, so adding an element to the file adds a jar.

| Symbol | Name | Molar mass (g/mol) | Appearance |
| --- | --- | --- | --- |
| C | Carbon | 12.011 | Black powder |
| Mg | Magnesium | 24.305 | Silvery-white turnings |
| Al | Aluminum | 26.982 | Silver-gray powder |
| S | Sulfur | 32.06 | Bright yellow powder |
| Ca | Calcium | 40.078 | Dull gray-white granules |
| Fe | Iron | 55.845 | Dark gray filings |
| Cu | Copper | 63.546 | Reddish-orange powder |
| Zn | Zinc | 65.38 | Bluish-gray powder |
| Ag | Silver | 107.87 | Bright silver granules |
| Au | Gold | 196.97 | Gold granules |

**Conversions.**

- moles = grams ÷ molar mass
- atoms = moles × 6.022 × 10²³
- Use 6.022 × 10²³ for Avogadro's number everywhere, defined once as a named constant.
- The particle unit is always "atoms" in v1.

**Balance precision.** The balance reads to 0.01 g, like a school lab balance. Capacity is 500.00 g. At capacity the pour stops and the balance shows a clear "Max" indicator.

**Moles readout.** Always 3 significant figures in plain decimal form, for example `0.385 mol`, `1.00 mol`, `16.6 mol`. Show `0 mol` when the scale is empty.

**Atoms readout (the most important display).**

- Written out in full, never only in scientific notation. The length of the number is the point: it makes the size of a mole felt.
- Exactly 3 significant figures, then zeros as placeholders, grouped in threes with commas. Example: 12.30 g of carbon is 1.02 mol, which is `617,000,000,000,000,000,000,000 atoms`.
- Directly beneath it, in smaller text, the same value in scientific notation: `6.17 × 10²³ atoms`. Use a real superscript, not `e23` or `^23`.
- Show `0 atoms` when the scale is empty.
- Build the full-length string from the mantissa and exponent as text. Never rely on JavaScript's default number-to-string conversion for these values, since it switches to `e` notation and can introduce float artifacts.
- The layout must fit the largest possible value (500 g of carbon is about 2.51 × 10²⁵, a 26-digit number) without overflowing.

**Required tests** (in `src/chemistry/`): grams-to-moles and moles-to-atoms for every element; rounding to 3 significant figures, including values that round up across a digit boundary (9.995 → 10.0); full-length formatting and comma grouping; scientific notation formatting; zero, the smallest step (0.01 g), and the 500 g maximum; and a check that every element in `elements.json` has a positive molar mass and a valid color.

## Part 3: Interaction and UX

The layout follows a hand-drawn sketch from the teacher. A long lab bench runs across the screen. The shelf of jars sits on the left. The balance sits to the right of center with a moles box beside it. A long atoms box sits below the bench. Lines ("wires") connect the balance to the moles box and to the atoms box.

**The shelf.** One jar per element. Each jar's label looks like a periodic table tile: large symbol, element name, molar mass. The contents are visible through the glass in the element's color and texture.

**Pouring (primary interaction).**

- The student drags a jar off the shelf. While it's held over the weigh boat, it tilts and pours a visible stream of particles at a **constant rate**. No acceleration.
- Default rate: 2.00 g per second, defined as one named constant so the teacher can tune it.
- While pouring, all three readouts update continuously and smoothly.
- Releasing the jar stops the pour instantly and the jar animates back to its shelf spot.
- A jar released anywhere other than over the boat just returns to the shelf.
- The pile in the weigh boat grows with mass, using the same scale for every element, so equal masses look the same size. Do not imply realistic volumes.

**Tap fallback (required, for precision and accessibility).** Tapping a jar selects it. Selection shows + and − buttons near the balance in steps of 0.01 g, 0.1 g, 1 g, and 10 g. Holding a button repeats at a steady rate. Every action available by dragging must also be possible by tapping.

**One element per scale.** If a different element is poured onto a scale that already holds material, first show a short confirmation ("Empty the boat and switch to Zinc?"), then empty it and start fresh. An **Empty** button clears the boat at any time. Mass can never go below 0.00 g.

**Conversion wires.** The wire from the balance to the moles box carries a live label, `÷ 32.06 g/mol`, that changes to match the element on the scale. The wire from the moles box to the atoms box carries `× 6.022 × 10²³`. While material is pouring, a subtle pulse travels along the wires in the direction of conversion. When the scale is empty and no element is selected, the labels show `÷ molar mass` and `× 6.022 × 10²³`.

**Whole-mole milestones.** When the moles value crosses a whole number (1.00, 2.00, 3.00…) in either direction, the moles box gives one brief pulse and highlight. It's a calm cue, not a celebration: no confetti, no sound.

**Comparison scale (toggle).** A "Compare" toggle adds a second balance with its own moles box, atoms box, and wires, laid out alongside the first. Each scale works independently and holds its own element. The key use case: 1.00 mol of carbon on one scale and 1.00 mol of gold on the other shows identical atom counts with very different masses. Turning compare off removes the second scale and its contents.

**Intro card.** On first launch, show a dismissible card titled "What's a mole?" with a short explanation based on the dozen analogy. A dozen eggs and a dozen bowling balls are both 12 things but weigh very different amounts. A mole is just a much bigger count: 6.022 × 10²³ things. Keep it under 80 words, with a "Start exploring" button. A small help (?) button reopens it any time. Remember dismissal on that device using try/catch-guarded localStorage.

**Teacher-editable text.** Put all user-facing words (intro card, button labels, confirmations) in one file, `src/content/text.json`, so the teacher can reword them on github.com without touching code.

**Layout.**

- Landscape is the primary layout: shelf, bench, balance, and readouts arranged as in the sketch.
- Portrait stacks top to bottom: shelf, balance with moles box, atoms box.
- With Compare on in portrait, the two scales stack vertically and the shelf stays at the top.
- Everything must fit on screen without page scrolling on any iPad from the 10.2-inch model up, in both orientations.

## Part 4: Visual design

The look is a **clean, realistic lab bench**: real enough to feel like a chemistry lab, simple enough that nothing distracts from the numbers. High school students find cartoonish visuals off-putting, so avoid mascots, bright game-like colors, bouncy animations, and rounded toy shapes.

- **Bench and background:** neutral, low-contrast surfaces (lab-bench gray or slate, soft wall color) so the jars, pile, and readouts stand out.
- **Jars:** glass reagent bottles with lids. The label is a clean white tile with the element symbol large and bold, the name below, and the molar mass at the bottom.
- **Balance:** a recognizable digital lab balance with a weigh boat on the pan and a dark LCD-style display showing grams.
- **Readout boxes:** look like instrument displays connected to the balance by the wires. Numbers use a clear, highly legible font with tabular (fixed-width) digits so values don't jitter while changing.
- **Readability:** the three main numbers must be readable from the back of a classroom on a projector. The atoms number is the visual hero of the screen.
- **Particles:** the pouring stream and the pile use each element's color with slight variation in shade and size so they read as a real powder or granules, not flat dots.
- **Motion:** smooth and calm. Use transitions under 300 ms for UI changes. Pouring runs at the display's frame rate.
- **Rendering:** draw the scene in SVG so it stays crisp at any size and on projectors.
- **Light and dark:** support both, following the iPad's system setting. The lab scene can stay mostly the same in each; panels, text, and readouts must keep strong contrast in both.
- **App icon:** a simple balance with a small pile, on a solid background. Provide all icon sizes iPad needs for the home screen.

## Part 5: Architecture, iPad, and accessibility

**Stack.** React with TypeScript, built with Vite. Vitest for tests. `vite-plugin-pwa` for offline support and installability. No backend, no database, no server code, and no external network calls at runtime. The whole app is static files. Keep dependencies to the minimum; prefer a few lines of code over a new library. Use current stable versions that have been released for at least a few weeks.

**Suggested structure:**

- `src/chemistry/` — pure conversion and formatting functions plus their tests. No React imports.
- `src/data/elements.json` — the element list (teacher-editable).
- `src/content/text.json` — all user-facing words (teacher-editable).
- `src/components/` — Shelf, Jar, Balance, ReadoutMoles, ReadoutAtoms, Wire, IntroCard, CompareToggle.
- `src/state/` — app state in a `useReducer`: per scale, the element and mass; plus selected jar, compare on/off, intro seen.
- `src/config.ts` — tunable constants: pour rate, balance capacity, tap step sizes, Avogadro's number.

The pour loop uses `requestAnimationFrame` and adds mass based on elapsed time, so the pour rate stays exactly constant even if the iPad drops frames. Store mass internally in hundredths of a gram (an integer) to avoid floating-point drift, and derive everything else from it.

**Hosting and deployment.** A GitHub repository with a GitHub Actions workflow that, on every push to `main`, runs the tests, builds the app, and publishes it to GitHub Pages. If the tests fail, nothing is published, so a broken change can never reach students. Configure Vite's base path for the repository name.

**iPad Safari requirements.**

- Use Pointer Events for drag and tap so finger, Apple Pencil, and mouse all work.
- Set `touch-action: none` on the jars and the lab scene so dragging never scrolls or zooms the page. Do not disable pinch-zoom for the whole page.
- Disable the long-press text selection and callout menu (`-webkit-user-select: none`, `-webkit-touch-callout: none`) on interactive elements.
- Touch targets at least 44 × 44 points.
- Respect safe areas (`viewport-fit=cover` with `env(safe-area-inset-*)` padding).
- Handle rotation mid-pour without losing state.
- Smooth on older school iPads (A12-class chips): no heavy filters or blur effects; cap the number of particles drawn at once.

**PWA ("Add to Home Screen").** Web app manifest with `display: standalone`, the app name, theme color, and icons. Include the Apple-specific meta tags and `apple-touch-icon` so it launches full-screen from the iPad home screen. A service worker caches everything so the app works fully offline after the first visit. When a new version is published, the app updates itself on the next launch; it never shows a confusing update prompt mid-lesson.

**Accessibility.**

- Every jar is a real button with an accessible name ("Sulfur, 32.06 grams per mole").
- VoiceOver reads the element on each scale and all three readouts. Use a polite live region that announces values when pouring stops, not on every frame.
- Everything is possible through the tap fallback, so no action requires dragging.
- Color never carries meaning alone. Every jar has its symbol, and the milestone pulse also changes the box's border.
- When the iPad's Reduce Motion setting is on, replace the pouring stream and wire pulses with simple fades. Readouts still update live.
- Text meets WCAG AA contrast in light and dark mode.
- UI text (not the scene) scales with the system text size where practical.

## Part 6: Testing and documentation

**Testing.** The chemistry tests listed in Part 2 are required and must pass before every commit. Also add a small number of component tests for the riskiest behavior: mass never goes below zero or above capacity, switching elements empties the scale, and the milestone fires when crossing a whole mole. Don't pursue test coverage for its own sake. Tests exist to stop a future change from silently teaching a wrong number.

**Documentation.** The maintainer is a chemistry teacher, not a developer. Write all three documents for that reader: plain language, numbered steps, no jargon without a one-line explanation, and "what you should see" after each step.

**`SETUP.md`** (one-time setup, done together once):

1. Creating the GitHub repository and pushing the code to it.
2. Turning on GitHub Pages (source: GitHub Actions) and finding the app's link.
3. Confirming the first automatic publish worked, and what a failed publish looks like.
4. Adding the app to an iPad home screen (Safari → Share → Add to Home Screen).
5. What to ask school IT if they manage iPads centrally: allowing the site, and optionally pushing the home screen icon to every student iPad.

**`MAINTAINING.md`** (ongoing, written for the teacher):

1. How publishing works: save a change on github.com, wait about 2 minutes, refresh the app.
2. Editing an element or adding a new one in `elements.json`, with a copy-paste example entry.
3. Rewording any on-screen text in `text.json`.
4. Changing the pour rate in `config.ts`.
5. Checking whether a publish succeeded (the Actions tab: green check versus red X) and what to do if it's red.
6. Undoing a bad change using GitHub's history.
7. Using Claude Code for bigger changes, with 3 example requests, such as "Add compounds to the shelf, following CLAUDE.md."

**`CLAUDE.md`** (context for every future Claude Code session) must include:

- The app's purpose: conceptual understanding of the mole for high school students.
- The chemistry rules from Part 2 (sig figs, full-length atoms readout, Avogadro's number, integer hundredths of a gram) and the instruction that they must not change without the teacher's approval.
- The design rules: realistic not cartoonish, constant pour rate, one element per scale, pile scale identical for every element, no student data collection ever.
- The file map from Part 5, and which files the teacher edits directly.
- Workflow rules: run tests before committing, keep changes small, explain changes in plain language, update `MAINTAINING.md` when anything it describes changes.
- The future ideas list (compounds, challenge mode, teacher dashboard), marked as not yet approved.

Also write a short `README.md` with what the app is, the live link, and pointers to the three documents above.

## Part 7: Milestones and working rules

**Working rules.**

- Build one milestone at a time. At the end of each, stop and give me: a plain-language summary of what changed, the iPad checklist for that milestone, and anything you need from me. Wait for my go-ahead before starting the next.
- If something in this spec is ambiguous or seems wrong, ask before building. Don't guess on chemistry.
- Don't add features, settings, or libraries that aren't in this spec. Suggest them instead.
- Run the tests before every commit. Commit at the end of each milestone with a clear message.
- When I need to do something myself (logging in to GitHub, approving a permission, testing on an iPad), give me exact step-by-step instructions.

**Milestone 1: Foundation and publishing.** Project setup, the chemistry module with all Part 2 tests passing, `elements.json`, `text.json`, `config.ts`, a first draft of `CLAUDE.md`, the GitHub Actions workflow, and a placeholder page live on GitHub Pages. Walk me through creating the repo and turning on Pages.

- [ ] The app's link opens on an iPad in Safari.
- [ ] The Actions tab on GitHub shows a green check.

**Milestone 2: The lab scene (static).** Bench, shelf with all 10 jars, balance, moles box, atoms box, and wires, laid out like the sketch. Readouts show fixed sample values. Landscape and portrait layouts, light and dark mode.

- [ ] All 10 jars show the correct symbol, name, and molar mass.
- [ ] Rotating the iPad switches cleanly between layouts with no page scrolling.
- [ ] On a projector, the three numbers are readable from the back of the room.

**Milestone 3: Pouring.** Drag-to-pour at a constant rate, the particle stream and growing pile, live readouts, release and return, the tap fallback with + / − buttons, the Empty button, the switch-element confirmation, and the 500 g maximum.

- [ ] Pouring feels smooth, and the page never scrolls or zooms while dragging.
- [ ] 12.01 g of carbon shows 1.00 mol and 602,000,000,000,000,000,000,000 atoms.
- [ ] Using only the + / − buttons, you can reach exactly 32.06 g of sulfur.
- [ ] Switching elements asks first, then empties the boat.

**Milestone 4: Teaching aids.** Live wire labels and pulses, whole-mole milestone pulses, the intro card, and the help button.

- [ ] The wire label changes to the correct molar mass for each element.
- [ ] The moles box pulses at 1.00 and 2.00 mol, pouring in and removing.
- [ ] The intro card shows on first launch only and reopens from the help button.

**Milestone 5: Comparison scale.** The Compare toggle and the second, independent scale in both orientations.

- [ ] 1.00 mol of carbon and 1.00 mol of gold side by side show the same atom count and different masses.
- [ ] Turning Compare off removes the second scale cleanly.

**Milestone 6: iPad app polish and accessibility.** PWA manifest, icons, offline service worker, silent auto-update, VoiceOver support, Reduce Motion, contrast checks, and performance on older iPads.

- [ ] Add to Home Screen gives an app icon that opens full-screen.
- [ ] With Wi-Fi off, the app still opens and works fully.
- [ ] With VoiceOver on, you can select a jar, add mass with the buttons, and hear all three readouts.
- [ ] With Reduce Motion on, pouring shows no particle stream but readouts still update.

**Milestone 7: Documentation and handoff.** Final `README.md`, `SETUP.md`, `MAINTAINING.md`, and `CLAUDE.md`, checked against the finished app.

- [ ] The teacher follows MAINTAINING.md alone to change one element's color and one line of intro text, and sees both changes live.
- [ ] The teacher undoes one of those changes using the steps in MAINTAINING.md.
