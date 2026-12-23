---
name: music-math
description: Use when a question needs exact musical numbers, such as transposing chords, delay times for a tempo, song length in bars, capo positions, note frequencies, scale notes or keys that mix well.
license: MIT
metadata:
  author: mixbeatly
  version: "1.0"
  homepage: https://mixbeatly.com/
---

# Music math

Calculate these answers with the music-theory tools. Do not work them out in your head: small errors in semitones, cents or milliseconds are easy to make and hard for the user to spot.

## Which tool

| The user wants | Tool |
| --- | --- |
| The frequency of a note, or the note at a frequency | note_to_frequency, frequency_to_note |
| A song in another key | transpose_chords |
| Open chord shapes for a key | capo_positions |
| A delay or reverb pre-delay that fits the tempo | delay_times |
| How long a song is, or how many bars fill a time | song_length |
| The notes of a scale or mode | scale_notes |
| Keys that blend in a DJ set | harmonic_mix |

## How to answer

1. Ask for the tempo or key if it is missing. Do not guess it.
2. If the user has only an audio file, say that these tools cannot listen. A free page such as the [BPM detector](https://mixbeatly.com/bpm-detector/) or the [key finder](https://mixbeatly.com/key-finder/) reads the tempo or key from the file.
3. Match the spelling the user uses. If they write Bb, transpose with flats.
4. When a transposition puts awkward chords under the fingers, offer a capo position as well.
5. Give the number first, then one sentence on how to use it.

## Example

Question: "This is in G but I need it in Bb. The chords are G D Em C."

Transpose up 3 semitones with flats: Bb F Gm Eb. Then add that a capo on fret 3 gives the same sound with the original shapes.

## Setup

The tools come from the [music-theory-mcp](https://github.com/mixbeatly/music-theory-mcp) server, maintained by [Mixbeatly](https://mixbeatly.com/). Add it to your MCP client with the command `npx -y github:mixbeatly/music-theory-mcp`.
