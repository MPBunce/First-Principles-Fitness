// ---- meal plan: options per meal, portions scaled to the TDEE targets ----
(function(){
  const { FOODS, CATS, GROUPS, inGroup, diet } = window.IB_FOODS;

  // Recipe pools. Base amounts are a starting shape; scaled() resizes them to each person's targets.
  // Diet labels (vegetarian, vegan, dairy free, gluten free) come from the ingredients, see recipeDiet().
  const POOLS = {
    breakfast: [
      { id:'oats-whey',     name:'Oats with whey and berries',       items:[['oats',70],['whey',30],['blueberries',150],['milk',200]] },
      { id:'eggs-toast',    name:'Eggs on toast with a banana',      items:[['egg',3],['bread',2],['cheddar',15],['banana',120]] },
      { id:'yogurt-bowl',   name:'Greek yogurt and granola bowl',    items:[['yogurt',300],['granola',50],['blueberries',100],['honey',10]] },
      { id:'burrito',       name:'Breakfast burrito',                items:[['tortilla',1],['egg',1],['eggwhites',150],['turkey93',80],['cheddar',15],['salsa',50]] },
      { id:'tofu-scramble', name:'Tofu scramble with potatoes',      items:[['tofu',200],['potato',200],['spinach',60],['pepper',60],['oil',5]] },
      { id:'vegan-oats',    name:'Protein oats with peanut butter',  items:[['oats',70],['pea',30],['soymilk',250],['banana',100],['pb',15]] },
      { id:'chia-pudding',  name:'Chia protein pudding',             items:[['chia',30],['soymilk',250],['pea',30],['strawberries',150]] },
      { id:'eggwhite-omelette', name:'Egg-white omelette with potatoes', items:[['eggwhites',250],['egg',1],['potato',200],['spinach',50],['feta',20]] },
      { id:'turkey-hash',   name:'Turkey and sweet potato hash',     items:[['turkey93',100],['egg',2],['sweetpotato',200],['pepper',80],['oil',5]] },
      { id:'cottage-toast', name:'Cottage cheese toast with berries',items:[['cottage',200],['bread',2],['strawberries',120]] },
      { id:'tofu-tacos',    name:'Tofu breakfast tacos',             items:[['tofu',180],['corntortilla',3],['blackbeans',80],['salsa',50],['avocado',30]] },
      { id:'pb-toast-shake',name:'PB toast and a soy protein shake', items:[['bread',2],['pb',20],['pea',30],['soymilk',300],['banana',100]] },
      // keto
      { id:'k-bacon-eggs',  keto:true, name:'Bacon, eggs and avocado',           items:[['egg',3],['bacon',30],['avocado',60],['spinach',50]] },
      { id:'k-omelette',    keto:true, name:'Spinach, mushroom and cheddar omelette', items:[['egg',3],['eggwhites',100],['cheddar',25],['spinach',60],['mushrooms',60],['butter',5]] },
      { id:'k-tofu-scramble', keto:true, name:'Tofu scramble with avocado',     items:[['tofu',220],['avocado',60],['spinach',60],['mushrooms',60],['oil',10]] },
      { id:'k-tempeh-avocado', keto:true, name:'Crispy tempeh and tofu with avocado', items:[['tempeh',80],['tofu',120],['avocado',60],['spinach',60],['oil',10]] },
      { id:'k-turkey-hash', keto:true, name:'Turkey and zucchini hash with eggs', items:[['turkey93',120],['egg',2],['zucchini',150],['avocado',40],['oil',5]] },
      { id:'k-cottage-bowl', keto:true, name:'Cottage cheese, walnuts and cucumber', items:[['cottage',250],['walnuts',25],['cucumber',100]] },
    ],
    lunch: [
      { id:'chicken-rice',  name:'Chicken, rice and broccoli',       items:[['chicken',180],['rice',85],['broccoli',150],['oil',10]] },
      { id:'turkey-chili',  name:'Turkey chili',                     items:[['turkey93',170],['kidney',150],['tomatoes',200],['cheddar',20]] },
      { id:'tuna-pasta',    name:'Tuna pasta salad',                 items:[['pasta',80],['tuna',140],['corn',75],['lightmayo',25]] },
      { id:'beef-bowl',     name:'Beef burrito bowl',                items:[['beef93',150],['rice',70],['blackbeans',100],['salsa',60]] },
      { id:'lentil-bowl',   name:'Lentil, quinoa and edamame bowl',  items:[['edamame',120],['lentils',200],['quinoa',50],['pepper',80],['spinach',50],['oil',10]] },
      { id:'egg-sandwich',  name:'Egg salad sandwich and an apple',  items:[['egg',3],['bread',2],['lightmayo',15],['spinach',30],['apple',150]] },
      { id:'tofu-noodles',  name:'Tofu and rice noodle stir-fry',    items:[['tofu',200],['ricenoodles',70],['stirfryveg',200],['tamari',15],['oil',10]] },
      { id:'shrimp-bowl',   name:'Shrimp and edamame rice bowl',     items:[['shrimp',200],['rice',80],['edamame',75],['stirfryveg',100],['tamari',10]] },
      { id:'turkey-wrap',   name:'Turkey and hummus wrap',           items:[['deliturkey',150],['tortilla',1],['hummus',40],['spinach',40],['pepper',60]] },
      { id:'chicken-quinoa',name:'Chicken quinoa salad with feta',   items:[['chicken',160],['quinoa',60],['pepper',100],['spinach',50],['feta',25],['oil',10]] },
      { id:'tofu-wrap',     name:'Tofu and hummus wrap',             items:[['tofu',150],['tortilla',1],['hummus',40],['spinach',40],['pepper',60]] },
      { id:'chickpea-quinoa', name:'Tofu, chickpea and quinoa salad', items:[['tofu',150],['chickpeas',120],['quinoa',50],['pepper',80],['spinach',50],['oil',10]] },
      { id:'bean-bowl',     name:'Black bean and tofu burrito bowl', items:[['tofu',150],['rice',70],['blackbeans',100],['salsa',60],['avocado',40]] },
      // keto
      { id:'k-burger-bowl', keto:true, name:'Burger bowl with cheddar',          items:[['beef80',150],['cheddar',20],['spinach',60],['cucumber',100],['lightmayo',15]] },
      { id:'k-caesar',      keto:true, name:'Chicken Caesar-style salad',        items:[['chicken',170],['egg',1],['parmesan',20],['spinach',100],['oil',20]] },
      { id:'k-tuna-avocado',keto:true, name:'Tuna and avocado salad',            items:[['tuna',150],['avocado',100],['cucumber',100],['spinach',50],['oil',10]] },
      { id:'k-tofu-zoodles',keto:true, name:'Peanut tofu with zucchini noodles', items:[['tofu',200],['zucchini',200],['pb',15],['oil',15],['tamari',10]] },
      { id:'k-tofu-salad',  keto:true, name:'Tofu, avocado and cucumber salad',  items:[['tofu',200],['avocado',80],['spinach',80],['cucumber',100],['oil',10]] },
      { id:'k-egg-wraps',   keto:true, name:'Egg and avocado lettuce wraps',     items:[['egg',4],['avocado',60],['spinach',60],['cucumber',80],['oil',5]] },
    ],
    dinner: [
      { id:'salmon-potato', name:'Salmon, potatoes and green beans', items:[['salmon',170],['potato',300],['greenbeans',150]] },
      { id:'steak-sweet',   name:'Steak and sweet potato',           items:[['sirloin',200],['sweetpotato',300],['broccoli',150],['butter',10]] },
      { id:'chicken-stirfry', name:'Chicken stir-fry with rice',     items:[['chicken',200],['rice',80],['stirfryveg',200],['oil',10]] },
      { id:'beef-pasta',    name:'Lean beef pasta',                  items:[['beef93',150],['pasta',90],['tomatoes',200],['parmesan',10]] },
      { id:'tempeh-tray',   name:'Tempeh and sweet potato traybake', items:[['tempeh',150],['sweetpotato',300],['broccoli',150],['oil',10]] },
      { id:'lentil-bolognese', name:'Lentil and tofu bolognese',     items:[['tofu',120],['lentils',200],['pasta',80],['tomatoes',200],['oil',5]] },
      { id:'cod-tacos',     name:'Cod tacos with avocado',           items:[['cod',200],['corntortilla',3],['avocado',50],['salsa',60]] },
      { id:'chicken-thighs',name:'Tomato chicken thighs with rice',  items:[['thigh',200],['rice',80],['tomatoes',150],['spinach',100]] },
      { id:'shakshuka',     name:'Shakshuka with toast',             items:[['egg',3],['tomatoes',250],['pepper',100],['feta',25],['bread',2]] },
      { id:'chickpea-curry',name:'Chickpea and tofu curry with rice',items:[['tofu',150],['chickpeas',150],['tomatoes',200],['spinach',100],['rice',60],['oil',10]] },
      { id:'tofu-fried-rice', name:'Tofu fried rice',                items:[['tofu',200],['rice',80],['stirfryveg',150],['tamari',15],['oil',10]] },
      { id:'stuffed-sweet', name:'Tofu and black bean stuffed sweet potatoes', items:[['tofu',180],['sweetpotato',300],['blackbeans',100],['salsa',60],['avocado',30]] },
      { id:'pork-potatoes', name:'Pork tenderloin and potatoes',     items:[['pork',200],['potato',300],['greenbeans',150],['oil',10]] },
      // keto
      { id:'k-salmon',      keto:true, name:'Salmon with garlic broccoli',       items:[['salmon',180],['broccoli',200],['oil',10]] },
      { id:'k-steak',       keto:true, name:'Steak with mushrooms and spinach',  items:[['sirloin',200],['mushrooms',150],['spinach',100],['butter',15]] },
      { id:'k-thighs-cauli',keto:true, name:'Chicken thighs with cheesy cauliflower mash', items:[['thigh',220],['cauliflower',250],['butter',10],['cheddar',25]] },
      { id:'k-zucchini-bolognese', keto:true, name:'Beef and zucchini bolognese', items:[['beef80',150],['zucchini',250],['tomatoes',100],['parmesan',15]] },
      { id:'k-egg-bake',    keto:true, name:'Cheesy cauliflower and egg bake',   items:[['egg',3],['eggwhites',100],['cauliflower',200],['cheddar',30],['spinach',80]] },
      { id:'k-tempeh',      keto:true, name:'Tempeh, tofu and zucchini stir-fry', items:[['tempeh',80],['tofu',150],['zucchini',200],['mushrooms',80],['tamari',10],['oil',15]] },
      { id:'k-tofu-curry',  keto:true, name:'Tofu and cauliflower curry',        items:[['tofu',220],['cauliflower',200],['spinach',100],['oil',15]] },
    ],
    snack: [
      { id:'cottage-pineapple', name:'Cottage cheese and pineapple', items:[['cottage',200],['pineapple',100]] },
      { id:'whey-shake',    name:'Protein shake and a banana',       items:[['whey',30],['milk',250],['banana',120]] },
      { id:'jerky-apple',   name:'Beef jerky and an apple',          items:[['jerky',40],['apple',180]] },
      { id:'ricecake-yogurt', name:'Rice cakes, peanut butter, yogurt', items:[['ricecake',2],['pb',15],['yogurt',170]] },
      { id:'edamame-orange',name:'Edamame and an orange',            items:[['edamame',150],['orange',150]] },
      { id:'pea-shake',     name:'Soy protein shake and a banana',   items:[['pea',30],['soymilk',250],['banana',100]] },
      { id:'chia-cup',      name:'Chia pudding cup',                 items:[['pea',15],['chia',25],['soymilk',200],['strawberries',80]] },
      { id:'turkey-rollups',name:'Turkey roll-ups and an apple',     items:[['deliturkey',100],['apple',150]] },
      { id:'boiled-eggs',   name:'Hard-boiled eggs and an apple',    items:[['egg',2],['apple',150]] },
      { id:'edamame-almonds', name:'Edamame and almonds',            items:[['edamame',150],['almonds',15]] },
      { id:'yogurt-berries',name:'Greek yogurt and berries',         items:[['yogurt',200],['strawberries',100],['honey',5]] },
      // keto
      { id:'k-cheese-almonds', keto:true, name:'Cheddar and almonds',            items:[['cheddar',30],['almonds',20]] },
      { id:'k-eggs-avocado',keto:true, name:'Boiled eggs and avocado',           items:[['egg',2],['avocado',50]] },
      { id:'k-rollups',     keto:true, name:'Turkey and cheese roll-ups',        items:[['deliturkey',80],['cheddar',20],['cucumber',60]] },
      { id:'k-soy-shake',   keto:true, name:'Soy protein shake and almonds',     items:[['pea',25],['soymilk',250],['almonds',15]] },
      { id:'k-tofu-almonds',keto:true, name:'Tamari tofu bites and almonds',     items:[['tofu',150],['almonds',15],['tamari',5]] },
      { id:'k-cottage-walnuts', keto:true, name:'Cottage cheese and walnuts',    items:[['cottage',150],['walnuts',15]] },
    ],
  };

  // Slot = a place in the day. Several slots can share a pool (lunch and the afternoon meal both use lunches).
  // `weight` sets each slot's share of the day's calories; shares are normalized over the chosen slots.
  const SLOT_DEFS = {
    breakfast: { name:'Breakfast',      pool:'breakfast', weight:25, offset:0 },
    lunch:     { name:'Lunch',          pool:'lunch',     weight:30, offset:0 },
    meal4:     { name:'Afternoon meal', pool:'lunch',     weight:25, offset:3 },
    dinner:    { name:'Dinner',         pool:'dinner',    weight:35, offset:0 },
    snack1:    { name:'Snack',          pool:'snack',     weight:10, offset:0 },
    snack2:    { name:'Second snack',   pool:'snack',     weight:10, offset:1 },
    // Intermittent fasting: fixed meals inside the eating window
    ifFirst:   { name:'First meal',     pool:'lunch',     weight:40, offset:0 },
    ifSnack:   { name:'Snack',          pool:'snack',     weight:15, offset:0 },
    ifLast:    { name:'Last meal',      pool:'dinner',    weight:45, offset:0 },
  };
  const WINDOWS = {
    '16:8': { label:'16:8', slots:[['ifFirst','12 pm'],['ifSnack','3:30 pm'],['ifLast','7:30 pm']], hours:'12 pm to 8 pm' },
    '18:6': { label:'18:6', slots:[['ifFirst','2 pm'],['ifLast','7:30 pm']], hours:'2 pm to 8 pm' },
  };
  const DIETS = [['veg','Vegetarian'],['pesc','Pescatarian'],['vegan','Vegan'],['df','Dairy free'],['gf','Gluten free'],['nf','Nut free']];
  const EXCLUDABLE = ['fish','pork','beef','poultry','eggs','soy'];
  // Treat ideas by rough calories, for the 80/20 budget. Keto gets low-carb ones.
  const TREATS = [[140,'a scoop of ice cream'],[150,'a beer or a glass of wine'],[200,'two cookies'],[230,'a chocolate bar'],[285,'a slice of pizza'],[350,'a small order of fries'],[450,'a slice of cake']];
  const TREATS_KETO = [[110,'a square of 85% dark chocolate and some berries'],[150,'a glass of dry wine'],[200,'pork rinds with dip'],[300,'a cheese plate'],[400,'a bunless burger with cheese']];

  // The main protein source in each recipe. These scale to hit the meal's protein share;
  // everything else scales to fill the rest of the meal's calories.
  const PROTEIN_FOODS = new Set(['whey','pea','egg','eggwhites','yogurt','cottage','turkey93','deliturkey','chicken','thigh',
    'tuna','beef93','beef80','sirloin','pork','salmon','cod','shrimp','jerky','tofu','tempeh','edamame']);

  const SAMPLE = { kcal:2300, protein:180, carbs:250, fat:64, sample:true };
  const SAMPLE_KETO = { kcal:2300, protein:180, carbs:60, netCarbs:40, fat:149, sample:true, style:'keto' };
  const STORE = 'ironbasics:mealplan:v1';
  const $ = id => document.getElementById(id);
  const fmt = n => Math.round(n).toLocaleString();
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  // ---- state (saved separately from the page-wide persist script, because this DOM is rebuilt) ----
  const state = { meals:3, snacks:1, window:'any', treat:0, refeed:false, phase:0, diet:{ veg:false, pesc:false, vegan:false, df:false, gf:false, nf:false },
    exclude:{ fish:false, pork:false, beef:false, poultry:false, eggs:false, soy:false }, picks:{} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved){
      if ([2,3,4].includes(saved.meals)) state.meals = saved.meals;
      if ([0,1,2].includes(saved.snacks)) state.snacks = saved.snacks;
      if (saved.window === 'any' || WINDOWS[saved.window]) state.window = saved.window;
      Object.assign(state.diet, saved.diet || {});
      Object.assign(state.exclude, saved.exclude || {});
      if ([0,10,20].includes(saved.treat)) state.treat = saved.treat;
      state.refeed = !!saved.refeed;
      if (Number.isInteger(saved.phase) && saved.phase >= 0) state.phase = saved.phase;
      Object.assign(state.picks, saved.picks || {});
    }
  } catch(e){}
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch(e){} };

  // ---- nutrition helpers ----
  function macrosOf(items){
    return items.reduce((m, [key, amt]) => {
      const f = FOODS[key], k = amt / f.per;
      m.kcal += f.kcal * k; m.p += f.p * k; m.c += f.c * k; m.f += f.f * k; m.fb += (f.fb || 0) * k;
      return m;
    }, { kcal:0, p:0, c:0, f:0, fb:0 });
  }

  function recipeDiet(r){
    return r.items.reduce((d, [key]) => {
      const fd = diet(FOODS[key]);
      Object.keys(d).forEach(k => { d[k] = d[k] && fd[k]; });
      return d;
    }, { veg:true, pesc:true, vegan:true, df:true, gf:true, nf:true });
  }

  const fits = r => {
    const d = recipeDiet(r);
    if (!DIETS.every(([k]) => !state.diet[k] || d[k])) return false;
    return !r.items.some(([key]) => EXCLUDABLE.some(g => state.exclude[g] && inGroup(FOODS[key], g)));
  };

  // Round to something you can actually measure, then recompute macros from the rounded amounts.
  function roundAmount(key, amt){
    if (FOODS[key].u === 'each') return Math.max(1, Math.round(amt));
    if (amt < 20) return Math.max(5, Math.round(amt / 5) * 5);
    return Math.round(amt / 5) * 5;
  }

  // In keto recipes the fat sources fill the calories, so vegetables can stay a normal size.
  const FAT_FOODS = new Set(['oil','butter','avocado','cheddar','parmesan','feta','pb','almonds','walnuts','cashews','bacon','lightmayo']);

  function scaled(recipe, targetKcal, targetProtein){
    let K = targetKcal, P = targetProtein > 0 ? targetProtein : 1;
    let fixedScale = null, isRest = k => !PROTEIN_FOODS.has(k);
    if (recipe.keto){
      const veg = recipe.items.filter(([k]) => !PROTEIN_FOODS.has(k) && !FAT_FOODS.has(k));
      const base = macrosOf(recipe.items).kcal;
      fixedScale = clamp(Math.sqrt(targetKcal / base), 0.7, 1.2);
      const v = macrosOf(veg.map(([k, a]) => [k, a * fixedScale]));
      K = Math.max(targetKcal * 0.5, targetKcal - v.kcal);
      P = Math.max(1, P - v.p);
      isRest = k => FAT_FOODS.has(k);
    }
    const prot = macrosOf(recipe.items.filter(([k]) => PROTEIN_FOODS.has(k)));
    const rest = macrosOf(recipe.items.filter(([k]) => isRest(k)));
    // Find scale factors a (protein foods) and b (everything else) so the meal hits its calorie and
    // protein share. Exact when possible; otherwise the closest fit within sensible portion limits,
    // weighting calories more heavily so the day's total stays on target.
    const A = [0.4, 3], B = recipe.keto ? [0.3, 4] : [0.4, 3];
    const wK = 2;
    const err = (a, b) => {
      const ep = (a * prot.p + b * rest.p - P) / P, ek = (a * prot.kcal + b * rest.kcal - K) / K;
      return ep * ep + wK * ek * ek;
    };
    const inA = a => a >= A[0] && a <= A[1], inB = b => b >= B[0] && b <= B[1];
    // Best b for a fixed a (1-D least squares), and vice versa.
    const bestB = a => {
      const num = rest.p * (P - a * prot.p) / (P * P) + wK * rest.kcal * (K - a * prot.kcal) / (K * K);
      const den = rest.p * rest.p / (P * P) + wK * rest.kcal * rest.kcal / (K * K);
      return den > 0 ? clamp(num / den, B[0], B[1]) : 1;
    };
    const bestA = b => {
      const num = prot.p * (P - b * rest.p) / (P * P) + wK * prot.kcal * (K - b * rest.kcal) / (K * K);
      const den = prot.p * prot.p / (P * P) + wK * prot.kcal * prot.kcal / (K * K);
      return den > 0 ? clamp(num / den, A[0], A[1]) : 1;
    };
    const cands = [];
    const det = prot.p * rest.kcal - rest.p * prot.kcal;
    if (Math.abs(det) > 1e-6){
      const a0 = (P * rest.kcal - rest.p * K) / det, b0 = (prot.p * K - P * prot.kcal) / det;
      if (inA(a0) && inB(b0)) cands.push([a0, b0]);
    }
    A.forEach(a => cands.push([a, bestB(a)]));
    B.forEach(b => cands.push([bestA(b), b]));
    let [a, b] = cands.reduce((best, c) => err(c[0], c[1]) < err(best[0], best[1]) ? c : best);
    const items = recipe.items.map(([key, amt]) =>
      [key, roundAmount(key, amt * (PROTEIN_FOODS.has(key) ? a : isRest(key) ? b : fixedScale))]);
    return { items, m: macrosOf(items) };
  }

  // Kitchen-friendly wording: spoons for small liquid amounts, a rough count for fruit and potatoes.
  const SPOON_ML = ['oil', 'tamari'];
  const half = n => { const w = Math.floor(n), h = n - w >= 0.5; return (w ? w : '') + (h ? '½' : '') || '0'; };
  function spoons(ml){
    if (ml < 15) return half(Math.round(ml / 5 * 2) / 2) + ' tsp';
    return half(Math.round(ml / 15 * 2) / 2) + ' tbsp';
  }
  // "195 g apple (about 1)", "270 g potatoes (raw, about 1½)"
  function nameWithCount(f, amt){
    const n = f.piece ? Math.round(amt / f.piece * 2) / 2 : 0;
    if (n < 0.5) return f.name;
    return f.name.endsWith(')') ? f.name.slice(0, -1) + ', about ' + half(n) + ')' : f.name + ' (about ' + half(n) + ')';
  }
  function itemText([key, amt]){
    const f = FOODS[key];
    if (f.u === 'each') return amt + ' ' + (amt === 1 ? f.name : (f.plural || f.name + 's'));
    if (f.u === 'ml' && SPOON_ML.includes(key) && amt <= 60)
      return spoons(amt) + ' ' + (f.name.endsWith(')') ? f.name.slice(0, -1) + ', ' + amt + ' ml)' : f.name + ' (' + amt + ' ml)');
    return amt + ' ' + f.u + ' ' + nameWithCount(f, amt);
  }

  function amountText(key, amt){
    const f = FOODS[key];
    if (f.u === 'each') return itemText([key, amt]);
    if (amt < 1000) return itemText([key, amt]);
    return (amt / 1000).toFixed(2).replace(/0$/, '') + (f.u === 'ml' ? ' L' : ' kg') + ' ' + nameWithCount(f, amt);
  }

  // On keto, carbs are shown as net carbs (total minus fiber), the way keto is usually counted.
  const carbText = m => isKeto() ? fmt(Math.max(0, m.c - m.fb))+' g net C' : fmt(m.c)+' g C';
  // Daily targets in the same shape as a meal's macros (on keto, the carb figure is the net-carb cap).
  const targetMacros = t => ({ kcal:t.kcal, p:t.protein, c: isKeto() ? (t.netCarbs || 40) : t.carbs, f:t.fat, fb:0 });
  const macroLine = m => fmt(m.kcal)+' kcal · '+fmt(m.p)+' g P · '+carbText(m)+' · '+fmt(m.f)+' g F';
  // Refeed: one day at maintenance with the extra calories mostly from carbs. Only makes sense in a deficit.
  const refeedAvailable = () => { const t = window.ibTargets ? targets() : null; return !!(t && t.tdee && t.tdee - t.kcal >= 100 && !isKeto()); };
  const refeedTargets = t => Object.assign({}, t, { kcal: t.tdee, carbs: t.carbs + (t.tdee - t.kcal) / 4, refeed: true });
  // Treat budget (80/20): a share of calories set aside for anything; meals shrink to fit, protein stays.
  function treatMacros(t){
    const k = t.kcal * state.treat / 100;
    return isKeto() ? { kcal:k, p:k*0.05/4, c:k*0.05/4, f:k*0.9/9, fb:0 } : { kcal:k, p:k*0.05/4, c:k*0.5/4, f:k*0.45/9, fb:0 };
  }
  const mealKcal = (t, slot) => (t.kcal - treatMacros(t).kcal) * slot.share;
  const mealProtein = (t, slot) => (t.protein - treatMacros(t).p) * slot.share;
  const isKeto = () => (window.ibTargets ? window.ibTargets.style : window.ibMacroStyle) === 'keto';
  const baseTargets = () => window.ibTargets || (isKeto() ? SAMPLE_KETO : SAMPLE);
  // Plan-to-goal phases from the calculator (each has its own calories and macros).
  const phaseList = () => (window.ibTargets && window.ibTargets.phases) || null;
  const phaseTargets = i => Object.assign({}, baseTargets(), phaseList()[i], { phaseIndex: i });
  const targets = () => { const ph = phaseList(); return ph && ph[state.phase] ? phaseTargets(state.phase) : baseTargets(); };

  // ---- slots for the chosen meals/snacks ----
  function slots(){
    const w = WINDOWS[state.window];
    if (w){
      const total = w.slots.reduce((s, [id]) => s + SLOT_DEFS[id].weight, 0);
      return w.slots.map(([id, time]) => Object.assign({ id, time, share: SLOT_DEFS[id].weight / total }, SLOT_DEFS[id], { label: SLOT_DEFS[id].name + ' (' + time + ')' }));
    }
    const ids = [];
    if (state.meals >= 3) ids.push('breakfast');
    ids.push('lunch');
    if (state.meals === 4) ids.push('meal4');
    ids.push('dinner');
    if (state.snacks >= 1) ids.push('snack1');
    if (state.snacks >= 2) ids.push('snack2');
    const total = ids.reduce((s, id) => s + SLOT_DEFS[id].weight, 0);
    return ids.map(id => Object.assign({ id, share: SLOT_DEFS[id].weight / total, label: SLOT_DEFS[id].name }, SLOT_DEFS[id]));
  }

  // Keto shows the keto recipes only (each under ~15% of calories from total carbs); balanced shows the rest.
  const options = slot => POOLS[slot.pool].filter(r => fits(r) && !!r.keto === isKeto());

  // Each meal rotates through the recipes you tick: at least 4 (or every option, if fewer fit).
  // Untouched meals start with 4 in a row, so the default plan still has variety.
  const MIN_PICKS = 4;
  const DAYS = 7; // the printable plan is one week; meals rotate through your picks across it
  const minPicks = opts => Math.min(MIN_PICKS, opts.length);
  function rotation(slot, opts){
    if (!opts.length) return [];
    const saved = [].concat(state.picks[slot.id] || []);
    const out = opts.filter(r => saved.includes(r.id));
    let i = out.length ? opts.indexOf(out[out.length - 1]) : (slot.offset % opts.length) - 1;
    while (out.length < minPicks(opts)){
      i = (i + 1) % opts.length;
      if (!out.includes(opts[i])) out.push(opts[i]);
    }
    return opts.filter(r => out.includes(r)); // keep list order so the days read predictably
  }

  // ---- render ----
  let current = {}; // slot id -> recipe id -> scaled result

  function renderControls(){
    document.querySelectorAll('input[name="mp-meals"]').forEach(r => { r.checked = Number(r.value) === state.meals; });
    document.querySelectorAll('input[name="mp-snacks"]').forEach(r => { r.checked = Number(r.value) === state.snacks; });
    document.querySelectorAll('input[data-diet]').forEach(c => { c.checked = !!state.diet[c.dataset.diet]; });
    document.querySelectorAll('input[name="mp-window"]').forEach(r => { r.checked = r.value === state.window; });
    document.querySelectorAll('input[data-exclude]').forEach(c => { c.checked = !!state.exclude[c.dataset.exclude]; });
    document.querySelectorAll('input[name="mp-treat"]').forEach(r => { r.checked = Number(r.value) === state.treat; });
    const ph = phaseList();
    $('mp-phase-ctl').hidden = !ph; $('mp-goal-pdf').hidden = !ph;
    if (ph){
      if (state.phase >= ph.length) state.phase = 0;
      $('mp-phase').innerHTML = ph.map((p, i) => '<option value="'+i+'"'+(i === state.phase ? ' selected' : '')+'>Phase '+p.phase+' · weeks '+p.fromWeek+'–'+p.toWeek+' · from '+p.startLabel+' · '+fmt(p.kcal)+' kcal</option>').join('');
    }
    const rf = $('mp-refeed'), canRefeed = refeedAvailable();
    rf.checked = state.refeed && canRefeed; rf.disabled = !canRefeed;
    rf.closest('.mp-control').classList.toggle('is-disabled', !canRefeed);
    $('mp-refeed-hint').textContent = canRefeed ? 'Day 7 of the printable week' : (isKeto() ? 'Not used with keto' : 'Only on a calorie deficit');
    document.querySelectorAll('input[name="mp-style"]').forEach(r => { r.checked = r.value === (isKeto() ? 'keto' : 'balanced'); });
    // Fasting windows fix the meal pattern, so the meal/snack counts don't apply.
    const fasting = !!WINDOWS[state.window];
    document.querySelectorAll('[data-count-control]').forEach(c => {
      c.classList.toggle('is-disabled', fasting);
      c.querySelectorAll('input').forEach(i => { i.disabled = fasting; });
    });
  }

  const openSlots = new Set(); // which meal dropdowns are open (kept across rebuilds, not saved)
  let builtKeto = null;

  function build(){
    builtKeto = isKeto();
    $('meal-plan').innerHTML = slots().map(slot => {
      const opts = options(slot);
      const rot = rotation(slot, opts);
      const head = '<summary class="mp-head">' +
          '<span class="mp-head-main"><h3>'+slot.name+'</h3>'+(slot.time ? '<span class="mp-time">'+slot.time+'</span>' : '')+'</span>' +
          '<span class="mp-pick" data-pick="'+slot.id+'"></span>' +
          '<span class="mp-head-side"><span class="mp-target" data-target="'+slot.id+'"></span>' +
          '<span class="mp-count">'+opts.length+' option'+(opts.length === 1 ? '' : 's')+'</span></span>' +
        '</summary>';
      const open = openSlots.has(slot.id) ? ' open' : '';
      if (!opts.length){
        return '<details class="mp-meal" data-slot="'+slot.id+'"'+open+'>'+head+'<div class="mp-empty">No '+slot.pool+' options fit these settings yet. Try removing a filter.</div></details>';
      }
      const few = (opts.length < MIN_PICKS ? '<div class="mp-few">Only '+opts.length+' option'+(opts.length === 1 ? '' : 's')+' fit your settings, so the plan uses all of them.</div>' : '') +
        '<div class="mp-rot-hint" data-rot-hint="'+slot.id+'">Tick at least '+minPicks(opts)+' to rotate through. Day 1 gets the first, day 2 the next, and so on.</div>';
      return '<details class="mp-meal" data-slot="'+slot.id+'"'+open+'>' + head + '<div class="mp-body">' + few +
        '<div class="mp-grid" role="group" aria-label="'+slot.name+' options">' +
          opts.map((r, i) => {
            const d = recipeDiet(r);
            const tags = d.vegan ? ['Vegan'] : d.veg ? ['Vegetarian'] : [];
            if (d.gf) tags.push('GF'); if (d.df && !d.vegan) tags.push('DF');
            return '<label class="mp-card">' +
              '<input type="checkbox" class="sr-only" data-slot="'+slot.id+'" value="'+r.id+'"'+(rot.includes(r) ? ' checked' : '')+'>' +
              '<span class="mp-tick" aria-hidden="true"></span>' +
              '<span class="mp-name">'+esc(r.name)+'</span>' +
              (tags.length ? '<span class="mp-tags">'+tags.map(t => '<span>'+t+'</span>').join('')+'</span>' : '') +
              '<span class="mp-items" data-items="'+slot.id+':'+r.id+'"></span>' +
              '<span class="mp-macros" data-macros="'+slot.id+':'+r.id+'"></span>' +
            '</label>';
          }).join('') +
        '</div></div></details>';
    }).join('');
    document.querySelectorAll('#meal-plan details').forEach(d => d.addEventListener('toggle', () => {
      if (d.open){ openSlots.add(d.dataset.slot); revealPick(d); } else openSlots.delete(d.dataset.slot);
    }));
    update();
    document.querySelectorAll('#meal-plan details[open]').forEach(revealPick);
  }

  // On phones each meal is a sideways-scrolling row: bring the picked card into view.
  function revealPick(details){
    const g = details.querySelector('.mp-grid'), input = g && g.querySelector('input:checked');
    if (input && g.scrollWidth > g.clientWidth) g.scrollLeft = input.closest('.mp-card').offsetLeft - g.offsetLeft;
  }

  // The collapsed header shows what's picked, so the whole day reads at a glance.
  function renderPicks(){
    day(0).forEach(({ slot, recipe, s }) => {
      const el = document.querySelector('[data-pick="'+slot.id+'"]');
      if (!el) return;
      const n = rotation(slot, options(slot)).length;
      el.innerHTML = esc(recipe.name) + ' <span class="mp-pick-kcal">'+(n > 1 ? '+'+(n - 1)+' more · ' : '')+fmt(s.m.kcal)+' kcal · '+fmt(s.m.p)+' g P</span>';
    });
  }

  function update(){
    const t = targets();
    current = {};
    slots().forEach(slot => {
      const kcal = mealKcal(t, slot);
      const tgt = document.querySelector('[data-target="'+slot.id+'"]');
      if (tgt) tgt.textContent = 'target ≈ ' + fmt(kcal) + ' kcal';
      current[slot.id] = {};
      options(slot).forEach(r => {
        const s = scaled(r, kcal, mealProtein(t, slot));
        current[slot.id][r.id] = s;
        const key = slot.id+':'+r.id;
        const it = document.querySelector('[data-items="'+key+'"]');
        if (it){
          it.textContent = s.items.map(itemText).join(' · ');
          document.querySelector('[data-macros="'+key+'"]').innerHTML =
            '<b>'+fmt(s.m.kcal)+'</b> kcal · '+fmt(s.m.p)+' g P · '+carbText(s.m)+' · '+fmt(s.m.f)+' g F';
        }
      });
    });
    const tm = treatMacros(t);
    const treatEl = $('mp-treat-card');
    if (treatEl){
      treatEl.hidden = !state.treat;
      if (state.treat) treatEl.innerHTML = '<div class="mp-treat-head"><h3>Treat</h3><span class="mp-target">≈ '+fmt(tm.kcal)+' kcal, any time</span></div>' +
        '<div class="mp-treat-body">'+state.treat+'% of your calories is set aside for whatever you enjoy, and your meals are a little smaller to make room. '+
        'Ideas around that size: '+treatIdeas(tm.kcal)+'. Protein still comes from your meals.</div>';
    }
    const split = slots().map(s => Math.round(s.share * 100) + '% ' + s.name.toLowerCase()).join(', ') + (state.treat ? ', plus a '+state.treat+'% treat' : '');
    const notes = [];
    notes.push(t.sample
      ? 'Showing a sample 2,300 kcal day. Set your numbers in the <a href="#tdee" data-goto="tdee">TDEE calculator</a> and every portion resizes to fit them.'
      : (t.phaseIndex != null ? '<b>Phase '+(t.phaseIndex + 1)+' of '+phaseList().length+'</b> (weeks '+t.fromWeek+'–'+t.toWeek+', from about '+t.startLabel+'). ' : '') +
        'Portions are sized to your '+fmt(t.kcal)+' kcal target: '+split+'.');
    notes.push('Open a meal to see its options and pick one.');
    $('mp-note').innerHTML = notes.join(' ');
    const w = WINDOWS[state.window];
    const info = [];
    if (w) info.push('<b>'+w.label+' fasting:</b> eat between '+w.hours+', fast the other '+(24 - parseInt(w.label.split(':')[1], 10))+' hours (water, black coffee and tea are fine). It helps by making it easier to eat less, not by burning extra fat.');
    if (isKeto()) info.push('<b>Keto:</b> low-carb recipes only, under about '+fmt(t.netCarbs || 40)+' g net carbs a day (total carbs minus fiber).');
    $('mp-info').innerHTML = info.map(x => '<div>'+x+'</div>').join('');
    $('mp-info').hidden = !info.length;
    if (!t.sample && t.protein * 4 > t.kcal * 0.4) $('mp-note').innerHTML +=
      ' <b>Your protein target is over 40% of your calories</b>, so some meals will come in under it. Lean picks (chicken, fish, egg whites, tofu, shrimp) get closest, or add a protein shake.';
    totals();
    renderPicks();
  }

  // The day as picked on screen, or shifted by `d` for days 2-4 of the printable plan.
  function day(d, t){
    const tt = t || targets();
    const entries = slots().map(slot => {
      const opts = options(slot);
      if (!opts.length) return null;
      // In the full plan to goal, each phase shifts every meal by a different step, so the day combinations change.
      const rot = rotation(slot, opts), k = slots().indexOf(slot);
      const r = rot[(d + (tt.rotate || 0) * (DAYS + k)) % rot.length];
      return { slot, recipe: r, s: t ? scaled(r, mealKcal(tt, slot), mealProtein(tt, slot)) : current[slot.id][r.id] };
    }).filter(Boolean);
    if (state.treat){
      const tm = treatMacros(tt);
      entries.push({ slot:{ id:'treat', name:'Treat', label:'Treat' }, recipe:{ name:'Anything you enjoy' },
        s:{ items:[], m:tm }, note:'About '+fmt(tm.kcal)+' kcal, e.g. '+treatIdeas(tm.kcal) });
    }
    return entries;
  }

  function treatIdeas(kcal){
    const list = (isKeto() ? TREATS_KETO : TREATS).filter(([k]) => k <= kcal * 1.15);
    const pick = (list.length ? list : (isKeto() ? TREATS_KETO : TREATS).slice(0, 1)).slice(-3).reverse();
    return pick.map(([k, name]) => name + ' (~' + k + ')').join(', ');
  }

  const entryDetail = e => e.note || e.s.items.map(itemText).join(', ');

  const sumOf = entries => entries.reduce((m, { s }) => {
    m.kcal += s.m.kcal; m.p += s.m.p; m.c += s.m.c; m.f += s.m.f; m.fb += s.m.fb; return m;
  }, { kcal:0, p:0, c:0, f:0, fb:0 });

  function totals(){
    const t = targets();
    const sum = sumOf(day(0));
    const stat = (label, val, target, unit, ceiling) => {
      const ok = ceiling ? val <= target * 1.05 : Math.abs(val - target) <= target * 0.05;
      return '<div class="mp-stat '+(ok ? 'ok' : 'off')+'"><span class="lbl">'+label+'</span>' +
        '<span class="val">'+fmt(val)+unit+'</span><span class="of">of '+fmt(target)+unit+'</span></div>';
    };
    $('mp-totals').innerHTML =
      stat('CALORIES', sum.kcal, t.kcal, '') + stat('PROTEIN', sum.p, t.protein, ' g') +
      (isKeto() ? stat('NET CARBS (MAX)', Math.max(0, sum.c - sum.fb), t.netCarbs || 40, ' g', true) : stat('CARBS', sum.c, t.carbs, ' g')) + stat('FAT', sum.f, t.fat, ' g');
  }

  // ---- 7-day plan + shopping list (shared by the PDF and copy-as-text) ----
  function plan(t){
    t = t || targets();
    const refeed = state.refeed && refeedAvailable();
    const days = Array.from({ length: DAYS }, (_, d) => day(d, d === DAYS - 1 && refeed ? refeedTargets(t) : t));
    days.refeedDay = refeed ? DAYS - 1 : -1;
    const byFood = {};
    days.flat().forEach(({ s }) => s.items.forEach(([k, a]) => { byFood[k] = (byFood[k] || 0) + a; }));
    const shopping = Object.keys(CATS).map(cat => [
      CATS[cat],
      Object.keys(byFood).filter(k => FOODS[k].cat === cat).map(k => amountText(k, byFood[k])),
    ]).filter(([, rows]) => rows.length);
    return { days, shopping, refeed };
  }

  function dietSummary(){
    const on = DIETS.filter(([k]) => state.diet[k]).map(([, label]) => label.toLowerCase());
    const out = EXCLUDABLE.filter(g => state.exclude[g]).map(g => GROUPS[g].label.toLowerCase());
    if (out.length) on.push('no ' + out.join(', no '));
    if (isKeto()) on.unshift('keto');
    if (state.treat) on.push(state.treat + '% treats');
    if (WINDOWS[state.window]) on.push(WINDOWS[state.window].label + ' fasting, eating ' + WINDOWS[state.window].hours);
    return on.length ? on.join(', ') : '';
  }

  function planText(){
    const t = targets();
    const { days, shopping } = plan(t);
    const L = [];
    L.push('FIRST PRINCIPLES FITNESS: 7-DAY MEAL PLAN' + (t.phaseIndex != null ? ' (PHASE '+(t.phaseIndex + 1)+', WEEKS '+t.fromWeek+'-'+t.toWeek+')' : ''));
    L.push('Daily target: ' + macroLine(targetMacros(t)) + (t.sample ? ' (sample targets)' : ''));
    if (dietSummary()) L.push('Plan settings: ' + dietSummary());
    L.push('Weights are raw, dry, or as bought, before cooking.');
    days.forEach((entries, d) => {
      L.push('', 'DAY ' + (d + 1) + (d === days.refeedDay ? ': REFEED DAY (maintenance calories, extra carbs)' : ''));
      entries.forEach(e => {
        L.push(e.slot.label + ': ' + e.recipe.name + ' (' + macroLine(e.s.m) + ')');
        L.push('  ' + entryDetail(e));
      });
      L.push('Day total: ' + macroLine(sumOf(entries)));
    });
    L.push('', 'SHOPPING LIST (1 WEEK)');
    shopping.forEach(([title, rows]) => { L.push('', title); rows.forEach(r => L.push('[ ] ' + r)); });
    return L.join('\n');
  }

  async function copyText(){
    const status = $('mp-pdf-status');
    const text = planText();
    try {
      await navigator.clipboard.writeText(text);
    } catch(e){
      // Older browsers / blocked clipboard: fall back to a hidden textarea.
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch(_){}
      ta.remove();
      if (!ok){ status.textContent = 'Your browser blocked copying. Try the PDF instead.'; return; }
    }
    status.textContent = 'Copied. Paste it into your notes or a message.';
  }

  // ---- PDFs ----
  const PDF = { W:612, H:792, M:48, INK:[47,58,44], DIM:[107,117,100], ACCENT:[94,122,76], WARM:[154,91,44], RULE:[221,213,196] };
  const pdfMac = m => macroLine(m).replace(/ · /g, '  ·  ');

  function newDoc(){
    const status = $('mp-pdf-status');
    if (!window.jspdf){ status.textContent = 'The PDF library could not be loaded. Check your connection and try again.'; return null; }
    return new window.jspdf.jsPDF({ unit:'pt', format:'letter' });
  }

  // Draws one 7-day plan (days + shopping list), starting at the top of the current page.
  function pdfPlan(doc, t, title, intro){
    const { W, H, M, INK, DIM, ACCENT, WARM, RULE } = PDF, CW = W - M * 2;
    const { days, shopping } = plan(t);
    let y = M;
    const ensure = need => { if (y + need > H - M - 20){ doc.addPage(); y = M; } };

    doc.setFont('helvetica','bold'); doc.setFontSize(22); doc.setTextColor(...INK);
    doc.text(title, M, y + 14);
    doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(...DIM);
    const head = [];
    if (intro) head.push(intro);
    head.push('Daily target: '+pdfMac(targetMacros(t)).replace(/ {2}/g,' ')+(t.sample ? '  (sample targets)' : ''));
    head.push('Weights are raw, dry, or as bought, before cooking. Split: ' + slots().map(s => Math.round(s.share * 100) + '% ' + s.name.toLowerCase()).join(', ') + '.');
    if (dietSummary()) head.push('Plan settings: ' + dietSummary() + '. Always check labels for allergens.');
    let hy = y + 32;
    head.forEach(line => doc.splitTextToSize(line, CW).forEach(l => { doc.text(l, M, hy); hy += 14; }));
    doc.setDrawColor(...ACCENT); doc.setLineWidth(2); doc.line(M, hy - 4, W - M, hy - 4);
    y = hy + 16;

    days.forEach((entries, d) => {
      // Keep a whole day together when it fits on a fresh page.
      const est = 34 + entries.reduce((h, x) => h + 30 + 12 * doc.splitTextToSize(entryDetail(x), CW - 12).length, 0) + 24;
      ensure(Math.min(est, H - M * 2 - 20));
      doc.setFillColor(...ACCENT); doc.roundedRect(M, y, CW, 22, 6, 6, 'F');
      doc.setFont('helvetica','bold'); doc.setFontSize(12); doc.setTextColor(255,255,255);
      doc.text('DAY ' + (d + 1) + (d === days.refeedDay ? '  ·  REFEED DAY (maintenance calories, extra carbs)' : ''), M + 10, y + 15);
      y += 34;
      entries.forEach(e => {
        const { slot, recipe, s } = e;
        const lines = doc.splitTextToSize(entryDetail(e), CW - 12);
        ensure(30 + lines.length * 12);
        doc.setFont('helvetica','bold'); doc.setFontSize(9); doc.setTextColor(...ACCENT);
        doc.text(slot.label.toUpperCase(), M, y);
        doc.setFont('helvetica','normal'); doc.setTextColor(...DIM);
        doc.text(pdfMac(s.m), W - M, y, { align:'right' });
        doc.setFont('helvetica','bold'); doc.setFontSize(11.5); doc.setTextColor(...INK);
        doc.text(recipe.name, M, y + 14);
        doc.setFont('helvetica','normal'); doc.setFontSize(9.5); doc.setTextColor(...DIM);
        doc.text(lines, M + 12, y + 27);
        y += 27 + lines.length * 12 + 6;
        doc.setDrawColor(...RULE); doc.setLineWidth(0.5); doc.line(M, y - 4, W - M, y - 4);
        y += 6;
      });
      doc.setFont('helvetica','bold'); doc.setFontSize(10); doc.setTextColor(...INK);
      doc.text('Day ' + (d + 1) + ' total', M, y + 2);
      doc.text(pdfMac(sumOf(entries)), W - M, y + 2, { align:'right' });
      y += 30;
    });

    // Shopping list for the week, two columns
    doc.addPage(); y = M;
    doc.setFont('helvetica','bold'); doc.setFontSize(18); doc.setTextColor(...INK);
    doc.text('Shopping List (1 week)' + (t.phaseIndex != null ? ' · Phase ' + (t.phaseIndex + 1) : ''), M, y + 12);
    doc.setDrawColor(...ACCENT); doc.setLineWidth(2); doc.line(M, y + 22, W - M, y + 22);
    y += 44;
    const colW = CW / 2, startY = y;
    let col = 0;
    shopping.forEach(([title, rows]) => {
      const need = 22 + rows.length * 16;
      if (y + need > H - M - 20 && col === 0){ col = 1; y = startY; }
      else if (y + need > H - M - 20){ doc.addPage(); col = 0; y = M; }
      const x = M + col * colW;
      doc.setFont('helvetica','bold'); doc.setFontSize(10); doc.setTextColor(...WARM);
      doc.text(title.toUpperCase(), x, y);
      y += 16;
      doc.setFont('helvetica','normal'); doc.setFontSize(10.5); doc.setTextColor(...INK);
      rows.forEach(r => {
        doc.setDrawColor(...DIM); doc.setLineWidth(0.75); doc.rect(x, y - 8, 8, 8);
        doc.text(doc.splitTextToSize(r, colW - 24)[0], x + 14, y);
        y += 16;
      });
      y += 10;
    });
  }

  function pdfFooter(doc){
    const { W, H, M, DIM } = PDF, pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++){
      doc.setPage(p);
      doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(...DIM);
      doc.text('First Principles Fitness  ·  mpbunce.github.io/First-Principles-Fitness  ·  Estimates only, not medical advice.', M, H - 28);
      doc.text('Page ' + p + ' of ' + pages, W - M, H - 28, { align:'right' });
    }
  }

  function downloadPDF(){
    const doc = newDoc(); if (!doc) return;
    const t = targets();
    pdfPlan(doc, t, '7-Day Meal Plan' + (t.phaseIndex != null ? ' · Phase ' + (t.phaseIndex + 1) : ''),
      t.phaseIndex != null ? 'Weeks ' + t.fromWeek + '–' + t.toWeek + ' of your plan to ' + window.ibTargets.goalWeight + ', starting from about ' + t.startLabel + '.' : '');
    pdfFooter(doc);
    doc.save('first-principles-fitness-7-day-meal-plan.pdf');
    $('mp-pdf-status').textContent = 'Downloaded. Check your downloads folder.';
    return doc;
  }

  const weekDate = w => new Date(Date.now() + (w - 1) * 7 * 864e5).toLocaleDateString(undefined, { month:'short', day:'numeric' });
  const phaseDates = p => weekDate(p.fromWeek) + ' – ' + new Date(Date.now() + (p.toWeek * 7 - 1) * 864e5).toLocaleDateString(undefined, { month:'short', day:'numeric' });

  // The whole journey: an overview page, then a 7-day menu and shopping list for every phase.
  function downloadGoalPDF(){
    const ph = phaseList(); if (!ph) return;
    const doc = newDoc(); if (!doc) return;
    const { W, M, INK, DIM, ACCENT, RULE } = PDF, CW = W - M * 2, base = window.ibTargets;
    const last = ph[ph.length - 1], weeks = last.toWeek;
    const when = new Date(Date.now() + weeks * 7 * 864e5).toLocaleDateString(undefined, { month:'long', year:'numeric' });
    let y = M;
    doc.setFont('helvetica','bold'); doc.setFontSize(24); doc.setTextColor(...INK);
    doc.text('Your Plan to ' + base.goalWeight, M, y + 16);
    doc.setFont('helvetica','normal'); doc.setFontSize(11); doc.setTextColor(...DIM);
    doc.text(base.goal + ' from about ' + ph[0].startLabel + ' to ' + base.goalWeight + ' in about ' + weeks + ' weeks (around ' + when + ').', M, y + 36);
    if (dietSummary()) doc.text('Plan settings: ' + dietSummary() + '.', M, y + 52);
    doc.setDrawColor(...ACCENT); doc.setLineWidth(2); doc.line(M, y + 64, W - M, y + 64);
    y += 92;

    const cols = [['PHASE', M], ['WEEKS', M + 46], ['DATES', M + 98], ['START', M + 210], ['CALORIES', M + 268], ['PROTEIN', M + 336], [isKeto() ? 'NET CARBS' : 'CARBS', M + 400], ['FAT', M + 470]];
    doc.setFont('helvetica','bold'); doc.setFontSize(9); doc.setTextColor(...DIM);
    cols.forEach(([h, x]) => doc.text(h, x, y));
    y += 8; doc.setDrawColor(...RULE); doc.setLineWidth(0.75); doc.line(M, y, W - M, y); y += 16;
    doc.setFont('helvetica','normal'); doc.setFontSize(11); doc.setTextColor(...INK);
    ph.forEach(p => {
      const vals = [String(p.phase), p.fromWeek + '–' + p.toWeek, phaseDates(p), p.startLabel, fmt(p.kcal), fmt(p.protein) + ' g',
        (isKeto() ? (p.netCarbs || 40) : fmt(p.carbs)) + ' g', fmt(p.fat) + ' g'];
      vals.forEach((v, i) => doc.text(v, cols[i][1], y));
      y += 20;
    });
    y += 10;
    const tips = [
      'Weigh yourself most mornings and compare weekly averages, not single days. Water and food weight swing 1–3 lb day to day.',
      'Each phase has new targets and a new mix of your picked meals. Calories change because a ' + (base.kcal < base.tdee ? 'lighter' : 'heavier') + ' body burns ' + (base.kcal < base.tdee ? 'less' : 'more') + '. Move on when the weeks are up, even if the scale is a little ahead or behind.',
      'If your weekly average hasn\'t moved for 2 weeks, ' + (base.kcal < base.tdee ? 'drop' : 'add') + ' about 150 kcal a day and keep going.',
      'Keep protein high and keep lifting; that is what makes the weight you ' + (base.kcal < base.tdee ? 'lose come from fat' : 'gain go to muscle') + '.',
    ];
    doc.setFont('helvetica','bold'); doc.setFontSize(12); doc.text('How to use this plan', M, y); y += 18;
    doc.setFont('helvetica','normal'); doc.setFontSize(10.5);
    tips.forEach(tip => { doc.splitTextToSize('•  ' + tip, CW).forEach(l => { doc.text(l, M, y); y += 14; }); y += 4; });

    ph.forEach((p, i) => {
      doc.addPage();
      pdfPlan(doc, Object.assign(phaseTargets(i), { rotate: i * 4 }), 'Phase ' + p.phase + ': Weeks ' + p.fromWeek + '–' + p.toWeek,
        phaseDates(p) + ', starting around ' + p.startLabel + '. ' + ((n => n === 1 ? 'Follow this week once' : 'Repeat this week ' + (n === 2 ? 'twice' : n + ' times'))(p.toWeek - p.fromWeek + 1)) + ', then move to ' + (i < ph.length - 1 ? 'phase ' + (p.phase + 1) : 'maintenance at your goal weight') + '.');
    });
    pdfFooter(doc);
    doc.save('first-principles-fitness-plan-to-goal.pdf');
    $('mp-pdf-status').textContent = 'Downloaded your full plan (' + ph.length + ' phases). Check your downloads folder.';
    return doc;
  }

  // ---- wiring ----
  $('meal-plan').addEventListener('change', e => {
    const r = e.target;
    if (r.type !== 'checkbox' || !r.dataset.slot) return;
    const slot = slots().find(x => x.id === r.dataset.slot), opts = options(slot);
    const ids = rotation(slot, opts).map(x => x.id);
    const hint = document.querySelector('[data-rot-hint="'+slot.id+'"]');
    if (!r.checked && ids.length <= minPicks(opts)){
      r.checked = true; // keep the minimum
      hint.classList.add('is-warn');
      hint.textContent = 'Keep at least '+minPicks(opts)+' ticked. Tick another one first, then untick this.';
      return;
    }
    state.picks[slot.id] = r.checked ? ids.concat(r.value) : ids.filter(id => id !== r.value);
    hint.classList.remove('is-warn');
    hint.textContent = state.picks[slot.id].length+' in rotation. Day 1 gets the first, day 2 the next, and so on.';
    save(); totals(); renderPicks();
  });
  document.querySelectorAll('input[name="mp-meals"]').forEach(r => r.addEventListener('change', () => { state.meals = Number(r.value); save(); build(); }));
  document.querySelectorAll('input[name="mp-snacks"]').forEach(r => r.addEventListener('change', () => { state.snacks = Number(r.value); save(); build(); }));
  document.querySelectorAll('input[data-diet]').forEach(c => c.addEventListener('change', () => {
    state.diet[c.dataset.diet] = c.checked;
    // Vegan implies vegetarian and dairy free; show that so the filters don't look contradictory.
    if (c.dataset.diet === 'vegan' && c.checked){ state.diet.veg = true; state.diet.df = true; }
    if ((c.dataset.diet === 'veg' || c.dataset.diet === 'df') && !c.checked) state.diet.vegan = false;
    renderControls(); save(); build();
  }));
  $('mp-pdf').addEventListener('click', downloadPDF);
  $('mp-goal-pdf').addEventListener('click', downloadGoalPDF);
  $('mp-phase').addEventListener('change', e => { state.phase = Number(e.target.value); save(); renderControls(); update(); });
  $('mp-copy').addEventListener('click', copyText);
  document.querySelectorAll('input[data-exclude]').forEach(c => c.addEventListener('change', () => {
    state.exclude[c.dataset.exclude] = c.checked; save(); build();
  }));
  document.querySelectorAll('input[name="mp-treat"]').forEach(r => r.addEventListener('change', () => {
    state.treat = Number(r.value); save(); update();
  }));
  $('mp-refeed').addEventListener('change', e => { state.refeed = e.target.checked; save(); });
  document.querySelectorAll('input[name="mp-window"]').forEach(r => r.addEventListener('change', () => {
    state.window = r.value; renderControls(); save(); build();
  }));
  // Macro style lives in the TDEE calculator; these pills just press its buttons so the two stay in sync.
  document.querySelectorAll('input[name="mp-style"]').forEach(r => r.addEventListener('change', () => {
    const b = document.querySelector('#macro-style button[data-v="'+r.value+'"]');
    if (b) b.click();
  }));
  document.addEventListener('ib:targets', () => {
    renderControls();
    if (isKeto() !== builtKeto) build(); else update();
  });

  window.__ibMealPlan = { downloadPDF, downloadGoalPDF, planText, POOLS, recipeDiet, state, scaled, slots, options, day, targets };

  renderControls();
  build();
})();
