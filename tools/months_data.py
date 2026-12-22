# A sample month (4 weeks), or the whole program where it has a set length, for every program in programs_data.py.
# Each entry: MONTHS[name] = dict(note=..., weeks=[(label, [(day, [(exercise, sets, weight)])])])
# weight None means the sets text carries its own weights (lb) and spans both columns.
# The numbers are for a made-up example lifter and assume every set goes to plan.

MONTHS = {}

# Programs with a set length, shown from start to finish.
FULL_LENGTH = {'GZCL Jacked & Tan 2.0', 'Building the Monolith', 'Easy Strength (Dan John)', 'Tactical Barbell',
               'Juggernaut Method', 'Candito 6-Week Strength', 'Smolov Jr'}

PICK = 'your pick'
BW = 'bodyweight'

# Example one-rep maxes (lb) for the percentage-based programs.
MAX = dict(squat=225, bench=175, deadlift=275, ohp=115)


def rnd(x, step=5):
    n = int(x / step + 0.5) * step
    return int(n) if n == int(n) else n


def lb(x, step=5):
    return f'{rnd(x, step)} lb'


def at(ref, frac, step=5):
    """A weight written with the percentage it comes from."""
    return f'{lb(ref * frac, step)} · {frac * 100:g}%'


# Example one-rep maxes used to label straight weights as a percentage.
ONE_RM = [('close-grip', 155), ('incline', 145), ('front squat', 185), ('goblet', 100), ('squat', 225), ('bench', 175),
          ('romanian', 225), ('sumo', 275), ('deadlift', 275), ('overhead', 115), ('press', 115), ('row', 155),
          ('curl', 75), ('power clean', 155)]


def annotate(ex, sets, weight):
    if weight == PICK:
        return (ex, sets, 'leave 1–2 reps')
    if weight and weight.endswith(' lb') and weight[0].isdigit() and '%' not in weight:
        for key, top in ONE_RM + [('leg press', 360)]:
            if key in ex.lower():
                if 'leg press' in ex.lower():
                    top = 360
                return (ex, sets, f'{weight} · {int(float(weight[:-3]) / top * 100 + .5)}%')
    return (ex, sets, weight)


BASIS = {
    '1RM': '% is the share of an example one-rep max (squat 225, bench 175, deadlift 275, press 115 lb; other lifts scaled to match).',
    'TM': '% is the share of the training max.',
    'top': '% is the share of that week\'s top set.',
}


# Named picks for the lines a program leaves open. They are typical choices, not the author's list.
def _moves(sets, *names):
    return [(n, sets) for n in names]


PUSH = _moves('3 x 10–12', 'Dumbbell bench press', 'Triceps pressdown', 'Lateral raise')
LEGS = _moves('3 x 10–12', 'Leg press', 'Leg curl', 'Hanging leg raise')
PULL = _moves('3 x 10–12', 'Lat pulldown', 'Dumbbell row', 'Face pull')

# Keyed by the placeholder's name.
NAMED = {
    'Arm work': _moves('3 x 10–12', 'Barbell curl', 'Triceps pressdown'),
    'Triceps + lateral raise': _moves('3 x 8–12', 'Triceps pressdown', 'Overhead triceps extension') + _moves('3 x 15–20', 'Lateral raise'),
    'Triceps and biceps': _moves(None, 'Triceps pressdown', 'Dumbbell curl'),
    'Ab work': _moves('3 x 10–15', 'Hanging knee raise', 'Cable crunch'),
    'Core: anti-extension': _moves(None, 'Plank or ab wheel (anti-extension)'),
    'Core: anti-rotation': _moves(None, 'Pallof press (anti-rotation)'),
    'Core: extension': _moves(None, 'Arch hold or reverse hyper'),
    'Rows and shrugs': _moves('5 x 10–20', 'Dumbbell row', 'Barbell shrug'),
    'Shrugs, face pulls, curls': _moves('3 x 15–20', 'Dumbbell shrug', 'Face pull', 'Barbell curl'),
    'Accessories: chest, arms, back': _moves('3 x 8–12', 'Dumbbell bench press', 'Dumbbell row', 'Barbell curl', 'Triceps pressdown'),
    'Accessories: legs, abs': _moves('3 x 10–12', 'Leg press', 'Leg curl', 'Standing calf raise', 'Hanging leg raise'),
    'Accessories: shoulders, chest': _moves('3 x 10–15', 'Lateral raise', 'Rear delt fly', 'Cable fly'),
    'Accessories: back, abs': _moves('3 x 8–12', 'Lat pulldown', 'Seated cable row', 'Cable crunch'),
    'Accessories: arms, chest': _moves('3 x 10–12', 'Incline dumbbell press', 'EZ-bar curl', 'Skull crusher'),
    'Accessories: legs, back': _moves('3 x 8–12', 'Leg press', 'Leg curl', 'Barbell row'),
    'Accessories: upper back, triceps': _moves('3 x 10–12', 'Dumbbell row', 'Face pull', 'Triceps pressdown'),
    'Accessories: hamstrings, core': _moves('3 x 8–12', 'Romanian deadlift', 'Leg curl', 'Plank (30–60 sec)'),
    'Accessories: shoulders, upper back': _moves('3 x 10–15', 'Lateral raise', 'Lat pulldown', 'Rear delt fly'),
    'Hamstrings, glutes, back': _moves('4 x 8–12', 'Glute-ham raise', 'Romanian deadlift', 'Lat pulldown'),
    'Triceps, upper back, shoulders': _moves('4 x 8–12', 'Skull crusher', 'Barbell row', 'Lateral raise'),
    'Triceps and upper back': _moves('4 x 10–12', 'Triceps pressdown', 'Dumbbell row', 'Face pull'),
    'Rows or pull-ups': _moves(None, 'Barbell row'),
}


def _by_day(ex, rows):
    """Open-ended lines whose picks depend on what else is trained that day."""
    main = rows[0][0].lower()
    lower = 'squat' in main or 'deadlift' in main
    if ex == 'Assistance: push, pull, legs/core':
        return _moves('50–100 reps', 'Dips', 'Chin-ups', 'Leg raises' if 'squat' in main else 'Lunges')
    if ex == 'Accessories (T3)':
        return LEGS if lower else (PUSH if 'bench' in main else PULL)
    if ex == 'Accessories':
        if 'speed' in main:
            return _moves('3 x 10–12', 'Glute-ham raise', 'Reverse hyper', 'Cable crunch')
        return LEGS if 'squat' in main else (PUSH if 'bench' in main else PULL)
    if ex == 'Optional accessories':
        names = ('Leg curl', 'Hanging leg raise') if lower else ('Dumbbell curl', 'Triceps pressdown')
        return _moves('3 x 10–12', *[n + ' (optional)' for n in names])
    return None


def name_accessories(rows, label):
    out = []
    for ex, sets, weight in rows:
        picks = NAMED.get(ex) or _by_day(ex, rows)
        if not picks:
            out.append((ex, sets, weight))
            continue
        for name, own in picks:
            own = own or sets
            if 'deload' in label:
                own = '2' + own[1:]
            out.append((name, own, weight))
    return out


def month(name, note, weeks, labels=None, basis='1RM'):
    labels = labels or [''] * len(weeks)
    weeks = [[(d, [annotate(*r) for r in name_accessories(rows, label)]) for d, rows in w] for label, w in zip(labels, weeks)]
    loaded = any('%' in s or (w and '%' in w) for wk in weeks for _, rows in wk for _, s, w in rows)
    if basis == '1RM':
        note = note.replace(' ' + EXAMPLE, '').replace(EXAMPLE + ' ', '')
    if loaded:
        note = f'{note} {BASIS[basis]}'
    labels = labels or [''] * len(weeks)
    MONTHS[name] = dict(note=note, weeks=[
        (f'Week {i + 1}' + (f': {l}' if l else ''), w) for i, (l, w) in enumerate(zip(labels, weeks))])


class Linear:
    """A weight that goes up every time the lift is done."""
    def __init__(self, **lifts):  # key=(start, jump)
        self.w = {k: v[0] for k, v in lifts.items()}
        self.j = {k: v[1] for k, v in lifts.items()}

    def __call__(self, k):
        w = self.w[k]
        self.w[k] += self.j[k]
        return f'{w:g} lb'


def ramp(top, sets, step=5):
    """sets = [(percent, reps)] -> '95×5 · 115×5 ...', merging identical neighbours."""
    out = []
    for pct, reps in sets:
        s = f'{rnd(top * pct / 100, step)}×{reps} @{pct:g}%'
        if out and out[-1][0] == s:
            out[-1][1] += 1
        else:
            out.append([s, 1])
    return ' · '.join(s if n == 1 else f'{s} ({n} sets)' for s, n in out) + ' (lb)'


def double(w, rows):
    """Double progression: add reps for three weeks, then add weight and drop back.
    rows = [(name, sets, low, high, start_weight_or_None, jump)]"""
    out = []
    for name, sets, lo, hi, start, jump in rows:
        reps = [lo, int((lo + hi) / 2 + 0.5), hi, lo][w]
        if start is None:
            load = ('leave 3 reps', 'leave 2 reps', 'leave 1 rep', 'add weight')[w]
        else:
            load = f'{start + (jump if w == 3 else 0):g} lb'
        out.append((name, f'{sets} x {reps}', load))
    return out


def double_month(name, note, days):
    month(name, note, [[(d, double(w, rows)) for d, rows in days] for w in range(4)])


def alternating(w, a, b):
    """Three sessions a week: A B A, then B A B."""
    order = (a, b, a) if w % 2 == 0 else (b, a, b)
    return order


WEEKDAYS = ('Mon', 'Wed', 'Fri')


def sessions(w, a, b):
    return [(f'{d} · {f.__name__.replace("_", " ")}', f()) for d, f in zip(WEEKDAYS, alternating(w, a, b))]


# ---- Beginner linear programs ----

def _starting_strength():
    x = Linear(squat=(135, 5), bench=(95, 2.5), ohp=(65, 2.5), dead=(155, 10))

    def Workout_A():
        return [('Squat', '3 x 5', x('squat')), ('Overhead press', '3 x 5', x('ohp')), ('Deadlift', '1 x 5', x('dead'))]

    def Workout_B():
        return [('Squat', '3 x 5', x('squat')), ('Bench press', '3 x 5', x('bench')), ('Deadlift', '1 x 5', x('dead'))]

    month('Starting Strength', 'A new lifter starting at 135 lb squat, 95 lb bench, 65 lb press and 155 lb deadlift.',
          [sessions(w, Workout_A, Workout_B) for w in range(4)])


def _stronglifts():
    x = Linear(squat=(95, 5), bench=(75, 5), ohp=(55, 5), row=(75, 5), dead=(135, 10))

    def Workout_A():
        return [('Squat', '5 x 5', x('squat')), ('Bench press', '5 x 5', x('bench')), ('Barbell row', '5 x 5', x('row'))]

    def Workout_B():
        return [('Squat', '5 x 5', x('squat')), ('Overhead press', '5 x 5', x('ohp')), ('Deadlift', '1 x 5', x('dead'))]

    month('StrongLifts 5x5', 'A new lifter starting light: 95 lb squat, 75 lb bench, 55 lb press, 75 lb row and 135 lb deadlift.',
          [sessions(w, Workout_A, Workout_B) for w in range(4)])


def _greyskull():
    x = Linear(squat=(135, 5), bench=(95, 2.5), ohp=(65, 2.5), dead=(155, 5))
    weeks = []
    for w in range(4):
        first, second = (('Overhead press', 'ohp'), ('Bench press', 'bench'))[::1 if w % 2 == 0 else -1]
        days = []
        for i, d in enumerate(WEEKDAYS):
            name, key = second if i == 1 else first
            rows = [(name, '2 x 5, 1 x 5+', x(key))]
            if i == 1:
                rows += [('Deadlift', '1 x 5+', x('dead')), ('Chin-ups or rows', '3 sets', BW)]
            else:
                rows += [('Squat', '2 x 5, 1 x 5+', x('squat')),
                         ('Chin-ups or rows' if i == 0 else 'Arm work', '3 sets', BW if i == 0 else PICK)]
            days.append((f'{d} · Day {i + 1}', rows))
        weeks.append(days)
    month('Greyskull LP (original)', 'Starting at 135 lb squat, 95 lb bench, 65 lb press and 155 lb deadlift, with no doubled jumps and no resets.', weeks)


def _gzclp():
    t1 = Linear(squat=(135, 10), ohp=(65, 5), bench=(95, 5), dead=(175, 10))
    t2 = Linear(bench=(75, 5), dead=(135, 10), squat=(95, 10), ohp=(50, 5))
    days = [
        lambda: [('Squat (T1)', '5 x 3+', t1('squat')), ('Bench press (T2)', '3 x 10', t2('bench')), ('Lat pulldown (T3)', '3 x 15+', PICK)],
        lambda: [('Overhead press (T1)', '5 x 3+', t1('ohp')), ('Deadlift (T2)', '3 x 10', t2('dead')), ('Dumbbell row (T3)', '3 x 15+', PICK)],
        lambda: [('Bench press (T1)', '5 x 3+', t1('bench')), ('Squat (T2)', '3 x 10', t2('squat')), ('Lat pulldown (T3)', '3 x 15+', PICK)],
        lambda: [('Deadlift (T1)', '5 x 3+', t1('dead')), ('Overhead press (T2)', '3 x 10', t2('ohp')), ('Dumbbell row (T3)', '3 x 15+', PICK)],
    ]
    weeks = [[(f'{d} · Day {(w * 3 + i) % 4 + 1}', days[(w * 3 + i) % 4]()) for i, d in enumerate(WEEKDAYS)] for w in range(4)]
    month('GZCLP', 'Training three days a week, so the four days rotate. T1 and T2 keep separate weights for the same lift.', weeks)


def _ivysaur():
    x = Linear(squat=(135, 5), bench=(95, 2.5), row=(85, 2.5), dead=(175, 5), ohp=(65, 2.5))

    def Workout_A():
        return [('Squat', '4 x 4, last AMRAP', x('squat')), ('Bench press', '4 x 8, last AMRAP', x('bench')), ('Barbell row', '4 x 8', x('row'))]

    def Workout_B():
        return [('Deadlift', '3 x 4', x('dead')), ('Overhead press', '4 x 4, last AMRAP', x('ohp')), ('Chin-ups', '4 sets', BW)]

    month('Ivysaur 4-4-8', 'A simplified layout with small, steady jumps. Published versions rotate the lift order and size jumps from the AMRAP reps.',
          [sessions(w, Workout_A, Workout_B) for w in range(4)])


def _fierce5():
    x = Linear(squat=(135, 5), bench=(95, 2.5), prow=(85, 2.5), front=(95, 5), ohp=(65, 2.5), rdl=(115, 5))

    def Workout_A():
        return [('Squat', '3 x 5', x('squat')), ('Bench press', '3 x 5', x('bench')), ('Pendlay row', '3 x 5', x('prow')),
                ('Face pull', '3 x 10–12', PICK), ('Calf raise', '2 x 15–20', PICK)]

    def Workout_B():
        return [('Front squat', '3 x 5', x('front')), ('Overhead press', '3 x 5', x('ohp')), ('Romanian deadlift', '3 x 8', x('rdl')),
                ('Lat pulldown or chin-ups', '3 x 8', PICK), ('Ab work', '3 sets', PICK)]

    month('Fierce 5 (Novice)', 'A new lifter hitting every rep, so each main lift goes up every time it comes round.',
          [sessions(w, Workout_A, Workout_B) for w in range(4)])


def _bwf():
    weeks = []
    for w, reps in enumerate((5, 6, 7, 8)):
        rows = [('Warm-up', '10 minutes', BW)]
        rows += [(n, f'3 x {reps}', BW) for n in ('Pull-up progression', 'Squat progression', 'Dip progression',
                                                  'Hinge progression', 'Row progression', 'Push-up progression')]
        rows += [(n, f'3 x {reps + 3 + w // 3}', BW) for n in ('Core: anti-extension', 'Core: anti-rotation', 'Core: extension')]
        weeks.append([(f'{d} · Full body', rows) for d in WEEKDAYS])
    month('Bodyweight Fitness Recommended Routine',
          'Adding about a rep a week. Once you manage 3 x 8 with good form, move that exercise to its next, harder progression and go back to 3 x 5.', weeks)


def _reddit_ppl():
    x = Linear(dead=(175, 5), row=(95, 2.5), bench=(95, 2.5), ohp=(65, 2.5), squat=(135, 5))
    weeks, n = [], 0
    for w in range(4):
        days = []
        for i, d in enumerate(('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat')):
            second = n % 2
            if i % 3 == 0:
                main = ('Barbell row', '4 x 5, 1 x 5+', x('row')) if second else ('Deadlift', '1 x 5+', x('dead'))
                days.append((f'{d} · Pull', [main, ('Pull-ups or lat pulldown', '3 x 8–12', PICK), ('Cable row', '3 x 8–12', PICK),
                                             ('Face pull', '5 x 15–20', PICK), ('Hammer curl + dumbbell curl', '4 x 8–12 each', PICK)]))
            elif i % 3 == 1:
                a, b = (('Overhead press', 'ohp'), ('Bench press', 'bench')) if second else (('Bench press', 'bench'), ('Overhead press', 'ohp'))
                light = 'Overhead press' if b[1] == 'ohp' else 'Bench press'
                days.append((f'{d} · Push', [(a[0], '4 x 5, 1 x 5+', x(a[1])), (light, '3 x 8–12', PICK),
                                             ('Incline dumbbell press', '3 x 8–12', PICK), ('Triceps + lateral raise', '3 x 8–20', PICK)]))
            else:
                days.append((f'{d} · Legs', [('Squat', '2 x 5, 1 x 5+', x('squat')), ('Romanian deadlift', '3 x 8–12', PICK),
                                             ('Leg press', '3 x 8–12', PICK), ('Leg curl', '3 x 8–12', PICK), ('Calf raise', '5 x 8–12', PICK)]))
                n += 1
        weeks.append(days)
    month('Reddit PPL (Metallicadpa)', 'Six days a week. Deadlift and row take turns on pull days, bench and press take turns on push days.', weeks)


# ---- Double progression ----

def _lyle():
    double_month('Generic Bulking Routine (Lyle McDonald)',
                 'Reps climb for three weeks, then weight goes up and reps drop back. Real lifts move at their own pace.', [
        ('Mon · Lower 1', [('Squat', 3, 6, 8, 155, 5), ('Romanian deadlift', 3, 10, 12, 135, 5), ('Leg press', 3, 10, 12, 225, 10),
                           ('Leg curl', 3, 10, 12, None, 0), ('Calf raise', 4, 6, 8, None, 0)]),
        ('Tue · Upper 1', [('Bench press', 3, 6, 8, 125, 5), ('Barbell row', 3, 6, 8, 115, 5), ('Overhead press', 3, 10, 12, 65, 5),
                           ('Lat pulldown', 3, 10, 12, None, 0), ('Triceps and biceps', 2, 12, 15, None, 0)]),
        ('Thu · Lower 2', [('Deadlift', 3, 6, 8, 185, 10), ('Front squat', 3, 10, 12, 95, 5), ('Leg curl', 3, 10, 12, None, 0),
                           ('Calf raise', 4, 10, 12, None, 0)]),
        ('Fri · Upper 2', [('Incline press', 3, 6, 8, 95, 5), ('Pull-ups or pulldown', 3, 6, 8, None, 0), ('Bench press', 3, 10, 12, 105, 5),
                           ('Cable row', 3, 10, 12, None, 0), ('Triceps and biceps', 2, 12, 15, None, 0)]),
    ])


def _phul():
    double_month('PHUL', 'Reps climb for three weeks on each range, then weight goes up and reps drop back.', [
        ('Mon · Upper power', [('Bench press', 4, 3, 5, 145, 5), ('Barbell row', 4, 3, 5, 135, 5), ('Incline dumbbell press', 4, 6, 10, None, 0),
                               ('Lat pulldown', 4, 6, 10, None, 0), ('Overhead press', 3, 5, 8, 85, 5), ('Curls and skull crushers', 3, 6, 10, None, 0)]),
        ('Tue · Lower power', [('Squat', 4, 3, 5, 185, 5), ('Deadlift', 3, 3, 5, 225, 10), ('Leg press', 4, 10, 15, None, 0),
                               ('Leg curl', 3, 6, 10, None, 0), ('Calf raise', 4, 6, 10, None, 0)]),
        ('Thu · Upper hypertrophy', [('Incline bench press', 4, 8, 12, 105, 5), ('Dumbbell fly', 3, 8, 12, None, 0), ('Cable row', 4, 8, 12, None, 0),
                                     ('One-arm dumbbell row', 3, 8, 12, None, 0), ('Lateral raise', 3, 8, 12, None, 0), ('Arm work', 3, 8, 12, None, 0)]),
        ('Fri · Lower hypertrophy', [('Front squat', 4, 8, 12, 115, 5), ('Lunges', 3, 8, 12, None, 0), ('Leg extension', 3, 10, 15, None, 0),
                                     ('Leg curl', 3, 10, 15, None, 0), ('Calf raises', 4, 8, 12, None, 0)]),
    ])


def _phat():
    weeks = []
    for w in range(4):
        up = 5 if w == 3 else 0
        weeks.append([
            ('Mon · Upper power', double(w, [('Barbell row', 3, 3, 5, 135, 5), ('Weighted pull-ups', 2, 6, 10, None, 0), ('Bench press', 3, 3, 5, 145, 5),
                                             ('Weighted dips', 2, 6, 10, None, 0), ('Overhead press', 3, 6, 10, 80, 5), ('Curls and skull crushers', 3, 6, 10, None, 0)])),
            ('Tue · Lower power', double(w, [('Squat', 3, 3, 5, 185, 5), ('Hack squat', 2, 6, 10, None, 0), ('Leg extension', 2, 6, 10, None, 0),
                                             ('Romanian deadlift', 3, 5, 8, 165, 5), ('Leg curl', 2, 6, 10, None, 0), ('Calf work', 3, 6, 10, None, 0)])),
            ('Thu · Back & shoulders', [('Speed rows', '6 x 3', lb((135 + up) * .675) + ' · 67.5% of power')] +
                double(w, [('Rows and pulldowns', 3, 8, 12, None, 0), ('Shoulder presses', 3, 8, 12, None, 0), ('Lateral raises', 3, 12, 20, None, 0)])),
            ('Fri · Legs', [('Speed squats', '6 x 3', lb((185 + up) * .675) + ' · 67.5% of power')] +
                double(w, [('Hack squat', 3, 8, 12, None, 0), ('Leg press', 3, 12, 15, None, 0), ('Lunges', 3, 10, 15, None, 0),
                           ('Leg curl', 3, 8, 15, None, 0), ('Calf work', 3, 10, 20, None, 0)])),
            ('Sat · Chest & arms', [('Speed bench', '6 x 3', lb((145 + up) * .675) + ' · 67.5% of power')] +
                double(w, [('Incline press', 3, 8, 12, None, 0), ('Flyes', 3, 12, 20, None, 0), ('Biceps', 3, 8, 15, None, 0), ('Triceps', 3, 8, 15, None, 0)])),
        ])
    month('PHAT', 'Speed sets use about two thirds of that week\'s power-day weight. Everything else uses double progression.', weeks)


def _bro():
    double_month('Bro split', 'Reps climb for three weeks, then weight goes up and reps drop back.', [
        ('Mon · Chest', [('Bench press', 4, 6, 10, 125, 5), ('Incline dumbbell press', 3, 8, 12, None, 0), ('Cable fly', 3, 12, 15, None, 0), ('Dips', 3, 8, 12, None, 0)]),
        ('Tue · Back', [('Deadlift', 3, 5, 8, 205, 10), ('Pull-ups', 3, 6, 10, None, 0), ('Barbell row', 3, 8, 10, 105, 5), ('Lat pulldown', 3, 10, 12, None, 0)]),
        ('Wed · Shoulders', [('Overhead press', 4, 6, 10, 75, 5), ('Lateral raise', 4, 12, 15, None, 0), ('Rear delt fly', 3, 12, 15, None, 0), ('Shrugs', 3, 10, 12, None, 0)]),
        ('Thu · Arms', [('Barbell curl', 4, 8, 12, 50, 5), ('Close-grip bench press', 4, 8, 10, 105, 5), ('Hammer curl', 3, 10, 12, None, 0), ('Triceps pressdown', 3, 10, 12, None, 0)]),
        ('Fri · Legs', [('Squat', 4, 6, 10, 155, 5), ('Romanian deadlift', 3, 8, 10, 135, 5), ('Leg press', 3, 10, 12, None, 0), ('Leg curl', 3, 10, 12, None, 0), ('Calf raise', 4, 12, 15, None, 0)]),
    ])


def _arnold():
    chest = [('Bench press', 4, 8, 12, 115, 5), ('Incline press', 4, 8, 12, 95, 5), ('Pull-ups', 4, 8, 12, None, 0),
             ('Barbell row', 4, 8, 12, 105, 5), ('Flyes', 3, 10, 12, None, 0), ('Pullovers', 3, 10, 12, None, 0)]
    arms = [('Overhead press', 4, 8, 12, 70, 5), ('Lateral raise', 4, 10, 15, None, 0), ('Rear delt fly', 4, 10, 15, None, 0),
            ('Curls', 4, 8, 12, None, 0), ('Triceps extensions', 4, 8, 12, None, 0)]
    legs = [('Squat', 4, 8, 12, 145, 5), ('Leg press or lunges', 3, 10, 12, None, 0), ('Leg curl', 4, 10, 15, None, 0), ('Calf raise', 4, 10, 15, None, 0)]
    double_month('Arnold split', 'The three days run twice a week. Reps climb for three weeks, then weight goes up.', [
        ('Mon · Chest & back', chest), ('Tue · Shoulders & arms', arms), ('Wed · Legs', legs),
        ('Thu · Chest & back', chest), ('Fri · Shoulders & arms', arms), ('Sat · Legs', legs),
    ])


# ---- Percentage and training-max programs ----

def tm(lift, pct=.9):
    return rnd(MAX[lift] * pct)


JUMP = dict(squat=10, deadlift=10, bench=5, ohp=5)
WAVE = [([65, 75, 85], ['5', '5', '5+']), ([70, 80, 90], ['3', '3', '3+']), ([75, 85, 95], ['5', '3', '1+'])]
NAMES = dict(squat='Squat', bench='Bench press', deadlift='Deadlift', ohp='Overhead press')
EXAMPLE = 'Example maxes: squat 225, bench 175, deadlift 275, press 115 lb.'


def main_sets(t, week):
    pcts, reps = WAVE[week]
    return ramp(t, list(zip(pcts, reps)))


def _531_beginners():
    weeks = []
    for w in range(4):
        wave, cycle = w % 3, w // 3

        def lift(k):
            t = tm(k) + JUMP[k] * cycle
            return [(f'{NAMES[k]} main sets', main_sets(t, wave), None),
                    (f'{NAMES[k]} back-off', '5 x 5', at(t, WAVE[wave][0][0] / 100))]
        help_ = [('Assistance: push, pull, legs/core', '50–100 reps each', PICK)]
        weeks.append([('Mon', lift('squat') + lift('bench') + help_),
                      ('Wed', lift('deadlift') + lift('ohp') + help_),
                      ('Fri', lift('bench') + lift('squat') + help_)])
    month('5/3/1 for Beginners', EXAMPLE + ' Training max is 90% of each. Week 4 starts the second cycle with heavier training maxes.',
          weeks, ['5s', '3s', '5/3/1', '5s, new training max'], basis='TM')


def _bbb():
    weeks = []
    for w in range(4):
        days = []
        for day, k, extra in (('Mon · Press', 'ohp', ('Chin-ups or rows', '5 x 10')), ('Tue · Deadlift', 'deadlift', ('Hanging leg raise', '5 x 15')),
                              ('Thu · Bench', 'bench', ('Dumbbell row', '5 x 10')), ('Fri · Squat', 'squat', ('Leg curl', '5 x 10'))):
            t = tm(k)
            if w < 3:
                rows = [(f'{NAMES[k]} main sets', main_sets(t, w), None), (f'{NAMES[k]}', '5 x 10', at(t, .5)),
                        (extra[0], extra[1], PICK)]
            else:
                rows = [(f'{NAMES[k]} deload', ramp(t, [(40, 5), (50, 5), (60, 5)]), None), (extra[0], '3 x 10', PICK)]
            days.append((day, rows))
        weeks.append(days)
    month('5/3/1 Boring But Big', EXAMPLE + ' Training max is 90% of each, with the 5 x 10 at 50%. This is one full cycle.',
          weeks, ['5s', '3s', '5/3/1', 'deload'], basis='TM')


def _nsuns():
    volume = [(65, 8), (75, 6), (85, 4), (85, 4), (85, 4), (80, 5), (75, 6), (70, 7), (65, '8+')]
    sq = [(75, 5), (85, 3), (95, '1+'), (90, 3), (85, 3), (80, 3), (75, 5), (70, 5), (65, '5+')]
    dl = [(75, 5), (85, 3), (95, '1+'), (90, 3), (85, 3), (80, 3), (75, 3), (70, 3), (65, '3+')]
    bp = [(75, 5), (85, 3), (95, '1+'), (90, 3), (85, 5), (80, 3), (75, 5), (70, 3), (65, '5+')]
    second = [(50, 6), (60, 5), (70, 3), (70, 5), (70, 7), (70, 4), (70, 6), (70, 8)]
    weeks = []
    for w in range(4):
        t = {k: tm(k) + 5 * w for k in MAX}
        days = []
        for day, main, scheme, name2, t2, extra in (
                ('Mon', 'bench', volume, 'Overhead press', t['ohp'], 'chest, arms, back'),
                ('Tue', 'squat', sq, 'Sumo deadlift', t['deadlift'], 'legs, abs'),
                ('Wed', 'ohp', volume, 'Incline bench press', rnd(t['bench'] * .8), 'shoulders, chest'),
                ('Thu', 'deadlift', dl, 'Front squat', rnd(t['squat'] * .8), 'back, abs'),
                ('Fri', 'bench', bp, 'Close-grip bench press', rnd(t['bench'] * .9), 'arms, chest')):
            days.append((day, [(NAMES[main], ramp(t[main], scheme), None), (name2, ramp(t2, second), None),
                               (f'Accessories: {extra}', '3–4 exercises', PICK)]))
        weeks.append(days)
    month('nSuns 5/3/1 LP', EXAMPLE + ' Training max starts at 90% of each and goes up 5 lb a week, as if every 1+ set earned the smallest jump.', weeks, basis='TM')


def _texas():
    weeks = []
    dead, clean = 245, 115
    for w in range(4):
        sq, bp, pr = 225 + 5 * w, 165 + 2.5 * (w // 2), 105 + 2.5 * (w // 2)
        a, b = (('Bench press', bp), ('Overhead press', pr))[::1 if w % 2 == 0 else -1]
        weeks.append([
            ('Mon · Volume', [('Squat', '5 x 5', lb(sq * .9)), (a[0], '5 x 5', lb(a[1] * .9, 2.5)), ('Deadlift', '1 x 5', lb(dead + 5 * w))]),
            ('Wed · Light', [('Squat', '2 x 5', lb(sq * .9 * .8)), (b[0], '3 x 5', lb(b[1] * .8, 2.5)), ('Chin-ups and back extensions', '3 sets', BW)]),
            ('Fri · Intensity', [('Squat', '1 x 5, new record', lb(sq)), (a[0], '1 x 5, new record', lb(a[1], 2.5)), ('Power clean', '5 x 3', lb(clean + 5 * w))]),
        ])
    month('Texas Method', 'Starting from five-rep bests of 225 squat, 165 bench and 105 press. Friday records rise each week and Monday follows them.', weeks)


def _madcow():
    start = dict(squat=200, bench=150, row=135, ohp=95, dead=240)
    steps = [50, 62.5, 75, 87.5, 100]
    weeks = []
    for w in range(4):
        t = {k: v * 1.025 ** w for k, v in start.items()}
        nxt = {k: v * 1.025 for k, v in t.items()}

        def friday(k):
            return ramp(t[k], [(p, 5) for p in steps[:4]]) .replace(' (lb)', '') + f' · {rnd(nxt[k])}×3 @102.5% · {rnd(t[k] * .75)}×8 @75% (lb)'

        def up(k):
            return ramp(t[k], [(p, 5) for p in steps])
        weeks.append([
            ('Mon · Heavy', [('Squat', up('squat'), None), ('Bench press', up('bench'), None), ('Barbell row', up('row'), None)]),
            ('Wed · Light', [('Squat', ramp(t['squat'], [(50, 5), (62.5, 5), (75, 5), (75, 5)]), None),
                             ('Overhead press', ramp(t['ohp'], [(p, 5) for p in steps[1:]]), None),
                             ('Deadlift', ramp(t['dead'], [(p, 5) for p in steps[1:]]), None)]),
            ('Fri · Medium', [('Squat', friday('squat'), None), ('Bench press', friday('bench'), None), ('Barbell row', friday('row'), None)]),
        ])
    month('Madcow 5x5', 'Starting top sets of 200 squat, 150 bench, 135 row, 95 press and 240 deadlift, rising 2.5% a week. Sets read weight × reps.', weeks, basis='top')


def _jacked_and_tan():
    weeks = []
    for w, (rm, pct) in enumerate(((10, .75), (8, .80), (6, .85), (4, .90), (2, .95), (1, 1.0))):
        t2 = (10, 9, 8, 7, 6, 6)[w]

        def day(k, v, lift2):
            top = MAX[k] * pct
            return [(f'{NAMES[k]} (T1)', f'work up to a {rm}RM', f'about {at(MAX[k], pct)}'),
                    (f'{NAMES[k]} back-off', f'3 x {rm}', at(MAX[k], round(pct * .9, 3))),
                    (f'{v} (T2)', f'4 x {t2}', lift2),
                    ('Accessories (T3)', '3–4 x 10–15', PICK)]
        weeks.append([('Mon · Day 1', day('squat', 'Front squat', PICK)), ('Tue · Day 2', day('bench', 'Incline press', PICK)),
                      ('Thu · Day 3', day('deadlift', 'Romanian deadlift', PICK)), ('Fri · Day 4', day('ohp', 'Close-grip bench', PICK))])
    # Block two: straight sets off the maxes from block one, then a test week.
    for sets, reps, pct in ((5, 6, .725), (5, 5, .775), (5, 3, .825), (4, 2, .875), (3, 1, .925), (0, 0, 0)):
        def day2(k, v):
            main = ((f'{NAMES[k]} (T1)', f'{sets} x {reps}', at(MAX[k], pct)) if sets
                    else (f'{NAMES[k]} (T1)', 'work up to a new max', 'best that day'))
            rest = [(f'{v} (T2)', '3 x 8', PICK), ('Accessories (T3)', '3–4 x 10–15', PICK)] if sets else []
            return [main] + rest
        weeks.append([('Mon · Day 1', day2('squat', 'Front squat')), ('Tue · Day 2', day2('bench', 'Incline press')),
                      ('Thu · Day 3', day2('deadlift', 'Romanian deadlift')), ('Fri · Day 4', day2('ohp', 'Close-grip bench'))])
    month('GZCL Jacked & Tan 2.0', 'All 12 weeks. ' + EXAMPLE + ' Rep-max weights are estimates; in practice you work up until the set is hard. Block two is a representative layout.',
          weeks, ['10RM', '8RM', '6RM', '4RM', '2RM', '1RM'] + [f'block two, {x}' for x in ('sixes', 'fives', 'triples', 'doubles', 'singles', 'test')])


def _monolith():
    waves = [(70, 80, 90), (65, 75, 85), (75, 85, 95)] * 2
    weeks = []
    for w, (a, b, c) in enumerate(waves):
        t = {k: rnd(v * .85) + (JUMP[k] if w >= 3 else 0) for k, v in MAX.items()}
        five = lambda k: ramp(t[k], [(a, 5), (b, 5), (c, 5), (c, 5), (c, 5)])
        weeks.append([
            ('Mon', [('Squat', five('squat'), None), ('Overhead press', five('ohp'), None), ('Chin-ups', '100 reps total', BW),
                     ('Face pulls or pull-aparts', '100 reps', PICK)]),
            ('Wed', [('Deadlift', ramp(t['deadlift'], [(a, 5), (b, 5), (c, 5)]), None), ('Bench press', five('bench'), None),
                     ('Dips', '100–200 reps total', BW), ('Rows and shrugs', '5 x 10–20', PICK)]),
            ('Fri', [('Squat', ramp(t['squat'], [(a, 5), (b, 5), (c, 5)]), None), ('Squat, one long set', '1 x 20', at(t['squat'], (.45, .5, .55, .6, .65, .7)[w])),
                     ('Overhead press', five('ohp'), None), ('Chin-ups', '100 reps total', BW), ('Shrugs, face pulls, curls', 'high reps', PICK)]),
        ])
    month('Building the Monolith', 'All 6 weeks. ' + EXAMPLE + ' Training max is 85% of each; the order of the percentage waves is simplified.', weeks, basis='TM')


def _easy_strength():
    weeks = []
    for w in range(8):
        days = []
        for i, d in enumerate(('Mon', 'Tue', 'Wed', 'Thu', 'Fri')):
            reps = '5-3-2' if i == 2 else '2 x 5'
            add = 5 * (w // 2)
            days.append((f'{d} · Session {w * 5 + i + 1}', [
                ('Bench press', reps, lb(105 + add)), ('Pull-ups', reps, BW), ('Deadlift', '2 x 5', lb(165 + add * 2)),
                ('Goblet squat', '2 x 5', lb(50 + add)), ('Ab wheel', '1 x 10', BW)]))
        weeks.append(days)
    month('Easy Strength (Dan John)', 'All 40 sessions. The weights stay easy and only creep up when they feel light.', weeks)


def _tactical():
    weeks = []
    for w, (pct, sets) in enumerate(((.70, '5 x 5'), (.80, '5 x 5'), (.90, '4 x 3'), (.75, '5 x 5'), (.85, '5 x 3'), (.95, '3 x 1–2'))):
        days = []
        for i, d in enumerate(('Mon', 'Wed', 'Fri')):
            rows = [('Squat', sets, at(MAX['squat'], pct)), ('Bench press', sets, at(MAX['bench'], pct)),
                    ('Weighted pull-ups', sets, f'+{lb(45 * pct)} added')]
            if i == 2:
                rows.append(('Deadlift', {2: '1 x 3', 4: '1 x 3', 5: '1 x 1–2'}.get(w, '1 x 5'), at(MAX['deadlift'], pct)))
            days.append((f'{d} · Strength', rows))
        days.append(('Tue, Thu, Sat · Conditioning', [('Easy run or ruck', '30–60 minutes', BW), ('Intervals or hills', '1 day a week', BW)]))
        weeks.append(days)
    month('Tactical Barbell', 'One full 6-week block, using a three-lift strength cluster. ' + EXAMPLE, weeks,
          ['70%', '80%', '90%', '75%', '85%', '95%'])


def _sbs():
    weeks = []
    for w, (pct, reps, goal) in enumerate(((.70, 5, 10), (.75, 4, 8), (.80, 3, 6), (.725, 5, 9))):
        def main(k):
            t = tm(k, 1)
            return (NAMES[k], f'4 x {reps}, then aim for {goal}+', at(t, pct))

        def second(name, k, f):
            return (name, f'4 x {reps + 2}', at(MAX[k], round(f * pct, 3)))
        acc = [('Accessories', '2–4 exercises, 8–15 reps', PICK)]
        weeks.append([('Mon', [main('squat'), second('Close-grip bench', 'bench', .9)] + acc),
                      ('Wed', [main('bench'), second('Romanian deadlift', 'deadlift', .8)] + acc),
                      ('Fri', [main('deadlift'), second('Overhead press', 'ohp', 1), second('Front squat', 'squat', .8)] + acc)])
    month('Stronger By Science programs', 'A three-day layout in the style of the reps-to-failure template. ' + EXAMPLE + ' The real templates adjust your max from the last set.', weeks, basis='TM')


def _juggernaut():
    deload = [(40, 5), (50, 5), (60, 5)]
    waves = [
        ('10s', [(60, 10)] * 4 + [(60, '10+')], [(55, 5), (62.5, 5), (67.5, 8), (67.5, 8), (67.5, '8+')],
         [(50, 5), (60, 3), (70, 1), (75, 'max reps')]),
        ('8s', [(65, 8)] * 4 + [(65, '8+')], [(60, 3), (67.5, 3), (72.5, 6), (72.5, 6), (72.5, '6+')],
         [(50, 5), (60, 3), (70, 2), (75, 1), (80, 'max reps')]),
        ('5s', [(70, 5)] * 5 + [(70, '5+')], [(65, 2), (72.5, 2), (77.5, 4), (77.5, 4), (77.5, '4+')],
         [(50, 5), (60, 3), (70, 2), (75, 1), (80, 1), (85, 'max reps')]),
        ('3s', [(75, 3)] * 6 + [(75, '3+')], [(70, 1), (77.5, 1), (82.5, 2), (82.5, 2), (82.5, '2+')],
         [(50, 5), (60, 3), (70, 2), (75, 1), (80, 1), (85, 1), (90, 'max reps')]),
    ]
    extras = dict(squat='legs, back', bench='upper back, triceps', deadlift='hamstrings, core', ohp='shoulders, upper back')
    weeks, labels = [], []
    for n, (wave, acc, inten, real) in enumerate(waves):
        for phase, sets in (('accumulation', acc), ('intensification', inten), ('realization', real), ('deload', deload)):
            weeks.append([(d, [(NAMES[k], ramp(tm(k) + JUMP[k] * n, sets), None), (f'Accessories: {extras[k]}', '2–4 exercises', PICK)])
                          for d, k in (('Mon · Day 1', 'squat'), ('Tue · Day 2', 'bench'), ('Thu · Day 3', 'deadlift'), ('Fri · Day 4', 'ohp'))])
            labels.append(f'{wave} {phase}')
    month('Juggernaut Method', 'All four waves, 16 weeks. Training max starts at 90% of each and goes up after every wave; in practice your realization reps set the jump.',
          weeks, labels, basis='TM')


def _candito():
    plan = [
        ('muscular conditioning', ('4 x 6', .80), ('2 x 6', .80), ('4 x 8', .75)),
        ('hypertrophy', ('5 x 8', .725), ('3 x 8', .70), ('4 x 8', .75)),
        ('linear max overload', ('3 x 4–6', .85), ('3 x 3–6', .85), ('3 x 4–6', .825)),
        ('heavy acclimation', ('3 x 3', .90), ('2 x 2', .90), ('3 x 2–4', .875)),
        ('intense strength', ('1 x 1–4', .975), ('1 x 1–4', .975), ('3 x 1–4', .95)),
    ]
    weeks = []
    for _, sq, dl, bp in plan:
        def row(name, k, s):
            return (name, s[0], at(MAX[k], s[1]))
        upper = [row('Bench press', 'bench', bp), ('Rows or pull-ups', '4 x 8', PICK), ('Optional accessories', '2–3 sets', PICK)]
        lower = [row('Squat', 'squat', sq), row('Deadlift', 'deadlift', dl), ('Optional accessories', '2–3 sets', PICK)]
        weeks.append([('Mon · Lower', lower), ('Tue · Upper', upper), ('Thu · Lower', lower), ('Fri · Upper', upper)])
    test = lambda name: [(name, 'work up to a new max', 'best that day')]
    weeks.append([('Mon · Test squat', test('Squat')), ('Wed · Test bench', test('Bench press')), ('Fri · Test deadlift', test('Deadlift'))])
    month('Candito 6-Week Strength', 'All 6 weeks, simplified to show how the work gets heavier. The published sheet sets each day separately. ' + EXAMPLE,
          weeks, [p[0] for p in plan] + ['max test, or deload'])


def _smolov():
    days = (('Mon', '6 x 6', .70), ('Wed', '7 x 5', .75), ('Fri', '8 x 4', .80), ('Sat', '10 x 3', .85))
    weeks = [[(d, [('Bench press', sets, f"{lb(MAX['bench'] * p + 5 * w)} · {p * 100:g}%" + (f' +{5 * w} lb' if w else ''))]) for d, sets, p in days] for w in range(3)]
    weeks.append([('Mon', [('Bench press, light', '3 x 3', at(MAX['bench'], .6))]),
                  ('Wed', [('Bench press, openers', '3 x 1', at(MAX['bench'], .8))]),
                  ('Sat', [('Bench press', 'work up to a new max', 'best that day · 90–100%')])])
    month('Smolov Jr', 'Shown for the bench press with a 175 lb max. The program itself is three weeks; week 4 is rest and a retest.',
          weeks, ['base', 'add 5 lb', 'add 5 lb again', 'rest and retest'])


def _sheiko():
    def s(name, k, sets):
        return (name, ramp(MAX[k], sets), None)

    weeks = []
    for w, (extra, top) in enumerate(((0, 75), (1, 80), (-1, 75), (0, 80))):
        warm = [(50, 5), (60, 4), (70, 3)]
        work = [(top, 3)] * (5 + extra)
        pull = [(top, 3)] * (4 + extra)
        weeks.append([
            ('Mon · Day 1', [s('Bench press', 'bench', warm + work), s('Squat', 'squat', warm + work),
                             ('Dumbbell fly', '5 x 10', PICK), ('Good morning', '5 x 5', PICK)]),
            ('Wed · Day 2', [s('Deadlift to the knees', 'deadlift', [(50, 3), (60, 3)] + [(70, 3)] * 3), s('Incline bench press', 'bench', [(40, 4), (50, 4)] + [(60, 4)] * 3),
                             s('Deadlift from blocks', 'deadlift', [(55, 4), (65, 4)] + pull), ('Lunges', '4 x 6 each', PICK)]),
            ('Fri · Day 3', [s('Bench press', 'bench', warm + [(top - 5, 4)] * (4 + extra)), s('Squat', 'squat', warm + [(top - 5, 3)] * (4 + extra)),
                             ('Dips', '4 x 6', BW), ('Barbell row', '4 x 8', PICK)]),
        ])
    month('Sheiko', 'An illustrative block in the Sheiko style, not one of the numbered programs. ' + EXAMPLE + ' Sets read weight × reps.',
          weeks, ['medium volume', 'high volume', 'low volume', 'medium, heavier'])


def _westside():
    variations = [('Box squat', 'Floor press'), ('Deficit deadlift', 'Close-grip bench'), ('Good morning', 'Two-board press'), ('Front squat', 'Incline press')]
    weeks = []
    for w, ((low, up), pct) in enumerate(zip(variations, (.50, .55, .60, .50))):
        weeks.append([
            ('Mon · Max-effort lower', [(low, 'work up to a 1–3RM', 'best that day · 90–100%'), ('Hamstrings, glutes, back', '3–4 accessories', PICK)]),
            ('Wed · Max-effort upper', [(up, 'work up to a 1–3RM', 'best that day · 90–100%'), ('Triceps, upper back, shoulders', '3–4 accessories', PICK)]),
            ('Fri · Dynamic lower', [('Speed box squat + bands', '10 x 2', at(MAX['squat'], pct)), ('Speed deadlift', '6 x 1', at(MAX['deadlift'], round(pct + .1, 2))),
                                     ('Accessories', '3–4 exercises', PICK)]),
            ('Sat · Dynamic upper', [('Speed bench + bands', '9 x 3', at(MAX['bench'], pct)), ('Triceps and upper back', '3–4 accessories', PICK)]),
        ])
    month('Westside / Conjugate', 'Max-effort lifts change every week and speed weights wave up. Bar weights shown, before bands or chains. ' + EXAMPLE, weeks)


for _build in (_starting_strength, _stronglifts, _greyskull, _gzclp, _531_beginners, _ivysaur, _fierce5, _bwf, _reddit_ppl, _lyle,
               _phul, _phat, _texas, _madcow, _bbb, _nsuns, _jacked_and_tan, _monolith, _bro, _easy_strength, _tactical, _sbs,
               _juggernaut, _candito, _smolov, _sheiko, _westside, _arnold):
    _build()
