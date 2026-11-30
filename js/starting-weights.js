// ---- suggested starting weights (from TDEE bodyweight) ----
(function(){
  const $ = id => document.getElementById(id);
  // Conservative novice ratios of bodyweight; the point is a weight you can own for 5 clean reps.
  const RATIOS = { 'squat-start':0.5, 'dl-start':0.75, 'bench-start':0.4, 'press-start':0.3, 'row-start':0.35 };
  const BAR = 45;
  function bodyweightLb(){
    const w = parseFloat($('t-weight').value);
    if (!(w > 0)) return null;
    const metric = document.querySelector('#units button.active').dataset.v === 'metric';
    return metric ? w * 2.20462 : w;
  }
  function isFemale(){ return document.querySelector('#sex button.active').dataset.v === 'f'; }
  function updateNote(){
    const bw = bodyweightLb();
    $('suggest-note').innerHTML = bw
      ? 'Using your bodyweight from the TDEE tab (' + Math.round(bw) + ' lb), this fills in conservative starting weights. They should feel easy for the first week or two, which is intended. Brand new to the barbell? Start every lift with the empty 45 lb bar and let the program do the work.'
      : 'Enter your weight on the <a href="#tdee" data-goto="tdee" style="color:var(--brass);">TDEE tab</a> and this will suggest conservative starting weights.';
    $('suggest-weights').disabled = !bw;
    $('suggest-weights').style.opacity = bw ? '' : '.5';
  }
  $('suggest-weights').addEventListener('click', ()=>{
    const bw = bodyweightLb();
    if (!bw) return;
    const scale = isFemale() ? 0.65 : 1;
    Object.entries(RATIOS).forEach(([id, r])=>{
      const el = $(id);
      el.value = Math.max(BAR, Math.floor(bw * r * scale / 5) * 5);
      el.dispatchEvent(new Event('input', { bubbles:true }));
    });
    $('suggest-status').textContent = 'Filled in. Adjust any lift below if you already know your numbers.';
  });
  ['t-weight'].forEach(id=>$(id).addEventListener('input', updateNote));
  document.querySelectorAll('#units button, #sex button').forEach(b=>b.addEventListener('click', updateNote));
  window.__ibUpdateSuggestNote = updateNote;
  updateNote();
})();
