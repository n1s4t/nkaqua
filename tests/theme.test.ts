import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { themeBootstrap } from '../lib/theme';

test('first-paint theme follows the persisted choice with light as the default', () => {
  for (const [saved, systemDark, expected] of [
    ['dark', false, 'dark'], ['light', true, 'light'], ['system', true, 'dark'],
    ['system', false, 'light'], ['invalid', true, 'light'], [null, true, 'light'],
  ] as const) {
    const classes = new Set<string>();
    runInNewContext(themeBootstrap, {
      localStorage: { getItem: () => saved },
      matchMedia: () => ({ matches: systemDark }),
      document: { documentElement: { classList: { toggle: (name: string, enabled: boolean) => enabled ? classes.add(name) : classes.delete(name) } } },
    });
    assert.deepEqual([...classes], [expected]);
  }
});

test('first-paint theme survives blocked browser storage', () => {
  const classes = new Set<string>();
  runInNewContext(themeBootstrap, {
    localStorage: { getItem: () => { throw new Error('blocked'); } },
    document: { documentElement: { classList: { toggle: (name: string, enabled: boolean) => enabled ? classes.add(name) : classes.delete(name) } } },
  });
  assert.deepEqual([...classes], ['light']);
});
