import { test } from 'node:test';
import assert from 'node:assert/strict';
import { device, Voices } from '../src/index.js';
import { SR, play, checkDescriptor, checkPresets, checkVoices } from './contract.mjs';

test('the device follows the tracker contract', () => {
  checkDescriptor(device);
});

test('every preset sounds, stays finite and stops after release', () => {
  checkPresets(device);
});

test('is stereo and H adds chord voices', () => {
  const ins = device.createInstrument();
  const single = play(device, ins, 57, { ticks: 60 });
  let diff = 0;
  for (let i = 0; i < single.left.length; i++) diff += Math.abs(single.left[i] - single.right[i]);
  assert.ok(diff > 1, 'left and right differ');
  const d = device.create(SR);
  d.noteOn(ins, 57);
  d.command('H', 0x47);
  assert.equal(d.voices.filter((v) => v.env.active).length, 3);
  d.tick(57);
  d.command('H', 0x47);
  assert.equal(d.voices.filter((v) => v.env.active).length, 3, 'H only on the note row');
});

test('Voices plays it polyphonically, outside a tracker', () => {
  checkVoices(Voices, device);
});

test('the editor builds controls with the kit it is given', async () => {
  const editor = (await import('../src/editor.js')).default;
  assert.equal(editor.id, device.id);
  assert.equal(typeof editor.build, 'function');
});
