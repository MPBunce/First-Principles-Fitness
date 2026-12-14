// ---- TDEE calculator ----
(function(){
  const $ = id => document.getElementById(id);
  const state = { units:'imperial', sex:'m', goal:'maintain', style:'balanced' };
  const KETO_NET_CARBS = 40; // net carbs (total minus fiber) the meal planner stays under
  const KETO_CARBS = 60;     // g/day total carbs incl. fiber, used for the calorie math
  const GOALS = [
    { id:'cut-hard', name:'Aggressive cut', sub:'≈ 1 lb/week loss', delta:-500, cut:true },
    { id:'cut',      name:'Cut',            sub:'≈ 0.5 lb/week loss', delta:-250, cut:true },
    { id:'recomp',   name:'Body recomp',    sub:'lose fat slowly, keep or build muscle', delta:-200, cut:true },
    { id:'maintain', name:'Maintain',       sub:'hold your weight', delta:0 },
    { id:'lean-bulk',name:'Lean bulk',      sub:'≈ 0.25–0.5 lb/week gain', delta:250 },
    { id:'bulk',     name:'Bulk',           sub:'≈ 0.5–1 lb/week gain', delta:500 },
  ];

  function wireSeg(id, key, after){
    $(id).querySelectorAll('button').forEach(b=>b.addEventListener('click', ()=>{
      $(id).querySelectorAll('button').forEach(x=>x.classList.toggle('active', x === b));
      state[key] = b.dataset.v;
      if (after) after();
      calc();
    }));
  }

  function switchUnits(){
    const w = parseFloat($('t-weight').value);
    if (state.units === 'metric'){
      if (w) $('t-weight').value = Math.round(w / 2.20462 * 10) / 10;
      const inches = (parseFloat($('t-ft').value)||0) * 12 + (parseFloat($('t-in').value)||0);
      if (inches) $('t-cm').value = Math.round(inches * 2.54);
    } else {
      if (w) $('t-weight').value = Math.round(w * 2.20462);
      const cm = parseFloat($('t-cm').value);
      if (cm){ const inches = Math.round(cm / 2.54); $('t-ft').value = Math.floor(inches/12); $('t-in').value = inches % 12; }
    }
    $('w-label').firstChild.textContent = state.units === 'metric' ? 'WEIGHT (KG) ' : 'WEIGHT (LB) ';
    $('h-imperial').style.display = state.units === 'metric' ? 'none' : '';
    $('h-metric').style.display = state.units === 'metric' ? '' : 'none';
  }

  const fmt = n => Math.round(n).toLocaleString();
  let hasResults = false;

  function calc(){
    const age = parseFloat($('t-age').value);
    let kg, cm;
    if (state.units === 'metric'){
      kg = parseFloat($('t-weight').value);
      cm = parseFloat($('t-cm').value);
    } else {
      kg = parseFloat($('t-weight').value) / 2.20462;
      cm = ((parseFloat($('t-ft').value)||0) * 12 + (parseFloat($('t-in').value)||0)) * 2.54;
    }
    const act = parseFloat($('t-activity').value);
    const bf = parseFloat($('t-bf').value);

    const results = $('macro-out').closest('.card');
    if (!(age > 0 && kg > 0 && cm > 0)){
      // A field is blank, usually mid-edit. Keep the last results on screen (dimmed) rather than
      // clearing them: collapsing the panel shrinks the page and makes the form jump while typing.
      if (hasResults){ results.classList.add('stale'); return; }
      $('r-bmr').textContent = '—'; $('r-tdee').textContent = '—';
      $('goal-list').innerHTML = '';
      $('macro-out').innerHTML = '<div class="placeholder">Fill in age, weight and height to see your numbers.</div>';
      saveTargets(null);
      return;
    }

    hasResults = true;
    results.classList.remove('stale');
    const bmr = (bf > 0 && bf < 70)
      ? 370 + 21.6 * kg * (1 - bf/100)
      : 10*kg + 6.25*cm - 5*age + (state.sex === 'm' ? 5 : -161);
    const tdee = bmr * act;
    $('r-bmr').innerHTML = fmt(bmr) + ' <small>kcal</small>';
    $('r-tdee').innerHTML = fmt(tdee) + ' <small>kcal</small>';

    $('goal-list').innerHTML = GOALS.map(g=>
      '<button type="button" data-goal="'+g.id+'" class="'+(g.id === state.goal ? 'active' : '')+'">' +
        '<span>'+g.name+'<span class="sub">'+g.sub+'</span></span>' +
        '<span class="kcal">'+fmt(tdee + g.delta)+'</span></button>'
    ).join('');
    $('goal-list').querySelectorAll('button').forEach(b=>b.addEventListener('click', ()=>{ state.goal = b.dataset.goal; calc(); }));

    const goal = GOALS.find(g=>g.id === state.goal);
    const kcal = tdee + goal.delta;
    const lb = kg * 2.20462;
    const protein = lb * (goal.cut ? 1.0 : 0.8);
    const keto = state.style === 'keto';
    const carbs = keto ? KETO_CARBS : Math.max(0, (kcal - protein*4 - kcal*0.25) / 4);
    const fat = keto ? Math.max(0, (kcal - protein*4 - carbs*4) / 9) : kcal * 0.25 / 9;
    const pc = protein*4/kcal*100, fc = fat*9/kcal*100, cc = Math.max(0, 100 - pc - fc);
    const floor = state.sex === 'm' ? 1500 : 1200;

    $('macro-out').innerHTML =
      '<div class="macro-bar"><div class="m-p" style="width:'+pc+'%"></div><div class="m-c" style="width:'+cc+'%"></div><div class="m-f" style="width:'+fc+'%"></div></div>' +
      '<table class="macro-table">' +
        '<tr><td><span class="dot m-p"></span>Protein</td><td><b>'+fmt(protein)+' g</b></td><td>'+fmt(protein*4)+' kcal · '+Math.round(pc)+'%</td></tr>' +
        '<tr><td><span class="dot m-c"></span>Carbs</td><td><b>'+fmt(carbs)+' g</b>'+(keto ? '<div class="sub-note">≈ '+KETO_NET_CARBS+' g net</div>' : '')+'</td><td>'+fmt(carbs*4)+' kcal · '+Math.round(cc)+'%</td></tr>' +
        '<tr><td><span class="dot m-f"></span>Fat</td><td><b>'+fmt(fat)+' g</b></td><td>'+fmt(fat*9)+' kcal · '+Math.round(fc)+'%</td></tr>' +
      '</table>' +
      (kcal < floor ? '<div class="warn">That\'s below ~'+floor.toLocaleString()+' kcal. Very low intakes are hard to sustain and cost muscle, so consider a smaller deficit with more activity.</div>' : '');

    saveTargets({ kcal, protein, carbs, fat, goal: goal.name, style: state.style, netCarbs: keto ? KETO_NET_CARBS : null });
  }

  function saveTargets(t){
    const banner = $('food-targets');
    // Other tabs (the meal plan) size themselves from these numbers.
    window.ibTargets = t;
    window.ibMacroStyle = state.style;
    document.dispatchEvent(new CustomEvent('ib:targets', { detail: t }));
    if (!t){
      banner.innerHTML = 'Set your numbers in the <a href="#tdee" data-goto="tdee">TDEE calculator</a> and your daily targets will show up here.';
      return;
    }
    banner.innerHTML = '<b>Your targets ('+t.goal.toLowerCase()+(t.style === 'keto' ? ', keto' : '')+'):</b> '+fmt(t.kcal)+' kcal · '+fmt(t.protein)+' g protein · '+fmt(t.carbs)+' g carbs'+(t.netCarbs ? ' (≈'+t.netCarbs+' g net)' : '')+' · '+fmt(t.fat)+' g fat. <a href="#tdee" data-goto="tdee">Edit</a>';
  }

  wireSeg('units', 'units', switchUnits);
  wireSeg('sex', 'sex');
  wireSeg('macro-style', 'style');
  window.ibMacroStyle = state.style;
  ['t-age','t-weight','t-ft','t-in','t-cm','t-activity','t-bf'].forEach(id=>$(id).addEventListener('input', calc));
  calc();
})();
