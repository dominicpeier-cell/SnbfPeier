// ============================================================
// Road to SNBF '27 – von Muse gepflegte Daten (Hybrid-Modell)
//
// Muse trackt, die App zeigt an. Für das wöchentliche Update
// einfach einen neuen Eintrag ans Ende von CHECK_INS anhängen
// und pushen – Vercel deployt automatisch neu.
//
// Format pro Check-in:
//   { date: 'JJJJ-MM-TT', weightAvg: 72.2, note: 'optional' }
//   date      = Datum des Check-ins (Montag)
//   weightAvg = Gewichts-Wochenschnitt in kg (Zahl, Punkt statt Komma)
//   note      = optionaler kurzer Kommentar
// ============================================================

export const COMPETITION = {
  date: '2027-11-06',
  label: 'SNBF-Bühne',
  classLabel: 'Bodybuilding bis 70 kg',
  classLimitKg: 70,
};

export const PHASES = [
  {
    id: 'aufbau',
    name: 'Aufbau',
    start: '2026-12-29',
    end: '2027-04-30',
    description: 'Muskelmasse aufbauen, Gewicht kontrolliert halten.',
  },
  {
    id: 'prep',
    name: 'Prep',
    start: '2027-05-01',
    end: '2027-11-06',
    description: 'Diätphase bis zur Bühne, Ziel: unter 70 kg in Topform.',
  },
];

// Wöchentliche Gewichts-Check-ins (Wochenschnitt in kg).
// Startwert von Dominic, danach jeden Montag durch Muse ergänzt.
export const CHECK_INS = [
  { date: '2026-12-29', weightAvg: 72.2, note: 'Startwert, Ziel gesetzt' },
];

// Meilensteine bis zur Bühne. Status wird in der App aus dem
// Datum abgeleitet; Termine ohne fixe Frist sind als
// „einplanen/prüfen“ formuliert.
export const MILESTONES = [
  {
    date: '2026-12-29',
    title: 'Ziel gesetzt',
    description: 'SNBF-Bühne am 6. November 2027, Klasse Bodybuilding bis 70 kg. Start: 72.2 kg Wochenschnitt.',
  },
  {
    date: '2027-04-30',
    title: 'Aufbau-Phase endet',
    description: 'Letzter Check mit dem Coach: Ausgangslage für die Prep, Gewicht und Form beurteilen.',
  },
  {
    date: '2027-05-01',
    title: 'Prep-Start einplanen',
    description: 'Diätphase beginnt. Kalorien, Makros und Cardio mit dem Coach festlegen.',
  },
  {
    date: '2027-06-01',
    title: 'Posing-Training einplanen',
    description: 'Regelmässige Posing-Einheiten starten, Pflichtposen üben – am besten früh und konstant.',
  },
  {
    date: '2027-08-01',
    title: 'SNBF-Anmeldung prüfen',
    description: 'Anmeldefrist, Klasse und Ablauf auf der SNBF-Website prüfen und Anmeldung einplanen.',
  },
  {
    date: '2027-10-01',
    title: 'Wettkampf-Outfit und Farbe einplanen',
    description: 'Posing-Trunks, Wettkampffarbe und Termin fürs Auftragen organisieren.',
  },
  {
    date: '2027-10-30',
    title: 'Peak Week einplanen',
    description: 'Letzte Woche vor der Bühne: Ablauf, Essen, Wasser und Ruhe mit dem Coach abstimmen.',
  },
  {
    date: '2027-11-06',
    title: 'Wettkampftag',
    description: 'SNBF-Bühne, Bodybuilding bis 70 kg. Showtime.',
  },
];

export const QUOTES = [
  'Disziplin ist die Brücke zwischen Zielen und Ergebnissen.',
  'Jede Wiederholung mit Kontrolle schlägt jedes Ego-Gewicht.',
  'Der Bühnenkörper entsteht heute – nicht erst in der Peak Week.',
  'Konstanz schlägt Intensität. Jeden Tag 100 % Prozess.',
  'Schlaf, Schritte, Essen, Training. Die Basics gewinnen Shows.',
];
