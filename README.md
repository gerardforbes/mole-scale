# Mole Scale

**Open the app: https://gerardforbes.github.io/mole-scale/**

Mole Scale is a virtual lab bench that helps high school chemistry students understand what a mole *is*, not just how to convert it. Students pour an element from a reagent jar onto a digital balance and watch three readouts change together:

- **grams** on the balance;
- **moles** (grams ÷ molar mass);
- **atoms** (moles × 6.022 × 10²³), written out in full so the size of a mole can be felt.

A **Compare** switch adds a second balance. For example, put 1.00 mol of carbon beside 1.00 mol of gold: the masses are very different, but the atom counts are the same.

It is made for school iPads (it can be added to the home screen and works offline) and for demonstrating on a classroom projector. It has no logins and collects **no student data of any kind**.

## The ten elements

| Symbol | Name | Molar mass (g/mol) |
| --- | --- | --- |
| C | Carbon | 12.011 |
| Mg | Magnesium | 24.305 |
| Al | Aluminum | 26.982 |
| S | Sulfur | 32.06 |
| Ca | Calcium | 40.078 |
| Fe | Iron | 55.845 |
| Cu | Copper | 63.546 |
| Zn | Zinc | 65.38 |
| Ag | Silver | 107.87 |
| Au | Gold | 196.97 |

## Guides

- **[SETUP.md](SETUP.md):** one-time setup: GitHub, publishing, adding the app to an iPad, and what to ask school IT.
- **[MAINTAINING.md](MAINTAINING.md):** for the teacher who looks after the app: changing elements, wording, and pour rate; checking a publish; undoing a change; using Claude Code.
- **[CLAUDE.md](CLAUDE.md):** the rules and file map that Claude Code reads before making any change.

The original specification and the teacher's layout sketch are in [`BUILD PROMPT/`](BUILD%20PROMPT/).

## For developers

React + TypeScript, built with Vite, tested with Vitest. All chemistry is in `src/chemistry/` and uses exact fractions.

```sh
npm install      # also turns on the pre-commit test hook
npm run dev      # run locally
npm test         # run the tests
npm run build    # type-check and build into dist/
```

Every push to `main` runs the tests and, only if they pass, publishes to GitHub Pages (`.github/workflows/publish.yml`).
