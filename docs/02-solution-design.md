# LexAI — Solution Design

**v1.0 · August 2026**
Covers what the system does, how it is built, how it is kept correct, and what it must never do.

> **Status, 21 December 2026.** This document describes the August 2026 design. The app has changed since, and where this text disagrees with the app, the app and the README are right:
>
> - **No chance-of-success estimate.** The estimate in 2.4 and the formula in 5.3 were removed: no reviewed method, source or advocate review stood behind the base rates. The app now says it does not estimate a chance of winning, and the tests fail if a percentage chance or "strong case" wording comes back.
> - **No settlement verdict.** The comparison in 2.4 now shows the two amounts, the difference, the offer as a share of the claim and LexAI's own estimate of the cost of carrying on, with questions to ask. It no longer says whether an offer is good.
> - **No moot-court verdict.** The verdict bands in 5.4 were removed. The practice shows which of the four things each answer mentioned, and says it cannot judge whether an answer is right.
> - **Every draft is labelled.** Each generated letter, application and bundle starts with "Draft for review — not legal advice or a final legal filing." and ends with its sources.
> - **Every result shows its source**, with jurisdiction, version and the date it was last checked. The single "checked August 2026" date is gone.
> - **Urgent matters go to a person first.** Danger, police or a criminal case, court papers or a near deadline, a child, family violence, scams and high-value matters show a hand-off to a lawyer or legal aid.
> - **Legal-aid income limits are shown per State, with their source** (2.7 says they are not hardcoded).
> - **Privacy, terms, contact and sources pages**, a consent box before use, optional names, and an erase button.
> - **There is no AI model in the app.** The category is chosen by the person, flags come from keyword rules, and everything else is deterministic.

---

## 1. The design thesis

Most "AI legal assistant" projects fail for the same reason: they let a language model be the **source of the law**. It then invents a section number, and the first time a user is embarrassed in front of an officer, the product is dead. The Supreme Court's Draft AI Regulations 2026 exist because courts have already had to invalidate decisions built on fabricated AI-generated precedents.

LexAI inverts the responsibility:

> **The model never states the law. A reviewed knowledge base states the law. The model decides which entry applies and explains it in the user's language.**

Everything below follows from that one sentence. It is also the answer to the two questions a judge or investor will ask first — *"how do you stop it hallucinating?"* and *"what stops a lawyer suing you?"*

| Layer | Who is responsible | Can it be wrong? |
|---|---|---|
| Statutory text, section numbers, deadlines, forums | **Reviewed knowledge base**, versioned in git, each entry signed off and dated | Only if a human reviewer erred — and it is then fixable in one place, for everyone, instantly |
| Which entry applies to *this* description | Classifier (model) + deterministic keyword rules | Yes — mitigated by showing the user the category and letting them correct it |
| Wording of the explanation | Model, constrained to the entry's content | Yes — mitigated by printing the provision verbatim beside the explanation |
| Severity, limitation countdown, success estimate | **Pure arithmetic** over named inputs | No — it is auditable, and the inputs are displayed |

---

## 2. What the user gets

Ten capabilities, in the order they are needed.

### 2.1 Rights analysis
User picks a category and describes the situation in everyday language — typed, or **spoken**: a microphone on the intake box and on the moot-court answer field runs speech recognition in Hindi or English. 488 million of India's internet users are rural, and typing a legal description in a second language is the real barrier to entry. Output:
- **Rights** — 5 plain-language entitlements, each traceable to a provision.
- **The law that applies** — 4 named provisions, each with the Act, section, a faithful summary, and a **link to India Code or the official portal** so the user (or their lawyer) can verify it.
- **Severity** — Standard / Time-bound / Urgent.
- **Limitation period** — days remaining, the statutory basis, and what happens if it has lapsed.
- **Specific to your situation** — flags fired by what the user actually wrote.

### 2.2 Papers and documents
A checklist of every paper this specific case actually needs — six to eight per category, each marked **essential** or **helps**, each with one line on what it proves and one line on where to obtain it. The user ticks what they hold; a readiness meter shows how much of the essential set is in hand, and that count feeds the success estimate.

For anything missing, LexAI writes **the application that obtains it** — addressed, worded, cited and ready to sign. Seven skeletons cover all ten categories:

| Skeleton | Obtains |
|---|---|
| RTI application (s.6) | Police, revenue, RTO and government-employer records — including the offending vehicle's insurer, and a government spouse's salary in a maintenance case |
| Request for records | Bank statements, hospital case papers, service records, job cards, builder ledgers |
| FIR copy (BNSS s.173(2)) | The free copy the station owes you, plus the IO's name |
| Certified copy | Sale deeds, mutation entries, encumbrance certificates, death certificates, marriage records |
| Affidavit | The sworn statement e-Daakhil and BNSS s.175(3) both require |
| Itemised statement | Dues tables, expense sheets, stridhan lists, transaction tables, day-count sheets |
| Internal complaint | Grievance officers, nodal officers, Protection Officers, tehsildars, SHOs |

One button writes every missing application at once as a single bundle. **This is the half of the problem no existing service touches**: knowing you need a Detailed Accident Report is useless if you do not know it is the police's job, whom to address, or what to cite.

One rule the generators follow strictly: the user's own account of the facts is carried into the document **in the words they typed**, never machine-translated. Those words become their sworn version of events.

### 2.3 Legal notice drafting
A complete, structured Indian legal notice: numbered paragraphs, facts with dates and amounts, the breached provisions cited by name, a 15-day demand, the consequence naming the actual forum, signature block, and an enclosures line. Copy or download. Plus a **recommended mode of service** — because registered post with A.D. is the difference between a notice that proves service and one that is disputed.

### 2.4 Action plan
Five ordered steps. Each names the **office**, the **documents to carry**, and the **realistic timeline**. Followed by an estimated **chance of a favourable outcome**, with every factor that produced the number listed and signed (`+9`, `−25`) so it can be argued with. Then two things nobody else tells them:

**What this path actually costs.** Official fees, papers and postage, and — the part that dominates — the trips. DAKSH puts the average loss at ₹1,746 per case per day, and the user can replace that with their own day-rate and watch the total move. Beside it, what they can avoid paying entirely: Lok Adalat, e-Daakhil, the Wage Authority, the RBI Ombudsman, DLSA representation. For this population "what will this cost me" is a larger barrier than "what does the law say".

**Should you take the offer?** At the first hearing the other side offers 40%. Nobody has ever laid out the comparison for the person deciding:

```
your claim × your estimated chance of success        ₹36,540
less what getting there costs you                  −  ₹5,588
────────────────────────────────────────────────────────────
worth of continuing, net, in 3–12 months            ₹30,952
```

against the offer on the table, with a verdict of *at or above* / *close* / *well below* and what to do about it. It is arithmetic, shown in full, not advice — and at ₹1,746 a day in lost earnings, sometimes accepting genuinely **is** the right answer.

The calculator refuses to run on cases that are not about a sum of money — RTI, family and police matters — and says why: a protection order, possession of your home, a registered FIR or the information you asked for cannot be converted into a figure and traded away.

### 2.5 Deadlines
Every date the case turns on, computed from the day it happened: when the reply was due, when the notice period expires, when the Ombudsman window opens *and closes*, when limitation runs out. Dates fixed by statute are marked as such and cannot be moved; the rest are the pace that keeps the user ahead of them. Recording the day the notice was actually posted recomputes everything downstream, and the rail carries a permanent **next due** card.

**One button exports the lot as a real `.ics` file** — every milestone as an all-day event with an alarm two days before, RFC 5545 folded, verified to parse in both languages. That is the difference between a countdown someone reads once and a deadline that interrupts them. Claims die from silence far more often than from refusal.

### 2.6 Moot court simulator
Opposing counsel opens with the objection that is actually raised in that forum — *"the complainant is not a consumer"*, *"this person was never our employee"*, *"the OTP went to the complainant's own phone"*. The user answers in their own words. Each answer is scored on four axes, the bench asks a follow-up, and the round closes with an indicative verdict and what to fix.

**Why this is the feature that matters:** the failure mode in Indian forums is not usually a bad case — it is a good case, badly told, by someone hearing the counter-argument for the first time while standing in front of the officer. Rehearsal is the cheapest possible intervention.

### 2.7 Getting help — free representation, and how to check a lawyer
The user's real question after reading their rights is *"so who do I call?"* This panel answers it without naming a single lawyer.

- **Free representation.** Section 12 of the Legal Services Authorities Act 1987 is rendered as a checklist of its own clauses (a)–(g), plus the income test at (h). Ticking any standing clause returns *entitled, regardless of income* — because only clause (h) is means-tested, and a woman or a child qualifies whatever they earn. The panel then generates a complete application to the District Legal Services Authority, quoting the clause the user ticked, with the case facts already filled in.
- **The income ceiling is deliberately not hardcoded.** The Act's own figures — ₹9,000 a year, ₹12,000 for the Supreme Court — are the 1987 floors and no authority applies them. The SCLSC currently works to ₹5,00,000; every State Authority prescribes its own. LexAI therefore renders the ceiling as a field the user fills from their own State, shows both reference points with a *checked August 2026* date and links to the official sources, and — when the user is above the ceiling they entered — refuses to close the door, pointing instead at Lok Adalat, front-office advice and Tele-Law, none of which are means-tested.
- **Do you actually need a lawyer?** Two columns per category: what this person can genuinely run themselves, and the exact point at which a lawyer starts earning their fee. For RTI the honest answer is *nobody needs one*. For a motor accident claim it is *register it yourself, but get help on quantum — the gap is frequently in lakhs*.
- **How to check the one you engage.** Enrolment number and State Bar Council; the Certificate of Practice under the BCI Certificate and Place of Practice (Verification) Rules 2015; the AIBE for anyone enrolled after 2010. The panel states plainly that **no national portal exists** for looking a lawyer up by name — only State Bar Council rolls, unevenly. Fee norms cite BCI Rule 20 (an advocate may not take a share of what you win). Vakalatnama: read the compromise clause, never sign it blank, it can be withdrawn. And touts, with Section 36 of the Legal Practitioners Act 1879 — one of the three provisions of that Act still in force — which lets a court publish a list of proven touts and bar them from the precincts.
- **How courts have actually decided cases like yours.** Two to three reported judgments per category — 28 distinct judgments — each with its citation, its **decision date** (not the reporter year, which differs for eleven of them), the holding, and one line on what it gives this particular user. Where a judgment has been narrowed, superseded or is commonly miscited, that is printed alongside rather than omitted.

### 2.8 Eight languages, and an honest line about what each one covers
**English and हिंदी are complete.** Interface *and* generated content — notices, applications, the moot court, the case law commentary — switch together. Not a translation layer bolted on: every content record is authored as a pair, and the Devanagari typeface, notice formatting and legal register switch with it.

**मराठी · বাংলা · ગુજરાતી · தமிழ் · తెలుగు · ಕನ್ನಡ cover the interface.** Every string a person needs in order to navigate, understand what LexAI is doing and decide what to do next — 231 interface strings plus all ten category names — is translated. The statutory text, the reported judgments and the documents LexAI generates stay in English.

**That last sentence is a design decision, not a gap we are hiding.** Two reasons, and the app states both in the reader's own language the moment they switch:

1. **English is what the forum accepts.** Under Article 348 of the Constitution the authoritative language of the High Courts and of central legislation is English unless the Governor has authorised otherwise. The paper that gets filed is more useful in English than in a language the registry may return it for.
2. **A fluent mistranslation of a limitation period is more dangerous than English somebody can carry to a person who reads it.** The Hindi in this product was authored in statutory register — परिसीमा, अनुतोष, प्रत्यर्थी — and reviewed. We are not going to generate legal Tamil at that standard by volume and call it verified.

So the banner under the top bar says, in Tamil, what stays English and why, and points at Tele-Law's 22-language line. `LANGS[].doc` records the choice per language; when a language's legal corpus is authored and reviewed, that one field flips and the documents follow.

**The architecture makes a language data, not code.** `T(o)` resolves `o[lang]` and falls back to English for anything a pack leaves out — so a partial pack degrades one string at a time and never breaks a page. Typography follows the *script*, not the language: Hindi and Marathi share Devanagari and therefore a face, and the Anek superfamily is drawn as one system across all seven scripts, so switching language changes the script without changing the page's voice. Dates use the language's own locale (Bengali renders ১০ জুল, ২০২৬), and the speech recogniser gets the matching BCP-47 tag, so voice input works in all eight.

### 2.9 Ten categories
Tenant & Rental · Consumer · RTI · Labour & Employment · Cyber Crime & Online Fraud · Property · Road Accidents & Motor Claims · Family & Domestic · Banking & Financial · Police Complaints & FIRs.

Together the eight languages reach roughly seven in ten Indians in their first language; the ten categories cover the disputes that reach ordinary people most often.

---

## 3. The knowledge base

The knowledge base *is* the product. Everything else is an interface to it.

### 3.1 Schema (one record per category)

```
category
├─ meta          id, title, subtitle, governing statutes, reviewer, reviewed_on
├─ limitation    days, label, statutory_basis, counts_from
├─ rights[]      5 × plain-language entitlement
├─ laws[]        4 × { act, section, faithful_summary, source_url }
├─ flags[]       keyword trigger → extra guidance, severity bump,
│                and optionally a *limitation override*
├─ papers[]      6–8 × { name, essential, what_it_proves, where_to_get,
│                  generator{kind, addressee, subject, ask, legal_basis} }
├─ steps[]       5 × { action, why, forum, documents, realistic_timeline }
├─ milestones[]  4–5 × { name, why, day_offset, anchor(incident|notice),
│                  fixed_by_statute }
├─ cost          { official_fee, fee_note, papers, trips, months_lo, months_hi,
│                  free_alternatives[] }
├─ is_money      whether a settlement can meaningfully be priced at all
├─ notice        subject line + operative demand
├─ delivery[]    modes of service, one marked recommended
├─ helplines[]   national numbers that actually answer
├─ odds          base rate + an honest note on what drives outcomes
└─ moot          opening + 3 × { objection, expected_elements, model_answer,
                 bench_question }
```

Every field exists in `{en, hi}`.

### 3.2 Sourcing and review

1. **Primary text only.** India Code, RBI, the Department of Justice, PIB, official portals. Never a blog, never a model's memory.
2. **Faithful summary, not paraphrase.** Each `laws[].faithful_summary` tracks the operative words of the provision closely enough that a lawyer reading it against the bare Act finds no daylight.
3. **Human sign-off.** Each record carries a reviewer and a review date. Nothing ships unreviewed.
4. **Source link on every citation, in the UI.** Not in a footnote — on the card, next to the section number. If we cannot link it, we do not claim it.

### 3.3 Keeping it current — the flags problem

This is the part most projects skip and it is where the real defensibility is.

Two of the ten categories changed within nine months:

- **21 Nov 2025** — the four labour codes came into force, superseding the statutes every existing guide still cites.
- **1 Jul 2026** — RB-IOS 2026 replaced RB-IOS 2021: compensation up (₹20L→₹30L, ₹1L→₹3L), **filing window down from one year to 90 days**.

Two more surfaced during the fact-check of this very build, and neither is a statutory amendment — which is the point:

- **RBI's revised directions on unauthorised electronic transactions** apply to transactions from **1 January 2027**, shortening the reporting window to five calendar days. Ship the current three-working-day rule without a date qualifier and the app is wrong within four months.
- **Motor Vehicles Act s.166(3)** is still on the statute book, but by an interim order of **7 November 2025** in *Bhagirathi Dash v. Union of India* the Supreme Court has directed that no Tribunal or High Court dismiss a claim as time-barred under it while the challenge is pending. A system that reads only the bare Act would tell a grieving family their claim is dead when it is not.

So the system needs a **statute watch** that is wider than statutes: a scheduled job monitoring India Code, the Gazette, PIB, RBI notifications **and Supreme Court interim orders** touching the specific instruments each record depends on, opening a review ticket the moment one moves. A record whose review date is older than its policy window is flagged stale in the UI rather than silently served.

**The pitch line:** *every static legal FAQ in India is currently quoting a one-year RBI deadline that expired on 30 June 2026. A versioned knowledge base is not a nice-to-have; it is the only correct way to do this.*

---

## 4. Architecture

```
                  ┌──────────────────────────────────────────┐
   user's words → │ 1  INTAKE                                │
                  │    category + free text + date + amount  │
                  │    + evidence checklist                  │
                  └────────────────┬─────────────────────────┘
                                   ▼
                  ┌──────────────────────────────────────────┐
                  │ 2  ROUTER                                │
                  │    · deterministic keyword flags (always)│
                  │    · LLM classifier (production) —       │
                  │      suggests category, never content    │
                  │    · user can always override            │
                  └────────────────┬─────────────────────────┘
                                   ▼
                  ┌──────────────────────────────────────────┐
                  │ 3  KNOWLEDGE BASE  (reviewed, versioned) │
                  │    record + fired flags + overrides      │
                  └────────────────┬─────────────────────────┘
                                   ▼
        ┌──────────────┬───────────┴────────┬──────────────────┐
        ▼              ▼                    ▼                  ▼
  4a COMPUTE     4b NOTICE            4c PLAN            4d MOOT
  severity       template fill        steps + odds       objections,
  limitation     (no free            (arithmetic,        scoring,
  clock          generation)          shown)             verdict
        └──────────────┴────────┬───────────┴──────────────────┘
                                ▼
                  ┌──────────────────────────────────────────┐
                  │ 5  PRESENT   en / hi · citations visible │
                  │    · "legal information, not advice"     │
                  └──────────────────────────────────────────┘
```

**What is deterministic (and therefore cannot hallucinate):** flags, severity, the limitation clock, every milestone date and the calendar file built from them, the cost table, the settlement arithmetic, the odds, the notice skeleton, every generated application, the moot scoring, every section number and every deadline.

**What a model does in production:** category suggestion when the user is unsure; rewriting the reviewed explanation at the user's reading level; translating *user-supplied* facts into the notice; and free-form moot-court dialogue beyond the scripted rounds — each constrained to the retrieved record and each with the provision printed alongside.

### 4.1 The prototype vs. production

The prototype in this deliverable is a **single self-contained page with zero network calls**. That is a deliberate demo choice, not a limitation of the design:

- it proves the knowledge base and the computation layer, which is where the value and the risk both live;
- it runs on an unreliable venue Wi-Fi, on a phone, offline;
- and it makes the honest point that **most of this product does not need an LLM at all** — which is exactly why it can be trusted.

Production adds the classifier, the explainer, Bhashini for languages beyond Hindi, and a thin backend for the statute watch and analytics. It does not move the law out of the knowledge base.

---

## 5. How the numbers are computed

Nothing here is a black box. Each is a formula over displayed inputs.

### 5.1 Limitation clock
```
days_left = limitation_days − (today − incident_date)
```
where `limitation_days` comes from the record, **unless a flag overrides it**. Overrides are the interesting part:

- *Tenant* defaults to 3 years (Limitation Act, Art. 113 — recovery of deposit). But if the description contains "lock", "locked out", "threw out" or their Hindi equivalents, it becomes **180 days** under Specific Relief Act s.6, because the remedy itself has changed.
- *Labour* defaults to 3 years (Code on Wages s.45). Words like "harass" or "उत्पीड़न" surface a parallel **90-day** POSH clock — measured from the last incident, not the first.

A user who describes a lockout and sees "3 years" has been actively misled. The override is not a nicety; it is the correctness requirement.

### 5.2 Severity
`max(category_base, any_fired_flag_severity)`, then escalated to **Urgent** if under 25% of the limitation window remains or it has lapsed. Three levels only — Standard, Time-bound, Urgent — because a five-point scale invites false precision.

### 5.3 Estimated chance of a favourable outcome
> **Removed in December 2026.** Kept here only as a record. Do not rebuild it without a reviewed method, sources and advocate review; see the status note at the top.

```
score = category_base_rate
      + 9   written agreement / bill / receipt
      + 8   bank or UPI record of payment
      + 7   written messages or email with the other party
      + 6   an earlier written complaint, with proof
      + 4   a witness
      + up to 12  essential papers actually in hand (pro-rata)
      − 10  no documentary evidence indicated
      − 25  outside the limitation period
      − 6   under 25% of the window left
      − 4   incident date not recorded
  → clamped to 12–92
```
Base rates encode how each forum actually behaves: motor claims **74** (liability is insured and the tribunal exists to compensate), consumer **70** (documents decide it), cyber fraud **47** (recovery is a function of hours, not merits).

Two rules make this defensible rather than decorative:
1. **Every contributing factor is printed with its sign.** The user can see that ticking "I have the receipt" moved them nine points.
2. **It is never expressed as a promise.** It is bounded at 92, labelled an estimate, and paired with a written note on what actually drives outcomes in that category.

### 5.4 Moot court scoring
> **Changed in December 2026.** The four axes remain as counts of what each answer mentioned; the verdict bands below were removed.

Each reply is scored on four independent axes:

| Axis | Detected by |
|---|---|
| **Documents cited** | any document noun, in either language |
| **Dates & timeline** | date patterns, month names, Hindi date words |
| **Legal basis named** | `section N` / `धारा N` / an Act name |
| **Answered the question** | overlap with that round's expected elements |

Replies under four words score zero on everything — so an empty answer cannot be gamed into a good verdict. The verdict is the mean of the four axes: ≥65 *"You would hold your ground"*, ≥40 *"You would be pressed hard"*, below that *"You are not ready yet"*, each with a specific instruction on what to fix.

The four axes are the same four things that actually decide a hearing before a District Commission, a wage authority, a Rent Authority or an Ombudsman. **The tool is teaching a transferable skill, not a script.**

---

## 6. Safety and refusal boundaries

### 6.1 Hard boundaries — LexAI never
- says a user will win, or gives any odds or chance of success (changed in December 2026: no estimate at all);
- cites a case or section it does not display and link;
- represents anyone, signs anything, or sends anything on a user's behalf;
- names, ranks or recommends an individual lawyer, or publishes a "win record" — see 6.4;
- takes a referral fee from a lawyer — BCI Rule 36 makes marketplace monetisation regulatorily fragile, and it corrupts the advice;
- substitutes itself for representation in matters involving liberty, custody or safety.

### 6.2 Escalation, not deflection
Where the right answer is a human, LexAI says so and routes: DLSA and NALSA on **15100**, Tele-Law on **14454**, and — where a person may be in danger — **181**, **112**, **1098**, One Stop Centres, before any paperwork.

The family & domestic category is built around this. Ask it about being afraid to go home and the first thing it returns is not a section number; it is *"if you are unsafe right now, safety comes before paperwork"*, with the numbers.

### 6.3 The disclaimer is part of the design
"Legal information, not legal advice" sits in the top bar on every screen and at the foot of every panel — not in a terms page. Alongside it: the review date, and the note that the labour codes and the RBI scheme changed recently and the user should confirm before filing.

### 6.4 Why there is no lawyer directory
The most requested feature in this category is a ranked list of lawyers with win records and best cases. LexAI does not build it, for three reasons that are worth stating rather than hiding:

1. **The data does not exist.** India publishes no outcome data linking advocates to case results. There is no denominator. Any "84% success rate" on any Indian legal platform is a number someone chose.
2. **Advertising and solicitation are barred.** BCI Rules, Part VI, Chapter II, Section IV, Rule 36 prohibits advocates from advertising or soliciting work, and the Bar Council has issued cease-and-desist notices to online platforms over exactly this.
3. **The failure mode is severe.** A person in a lock-out or a custody matter, acting on a fabricated credential, is harmed in a way a wrong statute reference does not approach.

What replaced it is in 2.7, and it is more useful: the free lawyer the user is already entitled to, an honest answer about whether they need one at all, the checks any citizen can run on the person in front of them, and the judgments a court will actually engage with.

---

## 7. Accessibility and reach

- **Language.** English and Hindi ship together; Bhashini's 22 scheduled languages are the path beyond. Tele-Law already proves the demand — its portal is translated into all 22.
- **Reading level.** Short sentences, no Latin, no "hereinafter". Legal terms are introduced with their plain meaning attached.
- **Devices.** 886 million active internet users, **55% of them rural**. The prototype is one HTML file with no network calls: it works on a low-end phone on a bad connection.
- **Voice** is the correct next input mode for this user base, not the next feature after it. Bhashini provides ASR for Indian languages.
- **Bias.** Per the Supreme Court's draft regulations, any classifier must be evaluated across caste, religion, language, disability and region — with the results published, not asserted.

---

## 8. How we know it works

| Layer | Test | Bar |
|---|---|---|
| **Citations** | Every section, deadline and monetary figure checked against India Code / the issuing authority — plus a check for pending challenges and interim orders, not just the bare Act | **100%** — a wrong section is a product-ending defect |
| **Routing** | 500 real, anonymised queries labelled by law students; measure category accuracy | ≥90% top-1, ≥98% top-2 |
| **Deadlines** | Golden-file tests over the limitation engine including every flag override | 100% |
| **Notices and applications** | Blind review by practising advocates: "would you send this?" | ≥80% *send as-is or with minor edits* |
| **Papers** | Would a filing clerk accept the bundle? Test against real counter rejections at a district commission and a wage authority | ≥90% accepted first time |
| **Moot court** | Users rehearse, then report back after the real hearing | ≥60% report the objections were the ones they actually faced |
| **Deadlines** | Golden-file tests over every milestone in every category; the `.ics` parsed by a real iCalendar library in both languages | 100% — a wrong date is worse than no date |
| **Settlement** | Advocate review of the verdict bands against real settlement decisions; confirm it refuses every non-money category | No case priced that should not be |
| **Outcome** | Longitudinal cohort: filed a complaint / met the deadline / recovered money | The only metric that matters |

Note the last row. Sessions and downloads measure nothing here. **The success metric is filings made inside the limitation period.**

---

## 9. Roadmap

**Now — prototype.** Ten reviewed categories, both languages, all four tools, zero network dependency.

**0–3 months — make it true at scale.** Advocate review of all ten records with named sign-off; the statute-watch job; the classifier with a labelled evaluation set; state-level variation for the three categories where it bites hardest (rent control, RERA, revenue procedure).

**3–9 months — meet users where they are.** Voice input via Bhashini; four more languages by volume; an intermediary console for CSC operators, DLSA paralegals and NGO workers who handle dozens of cases; document upload with OCR so a user can photograph a notice instead of describing it.

**9–18 months — close the loop.** Deadline reminders (the highest-leverage retention feature ever invented is a countdown that matters); e-Daakhil and RTI Online handoff so the plan ends in a filing rather than a to-do; anonymised outcome data — which, at volume, becomes something no one in India currently has: **a map of where ordinary claims actually die.**

---

## 10. Risks, honestly

| Risk | Severity | What we do about it |
|---|---|---|
| A cited provision is wrong or stale | **Fatal** | Reviewed KB, source links in the UI, statute watch, staleness flags |
| A user acts on general guidance where their state differs | High | State variation flagged explicitly (Model Tenancy Act, RERA, revenue procedure); route to Tele-Law |
| Regulatory challenge under the Advocates Act / BCI rules | High | Information not advice; no representation; no referral revenue; visible disclaimers |
| Classifier misroutes a serious matter | High | User-visible category with one-tap correction; safety-first routing on family and cyber before any legal content |
| Users read the odds estimate as a promise | Medium | Bounded, factor-by-factor breakdown, explicit "estimate, not a promise" |
| Nobody finds it | Medium | Distribute through CSCs, DLSAs and NGOs rather than paid acquisition |
| Monetisation pressure toward a lawyer marketplace | Medium | Rejected at design time — it is the failure mode of every Indian citizen-facing legal product to date |

---

## Appendix — provisions the prototype relies on

| Category | Core provisions |
|---|---|
| Tenant | Transfer of Property Act 1882 s.106 · Specific Relief Act 1963 s.6 · Model Tenancy Act 2021 · BNS 2023 (trespass, intimidation) |
| Consumer | Consumer Protection Act 2019 ss.2(11), 2(47), 34, 35, 69, Ch. VI |
| RTI | RTI Act 2005 ss.6, 7(1), 7(2), 7(6), 19(1), 19(3), 20 |
| Labour | Code on Wages 2019 ss.17, 45 · Industrial Relations Code 2020 · POSH Act 2013 s.9 |
| Cyber | IT Act 2000 ss.43, 66, 66C, 66D · BNS 2023 (cheating, personation) · RBI limited-liability framework |
| Property | RERA 2016 s.18 · Limitation Act 1963 Arts. 58, 65, 113 · Registration Act 1908 s.17 · Hindu Succession Act 1956 s.6 |
| Accident | Motor Vehicles Act 1988 ss.161, 164, 166, 166(3) · BNSS 2023 |
| Family | PWDVA 2005 ss.3, 12, 17 · BNSS 2023 s.144 · BNS 2023 (cruelty) |
| Banking | RB-IOS 2026 · RBI Fair Practices Code · CIC (Regulation) Act 2005 |
| Police | BNSS 2023 ss.173(1), 173(2), 173(3), 173(4), 175(3) · *Lalita Kumari v. State of U.P.* (2014) |
