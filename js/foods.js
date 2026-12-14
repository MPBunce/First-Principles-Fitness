// ---- shared food table: used by the meal planner, the shopping list, and the food list ----
// Nutrition is per 100 g (or 100 ml), raw / dry / as bought, or per item for unit foods ("each").
// Values are typical label/USDA figures, rounded; brands vary.
//
// `x` flags what a food contains, so diet labels can be worked out instead of hand-tagged:
//   m = meat or fish   d = dairy   e = egg   g = gluten   h = honey
// `cat` is the aisle used to group the shopping list and the food list.
(function(){
  const CATS = {
    protein: 'Meat, fish and plant protein',
    dairy:   'Dairy, eggs and alternatives',
    grains:  'Grains and bread',
    produce: 'Fruit and vegetables',
    pantry:  'Cans, jars and pantry',
  };

  const F = (name, u, kcal, p, c, f, cat, x = '', extra = {}) =>
    Object.assign({ name, u, per: u === 'each' ? 1 : 100, kcal, p, c, f, cat, x }, extra);

  const FOODS = {
    // Meat, fish and plant protein
    chicken:     F('chicken breast (raw)',            'g', 120, 22.5, 0,    2.6,  'protein', 'm'),
    thigh:       F('chicken thighs, skinless (raw)',  'g', 121, 19.7, 0,    4.1,  'protein', 'm'),
    turkey93:    F('93% lean ground turkey (raw)',    'g', 150, 18.7, 0,    8.3,  'protein', 'm'),
    deliturkey:  F('deli turkey breast',              'g', 104, 17,   4,    2,    'protein', 'm'),
    beef93:      F('93% lean ground beef (raw)',      'g', 152, 20.9, 0,    7,    'protein', 'm'),
    sirloin:     F('sirloin steak (raw)',             'g', 150, 22,   0,    6.5,  'protein', 'm'),
    pork:        F('pork tenderloin (raw)',           'g', 120, 21,   0,    3.5,  'protein', 'm'),
    salmon:      F('salmon fillet (raw)',             'g', 208, 20.4, 0,    13.4, 'protein', 'm'),
    cod:         F('cod fillet (raw)',                'g', 82,  17.8, 0,    0.7,  'protein', 'm'),
    shrimp:      F('shrimp (raw)',                    'g', 85,  20.1, 0,    0.5,  'protein', 'm'),
    tuna:        F('tuna in water (drained)',         'g', 116, 25.5, 0,    0.8,  'protein', 'm'),
    jerky:       F('beef jerky',                      'g', 280, 45,   13,   4,    'protein', 'mg'), // most jerky uses wheat-based soy sauce
    tofu:        F('firm tofu',                       'g', 144, 17,   3,    9,    'protein'),
    tempeh:      F('tempeh',                          'g', 192, 20.3, 7.6,  10.8, 'protein'),
    edamame:     F('edamame (shelled)',               'g', 121, 11.9, 8.9,  5.2,  'protein'),
    whey:        F('whey protein powder',             'g', 400, 80,   8,    6.7,  'protein', 'd'),
    pea:         F('pea protein powder',              'g', 380, 78,   5,    7,    'protein'),

    // Dairy, eggs and alternatives
    egg:         F('large egg',                       'each', 72, 6.3, 0.4, 4.8,  'dairy', 'e', { plural:'large eggs' }),
    eggwhites:   F('liquid egg whites',               'g', 52,  10.9, 0.7,  0.2,  'dairy', 'e'),
    milk:        F('2% milk',                         'ml', 50, 3.3,  4.8,  2,    'dairy', 'd'),
    soymilk:     F('unsweetened soy milk',            'ml', 33, 3,    1.5,  1.8,  'dairy'),
    yogurt:      F('nonfat Greek yogurt',             'g', 59,  10.2, 3.6,  0.4,  'dairy', 'd'),
    cottage:     F('low-fat cottage cheese',          'g', 72,  12.4, 2.7,  1,    'dairy', 'd'),
    cheddar:     F('cheddar',                         'g', 403, 25,   1.3,  33,   'dairy', 'd'),
    feta:        F('feta',                            'g', 264, 14,   4,    21,   'dairy', 'd'),
    parmesan:    F('parmesan',                        'g', 392, 36,   3.2,  26,   'dairy', 'd'),
    butter:      F('butter',                          'g', 717, 0.9,  0.1,  81,   'dairy', 'd'),

    // Grains and bread
    oats:        F('rolled oats (dry)',               'g', 379, 13.2, 67.7, 6.5,  'grains'), // buy certified gluten-free if needed
    rice:        F('white rice (dry)',                'g', 365, 7.1,  80,   0.7,  'grains'),
    quinoa:      F('quinoa (dry)',                    'g', 368, 14.1, 64.2, 6.1,  'grains'),
    pasta:       F('pasta (dry)',                     'g', 371, 13,   75,   1.5,  'grains', 'g'),
    ricenoodles: F('rice noodles (dry)',              'g', 364, 6,    80,   0.6,  'grains'),
    bread:       F('slice whole wheat bread',         'each', 80, 4,  14,   1,    'grains', 'g', { plural:'slices whole wheat bread' }),
    tortilla:    F('large flour tortilla',            'each', 200, 5, 33,   5,    'grains', 'g', { plural:'large flour tortillas' }),
    corntortilla:F('corn tortilla',                   'each', 57, 1.5, 12,  0.7,  'grains'),
    ricecake:    F('rice cake',                       'each', 35, 0.7, 7.3, 0.3,  'grains'),
    granola:     F('granola',                         'g', 471, 10,   64,   20,   'grains', 'g'),

    // Fruit and vegetables
    banana:      F('banana',                          'g', 89,  1.1,  22.8, 0.3,  'produce', '', { piece:120 }),
    apple:       F('apple',                           'g', 52,  0.3,  13.8, 0.2,  'produce', '', { piece:180 }),
    orange:      F('orange',                          'g', 47,  0.9,  11.8, 0.1,  'produce'),
    blueberries: F('blueberries',                     'g', 57,  0.7,  14.5, 0.3,  'produce'),
    strawberries:F('strawberries',                    'g', 32,  0.7,  7.7,  0.3,  'produce'),
    pineapple:   F('pineapple',                       'g', 50,  0.5,  13,   0.1,  'produce'),
    avocado:     F('avocado',                         'g', 160, 2,    8.5,  14.7, 'produce'),
    potato:      F('potatoes (raw)',                  'g', 77,  2,    17.5, 0.1,  'produce', '', { piece:210 }),
    sweetpotato: F('sweet potato (raw)',              'g', 86,  1.6,  20,   0.1,  'produce', '', { piece:200 }),
    broccoli:    F('broccoli',                        'g', 34,  2.8,  6.6,  0.4,  'produce'),
    greenbeans:  F('green beans',                     'g', 31,  1.8,  7,    0.2,  'produce'),
    spinach:     F('spinach',                         'g', 23,  2.9,  3.6,  0.4,  'produce'),
    pepper:      F('bell peppers',                    'g', 31,  1,    6,    0.3,  'produce'),
    stirfryveg:  F('stir-fry vegetables',             'g', 35,  2,    7,    0.3,  'produce'),
    corn:        F('sweet corn',                      'g', 86,  3.3,  19,   1.4,  'produce'),

    // Cans, jars and pantry
    lentils:     F('lentils (canned, drained)',       'g', 116, 9,    20,   0.4,  'pantry'),
    chickpeas:   F('chickpeas (canned, drained)',     'g', 164, 8.9,  27.4, 2.6,  'pantry'),
    kidney:      F('kidney beans (canned, drained)',  'g', 127, 8.7,  22.8, 0.5,  'pantry'),
    blackbeans:  F('black beans (canned, drained)',   'g', 132, 8.9,  23.7, 0.5,  'pantry'),
    tomatoes:    F('crushed tomatoes (canned)',       'g', 32,  1.6,  7,    0.3,  'pantry'),
    salsa:       F('salsa',                           'g', 36,  1.5,  7,    0.2,  'pantry'),
    hummus:      F('hummus',                          'g', 166, 7.9,  14.3, 9.6,  'pantry'),
    tamari:      F('tamari (gluten-free soy sauce)',  'ml', 60, 10.5, 5.6,  0.1,  'pantry'),
    oil:         F('olive oil',                       'ml', 884, 0,   0,    100,  'pantry'),
    pb:          F('peanut butter',                   'g', 588, 25,   20,   50,   'pantry'),
    almonds:     F('almonds',                         'g', 579, 21,   22,   50,   'pantry'),
    chia:        F('chia seeds',                      'g', 486, 16.5, 42,   30.7, 'pantry'),
    honey:       F('honey',                           'g', 304, 0.3,  82,   0,    'pantry', 'h'),
    lightmayo:   F('light mayo',                      'g', 238, 0.4,  8.6,  22,   'pantry', 'e'),

    // Not used in the recipes, listed in the food list only
    beef80:      F('80% lean ground beef (raw)',      'g', 254, 17.2, 0,    20,   'protein', 'm'),
    bacon:       F('bacon (raw)',                     'g', 417, 13,   1.4,  40,   'protein', 'm'),
    seitan:      F('seitan',                          'g', 370, 75,   14,   1.9,  'protein', 'g'),
    wholemilk:   F('whole milk',                      'ml', 61, 3.2,  4.8,  3.3,  'dairy', 'd'),
    mozzarella:  F('part-skim mozzarella',            'g', 254, 24,   2.8,  16,   'dairy', 'd'),
    brownrice:   F('brown rice (dry)',                'g', 370, 7.9,  77,   2.9,  'grains'),
    bagel:       F('plain bagel',                     'each', 280, 11, 55,  1.7,  'grains', 'g', { plural:'plain bagels' }),
    grapes:      F('grapes',                          'g', 69,  0.7,  18,   0.2,  'produce'),
    carrots:     F('carrots',                         'g', 41,  0.9,  9.6,  0.2,  'produce'),
    cauliflower: F('cauliflower',                     'g', 25,  1.9,  5,    0.3,  'produce'),
    zucchini:    F('zucchini',                        'g', 17,  1.2,  3.1,  0.3,  'produce'),
    mushrooms:   F('mushrooms',                       'g', 22,  3.1,  3.3,  0.3,  'produce'),
    cucumber:    F('cucumber',                        'g', 15,  0.7,  3.6,  0.1,  'produce'),
    walnuts:     F('walnuts',                         'g', 654, 15,   14,   65,   'pantry'),
    cashews:     F('cashews',                         'g', 553, 18,   30,   44,   'pantry'),
    darkchoc:    F('dark chocolate (70%)',            'g', 598, 7.8,  46,   43,   'pantry', 'd'), // many brands contain milk
  };

  // Fiber, g per 100 g (or per item). Used for net carbs on keto; foods not listed count as 0.
  const FIBER = {
    avocado:6.7, almonds:12.5, walnuts:6.7, cashews:3.3, pb:6, chia:34.4, darkchoc:10.9, hummus:6,
    broccoli:2.6, spinach:2.2, cauliflower:2, zucchini:1, mushrooms:1, cucumber:0.5, greenbeans:2.7, pepper:2.1,
    stirfryveg:2.5, tomatoes:1.9, carrots:2.8, corn:2, salsa:1.5, potato:2.1, sweetpotato:3,
    apple:2.4, banana:2.6, orange:2.4, blueberries:2.4, strawberries:2, pineapple:1.4, grapes:0.9,
    oats:10.1, quinoa:7, brownrice:3.5, granola:7, bread:2, tortilla:2, corntortilla:1.5,
    blackbeans:8.7, kidney:6.4, chickpeas:7.6, lentils:7.9, edamame:5.2, tofu:2.3, soymilk:0.5,
  };
  Object.entries(FIBER).forEach(([k, v]) => { FOODS[k].fb = v; });

  Object.keys(FOODS).forEach(k => { FOODS[k].key = k; });

  // Groups people commonly leave out (dislikes, allergies, religion). Used by "Leave out" and by
  // the pescatarian and nut-free labels.
  const GROUPS = {
    fish:     { label:'Fish & seafood', foods:['salmon','cod','shrimp','tuna'] },
    pork:     { label:'Pork',           foods:['pork','bacon'] },
    beef:     { label:'Beef',           foods:['beef93','beef80','sirloin','jerky'] },
    poultry:  { label:'Poultry',        foods:['chicken','thigh','turkey93','deliturkey'] },
    eggs:     { label:'Eggs',           foods:['egg','eggwhites','lightmayo'] },
    soy:      { label:'Soy',            foods:['tofu','tempeh','edamame','soymilk','tamari'] },
    peanuts:  { label:'Peanuts',        foods:['pb'] },
    treenuts: { label:'Tree nuts',      foods:['almonds','walnuts','cashews'] },
  };
  const inGroup = (food, g) => GROUPS[g].foods.includes(food.key);

  // Diet labels for one food, from its flags and groups.
  function diet(food){
    const x = food.x;
    return {
      veg:   !x.includes('m'),
      pesc:  !x.includes('m') || inGroup(food, 'fish'),
      vegan: !/[mdeh]/.test(x),
      df:    !x.includes('d'),
      gf:    !x.includes('g'),
      nf:    !inGroup(food, 'peanuts') && !inGroup(food, 'treenuts'),
    };
  }

  window.IB_FOODS = { FOODS, CATS, GROUPS, inGroup, diet };
})();
