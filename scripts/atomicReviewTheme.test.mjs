import { describe, expect, test } from 'bun:test';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const reviewDir = 'webview/src/review';
const css = await readFile(join(reviewDir, 'review.css'), 'utf8');
const colors = await readFile(join(reviewDir, 'reviewColors.css'), 'utf8');

/** The declarations of the first rule whose selector starts with `selector`. */
function declarations(source, selector) {
  const start = source.indexOf(selector);
  if (start < 0) throw new Error(`No rule for ${selector}`);
  const open = source.indexOf('{', start), close = source.indexOf('}', open);
  return new Map([...source.slice(open + 1, close).matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));
}
const isColor = value => /^#[0-9a-fA-F]{3,8}$/.test(value);
const base = declarations(css, ':root {');
const dark = declarations(colors, ':root {');
const light = declarations(colors, ':root:has(> body.vscode-light)');

function luminance(hex) {
  const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(1 + i, 3 + i), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

describe('review page colour themes', () => {
  test('the stylesheet keeps colour literals in its token blocks only', () => {
    const rootEnd = css.indexOf('}', css.indexOf(':root {'));
    const outside = css.slice(rootEnd).match(HEX) || [];
    expect(outside).toEqual([]);
  });

  test('components take their colours from tokens, so they follow the theme', async () => {
    const files = [...(await readdir(reviewDir)).map(f => join(reviewDir, f)), ...(await readdir(join(reviewDir, 'visuals'))).map(f => join(reviewDir, 'visuals', f))]
      .filter(f => /\.tsx?$/.test(f));
    const found = [];
    for (const file of files) for (const hit of (await readFile(file, 'utf8')).match(HEX) || []) found.push(`${file}: ${hit}`);
    expect(found).toEqual([]);
  });

  test('every dark colour token has a light value, and the light theme adds none of its own', () => {
    const darkColors = [...[...base].filter(([, value]) => isColor(value)).map(([name]) => name), ...dark.keys()].sort();
    const aliases = [...base].filter(([, value]) => value.startsWith('var(')).map(([name]) => name);
    expect([...light.keys()].filter(name => !aliases.includes(name)).sort()).toEqual(darkColors);
  });

  test('every colour token used by the page is defined', async () => {
    const sources = [css, ...await Promise.all((await readdir(join(reviewDir, 'visuals'))).map(f => readFile(join(reviewDir, 'visuals', f), 'utf8')))];
    const used = new Set(sources.flatMap(source => [...source.matchAll(/var\((--(?:base|green|amber|pink|red|blue|violet|on|series)-[\w-]+)/g)].map(m => m[1])));
    expect([...used].filter(name => !dark.has(name))).toEqual([]);
    // A token nothing uses is a leftover.
    expect([...dark.keys()].filter(name => !used.has(name))).toEqual([]);
  });

  test('light text tokens are readable on the light surfaces', () => {
    const surfaces = ['--canvas', '--viz-card', '--base-bg-1'].map(name => light.get(name));
    const weak = [];
    for (const [name, value] of light) {
      if (!/-text-\d+$/.test(name) && !['--ink', '--viz-muted'].includes(name)) continue;
      for (const surface of surfaces) if (contrast(value, surface) < 4.5) weak.push(`${name} ${value} on ${surface}: ${contrast(value, surface).toFixed(2)}`);
    }
    expect(weak).toEqual([]);
  });

  test('the dark values are the ones the page already used', () => {
    expect(base.get('--canvas')).toBe('#07041a');
    expect(base.get('--ink')).toBe('#f4eefe');
    expect(light.get('--canvas')).not.toBe(base.get('--canvas'));
  });
});
