#!/usr/bin/env python3
"""Build programs/<slug>.html for every program in tools/programs_data.py.

Run from the repo root:  python3 tools/build_programs.py
"""
import html, os, re, sys

sys.path.insert(0, os.path.dirname(__file__))
from programs_data import PROGRAMS  # noqa: E402
from months_data import MONTHS, FULL_LENGTH  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'programs')
ASSET_V = '20261222a'  # keep in step with index.html so browsers fetch fresh CSS

GOAL_LABEL = {'Strength': 'Strength', 'Size': 'Muscle size', 'Both': 'Strength + size', 'General': 'General fitness'}
e = lambda s: html.escape(s, quote=True)


def slug(name):
    # Must match slugOf() in js/lifting.js
    s = name.lower().replace('&', 'and')
    return re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', s))


def days_text(d):
    return f'{d[0]} days a week' if d[0] == d[1] else f'{d[0]}–{d[1]} days a week'


BY_NAME = {p['name']: p for p in PROGRAMS}


def month_row(ex, sets, weight):
    if weight is None:  # the sets text carries its own weights
        chips = ''.join(f'<span>{e(s)}</span>' for s in sets.removesuffix(' (lb)').split(' · '))
        return f'<tr><td>{e(ex)}</td><td class="pg-ramp" colspan="2">{chips}</td></tr>'
    return f'<tr><td>{e(ex)}</td><td class="lf-sets">{e(sets)}</td><td class="lf-w">{e(weight)}</td></tr>'


def month_html(m):
    return ''.join(
        f'<details class="pg-wk"{" open" if i == 0 else ""}><summary>{e(label)}</summary><div class="lf-days-grid pg-week">' +
        ''.join('<div class="lf-day"><div class="lf-day-head"><span class="lf-day-name">' + e(day) + '</span></div>'
                '<table class="lf-table pg-mtable"><tbody>' + ''.join(month_row(*r) for r in rows) + '</tbody></table></div>'
                for day, rows in days) +
        '</div></details>'
        for i, (label, days) in enumerate(m['weeks']))


def page(p):
    tags = ''.join(f'<span>{e(t)}</span>' for t in (p['level'], days_text(p['days']), GOAL_LABEL[p['goal']]))
    week = ''.join(
        '<div class="lf-day"><div class="lf-day-head"><span class="lf-day-name">' + e(day) + '</span></div>'
        '<table class="lf-table pg-table"><tbody>' +
        ''.join(f'<tr><td>{e(ex)}</td><td class="lf-sets">{e(sets)}</td></tr>' for ex, sets in rows) +
        '</tbody></table></div>'
        for day, rows in p['week'])
    li = lambda items: '<ul>' + ''.join(f'<li>{e(i)}</li>' for i in items) + '</ul>'
    related = ''.join(
        f'<a class="pg-rel" href="{slug(n)}.html"><b>{e(n)}</b><span>{e(BY_NAME[n]["level"])} · {e(days_text(BY_NAME[n]["days"]))}</span></a>'
        for n in p['related'] if n in BY_NAME)
    onsite = ''
    if p.get('onsite'):
        onsite = (f'<div class="pg-onsite"><b>Want something similar, already set up?</b> Our lifting tab builds a full '
                  f'week-by-week plan for <b>{e(p["onsite"])}</b> with every weight worked out. '
                  f'<a href="../index.html#lifting">Open the lifting tab →</a></div>')
    m = MONTHS[p['name']]
    desc = e(p['summary'])
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>{e(p["name"])} — First Principles Fitness</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="{desc}">
<meta property="og:title" content="{e(p["name"])} — First Principles Fitness">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="article">
<meta name="theme-color" content="#f3efe6">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23f3efe6'/%3E%3Crect x='4' y='9' width='4' height='14' rx='1' fill='%235e7a4c'/%3E%3Crect x='24' y='9' width='4' height='14' rx='1' fill='%235e7a4c'/%3E%3Crect x='8' y='14.5' width='16' height='3' fill='%232f3a2c'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&family=DM+Serif+Display&display=swap">
<link rel="stylesheet" href="../css/styles.css?v={ASSET_V}">
</head>
<body>
<div class="wrap pg">

  <header class="site-head">
    <a class="brand" href="../index.html">First Principles <span>Fitness</span></a>
    <nav class="pg-crumbs"><a href="../index.html#lifting">Lifting</a> › <a href="../index.html#lifting-directory">Programs</a> › {e(p["name"])}</nav>
  </header>

  <div class="panel-intro pg-intro">
    <h1>{e(p["name"])}</h1>
    <div class="lf-dir-tags">{tags}</div>
    <p>{e(p["summary"])}</p>
  </div>

  <div class="pg-facts">
    <div><span>LEVEL</span><b>{e(p["level"])}</b></div>
    <div><span>DAYS</span><b>{e(days_text(p["days"]))}</b></div>
    <div><span>GOAL</span><b>{e(GOAL_LABEL[p["goal"]])}</b></div>
    <div><span>LENGTH</span><b>{e(p["length"])}</b></div>
    <div><span>EQUIPMENT</span><b>{e(p["equipment"])}</b></div>
  </div>

  <h2 class="section-title">WHAT IT IS</h2>
  <div class="card pg-text"><p>{e(p["about"])}</p>
    <h3>Good for</h3>{li(p["who"])}
  </div>

  <h2 class="section-title">A TYPICAL WEEK</h2>
  <p class="weeks-note">{e(p["schedule"])}</p>
  <div class="lf-days-grid pg-week">{week}</div>

  <h2 class="section-title">{"THE WHOLE PROGRAM" if p["name"] in FULL_LENGTH else "A SAMPLE MONTH"}</h2>
  <p class="weeks-note">{e(m["note"])} This is an example, not your prescription: start from your own weights. Accessory picks are typical choices; swap in what suits you.</p>
  {month_html(m)}

  <h2 class="section-title">HOW YOU PROGRESS</h2>
  <div class="card pg-text">{li(p["progression"])}</div>

  <div class="grid2 pg-procon">
    <div class="card pg-text pg-good"><h3>What's good</h3>{li(p["good"])}</div>
    <div class="card pg-text pg-watch"><h3>Watch out for</h3>{li(p["watch"])}</div>
  </div>

  {onsite}

  <h2 class="section-title">SIMILAR PROGRAMS</h2>
  <div class="pg-related">{related}</div>

  <p class="pg-fine">This is our own summary of how the program usually runs. Authors publish their own versions and updates, and details vary, so treat the sets and reps above as a typical layout rather than the official one. Not medical advice.</p>

  <footer class="pg-foot">
    <a href="../index.html#lifting-directory">← All programs</a>
    <a href="../index.html">First Principles Fitness</a>
  </footer>
</div>
</body>
</html>
'''


def main():
    os.makedirs(OUT, exist_ok=True)
    keep = set()
    for p in PROGRAMS:
        for n in p['related']:
            assert n in BY_NAME, f'{p["name"]}: unknown related program {n!r}'
        name = slug(p['name']) + '.html'
        keep.add(name)
        with open(os.path.join(OUT, name), 'w') as f:
            f.write(page(p))
    for old in os.listdir(OUT):
        if old.endswith('.html') and old not in keep:
            os.remove(os.path.join(OUT, old))
    print(f'Wrote {len(keep)} pages to programs/')


if __name__ == '__main__':
    main()
