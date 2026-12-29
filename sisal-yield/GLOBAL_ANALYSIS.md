# What the world's top science projects have in common — and how SISAL-SENSE should use it

## 1. What the top global winners look like (2026)
Regeneron ISEF 2026 (Phoenix, May 2026; ~1,700 finalists from 60+ countries) gave its top prize to a simulation program for complex folding (Hikaru Kuribayashi, Japan). Other grand awards went to:
- a sponge that removes pollutants from water, tested in lab conditions (Lakshmi Agrawal, USA)
- a new mathematical theorem (Nikola Veselinov, Bulgaria)
- an AI imaging robot for measuring microplastics (Evan Budz, Canada)
- a dissolvable tag for sorting plastic recyclables (Kevin Sun, USA)

Sources: [Society for Science, ISEF 2026 grand awards](https://www.societyforscience.org/press-release/regeneron-isef-2026-grand-awards/); [ISEF 2026 media kit](https://www.societyforscience.org/regeneron-isef-2026-media-kit/).

Common threads: a clear problem with real impact, measurable results, rigorous method, and a finalist who can explain every choice.

## 2. What judges score (the real rubric)
Published Grand Award weights for science projects (source: [Society for Science criteria](https://www.societyforscience.org/isef/grand-award/criteria/)):

| Criterion | Points |
|---|---|
| Research question | 10 |
| Design and methodology (variables and controls) | 15 |
| Execution: data collection, statistics, reproducibility | 20 |
| Creativity and potential impact | 20 |
| Presentation: poster 10 + interview 25 | 35 |

Judges explicitly score **limitations**, **independence** (how much of the work is yours), and whether the **conclusions match the data**. Overclaiming costs points.

## 3. What this means for SISAL-SENSE
The current prototype is a good start, but it is not yet at ISEF level. These are the gaps:

1. **Real data is missing.** The demo is simulated. Nothing else matters until real block measurements replace it.
2. **No uncertainty.** Report predictions with a 95% interval and report errors with confidence intervals across folds.
3. **No ablation.** Show which variables actually matter by removing each one and measuring the change in error.
4. **No external test.** Hold out a whole season or a whole estate as a test set, not random rows, so the model is tested on conditions it has not seen.
5. **No decision test.** The strongest impact claim is practical: does the forecast change a real decision (for example, labour scheduling) compared with the current method? Measure this on past records.
6. **No limitations section.** Write it before the judges ask: small sample, one region, rainfall measured at a single station, and no biological mechanism modelled.
7. **Originality claim not yet verified.** Check the literature (at least 15 papers on sisal yield, leaf area, and fibre extraction) and state what your project adds.

## 4. Recommended plan to make it strong (not "unstoppable")
No project can guarantee a win, since judges are different each year and the strongest competition is strong at every level. The honest goal is to score well in all five criteria at once.

**Phase 1 (now–Dec):** Get written permission from a sisal estate and write the literature review.
**Phase 2 (Jan–Feb 2027):** Collect at least 120 block-visits across wet and dry seasons. Hold out one full season as the test set.
**Phase 3 (Feb–Mar 2027):** Run the ablation, interval and decision tests. Write the limitations section first.
**Phase 4:** Rehearse the 15-minute interview with a teacher or mentor who asks hard questions about the method.

## 5. About copyright
Everything in this repository was written for this project in plain JavaScript without third-party libraries, so there is no third-party code to license. Keep it that way: if you add a library, check its license. Your own write-up, data and code are yours. I cannot give legal advice on ownership; check the KSEF rules and your school's policy on intellectual property before submitting.

## 6. Honest summary
- The strongest global projects combine a real problem, rigorous and honest statistics, and a finalist who can defend every decision.
- SISAL-SENSE is a credible base, but its strength will come from the real data and the rigour you add, not the code alone.
- No one can make you unstoppable. The most you can control is the quality of the work and how well you can explain it.
