# tappeto

*[English](README.md)*

Un synth di pad stereo in JavaScript puro, come device per tracker: ogni nota
è una pila di voci a dente di sega e quadre scordate, distribuite nel campo
stereo, un sub sinusoidale e un po' d'aria, attraverso un passa-basso
risonante per lato con il suo inviluppo e un LFO lento, poi un filtro a
formanti facoltativo per i suoni di coro. Le note si spengono una sopra
l'altra, così un pad continua a respirare tra una riga e l'altra.

Il nome: *tappeto* è come i musicisti italiani chiamano un pad.

Nessuna dipendenza, nessuna build: moduli ES che girano in un AudioWorklet
nel browser e in Node, dove si può provare e renderizzare offline. Nato
dentro [Hexline](https://github.com/MindContact/hexline), il tracker che lo
suona.

## Moduli

| Modulo | Cosa esporta |
|---|---|
| `src/device.js` | il device per tracker (export di default) |
| `src/voices.js` | `Voices`, `TICK_RATE`: il device suonato con più voci, fuori da un tracker. `setInstrument(fields)`, `setPreset(name)`, `configure(settings)`, `noteOn(note, velocity)`, `noteOff(note)`, `allNotesOff()`, `command(letter, param)`, `bend`, `gain`, `render(left, right, n)` |
| `src/worklet.js` | il processor AudioWorklet `'tappeto'`: `Voices` dietro una porta di messaggi |
| `src/node.js` | `createTappetoNode(ctx, { voices })`: carica il worklet, restituisce il nodo |
| `src/editor.js` | l'editor dello strumento per una pagina host (export di default): `{ id, build(kit, instrument) }` |
| `src/dsp.js` | i pezzi di cui è fatto: dente di sega e quadra a banda limitata, un filtro a stato variabile, un ADSR, rumore |

## Come device di un tracker

`src/device.js` esporta un descrittore nell'interfaccia dei device di Hexline
(`docs/devices.md` in quel repository, api 1): `id` `'pad'`,
`createInstrument()`, `presets()`, `commands` e `create(sampleRate)`.
Un'istanza suona una nota alla volta: `noteOn(instrument, pitch)`,
`noteOff()`, `command(letter, param)`, `tick(pitch)` una volta per tick e
`render(...)` a blocchi.

```js
import device from './tappeto/src/device.js';

const synth = device.create(48000);
const instrument = { ...device.createInstrument(), ...device.presets()[0] };
synth.noteOn(instrument, 60);           // nota MIDI
synth.tick(60);                         // una volta per tick: 50 volte al secondo a 125 BPM
synth.render(left, right, 960);         // stereo
synth.noteOff();
```

## Lo strumento

| Campo | Significato |
|---|---|
| `saw`, `square`, `sub`, `air` | 0–1, livelli degli oscillatori, del sub sinusoidale e del rumore |
| `voices`, `detune`, `spread` | voci in unisono (1–9), centesimi, ampiezza stereo 0–1 |
| `cutoff`, `resonance` | Hz, 0–0.95 |
| `envAmount`, `lfoRate`, `lfoDepth` | ottave di cutoff dall'inviluppo; LFO in Hz e ottave |
| `attack`, `decay`, `sustain`, `release` | ms, ms, 0–1, ms |
| `vowel`, `vowelType` | 0–1 quantità del filtro a formanti, e `a`, `e`, `i`, `o`, `u` |
| `volume` | 0–2 |

Il comando `Hxy` sulla riga della nota suona un accordo: la nota, +x e +y
semitoni.

## In una pagina

`src/node.js` carica il worklet e restituisce un `AudioWorkletNode` che suona
il device con più voci, senza bisogno di un tracker:

```js
import { createTappetoNode } from './tappeto/src/node.js';

const ctx = new AudioContext();
const node = await createTappetoNode(ctx, { voices: 8 });
node.connect(ctx.destination);
node.port.postMessage({ type: 'preset', name: 'Warm strings' });
node.port.postMessage({ type: 'noteOn', note: 60, velocity: 0.9 });
node.port.postMessage({ type: 'noteOff', note: 60 });
```

I messaggi: `instrument` (i campi della tabella qui sopra), `preset`,
`configure`, `noteOn`, `noteOff`, `allNotesOff`, `command`, `bend`, `gain`;
sono elencati in cima a `src/worklet.js`.

Senza worklet (in Node, in un test, in un tuo processor) usa `Voices`:

```js
import { Voices } from './tappeto/src/index.js';

const voices = new Voices(48000, { voices: 8 });
voices.setPreset('Warm strings');
voices.noteOn(60);
voices.render(left, right, 128);        // stereo, sovrascrive i buffer
voices.noteOff(60);
```

## Come plugin

Un host che parla l'interfaccia dei device di Hexline prende due moduli: il
device (`src/device.js`, puro calcolo, per il thread audio) e l'editor del
suo strumento (`src/editor.js`, DOM, per la pagina). L'editor esporta `{ id,
build(kit, instrument) }`: `build` restituisce i controlli, fatti con il
`kit` che l'host gli passa (`kit.range`, `kit.select`, `kit.section`...,
descritto in `docs/devices.md` di Hexline), quindi non porta stili né
framework. In Hexline le due righe sono:

```js
import pad from '../../lib/tappeto/src/device.js';     // src/devices/index.js
import pad from '../../lib/tappeto/src/editor.js';     // src/devices/editors.js
```

## Sviluppo

```bash
npm test        # node:test, nessuna dipendenza
npm run demo    # serve il repo su :8149, apri /examples/ (node tools/serve.mjs [porta])
```

La pagina in `examples/` suona una breve frase con ogni preset.

## Licenza

[MIT](LICENSE) © MindContact | Roberto Luttino
