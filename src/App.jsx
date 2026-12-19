import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  Dumbbell,
  CalendarCheck,
  Camera,
  BrainCircuit,
  TrendingUp,
  Flame,
  Moon,
  Footprints,
  CheckCircle2,
  Eye,
  ChevronRight,
  Plus,
  Trash2,
  Edit3,
  Save,
  X,
  AlertTriangle,
  Sparkles,
  Trophy,
  Scale,
  Columns,
  Upload,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';

// ============================================================
// CONSTANTS & SAFE LOCALSTORAGE WRAPPER (snbf27_v10_)
// ============================================================
const STORAGE_PREFIX = 'snbf27_v10_';
const TARGET_DATE = new Date('2027-11-06T09:00:00');
const STORAGE_KEYS = {
  phase: `${STORAGE_PREFIX}phase`,
  macros: `${STORAGE_PREFIX}macros`,
  daily: `${STORAGE_PREFIX}daily`,
  workouts: `${STORAGE_PREFIX}workouts`,
  history: `${STORAGE_PREFIX}history`,
  weekly: `${STORAGE_PREFIX}weekly`
};

const POSES = [
  'Front Relaxed',
  'Back Relaxed',
  'Side Chest (Links)',
  'Side Chest (Rechts)',
  'Front Double Bicep',
  'Back Double Bicep',
  'Abs & Thigh'
];

const QUOTES = [
  { author: 'Dorian Yates', text: 'The last rep you almost cannot finish is the only one that forces your body to grow.' },
  { author: 'Arnold Schwarzenegger', text: 'The mind always fails first, never the body. Conquer your head.' },
  { author: 'Ronnie Coleman', text: 'Everybody wants to be a bodybuilder, but nobody wants to lift no heavy-ass weights.' },
  { author: 'Tom Platz', text: 'When you think you are at your limit, you still have five clean reps in the tank.' },
  { author: 'Chris Bumstead', text: 'It is not about being perfect—it is about being better than yesterday.' }
];

function safeLoad(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch (e) {
    return fallback;
  }
}

function safeSave(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // Ignore quota or sandbox errors
  }
}

// ============================================================
// SEED DATA
// ============================================================
const INITIAL_MACROS = {
  training: { calories: 3500, carbs: 450, protein: 240, fats: 80 },
  rest: { calories: 3400, carbs: 425, protein: 240, fats: 80 }
};

const INITIAL_DAILY_CHECKINS = [
  { id: 'd1', date: '2026-11-20', weight: 71.3, sleep: 7.4, steps: 10200, dayType: 'Trainingstag', adherence: 95, note: 'Start-Referenz Aufbau' },
  { id: 'd2', date: '2026-11-23', weight: 71.1, sleep: 7.5, steps: 10400, dayType: 'Restday', adherence: 98, note: '' },
  { id: 'd3', date: '2026-11-26', weight: 71.5, sleep: 7.6, steps: 10100, dayType: 'Trainingstag', adherence: 100, note: '' },
  { id: 'd4', date: '2026-11-29', weight: 72.1, sleep: 7.8, steps: 10800, dayType: 'Trainingstag', adherence: 100, note: 'Starker Pump' },
  { id: 'd5', date: '2026-12-02', weight: 71.7, sleep: 7.4, steps: 10500, dayType: 'Restday', adherence: 98, note: '' },
  { id: 'd6', date: '2026-12-05', weight: 71.4, sleep: 7.7, steps: 10900, dayType: 'Trainingstag', adherence: 100, note: '' },
  { id: 'd7', date: '2026-12-07', weight: 71.6, sleep: 7.6, steps: 10400, dayType: 'Restday', adherence: 100, note: 'Messung: 63.8 kg Muskelmasse, 2.1 kg Fett' },
  { id: 'd8', date: '2026-12-10', weight: 72.2, sleep: 7.5, steps: 10600, dayType: 'Trainingstag', adherence: 98, note: 'Lower B Log' },
  { id: 'd9', date: '2026-12-13', weight: 72.0, sleep: 7.4, steps: 10200, dayType: 'Restday', adherence: 95, note: '' },
  { id: 'd10', date: '2026-12-15', weight: 72.4, sleep: 7.3, steps: 9900, dayType: 'Trainingstag', adherence: 95, note: '' },
  { id: 'd11', date: '2026-12-17', weight: 72.3, sleep: 7.7, steps: 11100, dayType: 'Trainingstag', adherence: 100, note: '' },
  { id: 'd12', date: '2026-12-18', weight: 72.6, sleep: 7.6, steps: 10400, dayType: 'Restday', adherence: 98, note: '' },
  { id: 'd13', date: '2026-12-19', weight: 72.5, sleep: 8.0, steps: 10800, dayType: 'Trainingstag', adherence: 100, note: 'Volle Energie (+1.2 kg Trend)' }
];

const INITIAL_WORKOUT_TEMPLATES = {
  upper_a: {
    id: 'upper_a',
    name: 'Upper A',
    subtitle: 'Schulter, Rücken, Brust & Arme',
    exercises: [
      { id: 'ua_1', name: 'Seitheben Maschine', range: '4x 8-11', maxRep: 11, setting: 'Sitz 3, Griff 1', note: 'Nicht greifen', next: '60', lastSets: [{ w: 60, r: 10, rir: 0 }, { w: 60, r: 8, rir: 0 }, { w: 50, r: 10, rir: 1 }, { w: 50, r: 9, rir: 1 }] },
      { id: 'ua_2', name: 'Lat Neutral', range: '3x 7-11', maxRep: 11, setting: 'Standard', note: '', next: '86', lastSets: [{ w: 86, r: 11, rir: 0 }, { w: 86, r: 10, rir: 0 }, { w: 86, r: 8, rir: 1 }] },
      { id: 'ua_3', name: 'Trap Row', range: '3x 7-11', maxRep: 11, setting: 'Sitz 3, Brustpolster 1', note: '', next: '80', lastSets: [{ w: 80, r: 10, rir: 1 }, { w: 80, r: 9, rir: 1 }, { w: 80, r: 8, rir: 0 }] },
      { id: 'ua_4', name: 'Incline Chest Press', range: '10-13, 2x 7-11', maxRep: 13, setting: 'Sitz 9, Schräge 8', note: 'Bizeps zusammen', next: '25', lastSets: [{ w: 25, r: 12, rir: 0 }, { w: 25, r: 9, rir: 0 }, { w: 25, r: 8, rir: 1 }] }
    ]
  },
  lower_a: {
    id: 'lower_a',
    name: 'Lower A',
    subtitle: 'Beinbeuger, Quads, Adduktor & Waden',
    exercises: [
      { id: 'la_1', name: 'Lying Curl', range: '2x 7-10', maxRep: 10, setting: '9/12', note: '', next: '65', lastSets: [{ w: 65, r: 10, rir: 0 }, { w: 65, r: 9, rir: 0 }] },
      { id: 'la_2', name: 'Strecker', range: '2x 10-13', maxRep: 13, setting: '3/7', note: '2 s. oben', next: '75', lastSets: [{ w: 75, r: 11, rir: 0 }, { w: 75, r: 11, rir: 0 }] },
      { id: 'la_3', name: 'Pendulum', range: '2x 6-9, 12-15', maxRep: 9, setting: 'Standard', note: '', next: '40', lastSets: [{ w: 40, r: 5, rir: 0 }, { w: 30, r: 7, rir: 0 }, { w: 20, r: 13, rir: 0 }] },
      { id: 'la_4', name: 'Calves', range: '3x 7-11', maxRep: 11, setting: '2', note: '2 sec. hold', next: '109', lastSets: [{ w: 109, r: 11, rir: 0 }, { w: 109, r: 10, rir: 0 }, { w: 109, r: 9, rir: 0 }] }
    ]
  },
  upper_b: {
    id: 'upper_b',
    name: 'Upper B',
    subtitle: 'Exakte Logbuch-Daten',
    exercises: [
      { id: 'ub_1', name: 'Seitheben KH', range: '3x 11-14', maxRep: 14, setting: '', note: '', next: '17.5', lastSets: [{ w: 17.5, r: 11, rir: 0 }, { w: 15, r: 13, rir: 0 }, { w: 15, r: 12, rir: 0 }] },
      { id: 'ub_2', name: 'Latzug breit', range: '3x 7-10', maxRep: 10, setting: 'Griff/Stange (~)', note: '', next: '100x7', lastSets: [{ w: 100, r: 7, rir: 1 }, { w: 86, r: 9, rir: 0 }, { w: 86, r: 8, rir: 0 }] },
      { id: 'ub_3', name: 'Lat Row', range: '2x 9-12', maxRep: 12, setting: 'alles oben', note: 'Kontraktion', next: '40', lastSets: [{ w: 40, r: 11, rir: 0 }, { w: 40, r: 10, rir: 0 }] },
      { id: 'ub_4', name: 'Incline KH', range: '2x 9-12', maxRep: 12, setting: '30°', note: 'Brust anspannen', next: '37.5', lastSets: [{ w: 37.5, r: 11, rir: 0 }, { w: 37.5, r: 9, rir: 0 }] },
      { id: 'ub_5', name: 'Cable Flies', range: '3x 10-13', maxRep: 13, setting: '17', note: '', next: '14.7', lastSets: [{ w: 12.5, r: 12, rir: 0 }, { w: 12.5, r: 11, rir: 0 }, { w: 12.5, r: 10, rir: 0 }] },
      { id: 'ub_6', name: 'Trap Row', range: '6-9, 9-12', maxRep: 9, setting: '3\\1', note: '', next: '100/80', lastSets: [{ w: 100, r: 6, rir: 0 }, { w: 80, r: 9, rir: 0 }] },
      { id: 'ub_7', name: 'Preacher', range: '2x 12-15', maxRep: 15, setting: '7', note: '', next: '50/45', lastSets: [{ w: 50, r: 12, rir: 0 }, { w: 45, r: 12, rir: 0 }] },
      { id: 'ub_8', name: 'Tri (Superset Incline Curl)', range: '3x 8-12', maxRep: 12, setting: '', note: 'Superset mit Incline Curl', next: '', lastSets: [{ w: 36, r: 12, rir: 0 }, { w: 36, r: 10, rir: 0 }, { w: 32, r: 10, rir: 0 }] },
      { id: 'ub_9', name: 'Incline Curl', range: '3x 8-12', maxRep: 12, setting: '', note: 'Eindrehen', next: '', lastSets: [{ w: 12.5, r: 10, rir: 0 }, { w: 12.5, r: 9, rir: 0 }, { w: 12.5, r: 8, rir: 0 }] }
    ]
  },
  lower_b: {
    id: 'lower_b',
    name: 'Lower B',
    subtitle: 'Exakte Logbuch-Daten',
    exercises: [
      { id: 'lb_1', name: 'Legcurl seated', range: '2x 7-10, 10-13', maxRep: 10, setting: '8 / 10 / 2', note: 'Kein Schwung', next: '100', lastSets: [{ w: 100, r: 8, rir: 0 }, { w: 100, r: 7, rir: 0 }, { w: 85, r: 12, rir: 0 }] },
      { id: 'lb_2', name: 'Hack', range: '2x 6-9', maxRep: 9, setting: '3 frei', note: 'Quad!', next: '135', lastSets: [{ w: 130, r: 8, rir: 0 }, { w: 130, r: 7, rir: 1 }] },
      { id: 'lb_3', name: 'Matrix', range: '2x 7-11, 10-15', maxRep: 11, setting: '3', note: 'mehr Range nutzen', next: '160', lastSets: [{ w: 160, r: 12, rir: 0 }, { w: 160, r: 11, rir: 0 }, { w: 160, r: 10, rir: 0 }] },
      { id: 'lb_4', name: 'Strecker', range: '3x 10-13', maxRep: 13, setting: '3 / 7', note: '', next: '75x10', lastSets: [{ w: 70, r: 10, rir: 0 }, { w: 70, r: 8, rir: 0 }, { w: 65, r: 10, rir: 0 }] },
      { id: 'lb_5', name: 'Hips', range: '2x 9-13', maxRep: 13, setting: '5', note: '', next: '60', lastSets: [{ w: 60, r: 9, rir: 2 }, { w: 60, r: 11, rir: 0 }] },
      { id: 'lb_6', name: 'Adduktor', range: '2x 10-13', maxRep: 13, setting: '1', note: '1s Hold', next: '105', lastSets: [{ w: 100, r: 12, rir: 0 }, { w: 100, r: 10, rir: 0 }] },
      { id: 'lb_7', name: 'Rear Delts', range: '3x 12-15', maxRep: 15, setting: '1', note: '', next: '50', lastSets: [{ w: 45, r: 12, rir: 1 }, { w: 45, r: 12, rir: 0 }, { w: 45, r: 11, rir: 0 }] }
    ]
  }
};

function makePlaceholderSvg(label, weight, date) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="460" viewBox="0 0 360 460">
    <rect width="360" height="460" fill="#0f172a"/>
    <circle cx="180" cy="115" r="34" fill="#1e293b"/>
    <path d="M115 195 C115 160, 245 160, 245 195 L232 325 L210 325 L204 410 L185 410 L180 325 L175 410 L156 410 L150 325 L128 325 Z" fill="#1e293b"/>
    <rect x="20" y="20" width="320" height="420" rx="14" fill="none" stroke="#22d3ee" stroke-opacity="0.3" stroke-width="2" stroke-dasharray="6 6"/>
    <text x="180" y="56" text-anchor="middle" fill="#22d3ee" font-family="sans-serif" font-size="16" font-weight="bold">${label}</text>
    <text x="180" y="428" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="13">${date} · ${weight} kg</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const INITIAL_WEEKLY = [
  {
    id: 'w1',
    date: '2026-11-29',
    weight: 72.1,
    photos: POSES.reduce((acc, p) => {
      acc[p] = makePlaceholderSvg(p, '72.1', '29.11.2026');
      return acc;
    }, {})
  },
  {
    id: 'w2',
    date: '2026-12-19',
    weight: 72.5,
    photos: POSES.reduce((acc, p) => {
      acc[p] = makePlaceholderSvg(p, '72.5', '19.12.2026');
      return acc;
    }, {})
  }
];

// ============================================================
// INLINE SVG WEIGHT TREND CHART
// ============================================================
function WeightChart({ data }) {
  if (!Array.isArray(data) || data.length === 0) {
    return <div className="h-44 flex items-center justify-center text-sm text-slate-400">Keine Gewichtsdaten vorhanden.</div>;
  }
  const w = 640;
  const h = 190;
  const px = 38;
  const py = 22;
  const vals = data.map((d) => Number(d.weight || 0));
  const minV = Math.floor(Math.min(...vals) * 2 - 1) / 2;
  const maxV = Math.ceil(Math.max(...vals) * 2 + 1) / 2;
  const span = Math.max(0.5, maxV - minV);
  const gx = (i) => (data.length === 1 ? w / 2 : px + (i / (data.length - 1)) * (w - px * 2));
  const gy = (v) => h - py - ((v - minV) / span) * (h - py * 2);
  const pts = data.map((d, i) => `${gx(i).toFixed(1)},${gy(Number(d.weight)).toFixed(1)}`).join(' ');
  const area = `${px},${h - py} ${pts} ${gx(data.length - 1).toFixed(1)},${h - py}`;

  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44 sm:h-48">
        <defs>
          <linearGradient id="cyanGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[minV, (minV + maxV) / 2, maxV].map((tick, idx) => (
          <g key={idx}>
            <line x1={px} y1={gy(tick)} x2={w - px} y2={gy(tick)} stroke="#1e293b" strokeDasharray="4 4" strokeWidth="1" />
            <text x={4} y={gy(tick) + 4} fill="#94a3b8" fontSize="11">{tick.toFixed(1)}</text>
          </g>
        ))}
        <polygon points={area} fill="url(#cyanGrad)" />
        <polyline fill="none" stroke="#22d3ee" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" points={pts} />
        {data.map((d, i) => {
          const edge = i === 0 || i === data.length - 1;
          return (
            <circle
              key={d.id || i}
              cx={gx(i)}
              cy={gy(Number(d.weight))}
              r={edge ? 4.5 : 2.5}
              fill={edge ? '#38bdf8' : '#0f172a'}
              stroke="#22d3ee"
              strokeWidth="2"
            />
          );
        })}
      </svg>
      <div className="flex justify-between text-[11px] text-slate-400 px-2 mt-1">
        <span>{data[0]?.date}</span>
        <span>{data[Math.floor(data.length / 2)]?.date}</span>
        <span>{data[data.length - 1]?.date}</span>
      </div>
    </div>
  );
}

// ============================================================
// MAIN APP COMPONENT
// ============================================================
export default function App() {
  const [tab, setTab] = useState('dashboard');
  const [toast, setToast] = useState('');

  const [phase, setPhase] = useState(() => safeLoad(STORAGE_KEYS.phase, 'Aufbau'));
  const [macros, setMacros] = useState(() => safeLoad(STORAGE_KEYS.macros, INITIAL_MACROS));
  const [editingMacros, setEditingMacros] = useState(false);
  const [macroDraft, setMacroDraft] = useState(INITIAL_MACROS);

  const [daily, setDaily] = useState(() => safeLoad(STORAGE_KEYS.daily, INITIAL_DAILY_CHECKINS));
  const [templates, setTemplates] = useState(() => safeLoad(STORAGE_KEYS.workouts, INITIAL_WORKOUT_TEMPLATES));
  const [history, setHistory] = useState(() => safeLoad(STORAGE_KEYS.history, []));
  const [weekly, setWeekly] = useState(() => safeLoad(STORAGE_KEYS.weekly, INITIAL_WEEKLY));

  const [selectedSplit, setSelectedSplit] = useState('upper_b');
  const [sessionSets, setSessionSets] = useState({});
  const [revealed, setRevealed] = useState({});
  const [quoteIdx, setQuoteIdx] = useState(0);

  const [dailyForm, setDailyForm] = useState({
    date: '2026-12-20',
    weight: '72.5',
    sleep: '7.5',
    steps: '10500',
    dayType: 'Trainingstag',
    adherence: '100',
    note: ''
  });

  const [selectedPose, setSelectedPose] = useState(POSES[0]);
  const [compareLeft, setCompareLeft] = useState(INITIAL_WEEKLY[0].id);
  const [compareRight, setCompareRight] = useState(INITIAL_WEEKLY[1].id);
  const [newWeekDate, setNewWeekDate] = useState('2026-12-20');
  const [newWeekWeight, setNewWeekWeight] = useState('72.5');
  const [draftPhotos, setDraftPhotos] = useState({});

  useEffect(() => safeSave(STORAGE_KEYS.phase, phase), [phase]);
  useEffect(() => safeSave(STORAGE_KEYS.macros, macros), [macros]);
  useEffect(() => safeSave(STORAGE_KEYS.daily, daily), [daily]);
  useEffect(() => safeSave(STORAGE_KEYS.workouts, templates), [templates]);
  useEffect(() => safeSave(STORAGE_KEYS.history, history), [history]);
  useEffect(() => safeSave(STORAGE_KEYS.weekly, weekly), [weekly]);

  useEffect(() => {
    const tpl = templates?.[selectedSplit];
    if (!tpl) return;
    const init = {};
    (tpl.exercises || []).forEach((ex) => {
      init[ex.id] = (ex.lastSets || []).map((s) => ({
        weight: String(s.w ?? ''),
        reps: '',
        rir: String(s.rir ?? 1)
      }));
    });
    setSessionSets(init);
    setRevealed({});
  }, [selectedSplit, templates]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const countdown = useMemo(() => {
    const now = new Date();
    const diff = Math.max(0, TARGET_DATE.getTime() - now.getTime());
    const days = Math.ceil(diff / 86400000);
    return { days, weeks: Math.floor(days / 7) };
  }, []);

  const sortedAsc = useMemo(() => [...daily].sort((a, b) => (a.date || '').localeCompare(b.date || '')), [daily]);
  const sortedDesc = useMemo(() => [...sortedAsc].reverse(), [sortedAsc]);

  const kpis = useMemo(() => {
    if (sortedAsc.length === 0) return { current: 72.5, diff: 1.2, avg7: 72.3, avgSleep: 7.6, avgSteps: 10500, avgAdh: 98 };
    const current = Number(sortedAsc[sortedAsc.length - 1].weight || 72.5);
    const start = Number(sortedAsc[0].weight || 71.3);
    const last7 = sortedAsc.slice(-7);
    const avg7 = last7.reduce((s, d) => s + Number(d.weight || 0), 0) / last7.length;
    const avgSleep = last7.reduce((s, d) => s + Number(d.sleep || 0), 0) / last7.length;
    const avgSteps = Math.round(last7.reduce((s, d) => s + Number(d.steps || 0), 0) / last7.length);
    const avgAdh = Math.round(last7.reduce((s, d) => s + Number(d.adherence || 0), 0) / last7.length);
    return { current, diff: current - start, avg7, avgSleep, avgSteps, avgAdh };
  }, [sortedAsc]);

  const coach = useMemo(() => {
    let rirSum = 0;
    let rirCnt = 0;
    const increaseList = [];

    const sourceExercises = history[0]?.exercises
      ? history[0].exercises
      : Object.values(templates).flatMap((t) => t.exercises || []);

    sourceExercises.forEach((ex) => {
      const sets = ex.sets || ex.lastSets || [];
      sets.forEach((s) => {
        const r = Number(s.reps ?? s.r ?? 0);
        const rir = Number(s.rir ?? 0);
        rirSum += rir;
        rirCnt += 1;
        if (r >= Number(ex.maxRep || 12) && rir <= 1) {
          increaseList.push(`${ex.name} (${s.weight ?? s.w} kg × ${r}, RIR ${rir})`);
        }
      });
    });

    const avgRir = rirCnt > 0 ? rirSum / rirCnt : 0.4;
    return {
      avgRir,
      increaseList: [...new Set(increaseList)].slice(0, 6),
      pushHarder: avgRir >= 2.5
    };
  }, [history, templates]);

  const updateSet = (exId, idx, field, val) => {
    setSessionSets((prev) => {
      const arr = [...(prev[exId] || [])];
      if (!arr[idx]) return prev;
      arr[idx] = { ...arr[idx], [field]: val };
      return { ...prev, [exId]: arr };
    });
  };

  const saveSession = () => {
    const tpl = templates[selectedSplit];
    if (!tpl) return;
    const logged = (tpl.exercises || []).map((ex) => ({
      id: ex.id,
      name: ex.name,
      maxRep: ex.maxRep,
      sets: (sessionSets[ex.id] || []).map((s, i) => ({
        weight: Number(s.weight) || ex.lastSets?.[i]?.w || 0,
        reps: Number(s.reps) || ex.lastSets?.[i]?.r || 0,
        rir: Number(s.rir)
      }))
    }));
    setHistory((prev) => [{ id: `h_${Date.now()}`, date: new Date().toISOString().split('T')[0], split: tpl.name, exercises: logged }, ...prev]);
    setTemplates((prev) => ({
      ...prev,
      [selectedSplit]: {
        ...tpl,
        exercises: tpl.exercises.map((ex, i) => ({
          ...ex,
          lastSets: logged[i].sets.map((s) => ({ w: s.weight, r: s.reps, rir: s.rir }))
        }))
      }
    }));
    notify(`${tpl.name} gespeichert!`);
  };

  const addDaily = (e) => {
    e.preventDefault();
    const entry = {
      id: `d_${Date.now()}`,
      date: dailyForm.date,
      weight: Number(dailyForm.weight) || 72.5,
      sleep: Number(dailyForm.sleep) || 7.5,
      steps: Number(dailyForm.steps) || 10000,
      dayType: dailyForm.dayType,
      adherence: Number(dailyForm.adherence) || 100,
      note: dailyForm.note || ''
    };
    setDaily((prev) => [...prev.filter((x) => x.date !== entry.date), entry]);
    setDailyForm((p) => ({ ...p, note: '' }));
    notify('Daily Check-in gespeichert');
  };

  const onPoseUpload = (e) => {
    const file = e?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDraftPhotos((prev) => ({ ...prev, [selectedPose]: String(reader.result || '') }));
      notify(`Foto für ${selectedPose} geladen`);
    };
    reader.readAsDataURL(file);
  };

  const saveWeekly = () => {
    const id = `w_${Date.now()}`;
    const photos = POSES.reduce((acc, p) => {
      acc[p] = draftPhotos[p] || makePlaceholderSvg(p, newWeekWeight || '72.5', newWeekDate);
      return acc;
    }, {});
    setWeekly((prev) => [...prev, { id, date: newWeekDate, weight: Number(newWeekWeight) || 72.5, photos }]);
    setCompareRight(id);
    setDraftPhotos({});
    notify('Weekly Check-in gespeichert');
  };

  const leftWeek = weekly.find((w) => w.id === compareLeft) || weekly[0];
  const rightWeek = weekly.find((w) => w.id === compareRight) || weekly[weekly.length - 1];

  const NAV = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'workouts', label: 'Workouts', icon: Dumbbell },
    { id: 'daily', label: 'Daily', icon: CalendarCheck },
    { id: 'weekly', label: 'Weekly', icon: Camera },
    { id: 'coach', label: 'Coach', icon: BrainCircuit }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col pb-20 md:pb-8 font-sans">
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-slate-950 shadow-lg shadow-cyan-500/20">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-white leading-tight">Road to SNBF &apos;27</h1>
              <p className="text-[11px] text-cyan-400 font-medium">
                06. Nov. 2027 · noch {countdown.days} Tage ({countdown.weeks} Wo.)
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            {NAV.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    tab === item.id ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {toast && (
        <div className="fixed top-16 right-4 z-50 bg-cyan-500 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {toast}
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 space-y-5">
        {/* ==================== 1. DASHBOARD ==================== */}
        {tab === 'dashboard' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-[11px] font-semibold">
                  Aufbau (bis April 2027) → Prep (ab Mai 2027)
                </div>
                <div className="mt-3 flex items-baseline gap-2.5">
                  <span className="text-4xl font-black text-white tabular-nums">{countdown.days}</span>
                  <span className="text-sm text-slate-400">Tage · {countdown.weeks} Wochen bis zur Bühne</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start">
                {['Aufbau', 'Prep'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setPhase(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      phase === p ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400 flex items-center gap-1.5"><Scale className="w-3.5 h-3.5 text-cyan-400" /> Aktuell</p>
                <p className="text-2xl font-bold text-white mt-1 tabular-nums">{kpis.current.toFixed(1)} kg</p>
                <p className="text-[11px] text-cyan-400 mt-0.5">{kpis.diff >= 0 ? '+' : ''}{kpis.diff.toFixed(1)} kg Trend</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400 flex items-center gap-1.5"><Trophy className="w-3.5 h-3.5 text-blue-400" /> Bühnenziel</p>
                <p className="text-2xl font-bold text-white mt-1">65–67 kg</p>
                <p className="text-[11px] text-slate-400 mt-0.5">06.11.2027</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400 flex items-center gap-1.5"><Moon className="w-3.5 h-3.5 text-cyan-400" /> Schlaf-Ø (7d)</p>
                <p className="text-2xl font-bold text-white mt-1 tabular-nums">{kpis.avgSleep.toFixed(1)} h</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Ziel: ≥ 7.5 h</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400 flex items-center gap-1.5"><Footprints className="w-3.5 h-3.5 text-blue-400" /> Schritte-Ø (7d)</p>
                <p className="text-2xl font-bold text-white mt-1 tabular-nums">{kpis.avgSteps.toLocaleString('de-DE')}</p>
                <p className="text-[11px] text-cyan-400 mt-0.5">{kpis.avgAdh}% Adherence</p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-400">Letzte Körperzusammensetzung (<strong className="text-white">07.12.2026</strong>):</span>
              <span className="font-semibold text-cyan-400">63.8 kg Muskelmasse · 2.1 kg Fett</span>
            </div>

            {/* Editable Macros */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['training', 'rest'].map((type) => {
                const m = macros[type];
                const label = type === 'training' ? 'Trainingstag' : 'Restday';
                return (
                  <div key={type} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-white flex items-center gap-2">
                        <Flame className="w-4 h-4 text-cyan-400" /> {label}
                      </h3>
                      <button
                        onClick={() => { setMacroDraft(macros); setEditingMacros(!editingMacros); }}
                        className="text-xs text-cyan-400 hover:underline flex items-center gap-1"
                      >
                        {editingMacros ? <><X className="w-3.5 h-3.5" /> Abbruch</> : <><Edit3 className="w-3.5 h-3.5" /> Bearbeiten</>}
                      </button>
                    </div>
                    {!editingMacros ? (
                      <div className="flex items-baseline justify-between bg-slate-950 border border-slate-800 rounded-xl p-3">
                        <span className="text-xl font-black text-white tabular-nums">{Number(m.calories).toLocaleString('de-DE')} kcal</span>
                        <span className="text-xs font-semibold text-cyan-400">{m.carbs}C / {m.protein}P / {m.fats}F</span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 gap-2">
                        {['calories', 'carbs', 'protein', 'fats'].map((f) => (
                          <div key={f}>
                            <label className="text-[10px] text-slate-400 uppercase block">{f === 'calories' ? 'kcal' : f}</label>
                            <input
                              type="number"
                              value={macroDraft[type][f]}
                              onChange={(e) => setMacroDraft((p) => ({ ...p, [type]: { ...p[type], [f]: Number(e.target.value) } }))}
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {editingMacros && (
              <button
                onClick={() => { setMacros(macroDraft); setEditingMacros(false); notify('Makros gespeichert'); }}
                className="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" /> Makros speichern
              </button>
            )}

            {/* Weight Chart */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-cyan-400" /> Gewichtstrend (20.11.–19.12.2026)
                </h3>
                <span className="text-xs font-semibold text-cyan-400">+{kpis.diff.toFixed(1)} kg</span>
              </div>
              <WeightChart data={sortedAsc} />
            </div>

            {/* Daily Legend Quote */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-900/60 border border-cyan-500/20 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">Daily Legend Quote</p>
                <p className="text-sm italic text-slate-100 mt-1">&ldquo;{QUOTES[quoteIdx].text}&rdquo;</p>
                <p className="text-xs text-blue-400 font-semibold mt-1">— {QUOTES[quoteIdx].author}</p>
              </div>
              <button
                onClick={() => setQuoteIdx((q) => (q + 1) % QUOTES.length)}
                className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 hover:text-cyan-400 flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Nächstes
              </button>
            </div>
          </div>
        )}

        {/* ==================== 2. WORKOUTS (4er-SPLIT) ==================== */}
        {tab === 'workouts' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {['upper_a', 'lower_a', 'upper_b', 'lower_b'].map((id) => (
                <button
                  key={id}
                  onClick={() => setSelectedSplit(id)}
                  className={`p-3 rounded-xl border text-left transition ${
                    selectedSplit === id ? 'bg-cyan-500/15 border-cyan-400 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <p className="font-bold text-sm">{templates[id].name}</p>
                  <p className="text-[10px] truncate">{templates[id].subtitle}</p>
                </button>
              ))}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-white">{templates[selectedSplit].name}</h2>
                <p className="text-xs text-slate-400">Gewicht vorausgefüllt · <strong className="text-cyan-400">Reps blind</strong> bis Satzabschluss</p>
              </div>
              <button
                onClick={saveSession}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Einheit speichern
              </button>
            </div>

            <div className="space-y-3">
              {templates[selectedSplit].exercises.map((ex) => {
                const sets = sessionSets[ex.id] || [];
                return (
                  <div key={ex.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-white text-sm">{ex.name}</h3>
                          <span className="text-[11px] bg-slate-800 text-cyan-300 px-2 py-0.5 rounded font-medium">{ex.range}</span>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-1 text-[11px] text-slate-400">
                          {ex.setting && <span>Setting: <strong className="text-slate-200">{ex.setting}</strong></span>}
                          {ex.note && <span className="text-cyan-400 italic">{ex.note}</span>}
                          {ex.next && <span>Next: <strong className="text-blue-400">{ex.next}</strong></span>}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {sets.map((s, idx) => {
                        const isRev = Boolean(revealed[`${ex.id}_${idx}`]);
                        const prev = ex.lastSets?.[idx];
                        return (
                          <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-950 border border-slate-800 rounded-xl p-2">
                            <span className="col-span-1 text-[11px] font-bold text-slate-400 text-center">S{idx + 1}</span>
                            <div className="col-span-3 sm:col-span-2">
                              <input
                                type="number"
                                step="0.5"
                                value={s.weight}
                                onChange={(e) => updateSet(ex.id, idx, 'weight', e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white text-center"
                              />
                              <p className="text-[9px] text-slate-500 text-center mt-0.5">kg</p>
                            </div>
                            <div className="col-span-3 sm:col-span-2">
                              <input
                                type="number"
                                placeholder="Reps"
                                value={s.reps}
                                onChange={(e) => updateSet(ex.id, idx, 'reps', e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white text-center"
                              />
                              <p className="text-[9px] text-slate-500 text-center mt-0.5">Vorher: {isRev ? (prev ? prev.r : '—') : '???'}</p>
                            </div>
                            <div className="col-span-5 sm:col-span-2">
                              <select
                                value={s.rir}
                                onChange={(e) => updateSet(ex.id, idx, 'rir', e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-1 py-1.5 text-xs text-white text-center"
                              >
                                {[0, 1, 2, 3, 4].map((v) => <option key={v} value={v}>RIR {v}</option>)}
                              </select>
                              <p className="text-[9px] text-slate-500 text-center mt-0.5">Reserve</p>
                            </div>
                            <div className="col-span-12 sm:col-span-5 flex justify-end">
                              {!isRev ? (
                                <button
                                  onClick={() => setRevealed((p) => ({ ...p, [`${ex.id}_${idx}`]: true }))}
                                  className="w-full sm:w-auto px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center justify-center gap-1"
                                >
                                  <Eye className="w-3.5 h-3.5" /> Satz abschließen
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-300">
                                  Alt: <strong className="text-cyan-400">{prev ? `${prev.w}kg × ${prev.r} (RIR ${prev.rir ?? 0})` : '—'}</strong>
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== 3. DAILY CHECK-IN ==================== */}
        {tab === 'daily' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <form onSubmit={addDaily} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 h-fit">
              <h2 className="font-bold text-white flex items-center gap-2"><CalendarCheck className="w-4 h-4 text-cyan-400" /> Neuer Eintrag</h2>
              <div className="grid grid-cols-2 gap-2">
                <input type="date" value={dailyForm.date} onChange={(e) => setDailyForm((p) => ({ ...p, date: e.target.value }))} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white" />
                <input type="number" step="0.1" value={dailyForm.weight} onChange={(e) => setDailyForm((p) => ({ ...p, weight: e.target.value }))} placeholder="kg" className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white" />
                <input type="number" step="0.1" value={dailyForm.sleep} onChange={(e) => setDailyForm((p) => ({ ...p, sleep: e.target.value }))} placeholder="Schlaf h" className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white" />
                <input type="number" value={dailyForm.steps} onChange={(e) => setDailyForm((p) => ({ ...p, steps: e.target.value }))} placeholder="Schritte" className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={dailyForm.dayType} onChange={(e) => setDailyForm((p) => ({ ...p, dayType: e.target.value }))} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white">
                  <option value="Trainingstag">Trainingstag</option>
                  <option value="Restday">Restday</option>
                </select>
                <input type="number" value={dailyForm.adherence} onChange={(e) => setDailyForm((p) => ({ ...p, adherence: e.target.value }))} placeholder="Adherence %" className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white" />
              </div>
              <input type="text" value={dailyForm.note} onChange={(e) => setDailyForm((p) => ({ ...p, note: e.target.value }))} placeholder="Notiz..." className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white" />
              <button type="submit" className="w-full py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5">
                <Plus className="w-4 h-4" /> Check-in speichern
              </button>
            </form>

            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 overflow-x-auto">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white text-sm">Verlauf ({sortedDesc.length} Einträge)</h3>
                <span className="text-xs text-cyan-400 font-semibold">7-Tage-Ø: {kpis.avg7.toFixed(2)} kg</span>
              </div>
              <table className="w-full text-left text-xs min-w-[460px]">
                <thead className="text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2">Datum</th>
                    <th className="py-2">kg</th>
                    <th className="py-2">Tag</th>
                    <th className="py-2">Schlaf</th>
                    <th className="py-2">Schritte</th>
                    <th className="py-2">Notiz</th>
                    <th className="py-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {sortedDesc.map((d) => (
                    <tr key={d.id}>
                      <td className="py-2 font-mono text-slate-400">{d.date}</td>
                      <td className="py-2 font-bold text-cyan-400">{Number(d.weight).toFixed(1)}</td>
                      <td className="py-2 text-slate-300">{d.dayType}</td>
                      <td className="py-2 text-slate-300">{d.sleep}h</td>
                      <td className="py-2 text-slate-300">{Number(d.steps).toLocaleString('de-DE')}</td>
                      <td className="py-2 text-slate-400 max-w-[140px] truncate">{d.note}</td>
                      <td className="py-2 text-right">
                        <button onClick={() => setDaily((p) => p.filter((x) => x.id !== d.id))} className="text-slate-600 hover:text-rose-400">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== 4. WEEKLY CHECK-IN ==================== */}
        {tab === 'weekly' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {POSES.map((p) => (
                <button
                  key={p}
                  onClick={() => setSelectedPose(p)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    selectedPose === p ? 'bg-cyan-500 text-slate-950 border-cyan-500' : 'bg-slate-900 text-slate-300 border-slate-800'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                <h2 className="font-bold text-white text-sm flex items-center gap-2">
                  <Upload className="w-4 h-4 text-cyan-400" /> Upload: {selectedPose}
                </h2>
                <div className="bg-slate-950 border border-slate-800 rounded-xl h-64 overflow-hidden flex items-center justify-center">
                  {draftPhotos[selectedPose] ? (
                    <img src={draftPhotos[selectedPose]} alt={selectedPose} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs text-slate-500">Noch kein neues Foto ausgewählt</span>
                  )}
                </div>
                <label className="block w-full text-center py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer">
                  Foto auswählen
                  <input type="file" accept="image/*" onChange={onPoseUpload} className="hidden" />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" value={newWeekDate} onChange={(e) => setNewWeekDate(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white" />
                  <input type="number" step="0.1" value={newWeekWeight} onChange={(e) => setNewWeekWeight(e.target.value)} placeholder="kg" className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white" />
                </div>
                <button onClick={saveWeekly} className="w-full py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs">
                  Weekly Check-in speichern
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                <h2 className="font-bold text-white text-sm flex items-center gap-2">
                  <Columns className="w-4 h-4 text-cyan-400" /> Vergleich: {selectedPose}
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  <select value={compareLeft} onChange={(e) => setCompareLeft(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white">
                    {weekly.map((w) => <option key={w.id} value={w.id}>{w.date} ({w.weight} kg)</option>)}
                  </select>
                  <select value={compareRight} onChange={(e) => setCompareRight(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white">
                    {weekly.map((w) => <option key={w.id} value={w.id}>{w.date} ({w.weight} kg)</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                    <img src={leftWeek?.photos?.[selectedPose]} alt="Vorher" className="w-full h-64 object-cover" />
                    <p className="text-[11px] text-center py-1 text-slate-400">{leftWeek?.date} · {leftWeek?.weight} kg</p>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                    <img src={rightWeek?.photos?.[selectedPose]} alt="Nachher" className="w-full h-64 object-cover" />
                    <p className="text-[11px] text-center py-1 text-cyan-400">{rightWeek?.date} · {rightWeek?.weight} kg</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 5. COACH ==================== */}
        {tab === 'coach' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-400" /> Live-Coach Analyse
                </h2>
                <p className="text-xs text-slate-400 mt-1">Auswertung aus Workouts (RIR) &amp; Daily Check-ins</p>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-center">
                <p className="text-[10px] text-slate-400 uppercase">Ø-RIR</p>
                <p className="text-xl font-black text-cyan-400">{coach.avgRir.toFixed(1)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <h3 className="font-bold text-white text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" /> Gewichtstrend ({phase})
                </h3>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  Trend liegt bei <strong className="text-cyan-400">{kpis.diff >= 0 ? '+' : ''}{kpis.diff.toFixed(1)} kg</strong> (aktuell {kpis.current.toFixed(1)} kg).{' '}
                  {phase === 'Aufbau' ? 'Perfektes Tempo für sauberen Muskelaufbau Richtung April 2027.' : 'In der Prep sollte der Trend kontrolliert abwärts Richtung 65–67 kg gehen.'}
                </p>
              </div>
              <div className={`rounded-2xl p-4 border ${coach.pushHarder ? 'bg-amber-500/10 border-amber-500/30' : 'bg-slate-900 border-slate-800'}`}>
                <h3 className="font-bold text-white text-sm flex items-center gap-2">
                  {coach.pushHarder ? <AlertTriangle className="w-4 h-4 text-amber-400" /> : <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                  Trainingsintensität
                </h3>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  {coach.pushHarder
                    ? 'Deine Ø-RIR liegt bei ≥ 2.5 – geh in den Arbeitssätzen näher ans Muskelversagen (RIR 0–1).'
                    : 'Starke Intensität! Du trainierst konstant nah am Muskelversagen.'}
                </p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <h3 className="font-bold text-white text-sm">Steigerungsempfehlungen (obere Rep-Range + RIR 0–1)</h3>
              {coach.increaseList.length > 0 ? (
                <ul className="space-y-1.5">
                  {coach.increaseList.map((item, i) => (
                    <li key={i} className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-cyan-300">
                      <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                      {item} → <strong className="text-white">Gewicht steigern</strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400">Sobald du eine Einheit mit oberer Rep-Range und RIR 0–1 speicherst, erscheinen hier konkrete Empfehlungen.</p>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="w-4 h-4" /> Speicher-Namespace: {STORAGE_PREFIX}
            </div>
          </div>
        )}
      </main>

      {/* MOBILE BOTTOM NAV */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-950/95 backdrop-blur border-t border-slate-800 px-2 py-2 flex justify-around">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-semibold transition ${
                active ? 'text-cyan-400' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
