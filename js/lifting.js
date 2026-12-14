// ---- Lifting tab: four simple programs, a week-by-week plan, PDF/Excel logs, and a program directory ----
(function(){
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));

  // Main barbell lifts: the ones with a starting weight that the plan adds to.
  // inc = how much to add each time the lift is done heavy. Lower body moves faster than upper.
  const LIFTS = {
    squat:    { name:'Squat',          inc:{ lb:5,   kg:2.5 },  ratio:0.5 },
    bench:    { name:'Bench press',    inc:{ lb:2.5, kg:1.25 }, ratio:0.4 },
    deadlift: { name:'Deadlift',       inc:{ lb:5,   kg:2.5 },  ratio:0.75 },
    ohp:      { name:'Overhead press', inc:{ lb:2.5, kg:1.25 }, ratio:0.3 },
    row:      { name:'Barbell row',    inc:{ lb:2.5, kg:1.25 }, ratio:0.35 },
  };

  // Exercise helpers. M = main lift at its working weight, L = a lighter day for a main lift
  // (a share of that week's working weight), A = accessory (you pick the weight), B = bodyweight.
  const M = (lift, sets) => ({ lift, sets });
  const L = (lift, sets, pct) => ({ lift, sets, pct });
  const A = (name, sets, opt) => ({ name, sets, opt: !!opt });
  const B = (name, sets) => ({ name, sets, bw: true });
  const LP = '2 x 5, then 1 x 5+';

  const PROGRAMS = {
    phraks: {
      name: "Phrak's Greyskull LP",
      days: [
        { name:'Workout A', ex:[ M('ohp', LP), B('Chin-ups', LP), M('squat', LP), A('Barbell curl', '2 x 10–15', true) ] },
        { name:'Workout B', ex:[ M('bench', LP), M('row', LP), M('deadlift', '1 x 5+'), A('Triceps extension', '2 x 10–15', true) ] },
      ],
      // 3 days: A B A one week, B A B the next. 2 days: A then B every week.
      week: (w, n) => n === 2 ? [0, 1] : (w % 2 === 0 ? [0, 1, 0] : [1, 0, 1]),
      weekdays: n => n === 2 ? ['Mon', 'Thu'] : ['Mon', 'Wed', 'Fri'],
      rules: n => [
        '<b>Every workout:</b> add '+'{inc}'+' to each lift you did. The last set of each lift is "5+": do as many good reps as you can.',
        '<b>If the last set goes past 10 reps,</b> you can add double the usual jump next time.',
        '<b>If you can\'t get 5 reps on the last set,</b> take 10% off that lift and build back up. You\'ll usually beat your old reps on the way.',
        '<b>Chin-ups:</b> once you get 3 sets of 5+, start adding weight with a belt or a dumbbell between your feet. Can\'t do one yet? Do slow negatives or use a band.',
        '<b>Curls and triceps are optional.</b> Add them if you have the time; skip them if you don\'t.',
        n === 2 ? '<b>On 2 days a week</b> each lift is trained once a week, so progress is slower but steady. Move to 3 days when you can.' : '<b>3 days a week:</b> the workouts alternate, so a lift you do twice this week you do once next week.',
      ],
    },
    ul: {
      name: 'Upper / Lower',
      days: [
        { name:'Upper A', ex:[ M('bench', '3 x 5'), M('row', '3 x 5'), A('Incline dumbbell press', '3 x 8–12'), A('Lat pulldown or pull-ups', '3 x 8–12'), A('Lateral raise', '3 x 12–15'), A('Barbell curl', '3 x 10–12') ] },
        { name:'Lower A', ex:[ M('squat', '3 x 5'), A('Romanian deadlift', '3 x 8–10'), A('Leg press', '3 x 10–12'), A('Leg curl', '3 x 10–12'), A('Standing calf raise', '3 x 12–15'), B('Plank', '3 x 30–60 sec') ] },
        { name:'Upper B', ex:[ M('ohp', '3 x 5'), L('bench', '3 x 8', 0.85), B('Pull-ups (or lat pulldown)', '3 x 6–10'), A('Seated cable row', '3 x 10–12'), A('Face pull', '3 x 15'), A('Triceps pressdown', '3 x 10–12') ] },
        { name:'Lower B', ex:[ M('deadlift', '2 x 5'), L('squat', '3 x 8', 0.85), A('Bulgarian split squat', '3 x 8–12 each leg'), A('Leg curl', '3 x 10–12'), A('Seated calf raise', '3 x 12–15'), B('Hanging knee raise', '3 x 10–15') ] },
      ],
      week: () => [0, 1, 2, 3],
      weekdays: () => ['Mon', 'Tue', 'Thu', 'Fri'],
    },
    ul5: {
      name: 'Upper / Lower + Arms & Shoulders',
      days: null, // filled in below from the 4-day version
      week: () => [0, 1, 2, 3, 4],
      weekdays: () => ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
    },
    ppl: {
      name: 'Push / Pull / Legs',
      days: [
        { name:'Push A', ex:[ M('bench', '3 x 5'), L('ohp', '3 x 8', 0.85), A('Incline dumbbell press', '3 x 8–12'), A('Lateral raise', '3 x 12–15'), A('Triceps pressdown', '3 x 10–12') ] },
        { name:'Pull A', ex:[ M('deadlift', '2 x 5'), B('Pull-ups (or lat pulldown)', '3 x 6–10'), A('Seated cable row', '3 x 10–12'), A('Face pull', '3 x 15'), A('Barbell curl', '3 x 10–12') ] },
        { name:'Legs A', ex:[ M('squat', '3 x 5'), A('Romanian deadlift', '3 x 8–10'), A('Leg press', '3 x 10–12'), A('Leg curl', '3 x 10–12'), A('Standing calf raise', '3 x 12–15') ] },
        { name:'Push B', ex:[ M('ohp', '3 x 5'), L('bench', '3 x 8', 0.85), A('Dips', '3 x 8–12'), A('Lateral raise', '3 x 12–15'), A('Overhead triceps extension', '3 x 10–12') ] },
        { name:'Pull B', ex:[ M('row', '3 x 5'), A('Lat pulldown', '3 x 10–12'), A('One-arm dumbbell row', '3 x 10–12'), A('Rear delt fly', '3 x 15'), A('Hammer curl', '3 x 10–12') ] },
        { name:'Legs B', ex:[ L('squat', '3 x 8', 0.85), A('Bulgarian split squat', '3 x 8–12 each leg'), A('Hip thrust', '3 x 10–12'), A('Leg curl', '3 x 10–12'), A('Seated calf raise', '3 x 12–15') ] },
      ],
      week: () => [0, 1, 2, 3, 4, 5],
      weekdays: () => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    },
  };
  PROGRAMS.ul5.days = PROGRAMS.ul.days.concat([
    { name:'Arms & Shoulders', ex:[ A('Seated dumbbell press', '3 x 8–12'), A('Lateral raise', '4 x 12–15'), A('Rear delt fly', '3 x 15'),
      A('EZ-bar curl', '3 x 8–12'), A('Skull crusher', '3 x 8–12'), A('Hammer curl', '3 x 10–12'), A('Triceps pressdown', '3 x 10–12') ] },
  ]);
  const WEEKLY_RULES = [
    '<b>Main lifts (3 x 5 and 2 x 5):</b> when you get every rep, add {inc} next week.',
    '<b>Stalled two weeks running</b> on a lift? Take 10% off it and build back up.',
    '<b>Lighter sets (3 x 8)</b> are worked out as 85% of that week\'s main weight, so they climb with it.',
    '<b>Everything else:</b> pick a weight that leaves 1–2 reps in the tank. When you hit the top of the rep range on every set, go up a little next time.',
    '<b>Rest</b> 2–3 minutes between main-lift sets and 1–2 minutes on the rest.',
  ];
  PROGRAMS.ul.rules = PROGRAMS.ul5.rules = PROGRAMS.ppl.rules = () => WEEKLY_RULES;
  PROGRAMS.ul5.extraRule = '<b>The arms &amp; shoulders day</b> is pump work: lighter weights, controlled reps, short rests. Pair a curl with a triceps move to save time.';
  PROGRAMS.ppl.extraRule = '<b>Short on time?</b> Run Push, Pull, Legs once a week (3 days) and progress the main lifts every week anyway.';

  // ---- state from the form ----
  const radio = name => (document.querySelector('input[name="'+name+'"]:checked') || {}).value;
  const units = () => radio('lf-units') || 'lb';
  const progId = () => radio('lf-program') || 'phraks';
  const nDays = () => Number(radio('lf-days') || 3);
  const weeks = () => Number($('lf-weeks').value) || 8;
  const start = lift => Math.max(0, parseFloat($('lf-' + lift).value) || 0);
  let previewWeek = 0;

  const step = () => units() === 'kg' ? 2.5 : 5; // round lighter sets to plates you have
  const fmtW = w => (Math.round(w * 100) / 100).toString() + ' ' + units();

  // Build every session: weeks -> sessions -> exercises with weights filled in.
  function build(){
    const p = PROGRAMS[progId()], n = nDays(), u = units(), heavy = {}, out = [];
    for (let w = 0; w < weeks(); w++){
      const days = p.weekdays(n);
      out.push(p.week(w, n).map((di, i) => {
        const day = p.days[di];
        const ex = day.ex.map(e => {
          if (!e.lift) return { name: e.name, sets: e.sets, weight: e.bw ? 'Bodyweight' : '', opt: e.opt };
          const lift = LIFTS[e.lift], done = heavy[e.lift] || 0;
          const cur = start(e.lift) + lift.inc[u] * done;
          if (e.pct){
            // 85% of the most recent working weight for this lift (this week's, not next week's).
            const last = done ? cur - lift.inc[u] : cur;
            const light = Math.round(last * e.pct / step()) * step();
            return { name: lift.name + ' (lighter)', sets: e.sets, weight: fmtW(light), lift: e.lift };
          }
          heavy[e.lift] = done + 1;
          return { name: lift.name, sets: e.sets, weight: fmtW(cur), lift: e.lift, main: true };
        });
        return { weekday: days[i], name: day.name, ex };
      }));
    }
    return out;
  }

  const usedLifts = () => {
    const set = new Set();
    PROGRAMS[progId()].days.forEach(d => d.ex.forEach(e => e.lift && set.add(e.lift)));
    return set;
  };

  function rulesHtml(){
    const p = PROGRAMS[progId()], u = units();
    const inc = LIFTS.squat.inc[u] + ' ' + u + ' to squat and deadlift and ' + LIFTS.bench.inc[u] + ' ' + u + ' to the upper-body lifts';
    const list = p.rules(nDays()).concat(p.extraRule ? [p.extraRule] : []).map(r => r.replace('{inc}', inc));
    return '<b>How to run it</b><ul>' + list.map(r => '<li>' + r + '</li>').join('') + '</ul>';
  }

  function scheduleText(){
    const p = PROGRAMS[progId()], days = p.weekdays(nDays());
    const pattern = progId() === 'phraks' && nDays() === 3 ? 'Workouts alternate: A B A one week, B A B the next.' :
      p.week(0, nDays()).map((di, i) => days[i] + ' ' + p.days[di].name).join(' · ');
    return '<div class="lf-sched-name">' + esc(p.name) + '</div>' +
      '<div class="lf-sched-meta">' + days.length + ' days a week (' + days.join(', ') + ') · ' + weeks() + ' weeks</div>' +
      '<div class="lf-sched-pattern">' + esc(pattern) + '</div>';
  }

  function render(){
    // Days option only applies to Phrak's.
    $('lf-days-ctl').hidden = progId() !== 'phraks';
    const used = usedLifts();
    document.querySelectorAll('#lf-weights label').forEach(l => { l.hidden = !used.has(l.dataset.lift); });
    if (previewWeek >= weeks()) previewWeek = 0;
    $('lf-week-pills').innerHTML = Array.from({ length: weeks() }, (_, i) =>
      '<label><input type="radio" class="sr-only" name="lf-week" value="'+i+'"'+(i === previewWeek ? ' checked' : '')+'><span>Week '+(i + 1)+'</span></label>').join('');
    $('lf-schedule').innerHTML = scheduleText();
    const plan = build()[previewWeek];
    $('lf-plan').innerHTML = plan.map(s =>
      '<div class="lf-day"><div class="lf-day-head"><span class="lf-weekday">'+s.weekday+'</span><span class="lf-day-name">'+esc(s.name)+'</span></div>' +
      '<table class="lf-table"><tbody>' + s.ex.map(e =>
        '<tr class="'+(e.main ? 'is-main' : '')+(e.opt ? ' is-opt' : '')+'"><td>'+esc(e.name)+(e.opt ? ' <span class="lf-opt">optional</span>' : '')+'</td>' +
        '<td class="lf-sets">'+esc(e.sets)+'</td><td class="lf-w">'+(e.weight ? esc(e.weight) : '<span class="lf-dim">your pick</span>')+'</td></tr>').join('') +
      '</tbody></table></div>').join('');
    $('lf-rules').innerHTML = rulesHtml();
    updateSuggestNote();
  }

  // ---- starting weights from the TDEE tab's bodyweight ----
  function bodyweight(){
    const w = parseFloat($('t-weight').value);
    if (!(w > 0)) return null;
    const metric = document.querySelector('#units button.active').dataset.v === 'metric';
    return units() === 'kg' ? (metric ? w : w / 2.20462) : (metric ? w * 2.20462 : w);
  }
  function updateSuggestNote(){
    const bw = bodyweight();
    $('lf-suggest').disabled = !bw;
    $('lf-suggest-note').innerHTML = bw
      ? 'Uses your ' + Math.round(bw) + ' ' + units() + ' from the TDEE tab to fill in light, safe starting weights.'
      : 'Enter your weight on the <a href="#tdee" data-goto="tdee">TDEE tab</a> to fill these in automatically.';
  }
  $('lf-suggest').addEventListener('click', () => {
    const bw = bodyweight(); if (!bw) return;
    const female = document.querySelector('#sex button.active').dataset.v === 'f';
    const bar = units() === 'kg' ? 20 : 45;
    Object.entries(LIFTS).forEach(([k, l]) => {
      const el = $('lf-' + k);
      el.value = Math.max(bar, Math.floor(bw * l.ratio * (female ? 0.65 : 1) / step()) * step());
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    $('lf-suggest-note').textContent = 'Filled in. These should feel easy for the first week or two, which is the point.';
  });

  // Switching units converts the weights you've typed.
  let lastUnits = units();
  function onUnits(){
    const u = units(); if (u === lastUnits) return;
    const f = u === 'kg' ? 1 / 2.20462 : 2.20462, r = u === 'kg' ? 2.5 : 5;
    Object.keys(LIFTS).forEach(k => { const el = $('lf-' + k); el.value = Math.round(start(k) * f / r) * r; });
    lastUnits = u;
  }

  // ---- exports ----
  const fileBase = () => 'first-principles-fitness-' + progId() + (progId() === 'phraks' ? '-' + nDays() + 'day' : '') + '-' + weeks() + 'wk';

  function downloadPDF(){
    const status = $('lf-status');
    if (!window.jspdf){ status.textContent = 'The PDF library could not be loaded. Check your connection and try again.'; return; }
    const doc = new window.jspdf.jsPDF({ unit:'pt', format:'letter' });
    const W = 612, H = 792, Mg = 48, CW = W - Mg * 2;
    const INK = [47,58,44], DIM = [107,117,100], ACCENT = [94,122,76], RULE = [221,213,196];
    const p = PROGRAMS[progId()], all = build();
    let y = Mg;
    const ensure = need => { if (y + need > H - Mg - 20){ doc.addPage(); y = Mg; } };

    doc.setFont('helvetica','bold'); doc.setFontSize(22); doc.setTextColor(...INK);
    doc.text(p.name + ': ' + weeks() + '-Week Log', Mg, y + 14);
    doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(...DIM);
    const days = p.weekdays(nDays());
    doc.text(days.length + ' days a week (' + days.join(', ') + '). Write the reps you got in the boxes.', Mg, y + 32);
    const starts = [...usedLifts()].map(k => LIFTS[k].name + ' ' + fmtW(start(k))).join(' · ');
    doc.text(doc.splitTextToSize('Starting weights: ' + starts, CW), Mg, y + 46);
    y += 70;
    // How-to box
    const rules = rulesHtml().replace(/<li>/g, '\n• ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/^How to run it/, '').trim().split('\n');
    doc.setFont('helvetica','bold'); doc.setFontSize(11); doc.setTextColor(...INK); doc.text('How to run it', Mg, y); y += 14;
    doc.setFont('helvetica','normal'); doc.setFontSize(9.5);
    rules.forEach(r => doc.splitTextToSize(r, CW).forEach(l => { doc.text(l, Mg, y); y += 12; }));
    doc.setDrawColor(...ACCENT); doc.setLineWidth(2); doc.line(Mg, y + 2, W - Mg, y + 2);
    y += 22;

    const col = { ex: Mg, sets: Mg + 210, w: Mg + 310, reps: Mg + 400 };
    all.forEach((week, wi) => {
      ensure(20 + 40 + week[0].ex.length * 20); // keep the week heading with its first workout
      doc.setFont('helvetica','bold'); doc.setFontSize(15); doc.setTextColor(...INK);
      doc.text('Week ' + (wi + 1), Mg, y + 6); y += 20;
      week.forEach(s => {
        ensure(26 + s.ex.length * 20);
        doc.setFillColor(...ACCENT); doc.roundedRect(Mg, y, CW, 20, 5, 5, 'F');
        doc.setFont('helvetica','bold'); doc.setFontSize(10.5); doc.setTextColor(255,255,255);
        doc.text(s.weekday.toUpperCase() + '  ·  ' + s.name.toUpperCase(), Mg + 8, y + 14);
        doc.setFont('helvetica','normal'); doc.setFontSize(8.5);
        doc.text('SETS x REPS', col.sets, y + 14); doc.text('WEIGHT', col.w, y + 14); doc.text('REPS DONE', col.reps, y + 14);
        y += 32;
        s.ex.forEach(e => {
          doc.setFont('helvetica', e.main ? 'bold' : 'normal'); doc.setFontSize(10); doc.setTextColor(...INK);
          doc.text(doc.splitTextToSize(e.name + (e.opt ? ' (optional)' : ''), 200)[0], col.ex, y);
          doc.setFont('helvetica','normal'); doc.setTextColor(...DIM);
          doc.text(e.sets, col.sets, y);
          doc.setTextColor(...INK); doc.text(e.weight || '______', col.w, y);
          const sets = parseInt(e.sets, 10) + (/then 1/.test(e.sets) ? 1 : 0) || 3;
          doc.setDrawColor(...DIM); doc.setLineWidth(0.6);
          for (let k = 0; k < Math.min(sets, 5); k++) doc.rect(col.reps + k * 26, y - 10, 20, 14);
          y += 20;
        });
        doc.setDrawColor(...RULE); doc.setLineWidth(0.5); doc.line(Mg, y - 8, W - Mg, y - 8);
        y += 8;
      });
      y += 8;
    });
    const pages = doc.getNumberOfPages();
    for (let pg = 1; pg <= pages; pg++){
      doc.setPage(pg);
      doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(...DIM);
      doc.text('First Principles Fitness  ·  mpbunce.github.io/First-Principles-Fitness', Mg, H - 28);
      doc.text('Page ' + pg + ' of ' + pages, W - Mg, H - 28, { align:'right' });
    }
    doc.save(fileBase() + '.pdf');
    status.textContent = 'Downloaded. Check your downloads folder.';
    return doc;
  }

  function downloadXLSX(){
    const status = $('lf-status');
    if (!window.XLSX){ status.textContent = 'The spreadsheet library could not be loaded. Check your connection and try again.'; return; }
    const wb = XLSX.utils.book_new(), p = PROGRAMS[progId()];
    const about = [[p.name], [scheduleText().replace(/<\/div>/g, '  ').replace(/<[^>]+>/g, '').trim()], [], ['Starting weights']]
      .concat([...usedLifts()].map(k => [LIFTS[k].name, fmtW(start(k))]))
      .concat([[], ['How to run it']])
      .concat(rulesHtml().split('<li>').slice(1).map(r => [r.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&')]));
    const s0 = XLSX.utils.aoa_to_sheet(about); s0['!cols'] = [{ wch: 90 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(wb, s0, 'How to run it');
    build().forEach((week, wi) => {
      const rows = [['Day', 'Workout', 'Exercise', 'Sets x reps', 'Weight', 'Reps done', 'Notes']];
      week.forEach(s => s.ex.forEach((e, i) => rows.push([i ? '' : s.weekday, i ? '' : s.name, e.name + (e.opt ? ' (optional)' : ''), e.sets, e.weight, '', ''])));
      const sh = XLSX.utils.aoa_to_sheet(rows);
      sh['!cols'] = [{ wch: 6 }, { wch: 18 }, { wch: 30 }, { wch: 18 }, { wch: 12 }, { wch: 18 }, { wch: 24 }];
      XLSX.utils.book_append_sheet(wb, sh, 'Week ' + (wi + 1));
    });
    XLSX.writeFile(wb, fileBase() + '.xlsx');
    status.textContent = 'Downloaded. Check your downloads folder.';
  }

  // ---- program directory ----
  const DIR = [
    ['Starting Strength', 'Beginner', [3, 3], 'Strength', 'Squat every session, alternating bench/press and deadlift. Three sets of five and add weight each workout. The classic novice program.'],
    ['StrongLifts 5x5', 'Beginner', [3, 3], 'Strength', 'Two alternating full-body workouts of five sets of five. Very simple and popular, though the volume gets hard as weights climb.'],
    ['Greyskull LP (original)', 'Beginner', [3, 3], 'Strength', 'The program Phrak\'s is based on: sets of five finished with an AMRAP set and a built-in reset when you stall.'],
    ['GZCLP', 'Beginner', [3, 4], 'Both', 'A heavy main lift, a lighter volume lift and high-rep accessories each day. Changes rep schemes instead of resetting when you stall.'],
    ['5/3/1 for Beginners', 'Beginner', [3, 3], 'Both', 'Monthly waves based on a training max, two main lifts a session plus back-off sets. Steady and hard to burn out on.'],
    ['Ivysaur 4-4-8', 'Beginner', [3, 3], 'Both', 'A novice program mixing heavy fours and lighter eights with AMRAP finishers. A bit more muscle-building than pure 5x5.'],
    ['Fierce 5 (Novice)', 'Beginner', [3, 3], 'Both', 'Alternating A/B full-body days with front squats, rows and a few accessories. Balanced and quick to run.'],
    ['Bodyweight Fitness Recommended Routine', 'Beginner', [3, 3], 'General', 'A full-body routine using pull-ups, dips, rows and squats with progressions. Good if you train at home without a barbell.'],
    ['Reddit PPL (Metallicadpa)', 'Beginner', [6, 6], 'Size', 'A six-day push/pull/legs with linear progression on the big lifts. Lots of volume for beginners with time to train.'],
    ['Generic Bulking Routine (Lyle McDonald)', 'Intermediate', [4, 4], 'Size', 'A plain upper/lower split with moderate weights and volume. Built for steady muscle gain on a calorie surplus.'],
    ['PHUL', 'Intermediate', [4, 4], 'Both', 'Power Hypertrophy Upper Lower: two heavy days and two higher-rep days a week.'],
    ['PHAT', 'Intermediate', [5, 5], 'Both', 'Power Hypertrophy Adaptive Training: two power days and three bodypart hypertrophy days.'],
    ['Texas Method', 'Intermediate', [3, 3], 'Strength', 'A volume day, a light day and an intensity day where you aim for a new five-rep record each week.'],
    ['Madcow 5x5', 'Intermediate', [3, 3], 'Strength', 'Heavy, light and medium days with ramping sets and weekly progress. A common next step after a beginner program.'],
    ['5/3/1 Boring But Big', 'Intermediate', [4, 4], 'Both', 'One 5/3/1 main lift a day followed by five sets of ten with a moderate weight. Builds size and strength together.'],
    ['nSuns 5/3/1 LP', 'Intermediate', [4, 6], 'Strength', 'High-volume 5/3/1 variant where your AMRAP sets decide how much weight to add each week. Tough but fast.'],
    ['GZCL Jacked & Tan 2.0', 'Intermediate', [4, 4], 'Both', 'A 12-week block that works through rep maxes, then uses them to set training weights. Strength and size.'],
    ['Building the Monolith', 'Intermediate', [3, 3], 'Size', 'A short, very demanding 5/3/1 variant with high-rep squats and lots of upper-back work.'],
    ['Bro split', 'Intermediate', [5, 5], 'Size', 'One muscle group a day (chest, back, shoulders, arms, legs). Simple to plan, lots of volume per muscle.'],
    ['Easy Strength (Dan John)', 'Intermediate', [5, 5], 'General', 'A few lifts done most days, light and never to failure. Good alongside sports or other training.'],
    ['Tactical Barbell', 'Intermediate', [3, 3], 'General', 'Strength blocks designed to fit around running and conditioning. Popular with military, police and fire.'],
    ['Stronger By Science programs', 'Intermediate', [3, 6], 'Both', 'Evidence-based templates that adjust weights from your reps each week. Several day counts to pick from.'],
    ['Juggernaut Method', 'Intermediate', [4, 4], 'Strength', 'Waves through tens, eights, fives and threes over 16 weeks, building toward heavier singles.'],
    ['Candito 6-Week Strength', 'Intermediate', [4, 4], 'Strength', 'A six-week block that finishes with testing new maxes. Good for a first powerlifting meet or test day.'],
    ['Smolov Jr', 'Advanced', [4, 4], 'Strength', 'A brutal three-week squat or bench specialisation. Big jumps in a short time; not for beginners.'],
    ['Sheiko', 'Advanced', [3, 4], 'Strength', 'High-frequency competition lifts at moderate weights for many sets. A staple of powerlifting coaching.'],
    ['Westside / Conjugate', 'Advanced', [4, 4], 'Strength', 'Max-effort and speed days with constantly rotating exercise variations. Best with good equipment and coaching.'],
    ['Arnold split', 'Advanced', [6, 6], 'Size', 'Chest and back, shoulders and arms, then legs, each twice a week. Very high volume bodybuilding training.'],
  ];
  // Must match slug() in tools/build_programs.py
  const slugOf = name => name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const GOAL_LABEL = { Strength:'Strength', Size:'Muscle size', Both:'Strength + size', General:'General fitness' };
  function renderDir(){
    const lvl = radio('lf-f-level') || '', days = radio('lf-f-days') || '', goal = radio('lf-f-goal') || '';
    const [lo, hi] = days ? days.split('-').map(Number) : [0, 99];
    const rows = DIR.filter(([, l, [a, b], g]) => (!lvl || l === lvl) && (!goal || g === goal) && (!days || (b >= lo && a <= (hi || lo))));
    const card = ([name, , [a, b], g, desc]) =>
      '<a class="lf-dir-item" href="programs/'+slugOf(name)+'.html"><h4>'+esc(name)+'</h4>' +
        '<div class="lf-dir-tags"><span>'+(a === b ? a : a + '–' + b)+' days a week</span><span>'+GOAL_LABEL[g]+'</span></div>' +
        '<p>'+esc(desc)+'</p>' +
        '<span class="lf-dir-link">Read more →</span></a>';
    const groups = ['Beginner', 'Intermediate', 'Advanced'].map(l => [l, rows.filter(r => r[1] === l)]).filter(([, r]) => r.length);
    $('lf-dir').innerHTML = groups.length ? groups.map(([l, r]) =>
      '<section class="lf-dir-group"><h3 class="lf-dir-level">'+l+' <span>'+r.length+' program'+(r.length === 1 ? '' : 's')+'</span></h3>' +
      '<div class="lf-dir-grid">'+r.map(card).join('')+'</div></section>').join('')
      : '<div class="placeholder">No programs match those filters. Try setting one back to Any.</div>';
  }

  // ---- wiring ----
  document.querySelectorAll('input[name="lf-program"], input[name="lf-days"], input[name="lf-units"]').forEach(r =>
    r.addEventListener('change', () => { onUnits(); previewWeek = 0; render(); }));
  $('lf-weeks').addEventListener('change', render);
  Object.keys(LIFTS).forEach(k => $('lf-' + k).addEventListener('input', render));
  $('lf-week-pills').addEventListener('change', e => { previewWeek = Number(e.target.value); render(); });
  $('lf-pdf').addEventListener('click', downloadPDF);
  $('lf-xlsx').addEventListener('click', downloadXLSX);
  document.querySelectorAll('.lf-filters input').forEach(r => r.addEventListener('change', renderDir));
  $('t-weight').addEventListener('input', updateSuggestNote);
  document.querySelectorAll('#units button, #sex button').forEach(b => b.addEventListener('click', () => setTimeout(updateSuggestNote)));

  render();
  renderDir();
  window.__ibLifting = { build, downloadPDF, downloadXLSX, PROGRAMS };
})();
