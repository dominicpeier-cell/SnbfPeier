import React, { useEffect, useMemo, useState } from 'react';
import { COMPETITION, PHASES, CHECK_INS, MILESTONES, QUOTES } from './data.js';

// ---------------------------------------------------------------
// Road to SNBF '27 – Self-Coaching-App
// Muse pflegt Gewicht/Meilensteine in data.js.
// Tages-Check-ins, Abhaken und Notizen speichert die App lokal
// auf diesem Gerät (localStorage).
// ---------------------------------------------------------------

const C = {
  bg: '#F6F1E7',
  paper: '#FFFDF7',
  ink: '#23281F',
  muted: '#6E7263',
  pine: '#1F3D2B',
  pineSoft: '#E4EBDD',
  sage: '#8FA382',
  clay: '#B4653A',
  claySoft: '#F3E2D3',
  line: '#E3DAC8',
};

const serif = { fontFamily: "'Fraunces', Georgia, serif" };
const sans = { fontFamily: "'Inter', system-ui, sans-serif" };

const DAY = 86400000;
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const parseDate = (s) => new Date(`${s}T12:00:00`);
const fmtDate = (s) =>
  parseDate(s).toLocaleDateString('de-CH', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtKg = (v) => v.toFixed(1).replace('.', ',');

const MEALS = [
  { id: 'm1', name: 'Frühstück', detail: 'Haferflocken 120 g · Whey 40 g · Banane · Milch 250 ml · Erdnussbutter 20 g', kcal: 937 },
  { id: 'm2', name: 'Mittag', detail: 'Reis 125 g roh · Poulet 200 g · Gemüse 200 g · Olivenöl 10 ml', kcal: 794 },
  { id: 'm3', name: 'Pre-Workout', detail: 'Rice Pudding 50 g · Honig 30 g · Datteln 25 g · Salz 2 g — 90–120 Min. vor dem Gym', kcal: 355 },
  { id: 'm4', name: 'Post-Workout / Abend', detail: 'Reis 110 g roh · Lachs 180 g · Gemüse 200 g', kcal: 796 },
  { id: 'm5', name: 'Spät', detail: 'Skyr 300 g · Whey 30 g · Haferflocken 50 g · Nüsse 20 g', kcal: 599 },
];
const MEALS_REST = MEALS.map((m) =>
  m.id === 'm3'
    ? { ...m, name: 'Nachmittags-Snack', detail: 'Rice Pudding 40 g · Honig 20 g · Datteln 10 g · Salz 2 g', kcal: 245 }
    : m,
);

const PRIORITIES = [
  { id: 'training', label: 'Training oder aktive Erholung', hint: 'Einheit nach Plan, Technik vor Ego' },
  { id: 'ernaehrung', label: 'Ernährung nach Plan', hint: '5 Mahlzeiten, Makros treffen' },
  { id: 'posing', label: 'Posing oder Schlaf schützen', hint: '10 Min. Pflichtposen oder früh ins Bett' },
];

const SUPPLEMENTS = [
  { id: 'whey', label: 'Whey (Frühstück + Spät)' },
  { id: 'kreatin', label: 'Kreatin 5 g (falls genutzt)' },
  { id: 'wasser', label: 'Flüssigkeit 3,5–4 l' },
  { id: 'salz', label: 'Salz im Pre-Workout' },
];

const STORE_KEY = 'snbf-selfcoach-v1';
function loadStore() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {};
  } catch {
    return {};
  }
}

function Card({ children, style }) {
  return (
    <section
      style={{
        background: C.paper,
        border: `1px solid ${C.line}`,
        borderRadius: 18,
        padding: 18,
        boxShadow: '0 1px 2px rgba(35,40,31,0.05)',
        ...style,
      }}
    >
      {children}
    </section>
  );
}

function CheckRow({ done, onToggle, label, hint, right }) {
  return (
    <button
      onClick={onToggle}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 12, width: '100%',
        textAlign: 'left', padding: '10px 0', background: 'none', border: 'none',
        cursor: 'pointer', ...sans,
      }}
    >
      <span
        style={{
          flex: '0 0 auto', width: 24, height: 24, borderRadius: 8, marginTop: 1,
          border: `2px solid ${done ? C.pine : C.sage}`,
          background: done ? C.pine : 'transparent',
          color: '#fff', display: 'grid', placeItems: 'center',
          fontSize: 14, lineHeight: 1,
        }}
      >
        {done ? '✓' : ''}
      </span>
      <span style={{ flex: 1 }}>
        <span style={{ display: 'block', fontWeight: 600, color: C.ink, textDecoration: done ? 'line-through' : 'none', opacity: done ? 0.55 : 1 }}>
          {label}
        </span>
        {hint && <span style={{ display: 'block', fontSize: 13, color: C.muted, marginTop: 2 }}>{hint}</span>}
      </span>
      {right && <span style={{ fontSize: 13, color: C.muted, whiteSpace: 'nowrap' }}>{right}</span>}
    </button>
  );
}

function WeightChart({ data, limit }) {
  const w = 340, h = 170, pad = { l: 34, r: 10, t: 14, b: 24 };
  const vals = data.map((d) => d.weightAvg);
  const min = Math.min(limit - 0.5, ...vals) - 0.3;
  const max = Math.max(limit + 0.5, ...vals) + 0.3;
  const x = (i) => pad.l + (data.length === 1 ? (w - pad.l - pad.r) / 2 : (i / (data.length - 1)) * (w - pad.l - pad.r));
  const y = (v) => pad.t + (1 - (v - min) / (max - min)) * (h - pad.t - pad.b);
  const points = data.map((d, i) => `${x(i)},${y(d.weightAvg)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      <line x1={pad.l} x2={w - pad.r} y1={y(limit)} y2={y(limit)} stroke={C.clay} strokeWidth="1.5" strokeDasharray="5 4" />
      <text x={4} y={y(limit) + 4} fontSize="11" fill={C.clay} fontWeight="600">{limit} kg</text>
      {data.length > 1 && <polyline points={points} fill="none" stroke={C.pine} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />}
      {data.map((d, i) => (
        <g key={d.date}>
          <circle cx={x(i)} cy={y(d.weightAvg)} r="4" fill={C.paper} stroke={C.pine} strokeWidth="2.5" />
          <text x={x(i)} y={y(d.weightAvg) - 9} fontSize="11" fill={C.ink} textAnchor="middle" fontWeight="600">
            {fmtKg(d.weightAvg)}
          </text>
        </g>
      ))}
      <text x={x(0)} y={h - 6} fontSize="10" fill={C.muted} textAnchor="middle">{fmtDate(data[0].date)}</text>
      {data.length > 1 && (
        <text x={x(data.length - 1)} y={h - 6} fontSize="10" fill={C.muted} textAnchor="middle">
          {fmtDate(data[data.length - 1].date)}
        </text>
      )}
    </svg>
  );
}

export default function App() {
  const [tab, setTab] = useState('heute');
  const [store, setStore] = useState(loadStore);
  const today = todayKey();

  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* ignore */ }
  }, [store]);

  const day = store.days?.[today] || {};
  const setDay = (patch) =>
    setStore((s) => ({ ...s, days: { ...(s.days || {}), [today]: { ...(s.days?.[today] || {}), ...patch } } }));
  const toggleIn = (group, id) => {
    const cur = day[group] || {};
    setDay({ [group]: { ...cur, [id]: !cur[id] } });
  };

  const now = new Date();
  const comp = parseDate(COMPETITION.date);
  const daysLeft = Math.max(0, Math.ceil((comp - now) / DAY));
  const weeksLeft = Math.floor(daysLeft / 7);
  const phase = PHASES.find((p) => now >= parseDate(p.start) && now <= parseDate(p.end)) || PHASES[PHASES.length - 1];
  const phaseProgress = Math.min(1, Math.max(0, (now - parseDate(phase.start)) / (parseDate(phase.end) - parseDate(phase.start))));
  const totalProgress = Math.min(1, Math.max(0, (now - parseDate(PHASES[0].start)) / (comp - parseDate(PHASES[0].start))));

  const latest = CHECK_INS[CHECK_INS.length - 1];
  const diff = latest.weightAvg - COMPETITION.classLimitKg;
  const quote = QUOTES[Math.floor(now.getTime() / DAY) % QUOTES.length];
  const dayType = day.dayType || 'training';
  const meals = dayType === 'training' ? MEALS : MEALS_REST;
  const mealsDone = meals.filter((m) => day.meals?.[m.id]).length;
  const prioDone = PRIORITIES.filter((p) => day.priorities?.[p.id]).length;

  const habitScore = useMemo(() => {
    let num = 0, den = 0;
    for (let i = 0; i < 14; i++) {
      const d = new Date(now.getTime() - i * DAY);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const entry = store.days?.[key];
      const weight = Math.pow(0.92, i);
      den += weight;
      if (entry) num += weight * (PRIORITIES.filter((p) => entry.priorities?.[p.id]).length / PRIORITIES.length);
    }
    return Math.round((num / den) * 100);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store]);

  const weekKey = (() => {
    const d = new Date(now);
    const monday = new Date(d.setDate(d.getDate() - ((d.getDay() + 6) % 7)));
    return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
  })();
  const posing = store.posing?.[weekKey] || Array(7).fill(false);
  const togglePosing = (i) => {
    const next = [...posing];
    next[i] = !next[i];
    setStore((s) => ({ ...s, posing: { ...(s.posing || {}), [weekKey]: next } }));
  };

  const nextMilestone = MILESTONES.find((m) => parseDate(m.date) > now);

  return (
    <div style={{ ...sans, background: C.bg, color: C.ink, minHeight: '100vh' }}>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '28px 18px 110px' }}>
        <header style={{ marginBottom: 20 }}>
          <p style={{ fontSize: 12, letterSpacing: 2.5, textTransform: 'uppercase', color: C.clay, fontWeight: 700, margin: 0 }}>
            Road to SNBF '27
          </p>
          <h1 style={{ ...serif, fontSize: 34, lineHeight: 1.1, margin: '6px 0 4px', fontWeight: 600 }}>
            Dein Weg zur Bühne
          </h1>
          <p style={{ color: C.muted, margin: 0, fontSize: 14 }}>
            {COMPETITION.classLabel} · Zieldatum {fmtDate(COMPETITION.date)}
          </p>
        </header>

        {tab === 'heute' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <Card style={{ background: C.pine, border: 'none', color: '#F3EFE2' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                <span style={{ ...serif, fontSize: 64, lineHeight: 1, fontWeight: 700 }}>{daysLeft}</span>
                <span style={{ fontSize: 16, opacity: 0.85 }}>Tage bis zur Bühne<br />({weeksLeft} Wochen)</span>
              </div>
              <div style={{ marginTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, opacity: 0.9 }}>
                  <span>Phase: <strong>{phase.name}</strong></span>
                  <span>bis {fmtDate(phase.end)}</span>
                </div>
                <div style={{ height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.18)', marginTop: 6 }}>
                  <div style={{ height: '100%', width: `${phaseProgress * 100}%`, borderRadius: 99, background: '#D9C08A' }} />
                </div>
                <p style={{ fontSize: 13, opacity: 0.85, margin: '10px 0 0' }}>{phase.description}</p>
              </div>
            </Card>

            <Card>
              <h2 style={{ ...serif, fontSize: 20, margin: '0 0 2px' }}>Heute zählt</h2>
              <p style={{ color: C.muted, fontSize: 13, margin: '0 0 6px' }}>
                Drei Prioritäten. Klein, klar, machbar – auch mit Schicht.
              </p>
              {PRIORITIES.map((p) => (
                <CheckRow key={p.id} label={p.label} hint={p.hint} done={!!day.priorities?.[p.id]} onToggle={() => toggleIn('priorities', p.id)} />
              ))}
              <p style={{ fontSize: 13, color: prioDone === 3 ? C.pine : C.muted, fontWeight: 600, margin: '8px 0 0' }}>
                {prioDone === 3 ? 'Alle drei erledigt. Starker Tag.' : `${prioDone} von 3 erledigt – jeder Schritt zählt.`}
              </p>
              <div style={{ borderTop: `1px solid ${C.line}`, marginTop: 14, paddingTop: 14 }}>
                <p style={{ fontSize: 13, fontWeight: 600, margin: '0 0 8px' }}>Wie ist deine Energie heute?</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setDay({ energy: n })}
                      style={{
                        flex: 1, padding: '10px 0', borderRadius: 12, cursor: 'pointer',
                        border: `1px solid ${day.energy === n ? C.pine : C.line}`,
                        background: day.energy === n ? C.pineSoft : C.paper,
                        fontWeight: 700, color: C.ink, ...sans,
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p style={{ fontSize: 12, color: C.muted, margin: '6px 0 0' }}>1 = leer · 5 = voller Akku. Ehrlich eintragen, nicht bewerten.</p>
              </div>
            </Card>

            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h2 style={{ ...serif, fontSize: 20, margin: 0 }}>Ernährung</h2>
                <div style={{ display: 'flex', background: C.pineSoft, borderRadius: 99, padding: 3 }}>
                  {['training', 'rest'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setDay({ dayType: t })}
                      style={{
                        border: 'none', cursor: 'pointer', borderRadius: 99, padding: '6px 14px',
                        background: dayType === t ? C.pine : 'transparent',
                        color: dayType === t ? '#fff' : C.ink, fontWeight: 600, fontSize: 13, ...sans,
                      }}
                    >
                      {t === 'training' ? 'Training' : 'Restday'}
                    </button>
                  ))}
                </div>
              </div>
              <p style={{ color: C.muted, fontSize: 13, margin: '8px 0 4px' }}>
                {dayType === 'training' ? '3480 kcal · 450 g Carbs · 240 g Protein · 80 g Fett' : '3380 kcal · 425 g Carbs · 240 g Protein · 80 g Fett'}
                {' '}· {mealsDone}/5 Mahlzeiten
              </p>
              {meals.map((m) => (
                <CheckRow key={m.id} label={m.name} hint={m.detail} right={`${m.kcal} kcal`} done={!!day.meals?.[m.id]} onToggle={() => toggleIn('meals', m.id)} />
              ))}
            </Card>

            <p style={{ ...serif, fontStyle: 'italic', textAlign: 'center', color: C.muted, fontSize: 16, margin: '4px 12px' }}>
              „{quote}“
            </p>
          </div>
        )}

        {tab === 'verlauf' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <Card>
              <h2 style={{ ...serif, fontSize: 20, margin: '0 0 4px' }}>Gewichtstrend</h2>
              <p style={{ color: C.muted, fontSize: 13, margin: '0 0 10px' }}>
                Wochenschnitt statt Tagesgewicht – der Trend zählt, nicht der einzelne Morgen.
              </p>
              <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 120, background: C.pineSoft, borderRadius: 14, padding: 12 }}>
                  <div style={{ fontSize: 12, color: C.muted }}>Aktueller Schnitt</div>
                  <div style={{ ...serif, fontSize: 28, fontWeight: 700 }}>{fmtKg(latest.weightAvg)} kg</div>
                  <div style={{ fontSize: 12, color: C.muted }}>Stand {fmtDate(latest.date)}</div>
                </div>
                <div style={{ flex: 1, minWidth: 120, background: C.claySoft, borderRadius: 14, padding: 12 }}>
                  <div style={{ fontSize: 12, color: C.muted }}>Abstand zur Klasse</div>
                  <div style={{ ...serif, fontSize: 28, fontWeight: 700 }}>{diff > 0 ? '+' : ''}{fmtKg(diff)} kg</div>
                  <div style={{ fontSize: 12, color: C.muted }}>Ziel: unter {COMPETITION.classLimitKg} kg</div>
                </div>
              </div>
              <WeightChart data={CHECK_INS} limit={COMPETITION.classLimitKg} />
            </Card>

            <Card>
              <h2 style={{ ...serif, fontSize: 20, margin: '0 0 4px' }}>Dein Rhythmus</h2>
              <p style={{ color: C.muted, fontSize: 13, margin: '0 0 10px' }}>
                Habit-Score der letzten 14 Tage. Ein verpasster Tag löscht nichts – er zählt nur etwas weniger.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span style={{ ...serif, fontSize: 44, fontWeight: 700, color: C.pine }}>{habitScore}%</span>
                <div style={{ flex: 1 }}>
                  <div style={{ height: 10, borderRadius: 99, background: C.pineSoft }}>
                    <div style={{ height: '100%', width: `${habitScore}%`, borderRadius: 99, background: C.pine }} />
                  </div>
                  <p style={{ fontSize: 13, color: C.muted, margin: '8px 0 0' }}>
                    {habitScore >= 70 ? 'Starker Rhythmus. Genau so entsteht die Bühnenform.' : habitScore >= 40 ? 'Du bist dran. Konstanz schlägt Perfektion.' : 'Jeder abgehakte Tag hebt den Score. Heute ist ein guter Anfang.'}
                  </p>
                </div>
              </div>
            </Card>

            <Card>
              <h2 style={{ ...serif, fontSize: 20, margin: '0 0 8px' }}>Wöchentliche Check-ins</h2>
              {[...CHECK_INS].reverse().map((c, i, arr) => {
                const prev = arr[i + 1];
                const delta = prev ? c.weightAvg - prev.weightAvg : null;
                return (
                  <div key={c.date} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '9px 0', borderTop: i ? `1px solid ${C.line}` : 'none' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{fmtDate(c.date)}</div>
                      {c.note && <div style={{ fontSize: 13, color: C.muted }}>{c.note}</div>}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700 }}>{fmtKg(c.weightAvg)} kg</div>
                      {delta !== null && (
                        <div style={{ fontSize: 12, color: delta <= 0 ? C.pine : C.clay }}>
                          {delta > 0 ? '+' : ''}{fmtKg(delta)} kg
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <p style={{ fontSize: 12, color: C.muted, margin: '10px 0 0' }}>
                Muse fragt dich jeden Montag nach dem Wochenschnitt und trägt ihn hier ein.
              </p>
            </Card>
          </div>
        )}

        {tab === 'weg' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <Card>
              <h2 style={{ ...serif, fontSize: 20, margin: '0 0 4px' }}>Meilensteine</h2>
              <p style={{ color: C.muted, fontSize: 13, margin: '0 0 6px' }}>
                {Math.round(totalProgress * 100)}% des Weges sind geschafft.
                {nextMilestone && <> Als Nächstes: <strong>{nextMilestone.title}</strong> ({fmtDate(nextMilestone.date)}).</>}
              </p>
              <div>
                {MILESTONES.map((m, i) => {
                  const done = parseDate(m.date) <= now;
                  const isNext = nextMilestone && m.date === nextMilestone.date;
                  return (
                    <div key={m.date + m.title} style={{ display: 'flex', gap: 14 }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <span style={{
                          width: 16, height: 16, borderRadius: 99, flex: '0 0 auto', marginTop: 3,
                          background: done ? C.pine : isNext ? C.clay : C.paper,
                          border: `2px solid ${done ? C.pine : isNext ? C.clay : C.sage}`,
                        }} />
                        {i < MILESTONES.length - 1 && <span style={{ width: 2, flex: 1, background: C.line, minHeight: 26 }} />}
                      </div>
                      <div style={{ paddingBottom: 18 }}>
                        <div style={{ fontWeight: 700, color: done ? C.muted : C.ink }}>
                          {m.title} <span style={{ fontWeight: 500, fontSize: 12, color: C.muted }}>· {fmtDate(m.date)}</span>
                        </div>
                        <div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{m.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card>
              <h2 style={{ ...serif, fontSize: 20, margin: '0 0 4px' }}>Posing diese Woche</h2>
              <p style={{ color: C.muted, fontSize: 13, margin: '0 0 12px' }}>
                Ziel: 3 kurze Einheiten. Tippe die Tage an, an denen du geübt hast.
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d, i) => (
                  <button
                    key={d}
                    onClick={() => togglePosing(i)}
                    style={{
                      flex: 1, padding: '12px 0', borderRadius: 12, cursor: 'pointer',
                      border: `1px solid ${posing[i] ? C.pine : C.line}`,
                      background: posing[i] ? C.pine : C.paper,
                      color: posing[i] ? '#fff' : C.muted, fontWeight: 700, fontSize: 13, ...sans,
                    }}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <p style={{ fontSize: 13, color: C.muted, margin: '10px 0 0' }}>
                {posing.filter(Boolean).length} von 3 Einheiten{posing.filter(Boolean).length >= 3 ? ' – Ziel erreicht, stark.' : '.'}
              </p>
            </Card>

            <Card>
              <h2 style={{ ...serif, fontSize: 20, margin: '0 0 6px' }}>Tägliche Basics</h2>
              {SUPPLEMENTS.map((s) => (
                <CheckRow key={s.id} label={s.label} done={!!day.supplements?.[s.id]} onToggle={() => toggleIn('supplements', s.id)} />
              ))}
            </Card>

            <Card>
              <h2 style={{ ...serif, fontSize: 20, margin: '0 0 4px' }}>Notiz an dich</h2>
              <p style={{ color: C.muted, fontSize: 13, margin: '0 0 10px' }}>
                Was nimmst du aus dieser Woche mit? Ein Satz reicht.
              </p>
              <textarea
                value={store.note || ''}
                onChange={(e) => setStore((s) => ({ ...s, note: e.target.value }))}
                placeholder="Zum Beispiel: Pre-Workout früher nehmen, wenn T1 ansteht …"
                rows={3}
                style={{
                  width: '100%', boxSizing: 'border-box', borderRadius: 12,
                  border: `1px solid ${C.line}`, background: C.bg, padding: 12,
                  fontSize: 14, color: C.ink, resize: 'vertical', ...sans,
                }}
              />
            </Card>

            <p style={{ fontSize: 12, color: C.muted, textAlign: 'center', margin: '2px 16px' }}>
              Gewicht und Meilensteine pflegt Muse wöchentlich. Deine Abhaken, Check-ins und Notizen
              werden nur auf diesem Gerät gespeichert.
            </p>
          </div>
        )}
      </div>

      <nav
        style={{
          position: 'fixed', left: 0, right: 0, bottom: 0, background: 'rgba(255,253,247,0.96)',
          borderTop: `1px solid ${C.line}`, backdropFilter: 'blur(6px)',
        }}
      >
        <div style={{ maxWidth: 560, margin: '0 auto', display: 'flex', padding: '8px 12px calc(8px + env(safe-area-inset-bottom))' }}>
          {[['heute', 'Heute'], ['verlauf', 'Verlauf'], ['weg', 'Weg']].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              style={{
                flex: 1, border: 'none', cursor: 'pointer', borderRadius: 12, padding: '10px 0',
                background: tab === id ? C.pineSoft : 'transparent',
                color: tab === id ? C.pine : C.muted, fontWeight: 700, fontSize: 14, ...sans,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
