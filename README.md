# tappeto

*[Italiano](README.it.md)*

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
| `src/voices.js` | `Voices`, `TICK_RATE`: the device played with several voices, outside a tracker. `setInstrument(fields)`, `setPreset(name)`, `configure(settings)`, `noteOn(note, velocity)`, `noteOff(note)`, `allNotesOff()`, `command(letter, param)`, `bend`, `gain`, `render(left, right, n)` |
| `src/worklet.js` | the AudioWorklet processor `'tappeto'`: `Voices` behind a message port |
| `src/node.js` | `createTappetoNode(ctx, { voices })`: loads the worklet, returns the node |
| `src/editor.js` | the instrument editor for a host page (default export): `{ id, build(kit, instrument) }` |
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

## In a page

`src/node.js` loads the worklet and gives back an `AudioWorkletNode` that
plays the device with several voices, no tracker needed:

```js
import { createTappetoNode } from './tappeto/src/node.js';

const ctx = new AudioContext();
const node = await createTappetoNode(ctx, { voices: 8 });
node.connect(ctx.destination);
node.port.postMessage({ type: 'preset', name: 'Warm strings' });
node.port.postMessage({ type: 'noteOn', note: 60, velocity: 0.9 });
node.port.postMessage({ type: 'noteOff', note: 60 });
```

The messages: `instrument` (the fields of the table above), `preset`,
`configure`, `noteOn`, `noteOff`, `allNotesOff`, `command`, `bend`, `gain`;
they are listed at the top of `src/worklet.js`.

Without a worklet (in Node, in a test, in your own processor) use `Voices`:

```js
import { Voices } from './tappeto/src/index.js';

const voices = new Voices(48000, { voices: 8 });
voices.setPreset('Warm strings');
voices.noteOn(60);
voices.render(left, right, 128);        // stereo, overwrites the buffers
voices.noteOff(60);
```

## As a plugin

A host that speaks Hexline's device interface takes two modules: the device
(`src/device.js`, pure computation, for the audio thread) and the editor of
its instrument (`src/editor.js`, DOM, for the page). The editor exports
`{ id, build(kit, instrument) }`: `build` returns the controls, made with
the `kit` the host passes (`kit.range`, `kit.select`, `kit.section`...,
described in Hexline's `docs/devices.md`), so it carries no styles and no
framework. In Hexline the two lines are:

```js
import pad from '../../lib/tappeto/src/device.js';     // src/devices/index.js
import pad from '../../lib/tappeto/src/editor.js';     // src/devices/editors.js
```

## Development

```bash
npm test        # node:test, no dependencies
npm run demo    # serves the repo on :8149, open /examples/ (node tools/serve.mjs [port])
```

The page in `examples/` plays a short phrase with each preset.

## License

[MIT](LICENSE) © MindContact | Roberto Luttino
