// ---- TDEE calculator ----
(function(){
  const $ = id => document.getElementById(id);
  const state = { units:'imperial', sex:'m', goal:'maintain', style:'balanced', actMode:'simple' };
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
    const w = parseFloat($('t-weight').value), gw = parseFloat($('t-goalw').value);
    if (state.units === 'metric'){
      if (w) $('t-weight').value = Math.round(w / 2.20462 * 10) / 10;
      if (gw) $('t-goalw').value = Math.round(gw / 2.20462 * 10) / 10;
      const inches = (parseFloat($('t-ft').value)||0) * 12 + (parseFloat($('t-in').value)||0);
      if (inches) $('t-cm').value = Math.round(inches * 2.54);
    } else {
      if (w) $('t-weight').value = Math.round(w * 2.20462);
      if (gw) $('t-goalw').value = Math.round(gw * 2.20462);
      const cm = parseFloat($('t-cm').value);
      if (cm){ const inches = Math.round(cm / 2.54); $('t-ft').value = Math.floor(inches/12); $('t-in').value = inches % 12; }
    }
    $('w-label').firstChild.textContent = state.units === 'metric' ? 'WEIGHT (KG) ' : 'WEIGHT (LB) ';
    $('gw-label').firstChild.textContent = state.units === 'metric' ? 'GOAL WEIGHT (KG) ' : 'GOAL WEIGHT (LB) ';
    $('t-goalw').placeholder = state.units === 'metric' ? 'e.g. 77' : 'e.g. 170';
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
    // Activity multiplier: a single label, or built from job + steps + workouts.
    const detailed = state.actMode === 'detailed';
    $('act-simple').hidden = detailed; $('act-detailed').hidden = !detailed;
    const act = detailed
      ? 1.2 + parseFloat($('t-job').value) + parseFloat($('t-steps').value) + parseFloat($('t-train').value)
      : parseFloat($('t-activity').value);
    const actName = act < 1.3 ? 'sedentary' : act < 1.45 ? 'lightly active' : act < 1.62 ? 'moderately active' : act < 1.8 ? 'very active' : 'extremely active';
    $('act-mult').textContent = 'Activity multiplier ×' + act.toFixed(2) + ' (' + actName + ')';
    const bf = parseFloat($('t-bf').value);

    const results = $('macro-out').closest('.card');
    if (!(age > 0 && kg > 0 && cm > 0)){
      // A field is blank, usually mid-edit. Keep the last results on screen (dimmed) rather than
      // clearing them: collapsing the panel shrinks the page and makes the form jump while typing.
      if (hasResults){ results.classList.add('stale'); return; }
      $('r-bmr').textContent = '—'; $('r-tdee').textContent = '—';
      $('goal-list').innerHTML = '';
      $('macro-out').innerHTML = '<div class="placeholder">Fill in age, weight and height to see your numbers.</div>';
      $('goal-out').innerHTML = '';
      saveTargets(null);
      return;
    }

    hasResults = true;
    results.classList.remove('stale');
    // BMR at any body weight (used for today and for the plan-to-goal projection).
    // With body fat, lean mass is assumed to stay the same as weight changes.
    const bmrAt = w => (bf > 0 && bf < 70)
      ? 370 + 21.6 * kg * (1 - bf/100)
      : 10*w + 6.25*cm - 5*age + (state.sex === 'm' ? 5 : -161);
    const bmr = bmrAt(kg);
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
    const keto = state.style === 'keto';
    const kcal = tdee + goal.delta;
    const { protein, carbs, fat } = macrosFor(kcal, kg, goal);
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

    const phases = planPhases(kg, goal, w => bmrAt(w) * act);
    $('goal-out').innerHTML = goalOut(kg, cm, goal, phases);
    saveTargets({ kcal, protein, carbs, fat, tdee, goal: goal.name, style: state.style, netCarbs: keto ? KETO_NET_CARBS : null,
      phases: phases && phases.list.length > 1 ? phases.list : null, goalWeight: phases ? phases.goalLabel : null });
  }

  function macrosFor(kcal, kg, goal){
    const protein = kg * 2.20462 * (goal.cut ? 1.0 : 0.8);
    const keto = state.style === 'keto';
    const carbs = keto ? KETO_CARBS : Math.max(0, (kcal - protein*4 - kcal*0.25) / 4);
    const fat = keto ? Math.max(0, (kcal - protein*4 - carbs*4) / 9) : kcal * 0.25 / 9;
    return { protein, carbs, fat };
  }

  const showW = k => state.units === 'metric' ? (Math.round(k * 10) / 10) + ' kg' : Math.round(k * 2.20462) + ' lb';

  // Plan to goal: walk forward week by week. Each phase eats at (TDEE at the phase's starting weight
  // + the goal's offset); within a phase the gap shrinks as weight changes, so progress slows,
  // then the next phase resets calories for the new weight. Returns null when there's no valid goal.
  function planPhases(kg, goal, tdeeAt){
    const gwRaw = parseFloat($('t-goalw').value);
    if (!(gwRaw > 0) || goal.delta === 0) return null;
    const gkg = state.units === 'metric' ? gwRaw : gwRaw / 2.20462;
    const dir = Math.sign(gkg - kg);
    if (Math.abs(gkg - kg) < 0.5 || dir !== Math.sign(goal.delta)) return null;
    const est = Math.abs(gkg - kg) / Math.abs(goal.delta * 7 / 7700);
    const len = est <= 32 ? 4 : est <= 64 ? 8 : 12; // keep it to roughly 8 phases or fewer
    const list = [];
    let w = kg, week = 0, reached = false;
    while (!reached && week < 156){
      const start = w, tdee = tdeeAt(w), kcal = tdee + goal.delta;
      let n = 0;
      while (n < len){
        w += (kcal - tdeeAt(w)) * 7 / 7700; n++; week++;
        if ((gkg - w) * dir <= 0){ reached = true; break; }
      }
      const m = macrosFor(kcal, start, goal);
      list.push(Object.assign({ phase: list.length + 1, fromWeek: week - n + 1, toWeek: week, startKg: start, endKg: w,
        startLabel: showW(start), endLabel: showW(reached ? gkg : w), kcal, tdee, goal: goal.name, style: state.style,
        netCarbs: state.style === 'keto' ? KETO_NET_CARBS : null }, m));
    }
    return { list, weeks: week, reached, gkg, goalLabel: showW(gkg) };
  }

  // Healthy-weight range (BMI 18.5-24.9) and the timeline / phase table for the goal weight.
  function goalOut(kg, cm, goal, phases){
    const metric = state.units === 'metric';
    const show = k => metric ? (Math.round(k * 10) / 10) + ' kg' : Math.round(k * 2.20462) + ' lb';
    const m = cm / 100, bmi = kg / (m * m);
    const lo = 18.5 * m * m, hi = 24.9 * m * m;
    const out = ['<div class="go-row"><span class="go-lbl">HEALTHY WEIGHT RANGE</span><span><b>'+show(lo)+' – '+show(hi)+'</b> for your height · your BMI is '+bmi.toFixed(1)+'</span></div>'];
    const gwRaw = parseFloat($('t-goalw').value);
    if (gwRaw > 0){
      const gkg = metric ? gwRaw : gwRaw / 2.20462;
      const diff = gkg - kg; // + means gaining
      const perWeekKg = goal.delta * 7 / 7700;
      let msg;
      if (Math.abs(diff) < 0.5) msg = 'You\'re already at your goal weight. Maintain or recomp from here.';
      else if (goal.delta === 0) msg = 'Maintaining keeps your weight about where it is. Pick a cut or bulk to move toward '+show(gkg)+'.';
      else if (Math.sign(diff) !== Math.sign(perWeekKg)) msg = 'Your goal weight is '+(diff < 0 ? 'below' : 'above')+' your current weight, but '+goal.name.toLowerCase()+' '+(perWeekKg < 0 ? 'loses' : 'gains')+' weight. Pick a '+(diff < 0 ? 'cut' : 'bulk')+' instead.';
      else if (phases){
        const weeks = phases.weeks;
        const when = new Date(Date.now() + weeks * 7 * 864e5).toLocaleDateString(undefined, { month:'long', year:'numeric' });
        const rate = k => metric ? Math.abs(k).toFixed(2)+' kg' : (Math.abs(k) * 2.20462).toFixed(1)+' lb';
        msg = phases.reached
          ? '<b>About '+weeks+' weeks</b> to reach '+show(gkg)+', so around <b>'+when+'</b>. You start at about '+rate(perWeekKg)+' a week; calories are reset every '+(phases.list[0].toWeek)+' weeks as your weight changes.'
          : 'At this pace you\'d still be short of '+show(gkg)+' after 3 years. Pick a faster goal, or set a nearer target first.';
        if (goal.id === 'recomp') msg += ' A recomp loses slowly on purpose, since the aim is fat loss while you build muscle.';
      }
      if (gkg < lo) msg += ' <span class="go-warn">That goal is below the healthy range for your height.</span>';
      out.push('<div class="go-row"><span class="go-lbl">TIMELINE</span><span>'+msg+'</span></div>');
      if (phases && phases.list.length > 1){
        const floor = state.sex === 'm' ? 1500 : 1200;
        out.push('<div class="go-row"><span class="go-lbl">PLAN TO GOAL</span><div class="table-scroll"><table class="phase-table">' +
          '<thead><tr><th>PHASE</th><th>WEEKS</th><th class="n">START</th><th class="n">CALORIES</th><th class="n">PROTEIN</th></tr></thead><tbody>' +
          phases.list.map(p => '<tr><td>'+p.phase+'</td><td>'+p.fromWeek+'–'+p.toWeek+'</td><td class="n">'+p.startLabel+'</td>' +
            '<td class="n'+(p.kcal < floor ? ' low' : '')+'">'+fmt(p.kcal)+'</td><td class="n">'+fmt(p.protein)+' g</td></tr>').join('') +
          '</tbody></table></div>' +
          '<span class="go-fine">Each phase has its own meal plan in the <a href="#food" data-goto="food">meal planner</a>, and you can print the whole plan as one PDF.</span></div>');
      }
    }
    out.push('<div class="go-fine">BMI doesn\'t account for muscle, so lifters often sit above the range while lean. Treat it as a rough guide.</div>');
    return '<div class="goal-out">'+out.join('')+'</div>';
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
  wireSeg('activity-mode', 'actMode');
  window.ibMacroStyle = state.style;
  ['t-age','t-weight','t-ft','t-in','t-cm','t-activity','t-bf','t-job','t-steps','t-train','t-goalw'].forEach(id=>$(id).addEventListener('input', calc));
  calc();
})();
