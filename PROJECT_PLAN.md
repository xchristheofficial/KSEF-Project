# MWATATE CROP-GUARD — KSEF 2027 Project Plan
### An Offline Intelligent System for Early Detection & Management of Crop Diseases Among Smallholder Farmers in Taita Taveta County, Kenya

**School:** Kenyatta High School Mwatate, Taita Taveta County (Coast Region)
**Category:** Computer Science / Computing (Senior School, KSEF cat. 3)
**Competitor level:** Grade 11 (Senior School)
**Target:** Sub-county → County → Coast Region → **National (Shimo La Tewa, Mombasa, 28 Mar–4 Apr 2027)**

---

## 1. Why this project (the research behind the choice)

I researched KSEF's structure, judging score sheet, and recent national winners. Three findings drive this choice:

1. **The winning theme right now is AI + agriculture + climate resilience for arid/semi-arid (ASAL) communities.** The 2026 Young Scientists Kenya overall winners (Wajir) built an AI drought-risk predictor; M-PESA Foundation Academy built AI crop-disease detection. KSEF regional computing winners are similar tech-for-agriculture projects. *(Sources: teacher.co.ke KSEF 2026 regional results; kenyanbusinessfeed.com YSK 2026.)*
2. **The 2026 national winners had a weakness you can turn into your strength:** the M-PESA team *could not get local images and used a foreign dataset*. The KSEF score sheet rewards **original, locally-collected data, clear variables, statistical analysis, and a working exhibit**. A project built on **Taita Taveta's own farmer data**, running **fully offline**, beats a copy-paste internet app.
3. **Your constraints are an advantage, not a problem.** Laptop + limited internet → an **offline-first** tool is *appropriate technology* for connectivity-poor rural Kenya. Judges (especially in Coast Region) reward solutions that work where the internet doesn't.

**Taita Taveta fit:** a semi-arid ASAL county whose economy rests on mango, cashew, banana, maize and beans — all hit hard by diseases farmers can't identify early, with few extension officers.

---

## 2. The problem statement (use this wording in your write-up)

> Smallholder farmers in Taita Taveta lose a large share of mango, cashew, banana, maize and bean harvests to diseases they cannot identify in time. Agricultural extension officers are few and rural connectivity is poor, so farmers receive late or incorrect advice. There is no offline, local-language tool that lets a farmer or student diagnose a crop disease from simple symptoms and obtain treatment guidance.

**Focus question:** *Can a probabilistic model trained on locally-collected symptom data diagnose the priority crop diseases of Taita Taveta with ≥85% accuracy, entirely offline?*

**Hypothesis:** A Naïve Bayes classifier trained on ≥80 farmer/extension-officer-validated symptom cases will diagnose the county's priority crop diseases with accuracy ≥85%, and will do so on a basic laptop/phone with no internet.

---

## 3. Objectives
1. Identify the most economically important crop diseases in Taita Taveta and their key symptoms.
2. Design & build an **offline diagnostic engine** (Naïve Bayes + transparent rule fallback) mapping symptoms → disease → treatment.
3. Collect a **local dataset of ≥80 validated cases** (symptoms + expert diagnosis).
4. **Evaluate** accuracy, precision, recall and F1 via a 70/30 split and confusion matrix.
5. Package as an **offline, bilingual (English/Kiswahili)** tool usable without internet.

---

## 4. Methodology (maps directly to the KSEF "Variables" requirement)

**Independent variables (the 7 symptoms you record per plant):**
`crop`, `part` (leaf/fruit/stem/flower), `color` (brown/black/yellow/white/red/orange), `pattern` (spots/blotches/streaks/pustules/rings/none), `powder` (yes/no), `wilt` (yes/no), `season` (wet/dry).

**Dependent variable:** `disease` (the diagnosis / class label).

**Controls:** only cases validated by the extension officer are used as ground truth; every case uses the identical 7-feature form; same observer protocol.

**Algorithm:** Naïve Bayes classifier with Laplace smoothing. Chosen because it is **transparent, needs no GPU/internet, and works on small local datasets** — perfect for your laptop + limited internet. (Implementation in `prototype/engine.js`; validated at 96.7% on demo data.)

**Evaluation:** stratified 70/30 train/test split → confusion matrix, accuracy, per-class precision/recall/F1, macro-F1.

---

## 5. Crops & priority diseases to cover (start with these 15)

| Crop | Diseases |
|---|---|
| Mango | Anthracnose, Powdery Mildew, Bacterial Black Spot |
| Cashew | Anthracnose, Powdery Mildew, Stem Dieback |
| Banana | Black Sigatoka, Panama Disease (Fusarium wilt), Bunchy Top Virus |
| Maize | Maize Lethal Necrosis (MLN), Leaf Rust, Leaf Blight |
| Beans | Bean Rust, Anthracnose, Halo Blight |

> Confirm the exact local priority list with the Taita Taveta agriculture extension officer — they will also be your "ground truth" validator and a strong ally at county/regional level.

---

## 6. Data collection plan (the long pole — start NOW)

- Print a 1-page symptom checklist using the 7 features above.
- Visit farms in Mwatate, Wundanyi, and Taveta with a phone/camera (photos optional but helpful).
- Record symptoms per plant; get the **extension officer (or KALRO/KEPHIS)** to confirm the true disease → that is your ground truth.
- **Target: ≥80 cases** (≈5 crops × 3 diseases × ~5 cases, plus a few "healthy/refer" cases).
- Enter each as one line in `demo-data.js` (replace the generated demo with your `REAL_CASES` array). **No engine/UI changes needed.**

This original local dataset is the single biggest thing separating you from also-rans.

---

## 7. How to win the KSEF score sheet

KSEF judges two sessions. Here is exactly what earns marks and where you get it.

### Session 1 — Written communication (30 marks) + exhibit
| # | Criterion (max 2 each) | Where you cover it |
|---|---|---|
| 1 | Write-up neatly/logically organized | This repo's report (Ch.1–8) |
| 2 | Background research + focus question/problem | Ch.1 + Ch.2 literature review |
| 3 | Written language (no spelling errors) | Proofread everything |
| 4 | Aim/hypothesis/objectives | Ch.1 |
| 5 | Methods/materials/technologies | Ch.3 (algorithm + laptop + forms) |
| 6 | **Variables identified** (indep/dep) | Ch.3 — your 7 features + disease |
| 7 | **Results in tables & graphs** | Ch.4 — confusion matrix, bar charts |
| 8 | **Analysis of results** | Ch.5 — what the numbers mean |
| 9 | **Discussion** (trends, anomalies, limitations) | Ch.6 — e.g. similar diseases confuse the model |
| 10 | Future possibilities/recommendations | Ch.7 |
| 11 | Conclusions linked to objectives | Ch.7 |
| 12 | References in correct format | Bibliography |
| 13 | Acknowledgements (who helped & how) | Thank extension officer, patron |
| 14 | **Display board** organized & correct size | Poster (see §9) |
| 15 | **Project data file** (raw sheets, photos, questionnaire) | Your field notebook + photos |

### Session 2 — Oral presentation & interview
- 5 min intro: names, title, **category, level, edition**; problem; objectives; **workability** (apparatus, procedure, variables, data, conclusion).
- 5 min Q&A: judges probe understanding. **You must explain Naïve Bayes in your own words** and defend offline-first design + local data.
- They score: capture of interest, enthusiasm, voice/tone, self-confidence, scientific language, **response to questions**, logical presentation.

**Winning extras:** a clickable live demo (the `prototype/crop-guard.html`), bilingual output (social impact), offline operation (appropriate tech), and original local data (creativity + thoroughness).

---

## 8. Report structure (Chapters to write)
1. **Background / Introduction** — problem, focus question, justification (Taita Taveta context).
2. **Literature Review** — what others did (cite Wajir/YSK 2026, M-PESA crop-disease app, KSEF past computing winners); state your **research gap** (no offline, locally-trained Taita Taveta tool).
3. **Methodology** — apparatus (laptop, forms, phone), procedure, **variables**, data collection, algorithm.
4. **Results** — dataset size, confusion matrix, accuracy/precision/recall/F1 tables & graphs.
5. **Analysis** — interpret the numbers.
6. **Discussion** — patterns, anomalies (which diseases confuse each other), **limitations** (small data, no images yet).
7. **Conclusion** — did results support the hypothesis?
8. **Recommendations / Future work** — add image classification, SMS interface, more crops.
Plus: References, Acknowledgements, Appendix (data sheets, photos, questionnaire, code printout).

---

## 9. Display board (poster) — keep it lean
- Title + your name/school/category/level.
- **Problem** (1 sentence, local).
- **Method** (7 features → Naïve Bayes → treatment), in a simple flow diagram.
- **Key result** (big: e.g. "92% accuracy on 80 local cases, offline").
- **Demo screenshot** of the app.
- **Impact** (farmers, offline, Kiswahili).
- A small confusion-matrix graphic.

---

## 10. Timeline (2027 cycle — start immediately)
> ⚠️ The 2027 calendar is tight (sub-county likely Feb, nationals Apr). If you cannot be ready for 2027, **this same project is ideal for 2028** (you'd be Grade 11–12 with a full year). Either way, start data collection now — it is the bottleneck.

| When | Action |
|---|---|
| **Now – Jan 2027** | Lock design; get patron + extension officer on board; prototype works (done); begin field data collection. |
| **Jan – Feb 2027** | Finish ≥80 validated cases; train/evaluate; write Ch.1–8; build poster; rehearse 5-min talk. |
| **Feb 2027** | **Sub-county** competition. Iterate on feedback. |
| **Feb – Mar 2027** | **County**. Add more data / polish demo. |
| **Mar 2027** | **Coast Region (regional)**. |
| **28 Mar – 4 Apr 2027** | **Nationals, Shimo La Tewa, Mombasa.** |

---

## 11. What's already built (in this repo)
- `prototype/engine.js` — Naïve Bayes engine (browser + Node). Validated 96.7% on demo data.
- `prototype/demo-data.js` — 15-disease knowledge base + reproducible demo cases + bilingual treatments.
- `prototype/crop-guard.html` — **offline, clickable app**: diagnose symptoms → ranked diseases + EN/SW treatment; "Train & Evaluate" shows accuracy + confusion matrix. Double-click to open; needs no internet.
- `prototype/test.js` — Node test proving the math.
- `PROJECT_PLAN.md` — this document.

**Next steps for you:** (1) show this to your science patron/teacher tomorrow; (2) meet the Taita Taveta agriculture extension officer; (3) start collecting real cases; (4) replace demo data; (5) write the report chapters. I can help draft each chapter, the poster, and your 5-minute script — just ask.
