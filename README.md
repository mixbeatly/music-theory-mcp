# music-theory-mcp

An MCP server that gives an AI assistant exact answers to everyday music questions: note frequencies, chord transposition, delay times, song length, capo positions, scales and harmonic mixing.

Language models often get this kind of arithmetic slightly wrong. These tools calculate it instead. Everything runs on your machine, with no network calls, no API key and no stored data.

Made by the team behind [Mixbeatly](https://mixbeatly.com/), free music and audio tools for the browser.

## Install

You need Node.js 18 or newer.

In Claude Code, this installs the server together with a small skill that tells the assistant when to use it:

```
/plugin install music-theory --marketplace mixbeatly/music-theory-mcp
```

In any other MCP client, add this to the configuration:

```json
{
  "mcpServers": {
    "music-theory": {
      "command": "npx",
      "args": ["-y", "github:mixbeatly/music-theory-mcp"]
    }
  }
}
```

## Tools

| Tool | What it does | Example |
| --- | --- | --- |
| `note_to_frequency` | Frequency and MIDI number of a note | `A4` gives 440 Hz, MIDI 69 |
| `frequency_to_note` | Nearest note, and cents sharp or flat | 445 Hz gives A4, 20 cents sharp |
| `transpose_chords` | Moves a progression by semitones | `Am \| F \| C/E \| G7` up 2 gives `Bm \| G \| D/F# \| A7` |
| `delay_times` | Straight, dotted and triplet delay times | 120 BPM gives a 375 ms dotted eighth |
| `song_length` | Bars to minutes, or seconds to bars | 64 bars at 120 BPM last 2:08 |
| `capo_positions` | Capo fret for each open chord shape | B flat gives A shapes at fret 1, G shapes at fret 3 |
| `scale_notes` | Notes of 12 scales and modes, spelled correctly | F major uses B flat, not A sharp |
| `harmonic_mix` | Camelot code and the keys that mix well | A minor is 8A |

## Things to ask

- "Move these chords down three semitones and tell me where the capo goes."
- "What delay time gives me a dotted eighth at 98 BPM?"
- "How many bars do I need for a 2:30 track at 140 BPM?"
- "My guitar string reads 108 Hz. Which note is that, and is it flat?"

## When you have audio instead of numbers

This server works on names and numbers. It cannot listen. To get the numbers from a recording, use a tool that reads the file:

- the tempo: [BPM detector](https://mixbeatly.com/bpm-detector/)
- the key: [key finder](https://mixbeatly.com/key-finder/)
- how in tune a vocal is: [singing pitch checker](https://mixbeatly.com/singing-pitch-checker/)

To hear a transposition on the actual recording, use a [pitch shifter](https://mixbeatly.com/pitch-shifter/).

## Use it as a library

`theory.js` has no dependencies and can be imported on its own:

```js
import { transposeChords, capoPositions } from './theory.js';

transposeChords('Bbmaj7 Ebsus4', -1, 'flat'); // "Amaj7 Dsus4"
capoPositions('Bb')[0];                       // { shape: 'A', fret: 1 }
```

## Limits

- Tuning is equal temperament. You can change the reference pitch, but not the temperament.
- Chord symbols need a capital root letter, as in `Cmaj7`, `F#m7b5` or `G/B`.
- `harmonic_mix` accepts major and minor keys only.

## Tests

```
npm install
npm test
```

## About

Maintained by [Mixbeatly](https://mixbeatly.com/), a set of free music and audio tools for the browser. Written with help from an AI assistant and covered by the tests in this repository. MIT license.
