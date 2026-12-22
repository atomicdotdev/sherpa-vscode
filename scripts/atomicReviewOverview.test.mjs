import { describe, expect, test } from 'bun:test';
import { buildRiskGaugesModel, buildRiskReasonsModel, bulletGeometry, sortGaugesForReview, unlinkedChangedFiles } from '../webview/src/review/visuals/visualModels.ts';
import { attestationFromSignedIntent, attestationFromError } from '../src/shared/review.ts';

const profile = { name: 'balanced', broadFunctions: 50, broadFiles: 5, broadComponents: 2, apiFunctions: 20, apiComponents: 3, apiGrowth: 10,
  propagationCallers: 25, propagationFiles: 5, moderateFunctions: 10, moderateFiles: 5, moderateCallers: 5 };
const facts = { productionFunctions: 1, productionPathsCount: 1, componentsCount: 1, existingProductionCallers: 1, existingCallerFiles: 1, publicGrowth: 0,
  unresolvedReferences: 0, existingProductionFunctions: 1, testSupportFunctions: 0, components: ['<root>'], outsideChangeCallers: 1, signatureChanges: 0,
  publicChurn: 0, dependencyGrowth: 1 };
const measured = (value) => ({ status: 'measured', value });
const snapshot = (analysis = {}, extra = {}) => ({ paths: ['.vault/intents/a/intent.md', 'src/receipt.js', 'test/receipt.test.js'], excludedPaths: ['.vault/intents/a/intent.md'],
  sourceReview: { analysis: { riskModel: { profile, facts }, drivers: [], tasks: [], comparisons: [], fileDiffs: [], ...analysis } }, ...extra });

describe('Review overview risk section', () => {
  test('a view-level review keeps its analysis on the snapshot itself, and reads the same way', () => {
    const analysis = { riskModel: { profile, facts }, tasks: [], comparisons: [], impact: { callersAfter: [{ caller: 'src/cli.js#main', callee: 'src/receipt.js#receiptLines' }] },
      drivers: [{ id: 'risk.consumer-review', level: 'medium', reason: '1 observed production consumers of existing declarations', references: [] }],
      fileDiffs: [{ path: 'src/receipt.js', added: 21, removed: 2 }] };
    const view = { paths: ['src/receipt.js'], excludedPaths: [], analysis };
    expect(buildRiskReasonsModel(view).map(r => [r.id, r.specifics])).toEqual([['risk.consumer-review', 'Callers: src/cli.js']]);
    expect(unlinkedChangedFiles(view, [])).toEqual([{ path: 'src/receipt.js', added: 21, removed: 2 }]);
  });

  test('every measure is drawn on one frame: moderate at 40%, high at 80%', () => {
    const gauges = Object.fromEntries(buildRiskGaugesModel(snapshot()).gauges.map(g => [g.id, g]));
    expect(bulletGeometry(gauges['production-functions'])).toEqual({ below: 40, moderate: 40, high: 20, position: 4, labels: [{ at: 40, text: '10' }, { at: 80, text: '50' }] });
    expect(bulletGeometry(gauges['components'])).toEqual({ below: 40, moderate: 40, high: 20, position: 20, labels: [{ at: 40, text: '2' }, { at: 80, text: '3' }] });
    // One threshold for both levels: there is no moderate band to draw.
    expect(bulletGeometry(gauges['production-files'])).toEqual({ below: 80, moderate: 0, high: 20, position: 16, labels: [{ at: 80, text: '5' }] });
    // No high threshold in the policy: the moderate band runs to the end, and a value at the line sits on it.
    expect(bulletGeometry(gauges['dependency-growth'])).toEqual({ below: 40, moderate: 60, high: 0, position: 40, labels: [{ at: 40, text: '1' }] });
    expect(bulletGeometry(gauges['public-churn']).position).toBe(0);
    expect(bulletGeometry({ id: 'x', label: 'x', unit: 'units', value: 30, moderate: 10, high: 50, status: 'medium', note: '' }).position).toBe(60);
    expect(bulletGeometry({ id: 'x', label: 'x', unit: 'units', value: 500, moderate: 10, high: 50, status: 'high', note: '' }).position).toBe(100);
    expect(bulletGeometry({ id: 'x', label: 'x', unit: 'units', moderate: 10, high: 50, status: 'unavailable', note: '' }).position).toBeUndefined();
  });
  test('measures that crossed a line come first, and the rest keep their recorded order', () => {
    const order = sortGaugesForReview(buildRiskGaugesModel(snapshot()).gauges).map(g => g.id);
    expect(order).toEqual(['dependency-growth', 'production-functions', 'production-files', 'components', 'existing-callers', 'public-churn']);
    const unknown = sortGaugesForReview(buildRiskGaugesModel(snapshot({ riskModel: { profile, facts: { ...facts, dependencyGrowth: undefined, productionFunctions: 60 } } })).gauges);
    expect(unknown.map(g => g.status)).toEqual(['high', 'low', 'low', 'low', 'low', 'unavailable']);
  });
  test('reasons are the triggered rules, with the recorded reason and recorded specifics only', () => {
    const reasons = buildRiskReasonsModel(snapshot({
      drivers: [
        { id: 'risk.consumer-review', level: 'medium', reason: '1 observed production consumers of existing declarations; 1 observed consumers outside the selected source files', references: [] },
        { id: 'risk.dependency-growth', level: 'medium', reason: 'Declared dependency fan-out increased by 1 units across modified files', references: [] },
        { id: 'risk.something-new', level: 'high', reason: 'A rule this view does not know', references: [] },
      ],
      impact: { functions: [], callersBefore: [], calleesAfter: [], issues: [], modulePaths: [], gaps: [],
        callersAfter: [{ caller: 'src/cli.js#<module>', callee: 'src/receipt.js#receiptLines' }, { caller: 'src/cli.js#main', callee: 'src/receipt.js#receiptLines' }] },
      comparisons: [
        { path: 'src/receipt.js', subject: 'src/receipt.js', metric: 'dependency_fan_out', before: measured(2), after: measured(3) },
        { path: 'src/other.js', subject: 'src/other.js', metric: 'dependency_fan_out', before: measured(4), after: measured(4) },
      ],
    }));
    expect(reasons).toEqual([
      { id: 'risk.consumer-review', level: 'medium', title: 'Existing callers depend on what changed', reason: '1 observed production consumers of existing declarations; 1 observed consumers outside the selected source files',
        specifics: 'Callers: src/cli.js', tab: 'impact', action: 'See callers in Blast radius' },
      { id: 'risk.dependency-growth', level: 'medium', title: 'Declared dependencies grew', reason: 'Declared dependency fan-out increased by 1 units across modified files',
        specifics: 'src/receipt.js: 2 to 3', tab: 'metrics', action: 'See the measurement in Metrics' },
      { id: 'risk.something-new', level: 'high', title: 'Something new', reason: 'A rule this view does not know', specifics: undefined, tab: undefined, action: undefined },
    ]);
    // Measurements that do not add up to the growth the rule counted are left out instead of contradicting it.
    const mismatch = buildRiskReasonsModel(snapshot({
      drivers: [{ id: 'risk.dependency-growth', level: 'medium', reason: 'Declared dependency fan-out increased by 1 units across modified files', references: [] }],
      comparisons: [{ path: 'src/receipt.js', subject: 'src/receipt.js', metric: 'dependency_fan_out', before: measured(2), after: measured(3) },
        { path: 'test/receipt.test.js', subject: 'test/receipt.test.js', metric: 'dependency_fan_out', before: measured(4), after: measured(5) }],
    }));
    expect(mismatch[0].specifics).toBeUndefined();
    expect(buildRiskReasonsModel(snapshot())).toEqual([]);
    expect(buildRiskReasonsModel({ paths: [], excludedPaths: [] })).toEqual([]);
  });
});

describe('Review overview traceability', () => {
  test('changed files that no task links to are listed, without the vault', () => {
    const fileDiffs = [{ path: '.vault/intents/a/intent.md', added: 8, removed: 8, hunks: [] }, { path: 'src/receipt.js', added: 21, removed: 2, hunks: [] },
      { path: 'test/receipt.test.js', added: 46, removed: 1, hunks: [] }];
    expect(unlinkedChangedFiles(snapshot({ fileDiffs }), [])).toEqual([{ path: 'src/receipt.js', added: 21, removed: 2 }, { path: 'test/receipt.test.js', added: 46, removed: 1 }]);
    expect(unlinkedChangedFiles(snapshot({ fileDiffs }), ['src/receipt.js'])).toEqual([{ path: 'test/receipt.test.js', added: 46, removed: 1 }]);
    expect(unlinkedChangedFiles(snapshot(), [])).toEqual([]);
  });
});

describe('Source intent attestation', () => {
  test('is read from the signed intent and never assumed', () => {
    expect(attestationFromSignedIntent({ signatureValid: true, sourceFresh: true })).toBe('attested');
    expect(attestationFromSignedIntent({ signatureValid: true, sourceFresh: false })).toBe('stale');
    expect(attestationFromSignedIntent({ signatureValid: false, sourceFresh: true })).toBe('invalid');
    expect(attestationFromSignedIntent({})).toBeUndefined();
    expect(attestationFromError(new Error('Some requested entity was not found: atomic:NOT_FOUND: subject has no stored attestation'))).toBe('missing');
    expect(attestationFromError(new Error('atomic:REPOSITORY: failed to open repository'))).toBeUndefined();
    expect(attestationFromError(undefined)).toBeUndefined();
  });
});
