// Pure music-theory functions. No dependencies, no network, no state.
const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const mod12 = (n) => ((n % 12) + 12) % 12;
const round = (n, d = 2) => Number(n.toFixed(d));

export function pitchClass(name) {
  const m = /^([A-Ga-g])([#b♯♭]?)$/.exec(String(name).trim());
  if (!m) throw new Error(`Not a note name: "${name}". Use names such as C, F# or Bb.`);
  const shift = m[2] === '#' || m[2] === '♯' ? 1 : m[2] ? -1 : 0;
  return mod12(LETTER[m[1].toUpperCase()] + shift);
}

export function noteInfo(note, a4 = 440) {
  const m = /^([A-Ga-g][#b♯♭]?)(-?\d+)$/.exec(String(note).trim());
  if (!m) throw new Error(`Not a note with an octave: "${note}". Use names such as A4 or Bb3.`);
  const letter = LETTER[m[1][0].toUpperCase()];
  const acc = /[#♯]/.test(m[1]) ? 1 : /[b♭]/.test(m[1].slice(1)) ? -1 : 0;
  const midi = 12 * (Number(m[2]) + 1) + letter + acc;
  return { note: m[1][0].toUpperCase() + m[1].slice(1) + m[2], midi, frequency_hz: round(a4 * 2 ** ((midi - 69) / 12)) };
}

export function frequencyToNote(hz, a4 = 440) {
  if (!(hz > 0)) throw new Error('Frequency must be greater than 0.');
  const exact = 69 + 12 * Math.log2(hz / a4);
  const midi = Math.round(exact);
  const cents = Math.round((exact - midi) * 100);
  return {
    note: SHARP[mod12(midi)] + (Math.floor(midi / 12) - 1),
    midi,
    cents_off: cents,
    verdict: Math.abs(cents) <= 5 ? 'in tune' : cents > 0 ? 'sharp' : 'flat',
  };
}

export function transposeChords(chords, semitones, spelling = 'sharp') {
  const names = spelling === 'flat' ? FLAT : SHARP;
  const move = (n) => names[mod12(pitchClass(n) + semitones)];
  return String(chords).replace(
    /(^|[\s|,(\[-])([A-G][#b♯♭]?)((?:maj|min|dim|aug|sus|add|m|M|°|ø|\+|[0-9]|[#b](?=\d)|\(|\))*)(\/([A-G][#b♯♭]?))?(?=$|[\s|,)\]-])/g,
    (_, pre, root, quality, slash, bass) => pre + move(root) + quality + (slash ? '/' + move(bass) : ''),
  );
}

export function delayTimes(bpm) {
  if (!(bpm > 0)) throw new Error('BPM must be greater than 0.');
  const quarter = 60000 / bpm;
  const out = {};
  for (const [name, beats] of [['1/1', 4], ['1/2', 2], ['1/4', 1], ['1/8', 0.5], ['1/16', 0.25], ['1/32', 0.125]]) {
    out[name] = { straight_ms: round(quarter * beats), dotted_ms: round(quarter * beats * 1.5), triplet_ms: round((quarter * beats * 2) / 3) };
  }
  return { bpm, delays: out };
}

export function songLength({ bpm, bars, seconds, beats_per_bar = 4 }) {
  if (!(bpm > 0) || !(beats_per_bar > 0)) throw new Error('BPM and beats per bar must be greater than 0.');
  if ((bars == null) === (seconds == null)) throw new Error('Give either bars or seconds, not both.');
  if (bars != null) {
    const s = (bars * beats_per_bar * 60) / bpm;
    const whole = Math.round(s);
    return { bpm, bars, beats_per_bar, seconds: round(s), length: `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}` };
  }
  const b = (seconds * bpm) / (60 * beats_per_bar);
  return { bpm, seconds, beats_per_bar, bars: round(b), nearest_8_bar_block: Math.max(8, Math.round(b / 8) * 8) };
}

export function capoPositions(key) {
  const k = pitchClass(key);
  return Object.entries({ C: 0, A: 9, G: 7, E: 4, D: 2 })
    .map(([shape, pc]) => ({ shape, fret: mod12(k - pc) }))
    .sort((a, b) => a.fret - b.fret);
}

const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  'harmonic minor': [0, 2, 3, 5, 7, 8, 11],
  'melodic minor': [0, 2, 3, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  locrian: [0, 1, 3, 5, 6, 8, 10],
  'major pentatonic': [0, 2, 4, 7, 9],
  'minor pentatonic': [0, 3, 5, 7, 10],
  blues: [0, 3, 5, 6, 7, 10],
};
export const SCALE_NAMES = Object.keys(SCALES);

export function scaleNotes(root, scale = 'major') {
  const steps = SCALES[scale];
  if (!steps) throw new Error(`Unknown scale "${scale}". Choose one of: ${SCALE_NAMES.join(', ')}.`);
  const r = pitchClass(root);
  if (steps.length === 7) {
    // One letter per degree, so F major gives Bb and not A#.
    const letters = 'CDEFGAB';
    const start = letters.indexOf(String(root).trim()[0].toUpperCase());
    const notes = steps.map((s, i) => {
      const L = letters[(start + i) % 7];
      let diff = mod12(r + s - LETTER[L]);
      if (diff > 6) diff -= 12;
      return L + (diff > 0 ? '#'.repeat(diff) : 'b'.repeat(-diff));
    });
    return { root: notes[0], scale, notes };
  }
  const flat = /[b♭]/.test(String(root).slice(1)) || (/minor|blues/.test(scale) && [0, 5, 7, 2].includes(r)) || r === 5;
  return { root: String(root).trim(), scale, notes: steps.map((s) => (flat ? FLAT : SHARP)[mod12(r + s)]) };
}

// Camelot wheel: major keys are B, minor keys are A.
export function harmonicMix(key, mode = 'major') {
  const pc = pitchClass(key);
  const number = (p, m) => {
    const major = m === 'major' ? p : mod12(p + 3);
    return ((major * 7 + 7) % 12) + 1;
  };
  const n = number(pc, mode);
  const side = mode === 'major' ? 'B' : 'A';
  const at = (num, s) => {
    const major = [...Array(12).keys()].find((p) => ((p * 7 + 7) % 12) + 1 === num);
    const p = s === 'B' ? major : mod12(major - 3);
    return { camelot: num + s, key: FLAT[p] + (s === 'B' ? ' major' : ' minor') };
  };
  const wrap = (x) => ((x - 1 + 12) % 12) + 1;
  return {
    ...at(n, side),
    mixes_well_with: [at(wrap(n - 1), side), at(wrap(n + 1), side), at(n, side === 'B' ? 'A' : 'B')],
  };
}
