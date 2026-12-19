import React, { useState, useEffect, useMemo } from 'react';
import {
  Trophy,
  Dumbbell,
  Calendar,
  Camera,
  Sparkles,
  Scale,
  Moon,
  Footprints,
  Flame,
  Pencil,
  Check,
  X,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';

const NS = 'snbf27_v10_';

const loadStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(NS + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const saveStorage = (key, value) => {
  try {
    localStorage.setItem(NS + key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
};

const QUOTES = [
  { text: 'Disziplin ist die Brücke zwischen Zielen und Ergebnissen.', author: 'Road to SNBF ’27' },
  { text: 'Jede Wiederholung mit Kontrolle schlägt jedes Ego-Gewicht.', author: 'Focus' },
  { text: 'Der Bühnenkörper entsteht heute – nicht erst in der Peak Week.', author: 'Mindset' },
  { text: 'Konstanz schlägt Intensität. Jeden Tag 100 % Prozess.', author: 'Prep' },
  { text: 'Schlaf, Schritte, Essen, Training. Die Basics gewinnen Shows.', author: 'SNBF ’27' },
];

const INITIAL_WORKOUTS = {
  'Upper A': [
    {
      id: 'ua-1',
      name: 'Incline Chest Press (Maschine)',
      reps: '2x 6–9',
      setting: 'Sitz 3',
      note: 'Kontrollierte Exzentrik',
      next: '70',
      sets: [
        { weight: '70', reps: '', rir: 1, done: false },
        { weight: '65', reps: '', rir: 1, done: false },
      ],
    },
    {
      id: 'ua-2',
      name: 'Latzug eng (Neutralgriff)',
      reps: '3x 8–11',
      setting: 'Polster 2',
      note: 'Ellenbogen zur Hüfte',
      next: '85',
      sets: [
        { weight: '85', reps: '', rir: 1, done: false },
        { weight: '80', reps: '', rir: 1, done: false },
        { weight: '80', reps: '', rir: 0, done: false },
      ],
    },
    {
      id: 'ua-3',
      name: 'Seitheben stehend KH',
      reps: '3x 12–15',
      setting: '-',
      note: 'Kein Schwung',
      next: '15',
      sets: [
        { weight: '15', reps: '', rir: 1, done: false },
        { weight: '15', reps: '', rir: 0, done: false },
        { weight: '12.5', reps: '', rir: 0, done: false },
      ],
    },
  ],
  'Lower A': [
    {
      id: 'la-1',
      name: 'Beinpresse',
      reps: '2x 8–12',
      setting: 'Lehne 2',
      note: 'Volle Tiefe, kein Lockout',
      next: '260',
      sets: [
        { weight: '260', reps: '', rir: 1, done: false },
        { weight: '240', reps: '', rir: 0, done: false },
      ],
    },
    {
      id: 'la-2',
      name: 'Smith Squats',
      reps: '2x 6–9',
      setting: 'Füße leicht vor',
      note: 'Quad-Fokus',
      next: '70',
      sets: [
        { weight: '70', reps: '', rir: 1, done: false },
        { weight: '70', reps: '', rir: 0, done: false },
      ],
    },
    {
      id: 'la-3',
      name: 'Beinstrecker',
      reps: '3x 10–13',
      setting: '3 / 7',
      note: '1s Peak Hold',
      next: '70',
      sets: [
        { weight: '70', reps: '', rir: 0, done: false },
        { weight: '70', reps: '', rir: 0, done: false },
        { weight: '65', reps: '', rir: 0, done: false },
      ],
    },
  ],
  'Upper B': [
    {
      id: 'ub-1',
      name: 'Seitheben KH',
      reps: '3x 11–14',
      setting: '-',
      note: 'Stehend, kontrolliert',
      next: '17.5',
      sets: [
        { weight: '17.5', reps: '11', rir: 0, done: false },
        { weight: '15', reps: '13', rir: 1, done: false },
        { weight: '15', reps: '12', rir: 0, done: false },
      ],
    },
    {
      id: 'ub-2',
      name: 'Latzug breit',
      reps: '3x 7–10',
      setting: 'Griff/Stange (~)',
      note: '-',
      next: '100x7',
      sets: [
        { weight: '100', reps: '7', rir: 0, done: false },
        { weight: '86', reps: '9', rir: 1, done: false },
        { weight: '86', reps: '8', rir: 0, done: false },
      ],
    },
    {
      id: 'ub-3',
      name: 'Lat Row',
      reps: '2x 9–12',
      setting: 'alles oben',
      note: 'Kontraktion',
      next: '40',
      sets: [
        { weight: '40', reps: '11', rir: 1, done: false },
        { weight: '40', reps: '10', rir: 0, done: false },
      ],
    },
    {
      id: 'ub-4',
      name: 'Incline KH',
      reps: '2x 9–12',
      setting: '30°',
      note: 'Brust anspannen',
      next: '37.5',
      sets: [
        { weight: '37.5', reps: '11', rir: 1, done: false },
        { weight: '37.5', reps: '9', rir: 0, done: false },
      ],
    },
    {
      id: 'ub-5',
      name: 'Cable Flies',
      reps: '3x 10–13',
      setting: '17',
      note: '-',
      next: '14.7',
      sets: [
        { weight: '12.5', reps: '12', rir: 1, done: false },
        { weight: '12.5', reps: '11', rir: 0, done: false },
        { weight: '12.5', reps: '10', rir: 0, done: false },
      ],
    },
    {
      id: 'ub-6',
      name: 'Trap Row',
      reps: '6–9, 9–12',
      setting: '3\\1',
      note: '-',
      next: '100/80',
      sets: [
        { weight: '100', reps: '6', rir: 0, done: false },
        { weight: '80', reps: '9', rir: 0, done: false },
      ],
    },
    {
      id: 'ub-7',
      name: 'Preacher Curl',
      reps: '2x 12–15',
      setting: '7',
      note: '-',
      next: '50/45',
      sets: [
        { weight: '50', reps: '12', rir: 0, done: false },
        { weight: '45', reps: '12', rir: 0, done: false },
      ],
    },
    {
      id: 'ub-8',
      name: 'Trizeps (Superset)',
      reps: '3x 8–12',
      setting: '-',
      note: 'Superset mit Incline Curl',
      next: '36',
      sets: [
        { weight: '36', reps: '12', rir: 0, done: false },
        { weight: '36', reps: '10', rir: 0, done: false },
        { weight: '32', reps: '10', rir: 0, done: false },
      ],
    },
    {
      id: 'ub-9',
      name: 'Incline Curl',
      reps: '3x 8–12',
      setting: '-',
      note: 'Eindrehen',
      next: '12.5',
      sets: [
        { weight: '12.5', reps: '10', rir: 0, done: false },
        { weight: '12.5', reps: '9', rir: 0, done: false },
        { weight: '12.5', reps: '8', rir: 0, done: false },
      ],
    },
  ],
  'Lower B': [
    {
      id: 'lb-1',
      name: 'Legcurl seated',
      reps: '2x 7–10, 10–13',
      setting: '8 / 10 / 2',
      note: 'Kein Schwung',
      next: '100',
      sets: [
        { weight: '100', reps: '8', rir: 0, done: false },
        { weight: '100', reps: '7', rir: 0, done: false },
        { weight: '85', reps: '12', rir: 0, done: false },
      ],
    },
    {
      id: 'lb-2',
      name: 'Hack Squat',
      reps: '2x 6–9',
      setting: '3 frei',
      note: 'Quad!',
      next: '135',
      sets: [
        { weight: '130', reps: '8', rir: 0, done: false },
        { weight: '130', reps: '7', rir: 1, done: false },
      ],
    },
    {
      id: 'lb-3',
      name: 'Matrix',
      reps: '2x 7–11, 10–15',
      setting: '3',
      note: 'mehr Range nutzen',
      next: '160',
      sets: [
        { weight: '160', reps: '12', rir: 0, done: false },
        { weight: '160', reps: '11', rir: 0, done: false },
        { weight: '160', reps: '10', rir: 0, done: false },
      ],
    },
    {
      id: 'lb-4',
      name: 'Beinstrecker',
      reps: '3x 10–13',
      setting: '3 / 7',
      note: '-',
      next: '75x10',
      sets: [
        { weight: '70', reps: '10', rir: 0, done: false },
        { weight: '70', reps: '8', rir: 0, done: false },
        { weight: '65', reps: '10', rir: 0, done: false },
      ],
    },
    {
      id: 'lb-5',
      name: 'Hip Thrusts',
      reps: '2x 9–13',
      setting: '5',
      note: '-',
      next: '60',
      sets: [
        { weight: '60', reps: '9', rir: 2, done: false },
        { weight: '60', reps: '11', rir: 0, done: false },
      ],
    },
    {
      id: 'lb-6',
      name: 'Adduktor',
      reps: '2x 10–13',
      setting: '1',
      note: '1s Hold',
      next: '105',
      sets: [
        { weight: '100', reps: '12', rir: 0, done: false },
        { weight: '100', reps: '10', rir: 0, done: false },
      ],
    },
    {
      id: 'lb-7',
      name: 'Rear Delts',
      reps: '3x 12–15',
      setting: '1',
      note: '-',
      next: '50',
      sets: [
        { weight: '45', reps: '12', rir: 1, done: false },
        { weight: '45', reps: '12', rir: 0, done: false },
        { weight: '45', reps: '11', rir: 0, done: false },
      ],
    },
  ],
};

const INITIAL_DAILY = [
  { date: '2026-11-20', weight: 71.3, sleep: 7.4, steps: 10200, type: 'Trainingstag', adherence: 100, note: '' },
  { date: '2026-12-07', weight: 72.1, sleep: 7.6, steps: 10800, type: 'Trainingstag', adherence: 100, note: '63.8 kg Muskeln, 2.1 kg Fett' },
  { date: '2026-12-19', weight: 72.5, sleep: 7.8, steps: 10486, type: 'Trainingstag', adherence: 98, note: '' },
];

const POSES = [
  'Front Relaxed',
  'Back Relaxed',
  'Side Chest Links',
  'Side Chest Rechts',
  'Front Double Bicep',
  'Back Double Bicep',
  'Abs & Thigh',
];

export default function App() {
  const [tab, setTab] = useState('dashboard');
  const [phase, setPhase] = useState(() => loadStorage('phase', 'Aufbau'));
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [activeSplit, setActiveSplit] = useState('Upper B');
  const [workouts, setWorkouts] = useState(() => loadStorage('workouts', INITIAL_WORKOUTS));
  const [editingExId, setEditingExId] = useState(null);
  const [editDraft, setEditDraft] = useState({});
  const [blindMode, setBlindMode] = useState(true);

  const [dailyLogs, setDailyLogs] = useState(() => loadStorage('daily', INITIAL_DAILY));
  const [newDaily, setNewDaily] = useState({
    date: new Date().toISOString().slice(0, 10),
    weight: '',
    sleep: '',
    steps: '',
    type: 'Trainingstag',
    adherence: 100,
    note: '',
  });

  const [poseChecks, setPoseChecks] = useState(() => loadStorage('poses', {}));
  const [macros, setMacros] = useState(() =>
    loadStorage('macros', {
      training: { kcal: 3500, c: 450, p: 240, f: 80 },
      rest: { kcal: 3400, c: 425, p: 240, f: 80 },
    })
  );

  useEffect(() => saveStorage('phase', phase), [phase]);
  useEffect(() => saveStorage('workouts', workouts), [workouts]);
  useEffect(() => saveStorage('daily', dailyLogs), [dailyLogs]);
  useEffect(() => saveStorage('poses', poseChecks), [poseChecks]);
  useEffect(() => saveStorage('macros', macros), [macros]);

  const countdown = useMemo(() => {
    const target = new Date('2027-11-06T00:00:00');
    const now = new Date();
    const diffMs = target - now;
    const days = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    return { days, weeks: Math.floor(days / 7) };
  }, []);

  const latestDaily = dailyLogs[dailyLogs.length - 1] || { weight: 72.5, sleep: 7.6, steps: 10486, adherence: 98 };
  const startWeight = dailyLogs[0]?.weight ?? 71.3;
  const trend = (latestDaily.weight - startWeight).toFixed(1);

  const startEdit = (ex) => {
    setEditingExId(ex.id);
    setEditDraft({
      name: ex.name,
      reps: ex.reps,
      setting: ex.setting,
      note: ex.note,
      next: ex.next,
    });
  };

  const saveEdit = (split, exId) => {
    setWorkouts((prev) => ({
      ...prev,
      [split]: prev[split].map((ex) => (ex.id === exId ? { ...ex, ...editDraft } : ex)),
    }));
    setEditingExId(null);
  };

  const deleteExercise = (split, exId) => {
    setWorkouts((prev) => ({
      ...prev,
      [split]: prev[split].filter((ex) => ex.id !== exId),
    }));
    setEditingExId(null);
  };

  const addExercise = (split) => {
    const id = `${split.toLowerCase().replace(/\s/g, '')}-${Date.now()}`;
    const newEx = {
      id,
      name: 'Neue Übung',
      reps: '3x 8–12',
      setting: '-',
      note: '',
      next: '-',
      sets: [
        { weight: '', reps: '', rir: 1, done: false },
        { weight: '', reps: '', rir: 1, done: false },
      ],
    };
    setWorkouts((prev) => ({ ...prev, [split]: [...prev[split], newEx] }));
    startEdit(newEx);
  };

  const updateSet = (split, exId, setIdx, field, val) => {
    setWorkouts((prev) => ({
      ...prev,
      [split]: prev[split].map((ex) => {
        if (ex.id !== exId) return ex;
        const sets = ex.sets.map((s, i) => (i === setIdx ? { ...s, [field]: val } : s));
        return { ...ex, sets };
      }),
    }));
  };

  const addDailyLog = () => {
    if (!newDaily.weight) return;
    setDailyLogs((prev) => [
      ...prev,
      {
        ...newDaily,
        weight: parseFloat(newDaily.weight),
        sleep: parseFloat(newDaily.sleep) || 7.5,
        steps: parseInt(newDaily.steps, 10) || 10000,
        adherence: parseInt(newDaily.adherence, 10) || 100,
      },
    ]);
    setNewDaily({
      date: new Date().toISOString().slice(0, 10),
      weight: '',
      sleep: '',
      steps: '',
      type: 'Trainingstag',
      adherence: 100,
      note: '',
    });
  };

  const currentQuote = QUOTES[quoteIdx % QUOTES.length];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-slate-950/90 backdrop-blur border-b border-slate-800/80 px-4 py-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
          <Trophy className="w-5 h-5 text-slate-950" />
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight text-white">Road to SNBF ’27</h1>
          <p className="text-xs text-amber-400 font-medium">
            06. Nov. 2027 · noch {countdown.days} Tage ({countdown.weeks} Wo.)
          </p>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {/* DASHBOARD */}
        {tab === 'dashboard' && (
          <>
            {/* Countdown Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-medium">
                Aufbau (bis April 2027) → Prep (ab Mai 2027)
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-extrabold tracking-tight text-white">{countdown.days}</span>
                <span className="text-sm text-slate-400">
                  Tage · {countdown.weeks} Wochen bis zur Bühne
                </span>
              </div>
              <div className="inline-flex bg-slate-950 p-1 rounded-xl border border-slate-800">
                {['Aufbau', 'Prep'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setPhase(p)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                      phase === p
                        ? 'bg-amber-500 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Quote direkt unter dem Countdown */}
            <div className="bg-gradient-to-r from-amber-500/10 via-slate-900 to-slate-900 border border-amber-500/25 rounded-2xl p-3.5 flex items-start justify-between gap-3">
              <div>
                <p className="text-sm italic text-amber-100 leading-snug">„{currentQuote.text}“</p>
                <p className="text-[11px] text-amber-400/90 font-semibold mt-1">— {currentQuote.author}</p>
              </div>
              <button
                onClick={() => setQuoteIdx((i) => (i + 1) % QUOTES.length)}
                className="p-1.5 rounded-lg bg-slate-800/80 text-amber-400 hover:bg-slate-800 shrink-0"
                title="Nächstes Quote"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1">
                  <Scale className="w-3.5 h-3.5 text-amber-400" />
                  <span>Aktuell</span>
                </div>
                <div className="text-2xl font-bold text-white">{latestDaily.weight.toFixed(1)} kg</div>
                <div className="text-xs text-amber-400 mt-1">
                  {Number(trend) >= 0 ? `+${trend}` : trend} kg Trend
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <span>Bühnenziel</span>
                </div>
                <div className="text-2xl font-bold text-white">65–67 kg</div>
                <div className="text-xs text-slate-400 mt-1">06.11.2027</div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1">
                  <Moon className="w-3.5 h-3.5 text-amber-400" />
                  <span>Schlaf-Ø (7d)</span>
                </div>
                <div className="text-2xl font-bold text-white">{latestDaily.sleep} h</div>
                <div className="text-xs text-slate-400 mt-1">Ziel: ≥ 7.5 h</div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1">
                  <Footprints className="w-3.5 h-3.5 text-amber-400" />
                  <span>Schritte-Ø (7d)</span>
                </div>
                <div className="text-2xl font-bold text-white">
                  {latestDaily.steps.toLocaleString('de-CH')}
                </div>
                <div className="text-xs text-amber-400 mt-1">{latestDaily.adherence}% Adherence</div>
              </div>
            </div>

            {/* Body Comp */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
              <p className="text-xs text-slate-400">Letzte Körperzusammensetzung (07.12.2026):</p>
              <p className="text-sm font-semibold text-amber-400 mt-1">
                63.8 kg Muskelmasse · 2.1 kg Fett
              </p>
            </div>

            {/* Macros */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>Makro-Ziele</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="text-amber-400 font-semibold mb-1">Trainingstag</div>
                  <div className="text-lg font-bold text-white">{macros.training.kcal} kcal</div>
                  <div className="text-slate-400 mt-1">
                    {macros.training.c}C · {macros.training.p}P · {macros.training.f}F
                  </div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="text-slate-300 font-semibold mb-1">Restday</div>
                  <div className="text-lg font-bold text-white">{macros.rest.kcal} kcal</div>
                  <div className="text-slate-400 mt-1">
                    {macros.rest.c}C · {macros.rest.p}P · {macros.rest.f}F
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* WORKOUTS */}
        {tab === 'workouts' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">4er-Split Workouts</h2>
              <button
                onClick={() => setBlindMode((b) => !b)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-amber-400"
              >
                {blindMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{blindMode ? 'Blind' : 'Offen'}</span>
              </button>
            </div>

            {/* Split Selector */}
            <div className="grid grid-cols-4 gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
              {Object.keys(workouts).map((s) => (
                <button
                  key={s}
                  onClick={() => setActiveSplit(s)}
                  className={`py-2 rounded-lg text-xs font-semibold transition ${
                    activeSplit === s
                      ? 'bg-amber-500 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Exercises */}
            <div className="space-y-3">
              {workouts[activeSplit].map((ex) => {
                const isEditing = editingExId === ex.id;
                return (
                  <div
                    key={ex.id}
                    className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3"
                  >
                    {isEditing ? (
                      <div className="space-y-2.5">
                        <div>
                          <label className="text-[11px] text-slate-400">Übungsname</label>
                          <input
                            value={editDraft.name}
                            onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                            className="w-full mt-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:border-amber-500 outline-none"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[11px] text-slate-400">Rep-Range</label>
                            <input
                              value={editDraft.reps}
                              onChange={(e) => setEditDraft({ ...editDraft, reps: e.target.value })}
                              className="w-full mt-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-500 outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] text-slate-400">Setting</label>
                            <input
                              value={editDraft.setting}
                              onChange={(e) => setEditDraft({ ...editDraft, setting: e.target.value })}
                              className="w-full mt-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-500 outline-none"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[11px] text-slate-400">Notiz / Cue</label>
                            <input
                              value={editDraft.note}
                              onChange={(e) => setEditDraft({ ...editDraft, note: e.target.value })}
                              className="w-full mt-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-500 outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] text-slate-400">Next Target</label>
                            <input
                              value={editDraft.next}
                              onChange={(e) => setEditDraft({ ...editDraft, next: e.target.value })}
                              className="w-full mt-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-500 outline-none"
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <button
                            onClick={() => deleteExercise(activeSplit, ex.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/15 text-red-400 text-xs font-medium"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Löschen
                          </button>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setEditingExId(null)}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium"
                            >
                              Abbrechen
                            </button>
                            <button
                              onClick={() => saveEdit(activeSplit, ex.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Speichern
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-bold text-white">{ex.name}</h3>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {ex.reps} · Setting: <span className="text-slate-200">{ex.setting}</span>
                              {ex.next && ex.next !== '-' && (
                                <> · Next: <span className="text-amber-400 font-semibold">{ex.next}</span></>
                              )}
                            </p>
                            {ex.note && ex.note !== '-' && (
                              <p className="text-[11px] text-amber-300/90 mt-1 italic">Note: {ex.note}</p>
                            )}
                          </div>
                          <button
                            onClick={() => startEdit(ex)}
                            className="p-2 rounded-lg bg-slate-800/80 text-amber-400 hover:bg-slate-800 shrink-0"
                            title="Übung bearbeiten"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          {ex.sets.map((s, idx) => (
                            <div
                              key={idx}
                              className={`grid grid-cols-12 gap-1.5 items-center p-1.5 rounded-xl border ${
                                s.done
                                  ? 'bg-amber-500/10 border-amber-500/30'
                                  : 'bg-slate-950 border-slate-800'
                              }`}
                            >
                              <span className="col-span-2 text-[11px] font-semibold text-slate-400 pl-1">
                                S{idx + 1}
                              </span>
                              <input
                                value={s.weight}
                                onChange={(e) =>
                                  updateSet(activeSplit, ex.id, idx, 'weight', e.target.value)
                                }
                                placeholder="kg"
                                className="col-span-3 px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-center text-white focus:border-amber-500 outline-none"
                              />
                              <input
                                value={s.reps}
                                onChange={(e) =>
                                  updateSet(activeSplit, ex.id, idx, 'reps', e.target.value)
                                }
                                type={blindMode && !s.done ? 'password' : 'text'}
                                placeholder="Reps"
                                className="col-span-3 px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-center text-white focus:border-amber-500 outline-none"
                              />
                              <select
                                value={s.rir}
                                onChange={(e) =>
                                  updateSet(activeSplit, ex.id, idx, 'rir', Number(e.target.value))
                                }
                                className="col-span-2 px-1 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-amber-400 text-center outline-none"
                              >
                                {[0, 1, 2, 3, 4].map((r) => (
                                  <option key={r} value={r}>
                                    R{r}
                                  </option>
                                ))}
                              </select>
                              <button
                                onClick={() => updateSet(activeSplit, ex.id, idx, 'done', !s.done)}
                                className={`col-span-2 py-1 rounded-lg flex items-center justify-center transition ${
                                  s.done
                                    ? 'bg-amber-500 text-slate-950'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              <button
                onClick={() => addExercise(activeSplit)}
                className="w-full py-3 rounded-2xl border border-dashed border-amber-500/40 text-amber-400 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-amber-500/10 transition"
              >
                <Plus className="w-4 h-4" />
                Übung zu {activeSplit} hinzufügen
              </button>
            </div>
          </div>
        )}

        {/* DAILY */}
        {tab === 'daily' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white">Daily Check-in</h2>
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-slate-400">Datum</label>
                  <input
                    type="date"
                    value={newDaily.date}
                    onChange={(e) => setNewDaily({ ...newDaily, date: e.target.value })}
                    className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400">Gewicht (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="72.5"
                    value={newDaily.weight}
                    onChange={(e) => setNewDaily({ ...newDaily, weight: e.target.value })}
                    className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400">Schlaf (h)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="7.5"
                    value={newDaily.sleep}
                    onChange={(e) => setNewDaily({ ...newDaily, sleep: e.target.value })}
                    className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400">Schritte</label>
                  <input
                    type="number"
                    placeholder="10000"
                    value={newDaily.steps}
                    onChange={(e) => setNewDaily({ ...newDaily, steps: e.target.value })}
                    className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
              </div>
              <button
                onClick={addDailyLog}
                className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold"
              >
                Eintrag speichern
              </button>
            </div>

            <div className="space-y-2">
              {[...dailyLogs].reverse().map((d, i) => (
                <div
                  key={i}
                  className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-white">{d.date}</div>
                    <div className="text-slate-400">
                      {d.sleep}h Schlaf · {d.steps.toLocaleString('de-CH')} Schritte
                    </div>
                    {d.note && <div className="text-amber-400 text-[11px] mt-0.5">{d.note}</div>}
                  </div>
                  <div className="text-base font-bold text-amber-400">{d.weight.toFixed(1)} kg</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WEEKLY */}
        {tab === 'weekly' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white">Weekly Check-in (7 Posen)</h2>
            <div className="space-y-2">
              {POSES.map((pose) => {
                const checked = !!poseChecks[pose];
                return (
                  <button
                    key={pose}
                    onClick={() => setPoseChecks((p) => ({ ...p, [pose]: !p[pose] }))}
                    className={`w-full p-3.5 rounded-2xl border flex items-center justify-between text-sm transition ${
                      checked
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-slate-900/90 border-slate-800 text-slate-200'
                    }`}
                  >
                    <span className="font-medium">{pose}</span>
                    <ChevronRight className={`w-4 h-4 ${checked ? 'text-amber-400' : 'text-slate-500'}`} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* COACH */}
        {tab === 'coach' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white">Coach-Übersicht</h2>
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2 text-sm">
              <p className="text-amber-400 font-semibold">Status: {phase}</p>
              <p className="text-slate-300">
                Aktuelles Gewicht: <strong>{latestDaily.weight.toFixed(1)} kg</strong> ({Number(trend) >= 0 ? `+${trend}` : trend} kg seit Start).
              </p>
              <p className="text-slate-400 text-xs leading-relaxed">
                Fokus im Aufbau bis April 2027: Progressive Overload im 4er-Split loggen, Schlaf ≥ 7.5h halten und RIR sauber tracken. Ab Mai 2027 geht es kontrolliert Richtung 65–67 kg Bühnengewicht.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-slate-950/95 backdrop-blur border-t border-slate-800/80 px-2 py-2">
        <div className="max-w-md mx-auto grid grid-cols-5 gap-1">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: Trophy },
            { id: 'workouts', label: 'Workouts', icon: Dumbbell },
            { id: 'daily', label: 'Daily', icon: Calendar },
            { id: 'weekly', label: 'Weekly', icon: Camera },
            { id: 'coach', label: 'Coach', icon: Sparkles },
          ].map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-medium transition ${
                  active ? 'text-amber-400' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
