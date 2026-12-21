# LexAI

Legal information for everyday disputes in India: which laws may apply, the dates to watch, the papers to gather, draft letters and applications for a lawyer to review, cost and settlement arithmetic, a question-and-answer rehearsal, and routes to free legal aid. Ten dispute categories; the interface in eight languages.

**LexAI gives legal information, not legal advice.** It does not estimate anyone's chance of winning, and every letter or application it writes is labelled "Draft for review — not legal advice or a final legal filing."

---

## Running it

The app is `index.html` plus the `fonts/` folder. There is no build step, no server-side code, no database and no AI model. It makes no network requests while it runs, and nothing a person types leaves their browser tab.

**Recommended:** `npm start`, then open http://localhost:3000. This needs Node but no packages.

**Without Node:** use VS Code's *Live Server* extension (right-click `index.html` → **Open with Live Server**), or open `index.html` directly from disk. Keep `fonts/` next to it; without that folder the page falls back to system fonts.

---

## What's in here

```
index.html        the whole application
fonts/            the web fonts it uses (SIL Open Font License, see fonts/LICENSE.txt)
server.js         a small static server for local use (npm start)
vercel.json       tells Vercel to serve plain static files, not run server.js
.vercelignore     limits a deployment to index.html, fonts/ and vercel.json
tests/            the Playwright test suite
docs/             landscape research and the solution design document
deck/             the pitch deck and the script that generates it (out of date)
screenshots/      reference shots, and where the tests write theirs
```

---

## Running the tests

You need Node 20 or later, because Playwright requires it. Then, once:

```bash
npm install
npx playwright install chromium
```

Then:

```bash
npm test              # everything, in order
```

Or one at a time:

| Command | What it checks |
| --- | --- |
| `npm run test:tabs` | the consent box, all 10 categories × 7 tabs render with no leftovers or console errors, and no chance-of-winning figure appears |
| `npm run test:papers` | the paper checklist and every document generator; each draft starts with the review label |
| `npm run test:money` | the cost table, the settlement comparison (two amounts side by side, no verdict), deadlines, the voice-input consent |
| `npm run test:help` | numbers to call, the legal-aid check and application, checks on a lawyer, the court decisions and their sources, no overflow at 360 px, no outside requests |
| `npm run test:languages` | all 8 languages render in their own script and font, the language banner, a Bengali case end to end |
| `npm run test:law` | specific legal corrections stay corrected |
| `npm run test:contrast` | WCAG contrast on every tab and on the policy pages |
| `npm run test:calendar` | the .ics files parse, no line over 75 octets |
| `npm run test:regressions` | dates are right in IST, UTC and US time; keywords match whole words only |
| `npm run test:release` | the release checks: the draft label on every export, a source and check date on every result, the hand-off to a lawyer for urgent matters, the policy pages (with a reminder while who runs LexAI is blank), erasing, the 1 January 2027 rule switch, no odds anywhere, no outside requests |

Tests write their screenshots into `screenshots/`.

`npm run deck` regenerates the pptx. It is **out of date**: it still describes a success estimate and a moot-court verdict that the app no longer gives.

---

## How the code is laid out

`index.html` is one file in a deliberate order. Search for these markers:

| Marker | What it is |
| --- | --- |
| `LexAI · tokens` | the CSS custom properties |
| `const LANGS` | the language registry: script, locale, voice tag, document language |
| `const UI` | every interface string, as `L(english, hindi)` pairs |
| `const SRC` | every source: name, jurisdiction, version, link, and the date it was last checked |
| `const CATS` | the ten categories: rights, laws, flags, steps, practice rounds |
| `const LATER` | rule versions that take effect on a later date (1 January 2027) |
| `const PAPERS` | the papers, and the generators for the ones LexAI can draft |
| `const MS` | milestones, costs, and whether the category is about money |
| `const HELP` | legal-aid guidance and the court decisions per category |
| `const TR` | the interface strings for the other six languages |
| `const DRAFT`, `function asDraft` | the review label every export carries, and the sources added at its end |
| `function handoffOf` | when LexAI tells the reader to speak to a lawyer first |
| `function aidVerdict` | the legal-aid eligibility check |
| `function renderPage` | the privacy, terms, contact and sources pages |
| `panelRights` … `panelHelp` | one function per tab |
| `══ boot` | render, language switching, and the wiring |

### Three things worth knowing before you change anything

**Nothing states the law without a source.** There is no AI model in the app. Every legal statement is a data record that cites an entry in `SRC`, and the page prints that source with its jurisdiction, version and the date it was last checked. If you add a claim, add it as a record with a source, not as prose.

**Some outputs are deliberately absent.** LexAI does not estimate a chance of winning, rate a case as strong or weak, or say whether a settlement offer is fair, because there is no reviewed method behind any of these. The tests fail if one comes back.

**A language is data, not code.** `T(o)` resolves `o[lang]` and falls back to English, so a language pack can be partial and the page still works. To add a language: add a row to `LANGS`, add a `TR.xx = {…}` block, and add its font files to `fonts/` with an `@font-face` rule. Nothing in the renderer changes.

`LANGS[].doc` records which language the generated documents come out in. English and Hindi are complete. The other six translate the interface; the legal text, the court decisions and the drafts stay in English, and the page tells the reader so, in their own language, when they switch. The privacy, terms, contact and sources pages are in English and Hindi only.

---

## Privacy and data

- What a person types is held in memory in their browser tab. Nothing is saved (no cookies, no local storage), nothing is sent to a server or an AI provider, and nothing is used to train a model. Refreshing or closing the tab, or pressing **Erase everything**, removes it.
- Names, the other side's name and the place are optional. Without them the drafts keep blanks to fill by hand.
- Voice input stays off until the person agrees. If they use it, their browser (Chrome, for example) may send the audio to its maker's servers to turn it into text. LexAI never receives it.
- The host sees ordinary request data, such as IP addresses.

The page's own wording is at `#privacy`, `#terms`, `#contact` and `#sources`.

---

## Boundaries this app keeps

These are load-bearing. Please don't quietly remove them.

- **Legal information, not legal advice**, stated in the consent box, the top bar and the foot of every panel.
- **Every result shows its source**, with jurisdiction, version and the date it was last checked, so a reader can check it without trusting the app.
- **Every export is a draft for review**: the label is the first line of every letter, application and bundle, and the sources follow at the end.
- **Urgent matters go to a person first**: danger, police or a criminal case, court papers or a near deadline, a child, family violence, scams, and high-value matters show a hand-off to a lawyer or legal aid, with the numbers to call.
- **No lawyer is named, ranked or recommended**, and no referral fee is taken.
- **The settlement comparison never prices** protection, a home, a police complaint or an RTI request, and never says whether an offer is fair.
- **Legal-aid income limits are shown per State with their source**, and the page tells the reader to confirm with the office, because limits change.

---

## Before public use

The code cannot do these:

- Publish who runs LexAI and a grievance contact: fill in `OPERATOR` near the top of the script in `index.html`. Until then the contact page says "Not published yet" and `npm run test:release` prints a reminder.
- Get a written review from an advocate and from an Indian technology and privacy lawyer. Whether a workflow crosses into legal practice is fact-specific (Advocates Act 1961, sections 29 and 33). Record each finished review in `REVIEWS`, just below `OPERATOR`; the contact page lists it.
- If LexAI ever charges, add a refund policy and check the rules for selling online. Vercel's free Hobby plan is for non-commercial use only.

---

## Currency

Each source carries the date it was last checked (19 and 20 December 2026 for this version), and every result shows it. The page warns when the oldest check is more than 90 days old. Rules already announced for 1 January 2027 (banking, cyber fraud and consumer complaints) switch by the date the reader enters. Re-check the sources before relying on anything here.
