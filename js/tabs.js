// ---- tabs (hash-routed so #tdee / #food / #lifting links work) ----
(function(){
  const TABS = ['tdee','food','lifting'];
  // A hash like #lifting-directory opens the lifting tab and scrolls to that section.
  function show(hash, push){
    let name = TABS.find(t => hash === t || (hash || '').startsWith(t + '-')) || 'tdee';
    if (name !== hash && hash) setTimeout(() => { const el = document.getElementById(hash); if (el) el.scrollIntoView(); }, 0);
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
