// ---- remember inputs in this browser ----
(function(){
  const KEY = 'ironbasics:v1';
  const TOGGLES = ['units','sex','macro-style','activity-mode','program-mode','daily-method','upper-focus'];
  const fields = () => Array.from(document.querySelectorAll('input, select')).filter(el=>el.type !== 'button' && !el.closest('[data-no-persist]'));
  const isToggle = el => el.type === 'checkbox' || el.type === 'radio';
  const keyOf = el => el.id || Object.entries(el.dataset).map(([k,v])=>k+'='+v).join('|');

  function save(){
    const data = { fields:{}, toggles:{}, goal:null };
    fields().forEach(el=>{
      const k = keyOf(el); if (!k) return;
      data.fields[k] = isToggle(el) ? el.checked : el.value;
    });
    TOGGLES.forEach(id=>{
      const a = document.querySelector('#'+id+' button.active');
      if (a) data.toggles[id] = a.dataset.v || a.dataset.mode;
    });
    const g = document.querySelector('#goal-list button.active');
    if (g) data.goal = g.dataset.goal;
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch(e){}
  }

  function restore(){
    let data;
    try { data = JSON.parse(localStorage.getItem(KEY)); } catch(e){ return; }
    if (!data) return;
    // Toggles first: switching units converts the field values, so the saved values must be applied after.
    TOGGLES.forEach(id=>{
      const v = data.toggles && data.toggles[id];
      if (!v) return;
      const b = document.querySelector('#'+id+' button[data-v="'+v+'"], #'+id+' button[data-mode="'+v+'"]');
      if (b && !b.classList.contains('active')) b.click();
    });
    fields().forEach(el=>{
      const k = keyOf(el);
      if (!k || !(k in (data.fields||{}))) return;
      const v = data.fields[k];
      if (isToggle(el)){ if (typeof v !== 'boolean') return; el.checked = v; } else el.value = v;
      el.dispatchEvent(new Event(el.tagName === 'SELECT' || isToggle(el) ? 'change' : 'input', { bubbles:true }));
    });
    if (data.goal){
      const g = document.querySelector('#goal-list button[data-goal="'+data.goal+'"]');
      if (g) g.click();
    }
  }

  restore();
  let t, resetting = false;
  const queue = () => { if (resetting) return; clearTimeout(t); t = setTimeout(save, 250); };
  document.addEventListener('input', queue);
  document.addEventListener('change', queue);
  document.addEventListener('click', e=>{ if (e.target.closest('button')) queue(); });

  document.getElementById('reset-saved').addEventListener('click', ()=>{
    if (!confirm('Clear your saved inputs and reload with the defaults?')) return;
    resetting = true;
    clearTimeout(t);
    try { localStorage.removeItem(KEY); } catch(e){}
    location.reload();
  });
})();
