/*
 * MWATATE CROP-GUARD — DEMO dataset + disease knowledge base.
 *
 * IMPORTANT: This is SAMPLE/SEED data so the prototype works the moment you
 * open it. To win at KSEF you REPLACE this with real cases you collect from
 * Taita Taveta farmers and validate with the local agriculture extension
 * officer. The structure is identical, so swapping data is trivial.
 *
 * A "case" records the symptoms observed on one plant + the expert diagnosis.
 * Features: crop, part, color, pattern, powder(yes/no), wilt(yes/no), season.
 * Class label: disease.
 */
(function (global) {
  'use strict';

  // ---- Disease knowledge base (5 crops, 15 priority diseases) ----
  // 'typical' = the symptom signature the model learns; treatments are bilingual.
  const DISEASES = [
    { id: 'mango_anthracnose', crop: 'mango', name: 'Mango Anthracnose', sw: 'Anthracnose ya embe',
      typical: { crop: 'mango', part: 'fruit', color: 'brown', pattern: 'spots', powder: 'no', wilt: 'no', season: 'wet' },
      treatEN: 'Remove and burn infected twigs/fruit; improve airflow; spray with copper-based fungicide or mancozeb during flowering and fruiting.',
      treatSW: 'Ondoa na uteke moto matindi/emawe iliyoshambuliwa; boresha mwendo wa hewa; nyunyizia fungicide ya shaba au mancozeb wakati wa maua na matunda.' },
    { id: 'mango_powdery', crop: 'mango', name: 'Mango Powdery Mildew', sw: 'KwaEmbe (powdery mildew)',
      typical: { crop: 'mango', part: 'leaf', color: 'white', pattern: 'none', powder: 'yes', wilt: 'no', season: 'dry' },
      treatEN: 'Spray with sulphur or potassium bicarbonate; avoid overhead watering; plant in sunny, well-ventilated sites.',
      treatSW: 'Nyunyizia kibusulufa au potassium bicarbonate; epuka kumwagilia juu; panda mahali pa jua na hewa nzuri.' },
    { id: 'mango_bbs', crop: 'mango', name: 'Mango Bacterial Black Spot', sw: 'Dutu nyeusi za bakteria (embe)',
      typical: { crop: 'mango', part: 'fruit', color: 'black', pattern: 'spots', powder: 'no', wilt: 'no', season: 'wet' },
      treatEN: 'Prune infected branches; use copper sprays; avoid working trees when wet to reduce spread.',
      treatSW: 'Puna matawi yaliyoambukizwa; tumia dawa za shaba; epuka kufanya kazi mitini mvimba unapokuwa maji.' },

    { id: 'cashew_anthracnose', crop: 'cashew', name: 'Cashew Anthracnose', sw: 'Anthracnose ya korosho',
      typical: { crop: 'cashew', part: 'leaf', color: 'brown', pattern: 'blotches', powder: 'no', wilt: 'no', season: 'wet' },
      treatEN: 'Collect and destroy fallen infected leaves; spray copper oxychloride at flowering and nut development.',
      treatSW: 'Kusanya na ziuwa majani yaliyoambukizwa yaliangukayo; nyunyizia copper oxychloride wakati wa maua na ukuaji wa korosho.' },
    { id: 'cashew_powdery', crop: 'cashew', name: 'Cashew Powdery Mildew', sw: 'KwaKorosho',
      typical: { crop: 'cashew', part: 'leaf', color: 'white', pattern: 'none', powder: 'yes', wilt: 'no', season: 'dry' },
      treatEN: 'Spray with sulphur or neem-based fungicide; remove heavily infected young shoots.',
      treatSW: 'Nyunyizia kibusulufa au fungicide ya mwarobaini; ondoa machipuko yaliyoambukizwa sana.' },
    { id: 'cashew_dieback', crop: 'cashew', name: 'Cashew Stem Dieback', sw: 'Kukauka kwa shina (korosho)',
      typical: { crop: 'cashew', part: 'stem', color: 'brown', pattern: 'none', powder: 'no', wilt: 'yes', season: 'wet' },
      treatEN: 'Prune dead wood well below the canker; apply copper paste to cuts; improve tree vigour with compost.',
      treatSW: 'Puna kuni kame chini ya kidonda; paka dagaa ya shaba kwenye mikwaruzo;ongeza nguvu ya mti kwa mboji.' },

    { id: 'banana_blacksigatoka', crop: 'banana', name: 'Banana Black Sigatoka', sw: 'Black Sigatoka (ndizi)',
      typical: { crop: 'banana', part: 'leaf', color: 'black', pattern: 'streaks', powder: 'no', wilt: 'no', season: 'wet' },
      treatEN: 'Remove old infected leaves; improve drainage; spray systemic fungicide (e.g. propiconazole) on schedule.',
      treatSW: 'Ondoa majani ya zamani yaliyoambukizwa; boresha mifereji ya maji; nyunyizia fungicide ya mfumo (propiconazole) kwa ratiba.' },
    { id: 'banana_panama', crop: 'banana', name: 'Banana Panama Disease (Fusarium wilt)', sw: 'Ugonjwa wa Panama (ndizi)',
      typical: { crop: 'banana', part: 'stem', color: 'red', pattern: 'none', powder: 'no', wilt: 'yes', season: 'wet' },
      treatEN: 'No chemical cure: uproot and burn infected mats; use resistant varieties (e.g. FHIA); disinfect tools between plants.',
      treatSW: 'Hakuna dawa: ng\'oa na uteke moto miti iliyoambukizwa; panda aina zinazostahimili (FHIA); safisha zana baina ya mimea.' },
    { id: 'banana_bbtv', crop: 'banana', name: 'Banana Bunchy Top Virus', sw: 'Virusi vya Bunchy Top (ndizi)',
      typical: { crop: 'banana', part: 'leaf', color: 'yellow', pattern: 'none', powder: 'no', wilt: 'no', season: 'wet' },
      treatEN: 'Remove infected plants immediately; control aphids (vector); use clean, certified planting material.',
      treatSW: 'Ondoa mimea iliyoambukizwa mara moja; dhibiti mbu (mbebaji); tumia mbegu safi zilizothibitishwa.' },

    { id: 'maize_mln', crop: 'maize', name: 'Maize Lethal Necrosis (MLN)', sw: 'Necrosis mbaya ya mahindi (MLN)',
      typical: { crop: 'maize', part: 'leaf', color: 'yellow', pattern: 'blotches', powder: 'no', wilt: 'no', season: 'wet' },
      treatEN: 'Use certified virus-free seed; control thrips/aphids; practice crop rotation; rogue infected plants early.',
      treatSW: 'Tumia mbegu zisizo na virusi zilizothibitishwa; dhibiti thrips/mbu; zungusha mimea; ondoa mimea iliyoambukizwa mapema.' },
    { id: 'maize_rust', crop: 'maize', name: 'Maize Leaf Rust', sw: 'Kutu ya majani (mahindi)',
      typical: { crop: 'maize', part: 'leaf', color: 'orange', pattern: 'pustules', powder: 'no', wilt: 'no', season: 'wet' },
      treatEN: 'Plant resistant varieties; ensure balanced fertilisation; apply fungicide if severe before tasselling.',
      treatSW: 'Panda aina zinazostahimili; hakikisha mbolea sawia; tumia fungicide kama ni kali kabla ya maua.' },
    { id: 'maize_blight', crop: 'maize', name: 'Maize Leaf Blight', sw: 'Blight ya majani (mahindi)',
      typical: { crop: 'maize', part: 'leaf', color: 'brown', pattern: 'streaks', powder: 'no', wilt: 'no', season: 'wet' },
      treatEN: 'Use resistant hybrids; rotate crops; apply fungicide where history is severe; avoid overhead irrigation.',
      treatSW: 'Tumia mchanganyiko unao stahimili; zungusha mimea; tumia fungicide pale kuna historia kali; epuka kumwagilia juu.' },

    { id: 'beans_rust', crop: 'beans', name: 'Bean Rust', sw: 'Kutu ya maharage',
      typical: { crop: 'beans', part: 'leaf', color: 'orange', pattern: 'pustules', powder: 'no', wilt: 'no', season: 'wet' },
      treatEN: 'Plant early; use resistant varieties; ensure row spacing for airflow; spray sulphur if severe.',
      treatSW: 'Panda mapema; tumia aina zinazostahimili; weka nafasi ya safu kwa hewa; nyunyizia kibusulufa kama ni kali.' },
    { id: 'beans_anthracnose', crop: 'beans', name: 'Bean Anthracnose', sw: 'Anthracnose ya maharage',
      typical: { crop: 'beans', part: 'leaf', color: 'brown', pattern: 'spots', powder: 'no', wilt: 'no', season: 'wet' },
      treatEN: 'Use certified seed; rotate with non-legumes; treat seed with fungicide; avoid working wet plants.',
      treatSW: 'Tumia mbegu zilizothibitishwa; zungusha na mmea usio legume; tibia mbegu kwa fungicide; epuka kufanya kazi mimea mvimba.' },
    { id: 'beans_haloblight', crop: 'beans', name: 'Bean Halo Blight', sw: 'Halo Blight ya maharage',
      typical: { crop: 'beans', part: 'leaf', color: 'brown', pattern: 'spots', powder: 'no', wilt: 'yes', season: 'wet' },
      treatEN: 'Use pathogen-free seed; crop rotation; destroy volunteers; copper sprays reduce spread.',
      treatSW: 'Tumia mbegu isiyo na pathojeni; zungusha mimea; haribu mimea ya kujitokeza; dawa za shaba hupunguza kuenea.' }
  ];

  // ---- Generate a reproducible DEMO case set (replace with REAL data) ----
  // Each disease contributes N cases built from its 'typical' signature, with
  // ~15% random symptom "noise" to mimic real-world variation.
  function generateDemoCases(perDisease, seed) {
    const rng = (typeof CropGuard !== 'undefined' ? CropGuard : require('./engine.js')).makeRng(seed || 7);
    const alt = {
      part: ['leaf', 'fruit', 'stem', 'flower'],
      color: ['brown', 'black', 'yellow', 'white', 'red', 'orange'],
      pattern: ['spots', 'blotches', 'streaks', 'pustules', 'rings', 'none'],
      powder: ['yes', 'no'], wilt: ['yes', 'no'], season: ['wet', 'dry']
    };
    const cases = [];
    DISEASES.forEach((d) => {
      for (let i = 0; i < (perDisease || 6); i++) {
        const c = Object.assign({}, d.typical);
        // add ~15% noise per feature
        ['part', 'color', 'pattern', 'powder', 'wilt', 'season'].forEach((f) => {
          if (rng() < 0.15) c[f] = alt[f][Math.floor(rng() * alt[f].length)];
        });
        c.disease = d.id;
        cases.push(c);
      }
    });
    return cases;
  }

  const api = { DISEASES, generateDemoCases };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.CropGuardData = api;
})(typeof window !== 'undefined' ? window : globalThis);
