# LexAI

Legal information for everyday disputes in India — rights analysis, generated notices and applications, deadlines, cost and settlement arithmetic, a moot-court rehearsal, and free-legal-aid routing, across ten dispute categories and eight languages.

---

## Running it

**The whole app is one file: `index.html`.** No build step, no server, no dependencies, no network calls at runtime. It works offline.

**Fastest way:** double-click `index.html`, or in VS Code right-click it → *Reveal in File Explorer* → open in a browser.

**With Live Server** (nicer, gives you reload-on-save): install the *Live Server* extension, then right-click `index.html` → **Open with Live Server**.

The only thing that needs a connection is Google Fonts. Without it the app still works — it falls back to system faces.

---

## What's in here

```
index.html        the entire application — this is the deliverable
docs/             landscape research and the solution design document
tests/            the Playwright regression suite
deck/             the pitch deck and the script that generates it
screenshots/      reference shots, and where the tests write theirs
```

---

## Running the tests

You need Node 18+ once:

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
| `npm run test:tabs` | all 10 categories × 7 tabs render, no console errors |
| `npm run test:papers` | the 79-paper checklist and the document generators |
| `npm run test:money` | cost, settlement arithmetic, deadlines, voice input |
| `npm run test:help` | legal aid, lawyer checks, and the 28 cited judgments |
| `npm run test:languages` | all 8 languages, scripts, fonts, locales, overflow |
| `npm run test:law` | the statutory corrections stay corrected |
| `npm run test:contrast` | WCAG contrast across all seven tabs |
| `npm run test:calendar` | 80 .ics files parse, no line over 75 octets |
| `npm run test:regressions` | dates are right in IST, UTC and US time; keywords match whole words only |

Tests write their screenshots into `screenshots/`.

`npm run deck` regenerates the pptx — note it is **stale**: it shows four tabs and the old light theme.

---

## How the code is laid out

`index.html` is one file in a deliberate order. Search for these markers:

| Marker | What it is |
| --- | --- |
| `LexAI · tokens` | the CSS custom properties — one dark-committed palette |
| `const LANGS` | the language registry: script, locale, voice tag, document language |
| `const UI` | every interface string, as `L(english, hindi)` pairs |
| `const CATS` | the ten categories: rights, laws, flags, steps, moot rounds |
| `const PAPERS` | 79 papers, 52 of them with document generators |
| `const MS` | milestones, costs, and whether the category is about money |
| `const HELP` | legal-aid guidance and the reported judgments per category |
| `const TR` | the six interface-tier language packs |
| `panelRights` … `panelHelp` | one function per tab |
| `══ boot` | render, language switching, and the wiring |

### Two things worth knowing before you change anything

**The model never states the law.** Every legal claim in this app comes from a data record that names its provision and links its source. The limitation clock, the severity rating, the odds, the cost, the settlement verdict, the moot-court score and the calendar dates are all deterministic arithmetic over inputs the user can see. If you add a claim, add it as a record with a citation — not as prose.

**A language is data, not code.** `T(o)` resolves `o[lang]` and falls back to English, so a language pack can be partial and the page still works — it degrades one string at a time. To add a language: add a row to `LANGS`, add a `TR.xx = {…}` block, and add the font to the Google Fonts link. Nothing in the renderer changes.

`LANGS[].doc` records which language a category's *generated documents* come out in. English and Hindi are complete. The other six translate the interface; the statutory text, the judgments and the documents stay English, because that is what the office and the court accept — and the app says so, in the reader's own language, the moment they switch.

---

## Boundaries this app keeps

These are load-bearing. Please don't quietly remove them.

- **Legal information, not legal advice** — stated in the top bar and at the foot of every panel.
- **Every provision is printed and linked** so a reader can check it without trusting the app.
- **No lawyer is named, ranked or recommended**, and no referral fee is taken. India publishes no outcome data, so any "win rate" is invented; Bar Council of India rules bar advocates from advertising or soliciting work.
- **The settlement calculator refuses to price** protection orders, possession of a home, a registered FIR, or information under RTI. Those are not tradeable for a number.
- **Legal-aid income ceilings are never hardcoded** — they vary by State and year, and a wrong figure would wrongly discourage someone. The field is filled by the user, with the reference points and a "checked" date beside it.
- **Where the right answer is a person, the app says so** and routes: DLSA and NALSA on 15100, Tele-Law on 14454, and where someone may be in danger, 181 / 112 / 1098 before any paperwork.

`tests/smoke5.js` fails the build if any category ever grows ranking language or a citation that was corrected.

---

## Currency

Statutes checked against India Code, RBI and Department of Justice sources current to **August 2026**. The law moves: the four labour codes took effect 21 Nov 2025, the RBI Ombudsman scheme was replaced 1 July 2026, and revised RBI customer-liability directions take effect 1 Jan 2027. Re-check before relying on anything here.
