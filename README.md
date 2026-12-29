# KSEF-Project — MWATATE CROP-GUARD

An **offline intelligent system for early detection & management of crop diseases**
for smallholder farmers in **Taita Taveta County, Kenya**.

- **School:** Kenyatta High School Mwatate (Coast Region)
- **Category:** Computer Science / Computing (Senior School)
- **Target:** KSEF 2027 — Sub-county → County → Coast Region → Nationals (Shimo La Tewa, Mombasa, 28 Mar–4 Apr 2027)

## What it is
A Naïve Bayes diagnostic engine (no internet, no GPU) that maps simple farmer-reported
symptoms → disease → treatment, in **English + Kiswahili**, fully offline.

## Why it can win
- Built on **original, locally-collected Taita Taveta farmer data** (the gap 2026 national winners had).
- **Offline-first = appropriate technology** for poor-connectivity rural Kenya.
- Clear CS methodology (variables, controls, algorithm) + statistical validation (confusion matrix, accuracy, precision/recall/F1).
- Working, clickable demo + strong local relevance (matches the current national winning theme: ASAL + AI + agriculture).

## How to run
Open `prototype/crop-guard.html` in any browser — **no install, no internet**.
- Tab 1: enter symptoms → ranked diagnosis + treatment.
- Tab 2: Train & Evaluate → accuracy + confusion matrix.
- Tab 3: how to replace demo data with real cases.
- Tab 4: method/write-up notes.

## Files
- `prototype/engine.js` — Naïve Bayes engine (browser + Node).
- `prototype/demo-data.js` — 15-disease knowledge base + demo cases + bilingual treatments.
- `prototype/crop-guard.html` — offline app.
- `prototype/test.js` — Node validation (run `node prototype/test.js`).
- `PROJECT_PLAN.md` — full KSEF strategy, score-sheet mapping, timeline, report structure.

## To do (start now)
1. Get your science patron + Taita Taveta agriculture extension officer on board.
2. Collect ≥80 validated symptom→disease cases; replace demo data in `demo-data.js`.
3. Write the 8-chapter report (see `PROJECT_PLAN.md`).
4. Build the poster and rehearse the 5-minute talk.
