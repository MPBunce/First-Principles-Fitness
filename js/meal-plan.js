// ---- meal plan: options per meal, portions scaled to the TDEE targets ----
(function(){
  const { FOODS, CATS, diet } = window.IB_FOODS;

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
  };
  const DIETS = [['veg','Vegetarian'],['vegan','Vegan'],['df','Dairy free'],['gf','Gluten free']];

  // The main protein source in each recipe. These scale to hit the meal's protein share;
  // everything else scales to fill the rest of the meal's calories.
  const PROTEIN_FOODS = new Set(['whey','pea','egg','eggwhites','yogurt','cottage','turkey93','deliturkey','chicken','thigh',
    'tuna','beef93','sirloin','pork','salmon','cod','shrimp','jerky','tofu','tempeh','edamame']);

  const SAMPLE = { kcal:2300, protein:180, carbs:250, fat:64, sample:true };
  const STORE = 'ironbasics:mealplan:v1';
  const $ = id => document.getElementById(id);
  const fmt = n => Math.round(n).toLocaleString();
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  // ---- state (saved separately from the page-wide persist script, because this DOM is rebuilt) ----
  const state = { meals:3, snacks:1, diet:{ veg:false, vegan:false, df:false, gf:false }, picks:{} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved){
      if ([2,3,4].includes(saved.meals)) state.meals = saved.meals;
      if ([0,1,2].includes(saved.snacks)) state.snacks = saved.snacks;
      Object.assign(state.diet, saved.diet || {});
      Object.assign(state.picks, saved.picks || {});
    }
  } catch(e){}
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch(e){} };

  // ---- nutrition helpers ----
  function macrosOf(items){
    return items.reduce((m, [key, amt]) => {
      const f = FOODS[key], k = amt / f.per;
      m.kcal += f.kcal * k; m.p += f.p * k; m.c += f.c * k; m.f += f.f * k;
      return m;
    }, { kcal:0, p:0, c:0, f:0 });
  }

  function recipeDiet(r){
    return r.items.reduce((d, [key]) => {
      const fd = diet(FOODS[key]);
      Object.keys(d).forEach(k => { d[k] = d[k] && fd[k]; });
      return d;
    }, { veg:true, vegan:true, df:true, gf:true });
  }

  const fits = r => { const d = recipeDiet(r); return DIETS.every(([k]) => !state.diet[k] || d[k]); };

  // Round to something you can actually measure, then recompute macros from the rounded amounts.
  function roundAmount(key, amt){
    if (FOODS[key].u === 'each') return Math.max(1, Math.round(amt));
    if (amt < 20) return Math.max(5, Math.round(amt / 5) * 5);
    return Math.round(amt / 5) * 5;
  }

  function scaled(recipe, targetKcal, targetProtein){
    const prot = macrosOf(recipe.items.filter(([k]) => PROTEIN_FOODS.has(k)));
    const rest = macrosOf(recipe.items.filter(([k]) => !PROTEIN_FOODS.has(k)));
    // Find scale factors a (protein foods) and b (everything else) so the meal hits its calorie and
    // protein share. Exact when possible; otherwise the closest fit within sensible portion limits,
    // weighting calories more heavily so the day's total stays on target.
    const A = [0.4, 3], B = [0.4, 3];
    const P = targetProtein > 0 ? targetProtein : 1, K = targetKcal, wK = 2;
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
      [key, roundAmount(key, amt * (PROTEIN_FOODS.has(key) ? a : b))]);
    return { items, m: macrosOf(items) };
  }

  function itemText([key, amt]){
    const f = FOODS[key];
    if (f.u === 'each') return amt + ' ' + (amt === 1 ? f.name : (f.plural || f.name + 's'));
    return amt + ' ' + f.u + ' ' + f.name;
  }

  function amountText(key, amt){
    const f = FOODS[key];
    if (f.u === 'each') return itemText([key, amt]);
    const big = amt >= 1000 ? (amt / 1000).toFixed(2).replace(/0$/, '') + (f.u === 'ml' ? ' L' : ' kg') : amt.toLocaleString() + ' ' + f.u;
    return big + ' ' + f.name;
  }

  const macroLine = m => fmt(m.kcal)+' kcal · '+fmt(m.p)+' g P · '+fmt(m.c)+' g C · '+fmt(m.f)+' g F';
  const targets = () => window.ibTargets || SAMPLE;

  // ---- slots for the chosen meals/snacks ----
  function slots(){
    const ids = [];
    if (state.meals >= 3) ids.push('breakfast');
    ids.push('lunch');
    if (state.meals === 4) ids.push('meal4');
    ids.push('dinner');
    if (state.snacks >= 1) ids.push('snack1');
    if (state.snacks >= 2) ids.push('snack2');
    const total = ids.reduce((s, id) => s + SLOT_DEFS[id].weight, 0);
    return ids.map(id => Object.assign({ id, share: SLOT_DEFS[id].weight / total }, SLOT_DEFS[id]));
  }

  const options = slot => POOLS[slot.pool].filter(fits);

  function pickedIndex(slot, opts){
    const i = opts.findIndex(r => r.id === state.picks[slot.id]);
    return i >= 0 ? i : (slot.offset % Math.max(1, opts.length));
  }

  // ---- render ----
  let current = {}; // slot id -> recipe id -> scaled result

  function renderControls(){
    document.querySelectorAll('input[name="mp-meals"]').forEach(r => { r.checked = Number(r.value) === state.meals; });
    document.querySelectorAll('input[name="mp-snacks"]').forEach(r => { r.checked = Number(r.value) === state.snacks; });
    document.querySelectorAll('input[data-diet]').forEach(c => { c.checked = !!state.diet[c.dataset.diet]; });
  }

  function build(){
    $('meal-plan').innerHTML = slots().map(slot => {
      const opts = options(slot);
      const pi = pickedIndex(slot, opts);
      const head = '<div class="mp-head"><h3>'+slot.name+'</h3><span class="mp-target" data-target="'+slot.id+'"></span></div>';
      if (!opts.length){
        return '<div class="mp-meal">'+head+'<div class="mp-empty">No '+slot.pool+' options fit these dietary needs yet. Try removing a filter.</div></div>';
      }
      const few = opts.length < 4 ? '<div class="mp-few">Only '+opts.length+' option'+(opts.length === 1 ? '' : 's')+' fit your dietary needs.</div>' : '';
      return '<div class="mp-meal" data-slot="'+slot.id+'">' + head + few +
        '<div class="mp-grid" role="radiogroup" aria-label="'+slot.name+' options">' +
          opts.map((r, i) => {
            const d = recipeDiet(r);
            const tags = d.vegan ? ['Vegan'] : d.veg ? ['Vegetarian'] : [];
            if (d.gf) tags.push('GF'); if (d.df && !d.vegan) tags.push('DF');
            return '<label class="mp-card">' +
              '<input type="radio" class="sr-only" name="mp-'+slot.id+'" value="'+r.id+'"'+(i === pi ? ' checked' : '')+'>' +
              '<span class="mp-name">'+esc(r.name)+'</span>' +
              (tags.length ? '<span class="mp-tags">'+tags.map(t => '<span>'+t+'</span>').join('')+'</span>' : '') +
              '<span class="mp-items" data-items="'+slot.id+':'+r.id+'"></span>' +
              '<span class="mp-macros" data-macros="'+slot.id+':'+r.id+'"></span>' +
            '</label>';
          }).join('') +
        '</div></div>';
    }).join('');
    update();
    // On phones each meal is a sideways-scrolling row: bring the picked card into view.
    document.querySelectorAll('#meal-plan .mp-grid').forEach(g => {
      const card = g.querySelector('input:checked');
      if (card && g.scrollWidth > g.clientWidth) g.scrollLeft = card.closest('.mp-card').offsetLeft - g.offsetLeft;
    });
  }

  function update(){
    const t = targets();
    current = {};
    slots().forEach(slot => {
      const kcal = t.kcal * slot.share;
      const tgt = document.querySelector('[data-target="'+slot.id+'"]');
      if (tgt) tgt.textContent = Math.round(slot.share * 100) + '% · target ≈ ' + fmt(kcal) + ' kcal';
      current[slot.id] = {};
      options(slot).forEach(r => {
        const s = scaled(r, kcal, t.protein * slot.share);
        current[slot.id][r.id] = s;
        const key = slot.id+':'+r.id;
        const it = document.querySelector('[data-items="'+key+'"]');
        if (it){
          it.textContent = s.items.map(itemText).join(' · ');
          document.querySelector('[data-macros="'+key+'"]').innerHTML =
            '<b>'+fmt(s.m.kcal)+'</b> kcal · '+fmt(s.m.p)+' g P · '+fmt(s.m.c)+' g C · '+fmt(s.m.f)+' g F';
        }
      });
    });
    const split = slots().map(s => Math.round(s.share * 100) + '% ' + s.name.toLowerCase()).join(', ');
    $('mp-note').innerHTML = t.sample
      ? 'Showing a sample 2,300 kcal day. Set your numbers in the <a href="#tdee" data-goto="tdee">TDEE calculator</a> and every portion below resizes to fit them.'
      : 'Portions are sized to your '+fmt(t.kcal)+' kcal target: '+split+'. Pick one option per meal.'
    if (!t.sample && t.protein * 4 > t.kcal * 0.4) $('mp-note').innerHTML +=
      ' <b>Your protein target is over 40% of your calories</b>, so some meals will come in under it. Lean picks (chicken, fish, egg whites, tofu, shrimp) get closest, or add a protein shake.';
    totals();
  }

  // The day as picked on screen, or shifted by `d` for days 2-4 of the printable plan.
  function day(d){
    return slots().map(slot => {
      const opts = options(slot);
      if (!opts.length) return null;
      const r = opts[(pickedIndex(slot, opts) + d) % opts.length];
      return { slot, recipe: r, s: current[slot.id][r.id] };
    }).filter(Boolean);
  }

  const sumOf = entries => entries.reduce((m, { s }) => {
    m.kcal += s.m.kcal; m.p += s.m.p; m.c += s.m.c; m.f += s.m.f; return m;
  }, { kcal:0, p:0, c:0, f:0 });

  function totals(){
    const t = targets();
    const sum = sumOf(day(0));
    const stat = (label, val, target, unit) => {
      const ok = Math.abs(val - target) <= target * 0.05;
      return '<div class="mp-stat '+(ok ? 'ok' : 'off')+'"><span class="lbl">'+label+'</span>' +
        '<span class="val">'+fmt(val)+unit+'</span><span class="of">of '+fmt(target)+unit+'</span></div>';
    };
    $('mp-totals').innerHTML =
      stat('CALORIES', sum.kcal, t.kcal, '') + stat('PROTEIN', sum.p, t.protein, ' g') +
      stat('CARBS', sum.c, t.carbs, ' g') + stat('FAT', sum.f, t.fat, ' g');
  }

  // ---- 4-day plan + shopping list (shared by the PDF and copy-as-text) ----
  function plan(){
    const days = [0,1,2,3].map(day);
    const byFood = {};
    days.flat().forEach(({ s }) => s.items.forEach(([k, a]) => { byFood[k] = (byFood[k] || 0) + a; }));
    const shopping = Object.keys(CATS).map(cat => [
      CATS[cat],
      Object.keys(byFood).filter(k => FOODS[k].cat === cat).map(k => amountText(k, byFood[k])),
    ]).filter(([, rows]) => rows.length);
    return { days, shopping };
  }

  function dietSummary(){
    const on = DIETS.filter(([k]) => state.diet[k]).map(([, label]) => label.toLowerCase());
    return on.length ? on.join(', ') : '';
  }

  function planText(){
    const t = targets();
    const { days, shopping } = plan();
    const L = [];
    L.push('FIRST PRINCIPLES FITNESS: 4-DAY MEAL PLAN');
    L.push('Daily target: ' + macroLine({ kcal:t.kcal, p:t.protein, c:t.carbs, f:t.fat }) + (t.sample ? ' (sample targets)' : ''));
    if (dietSummary()) L.push('Dietary needs: ' + dietSummary());
    L.push('Weights are raw, dry, or as bought, before cooking.');
    days.forEach((entries, d) => {
      L.push('', 'DAY ' + (d + 1));
      entries.forEach(({ slot, recipe, s }) => {
        L.push(slot.name + ': ' + recipe.name + ' (' + macroLine(s.m) + ')');
        L.push('  ' + s.items.map(itemText).join(', '));
      });
      L.push('Day total: ' + macroLine(sumOf(entries)));
    });
    L.push('', 'SHOPPING LIST (4 DAYS)');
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

  function downloadPDF(){
    const status = $('mp-pdf-status');
    if (!window.jspdf){ status.textContent = 'The PDF library could not be loaded. Check your connection and try again.'; return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit:'pt', format:'letter' });
    const W = 612, H = 792, M = 48, CW = W - M * 2;
    const INK = [47,58,44], DIM = [107,117,100], ACCENT = [94,122,76], WARM = [154,91,44], RULE = [221,213,196];
    const t = targets();
    const { days, shopping } = plan();
    let y = M;

    const ensure = need => { if (y + need > H - M - 20){ doc.addPage(); y = M; } };
    const mac = m => fmt(m.kcal)+' kcal  ·  '+fmt(m.p)+' g P  ·  '+fmt(m.c)+' g C  ·  '+fmt(m.f)+' g F';

    // Title block
    doc.setFont('helvetica','bold'); doc.setFontSize(22); doc.setTextColor(...INK);
    doc.text('4-Day Meal Plan', M, y + 14);
    doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(...DIM);
    doc.text('Daily target: '+mac({kcal:t.kcal,p:t.protein,c:t.carbs,f:t.fat}).replace(/ {2}/g,' ')+(t.sample ? '  (sample targets)' : ''), M, y + 32);
    const split = slots().map(s => Math.round(s.share * 100) + '% ' + s.name.toLowerCase()).join(', ');
    doc.text('Weights are raw, dry, or as bought, before cooking. Split: ' + split + '.', M, y + 46);
    let extra = 0;
    if (dietSummary()){ doc.text('Dietary needs: ' + dietSummary() + '. Always check labels for allergens.', M, y + 60); extra = 14; }
    doc.setDrawColor(...ACCENT); doc.setLineWidth(2); doc.line(M, y + 56 + extra, W - M, y + 56 + extra);
    y += 76 + extra;

    days.forEach((entries, d) => {
      // Keep a whole day together when it fits on a fresh page.
      const est = 34 + entries.reduce((h, x) => h + 30 + 12 * doc.splitTextToSize(x.s.items.map(itemText).join(', '), CW - 12).length, 0) + 24;
      ensure(Math.min(est, H - M * 2 - 20));
      doc.setFillColor(...ACCENT); doc.roundedRect(M, y, CW, 22, 6, 6, 'F');
      doc.setFont('helvetica','bold'); doc.setFontSize(12); doc.setTextColor(255,255,255);
      doc.text('DAY ' + (d + 1), M + 10, y + 15);
      y += 34;

      entries.forEach(({ slot, recipe, s }) => {
        const lines = doc.splitTextToSize(s.items.map(itemText).join(', '), CW - 12);
        ensure(30 + lines.length * 12);
        doc.setFont('helvetica','bold'); doc.setFontSize(9); doc.setTextColor(...ACCENT);
        doc.text(slot.name.toUpperCase(), M, y);
        doc.setFont('helvetica','normal'); doc.setTextColor(...DIM);
        doc.text(mac(s.m), W - M, y, { align:'right' });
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
      doc.text(mac(sumOf(entries)), W - M, y + 2, { align:'right' });
      y += 30;
    });

    // Shopping list for all four days, two columns
    doc.addPage(); y = M;
    doc.setFont('helvetica','bold'); doc.setFontSize(18); doc.setTextColor(...INK);
    doc.text('Shopping List (4 days)', M, y + 12);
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

    // Footer on every page
    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++){
      doc.setPage(p);
      doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(...DIM);
      doc.text('First Principles Fitness  ·  mpbunce.github.io/First-Principles-Fitness  ·  Estimates only, not medical advice.', M, H - 28);
      doc.text('Page ' + p + ' of ' + pages, W - M, H - 28, { align:'right' });
    }

    doc.save('first-principles-fitness-4-day-meal-plan.pdf');
    status.textContent = 'Downloaded. Check your downloads folder.';
    return doc;
  }

  // ---- wiring ----
  $('meal-plan').addEventListener('change', e => {
    const r = e.target;
    if (r.type !== 'radio') return;
    state.picks[r.name.slice(3)] = r.value;
    save(); totals();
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
  $('mp-copy').addEventListener('click', copyText);
  document.addEventListener('ib:targets', update);

  window.__ibMealPlan = { downloadPDF, planText, POOLS, recipeDiet, state, scaled, slots, options };

  renderControls();
  build();
})();
