// ---- tabs (hash-routed so #tdee / #food / #lifting links work) ----
(function(){
  const TABS = ['tdee','food','lifting'];
  function show(name, push){
    if (!TABS.includes(name)) name = 'tdee';
    TABS.forEach(t=>{
      document.getElementById('tab-'+t).hidden = t !== name;
      document.getElementById('tabbtn-'+t).setAttribute('aria-selected', t === name ? 'true' : 'false');
    });
    if (push && location.hash !== '#'+name) history.replaceState(null, '', '#'+name);
  }
  document.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click', ()=>{ show(b.dataset.tab, true); window.scrollTo(0,0); }));
  document.addEventListener('click', e=>{
    const a = e.target.closest('[data-goto]');
    if (a){ e.preventDefault(); show(a.dataset.goto, true); window.scrollTo(0,0); }
  });
  window.addEventListener('hashchange', ()=>show(location.hash.slice(1)));
  show(location.hash.slice(1));
})();
