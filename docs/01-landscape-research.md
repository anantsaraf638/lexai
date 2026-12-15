# Where LexAI Fits: India's Access-to-Justice Gap

**Landscape research · August 2026**
Prepared for the LexAI problem statement. Every figure below is attributed; sources are listed at the end.

---

## 1. The problem is not a shortage of law. It is a shortage of *knowing*.

India does not lack statutes. It has a Consumer Protection Act that lets you file online for free, an RTI Act that fines officials ₹250 a day for stonewalling you, a Motor Vehicles Act that pays ₹5 lakh on a no-fault basis, a criminal procedure code that makes FIR registration mandatory, and a domestic violence law that requires a first hearing within three days.

What it lacks is any mechanism that tells an ordinary person **which of these applies to them, and by when**.

### The scale

| Fact | Figure | Source |
|---|---|---|
| Cases pending in district and taluka courts | **5,09,34,126** (1.13 cr civil + 3.97 cr criminal) | NJDG |
| Pending more than 5 years | ~1.32 crore (17% at 5–10 yrs, 9% over 10 yrs) | NJDG |
| Judges per million population | **15** — against a recommended 50 | India Justice Report 2025 |
| State spend per person per year on the judiciary | **₹182** | India Justice Report 2025 |
| …of which, on legal aid | **₹6** | India Justice Report 2025 |
| Paralegal volunteers | **3 per lakh** — down **38%** in five years | India Justice Report 2025 |
| Population eligible for free legal aid | **>80%** — the widest entitlement in the world | ThePrint / NALSA |
| Share of the population that has ever received legal aid | **~1.15%** (≈1.5 crore people since 1995) | ThePrint / NALSA |
| Litigants' annual loss in wages and business from attending hearings | **>₹50,000 crore/year**; ₹1,746 per case per day; **0.48% of GDP** | DAKSH Access to Justice Survey |

Read those last two rows together. **India built the world's most generous legal-aid entitlement and roughly 99% of the people entitled to it have never used it.** That is not a funding problem or a court-capacity problem. It is a *discovery and navigation* problem — and discovery and navigation is exactly what software is good at.

### Where the money actually goes

DAKSH surveyed 9,000 litigants across 300 district courts in 24 states. Two-thirds of civil cases in district courts concern land and property. Most litigants earned under ₹3 lakh a year. The dominant cost was not lawyer fees — it was **showing up**: lost wages and lost business, at ₹1,746 per case per day, for hearings that are routinely adjourned.

The implication for product design is sharp: **every avoidable trip to a court, station or office is real money out of a poor household's pocket.** A tool that replaces one wasted trip with one correct trip has already paid for itself.

---

## 2. What already exists — and precisely where each one stops

### Government

| Service | What it does | Where it stops |
|---|---|---|
| **Tele-Law** (Dept. of Justice) | Free pre-litigation advice via 2.5 lakh Common Service Centres in 776 districts, in 22 scheduled languages. **1.12 crore advices delivered as of 31 Jan 2026.** Toll-free 14454. | Requires you to *reach a CSC during working hours*, and to already suspect you have a legal problem. Human-panel-lawyer bound: throughput is capped by lawyer-hours, not demand. |
| **NALSA / DLSAs** | Free representation for >80% of the population; Lok Adalats; legal aid clinics. | 14,159 clinics for ~6 lakh villages — one per 42 villages. Average 11 days from application to lawyer assignment against a 7-day norm. Awareness, not eligibility, is the binding constraint. |
| **e-Daakhil / e-Jagriti** | Free online consumer filing; no fee up to ₹5 lakh. | Assumes you have already concluded you are a consumer with a maintainable complaint, know your commission, and can draft a complaint and affidavit. |
| **cybercrime.gov.in + 1930** | Financial-fraud reporting that has held back **₹8,600+ crore across 24 lakh complaints** (as of Mar 2026). | Purely a reporting pipe. Tells you nothing about your RBI zero-liability rights, the 3-working-day clock, or the Ombudsman route after. |
| **cms.rbi.org.in / 14448** | RBI Ombudsman filing, free. | Maintainability rules are unforgiving and just got harder — see §3. |
| **SUVAS, SUPACE, LegRAA, e-Sakshya, ASR-SHRUTI** (e-Courts Phase III, ₹7,210 cr) | Judgment translation into 18 languages, precedent retrieval, dictation, digital evidence. | **All of it points inward, at judges and courts.** None of it is addressed to the person with the problem. |
| **Su-Sahayak** (Supreme Court chatbot, circular 11 May 2026) | Case status, cause lists, orders, e-services, FAQs. | Explicitly cannot "provide legal advice", is scoped to *Supreme Court procedure only*, and helps you only if you already have a case number. |

### Private legal tech

A survey of India's legal-tech ecosystem in 2026 maps roughly nine categories. Sorted by who they actually serve:

- **Lawyers and enterprises** (the overwhelming majority): SpotDraft, SimpliContract, jhana.ai, Indian Kanoon Prism, Casemine, IDfy, Redacto.
- **Startups and SMEs**: Vakilsearch, RegisterKaro.
- **Investors and developers**: LegalPay, FightRight, The Land Bankers.
- **Citizens — but narrow verticals**: PreSolv360 (ODR), Insurance Samadhan (rejected insurance claims), Yellow (wills), LegalKart (marketplace; its consumer product is traffic challans), Lawyered.

**The pattern is unmistakable.** Where money is in the room — contracts, compliance, incorporation, litigation finance — India has excellent legal tech. Where a person is in the room with an unpaid salary and no idea what a Section 45 authority is, they get a **lawyer marketplace**: a lead-generation form that converts a legal problem into a paid consultation. That is a business model, not an access-to-justice solution, and it fails precisely the population that cannot pay.

---

## 3. The gap, stated precisely

> **Nobody serves the moment between "something unjust happened to me" and "I have decided to pursue a specific remedy."**

That moment has four questions in it, and no Indian service answers all four:

1. **What kind of legal problem is this?** (Is my landlord locking me out a police matter or a civil one? Both, actually.)
2. **What does the law give me?** (That a deposit is held in trust; that a defect need not be intentional; that silence for 30 days is a refusal.)
3. **Where do I go, with what papers?** (Rent Authority or civil court? District Commission where *I* live, not where the seller is.)
4. **How long do I have?** — the question nobody knows to ask, and the one that ends most claims.

### Why question 4 is the wedge

Limitation periods are the silent killer of Indian claims, and they are wildly uneven. From the ten LexAI categories:

| Situation | You have |
|---|---|
| Unauthorised bank debit — to keep **zero liability** | **3 working days** |
| RTI first appeal | **30 days** |
| POSH complaint to the Internal Committee | **3 months** |
| Motor accident claim petition (s.166(3)) | **6 months** |
| Forcible eviction — possession suit (Specific Relief Act s.6) | **6 months** |
| RBI Ombudsman under RB-IOS **2026** | **90 days** (was one year until 30 June 2026) |
| Consumer complaint (CPA s.69) | **2 years** |
| Unpaid wages (Code on Wages s.45) | **3 years** |

A person who waits four days to report a UPI fraud, or seven months to file a motor claim, has not lost on the merits. They have lost because **no one told them a clock was running.** A countdown is trivially computable from two inputs — a category and a date — and it is the single highest-value output a system like this can produce.

### And the law itself moves

Two of the ten categories changed underneath users within the last nine months:

- **21 November 2025** — the four labour codes came into force nationally, replacing the wage, industrial relations, social security and OSH statutes that every existing guide, blog and PDF still describes.
- **1 July 2026** — RB-IOS **2026** replaced RB-IOS 2021. Compensation rose (₹20L→₹30L, ₹1L→₹3L) but the filing window **collapsed from one year to 90 days**.

Every static legal FAQ in India is, as of this writing, giving wrong deadlines on banking complaints and wrong statutes on employment. This is the argument for a *versioned, cited, reviewable* knowledge base over any generated-once content — and it is the strongest single line in the pitch.

---

## 4. The regulatory reality — what LexAI may and may not do

This is not a footnote; it determines the product.

- **The Advocates Act 1961 reserves the practice of law to enrolled advocates.** Anything that reads as representation, or as advice tailored to be relied on in place of a lawyer's, is exposed.
- **BCI Rule 36** bars advocates from soliciting or advertising, directly or indirectly. In 2024 the government confirmed State Bar Councils had been directed to issue cease-and-desist notices to online platforms facilitating this. Any lawyer-marketplace monetisation is therefore *regulatorily fragile*, which is a second reason not to build one.
- **The Supreme Court's Draft AI Regulations, 2026 (29 July 2026)** set the tone for the whole sector: AI is advisory only; every AI-generated citation must be independently verified; human accountability cannot be delegated to an algorithm; systems must be evaluated for bias across caste, religion, language, disability and region. The regulations were drafted after courts invalidated decisions that relied on **fabricated AI-generated precedents**.

**What this means for LexAI, concretely:**

| Do | Don't |
|---|---|
| State the law and print the provision | Say "you will win" |
| Show a computed deadline with its statutory basis | Represent anyone before any forum |
| Generate a notice the *user* signs in their own name | Sign or send on their behalf |
| Link every citation to India Code / the official portal | Cite a case or section that isn't shown to the user |
| Route to DLSA / Tele-Law for representation | Take a referral fee from a lawyer |
| Label output "legal information, not legal advice" — visibly, always | Bury the disclaimer |

The design constraint is a feature. **A tool that shows its work is more useful to a person with no lawyer than one that sounds confident**, and it is the only version of this that survives contact with a regulator.

---

## 5. Recommended wedge

The problem statement left the primary user open. Recommendation, with reasoning:

**Build the citizen-facing product; seed adoption through frontline intermediaries.**

- **Build for the citizen** because the intermediary-only product is a smaller, slower business and because the interface constraints of a citizen product (plain language, Hindi first, a deadline you cannot miss) make the intermediary product for free. The reverse is not true.
- **Distribute through intermediaries** because that is where the users physically are: 2.5 lakh CSCs already run Tele-Law across 776 districts, DLSAs have paralegal volunteers in every district, and NGOs and panchayat-level workers already field exactly these ten kinds of question. A CSC operator handling 30 queries a day is worth 30 individual downloads.

**Sequence the categories by winnability, not by frequency.** The first three to go deep on:

1. **Consumer** — highest success rate (documents decide it), free filing, no lawyer needed, resolution in months. Produces demonstrable wins fastest.
2. **Cyber fraud** — the sharpest deadline in the entire system (3 working days) and therefore the clearest, most defensible value from a countdown. Highest emotional urgency.
3. **Labour / unpaid wages** — enormous volume, no court fee, a specialist authority, and a statute so new that essentially all existing online guidance is wrong.

Property and family matters are the highest-volume and highest-stakes categories, but they are also the slowest to resolve and the hardest to be accurate about across states. Keep them in the product — a person in that situation still needs to know where to go — but do not build the proof of impact on them.

---

## Sources

- [NJDG — National Judicial Data Grid](https://njdg.ecourts.gov.in/)
- [India Justice Report 2025 (summary)](https://www.drishtiias.com/daily-updates/daily-news-analysis/india-justice-report-2025)
- [Tele-Law scheme figures, PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2227725&reg=3&lang=1)
- [NALSA reach and legal-aid spending, ThePrint](https://theprint.in/opinion/nalsa-was-supposed-to-be-indias-beacon-for-legal-aid-but-its-stuck-in-a-systemic-rut/807587/)
- [DAKSH Access to Justice Survey](https://www.dakshindia.org/access-to-justice-survey/)
- [Consumer commission pecuniary jurisdiction, PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1786342&reg=48&lang=2)
- [Cyber fraud recoveries — ₹8,600 crore, News on AIR](https://www.newsonair.gov.in/govt-saves-over-%e2%82%b98600-crore-in-cyber-fraud-cases-mos-home-affairs-b-sanjay-kumar/)
- [RB-IOS 2026 — what changed on 1 July](https://candourlegal.com/rbi-integrated-ombudsman-scheme-2026-banks-nbfc-customers/)
- [RBI Ombudsman FAQs](https://www.rbi.org.in/commonperson/english/scripts/FAQs.aspx?Id=3407)
- [Four labour codes in force 21 Nov 2025 — EY alert](https://www.ey.com/content/dam/ey-unified-site/ey-com/en-in/alerts-hub/2025/11/new-labour-codes-implemented-across-the-country-effective-21-november-2025.pdf)
- [MV Act 2019 provisions effective 1 Apr 2022 — LiveLaw](https://www.livelaw.in/amp/know-the-law/new-motor-vehicles-act-provisions-effective-from-april-1-limitation-for-mact-claims-removal-of-2nd-schedule-more-195450)
- [AI and access to justice — PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2226283&reg=3&lang=1)
- [Supreme Court Draft AI Regulations, 2026](https://lawarticle.in/supreme-court-draft-ai-regulations-2026/)
- [Su-Sahayak, the Supreme Court's chatbot](https://www.bharatlaw.ai/post/supreme-court-ai-chatbot-india-what-su-sahay-means-for-access-to-justice-lawyers-and-the-future-o)
- [Regulation of online legal services, PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2043470&reg=3&lang=2)
- [Mapping India's legal-tech ecosystem, 2026](https://harshithviswanath.substack.com/p/mapping-indias-legaltech-ecosystem)
- [BNSS s.173 — Zero FIR and e-FIR](https://blog.ebcwebstore.com/zero-fir-e-fir-bnss-section-173/)
- [RTI time limits](https://righttoinformation.wiki/guide/applicant/time-limit-under-rti)
- [Internet in India Report 2024 — IAMAI/Kantar, via IBEF](https://www.ibef.org/news/india-s-internet-users-to-exceed-900-million-in-2025-driven-by-indic-languages)
