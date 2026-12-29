/*
 * SISAL-SENSE — fibre-yield forecaster engine.
 * Pure JavaScript, no libraries, works offline in a browser or in Node.
 *
 * Model: multiple linear regression with ridge (L2) regularisation, solved
 * exactly with Gaussian elimination on the normal equations.
 * Validation: k-fold cross-validation reporting MAE, RMSE and R².
 */
(function (global) {
  'use strict';

  // INDEPENDENT VARIABLES (what the field team measures per block)
  const FEATURES = ['rain30', 'leaves', 'leafLen', 'ageMonths', 'diseaseScore', 'daysSinceHarvest'];
  // DEPENDENT VARIABLE: fibre yield in kg per hectare for the next harvest.
  const TARGET = 'yieldKg';

  function makeRng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Solve A x = b (A square) by Gaussian elimination with partial pivoting.
  function solve(A, b) {
    const n = b.length;
    const M = A.map((row, i) => row.slice().concat([b[i]]));
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      if (Math.abs(M[c][c]) < 1e-12) throw new Error('Singular matrix');
      for (let r = c + 1; r < n; r++) {
        const f = M[r][c] / M[c][c];
        for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
      }
    }
    const x = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) {
      let s = M[r][n];
      for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k];
      x[r] = s / M[r][r];
    }
    return x;
  }

  // Standardise features using training-set mean/std (so ridge is fair).
  function fitScaler(rows) {
    const mean = {}, std = {};
    FEATURES.forEach((f) => {
      const v = rows.map((r) => r[f]);
      const m = v.reduce((s, x) => s + x, 0) / v.length;
      const sd = Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length) || 1;
      mean[f] = m; std[f] = sd;
    });
    return { mean, std };
  }

  function toVector(row, scaler) {
    return FEATURES.map((f) => (row[f] - scaler.mean[f]) / scaler.std[f]);
  }

  // Train ridge regression. lambda = 0 gives ordinary least squares.
  function train(rows, lambda) {
    lambda = lambda === undefined ? 1.0 : lambda;
    const scaler = fitScaler(rows);
    const X = rows.map((r) => [1].concat(toVector(r, scaler))); // intercept column
    const y = rows.map((r) => r[TARGET]);
    const p = X[0].length;
    const A = Array.from({ length: p }, () => new Array(p).fill(0));
    const b = new Array(p).fill(0);
    for (let i = 0; i < X.length; i++) {
      for (let j = 0; j < p; j++) {
        b[j] += X[i][j] * y[i];
        for (let k = 0; k < p; k++) A[j][k] += X[i][j] * X[i][k];
      }
    }
    for (let j = 1; j < p; j++) A[j][j] += lambda; // do not penalise intercept
    const w = solve(A, b);
    return { w, scaler, lambda };
  }

  function predict(model, row) {
    const x = [1].concat(toVector(row, model.scaler));
    return x.reduce((s, xi, i) => s + xi * model.w[i], 0);
  }

  function metrics(actual, pred) {
    const n = actual.length;
    const mae = actual.reduce((s, a, i) => s + Math.abs(a - pred[i]), 0) / n;
    const rmse = Math.sqrt(actual.reduce((s, a, i) => s + (a - pred[i]) ** 2, 0) / n);
    const mean = actual.reduce((s, a) => s + a, 0) / n;
    const ssTot = actual.reduce((s, a) => s + (a - mean) ** 2, 0);
    const ssRes = actual.reduce((s, a, i) => s + (a - pred[i]) ** 2, 0);
    const r2 = ssTot ? 1 - ssRes / ssTot : 0;
    return { mae, rmse, r2 };
  }

  // k-fold cross-validation over shuffled rows (seeded).
  function crossValidate(rows, k, lambda, seed) {
    const rng = makeRng(seed || 42);
    const idx = rows.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    const actual = [], pred = [];
    for (let f = 0; f < k; f++) {
      const testIdx = idx.filter((_, i) => i % k === f);
      const trainRows = idx.filter((_, i) => i % k !== f).map((i) => rows[i]);
      const model = train(trainRows, lambda);
      testIdx.forEach((i) => {
        actual.push(rows[i][TARGET]);
        pred.push(predict(model, rows[i]));
      });
    }
    return metrics(actual, pred);
  }

  // Simple baseline: always predict the average yield. A model must beat this.
  function baselineMetrics(rows) {
    const mean = rows.reduce((s, r) => s + r[TARGET], 0) / rows.length;
    return metrics(rows.map((r) => r[TARGET]), rows.map(() => mean));
  }

  const api = { FEATURES, TARGET, makeRng, solve, train, predict, metrics, crossValidate, baselineMetrics };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.SisalSense = api;
})(typeof window !== 'undefined' ? window : globalThis);
