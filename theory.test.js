import test from 'node:test';
import assert from 'node:assert/strict';
import * as t from './theory.js';

test('notes and frequencies', () => {
  assert.equal(t.noteInfo('A4').frequency_hz, 440);
  assert.equal(t.noteInfo('C4').frequency_hz, 261.63);
  assert.equal(t.noteInfo('E2').frequency_hz, 82.41);
  assert.equal(t.noteInfo('Bb3').midi, 58);
  assert.equal(t.noteInfo('Cb4').midi, 59);
  assert.equal(t.noteInfo('B#3').midi, 60);
  assert.deepEqual(t.frequencyToNote(445), { note: 'A4', midi: 69, cents_off: 20, verdict: 'sharp' });
});
test('transposing', () => {
  assert.equal(t.transposeChords('Am | F | C/E | G7', 2), 'Bm | G | D/F# | A7');
  assert.equal(t.transposeChords('Bbmaj7 Ebsus4 F#m7b5', -1, 'flat'), 'Amaj7 Dsus4 Fm7b5');
  assert.equal(t.transposeChords('Dm7b5 G7#9 Cadd9 Bdim', 1), 'D#m7b5 G#7#9 C#add9 Cdim');
  assert.equal(t.transposeChords('A Big Day', 2), 'B Big Day');
});
test('time', () => {
  const d = t.delayTimes(120).delays;
  assert.deepEqual(d['1/4'], { straight_ms: 500, dotted_ms: 750, triplet_ms: 333.33 });
  assert.equal(d['1/8'].dotted_ms, 375);
  assert.equal(t.songLength({ bpm: 120, bars: 64 }).length, '2:08');
  assert.equal(t.songLength({ bpm: 120, seconds: 180 }).bars, 90);
  assert.throws(() => t.songLength({ bpm: 120 }));
});
test('capo', () => {
  assert.deepEqual(t.capoPositions('Bb').map((x) => x.shape + x.fret), ['A1', 'G3', 'E6', 'D8', 'C10']);
});
test('scales', () => {
  assert.deepEqual(t.scaleNotes('F').notes, ['F', 'G', 'A', 'Bb', 'C', 'D', 'E']);
  assert.deepEqual(t.scaleNotes('F#').notes, ['F#', 'G#', 'A#', 'B', 'C#', 'D#', 'E#']);
  assert.deepEqual(t.scaleNotes('D', 'dorian').notes, ['D', 'E', 'F', 'G', 'A', 'B', 'C']);
  assert.deepEqual(t.scaleNotes('A', 'harmonic minor').notes, ['A', 'B', 'C', 'D', 'E', 'F', 'G#']);
  assert.deepEqual(t.scaleNotes('A', 'minor pentatonic').notes, ['A', 'C', 'D', 'E', 'G']);
  assert.deepEqual(t.scaleNotes('C', 'blues').notes, ['C', 'Eb', 'F', 'Gb', 'G', 'Bb']);
});
test('harmonic mixing', () => {
  assert.equal(t.harmonicMix('C').camelot, '8B');
  assert.equal(t.harmonicMix('A', 'minor').camelot, '8A');
  assert.equal(t.harmonicMix('B').camelot, '1B');
  assert.equal(t.harmonicMix('F#', 'minor').camelot, '11A');
  assert.equal(t.harmonicMix('E').camelot, '12B');
  assert.deepEqual(t.harmonicMix('C').mixes_well_with.map((x) => x.key), ['F major', 'G major', 'A minor']);
});
