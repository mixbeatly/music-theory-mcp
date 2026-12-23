#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import * as t from './theory.js';

const server = new McpServer({ name: 'music-theory-mcp', version: '1.0.0' });
const reply = (fn) => async (args) => {
  try {
    const r = fn(args);
    return { content: [{ type: 'text', text: typeof r === 'string' ? r : JSON.stringify(r, null, 2) }] };
  } catch (e) {
    return { isError: true, content: [{ type: 'text', text: e.message }] };
  }
};
const key = z.string().describe('Note name, for example C, F# or Bb');
const a4 = z.number().positive().default(440).describe('Reference pitch of A4 in Hz');

server.tool('note_to_frequency', 'Frequency in Hz and MIDI number of a note such as A4 or Bb3.', { note: z.string(), a4 }, reply((a) => t.noteInfo(a.note, a.a4)));
server.tool('frequency_to_note', 'Nearest note to a frequency, and how many cents sharp or flat it is.', { hz: z.number().positive(), a4 }, reply((a) => t.frequencyToNote(a.hz, a.a4)));
server.tool('transpose_chords', 'Move a chord progression or chord sheet line up or down by semitones.', { chords: z.string().describe('For example "Am | F | C/E | G7"'), semitones: z.number().int().min(-11).max(11), spelling: z.enum(['sharp', 'flat']).default('sharp') }, reply((a) => t.transposeChords(a.chords, a.semitones, a.spelling)));
server.tool('delay_times', 'Delay and reverb pre-delay times in milliseconds for a tempo.', { bpm: z.number().positive() }, reply((a) => t.delayTimes(a.bpm)));
server.tool('song_length', 'Bars to minutes, or seconds to bars, at a given tempo. Give bars or seconds.', { bpm: z.number().positive(), bars: z.number().positive().optional(), seconds: z.number().positive().optional(), beats_per_bar: z.number().positive().default(4) }, reply(t.songLength));
server.tool('capo_positions', 'Capo fret for each open chord shape (C, A, G, E, D) to sound in a key.', { key }, reply((a) => t.capoPositions(a.key)));
server.tool('scale_notes', 'Notes of a scale or mode, spelled correctly.', { root: key, scale: z.enum(t.SCALE_NAMES).default('major') }, reply((a) => t.scaleNotes(a.root, a.scale)));
server.tool('harmonic_mix', 'Camelot code of a key and the keys that mix well with it.', { key, mode: z.enum(['major', 'minor']).default('major') }, reply((a) => t.harmonicMix(a.key, a.mode)));

await server.connect(new StdioServerTransport());
