import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { readFileSync } from 'node:fs';
import { normalizeTheme, resolveTheme, themeBootstrap } from '../lib/theme';

test('first paint follows a saved choice, or the system preference by default', () => {
  for (const [saved, systemDark, expected] of [
    ['dark', false, 'dark'], ['light', true, 'light'], ['system', true, 'dark'],
    ['system', false, 'light'], ['invalid', true, 'dark'], [null, true, 'dark'],
    [null, false, 'light'],
  ] as const) {
    const dataset: { theme?: string } = {};
    runInNewContext(themeBootstrap, {
      localStorage: { getItem: () => saved },
      matchMedia: () => ({ matches: systemDark }),
      document: { documentElement: { dataset } },
    });
    assert.equal(dataset.theme, expected);
    assert.equal(resolveTheme(normalizeTheme(saved), systemDark), expected);
  }
});

test('first-paint theme survives blocked storage and follows OS', () => {
  const dataset: { theme?: string } = {};
  runInNewContext(themeBootstrap, {
    localStorage: { getItem: () => { throw new Error('blocked'); } },
    matchMedia: () => ({ matches: true }),
    document: { documentElement: { dataset } },
  });
  assert.equal(dataset.theme, 'dark');
});

function luminance(hex: string) {
  const channels = hex.slice(1).match(/../g)!.map(value => parseInt(value, 16) / 255)
    .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
function contrast(a: string, b: string) {
  const values = [luminance(a), luminance(b)].sort((x,y)=>y-x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test('semantic text and action colors meet WCAG AA against their intended surfaces', () => {
  const css = readFileSync('app/globals.css', 'utf8');
  for (const selector of [':root {', ':root[data-theme="dark"] {']) {
    const palette = Object.fromEntries([...css.split(selector)[1].split('}')[0].matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map(match => [match[1], match[2]]));
    for (const foreground of ['text','text-muted','text-dim','accent','accent-deep','danger','success','warning','category-fish','category-plant','category-food','category-accessories','category-others']) {
      for (const background of ['bg','bg-soft','bg-elevated','surface','input-bg']) {
        assert.ok(contrast(palette[foreground], palette[background]) >= 4.5, `${selector} ${foreground} on ${background}`);
      }
    }
    for (const background of ['primary','primary-hover','whatsapp','whatsapp-hover']) {
      assert.ok(contrast(palette['on-primary'], palette[background]) >= 4.5, `${selector} primary on ${background}`);
    }
    assert.ok(contrast(palette['control-border'], palette['input-bg']) >= 3, `${selector} form border`);
  }
});
