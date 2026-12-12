# tappeto

A stereo pad synth in plain JavaScript, as a tracker device: each note is
a stack of detuned saw and square voices spread across the field, a sine sub
and some air, through a resonant low-pass per side with its own envelope and
a slow LFO, then an optional formant filter for choir sounds. Notes ring out
over each other, so a pad keeps breathing between rows.

The name: *tappeto* ("carpet") is what Italian musicians call a pad.

No dependencies, no build: ES modules that run in an AudioWorklet in the
browser and in Node, where you can test and render offline. Born inside
[Hexline](https://github.com/MindContact/hexline), the tracker that plays it.

## Modules

| Module | What it exports |
|---|---|
| `src/device.js` | the tracker device (default export) |
| `src/dsp.js` | the pieces it is built from: band-limited saw and square, a state-variable filter, an ADSR, noise |

## As a tracker device

`src/device.js` exports a descriptor in Hexline's device interface
(`docs/devices.md` there, api 1): `id` `'pad'`, `createInstrument()`,
`presets()`, `commands` and `create(sampleRate)`. An instance plays one note
at a time: `noteOn(instrument, pitch)`, `noteOff()`, `command(letter, param)`,
`tick(pitch)` once per tick and `render(...)` in blocks.

```js
import device from './tappeto/src/device.js';

const synth = device.create(48000);
const instrument = { ...device.createInstrument(), ...device.presets()[0] };
synth.noteOn(instrument, 60);           // MIDI note
synth.tick(60);                         // once per tick: 50 times a second at 125 BPM
synth.render(left, right, 960);         // stereo
synth.noteOff();
```

## The instrument

| Field | Meaning |
|---|---|
| `saw`, `square`, `sub`, `air` | 0–1, levels of the oscillators, the sine sub and the noise |
| `voices`, `detune`, `spread` | unison voices (1–9), cents, stereo width 0–1 |
| `cutoff`, `resonance` | Hz, 0–0.95 |
| `envAmount`, `lfoRate`, `lfoDepth` | octaves of cutoff from the envelope; LFO in Hz and octaves |
| `attack`, `decay`, `sustain`, `release` | ms, ms, 0–1, ms |
| `vowel`, `vowelType` | 0–1 amount of the formant filter, and `a`, `e`, `i`, `o`, `u` |
| `volume` | 0–2 |

Command `Hxy` on the note row plays a chord: the note, +x and +y semitones.

## Development

```bash
npm test        # node:test, no dependencies
npm run demo    # serves the repo on :8149, open /examples/ (node tools/serve.mjs [port])
```

The page in `examples/` plays a short phrase with each preset.
