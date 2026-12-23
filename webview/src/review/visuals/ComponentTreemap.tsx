import type { ReviewDisplay } from '../../../../src/shared/review';
import { buildTreemapModel } from './visualModels';

const COMPONENT_PALETTES: string[][] = [
  ['var(--series-1-1)', 'var(--series-1-2)', 'var(--series-1-3)', 'var(--series-1-4)'], // 1st component (e.g. src): vibrant pink tones
  ['var(--series-2-1)', 'var(--series-2-2)', 'var(--series-2-3)', 'var(--series-2-4)'], // 2nd component (e.g. tests): bright green tones
  ['var(--series-3-1)', 'var(--series-3-2)', 'var(--series-3-3)', 'var(--series-3-4)'], // 3rd component: violet tones
  ['var(--series-4-1)', 'var(--series-4-2)', 'var(--series-4-3)', 'var(--series-4-4)'], // 4th component: blue tones
  ['var(--series-5-1)', 'var(--series-5-2)', 'var(--series-5-3)', 'var(--series-5-4)'], // 5th component: amber tones
];

export function ComponentTreemap({ snapshot, onSelectFile }: { snapshot: ReviewDisplay; onSelectFile: (path: string) => void }) {
  const map = buildTreemapModel(snapshot);
  if (!map || !map.tiles.length) return null;

  const compPaletteIndex = new Map(map.components.map((comp, idx) => [comp, idx % COMPONENT_PALETTES.length]));
  const compSlotCount = new Map<string, number>();

  const coloredTiles = map.tiles.map(tile => {
    const pIdx = compPaletteIndex.get(tile.component) ?? 0;
    const slot = compSlotCount.get(tile.component) ?? 0;
    compSlotCount.set(tile.component, slot + 1);
    const palette = COMPONENT_PALETTES[pIdx];
    const color = palette[slot % palette.length];
    return { ...tile, color };
  });

  const headline = map.totalLinesChanged > 0
    ? `${map.componentCount} ${map.componentCount === 1 ? 'component' : 'components'}, ${map.totalFiles} ${map.totalFiles === 1 ? 'file' : 'files'}, ${map.totalLinesChanged.toLocaleString()} lines changed.`
    : `${map.componentCount} ${map.componentCount === 1 ? 'component' : 'components'}, ${map.totalFiles} ${map.totalFiles === 1 ? 'file' : 'files'}.`;

  return (
    <section className="ov-card footprint-card" data-viz="component-treemap" aria-label="Component and file footprint">
      <div className="ov-card-head">
        <div>
          <span className="ov-kicker">Component and file footprint</span>
          <h2 className="ov-headline">{headline}</h2>
        </div>
        <div className="footprint-legend">
          {map.components.map(comp => {
            const pIdx = compPaletteIndex.get(comp) ?? 0;
            const swatch = COMPONENT_PALETTES[pIdx][0];
            return (
              <span className="footprint-legend-item" key={comp}>
                <span className="footprint-swatch" style={{ backgroundColor: swatch }} />
                {comp}
              </span>
            );
          })}
        </div>
      </div>

      <div className="footprint-bar" role="group" aria-label="Proportional file footprint bar">
        {coloredTiles.map(tile => (
          <button
            key={tile.path}
            type="button"
            className="footprint-seg"
            style={{ flexGrow: Math.max(1, tile.weight), backgroundColor: tile.color }}
            title={`${tile.path} (${tile.component})${tile.added !== undefined ? ` · +${tile.added} -${tile.removed}` : ''}`}
            aria-label={`Inspect ${tile.path}`}
            onClick={() => onSelectFile(tile.path)}
          />
        ))}
      </div>

      <div className="footprint-table-wrap">
        <table className="footprint-table">
          <thead>
            <tr>
              <th>File</th>
              <th>Component</th>
              <th className="num">Functions</th>
              <th className="num">Lines</th>
            </tr>
          </thead>
          <tbody>
            {coloredTiles.map(tile => (
              <tr
                key={tile.path}
                className="footprint-row"
                tabIndex={0}
                onClick={() => onSelectFile(tile.path)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectFile(tile.path); } }}
              >
                <td className="fp-file-cell">
                  <span className="footprint-swatch" style={{ backgroundColor: tile.color }} />
                  <span className="fp-file-path">{tile.path}</span>
                </td>
                <td className="fp-comp-cell">{tile.component}</td>
                <td className="num fp-fn-cell">{tile.changedFunctions > 0 ? tile.changedFunctions : '–'}</td>
                <td className="num fp-lines-cell">
                  {tile.added !== undefined && tile.removed !== undefined ? (
                    <>
                      <span className="fp-add">+{tile.added}</span>{' '}
                      <span className="fp-del">-{tile.removed}</span>
                    </>
                  ) : '–'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {map.omittedFiles > 0 && (
        <p className="viz-caption">Showing top {map.tiles.length} of {map.totalFiles} files ({map.omittedFiles} omitted; full inventory in JSON).</p>
      )}
    </section>
  );
}
