# Looking after Mole Scale

This guide is for the teacher who looks after Mole Scale. You don't need to be a programmer. Everything here is done in a web browser on github.com. You don't need to install anything.

- **The app:** https://gerardforbes.github.io/mole-scale/
- **The project on GitHub:** https://github.com/gerardforbes/mole-scale

A few words used below:

- **Repository:** the folder on GitHub that holds all of the app's files.
- **Commit:** saving a change on GitHub. Every commit is kept in the history, so nothing is ever lost.
- **Publish:** GitHub checking your change and putting the new version of the app online.

---

## 1. How publishing works

Every time you save (commit) a change on github.com, this happens automatically:

1. GitHub runs the app's **tests**, about 130 automatic checks that the chemistry and the files are correct.
2. If every check passes, GitHub **publishes** the new version. This takes about **2 minutes**.
3. If any check fails, **nothing is published**. Students keep the last working version, so a mistake can never reach them. Section 5 shows how to spot and fix this.

**Seeing your change:**

- **In Safari:** about 2 minutes after you save, open the app and pull down to refresh.
- **On an iPad home-screen app:** open the app once (it downloads the new version quietly in the background), wait 10 seconds, close it fully (swipe it away), and open it again. The app never interrupts a lesson to update itself.

---

## 2. Changing an element or adding a new one

The jars on the shelf come from one file: `src/data/elements.json`.

**To open it for editing:** go to https://github.com/gerardforbes/mole-scale/edit/main/src/data/elements.json. Sign in if GitHub asks.

*What you should see:* a text editor showing a list like this, with one line per element:

```json
  { "symbol": "S",  "name": "Sulfur",    "molarMass": 32.06,  "color": "#e8d23a", "texture": "Bright yellow powder" },
```

What each part means:

| Part | What it is | Rules |
| --- | --- | --- |
| `symbol` | The big letters on the label | 1 or 2 letters, first one a capital, e.g. `"Ni"` |
| `name` | The name under the symbol | Any text, in quotes |
| `molarMass` | Grams per mole, shown on the label and used for every calculation | A number with **no quotes and no units**, e.g. `58.693` |
| `color` | The color of the powder | `#` followed by exactly 6 letters/digits, e.g. `"#a6a89f"`. Pick one at https://htmlcolorcodes.com and copy its "HEX" code. |
| `texture` | How the powder looks | Include one of these words to change the grain shape: `powder` (fine dots), `granules` (bigger dots), `filings` (short slivers), `turnings` (curls) |

### Change an element's color

1. Open the file using the link above.
2. Find the element's line and change only the six characters after the `#`. Keep the `#` and the quotes.
3. Click the green **Commit changes…** button (top right).
4. In the box that appears, type a short description like `Make carbon a little lighter`, leave **Commit directly to the main branch** selected, and click **Commit changes**.

*What you should see:* GitHub shows the file with your change. About 2 minutes later, the jar in the app has the new color.

### Add a new element

1. Open the file using the link above.
2. Go to the **last** element line (Gold). Add a comma at the very end of that line, right after the `}`.
3. Press Enter to start a new line and paste this example, then change it to your element:

   ```json
     { "symbol": "Ni", "name": "Nickel",    "molarMass": 58.693, "color": "#a6a89f", "texture": "Silver-gray powder" }
   ```

4. The new line must **not** end with a comma, and the file must still end with `]` on its own line.
5. Commit the change as in steps 3–4 above.

*What you should see:* about 2 minutes later, the shelf has one more jar. The jars get a little smaller to make room. **Keep the shelf to 12 elements at most**; beyond that the jars become too small to tap comfortably in portrait Compare mode.

**Removing an element:** delete its whole line. Make sure the line before the final `]` has no comma at its end.

### The ten original molar masses are locked

The molar masses of the original ten elements (C, Mg, Al, S, Ca, Fe, Cu, Zn, Ag, Au) are checked by a test. A typo like `12.11` for carbon will **stop the publish on purpose**, so a wrong value can't teach students something false. If you ever really want to change one of these values, ask Claude Code (section 7), because the test needs updating at the same time.

---

## 3. Rewording on-screen text

Every word students see is in one file: `src/content/text.json`. This includes the intro card, button labels, the "switch element?" question, and what VoiceOver reads aloud.

1. Open https://github.com/gerardforbes/mole-scale/edit/main/src/content/text.json.
2. Find the words you want to change. Change only the text **inside the quotes on the right-hand side**, for example:

   ```json
   "startButton": "Start exploring",
   ```

   Change `Start exploring`; don't touch `"startButton":`.
3. Keep anything in curly brackets exactly as it is. `{element}`, `{scale}`, `{grams}` and similar are filled in by the app, for example `{element}` becomes "Zinc".
4. If you need a double quote mark inside your text, use curly quotes (“ ”) instead of straight ones (").
5. Keep the intro card (`"body"` under `"intro"`) **under 80 words**, so it fits on the card.
6. Commit the change (click **Commit changes…**, add a short description, click **Commit changes**).

*What you should see:* about 2 minutes later, the new wording is in the app. To see the intro card, tap the **?** button in the top-right corner.

---

## 4. Changing the pour rate

How fast a tipped jar pours is set in `src/config.ts`.

1. Open https://github.com/gerardforbes/mole-scale/edit/main/src/config.ts.
2. Find this line:

   ```ts
   export const POUR_RATE_GRAMS_PER_SECOND = 2.0;
   ```

3. Change only the number, for example `1.0` for slower or `5.0` for faster. Keep the semicolon `;` at the end. Values between about `0.5` and `10` work well.
4. Commit the change.

*What you should see:* about 2 minutes later, holding a jar over the boat for one second adds the new amount.

The same file also holds the balance's maximum (500 g), the sizes of the + / − buttons, and Avogadro's number. Please don't change Avogadro's number; it is used for every atom count.

---

## 5. Checking that a publish worked

1. Go to https://github.com/gerardforbes/mole-scale/actions.
2. The top row is your most recent change, named after the description you typed.

| You see | It means |
| --- | --- |
| A yellow or brown dot, spinning | Still checking. Wait a minute. |
| A **green check ✓** | It passed and is published. Refresh the app to see it. |
| A **red X ✗** | A check failed. **Nothing was published**, and students still have the previous version. |

### If it's a red X

1. Click the row with the red X, then click **test-and-build** on the left.
2. Look for the step with a red X (usually **Run the chemistry tests** or **Build the app**) and click it to open it. Near the bottom you'll see a message. Common ones:

| Message contains | Usually means | Fix |
| --- | --- | --- |
| ``expected `,` or `]` at line 6`` | A missing or extra comma in `elements.json` | Go to that line number and check the commas: every element line ends with `,` except the last one. |
| `keeps the approved molar mass` | One of the ten original molar masses was changed | Put back the original value (see the table in `README.md`). |
| `has valid data` | A color is missing its `#`, has the wrong number of characters, or a molar mass is not a plain number | Fix that element's line. |
| `text.json(21,21): Unterminated string literal` or `',' expected` | A missing or extra quote mark `"` in `text.json`. The first number is the line. | Go to that line and check that the text is inside a pair of straight quotes, followed by a comma. |

3. Fix the file and commit again, or undo your change (section 6). A new green check means the fix is published.

You can also paste the error message into Claude Code and ask it to explain and fix it.

---

## 6. Undoing a change

GitHub keeps every version of every file, so any change can be undone.

### Undo a change to one file

1. Open the file on github.com, for example https://github.com/gerardforbes/mole-scale/blob/main/src/data/elements.json.
2. Click **History** (top right of the file, with a clock icon).

   *What you should see:* a list of every change to this file, newest first, each with the description you typed.
3. Find the change **before** the bad one. That is the version you want back. Click its title.
4. Click the **⋯** (three dots) button at the top right of the file, then **View file**.
5. Click the **Copy raw file** button (two overlapping squares) to copy the whole old version.
6. Go back to the file's edit page (the links in sections 2–4), click inside the editor, select everything (**Command + A** on a Mac, **Ctrl + A** on Windows), and paste (**Command + V** / **Ctrl + V**).
7. Commit with a description like `Undo the color change`.

*What you should see:* a green check on the Actions page, and about 2 minutes later the app is back to how it was.

### Or ask Claude Code

Ask: *"Undo my last change to elements.json."* It will find the change in the history and reverse it.

---

## 7. Using Claude Code for bigger changes

For anything bigger than a color, a word, or a new element, use **Claude Code**, an AI assistant that can safely edit the app's code. It reads the file `CLAUDE.md` in this project first, so it already knows the app's rules: correct chemistry first, realistic visuals, and no student data ever.

1. Open Claude Code in the `mole-scale` project folder.
2. Describe what you want in plain words. Mention `CLAUDE.md` for anything that changes how the app works.
3. Claude Code will explain what it plans to do, make the change, run the tests, and tell you how to check it.

Example requests:

- *"Add compounds to the shelf, starting with water and table salt, following CLAUDE.md. Ask me about anything chemistry-related before building."*
- *"Students find the jars too small on the classroom iPads in portrait. Make them bigger without breaking the layout, and show me screenshots."*
- *"Add a fourth step size of 50 g to the + and − buttons, and update MAINTAINING.md."*

Some ideas in `CLAUDE.md` (compounds, a challenge mode, a teacher dashboard) are listed as **not yet approved**. Claude Code will ask before building any of them.
