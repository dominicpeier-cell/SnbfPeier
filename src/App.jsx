import React, { useState, useEffect, useMemo } from 'react';
import {
  Trophy,
  Check,
  X,
  Plus,
  Trash2,
  Pencil,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Target,
  Flame,
  Calendar as CalendarIcon,
  BookOpen,
  Headphones,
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
  { text: 'Shadow Mode: Kopf runter, Arbeit rein.', author: 'Dorian' },
];

const INITIAL_HABITS = [
  { id: 'h-1', name: '≥ 7.5h Schlaf', frequency: 'Daily', history: {} },
  { id: 'h-2', name: '10.000 Schritte', frequency: 'Daily', history: {} },
  { id: 'h-3', name: 'Posing-Session (15 Min)', frequency: 'Weekly', history: {} },
];

const INITIAL_BOOKS = [
  {
    id: 'b-1',
    title: 'Atomic Habits',
    author: 'James Clear',
    type: 'Buch',
    takeaways: '- Systeme schlagen Ziele\n- Kleine 1%-Verbesserungen summieren sich',
    actions: '- Gym-Tasche und Meals immer am Vorabend richten\n- Nach T3-Nachtdienst klare Routine für Schlaf',
  },
];

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const MONTHS = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
];

const toDateKey = (year, month, day) => {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
};

const getTodayKey = () => {
  const now = new Date();
  return toDateKey(now.getFullYear(), now.getMonth(), now.getDate());
};

const getPeriodKey = (frequency) => {
  const now = new Date();
  if (frequency === 'Daily') return getTodayKey();
  if (frequency === 'Monthly') {
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
};

export default function App() {
  const [tab, setTab] = useState('dashboard');
  const [phase, setPhase] = useState(() => loadStorage('phase', 'Aufbau'));
  const [quoteIdx, setQuoteIdx] = useState(0);

  // Calendar state
  const [trainedDays, setTrainedDays] = useState(() => {
    const saved = loadStorage('trained_days', null);
    return saved && typeof saved === 'object' ? saved : {};
  });

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  // Habits state
  const [habits, setHabits] = useState(() => {
    const saved = loadStorage('habits', null);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_HABITS;
  });
  const [editingHabitId, setEditingHabitId] = useState(null);
  const [habitDraft, setHabitDraft] = useState({ name: '', frequency: 'Daily' });

  // Books / Audiobooks state
  const [books, setBooks] = useState(() => {
    const saved = loadStorage('books', null);
    return Array.isArray(saved) ? saved : INITIAL_BOOKS;
  });
  const [editingBookId, setEditingBookId] = useState(null);
  const [bookDraft, setBookDraft] = useState({
    title: '',
    author: '',
    type: 'Buch',
    takeaways: '',
    actions: '',
  });

  useEffect(() => saveStorage('phase', phase), [phase]);
  useEffect(() => saveStorage('trained_days', trainedDays), [trainedDays]);
  useEffect(() => saveStorage('habits', habits), [habits]);
  useEffect(() => saveStorage('books', books), [books]);

  const countdown = useMemo(() => {
    const target = new Date('2027-11-06T00:00:00');
    const diffMs = target - new Date();
    const days = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    return { days, weeks: Math.floor(days / 7) };
  }, []);

  const year2027Progress = useMemo(() => {
    const start = new Date('2027-01-01T00:00:00');
    const end = new Date('2028-01-01T00:00:00');
    const current = new Date();
    if (current < start) return { pct: 0, daysLeft: 365 };
    if (current >= end) return { pct: 100, daysLeft: 0 };
    const total = end - start;
    const elapsed = current - start;
    return {
      pct: Math.round((elapsed / total) * 100),
      daysLeft: Math.ceil((end - current) / (1000 * 60 * 60 * 24)),
    };
  }, []);

  const toggleDayTrained = (dateKey) => {
    setTrainedDays((prev) => {
      const next = { ...prev };
      if (next[dateKey]) {
        delete next[dateKey];
      } else {
        next[dateKey] = true;
      }
      return next;
    });
  };

  const monthData = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7;
    const cells = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
    const trainedCount = Object.keys(trainedDays).filter((k) => k.startsWith(monthPrefix)).length;
    return { cells, trainedCount };
  }, [viewYear, viewMonth, trainedDays]);

  const changeMonth = (delta) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const setHabitStatus = (habitId, status) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const pKey = getPeriodKey(h.frequency);
        const nextHistory = { ...(h.history || {}) };
        if (nextHistory[pKey] === status) {
          delete nextHistory[pKey];
        } else {
          nextHistory[pKey] = status;
        }
        return { ...h, history: nextHistory };
      })
    );
  };

  const addHabit = () => {
    const id = `h-${Date.now()}`;
    const newHabit = { id, name: 'Neuer Habit', frequency: 'Daily', history: {} };
    setHabits((prev) => [...prev, newHabit]);
    setEditingHabitId(id);
    setHabitDraft({ name: newHabit.name, frequency: newHabit.frequency });
  };

  const saveHabitEdit = (id) => {
    if (!habitDraft.name.trim()) return;
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id ? { ...h, name: habitDraft.name.trim(), frequency: habitDraft.frequency } : h
      )
    );
    setEditingHabitId(null);
  };

  const deleteHabit = (id) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setEditingHabitId(null);
  };

  // Book actions
  const addBook = () => {
    const id = `b-${Date.now()}`;
    const newBook = {
      id,
      title: '',
      author: '',
      type: 'Buch',
      takeaways: '',
      actions: '',
    };
    setBooks((prev) => [newBook, ...prev]);
    setEditingBookId(id);
    setBookDraft({
      title: '',
      author: '',
      type: 'Buch',
      takeaways: '',
      actions: '',
    });
  };

  const startEditBook = (b) => {
    setEditingBookId(b.id);
    setBookDraft({
      title: b.title,
      author: b.author,
      type: b.type || 'Buch',
      takeaways: b.takeaways || '',
      actions: b.actions || '',
    });
  };

  const saveBookEdit = (id) => {
    if (!bookDraft.title.trim()) return;
    setBooks((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              title: bookDraft.title.trim(),
              author: bookDraft.author.trim(),
              type: bookDraft.type,
              takeaways: bookDraft.takeaways,
              actions: bookDraft.actions,
            }
          : b
      )
    );
    setEditingBookId(null);
  };

  const deleteBook = (id) => {
    setBooks((prev) => prev.filter((b) => b.id !== id));
    setEditingBookId(null);
  };

  const todayKey = getTodayKey();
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
        {/* DASHBOARD TAB */}
        {tab === 'dashboard' && (
          <>
            {/* Countdown */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-medium">
                Aufbau (bis April 2027) → Prep (ab Mai 2027)
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-extrabold tracking-tight text-white">
                  {countdown.days}
                </span>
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
                <p className="text-[11px] text-amber-400/90 font-semibold mt-1">
                  — {currentQuote.author}
                </p>
              </div>
              <button
                onClick={() => setQuoteIdx((i) => (i + 1) % QUOTES.length)}
                className="p-1.5 rounded-lg bg-slate-800/80 text-amber-400 hover:bg-slate-800 shrink-0"
                title="Nächstes Quote"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Trainings-Kalender */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-amber-400" />
                  <h2 className="text-sm font-bold text-white">
                    {MONTHS[viewMonth]} {viewYear}
                  </h2>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => changeMonth(-1)}
                    className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-amber-400"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => changeMonth(1)}
                    className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-amber-400"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-500">
                {WEEKDAYS.map((w) => (
                  <div key={w} className="py-1">
                    {w}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {monthData.cells.map((day, i) => {
                  if (!day) return <div key={`empty-${i}`} />;
                  const key = toDateKey(viewYear, viewMonth, day);
                  const isTrained = !!trainedDays[key];
                  const isToday = key === todayKey;
                  return (
                    <button
                      key={key}
                      onClick={() => toggleDayTrained(key)}
                      className={`aspect-square rounded-xl flex items-center justify-center text-xs font-semibold transition border ${
                        isTrained
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm shadow-amber-500/30'
                          : isToday
                          ? 'bg-slate-800 text-amber-400 border-amber-500/60'
                          : 'bg-slate-950 text-slate-300 border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                <span className="text-slate-400">Tippe auf einen Tag zum Markieren</span>
                <span className="inline-flex items-center gap-1 text-amber-400 font-bold">
                  <Flame className="w-3.5 h-3.5" />
                  {monthData.trainedCount}x trainiert
                </span>
              </div>
            </div>
          </>
        )}

        {/* HABITS TAB */}
        {tab === 'habits' && (
          <div className="space-y-4">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-semibold">Jahr 2027 Fortschritt</span>
                <span className="text-amber-400 font-bold">{year2027Progress.pct}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all"
                  style={{ width: `${year2027Progress.pct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400">
                Noch {year2027Progress.daysLeft} Tage im Jahr 2027.
              </p>
            </div>

            <div className="space-y-3">
              {habits.map((h) => {
                const pKey = getPeriodKey(h.frequency);
                const status = h.history?.[pKey];
                const entries = Object.values(h.history || {});
                const hits = entries.filter((v) => v === 'hit').length;
                const total = entries.length;
                const rate = total > 0 ? Math.round((hits / total) * 100) : 0;
                const isEditing = editingHabitId === h.id;

                return (
                  <div
                    key={h.id}
                    className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3"
                  >
                    {isEditing ? (
                      <div className="space-y-2.5">
                        <input
                          value={habitDraft.name}
                          onChange={(e) => setHabitDraft({ ...habitDraft, name: e.target.value })}
                          placeholder="Habit-Name"
                          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:border-amber-500 outline-none"
                        />
                        <div className="grid grid-cols-3 gap-1.5">
                          {['Daily', 'Weekly', 'Monthly'].map((freq) => (
                            <button
                              key={freq}
                              onClick={() => setHabitDraft({ ...habitDraft, frequency: freq })}
                              className={`py-1.5 rounded-lg text-xs font-semibold border transition ${
                                habitDraft.frequency === freq
                                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                                  : 'bg-slate-950 text-slate-400 border-slate-800'
                              }`}
                            >
                              {freq}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <button
                            onClick={() => deleteHabit(h.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/15 text-red-400 text-xs font-medium"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Löschen
                          </button>
                          <div className="flex gap-2">
                            <button
                              onClick={() => setEditingHabitId(null)}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium"
                            >
                              Abbrechen
                            </button>
                            <button
                              onClick={() => saveHabitEdit(h.id)}
                              className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold"
                            >
                              Speichern
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-bold text-white">{h.name}</h3>
                              <span className="px-2 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-[10px] font-semibold text-amber-400">
                                {h.frequency}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1">
                              Erfolgsquote:{' '}
                              <span className="text-slate-200 font-semibold">{rate}%</span> ({hits}/{total})
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setEditingHabitId(h.id);
                              setHabitDraft({ name: h.name, frequency: h.frequency });
                            }}
                            className="p-2 rounded-lg bg-slate-800/80 text-amber-400 hover:bg-slate-800"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => setHabitStatus(h.id, 'hit')}
                            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition ${
                              status === 'hit'
                                ? 'bg-amber-500 text-slate-950 border-amber-400'
                                : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-amber-500/40'
                            }`}
                          >
                            <Check className="w-4 h-4" />
                            Erreicht
                          </button>
                          <button
                            onClick={() => setHabitStatus(h.id, 'miss')}
                            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition ${
                              status === 'miss'
                                ? 'bg-red-500/20 text-red-400 border-red-500/40'
                                : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-red-500/30'
                            }`}
                          >
                            <X className="w-4 h-4" />
                            Verpasst
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              <button
                onClick={addHabit}
                className="w-full py-3 rounded-2xl border border-dashed border-amber-500/40 text-amber-400 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-amber-500/10 transition"
              >
                <Plus className="w-4 h-4" />
                Habit hinzufügen
              </button>
            </div>
          </div>
        )}

        {/* BOOKS / AUDIOBOOKS TAB */}
        {tab === 'books' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">Bücher &amp; Hörbücher</h2>
                <p className="text-xs text-slate-400">Learnings &amp; konkrete Umsetzung festhalten</p>
              </div>
              <button
                onClick={addBook}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold shadow-sm shadow-amber-500/20"
              >
                <Plus className="w-4 h-4" />
                Neu
              </button>
            </div>

            {books.length === 0 && (
              <div className="bg-slate-900/60 border border-dashed border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">
                Noch keine Einträge. Tippe auf <span className="text-amber-400 font-semibold">Neu</span>, um dein erstes Buch oder Hörbuch zusammenzufassen.
              </div>
            )}

            <div className="space-y-3">
              {books.map((b) => {
                const isEditing = editingBookId === b.id;
                const Icon = b.type === 'Hörbuch' ? Headphones : BookOpen;

                return (
                  <div
                    key={b.id}
                    className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3"
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-1.5">
                          {['Buch', 'Hörbuch'].map((t) => (
                            <button
                              key={t}
                              onClick={() => setBookDraft({ ...bookDraft, type: t })}
                              className={`py-1.5 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition ${
                                bookDraft.type === t
                                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                                  : 'bg-slate-950 text-slate-400 border-slate-800'
                              }`}
                            >
                              {t === 'Hörbuch' ? (
                                <Headphones className="w-3.5 h-3.5" />
                              ) : (
                                <BookOpen className="w-3.5 h-3.5" />
                              )}
                              {t}
                            </button>
                          ))}
                        </div>

                        <div>
                          <label className="text-[11px] text-slate-400">Titel</label>
                          <input
                            value={bookDraft.title}
                            onChange={(e) => setBookDraft({ ...bookDraft, title: e.target.value })}
                            placeholder="z. B. Deep Work"
                            className="w-full mt-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:border-amber-500 outline-none"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] text-slate-400">Autor (optional)</label>
                          <input
                            value={bookDraft.author}
                            onChange={(e) => setBookDraft({ ...bookDraft, author: e.target.value })}
                            placeholder="z. B. Cal Newport"
                            className="w-full mt-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-500 outline-none"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] text-amber-400 font-semibold">
                            Wichtiges / Takeaways (Stichpunkte)
                          </label>
                          <textarea
                            rows={3}
                            value={bookDraft.takeaways}
                            onChange={(e) => setBookDraft({ ...bookDraft, takeaways: e.target.value })}
                            placeholder={'- Kernpunkt 1\n- Kernpunkt 2'}
                            className="w-full mt-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-500 outline-none resize-none"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] text-amber-400 font-semibold">
                            Was &amp; wie ich es umsetze (Stichpunkte)
                          </label>
                          <textarea
                            rows={3}
                            value={bookDraft.actions}
                            onChange={(e) => setBookDraft({ ...bookDraft, actions: e.target.value })}
                            placeholder={'- Konkrete Aktion 1\n- Konkrete Aktion 2'}
                            className="w-full mt-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:border-amber-500 outline-none resize-none"
                          />
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <button
                            onClick={() => deleteBook(b.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/15 text-red-400 text-xs font-medium"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Löschen
                          </button>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                if (!b.title.trim()) {
                                  deleteBook(b.id);
                                } else {
                                  setEditingBookId(null);
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium"
                            >
                              Abbrechen
                            </button>
                            <button
                              onClick={() => saveBookEdit(b.id)}
                              className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold"
                            >
                              Speichern
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-bold text-white truncate">{b.title}</h3>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-[10px] font-semibold text-amber-400">
                                <Icon className="w-3 h-3" />
                                {b.type || 'Buch'}
                              </span>
                            </div>
                            {b.author && (
                              <p className="text-[11px] text-slate-400 mt-0.5">{b.author}</p>
                            )}
                          </div>
                          <button
                            onClick={() => startEditBook(b)}
                            className="p-2 rounded-lg bg-slate-800/80 text-amber-400 hover:bg-slate-800 shrink-0"
                            title="Bearbeiten"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {b.takeaways && (
                          <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-3 space-y-1">
                            <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                              Wichtiges / Takeaways
                            </p>
                            <p className="text-xs text-slate-200 whitespace-pre-line leading-relaxed">
                              {b.takeaways}
                            </p>
                          </div>
                        )}

                        {b.actions && (
                          <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl p-3 space-y-1">
                            <p className="text-[10px] uppercase tracking-wider font-bold text-amber-400">
                              Umsetzung
                            </p>
                            <p className="text-xs text-amber-50 whitespace-pre-line leading-relaxed">
                              {b.actions}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation (3 clean tabs) */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-slate-950/95 backdrop-blur border-t border-slate-800/80 px-4 py-2">
        <div className="max-w-md mx-auto grid grid-cols-3 gap-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: Trophy },
            { id: 'habits', label: 'Habits', icon: Target },
            { id: 'books', label: 'Bücher', icon: BookOpen },
          ].map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold transition ${
                  active ? 'text-amber-400 bg-amber-500/10' : 'text-slate-500 hover:text-slate-300'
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
