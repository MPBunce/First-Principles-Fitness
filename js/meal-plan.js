// ---- meal plan: four options per meal, portions scaled to the TDEE targets ----
(function(){
  // Nutrition per 100 g (or 100 ml), raw / dry / as bought. Unit foods ("each") are per item.
  // Values are typical label/USDA figures, rounded.
  const FOODS = {
    oats:        { name:'rolled oats (dry)',          per:100, u:'g',  kcal:379, p:13.2, c:67.7, f:6.5 },
    whey:        { name:'whey protein',               per:100, u:'g',  kcal:400, p:80,   c:8,    f:6.7 },
    blueberries: { name:'blueberries',                per:100, u:'g',  kcal:57,  p:0.7,  c:14.5, f:0.3 },
    milk:        { name:'2% milk',                    per:100, u:'ml', kcal:50,  p:3.3,  c:4.8,  f:2 },
    egg:         { name:'large egg', plural:'large eggs', per:1, u:'each', kcal:72, p:6.3, c:0.4, f:4.8 },
    bread:       { name:'slice whole wheat bread', plural:'slices whole wheat bread', per:1, u:'each', kcal:80, p:4, c:14, f:1 },
    banana:      { name:'banana',                     per:100, u:'g',  kcal:89,  p:1.1,  c:22.8, f:0.3 },
    cheddar:     { name:'cheddar',                    per:100, u:'g',  kcal:403, p:25,   c:1.3,  f:33 },
    yogurt:      { name:'nonfat Greek yogurt',        per:100, u:'g',  kcal:59,  p:10.2, c:3.6,  f:0.4 },
    granola:     { name:'granola',                    per:100, u:'g',  kcal:471, p:10,   c:64,   f:20 },
    honey:       { name:'honey',                      per:100, u:'g',  kcal:304, p:0.3,  c:82,   f:0 },
    tortilla:    { name:'large flour tortilla', plural:'large flour tortillas', per:1, u:'each', kcal:200, p:5, c:33, f:5 },
    turkey93:    { name:'93% lean ground turkey (raw)', per:100, u:'g', kcal:150, p:18.7, c:0,  f:8.3 },
    salsa:       { name:'salsa',                      per:100, u:'g',  kcal:36,  p:1.5,  c:7,    f:0.2 },
    chicken:     { name:'chicken breast (raw)',       per:100, u:'g',  kcal:120, p:22.5, c:0,    f:2.6 },
    rice:        { name:'white rice (dry)',           per:100, u:'g',  kcal:365, p:7.1,  c:80,   f:0.7 },
    broccoli:    { name:'broccoli',                   per:100, u:'g',  kcal:34,  p:2.8,  c:6.6,  f:0.4 },
    oil:         { name:'olive oil',                  per:100, u:'ml', kcal:884, p:0,    c:0,    f:100 },
    kidney:      { name:'kidney beans (canned, drained)', per:100, u:'g', kcal:127, p:8.7, c:22.8, f:0.5 },
    tomatoes:    { name:'crushed tomatoes (canned)',  per:100, u:'g',  kcal:32,  p:1.6,  c:7,    f:0.3 },
    pasta:       { name:'pasta (dry)',                per:100, u:'g',  kcal:371, p:13,   c:75,   f:1.5 },
    tuna:        { name:'tuna in water (drained)',    per:100, u:'g',  kcal:116, p:25.5, c:0,    f:0.8 },
    lightmayo:   { name:'light mayo',                 per:100, u:'g',  kcal:238, p:0.4,  c:8.6,  f:22 },
    corn:        { name:'sweet corn',                 per:100, u:'g',  kcal:86,  p:3.3,  c:19,   f:1.4 },
    beef93:      { name:'93% lean ground beef (raw)', per:100, u:'g',  kcal:152, p:20.9, c:0,    f:7 },
    blackbeans:  { name:'black beans (canned, drained)', per:100, u:'g', kcal:132, p:8.9, c:23.7, f:0.5 },
    salmon:      { name:'salmon fillet (raw)',        per:100, u:'g',  kcal:208, p:20.4, c:0,    f:13.4 },
    potato:      { name:'potatoes (raw)',             per:100, u:'g',  kcal:77,  p:2,    c:17.5, f:0.1 },
    greenbeans:  { name:'green beans',                per:100, u:'g',  kcal:31,  p:1.8,  c:7,    f:0.2 },
    sirloin:     { name:'sirloin steak (raw)',        per:100, u:'g',  kcal:150, p:22,   c:0,    f:6.5 },
    sweetpotato: { name:'sweet potato (raw)',         per:100, u:'g',  kcal:86,  p:1.6,  c:20,   f:0.1 },
    butter:      { name:'butter',                     per:100, u:'g',  kcal:717, p:0.9,  c:0.1,  f:81 },
    stirfryveg:  { name:'stir-fry vegetables',        per:100, u:'g',  kcal:35,  p:2,    c:7,    f:0.3 },
    parmesan:    { name:'parmesan',                   per:100, u:'g',  kcal:392, p:36,   c:3.2,  f:26 },
    cottage:     { name:'low-fat cottage cheese',     per:100, u:'g',  kcal:72,  p:12.4, c:2.7,  f:1 },
    pineapple:   { name:'pineapple',                  per:100, u:'g',  kcal:50,  p:0.5,  c:13,   f:0.1 },
    jerky:       { name:'beef jerky',                 per:100, u:'g',  kcal:280, p:45,   c:13,   f:4 },
    apple:       { name:'apple',                      per:100, u:'g',  kcal:52,  p:0.3,  c:13.8, f:0.2 },
    ricecake:    { name:'rice cake', plural:'rice cakes', per:1, u:'each', kcal:35, p:0.7, c:7.3, f:0.3 },
    pb:          { name:'peanut butter',              per:100, u:'g',  kcal:588, p:25,   c:20,   f:50 },
  };

  // Base recipes; every ingredient is scaled by the same factor to hit the meal's calorie share.
  const MEALS = [
    { id:'breakfast', name:'Breakfast', share:0.25, options:[
      { name:'Oats with whey and berries',       items:[['oats',70],['whey',30],['blueberries',150],['milk',200]] },
      { name:'Eggs on toast with a banana',      items:[['egg',3],['bread',2],['cheddar',15],['banana',120]] },
      { name:'Greek yogurt and granola bowl',    items:[['yogurt',300],['granola',50],['blueberries',100],['honey',10]] },
      { name:'Breakfast burrito',                items:[['tortilla',1],['egg',2],['turkey93',90],['cheddar',15],['salsa',50]] },
    ]},
    { id:'lunch', name:'Lunch', share:0.30, options:[
      { name:'Chicken, rice and broccoli',       items:[['chicken',180],['rice',85],['broccoli',150],['oil',10]] },
      { name:'Turkey chili',                     items:[['turkey93',170],['kidney',150],['tomatoes',200],['cheddar',20]] },
      { name:'Tuna pasta salad',                 items:[['pasta',80],['tuna',140],['corn',75],['lightmayo',25]] },
      { name:'Beef burrito bowl',                items:[['beef93',150],['rice',70],['blackbeans',100],['salsa',60]] },
    ]},
    { id:'dinner', name:'Dinner', share:0.35, options:[
      { name:'Salmon, potatoes and green beans', items:[['salmon',170],['potato',300],['greenbeans',150]] },
      { name:'Steak and sweet potato',           items:[['sirloin',200],['sweetpotato',300],['broccoli',150],['butter',10]] },
      { name:'Chicken stir-fry with rice',       items:[['chicken',200],['rice',80],['stirfryveg',200],['oil',10]] },
      { name:'Lean beef pasta',                  items:[['beef93',150],['pasta',90],['tomatoes',200],['parmesan',10]] },
    ]},
    { id:'snack', name:'Snack', share:0.10, options:[
      { name:'Cottage cheese and pineapple',     items:[['cottage',200],['pineapple',100]] },
      { name:'Protein shake and a banana',       items:[['whey',30],['milk',250],['banana',120]] },
      { name:'Beef jerky and an apple',          items:[['jerky',40],['apple',180]] },
      { name:'Rice cakes, peanut butter, yogurt',items:[['ricecake',2],['pb',15],['yogurt',170]] },
    ]},
  ];

  const SAMPLE = { kcal:2300, protein:180, carbs:250, fat:64, sample:true };
  const $ = id => document.getElementById(id);
  const fmt = n => Math.round(n).toLocaleString();

  function macrosOf(items){
    return items.reduce((m, [key, amt]) => {
      const f = FOODS[key], k = amt / f.per;
      m.kcal += f.kcal * k; m.p += f.p * k; m.c += f.c * k; m.f += f.f * k;
      return m;
    }, { kcal:0, p:0, c:0, f:0 });
  }

  // Round to something you can actually measure, then recompute macros from the rounded amounts.
  function roundAmount(key, amt){
    const f = FOODS[key];
    if (f.u === 'each') return Math.max(1, Math.round(amt));
    if (amt < 20) return Math.max(5, Math.round(amt / 5) * 5);
    return Math.round(amt / 5) * 5;
  }

  // The main protein source in each recipe. These scale to hit the meal's protein share;
  // everything else scales to fill the rest of the meal's calories.
  const PROTEIN_FOODS = new Set(['whey','egg','yogurt','turkey93','chicken','tuna','beef93','salmon','sirloin','cottage','jerky']);
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  function scaled(option, targetKcal, targetProtein){
    const prot = macrosOf(option.items.filter(([k]) => PROTEIN_FOODS.has(k)));
    const rest = macrosOf(option.items.filter(([k]) => !PROTEIN_FOODS.has(k)));
    // Solve a·prot + b·rest = target for protein (g) and calories together.
    const det = prot.p * rest.kcal - rest.p * prot.kcal;
    let a, b;
    if (Math.abs(det) > 1e-6 && targetProtein > 0){
      a = (targetProtein * rest.kcal - rest.p * targetKcal) / det;
      b = (prot.p * targetKcal - targetProtein * prot.kcal) / det;
    }
    if (!(a > 0 && b > 0)){
      // No sensible split (e.g. the target can't be reached with these foods): scale evenly.
      a = b = targetKcal / (prot.kcal + rest.kcal);
    }
    a = clamp(a, 0.35, 3); b = clamp(b, 0.25, 3);
    const items = option.items.map(([key, amt]) =>
      [key, roundAmount(key, amt * (PROTEIN_FOODS.has(key) ? a : b))]);
    return { items, m: macrosOf(items) };
  }

  function itemText([key, amt]){
    const f = FOODS[key];
    if (f.u === 'each') return amt + ' ' + (amt === 1 ? f.name : (f.plural || f.name + 's'));
    return amt + ' ' + f.u + ' ' + f.name;
  }

  function targets(){ return window.ibTargets || SAMPLE; }

  // Build the DOM once (so radio state survives target changes), then fill numbers in update().
  function build(){
    $('meal-plan').innerHTML = MEALS.map(meal =>
      '<div class="mp-meal" data-meal="'+meal.id+'">' +
        '<div class="mp-head"><h3>'+meal.name+'</h3><span class="mp-target" data-target="'+meal.id+'"></span></div>' +
        '<div class="mp-grid" role="radiogroup" aria-label="'+meal.name+' options">' +
          meal.options.map((opt, i) =>
            '<label class="mp-card">' +
              '<input type="radio" class="sr-only" name="mp-'+meal.id+'" id="mp-'+meal.id+'-'+i+'" value="'+i+'"'+(i === 0 ? ' checked' : '')+'>' +
              '<span class="mp-name">'+opt.name+'</span>' +
              '<span class="mp-items" data-items="'+meal.id+'-'+i+'"></span>' +
              '<span class="mp-macros" data-macros="'+meal.id+'-'+i+'"></span>' +
            '</label>'
          ).join('') +
        '</div>' +
      '</div>'
    ).join('');
    $('meal-plan').addEventListener('change', totals);
  }

  let current = {};
  function update(){
    const t = targets();
    current = {};
    MEALS.forEach(meal => {
      const mealKcal = t.kcal * meal.share;
      document.querySelector('[data-target="'+meal.id+'"]').textContent = 'target ≈ ' + fmt(mealKcal) + ' kcal';
      current[meal.id] = meal.options.map((opt, i) => {
        const s = scaled(opt, mealKcal, t.protein * meal.share);
        document.querySelector('[data-items="'+meal.id+'-'+i+'"]').textContent = s.items.map(itemText).join(' · ');
        document.querySelector('[data-macros="'+meal.id+'-'+i+'"]').innerHTML =
          '<b>'+fmt(s.m.kcal)+'</b> kcal · '+fmt(s.m.p)+' g P · '+fmt(s.m.c)+' g C · '+fmt(s.m.f)+' g F';
        return s;
      });
    });
    $('mp-note').innerHTML = t.sample
      ? 'Showing a sample 2,300 kcal day. Set your numbers in the <a href="#tdee" data-goto="tdee">TDEE calculator</a> and every portion below resizes to fit them.'
      : 'Portions are sized to your '+fmt(t.kcal)+' kcal target: 25% breakfast, 30% lunch, 35% dinner and 10% snack. Pick one option per meal.';
    totals();
  }

  function totals(){
    const t = targets();
    const sum = { kcal:0, p:0, c:0, f:0 };
    MEALS.forEach(meal => {
      const picked = document.querySelector('input[name="mp-'+meal.id+'"]:checked');
      const s = current[meal.id][picked ? Number(picked.value) : 0];
      sum.kcal += s.m.kcal; sum.p += s.m.p; sum.c += s.m.c; sum.f += s.m.f;
    });
    const stat = (label, val, target, unit) => {
      const ok = Math.abs(val - target) <= target * 0.05;
      return '<div class="mp-stat '+(ok ? 'ok' : 'off')+'"><span class="lbl">'+label+'</span>' +
        '<span class="val">'+fmt(val)+unit+'</span><span class="of">of '+fmt(target)+unit+'</span></div>';
    };
    $('mp-totals').innerHTML =
      stat('CALORIES', sum.kcal, t.kcal, '') + stat('PROTEIN', sum.p, t.protein, ' g') +
      stat('CARBS', sum.c, t.carbs, ' g') + stat('FAT', sum.f, t.fat, ' g');
  }

  // ---- printable 4-day plan ----
  // Day 1 is the user's picks; days 2-4 rotate through the other options, so each option appears once.
  const SHOP_GROUPS = [
    ['Meat and fish', ['chicken','turkey93','beef93','sirloin','salmon','tuna','jerky']],
    ['Dairy and eggs', ['egg','milk','yogurt','cottage','cheddar','parmesan','butter']],
    ['Grains and bread', ['oats','rice','pasta','bread','tortilla','ricecake','granola']],
    ['Fruit and vegetables', ['banana','blueberries','apple','pineapple','broccoli','greenbeans','potato','sweetpotato','stirfryveg','corn']],
    ['Cans, jars and pantry', ['kidney','blackbeans','tomatoes','salsa','pb','honey','oil','lightmayo','whey']],
  ];

  function fourDays(){
    return [0,1,2,3].map(d => MEALS.map(meal => {
      const picked = document.querySelector('input[name="mp-'+meal.id+'"]:checked');
      const i = ((picked ? Number(picked.value) : 0) + d) % 4;
      return { meal, opt: meal.options[i], s: current[meal.id][i] };
    }));
  }

  function amountText(key, amt){
    const f = FOODS[key];
    if (f.u === 'each') return amt + ' ' + (amt === 1 ? f.name : (f.plural || f.name + 's'));
    const big = amt >= 1000 ? (amt / 1000).toFixed(2).replace(/0$/, '') + (f.u === 'ml' ? ' L' : ' kg') : amt.toLocaleString() + ' ' + f.u;
    return big + ' ' + f.name;
  }

  function downloadPDF(){
    const status = $('mp-pdf-status');
    if (!window.jspdf){ status.textContent = 'The PDF library could not be loaded. Check your connection and try again.'; return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit:'pt', format:'letter' });
    const W = 612, H = 792, M = 48, CW = W - M * 2;
    const INK = [47,58,44], DIM = [107,117,100], ACCENT = [94,122,76], WARM = [154,91,44], RULE = [221,213,196];
    const t = targets();
    const days = fourDays();
    let y = M;

    const ensure = need => { if (y + need > H - M - 20){ doc.addPage(); y = M; } };
    const mac = m => fmt(m.kcal)+' kcal  ·  '+fmt(m.p)+' g P  ·  '+fmt(m.c)+' g C  ·  '+fmt(m.f)+' g F';

    // Title block
    doc.setFont('helvetica','bold'); doc.setFontSize(22); doc.setTextColor(...INK);
    doc.text('4-Day Meal Plan', M, y + 14);
    doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(...DIM);
    doc.text('Daily target: '+mac({kcal:t.kcal,p:t.protein,c:t.carbs,f:t.fat}).replace(/ {2}/g,' ')+(t.sample ? '  (sample targets)' : ''), M, y + 32);
    doc.text('Weights are raw, dry, or as bought, before cooking. Split: 25% breakfast, 30% lunch, 35% dinner, 10% snack.', M, y + 46);
    doc.setDrawColor(...ACCENT); doc.setLineWidth(2); doc.line(M, y + 56, W - M, y + 56);
    y += 76;

    days.forEach((day, d) => {
      // Keep a whole day together when it fits on a fresh page.
      const est = 34 + day.reduce((h, x) => h + 30 + 12 * doc.splitTextToSize(x.s.items.map(itemText).join(', '), CW - 12).length, 0) + 24;
      ensure(Math.min(est, H - M * 2 - 20));
      doc.setFillColor(...ACCENT); doc.roundedRect(M, y, CW, 22, 6, 6, 'F');
      doc.setFont('helvetica','bold'); doc.setFontSize(12); doc.setTextColor(255,255,255);
      doc.text('DAY ' + (d + 1), M + 10, y + 15);
      y += 34;

      const sum = { kcal:0, p:0, c:0, f:0 };
      day.forEach(({ meal, opt, s }) => {
        const lines = doc.splitTextToSize(s.items.map(itemText).join(', '), CW - 12);
        ensure(30 + lines.length * 12);
        doc.setFont('helvetica','bold'); doc.setFontSize(9); doc.setTextColor(...ACCENT);
        doc.text(meal.name.toUpperCase(), M, y);
        doc.setFont('helvetica','normal'); doc.setTextColor(...DIM);
        doc.text(mac(s.m), W - M, y, { align:'right' });
        doc.setFont('helvetica','bold'); doc.setFontSize(11.5); doc.setTextColor(...INK);
        doc.text(opt.name, M, y + 14);
        doc.setFont('helvetica','normal'); doc.setFontSize(9.5); doc.setTextColor(...DIM);
        doc.text(lines, M + 12, y + 27);
        y += 27 + lines.length * 12 + 6;
        doc.setDrawColor(...RULE); doc.setLineWidth(0.5); doc.line(M, y - 4, W - M, y - 4);
        y += 6;
        sum.kcal += s.m.kcal; sum.p += s.m.p; sum.c += s.m.c; sum.f += s.m.f;
      });
      doc.setFont('helvetica','bold'); doc.setFontSize(10); doc.setTextColor(...INK);
      doc.text('Day ' + (d + 1) + ' total', M, y + 2);
      doc.text(mac(sum), W - M, y + 2, { align:'right' });
      y += 30;
    });

    // Shopping list for all four days
    const totalsByFood = {};
    days.flat().forEach(({ s }) => s.items.forEach(([k, a]) => { totalsByFood[k] = (totalsByFood[k] || 0) + a; }));
    doc.addPage(); y = M;
    doc.setFont('helvetica','bold'); doc.setFontSize(18); doc.setTextColor(...INK);
    doc.text('Shopping List (4 days)', M, y + 12);
    doc.setDrawColor(...ACCENT); doc.setLineWidth(2); doc.line(M, y + 22, W - M, y + 22);
    y += 44;
    const colW = CW / 2, startY = y;
    let col = 0;
    SHOP_GROUPS.forEach(([title, keys]) => {
      const rows = keys.filter(k => totalsByFood[k]).map(k => amountText(k, totalsByFood[k]));
      if (!rows.length) return;
      const need = 22 + rows.length * 16;
      if (y + need > H - M - 20){ col = 1; y = startY; }
      const x = M + col * colW;
      doc.setFont('helvetica','bold'); doc.setFontSize(10); doc.setTextColor(...WARM);
      doc.text(title.toUpperCase(), x, y);
      y += 16;
      doc.setFont('helvetica','normal'); doc.setFontSize(10.5); doc.setTextColor(...INK);
      rows.forEach(r => {
        doc.setDrawColor(...DIM); doc.setLineWidth(0.75); doc.rect(x, y - 8, 8, 8);
        doc.text(r, x + 14, y);
        y += 16;
      });
      y += 10;
    });

    // Footer on every page
    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++){
      doc.setPage(p);
      doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(...DIM);
      doc.text('Iron Basics  ·  mpbunce.github.io/Iron-Basics  ·  Estimates only, not medical advice.', M, H - 28);
      doc.text('Page ' + p + ' of ' + pages, W - M, H - 28, { align:'right' });
    }

    doc.save('iron-basics-4-day-meal-plan.pdf');
    status.textContent = 'Downloaded. Check your downloads folder.';
    return doc;
  }
  window.__ibMealPlanPDF = downloadPDF;

  build();
  update();
  document.addEventListener('ib:targets', update);
  $('mp-pdf').addEventListener('click', downloadPDF);
})();
