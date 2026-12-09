import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

// Load the pure TypeScript scoring modules without bringing the browser or 3D renderer into the tests.
function loadModule(name, dependencies = {}) {
  const file = fileURLToPath(new URL(`../src/doors/jenna/door-19/${name}`, import.meta.url));
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, require: (id) => {
    if (!(id in dependencies)) throw new Error(`Unexpected dependency: ${id}`);
    return dependencies[id];
  } }, { filename: file });
  return exports;
}

const room = loadModule('room.ts');
const { resolveShot, railX } = loadModule('shot.ts', { './room': room });
const base = { control: 'notes', distance: 4.5, angle: 55, power: 7.5, at: 0 };

for (const distance of room.HOOP_DISTANCES) {
  test(`coach's interpolated settings make the basket at ${distance} m`, () => {
    const lower = room.CHEAT_SHEET.find(([d]) => d === Math.floor(distance));
    const upper = room.CHEAT_SHEET.find(([d]) => d === Math.ceil(distance));
    const power = (lower[1] + upper[1]) / 2;

    const shot = resolveShot({ ...base, distance, power });

    assert.equal(shot.made, true);
  });
}

test('pointing at the rim cannot replace the notes power setting', () => {
  const shot = resolveShot({ ...base, power: 5, aimX: railX(4.5), aimY: 2.5 });

  assert.equal(shot.power, 5);
  assert.equal(shot.made, false);
});

test('the previous hoop power misses after the hoop moves', () => {
  const shot = resolveShot({ ...base, distance: 6.5 });

  assert.equal(shot.made, false);
});

test('the correct power with the wrong angle misses', () => {
  const shot = resolveShot({ ...base, angle: 35 });

  assert.equal(shot.made, false);
});

test('the Grand Arena still calculates a shot from pointer aim', () => {
  const shot = resolveShot({ ...base, control: 'aim', distance: 6, power: 5, angle: 35, aimX: railX(6), aimY: 2.5 });

  assert.equal(shot.made, true);
  assert.equal(shot.angle, 55);
});

test('the Grand Arena still rejects a wide shot', () => {
  const shot = resolveShot({ ...base, control: 'aim', distance: 6, aimX: -3, aimY: 2.5 });

  assert.equal(shot.made, false);
  assert.equal(shot.wide, true);
});
