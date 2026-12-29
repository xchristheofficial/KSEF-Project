/*
 * MWATATE CROP-GUARD — core inference engine
 * Pure JavaScript. No external libraries. Runs offline in a browser OR in Node.
 * This is the "brain" of the project: it learns a Naive-Bayes classifier from
 * locally-collected symptom->disease cases and evaluates its own accuracy.
 *
 * Dual-environment export: works as a classic <script> in the browser
 * (attaches to window.CropGuard) and as a CommonJS module in Node (require).
 */
(function (global) {
  'use strict';

  // ---- Seeded RNG (mulberry32) so every run is reproducible ----
  function makeRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // The features the model uses. These are the INDEPENDENT VARIABLES.
  // (crop is also a feature; the disease label is the DEPENDENT VARIABLE.)
  const FEATURES = ['crop', 'part', 'color', 'pattern', 'powder', 'wilt', 'season'];

  // Distinct values per feature (used for Laplace smoothing denominator)
  function distinctValues(cases, feature) {
    const s = new Set();
    for (const c of cases) s.add(String(c[feature]));
    return s;
  }

  // ---- Train a Naive-Bayes model ----
  // cases: array of objects with the FEATURES + 'disease' (class label)
  function buildModel(cases) {
    const total = cases.length;
    const classes = distinctValues(cases, 'disease');
    const classCount = {};
    classes.forEach((c) => (classCount[c] = 0));
    for (const c of cases) classCount[c.disease]++;

    const prior = {};
    classes.forEach((c) => (prior[c] = classCount[c] / total));

    // cond[class][feature][value] = count
    const cond = {};
    classes.forEach((cl) => {
      cond[cl] = {};
      FEATURES.forEach((f) => {
        cond[cl][f] = {};
        distinctValues(cases, f).forEach((v) => (cond[cl][f][v] = 0));
      });
    });
    for (const c of cases) {
      FEATURES.forEach((f) => {
        const v = String(c[f]);
        if (cond[c.disease][f][v] === undefined) cond[c.disease][f][v] = 0;
        cond[c.disease][f][v]++;
      });
    }
    return { total, classes: Array.from(classes), prior, cond, classCount };
  }

  // ---- Predict: return all classes ranked by probability ----
  function predict(model, instance) {
    const scores = {};
    model.classes.forEach((cl) => (scores[cl] = Math.log(model.prior[cl] + 1e-9)));
    model.classes.forEach((cl) => {
      FEATURES.forEach((f) => {
        const v = String(instance[f]);
        const denom = model.classCount[cl] + Object.keys(model.cond[cl][f]).length;
        const num = (model.cond[cl][f][v] || 0) + 1; // Laplace smoothing
        scores[cl] += Math.log(num / denom);
      });
    });
    // softmax to turn log-scores into probabilities
    const max = Math.max(...Object.values(scores));
    const exps = {};
    let sum = 0;
    model.classes.forEach((cl) => {
      exps[cl] = Math.exp(scores[cl] - max);
      sum += exps[cl];
    });
    const ranked = model.classes
      .map((cl) => ({ disease: cl, confidence: exps[cl] / sum }))
      .sort((a, b) => b.confidence - a.confidence);
    return ranked;
  }

  // ---- Stratified train/test split (keeps class ratios) ----
  function stratifiedSplit(cases, trainRatio, rng) {
    const byClass = {};
    cases.forEach((c) => {
      (byClass[c.disease] = byClass[c.disease] || []).push(c);
    });
    const train = [], test = [];
    Object.values(byClass).forEach((group) => {
      // shuffle this group
      for (let i = group.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [group[i], group[j]] = [group[j], group[i]];
      }
      const nTrain = Math.max(1, Math.floor(group.length * trainRatio));
      train.push(...group.slice(0, nTrain));
      test.push(...group.slice(nTrain));
    });
    return { train, test };
  }

  // ---- Evaluate: confusion matrix + accuracy + per-class P/R/F1 ----
  function evaluate(cases, opts) {
    opts = opts || {};
    const seed = opts.seed || 42;
    const trainRatio = opts.trainRatio || 0.7;
    const rng = makeRng(seed);
    const { train, test } = stratifiedSplit(cases, trainRatio, rng);
    const model = buildModel(train);

    const classes = model.classes;
    const matrix = {};
    classes.forEach((a) => { matrix[a] = {}; classes.forEach((b) => (matrix[a][b] = 0)); });

    let correct = 0;
    for (const t of test) {
      const top = predict(model, t)[0].disease;
      matrix[t.disease][top]++;
      if (top === t.disease) correct++;
    }
    const accuracy = test.length ? correct / test.length : 0;

    // per-class precision / recall / F1
    const perClass = {};
    classes.forEach((cl) => {
      let tp = matrix[cl][cl];
      let fp = 0, fn = 0;
      classes.forEach((other) => {
        if (other !== cl) fp += matrix[other][cl];
        if (other !== cl) fn += matrix[cl][other];
      });
      const precision = (tp + fp) ? tp / (tp + fp) : 0;
      const recall = (tp + fn) ? tp / (tp + fn) : 0;
      const f1 = (precision + recall) ? (2 * precision * recall) / (precision + recall) : 0;
      perClass[cl] = { tp, fp, fn, precision, recall, f1 };
    });
    const macroF1 = classes.reduce((s, c) => s + perClass[c].f1, 0) / classes.length;

    return { trainCount: train.length, testCount: test.length, accuracy, macroF1, matrix, perClass, classes };
  }

  const api = { FEATURES, makeRng, buildModel, predict, stratifiedSplit, evaluate, distinctValues };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.CropGuard = api;
})(typeof window !== 'undefined' ? window : globalThis);
