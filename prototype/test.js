// Node validation test for the Crop-Guard engine.
const CG = require('./engine.js');
const DATA = require('./demo-data.js');

const cases = DATA.generateDemoCases(6, 7);
console.log('Total demo cases:', cases.length, '| diseases:', new Set(cases.map(c => c.disease)).size);

const result = CG.evaluate(cases, { seed: 42, trainRatio: 0.7 });
console.log('Train/Test:', result.trainCount + '/' + result.testCount);
console.log('Accuracy :', (result.accuracy * 100).toFixed(1) + '%');
console.log('Macro F1 :', result.macroF1.toFixed(3));

// sanity: predict a textbook mango-anthracnose case
const m = CG.buildModel(cases);
const top = CG.predict(m, { crop: 'mango', part: 'fruit', color: 'brown', pattern: 'spots', powder: 'no', wilt: 'no', season: 'wet' });
console.log('Sample prediction (mango brown fruit spots, wet):',
  top.slice(0, 3).map(t => t.disease + ' ' + (t.confidence * 100).toFixed(0) + '%').join(', '));

const banana = CG.predict(m, { crop: 'banana', part: 'stem', color: 'red', pattern: 'none', powder: 'no', wilt: 'yes', season: 'wet' });
console.log('Sample prediction (banana red stem wilt, wet):',
  banana.slice(0, 3).map(t => t.disease + ' ' + (t.confidence * 100).toFixed(0) + '%').join(', '));
