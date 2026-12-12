import { test } from 'node:test';
import assert from 'node:assert/strict';
import { device } from '../src/index.js';
import { SR, play, checkDescriptor, checkPresets } from './contract.mjs';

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
