import React, { useMemo, useState } from 'react';
import {
  Trophy,
  Scale,
  Target,
  CalendarDays,
  Flag,
  Check,
  Clock,
  BookOpen,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Minus,
} from 'lucide-react';
import { COMPETITION, PHASES, CHECK_INS, MILESTONES, QUOTES } from './data.js';

// ---------- Helfer ----------

const parseDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const formatDate = (iso) =>
  parseDate(iso).toLocaleDateString('de-CH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const formatShort = (iso) =>
  parseDate(iso).toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit', year: '2-digit' });

const daysBetween = (a, b) => Math.round((b - a) / 86400000);

const fmtKg = (v) => v.toFixed(1).replace('.', ',') + ' kg';

// ---------- Gewichts-Grafik (SVG von Hand) ----------

function WeightChart({ checkIns, limitKg }) {
  const W = 640;
  const H = 260;
  const pad = { top: 24, right: 16, bottom: 34, left: 44 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const weights = checkIns.map((c) => c.weightAvg);
  const minW = Math.min(limitKg - 0.5, ...weights) - 0.4;
  const maxW = Math.max(limitKg + 0.5, ...weights) + 0.4;
  const t0 = parseDate(checkIns[0].date).getTime();
  const t1 = Math.max(parseDate(checkIns[checkIns.length - 1].date).getTime(), t0 + 7 * 86400000);

  const x = (iso) => pad.left + ((parseDate(iso).getTime() - t0) / (t1 - t0)) * innerW;
  const y = (w) => pad.top + (1 - (w - minW) / (maxW - minW)) * innerH;

  const points = checkIns.map((c) => `${x(c.date)},${y(c.weightAvg)}`).join(' ');
  const yTicks = [minW + 0.4, limitKg, maxW - 0.4].filter(
    (v, i, a) => a.findIndex((u) => Math.abs(u - v) < 0.3) === i
  );

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Gewichtsverlauf">
      {yTicks.map((v) => (
        <g key={v}>
          <line x1={pad.left} x2={W - pad.right} y1={y(v)} y2={y(v)} stroke="#1e293b" strokeWidth="1" />
          <text x={pad.left - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fill="#94a3b8">
            {v.toFixed(1).replace('.', ',')}
          </text>
        </g>
      ))}
      {/* Zielkorridor-Linie bei 70 kg */}
      <line
        x1={pad.left}
        x2={W - pad.right}
        y1={y(limitKg)}
        y2={y(limitKg)}
        stroke="#f59e0b"
        strokeWidth="2"
        strokeDasharray="6 5"
      />
      <text x={W - pad.right} y={y(limitKg) - 8} textAnchor="end" fontSize="12" fill="#f59e0b" fontWeight="600">
        Klasse bis {limitKg} kg
      </text>
      {checkIns.length > 1 && (
        <polyline points={points} fill="none" stroke="#fb923c" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      )}
      {checkIns.map((c) => (
        <g key={c.date}>
          <circle cx={x(c.date)} cy={y(c.weightAvg)} r="5" fill="#0f172a" stroke="#fb923c" strokeWidth="3" />
          <text x={x(c.date)} y={y(c.weightAvg) - 12} textAnchor="middle" fontSize="12" fill="#e2e8f0" fontWeight="600">
            {c.weightAvg.toFixed(1).replace('.', ',')}
          </text>
          <text x={x(c.date)} y={H - 10} textAnchor="middle" fontSize="11" fill="#94a3b8">
            {formatShort(c.date)}
          </text>
        </g>
      ))}
    </svg>
  );
}

// ---------- App ----------

export default function App() {
  const [tab, setTab] = useState('dashboard');
  const [quoteIdx, setQuoteIdx] = useState(0);

  const today = useMemo(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }, []);

  const compDate = parseDate(COMPETITION.date);
  const daysLeft = Math.max(0, daysBetween(today, compDate));
  const weeksLeft = Math.floor(daysLeft / 7);

  const currentPhase =
    PHASES.find((p) => today >= parseDate(p.start) && today <= parseDate(p.end)) ||
    (today < parseDate(PHASES[0].start) ? PHASES[0] : PHASES[PHASES.length - 1]);
  const phaseTotal = daysBetween(parseDate(currentPhase.start), parseDate(currentPhase.end));
  const phaseDone = Math.min(phaseTotal, Math.max(0, daysBetween(parseDate(currentPhase.start), today)));
  const phasePct = phaseTotal > 0 ? Math.round((phaseDone / phaseTotal) * 100) : 0;

  const sortedCheckIns = [...CHECK_INS].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sortedCheckIns[sortedCheckIns.length - 1];
  const previous = sortedCheckIns[sortedCheckIns.length - 2];
  const diffToClass = latest.weightAvg - COMPETITION.classLimitKg;
  const trend = previous ? latest.weightAvg - previous.weightAvg : null;

  const nextMilestone = MILESTONES.find((m) => parseDate(m.date) >= today);

  const tabs = [
    { id: 'dashboard', label: 'Übersicht', icon: Trophy },
    { id: 'verlauf', label: 'Verlauf', icon: Scale },
    { id: 'meilensteine', label: 'Meilensteine', icon: Flag },
    { id: 'mehr', label: 'Mehr', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto w-full max-w-xl px-4 pb-28 pt-6">
        {/* Kopfzeile */}
        <header className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
            <Trophy size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold leading-tight">Road to SNBF ’27</h1>
            <p className="text-sm text-slate-400">
              {formatDate(COMPETITION.date)} · {COMPETITION.classLabel}
            </p>
          </div>
        </header>

        {tab === 'dashboard' && (
          <main className="space-y-4">
            {/* Countdown + Phase */}
            <section className="rounded-3xl bg-slate-900 p-5 shadow-lg shadow-black/30">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-sm font-medium text-amber-400">Bis zur Bühne</p>
                  <p className="mt-1 text-5xl font-extrabold leading-none">
                    {daysLeft} <span className="text-2xl font-bold text-slate-300">Tage</span>
                  </p>
                  <p className="mt-2 text-sm text-slate-400">Das sind {weeksLeft} Wochen Vorbereitung.</p>
                </div>
                <CalendarDays size={40} className="text-slate-700" />
              </div>
              <div className="mt-5 border-t border-slate-800 pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">
                    Aktuelle Phase: <span className="text-amber-400">{currentPhase.name}</span>
                  </span>
                  <span className="text-slate-400">{phasePct} %</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400"
                    style={{ width: `${phasePct}%` }}
                  />
                </div>
                <p className="mt-2 text-sm text-slate-400">
                  {currentPhase.description} ({formatShort(currentPhase.start)} – {formatShort(currentPhase.end)})
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Aufbau bis April 2027, Prep ab Mai 2027 – die Phase wird automatisch aus dem Datum abgeleitet.
                </p>
              </div>
            </section>

            {/* Gewicht */}
            <section className="rounded-3xl bg-slate-900 p-5 shadow-lg shadow-black/30">
              <div className="flex items-center gap-2 text-amber-400">
                <Scale size={18} />
                <h2 className="font-semibold text-slate-100">Gewicht (Wochenschnitt)</h2>
              </div>
              <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-2">
                <p className="text-4xl font-extrabold leading-none">{fmtKg(latest.weightAvg)}</p>
                <p className="text-sm text-slate-400">
                  Stand {formatDate(latest.date)}
                  {trend !== null && (
                    <span className="ml-2 inline-flex items-center gap-1 font-medium text-slate-200">
                      {trend < 0 ? <TrendingDown size={15} /> : trend > 0 ? <TrendingUp size={15} /> : <Minus size={15} />}
                      {trend > 0 ? '+' : ''}
                      {trend.toFixed(1).replace('.', ',')} kg zur Vorwoche
                    </span>
                  )}
                </p>
              </div>
              <p className="mt-3 flex items-center gap-2 text-sm text-slate-300">
                <Target size={16} className="shrink-0 text-amber-400" />
                {diffToClass > 0
                  ? `Noch ${fmtKg(diffToClass)} über der ${COMPETITION.classLimitKg}-kg-Klasse – in der Prep wird das abgebaut.`
                  : `Innerhalb der ${COMPETITION.classLimitKg}-kg-Klasse. Stark.`}
              </p>
              <div className="mt-4">
                <WeightChart checkIns={sortedCheckIns} limitKg={COMPETITION.classLimitKg} />
              </div>
            </section>

            {/* Nächster Meilenstein */}
            {nextMilestone && (
              <section className="rounded-3xl bg-slate-900 p-5 shadow-lg shadow-black/30">
                <div className="flex items-center gap-2 text-amber-400">
                  <Flag size={18} />
                  <h2 className="font-semibold text-slate-100">Nächster Meilenstein</h2>
                </div>
                <p className="mt-3 font-bold">{nextMilestone.title}</p>
                <p className="text-sm text-slate-400">
                  {formatDate(nextMilestone.date)} · in {daysBetween(today, parseDate(nextMilestone.date))} Tagen
                </p>
                <p className="mt-2 text-sm text-slate-300">{nextMilestone.description}</p>
              </section>
            )}

            {/* Quote */}
            <section className="rounded-3xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 p-5">
              <p className="text-lg font-semibold leading-snug">„{QUOTES[quoteIdx]}“</p>
              <button
                onClick={() => setQuoteIdx((quoteIdx + 1) % QUOTES.length)}
                className="mt-3 rounded-full bg-slate-900/70 px-4 py-1.5 text-sm font-medium text-amber-300 active:scale-95"
              >
                Nächstes Quote
              </button>
            </section>
          </main>
        )}

        {tab === 'verlauf' && (
          <main className="space-y-4">
            <section className="rounded-3xl bg-slate-900 p-5 shadow-lg shadow-black/30">
              <div className="flex items-center gap-2 text-amber-400">
                <Scale size={18} />
                <h2 className="font-semibold text-slate-100">Gewichtsverlauf</h2>
              </div>
              <p className="mt-2 text-sm text-slate-400">
                Wochenschnitt in kg, gestrichelte Linie = Klassengrenze {COMPETITION.classLimitKg} kg.
              </p>
              <div className="mt-3">
                <WeightChart checkIns={sortedCheckIns} limitKg={COMPETITION.classLimitKg} />
              </div>
            </section>

            <section className="rounded-3xl bg-slate-900 p-5 shadow-lg shadow-black/30">
              <h2 className="font-semibold">Wöchentliche Check-ins</h2>
              <ul className="mt-3 divide-y divide-slate-800">
                {[...sortedCheckIns].reverse().map((c, i, arr) => {
                  const prev = arr[i + 1];
                  const d = prev ? c.weightAvg - prev.weightAvg : null;
                  return (
                    <li key={c.date} className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-medium">{formatDate(c.date)}</p>
                        {c.note && <p className="text-sm text-slate-400">{c.note}</p>}
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{fmtKg(c.weightAvg)}</p>
                        {d !== null && (
                          <p className="text-xs text-slate-400">
                            {d > 0 ? '+' : ''}
                            {d.toFixed(1).replace('.', ',')} kg
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 text-xs text-slate-500">
                Muse fragt jeden Montag nach deinem Wochenschnitt und trägt ihn hier ein.
              </p>
            </section>
          </main>
        )}

        {tab === 'meilensteine' && (
          <main className="rounded-3xl bg-slate-900 p-5 shadow-lg shadow-black/30">
            <div className="flex items-center gap-2 text-amber-400">
              <Flag size={18} />
              <h2 className="font-semibold text-slate-100">Meilensteine bis zur Bühne</h2>
            </div>
            <ol className="mt-5 space-y-0">
              {MILESTONES.map((m, i) => {
                const done = parseDate(m.date) < today;
                const isNext = nextMilestone && m.date === nextMilestone.date && m.title === nextMilestone.title;
                return (
                  <li key={m.date + m.title} className="relative flex gap-4 pb-6 last:pb-0">
                    {i < MILESTONES.length - 1 && (
                      <span className="absolute left-[15px] top-9 h-[calc(100%-2rem)] w-0.5 bg-slate-800" />
                    )}
                    <span
                      className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        done
                          ? 'bg-amber-500 text-slate-950'
                          : isNext
                            ? 'bg-orange-500/20 text-orange-300 ring-2 ring-orange-400'
                            : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {done ? <Check size={16} /> : <Clock size={16} />}
                    </span>
                    <div>
                      <p className={`font-bold ${done ? 'text-slate-400' : ''}`}>{m.title}</p>
                      <p className="text-sm text-amber-400/90">{formatDate(m.date)}</p>
                      <p className="mt-1 text-sm text-slate-300">{m.description}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </main>
        )}

        {tab === 'mehr' && (
          <main className="space-y-4">
            <section className="rounded-3xl bg-slate-900 p-5 shadow-lg shadow-black/30">
              <div className="flex items-center gap-2 text-amber-400">
                <Sparkles size={18} />
                <h2 className="font-semibold text-slate-100">So funktioniert die App</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Hybrid-Modell: <strong className="text-slate-100">Muse trackt, die App zeigt an.</strong> Muse
                fragt dich jeden Montag nach deinem Gewichts-Wochenschnitt, hält den Verlauf und die Meilensteine
                fest und aktualisiert diese App wöchentlich. Du musst hier nichts eintragen – die Anzeige ist immer
                auf dem neuesten Stand, sobald Muse die Daten gepusht hat.
              </p>
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                <li className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-amber-400" /> Training 4–5× pro Woche mit Coaching, geplant rund um deine Schichten</li>
                <li className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-amber-400" /> Aufbau bis April 2027, Prep ab Mai 2027</li>
                <li className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-amber-400" /> Ziel: {COMPETITION.classLabel} am {formatDate(COMPETITION.date)}</li>
              </ul>
            </section>

            <section className="rounded-3xl bg-slate-900 p-5 shadow-lg shadow-black/30">
              <div className="flex items-center gap-2 text-amber-400">
                <BookOpen size={18} />
                <h2 className="font-semibold text-slate-100">Lektüre</h2>
              </div>
              <p className="mt-3 font-bold">Atomic Habits</p>
              <p className="text-sm text-slate-400">James Clear · gelesen</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-300">
                <li>Systeme schlagen Ziele – kleine 1-%-Verbesserungen summieren sich.</li>
                <li>Gym-Tasche und Meals immer am Vorabend richten.</li>
                <li>Schlafroutine auch im Nachtdienst schützen.</li>
              </ul>
            </section>
          </main>
        )}

        <footer className="mt-6 text-center text-xs text-slate-500">
          Daten werden wöchentlich von Muse aktualisiert · Letzter Check-in: {formatDate(latest.date)}
        </footer>
      </div>

      {/* Bottom-Navigation */}
      <nav className="fixed inset-x-0 bottom-0 border-t border-slate-800 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto grid w-full max-w-xl grid-cols-4">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex flex-col items-center gap-1 py-3 text-xs font-medium ${
                tab === id ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              <Icon size={22} />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
