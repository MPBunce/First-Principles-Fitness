// ---- searchable, sortable food list (reads the shared food table) ----
(function(){
  const { FOODS, CATS, diet } = window.IB_FOODS;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const num = (n, d = 0) => n.toLocaleString(undefined, { minimumFractionDigits:d, maximumFractionDigits:d });

  const rows = Object.values(FOODS).map(f => {
    const name = f.name.charAt(0).toUpperCase() + f.name.slice(1);
    return Object.assign({}, f, {
      label: name, d: diet(f),
      ppk: f.kcal ? f.p / f.kcal * 100 : 0,
      unit: f.u === 'each' ? '1 item' : '100 ' + f.u,
    });
  });

  let sort = { key:'name', dir:1 };

  Object.entries(CATS).forEach(([k, v]) => $('fl-cat').insertAdjacentHTML('beforeend', '<option value="'+k+'">'+esc(v)+'</option>'));

  function render(){
    const q = $('fl-search').value.trim().toLowerCase();
    const cat = $('fl-cat').value, dk = $('fl-diet').value;
    const words = q.split(/\s+/).filter(Boolean);
    const list = rows
      .filter(r => (!cat || r.cat === cat) && (!dk || r.d[dk]) && words.every(w => r.name.includes(w)))
      .sort((a, b) => sort.key === 'name' ? a.label.localeCompare(b.label) * sort.dir : (a[sort.key] - b[sort.key]) * sort.dir);
    $('fl-body').innerHTML = list.length ? list.map(r => {
      const tag = r.d.vegan ? 'Vegan' : r.d.veg ? 'Vegetarian' : '';
      return '<tr><td>' + esc(r.label) + (tag ? '<span class="dt">'+tag+'</span>' : '') +
        (r.u === 'each' ? ' <span class="meta">per item</span>' : r.u === 'ml' ? ' <span class="meta">per 100 ml</span>' : '') + '</td>' +
        '<td class="n">'+num(r.kcal)+'</td><td class="n">'+num(r.p,1)+'</td><td class="n">'+num(r.c,1)+'</td>' +
        '<td class="n">'+num(r.f,1)+'</td><td class="n">'+num(r.ppk,1)+'</td></tr>';
    }).join('') : '<tr><td colspan="6" class="meta">No foods match. Try a shorter search or clear a filter.</td></tr>';
    $('fl-count').textContent = list.length + ' of ' + rows.length + ' foods';
    document.querySelectorAll('#fl-table th[data-sort]').forEach(th => {
      if (th.dataset.sort === sort.key) th.setAttribute('aria-sort', sort.dir > 0 ? 'ascending' : 'descending');
      else th.removeAttribute('aria-sort');
    });
  }

  document.querySelectorAll('#fl-table th[data-sort] button').forEach(b => b.addEventListener('click', () => {
    const key = b.parentElement.dataset.sort;
    // Names sort A-Z first; numbers sort highest first, which is usually what you want.
    sort = sort.key === key ? { key, dir: -sort.dir } : { key, dir: key === 'name' ? 1 : -1 };
    render();
  }));
  ['fl-search','fl-cat','fl-diet'].forEach(id => $(id).addEventListener('input', render));

  render();
})();
