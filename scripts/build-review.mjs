import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const require = createRequire(import.meta.url);
await mkdir('dist/review', { recursive: true });
const result = await Bun.build({ entrypoints: ['webview/src/review/main.tsx'], outdir: 'dist/review', naming: 'review.js',
  target: 'browser', format: 'esm', minify: true, define: { 'process.env.NODE_ENV': JSON.stringify('production') } });
if (!result.success) throw new AggregateError(result.logs, 'Review frontend build failed');
execFileSync(process.execPath, [join(dirname(require.resolve('@tailwindcss/cli/package.json')), 'dist/index.mjs'),
  '-i', 'webview/src/review/review.css', '-o', 'dist/review/review.css', '--minify'], { stdio: 'inherit' });
const icons = dirname(require.resolve('@vscode/codicons/package.json'));
await copyFile(join(icons, 'dist/codicon.css'), 'dist/review/codicon.css');
await copyFile(join(icons, 'dist/codicon.ttf'), 'dist/review/codicon.ttf');
const packages = ['react', 'react-dom', 'scheduler', '@vscode-elements/elements', 'lit', 'lit-element', 'lit-html', '@lit/reactive-element', 'tailwindcss', '@vscode/codicons'];
const notices = await Promise.all(packages.map(async name => {
  const root = join('node_modules', name), pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const license = await readFile(join(root, 'LICENSE'), 'utf8');
  const codeLicense = name === '@vscode/codicons' ? await readFile(join(root, 'LICENSE-CODE'), 'utf8') : '';
  return `${name} ${pkg.version} (${pkg.license})\n${license}\n${codeLicense}`;
}));
await writeFile('dist/review/THIRD_PARTY_LICENSES.txt', notices.join('\n\n----------------------------------------\n\n'));
