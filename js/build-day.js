// ---- build your own day: add foods to meals and watch the totals (kept in memory only) ----
(function(){
  const { FOODS } = window.IB_FOODS;
  const $ = id => document.getElementById(id);
  const fmt = n => Math.round(n).toLocaleString();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  const MEALS = [['breakfast','Breakfast'],['lunch','Lunch'],['dinner','Dinner'],['snacks','Snacks']];
  const SAMPLE = { kcal:2300, protein:180, carbs:250, fat:64, sample:true };
  const day = { breakfast:[], lunch:[], dinner:[], snacks:[] }; // meal -> [[foodKey, amount]]

  const keys = Object.keys(FOODS).sort((a, b) => FOODS[a].name.localeCompare(FOODS[b].name));
  const label = k => cap(FOODS[k].name);
  const unit = k => FOODS[k].u === 'each' ? 'qty' : FOODS[k].u;
  const defaultAmt = k => FOODS[k].u === 'each' ? 1 : 100;

  function macros(key, amt){
    const f = FOODS[key], k = amt / f.per;
    return { kcal:f.kcal * k, p:f.p * k, c:f.c * k, f:f.f * k, fb:(f.fb || 0) * k };
  }
  const add = (a, b) => ({ kcal:a.kcal + b.kcal, p:a.p + b.p, c:a.c + b.c, f:a.f + b.f, fb:a.fb + b.fb });
  const ZERO = { kcal:0, p:0, c:0, f:0, fb:0 };
  const mealSum = m => day[m].reduce((s, [k, a]) => add(s, macros(k, a)), ZERO);
  const targets = () => window.ibTargets || SAMPLE;
  const keto = () => targets().style === 'keto';

  function findFood(text){
    const q = text.trim().toLowerCase();
    if (!q) return null;
    return keys.find(k => FOODS[k].name.toLowerCase() === q) ||
           keys.find(k => FOODS[k].name.toLowerCase().startsWith(q)) ||
           keys.find(k => q.split(/\s+/).every(w => FOODS[k].name.toLowerCase().includes(w))) || null;
  }

  $('byo-foods').innerHTML = keys.map(k => '<option value="'+esc(label(k))+'">').join('');

  function render(){
    $('byo-meals').innerHTML = MEALS.map(([id, name]) => {
      const sum = mealSum(id);
      const rows = day[id].map(([k, a], i) => {
        const m = macros(k, a);
        return '<div class="byo-row">' +
          '<span class="byo-food">'+esc(label(k))+'</span>' +
          '<span class="byo-amt"><input type="number" class="field" min="0" step="'+(FOODS[k].u === 'each' ? 1 : 5)+'" value="'+a+'" data-meal="'+id+'" data-i="'+i+'" aria-label="Amount of '+esc(label(k))+'"><span class="u">'+unit(k)+'</span></span>' +
          '<span class="byo-mac">'+fmt(m.kcal)+' kcal · '+fmt(m.p)+' g P</span>' +
          '<button type="button" class="byo-x" data-meal="'+id+'" data-i="'+i+'" aria-label="Remove '+esc(label(k))+'">×</button>' +
        '</div>';
      }).join('');
      return '<div class="byo-meal">' +
        '<div class="byo-head"><h3>'+name+'</h3><span class="mp-target">'+(day[id].length ? fmt(sum.kcal)+' kcal · '+fmt(sum.p)+' g P' : 'Nothing yet')+'</span></div>' +
        rows +
        '<form class="byo-add" data-meal="'+id+'">' +
          '<input class="field byo-search" list="byo-foods" placeholder="Add a food, e.g. oats" aria-label="Food to add to '+name+'">' +
          '<input class="field byo-qty" type="number" min="0" step="5" placeholder="100" aria-label="Amount">' +
          '<span class="byo-unit">g</span>' +
          '<button type="submit" class="seg-btn">Add</button>' +
        '</form>' +
        '<div class="byo-err" role="status"></div>' +
      '</div>';
    }).join('');
    totals();
  }

  function totals(){
    const t = targets();
    const sum = MEALS.reduce((s, [id]) => add(s, mealSum(id)), ZERO);
    const stat = (lbl, val, target, u, ceiling) => {
      const ok = ceiling ? val <= target * 1.05 : Math.abs(val - target) <= target * 0.05;
      return '<div class="mp-stat '+(ok ? 'ok' : 'off')+'"><span class="lbl">'+lbl+'</span><span class="val">'+fmt(val)+u+'</span>' +
        '<span class="of">'+(ceiling ? 'max ' : 'of ')+fmt(target)+u+'</span></div>';
    };
    $('byo-totals').innerHTML = stat('CALORIES', sum.kcal, t.kcal, '') + stat('PROTEIN', sum.p, t.protein, ' g') +
      (keto() ? stat('NET CARBS', Math.max(0, sum.c - sum.fb), t.netCarbs || 40, ' g', true) : stat('CARBS', sum.c, t.carbs, ' g')) +
      stat('FAT', sum.f, t.fat, ' g');
    const left = t.kcal - sum.kcal, pLeft = t.protein - sum.p;
    $('byo-left').textContent = !sum.kcal ? (t.sample ? 'Using sample targets. Set yours in the TDEE calculator.' : '')
      : (left >= 0 ? fmt(left)+' kcal left' : fmt(-left)+' kcal over') + ' · ' + (pLeft > 0 ? fmt(pLeft)+' g protein to go' : 'protein target hit');
  }

  // Events (delegated, since the meals re-render)
  $('byo-meals').addEventListener('input', e => {
    const el = e.target;
    if (el.classList.contains('byo-search')){
      const k = findFood(el.value), form = el.form;
      form.querySelector('.byo-unit').textContent = k ? unit(k) : 'g';
      form.querySelector('.byo-qty').placeholder = k ? defaultAmt(k) : 100;
      form.querySelector('.byo-qty').step = k && FOODS[k].u === 'each' ? 1 : 5;
    } else if (el.dataset.meal && el.type === 'number'){
      const v = parseFloat(el.value);
      day[el.dataset.meal][+el.dataset.i][1] = v > 0 ? v : 0;
      // Update this row and the totals without re-rendering, so the input keeps focus.
      const [k, a] = day[el.dataset.meal][+el.dataset.i], m = macros(k, a);
      el.closest('.byo-row').querySelector('.byo-mac').textContent = fmt(m.kcal)+' kcal · '+fmt(m.p)+' g P';
      const sum = mealSum(el.dataset.meal);
      el.closest('.byo-meal').querySelector('.byo-head .mp-target').textContent = fmt(sum.kcal)+' kcal · '+fmt(sum.p)+' g P';
      totals();
    }
  });
  $('byo-meals').addEventListener('submit', e => {
    e.preventDefault();
    const form = e.target, search = form.querySelector('.byo-search'), err = form.nextElementSibling;
    const k = findFood(search.value);
    if (!k){ err.textContent = search.value.trim() ? 'No food matches "'+search.value.trim()+'". Pick one from the list.' : 'Type a food to add.'; return; }
    const qty = parseFloat(form.querySelector('.byo-qty').value);
    day[form.dataset.meal].push([k, qty > 0 ? qty : defaultAmt(k)]);
    const meal = form.dataset.meal;
    render();
    // Keep typing in the same meal
    document.querySelector('.byo-add[data-meal="'+meal+'"] .byo-search').focus();
  });
  $('byo-meals').addEventListener('click', e => {
    const b = e.target.closest('.byo-x');
    if (!b) return;
    day[b.dataset.meal].splice(+b.dataset.i, 1);
    render();
  });

  $('byo-from-plan').addEventListener('click', () => {
    const plan = window.__ibMealPlan;
    if (!plan) return;
    MEALS.forEach(([id]) => { day[id] = []; });
    const bucket = slot => slot.pool === 'breakfast' ? 'breakfast' : slot.pool === 'lunch' ? 'lunch' : slot.pool === 'dinner' ? 'dinner' : 'snacks';
    plan.day(0).forEach(e => { if (e.slot.id !== 'treat') e.s.items.forEach(([k, a]) => day[bucket(e.slot)].push([k, a])); });
    render();
    $('byo-status').textContent = 'Copied in your meal plan picks. Change amounts or add foods below.';
  });
  $('byo-clear').addEventListener('click', () => {
    MEALS.forEach(([id]) => { day[id] = []; });
    render();
    $('byo-status').textContent = '';
  });
  $('byo-copy').addEventListener('click', async () => {
    const L = ['MY DAY'];
    MEALS.forEach(([id, name]) => {
      if (!day[id].length) return;
      const s = mealSum(id);
      L.push('', name.toUpperCase() + ' (' + fmt(s.kcal) + ' kcal, ' + fmt(s.p) + ' g protein)');
      day[id].forEach(([k, a]) => L.push('- ' + (FOODS[k].u === 'each' ? a + ' ' + (a === 1 ? FOODS[k].name : (FOODS[k].plural || FOODS[k].name + 's')) : a + ' ' + FOODS[k].u + ' ' + FOODS[k].name)));
    });
    const sum = MEALS.reduce((s, [id]) => add(s, mealSum(id)), ZERO);
    L.push('', 'Total: ' + fmt(sum.kcal) + ' kcal · ' + fmt(sum.p) + ' g P · ' + fmt(sum.c) + ' g C · ' + fmt(sum.f) + ' g F');
    try { await navigator.clipboard.writeText(L.join('\n')); $('byo-status').textContent = 'Copied.'; }
    catch(e){ $('byo-status').textContent = 'Your browser blocked copying.'; }
  });
  document.addEventListener('ib:targets', totals);

  render();
})();
