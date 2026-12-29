/*
 * SISAL-SENSE — DEMO data generator.
 *
 * !! These rows are SIMULATED so the prototype runs immediately. They are NOT
 * real measurements. For the KSEF entry you MUST replace them with field
 * records from sisal blocks (e.g. with permission from the estate/farmers),
 * and report that the model was tested on real data.
 *
 * The simulation builds yield from the same relationships the write-up will
 * test (rain, leaf count, leaf length, plant age, disease, time since harvest)
 * plus random noise, so the demo behaves like a plausible field dataset.
 */
(function (global) {
  'use strict';

  function generateDemoRows(n, seed) {
    const rng = (typeof SisalSense !== 'undefined' ? SisalSense : require('./engine.js')).makeRng(seed || 11);
    const rows = [];
    for (let i = 0; i < n; i++) {
      const rain30 = 5 + rng() * 150;         // mm of rain in the 30 days before measuring
      const leaves = 120 + rng() * 120;       // leaves per plant (leaf count is a strong driver)
      const leafLen = 90 + rng() * 60;        // cm
      const ageMonths = 24 + rng() * 36;      // plant age
      const diseaseScore = Math.floor(rng() * 4); // 0 = none … 3 = severe (e.g. leaf spot)
      const daysSinceHarvest = 60 + rng() * 240;
      // Assumed simulation: more leaves, longer leaves, rain and age raise yield;
      // disease and long gaps since harvest lower it.
      let y = 180
        + 3.2 * leaves
        + 1.1 * leafLen
        + 0.9 * rain30
        + 4.0 * ageMonths
        - 90 * diseaseScore
        - 0.8 * daysSinceHarvest
        + (rng() - 0.5) * 220;               // noise
      y = Math.max(0, y);
      rows.push({ rain30, leaves, leafLen, ageMonths, diseaseScore, daysSinceHarvest, yieldKg: Math.round(y) });
    }
    return rows;
  }

  const api = { generateDemoRows };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.SisalDemo = api;
})(typeof window !== 'undefined' ? window : globalThis);
