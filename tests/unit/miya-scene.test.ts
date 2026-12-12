import assert from 'node:assert/strict';
import test from 'node:test';
import { ecg, linePoint } from '../../services/miyaScene.ts';

test('the R peak is the tallest point of a beat, and beats repeat', () => {
  const beat = Array.from({ length: 500 }, (_, i) => ecg(i / 500));
  assert.ok(Math.abs(beat.indexOf(Math.max(...beat)) / 500 - 0.4) < 0.01);
  assert.ok(Math.abs(ecg(0.4) - ecg(3.4)) < 1e-9);
});

test('the line starts as a heartbeat across the card and closes into a ring', () => {
  const near = (value: number, target: number) => assert.ok(Math.abs(value - target) < 0.5, `${value} is not ${target}`);
  near(linePoint(0, 0)[0], 0);
  near(linePoint(1, 0)[0], 640);
  for (const along of [0, 0.25, 0.6, 1]) {
    const [x, y] = linePoint(along, 1);
    near(Math.hypot(x - 168, y - 180), 96);
  }
  near(linePoint(0, 1)[1], 84); // the score fills clockwise from the top, where the line begins
});
