// ---- mode toggles ----
function wireToggle(groupId, weightFieldId){
  const group = document.getElementById(groupId);
  const field = document.getElementById(weightFieldId);
  group.querySelectorAll('button').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      group.querySelectorAll('button').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      field.style.display = btn.dataset.mode === 'wt' ? 'flex' : 'none';
    });
  });
}
// Daily Work method toggle (3 options) — custom wiring, not the generic 2-button wireToggle
const dailyMethodNote = document.getElementById('daily-method-note');
const dailyMethodNotes = {
  ladder: 'Ladders of 1-2-3 reps (rest as needed between), repeated for 3-5 ladders — stop a rep or two shy of the top rung\'s failure point, and add a rung or a ladder once it\'s easy.',
  fm: 'Multiple easy sets spread throughout the day, never to failure, one full day off per week. Add a set or a rep once the last rep of every set still feels easy.',
  twm: 'Assign a challenging-but-doable total rep count for the day per movement below, and chip away at it whenever you get a chance — never to failure. Raise the total once it stops feeling hard.'
};
const dailyRepLabels = {
  fm: 'REPS / SET',
  ladder: 'PEAK RUNG',
  twm: 'TOTAL REPS / DAY'
};
function updateDailyRepLabels(method){
  const fmSets = document.getElementById('fm-sets').value;
  document.querySelectorAll('[data-daily-rep-label]').forEach(label=>{
    label.textContent = method === 'fm' ? dailyRepLabels[method] + ' × ' + fmSets : dailyRepLabels[method];
  });
  document.getElementById('fm-set-control').style.display = method === 'fm' ? 'flex' : 'none';
}
document.querySelectorAll('#daily-method button').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('#daily-method button').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    dailyMethodNote.textContent = dailyMethodNotes[btn.dataset.mode];
    updateDailyRepLabels(btn.dataset.mode);
  });
});
document.getElementById('fm-sets').addEventListener('change', ()=>updateDailyRepLabels(getDailyMethod()));
updateDailyRepLabels(getDailyMethod());

// program-type toggle
const programNote = document.getElementById('program-mode-note');
const scheduleNote = document.getElementById('schedule-note');
const additionalStrengthTitle = document.getElementById('additional-strength-title');
const additionalStrengthNote = document.getElementById('additional-strength-note');
const lowerAddonsHeading = document.getElementById('lower-addons-heading');
const upperAddonsHeading = document.getElementById('upper-addons-heading');

function updateScheduleNote(mode = getProgramMode()){
  const squat = document.getElementById('squat-variant').value;
  const deadlift = document.getElementById('dl-variant').value;
  const bench = document.getElementById('bench-variant').value;
  const press = document.getElementById('press-variant').value;
  const pullup = document.getElementById('pullup-variant').value;
  const row = document.getElementById('row-variant').value;
  const progressionNote = 'Weights are projected assuming you hit every prescribed rep. If you reset on a lift mid-plan, restart that lift from 90% using the reset rule above.';

  if (mode === '3day'){
    scheduleNote.textContent = '3 sessions/week: ' + press + ' + ' + squat + ', ' + bench + ' + ' + deadlift + ', ' + press + ' + ' + squat + '. ' + progressionNote;
  } else if (mode === 'phraxture'){
    scheduleNote.textContent = '3 sessions/week: ' + press + ' + ' + squat + ' + ' + pullup + ', ' + bench + ' + ' + deadlift + ' + ' + row + ', then ' + press + ' + ' + squat + ' + ' + pullup + '. Bench and press swap places every other week; Phraks back lifts use 2x5, 1x5+ and progress independently.';
  } else {
    scheduleNote.textContent = '4 sessions/week: Day 1 Lower (' + squat + '), Day 2 Upper (' + press + ' or ' + bench + '), Day 3 Rest, Day 4 Lower (' + deadlift + '), Day 5 Upper (' + bench + ' or ' + press + '), Day 6 Rest, Day 7 Rest. ' + progressionNote;
  }
}

['squat-variant', 'dl-variant', 'bench-variant', 'press-variant', 'pullup-variant', 'row-variant'].forEach(id=>{
  document.getElementById(id).addEventListener('change', ()=>{
    updateScheduleNote();
    updateAdditionalStrengthLabels(getProgramMode());
  });
});

const fullBodyDayAPanel = document.getElementById('full-body-day-a-panel');
const fullBodyDayBPanel = document.getElementById('full-body-day-b-panel');
const upperLowerLowerPanel = document.getElementById('upper-lower-lower-panel');
const upperLowerUpperPanel = document.getElementById('upper-lower-upper-panel');
const mainLiftsGrid = document.getElementById('main-lifts-grid');
const phraksPullupCard = document.getElementById('phraks-pullup-card');
const phraksRowCard = document.getElementById('phraks-row-card');
const chestBackChoices = document.getElementById('chestback-choices');
const shouldersChoices = document.getElementById('shoulders-choices');
const armsChoices = document.getElementById('arms-choices');
const upperFocusNote = document.getElementById('upper-focus-note');
const upperFocusNotes = {
  shoulders: '4 sets Lateral Raise + 4 sets Rear Delt Fly, then 3 sets Barbell Curl + 3 sets Triceps Pressdown.',
  chestback: '4 sets Barbell Row (pull) + 4 sets Incline Press (push), then 3 sets Barbell Curl + 3 sets Triceps Pressdown.',
  arms: '4 sets Barbell Curl + 4 sets Triceps Pressdown, then 3 sets Lateral Raise + 3 sets Rear Delt Fly.'
};

function updateAdditionalStrengthLabels(mode){
  const isUpperLower = mode === '4day';
  const isFullBody = mode === '3day' || mode === 'phraxture';
  const isPhraks = mode === 'phraxture';
  mainLiftsGrid.classList.toggle('full-body-layout', isFullBody);
  mainLiftsGrid.classList.toggle('phraks-layout', isPhraks);
  additionalStrengthTitle.textContent = isUpperLower
    ? 'ADDITIONAL STRENGTH MOVEMENTS (TIED TO UPPER/LOWER DAYS)'
    : 'FULL-BODY DAY ACCESSORIES';
  additionalStrengthNote.textContent = isUpperLower
    ? 'Choose the lower accessory for each lower day, then select an upper focus and its exercise choices.'
    : 'Choose accessories separately for Day A (Squat + Press) and Day B (Deadlift + Bench).';
  lowerAddonsHeading.textContent = isUpperLower ? 'Lower Day Accessories' : 'Day A — ' + document.getElementById('squat-variant').value;
  upperAddonsHeading.textContent = isUpperLower ? 'Upper Day Accessories' : 'Day B — ' + document.getElementById('dl-variant').value;
  fullBodyDayAPanel.style.display = isFullBody ? '' : 'none';
  fullBodyDayBPanel.style.display = isFullBody ? '' : 'none';
  upperLowerLowerPanel.style.display = isUpperLower ? '' : 'none';
  upperLowerUpperPanel.style.display = isUpperLower ? 'flex' : 'none';
  phraksPullupCard.style.display = isPhraks ? '' : 'none';
  phraksRowCard.style.display = isPhraks ? '' : 'none';
}

function updateUpperFocusChoices(focus){
  chestBackChoices.style.display = focus === 'chestback' ? '' : 'none';
  shouldersChoices.style.display = focus === 'chestback' ? 'none' : '';
  armsChoices.style.display = '';
  chestBackChoices.style.order = '1';
  shouldersChoices.style.order = focus === 'shoulders' ? '1' : '2';
  armsChoices.style.order = focus === 'arms' ? '1' : '2';
}

document.querySelectorAll('#upper-focus button').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('#upper-focus button').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    upperFocusNote.textContent = upperFocusNotes[btn.dataset.mode];
    updateUpperFocusChoices(btn.dataset.mode);
  });
});
function getUpperFocus(){
  return document.querySelector('#upper-focus button.active').dataset.mode;
}
upperFocusNote.textContent = upperFocusNotes[getUpperFocus()];
updateUpperFocusChoices(getUpperFocus());

function getDayVariant(id){
  return document.getElementById(id).value;
}

document.querySelectorAll('#program-mode button').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('#program-mode button').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    updateAdditionalStrengthLabels(btn.dataset.mode);
    updateScheduleNote(btn.dataset.mode);
    if (btn.dataset.mode === '3day'){
      programNote.textContent = 'The book\'s original template: Press+Squat, Bench+Deadlift, Press+Squat — three sessions a week, with Bench and Press swapping which day they land on every other week so both get equal work.';
    } else if (btn.dataset.mode === 'phraxture'){
      programNote.textContent = 'A 3-day variation: press and squat on the outer days, bench and deadlift in the middle. Bench and press swap places every other week; pull-ups (or negatives) and rows progress independently with the same 2.5 lb upper-body increment.';
    } else {
      programNote.textContent = 'A 4-day split adapted to Upper/Lower: Lower, Upper, rest, Lower, Upper, rest, rest. Bench and Press alternate across the two upper days, while Squat and Deadlift occupy the lower days.';
    }
  });
});
updateAdditionalStrengthLabels(getProgramMode());
updateScheduleNote();


function getMode(groupId){
  return document.querySelector('#'+groupId+' button.active').dataset.mode;
}
function getProgramMode(){
  return document.querySelector('#program-mode button.active').dataset.mode;
}
function getDailyMethod(){
  return document.querySelector('#daily-method button.active').dataset.mode;
}

document.getElementById('generate').addEventListener('click', generatePDF);
document.getElementById('generate-excel').addEventListener('click', generateExcel);
const weeksSelector = document.getElementById('num-weeks');
const pageTitle = document.getElementById('page-title');
const pageDescription = document.getElementById('page-description');
const generateButton = document.getElementById('generate');
const generateExcelButton = document.getElementById('generate-excel');

function updateDurationLabels(){
  const weeks = weeksSelector.value;
  pageTitle.textContent = 'Build Your ' + weeks + '-Week Program';
  pageDescription.textContent = 'Set your starting weights and increments, pick your accessory work, and generate a printable ' + weeks + '-week log — sourced from the book\'s own rep schemes and reset math, not generic defaults.';
  generateButton.textContent = 'Generate ' + weeks + '-Week PDF';
  generateExcelButton.textContent = 'Generate ' + weeks + '-Week Excel';
}

weeksSelector.addEventListener('change', updateDurationLabels);
updateDurationLabels();

function round5(x){ return Math.round(x/5)*5; }

const DAILY_LABELS = {
  pullups: 'Chin-ups/Pull-ups', pushups: 'Push-ups', dips: 'Dips', squats: 'Bodyweight Squats', situps: 'Sit-ups'
};

function getDailyWork(){
  const method = getDailyMethod();
  const items = [];
  document.querySelectorAll('[data-daily]:checked').forEach(cb=>{
    const key = cb.dataset.daily;
    const label = DAILY_LABELS[key];
    const reps = document.querySelector('[data-daily-reps="'+key+'"]')?.value || '';
    if (method === 'twm'){
      items.push(label + ' — ' + reps + ' reps total/day, spread across the day');
    } else if (method === 'ladder'){
      items.push(label + ' — peak rung of ' + reps + ' reps (1 through ' + reps + '), repeated as able');
    } else {
      const fmSets = document.getElementById('fm-sets').value;
      items.push(label + ' — ' + reps + ' reps per set for ' + fmSets + ' sets, spread through the day');
    }
  });
  return { method, items };
}

function getVC1Prescription(){
  const stage = document.getElementById('vc1-stage').value;
  const prescriptions = {
    start: '3 x 10 burpees in 30 sec/set; rest as needed, working toward 1 minute between sets.',
    'three-sets': '3 sets of burpees, building toward 30 reps in 90 sec/set with 1 minute rest.',
    'two-sets': '2 x 50 burpees in 2:30/set with 1 minute rest.',
    'single-set': '1 x 100 burpees in 5:00.'
  };
  return prescriptions[stage];
}

function getConditioningPlan(){
  const plan = [];
  if (document.getElementById('hic-enable').checked){
    const n = document.getElementById('hic-count').value;
    plan.push('High Intensity Conditioning — ' + n + ' session(s)/week, 10 minutes or less, placed after a lifting day and/or standalone.');
  }
  if (document.getElementById('lic-enable').checked){
    const d = document.getElementById('lic-days').value;
    const m = document.getElementById('lic-minutes').value;
    plan.push('Low Intensity Conditioning — fasted walking, ' + d + ' day(s)/week, ~' + m + ' minutes.');
  }
  if (document.getElementById('steps-enable').checked){
    const steps = Math.max(10000, Number(document.getElementById('steps-target').value) || 10000);
    plan.push('Daily Steps — minimum ' + steps.toLocaleString() + ' steps every day.');
  }
  if (document.getElementById('ruck-enable').checked){
    const w = document.getElementById('ruck-weight').value;
    const m = document.getElementById('ruck-minutes').value;
    const d = document.getElementById('ruck-days').value;
    plan.push('Ruck March (bonus layer) — ' + w + ' lb pack, ~' + m + ' minutes, ' + d + ' day(s)/week on non-lifting days.');
  }
  if (document.getElementById('vc1-enable').checked){
    plan.push('Villain Challenge 1 — six days/week. ' + getVC1Prescription());
  }
  const tmasDays = document.getElementById('tmas-enable').checked ? Number(document.getElementById('tmas-days').value) : 0;
  if (tmasDays > 0) plan.push('20-Minute Aerobic Solution — ' + tmasDays + ' session(s)/week, after lifting or as standalone conditioning.');
  return { plan, tmasDays: tmasDays };
}

let generatedProgram = null;

function generatePDF(shouldDownload = true){
  const status = document.getElementById('status');
  status.textContent = 'Building your program…';

  const weeks = parseInt(document.getElementById('num-weeks').value) || 4;
  const progMode = getProgramMode();

  const squatStart = parseFloat(document.getElementById('squat-start').value);
  const squatInc = parseFloat(document.getElementById('squat-inc').value);
  const dlStart = parseFloat(document.getElementById('dl-start').value);
  const dlInc = parseFloat(document.getElementById('dl-inc').value);
  const benchStart = parseFloat(document.getElementById('bench-start').value);
  const benchInc = parseFloat(document.getElementById('bench-inc').value);
  const pressStart = parseFloat(document.getElementById('press-start').value);
  const pressInc = parseFloat(document.getElementById('press-inc').value);
  const pullupStart = parseFloat(document.getElementById('pullup-start').value);
  const pullupInc = parseFloat(document.getElementById('pullup-inc').value);
  const rowStart = parseFloat(document.getElementById('row-start').value);
  const rowInc = parseFloat(document.getElementById('row-inc').value);

  const lowerExtras = [...document.querySelectorAll('input[data-lower-extra]:checked')]
      .map(el=>({name:el.dataset.name, sets:el.dataset.sets}));
    const fullBodyDayAExtras = [...document.querySelectorAll('input[data-full-body-extra="a"]:checked')]
      .map(el=>({name:el.dataset.name, sets:el.dataset.sets}));
    const fullBodyDayBExtras = [...document.querySelectorAll('input[data-full-body-extra="b"]:checked')]
      .map(el=>({name:el.dataset.name, sets:el.dataset.sets}));

  const dailyWork = getDailyWork();
  const conditioning = getConditioningPlan();

  // session counters per lift (increment happens per occurrence of that lift)
  let squatCount = 0, dlCount = 0, benchCount = 0, pressCount = 0, pullupCount = 0, rowCount = 0;
  const liftName = id => document.getElementById(id).value;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const pageW = 612, marginX = 46;
  let y = 0;

  function newPage(){
    doc.addPage();
    y = 50;
  }
  function ensureRoom(h){
    if (y + h > 740){ newPage(); }
  }
  function header(title, sub){
    doc.setFillColor(40,40,40);
    doc.rect(0,0,pageW,64,'F');
    doc.setTextColor(235,219,178);
    doc.setFont('helvetica','bold');
    doc.setFontSize(17);
    doc.text(title, marginX, 30);
    doc.setFont('helvetica','normal');
    doc.setFontSize(9.5);
    doc.setTextColor(168,153,132);
    doc.text(sub, marginX, 46);
    doc.setTextColor(40,40,40);
    y = 84;
  }

  // ---- Cover / rules page ----
  doc.setFillColor(40,40,40);
  doc.rect(0,0,pageW,792,'F');
  doc.setTextColor(251,73,52);
  doc.setFont('helvetica','bold');
  doc.setFontSize(11);
  doc.text('CUSTOM PROGRAM BUILDER', marginX, 110);
  doc.setTextColor(235,219,178);
  doc.setFontSize(30);
  doc.text('Greyskull LP', marginX, 140);
  doc.setFontSize(16);
  doc.setFont('helvetica','normal');
  doc.text(weeks + '-Week Training Log', marginX, 164);

  doc.setFontSize(10.5);
  doc.setTextColor(168,153,132);
  const rulesText = [
    'CORE MECHANIC — 2x5, 1x5+',
    'Squat, bench press, and overhead press: two sets of five, then a third',
    'set taken to true failure (not stopped arbitrarily at 5). Deadlift-style single-set',
    'lifts get one hard working set only.',
    '',
    'STANDARD INCREMENTS',
    'Squat / deadlift-pattern lifts: +5 lb (2 kg) per successful session.',
    'Press / bench-pattern lifts: +2.5 lb (1 kg) per successful session.',
    '',
    'THE DOUBLING RULE',
    'If your last set goes past 10 reps, consider doubling the next jump rather than',
    'holding your normal pace — the weight is behind where you actually are.',
    '',
    'THE GREYSKULL RESET',
    'Fail to get 5 reps on the last working set? Drop to 90% of that weight, rounded',
    'down to your nearest increment, and climb back up at your normal pace. You will',
    'usually beat your old rep records at the lighter weights on the way back up',
    'before you retake the sticking point — that is the point of the reset, not a',
    'failure of the program.',
    '',
    'This log projects your working weight forward assuming a clean run. If you miss',
    'reps on a lift partway through, stop following the printed numbers for that lift,',
    'apply the reset by hand, and pick the pattern back up once you have re-passed',
    'the old number.'
  ];
  let ty = 200;
  rulesText.forEach(line=>{
    if (line.startsWith('CORE') || line.startsWith('STANDARD') || line.startsWith('THE')){
      doc.setFont('helvetica','bold');
      doc.setFontSize(10.5);
      doc.setTextColor(250,189,47);
    } else {
      doc.setFont('helvetica','normal');
      doc.setFontSize(10);
      doc.setTextColor(168,153,132);
    }
    doc.text(line, marginX, ty);
    ty += 14;
  });

  function pressRow(){
    const wt = pressStart + pressInc * pressCount;
    pressCount++;
    return { ex: liftName('press-variant'), pres: '2x5, 1x5+', weight: wt + ' lb', note: '+' + pressInc + ' lb next session if you complete all 3 sets.' };
  }
  function benchRow(){
    const wt = benchStart + benchInc * benchCount;
    benchCount++;
    return { ex: liftName('bench-variant'), pres: '2x5, 1x5+', weight: wt + ' lb', note: '+' + benchInc + ' lb next session if you complete all 3 sets.' };
  }
  function squatRow(){
    const wt = squatStart + squatInc * squatCount;
    squatCount++;
    return { ex: liftName('squat-variant'), pres: '2x5, 1x5+', weight: wt + ' lb', note: '+' + squatInc + ' lb next session if you complete all 3 sets.' };
  }
  function deadliftRow(){
    const wt = dlStart + dlInc * dlCount;
    dlCount++;
    return { ex: liftName('dl-variant'), pres: '1 x 5+', weight: wt + ' lb', note: '+' + dlInc + ' lb next session if you hit 5+ reps.' };
  }
  function pullupRow(){
    const wt = pullupStart + pullupInc * pullupCount;
    pullupCount++;
    return { ex: liftName('pullup-variant'), pres: '2x5, 1x5+', weight: wt + ' lb', note: '+' + pullupInc + ' lb next session if you complete all 3 sets.' };
  }
  function rowMainRow(){
    const wt = rowStart + rowInc * rowCount;
    rowCount++;
    return { ex: liftName('row-variant'), pres: '2x5, 1x5+', weight: wt + ' lb', note: '+' + rowInc + ' lb next session if you complete all 3 sets.' };
  }
  function backMainRow(name){
    return { ex: name, pres: '2x5, 1x5+', weight: '—', note: 'Add weight next session if you complete 5+ reps on the third set.' };
  }

  function accRow(name, pres){
    return { ex: name, pres: pres, weight: '—', note: '' };
  }

  function lowerAccessoryPrescription(name){
    const unilateral = ['Single-Leg RDL', 'Bulgarian Split Squat', 'Split Squat', 'Reverse Lunge', 'Step-up'];
    const doubleProgression = ['RDL', 'Pause Squat'];
    if (unilateral.includes(name)) return '3 x 8-12/leg (double progression)';
    return doubleProgression.includes(name) ? '3 x 8-12 (double progression)' : '3 x 12';
  }

  function mandatoryLowerRow(isSquatDay){
    const variant = isSquatDay ? getDayVariant('lower-a-variant') : getDayVariant('lower-b-variant');
    return accRow(variant, lowerAccessoryPrescription(variant));
  }

  function upperFocusRows(day){
    const focus = getUpperFocus();
    const pull = getDayVariant(day === 'A' ? 'upper-a-pull' : 'upper-b-pull');
    const push = getDayVariant(day === 'A' ? 'upper-a-push' : 'upper-b-push');
    const lateral = getDayVariant(day === 'A' ? 'upper-a-lateral' : 'upper-b-lateral');
    const rearDelt = getDayVariant(day === 'A' ? 'upper-a-rear-delt' : 'upper-b-rear-delt');
    const biceps = getDayVariant(day === 'A' ? 'upper-a-biceps' : 'upper-b-biceps');
    const triceps = getDayVariant(day === 'A' ? 'upper-a-triceps' : 'upper-b-triceps');
    if (focus === 'shoulders'){
      return [
        accRow(lateral, '4 x 12-15'),
        accRow(rearDelt, '4 x 12-15'),
        accRow(biceps, '3 x 10-12'),
        accRow(triceps, '3 x 10-12')
      ];
    }
    if (focus === 'arms'){
      return [
        accRow(biceps, '4 x 10-12'),
        accRow(triceps, '4 x 10-12'),
        accRow(lateral, '3 x 12-15'),
        accRow(rearDelt, '3 x 12-15')
      ];
    }
    return [
      accRow(pull, '4 x 6-10'),
      accRow(push, '4 x 6-10'),
      accRow('Barbell Curl', '3 x 10-12'),
      accRow('Triceps Pressdown', '3 x 10-12')
    ];
  }

  function fullBodyExtras(day){
    return day === 'A' ? fullBodyDayAExtras : fullBodyDayBExtras;
  }

  function appendUniqueRows(target, rows){
    rows.forEach(row=>{
      if (!target.some(existing => existing.ex === row.ex)) target.push(row);
    });
  }

  function conditioningForDay(dayIndex){
    const plan = [];
    const liftingDays = progMode === '4day' ? [0, 1, 3, 4] : [0, 2, 4];
    const restDays = [0, 1, 2, 3, 4, 5, 6].filter(day => !liftingDays.includes(day));
    const safeRuckDays = restDays.filter(day => !liftingDays.includes((day + 1) % 7));
    const preferredTMASDays = liftingDays.concat(restDays);
    const hicDays = restDays.slice(0, Number(document.getElementById('hic-count').value));
    const ruckDays = safeRuckDays.slice(0, Number(document.getElementById('ruck-days').value));
    const tmasDays = preferredTMASDays.slice(0, conditioning.tmasDays);

    if (document.getElementById('hic-enable').checked && hicDays.includes(dayIndex)){
      plan.push('High Intensity Conditioning — 10 minutes or less; standalone rest-day session.');
    }
    if (document.getElementById('lic-enable').checked && dayIndex < Number(document.getElementById('lic-days').value)){
      const minutes = document.getElementById('lic-minutes').value;
      plan.push('Low Intensity Conditioning — fasted walking, ~' + minutes + ' minutes.');
    }
    if (document.getElementById('steps-enable').checked){
      const steps = Math.max(10000, Number(document.getElementById('steps-target').value) || 10000);
      plan.push('Daily Steps — minimum ' + steps.toLocaleString() + ' steps today.');
    }
    if (document.getElementById('ruck-enable').checked && ruckDays.includes(dayIndex)){
      const weight = document.getElementById('ruck-weight').value;
      const minutes = document.getElementById('ruck-minutes').value;
      plan.push('Ruck March — ' + weight + ' lb pack, ~' + minutes + ' minutes; non-lifting day, not before a lower-body session.');
    }
    if (document.getElementById('vc1-enable').checked && dayIndex < 6){
      plan.push('Villain Challenge 1 — ' + getVC1Prescription() + (liftingDays.includes(dayIndex) ? ' Complete after lifting.' : ' Standalone conditioning session.'));
    }
    if (tmasDays.includes(dayIndex)){
      plan.push('20-Minute Aerobic Solution — after lifting or as a standalone session.');
    }
    return plan;
  }

  // ---- Build seven day records for each requested week ----
  const sessions = []; // each: {label, type, rows[], week, day, conditioning}

  function addTrainingDay(label, week, day, rows, conditioningOverride = null){
    sessions.push({ label, type: 'day', week, day, rows, conditioning: conditioningOverride || conditioningForDay(day) });
  }

  if (progMode === '3day' || progMode === 'phraxture'){
    for (let w = 1; w <= weeks; w++){
      const benchOnWedThisWeek = (w % 2 === 1); // Week 1,3,5..: Bench+DL on the middle day, Press+Squat on the outer days
      const outerLift = benchOnWedThisWeek ? pressRow : benchRow;
      const outerName = benchOnWedThisWeek ? 'Press' : 'Bench Press';
      const middleLift = benchOnWedThisWeek ? benchRow : pressRow;
      const middleName = benchOnWedThisWeek ? 'Bench Press' : 'Press';
      const outerPull = benchOnWedThisWeek ? pullupRow : rowMainRow;
      const outerPullName = benchOnWedThisWeek ? liftName('pullup-variant') : liftName('row-variant');
      const middlePull = benchOnWedThisWeek ? rowMainRow : pullupRow;
      const middlePullName = benchOnWedThisWeek ? liftName('row-variant') : liftName('pullup-variant');

      const trainingDays = [
        { label: 'Day 1 — ' + outerName + ' + Squat' + (progMode === 'phraxture' ? ' + ' + outerPullName : ''), rows: () => {
            const r = [outerLift(), squatRow()];
            if (progMode === 'phraxture') r.push(outerPull());
            appendUniqueRows(r, fullBodyExtras('A').map(a => accRow(a.name, a.sets)));
            return r;
          }},
        { label: 'Day 3 — ' + middleName + ' + Deadlift' + (progMode === 'phraxture' ? ' + ' + middlePullName : ''), rows: () => {
            const r = [middleLift(), deadliftRow()];
            if (progMode === 'phraxture') r.push(middlePull());
            appendUniqueRows(r, fullBodyExtras('B').map(a => accRow(a.name, a.sets)));
            return r;
          }},
        { label: 'Day 5 — ' + outerName + ' + Squat' + (progMode === 'phraxture' ? ' + ' + outerPullName : ''), rows: () => {
            const r = [outerLift(), squatRow()];
            if (progMode === 'phraxture') r.push(outerPull());
            appendUniqueRows(r, fullBodyExtras('A').map(a => accRow(a.name, a.sets)));
            return r;
          }},
      ];
      trainingDays.forEach(s => addTrainingDay('Week ' + w + ' · ' + s.label, w, Number(s.label.match(/Day (\d+)/)[1]) - 1, s.rows()));
      for (let day = 0; day < 7; day++){
        if (!trainingDays.some(s => Number(s.label.match(/Day (\d+)/)[1]) - 1 === day)){
          addTrainingDay('Week ' + w + ' · Day ' + (day + 1), w, day, []);
        }
      }
    }
  } else {
    // 4-day upper/lower
    for (let w = 1; w <= weeks; w++){
      const pressOnDay1 = (w % 2 === 1); // swap which day gets Press vs Bench each week
      const day1Lift = pressOnDay1 ? pressRow : benchRow;
      const day1Name = pressOnDay1 ? 'Press' : 'Bench Press';
      const day3Lift = pressOnDay1 ? benchRow : pressRow;
      const day3Name = pressOnDay1 ? 'Bench Press' : 'Press';

      addTrainingDay('Week ' + w + ' · Day 1 — Lower (Squat)', w, 0, (() => {
          const r = [squatRow(), mandatoryLowerRow(true)];
          lowerExtras.forEach(a => r.push({ ex: a.name, pres: a.sets, weight: '—', note: '' }));
          return r;
        })());

      addTrainingDay('Week ' + w + ' · Day 2 — Upper (' + day1Name + ')', w, 1, (() => {
          const r = [day1Lift(), backMainRow('Weighted Pull-ups')];
          upperFocusRows('A').forEach(a => r.push(a));
          return r;
        })());

      addTrainingDay('Week ' + w + ' · Day 4 — Lower (Deadlift)', w, 3, (() => {
          const r = [deadliftRow(), mandatoryLowerRow(false)];
          lowerExtras.forEach(a => r.push({ ex: a.name, pres: a.sets, weight: '—', note: '' }));
          return r;
        })());

      addTrainingDay('Week ' + w + ' · Day 5 — Upper (' + day3Name + ')', w, 4, (() => {
          const r = [day3Lift(), backMainRow('Barbell Row')];
          upperFocusRows('B').forEach(a => r.push(a));
          return r;
        })());
      addTrainingDay('Week ' + w + ' · Day 6', w, 5, []);
      addTrainingDay('Week ' + w + ' · Day 7', w, 6, []);
    }
  }

  sessions.sort((a, b) => a.week - b.week || a.day - b.day);
  generatedProgram = { sessions, dailyWork, conditioning, weeks };

  function sectionHeading(title){
    ensureRoom(34);
    doc.setFont('helvetica','bold');
    doc.setFontSize(11);
    doc.setTextColor(251,73,52);
    doc.text(title, marginX, y);
    y += 18;
  }

  function renderPlanItems(items, emptyText){
    if (items.length === 0){
      ensureRoom(20);
      doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(120,120,120);
      doc.text(emptyText, marginX, y);
      y += 20;
      return;
    }
    const bulletIndent = 12;
    items.forEach(line=>{
      doc.setFont('helvetica','normal');
      doc.setFontSize(10.5);
      doc.setTextColor(30,30,30);
      // Wrap first so the height reflects every line; a fixed step overlapped wrapped items.
      const wrapped = doc.splitTextToSize(line, pageW - marginX*2 - bulletIndent);
      const lineH = 10.5 * doc.getLineHeightFactor();
      ensureRoom(wrapped.length * lineH + 6);
      doc.text('•', marginX, y);
      doc.text(wrapped, marginX + bulletIndent, y);
      y += wrapped.length * lineH + 6;
    });
  }

  sessions.forEach((sess) => {
    newPage();

    header(sess.label, 'Greyskull LP — complete each section in order and log actual work as you go');
    if (sess.rows.length === 0 && dailyWork.items.length === 0 && sess.conditioning.length === 0){
      sectionHeading('REST');
      doc.setFont('helvetica','normal');
      doc.setFontSize(10.5);
      doc.setTextColor(70,70,70);
      doc.text('No scheduled work.', marginX, y);
      return;
    }

    sectionHeading('LIFTING');
    const rows = sess.rows;
    if (rows.length === 0){
      doc.setFont('helvetica','normal');
      doc.setFontSize(10.5);
      doc.setTextColor(70,70,70);
      doc.text('N/A — no lifting scheduled today.', marginX, y);
      y += 20;
    } else {
      const colX = [marginX, marginX+185, marginX+330, marginX+420];
      doc.setFont('helvetica','bold');
      doc.setFontSize(9.5);
      doc.setTextColor(168,153,132);
      doc.text('EXERCISE', colX[0], y);
      doc.text('PRESCRIPTION', colX[1], y);
      doc.text('TARGET WEIGHT', colX[2], y);
      doc.text('ACTUAL (LOG HERE)', colX[3], y);
      y += 6;
      doc.setDrawColor(102,92,84);
      doc.line(marginX, y, pageW-marginX, y);
      y += 16;

      rows.forEach(r=>{
        // Measure each column in the font it is drawn with, otherwise wrapping uses whatever size was set last.
        doc.setFont('helvetica','bold');
        doc.setFontSize(10.5);
        const exerciseLines = doc.splitTextToSize(r.ex, 175);
        doc.setFont('helvetica','normal');
        doc.setFontSize(9.5);
        const prescriptionLines = doc.splitTextToSize(r.pres, 135);
        const weightLines = doc.splitTextToSize(sess.week === 1 ? String(r.weight) : '', 85);
        doc.setFontSize(8);
        const noteLines = r.note ? doc.splitTextToSize(r.note, pageW - marginX*2) : [];
        const rowHeight = Math.max(exerciseLines.length, prescriptionLines.length, weightLines.length, 1) * 12;
        ensureRoom(rowHeight + noteLines.length * 10 + 18);
        doc.setFont('helvetica','bold');
        doc.setFontSize(10.5);
        doc.setTextColor(20,20,20);
        doc.text(exerciseLines, colX[0], y);
        doc.setFont('helvetica','normal');
        doc.setFontSize(9.5);
        doc.setTextColor(70,70,70);
        doc.text(prescriptionLines, colX[1], y);
        doc.text(weightLines, colX[2], y);
        doc.setDrawColor(210,210,210);
        doc.line(colX[3], y + rowHeight - 2, pageW-marginX, y + rowHeight - 2);
        y += rowHeight + 4;
        if (noteLines.length){
          doc.setFontSize(8);
          doc.setTextColor(150,110,60);
          doc.text(noteLines, colX[0], y);
          y += noteLines.length * 10 + 2;
        }
        doc.setDrawColor(230,230,230);
        doc.line(marginX, y + 2, pageW-marginX, y + 2);
        y += 14;
      });
    }

      if (sess.day !== 6) {
        y += 6;
        sectionHeading('DAILY WORK');
        renderPlanItems(dailyWork.items, 'No daily bodyweight work selected.');
      }

      y += 6;
      sectionHeading('CARDIO / CONDITIONING');
      renderPlanItems(sess.conditioning.filter(item => !item.startsWith('20-Minute Aerobic Solution')), 'No conditioning work scheduled.');

      if (sess.conditioning.some(item => item.startsWith('20-Minute Aerobic Solution'))){
        y += 4;
        sectionHeading('THE 20-MINUTE AEROBIC SOLUTION');
        doc.setFont('helvetica','normal');
        doc.setFontSize(9.5);
        doc.setTextColor(70,70,70);
        doc.text('Perceived exertion scale, 1-10. Use on any cardio machine (treadmill preferred).', marginX, y, {maxWidth: pageW - marginX*2 - 10});
        y += 20;

        const tmasTable = [
          [1,'5 (warm up)'],[2,'5 (warm up)'],[3,'6'],[4,'7'],[5,'8'],[6,'9'],[7,'6'],[8,'7'],
          [9,'8'],[10,'9'],[11,'6'],[12,'7'],[13,'8'],[14,'9'],[15,'6'],[16,'7'],[17,'8'],[18,'9'],
          [19,'10 (all out effort)'],[20,'5 (cool down)']
        ];
        const colStart = [marginX, marginX+260];
        for (let i=0; i<tmasTable.length; i+=2){
          ensureRoom(16);
          doc.setFontSize(9.5);
          doc.setTextColor(30,30,30);
          const [min1, lvl1] = tmasTable[i];
          doc.text('Min ' + min1 + ':  ' + lvl1, colStart[0], y);
          if (tmasTable[i+1]){
            const [min2, lvl2] = tmasTable[i+1];
            doc.text('Min ' + min2 + ':  ' + lvl2, colStart[1], y);
          }
          y += 15;
        }
      }
  });

  if (shouldDownload){
    doc.save('greyskull-lp-' + weeks + 'wk-program.pdf');
    status.textContent = 'Downloaded — check your downloads folder.';
  }
}

// "Name — details" -> [name, details] so long plan text fills Exercise/Prescription
// instead of overflowing one cell across the sheet.
function splitPlanItem(item){
  const i = item.indexOf(' — ');
  return i === -1 ? [item, ''] : [item.slice(0, i), item.slice(i + 3)];
}

function generateExcel(){
  const status = document.getElementById('status');
  if (!window.XLSX){
    status.textContent = 'Excel export library could not be loaded.';
    return;
  }
  generatePDF(false);
  const { sessions, dailyWork, conditioning, weeks } = generatedProgram;
  const workbook = XLSX.utils.book_new();
  for (let week = 1; week <= weeks; week++){
    const weekRows = [
      ['GREYSKULL LP — WEEK ' + week],
      ['Complete each day from top to bottom. Week 1 includes projected weights; later target-weight cells are intentionally blank.'],
      ['Day', 'Section', 'Exercise', 'Prescription', 'Target Weight (Week 1)', 'Actual Reps', 'Notes']
    ];
    const merges = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 6 } }
    ];
    sessions.filter(sess => sess.week === week).forEach(sess=>{
      const day = sess.label.replace(/^Week \d+ · /, '');
      const dayRow = weekRows.length;
      weekRows.push([day, '', '', '', '', '', '']);
      merges.push({ s: { r: dayRow, c: 0 }, e: { r: dayRow, c: 6 } });

      const isRestDay = sess.rows.length === 0 && dailyWork.items.length === 0 && sess.conditioning.length === 0;
      if (isRestDay){
        // Not merged: a merge across B:G would hide the text in column C.
        weekRows.push(['', 'REST', 'No scheduled work', '', '', '', '']);
      } else {
        const liftingRow = weekRows.length;
        weekRows.push(['', 'LIFTING', '', '', '', '', '']);
        merges.push({ s: { r: liftingRow, c: 1 }, e: { r: liftingRow, c: 6 } });
        if (sess.rows.length === 0){
          weekRows.push(['', 'Lifting', 'N/A — no lifting scheduled today', '', '', '', '']);
        } else {
          sess.rows.forEach(row=>weekRows.push(['', 'Lifting', row.ex, row.pres, sess.week === 1 ? row.weight : '', '', row.note]));
        }
      }

      if (dailyWork.items.length > 0 && sess.day !== 6){
        const dailyRow = weekRows.length;
        weekRows.push(['', 'DAILY WORK', '', '', '', '', '']);
        merges.push({ s: { r: dailyRow, c: 1 }, e: { r: dailyRow, c: 6 } });
        dailyWork.items.forEach(item=>weekRows.push(['', 'Daily Work', ...splitPlanItem(item), '', '', sess.rows.length ? 'Complete after lifting.' : '']));
      }

      if (sess.conditioning.length > 0){
        const cardioRow = weekRows.length;
        weekRows.push(['', 'CARDIO / CONDITIONING', '', '', '', '', '']);
        merges.push({ s: { r: cardioRow, c: 1 }, e: { r: cardioRow, c: 6 } });
        sess.conditioning.filter(item => !item.startsWith('20-Minute Aerobic Solution')).forEach(item=>weekRows.push(['', 'Cardio', ...splitPlanItem(item), '', '', 'Complete after daily work.']));
        if (sess.conditioning.some(item => item.startsWith('20-Minute Aerobic Solution'))) weekRows.push(['', 'Cardio', '20-Minute Aerobic Solution', 'RPE ladder: 5-10', '', '', 'See PDF for minute-by-minute table.']);
      }
      weekRows.push(['', '', '', '', '', '', '']);
    });

    const weekSheet = XLSX.utils.aoa_to_sheet(weekRows);
    weekSheet['!merges'] = merges;
    weekSheet['!cols'] = [{wch:4},{wch:24},{wch:46},{wch:24},{wch:20},{wch:16},{wch:58}];
    weekSheet['!rows'] = [{hpt:24},{hpt:30},{hpt:22}];
    weekSheet['!autofilter'] = { ref: 'A3:G' + weekRows.length };
    weekSheet['!freeze'] = { xSplit: 0, ySplit: 3 };
    XLSX.utils.book_append_sheet(workbook, weekSheet, 'Week ' + week);
  }

  // One item per row; spreading items across a single row pushed them out into columns C, D, E...
  const setupRows = [['Greyskull LP Program', weeks + '-week projection'], []];
  const addSetupSection = (title, items, emptyText) => {
    (items.length ? items : [emptyText]).forEach((item, i) => setupRows.push([i === 0 ? title : '', item]));
    setupRows.push([]);
  };
  addSetupSection('Daily Work', dailyWork.items, 'None selected');
  addSetupSection('Conditioning', conditioning.plan, 'None selected');
  const setupSheet = XLSX.utils.aoa_to_sheet(setupRows);
  setupSheet['!cols'] = [{wch:22},{wch:90}];
  XLSX.utils.book_append_sheet(workbook, setupSheet, 'Program Details');
  XLSX.writeFile(workbook, 'greyskull-lp-' + weeks + 'wk-program.xlsx');
  status.textContent = 'Excel document downloaded — check your downloads folder.';
}
