// Node validation for SISAL-SENSE. Run: node sisal-yield/test.js
const SS = require('./engine.js');
const DEMO = require('./demo-data.js');

const rows = DEMO.generateDemoRows(300, 11);

// 1. Solver sanity check: 2x + y = 5, x + 3y = 10 -> x = 1, y = 3
const s = SS.solve([[2, 1], [1, 3]], [5, 10]);
console.assert(Math.abs(s[0] - 1) < 1e-9 && Math.abs(s[1] - 3) < 1e-9, 'solver failed');
console.log('Solver check: x=%s y=%s (expect 1, 3)', s[0].toFixed(3), s[1].toFixed(3));

const cv = SS.crossValidate(rows, 5, 1.0, 42);
const base = SS.baselineMetrics(rows);
console.log('Rows:', rows.length);
console.log('Baseline (predict mean): MAE %s kg/ha', base.mae.toFixed(1));
console.log('Model 5-fold CV        : MAE %s kg/ha | RMSE %s | R² %s',
  cv.mae.toFixed(1), cv.rmse.toFixed(1), cv.r2.toFixed(3));
console.log('Model beats baseline:', cv.mae < base.mae ? 'YES' : 'NO');

const model = SS.train(rows, 1.0);
const example = { rain30: 80, leaves: 200, leafLen: 120, ageMonths: 40, diseaseScore: 1, daysSinceHarvest: 120 };
console.log('Example forecast (kg/ha):', Math.round(SS.predict(model, example)));
