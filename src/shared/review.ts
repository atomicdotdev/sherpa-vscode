/** Browser-safe display projection. Exact native evidence stays in the host. */
export type AuditCheck = { path: string; rule: string; status: 'completed' | 'skipped' | 'error'; detail: string };
export type AuditRule = { id: string; completed: number; skipped: number; errors: number; findings: number; checks: AuditCheck[] };
export type ReviewFinding = { number: number; id: string; summary: string; rule: string; severity: string; confidence: string;
  correction: string; locations: string[]; evidence: string[]; passes: string[] };
export type ReviewCriterion = { id: string; intent: string; text: string; declared: string; assessment: 'unknown' | 'unmet'; sourceHash: string };
export type ReviewMetric = { path: string; metric: string; subject: string; status: string; value?: number; reason?: string; detail: string };
export type ReusedReviewWork = { id: string; uid: string; status: string; subject: string; nativeReportHash: string;
  checklistItems: number; stale: boolean; staleReasons: string[]; currentState: string; currentMembership: string; alternatives: number };
export type ReviewLocation = { path: string; startLine: number; endLine: number };
export type ReviewMeasurement = { status: 'measured' | 'unavailable' | 'not_applicable'; value?: number; reason?: string };
export type ReviewComparison = { path: string; subject: string; metric: string; before: ReviewMeasurement; after: ReviewMeasurement;
  delta?: number; beforeLocation?: ReviewLocation; afterLocation?: ReviewLocation; convention: string; detail: string };
export type ReviewCall = { caller: string; callee: string; location: ReviewLocation; declaration: ReviewLocation; binding: string;
  targetPresent?: boolean; visibilityCompatible?: boolean; configurationDependent?: boolean };
export type ReviewIntentCard = { id: string; humanKey: string; title: string; description?: string; status: string; priority?: string };
export type ReviewTask = { id: string; label: string; text: string; status: string; satisfies: string[]; files: string[] };
export type ReviewRiskModel = {
  profile: {
    name: string; broadFunctions: number; broadFiles: number; broadComponents: number;
    apiFunctions: number; apiComponents: number; apiGrowth: number;
    propagationCallers: number; propagationFiles: number;
    moderateFunctions: number; moderateFiles: number; moderateCallers: number;
  };
  facts: {
    productionFunctions: number; productionPathsCount: number; componentsCount: number;
    existingProductionCallers: number; existingCallerFiles: number;
    publicGrowth?: number; unresolvedReferences?: number;
    existingProductionFunctions?: number; testSupportFunctions?: number;
    components?: string[]; outsideChangeCallers?: number; signatureChanges?: number;
    publicChurn?: number; dependencyGrowth?: number;
  };
};
export type UnsupportedLanguageSummary = { filesCount: number; extensions: string[]; samplePaths: string[]; omittedPaths: number };
export type ReviewDiffLine = { type: 'add' | 'del' | 'ctx'; oldLine?: number; newLine?: number; text: string };
export type ReviewDiffHunk = { header: string; lines: ReviewDiffLine[] };
export type ReviewFileDiff = { path: string; added: number; removed: number; hunks: ReviewDiffHunk[] };
export type SourceAnalysis = {
  title: string; auditStatus: 'available' | 'unavailable'; auditNotice: string;
  metricStatus: 'available' | 'unavailable'; metricNotice: string; comparisons: ReviewComparison[];
  metricDefinitions?: { metric: string; title: string; definition: string; interpretation: string; exceptions: string; unit: string }[];
  intentCard?: ReviewIntentCard;
  tasks: ReviewTask[];
  riskModel?: ReviewRiskModel;
  unsupportedLanguages?: UnsupportedLanguageSummary;
  fileDiffs?: ReviewFileDiff[];
  riskStatus: 'available' | 'unavailable'; riskNotice: string; confidence: string; model: string; profile: string;
  drivers: { id: string; level: string; reason: string; references: string[] }[];
  impact?: { functions: { id: string; change: string; signatureChanged: boolean; before?: ReviewLocation; after?: ReviewLocation }[];
    callersBefore: ReviewCall[]; callersAfter: ReviewCall[]; calleesAfter: ReviewCall[];
    issues: { function: string; summary: string; evidence: string; introduced: boolean; location: ReviewLocation }[];
    modulePaths: string[]; gaps: string[]; contractAssessment: string; checkedContracts: number; compatibleContracts: number;
    searchedBefore?: number; searchedAfter?: number; inspectedBefore: number; inspectedAfter: number;
    unresolved?: number; sourceSelectionComplete?: boolean };
};
export type SourceAttestation = 'attested' | 'stale' | 'invalid' | 'missing';
/** A signed intent that verified: attested, or stale when its stored source has changed since. Unknown stays unknown. */
export function attestationFromSignedIntent(signed: { signatureValid?: boolean | null; sourceFresh?: boolean | null }): SourceAttestation | undefined {
  if (signed.signatureValid === false) return 'invalid';
  if (signed.signatureValid !== true) return undefined;
  return signed.sourceFresh === true ? 'attested' : signed.sourceFresh === false ? 'stale' : undefined;
}
/** Only the backend's own "no stored attestation" answer means missing. Any other failure is not evidence either way. */
export function attestationFromError(error: unknown): SourceAttestation | undefined {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  return /no stored attestation/i.test(message) ? 'missing' : undefined;
}
export type SourceReviewDisplay = {
  change: string; sourceId: string; sourceUid: string; sourceStatus: string; sourceHash: string;
  stage: 'preview' | 'stored'; reviewId?: string; reviewUid?: string; reviewStatus?: string; reviewSourceHash?: string;
  subjectRef: string; signature: 'verified' | 'not-verified';
  /** Whether a signed review's approval still covers current recorded view content. */
  currentlyApplicable?: boolean;
  /** State of the source intent's own attestation, when the host could read it. Not the review approval signature above. */
  attestation?: SourceAttestation;
  criteria: { id: string; text: string; anchors: string[] }[];
  cards: { id: string; criterion: string; reference: string; resultHash: string; path: string; relevance: string;
    outcome: 'pending' | 'met' | 'unmet'; rationale: string; evidence: string; result: string }[];
  omissions: { reference: string; reason: string }[];
  analysis?: SourceAnalysis;
};
export type ReviewDisplay = {
  view: string; parent?: string; state: string; membership: string; sourceRef: string; project: string; reportHash: string;
  paths: string[]; excludedPaths: string[]; rules: AuditRule[]; checks: AuditCheck[]; findings: ReviewFinding[];
  criteria: ReviewCriterion[]; metrics: ReviewMetric[]; measured: number;
  passes: { id: string; status: string; detail: string }[];
  intents: { id: string; title: string; status: string; sourceKind: string; sourceHash: string }[];
  risk: { rating: string; coverage: string; rationale: string; relationshipCoverage: string; limitations: string[] };
  inventoryHash: string; warnings: string[]; generatedAt: string;
  reviewWork?: ReusedReviewWork;
  exportKind?: 'native-report' | 'stored-review-evidence' | 'source-review-subject' | 'source-review-detail';
  reviewLookup?: 'none';
  analysis?: SourceAnalysis;
  sourceReview?: SourceReviewDisplay;
};

export type ReviewAction = 'exportJson' | 'openReview' | 'openIntent' | 'chooseReview' | 'beginReview' | 'inspectChange' | 'refreshAnalysis';
export type ReviewRequest =
  | { type: 'review/ready' }
  | { type: 'review/action'; action: ReviewAction; revision: string }
  | { type: 'review/openLocation'; path: string; line: number; endLine?: number; revision: string };
export type ReviewData = { type: 'review/data'; scope: string; revision: string; snapshot: ReviewDisplay;
  actions: { openReview: boolean; openIntent?: boolean; chooseReview: boolean; beginReview?: boolean; inspectChange?: boolean; openLocation?: boolean; refreshAnalysis?: boolean } };
const isSafeRelPath = (value: unknown): value is string => typeof value === 'string' && value.length > 0 && value.length <= 4096 &&
  !value.startsWith('/') && !value.includes('\\') && !value.includes('\0') && !value.split('/').includes('..');
export function isReviewRequest(value: unknown): value is ReviewRequest {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const v = value as Record<string, unknown>;
  if (v.type === 'review/ready') return Object.keys(v).length === 1;
  if (v.type === 'review/action') {
    return Object.keys(v).length === 3 &&
      ['exportJson', 'openReview', 'openIntent', 'chooseReview', 'beginReview', 'inspectChange', 'refreshAnalysis'].includes(v.action as string) &&
      typeof v.revision === 'string' && /^[a-f0-9]{64}$/.test(v.revision);
  }
  if (v.type === 'review/openLocation') {
    const keys = Object.keys(v);
    const hasEnd = Object.hasOwn(v, 'endLine') && v.endLine !== undefined;
    if (keys.length !== (Object.hasOwn(v, 'endLine') ? 5 : 4)) return false;
    return isSafeRelPath(v.path) &&
      typeof v.line === 'number' && Number.isSafeInteger(v.line) && v.line >= 1 &&
      (!hasEnd || (typeof v.endLine === 'number' && Number.isSafeInteger(v.endLine) && v.endLine >= v.line)) &&
      typeof v.revision === 'string' && /^[a-f0-9]{64}$/.test(v.revision);
  }
  return false;
}

// Validate the incoming DTO's complete shape, not merely its message tag. Unknown
// fields (notably host-only evidence JSON) are refused at the browser boundary.
const str = (v: unknown): boolean => typeof v === 'string' && v.length <= 32768;
const num = (v: unknown): boolean => typeof v === 'number' && Number.isFinite(v);
const count = (v: unknown): boolean => num(v) && Number.isSafeInteger(v) && (v as number) >= 0;
const bool = (v: unknown): boolean => typeof v === 'boolean';
const list = (test: (v: unknown) => boolean) => (v: unknown): boolean => Array.isArray(v) && v.length <= 65536 && v.every(test);
const optional = (test: (v: unknown) => boolean) => (v: unknown) => v === undefined || test(v);
const shape = (fields: Record<string, (v: unknown) => boolean>) => (v: unknown): boolean => !!v && typeof v === 'object' && !Array.isArray(v) &&
  Object.keys(v).every(key => Object.hasOwn(fields, key)) && Object.entries(fields).every(([key, test]) => test((v as Record<string, unknown>)[key]));
const strings = list(str);
const check = shape({ path: str, rule: str, status: v => ['completed', 'skipped', 'error'].includes(v as string), detail: str });
const location = shape({ path: str, startLine: count, endLine: count });
const measurementFields = shape({ status: v => ['measured', 'unavailable', 'not_applicable'].includes(v as string), value: optional(count), reason: optional(str) });
const measurement = (v: unknown) => measurementFields(v) && ((v as Record<string, unknown>).status === 'measured'
  ? count((v as Record<string, unknown>).value) : (v as Record<string, unknown>).value === undefined);
const call = shape({ caller: str, callee: str, location, declaration: location, binding: str,
  targetPresent: optional(bool), visibilityCompatible: optional(bool), configurationDependent: optional(bool) });
const intentCard = shape({ id: str, humanKey: str, title: str, description: optional(str), status: str, priority: optional(str) });
const task = shape({ id: str, label: str, text: str, status: str, satisfies: strings, files: strings });
const riskModel = shape({
  profile: shape({ name: str, broadFunctions: count, broadFiles: count, broadComponents: count, apiFunctions: count, apiComponents: count, apiGrowth: count,
    propagationCallers: count, propagationFiles: count, moderateFunctions: count, moderateFiles: count, moderateCallers: count }),
  facts: shape({ productionFunctions: count, productionPathsCount: count, componentsCount: count, existingProductionCallers: count, existingCallerFiles: count,
    publicGrowth: optional(count), unresolvedReferences: optional(count), existingProductionFunctions: optional(count), testSupportFunctions: optional(count),
    components: optional(strings), outsideChangeCallers: optional(count), signatureChanges: optional(count), publicChurn: optional(count), dependencyGrowth: optional(count) }),
});
const unsupportedLanguages = shape({ filesCount: count, extensions: strings, samplePaths: strings, omittedPaths: count });
const diffLine = shape({ type: v => v === 'add' || v === 'del' || v === 'ctx', oldLine: optional(count), newLine: optional(count), text: str });
const diffHunk = shape({ header: str, lines: list(diffLine) });
const fileDiff = shape({ path: str, added: count, removed: count, hunks: list(diffHunk) });
const sectionStatus = (v: unknown) => v === 'available' || v === 'unavailable';
const sourceAnalysis = shape({ title: str, auditStatus: sectionStatus, auditNotice: str, metricStatus: sectionStatus, metricNotice: str,
  comparisons: list(shape({ path: str, subject: str, metric: str, before: measurement, after: measurement, delta: optional(num),
    beforeLocation: optional(location), afterLocation: optional(location), convention: str, detail: str })),
  metricDefinitions: optional(list(shape({ metric: str, title: str, definition: str, interpretation: str, exceptions: str, unit: str }))),
  intentCard: optional(intentCard),
  tasks: list(task),
  riskModel: optional(riskModel),
  unsupportedLanguages: optional(unsupportedLanguages),
  fileDiffs: optional(list(fileDiff)),
  riskStatus: sectionStatus, riskNotice: str, confidence: str, model: str, profile: str,
  drivers: list(shape({ id: str, level: str, reason: str, references: strings })),
  impact: optional(shape({ functions: list(shape({ id: str, change: str, signatureChanged: bool, before: optional(location), after: optional(location) })),
    callersBefore: list(call), callersAfter: list(call), calleesAfter: list(call),
    issues: list(shape({ function: str, summary: str, evidence: str, introduced: bool, location })),
    modulePaths: strings, gaps: strings, contractAssessment: str, checkedContracts: count, compatibleContracts: count,
    searchedBefore: optional(count), searchedAfter: optional(count), inspectedBefore: count, inspectedAfter: count,
    unresolved: optional(count), sourceSelectionComplete: optional(bool) })),
});
const display = shape({
  view: str, parent: optional(str), state: str, membership: str, sourceRef: str, project: str, reportHash: str,
  paths: strings, excludedPaths: strings, checks: list(check),
  rules: list(shape({ id: str, completed: count, skipped: count, errors: count, findings: count, checks: list(check) })),
  findings: list(shape({ number: count, id: str, summary: str, rule: str, severity: str, confidence: str, correction: str, locations: strings, evidence: strings, passes: strings })),
  criteria: list(shape({ id: str, intent: str, text: str, declared: str, assessment: v => v === 'unknown' || v === 'unmet', sourceHash: str })),
  metrics: list(shape({ path: str, metric: str, subject: str, status: str, value: optional(num), reason: optional(str), detail: str })),
  measured: count, passes: list(shape({ id: str, status: str, detail: str })),
  intents: list(shape({ id: str, title: str, status: str, sourceKind: str, sourceHash: str })),
  risk: shape({ rating: str, coverage: str, rationale: str, relationshipCoverage: str, limitations: strings }),
  inventoryHash: str, warnings: strings, generatedAt: str,
  reviewWork: optional(shape({ id: str, uid: str, status: str, subject: str, nativeReportHash: str, checklistItems: count,
    stale: bool, staleReasons: strings, currentState: str, currentMembership: str, alternatives: count })),
  exportKind: optional(v => ['native-report', 'stored-review-evidence', 'source-review-subject', 'source-review-detail'].includes(v as string)), reviewLookup: optional(v => v === 'none'),
  analysis: optional(sourceAnalysis),
  sourceReview: optional(shape({ change: str, sourceId: str, sourceUid: str, sourceStatus: str, sourceHash: str,
    stage: v => v === 'preview' || v === 'stored', reviewId: optional(str), reviewUid: optional(str), reviewStatus: optional(str), reviewSourceHash: optional(str),
    subjectRef: str, signature: v => v === 'verified' || v === 'not-verified',
    currentlyApplicable: optional(bool),
    attestation: optional(v => v === 'attested' || v === 'stale' || v === 'invalid' || v === 'missing'),
    criteria: list(shape({ id: str, text: str, anchors: strings })),
    cards: list(shape({ id: str, criterion: str, reference: str, resultHash: str, path: str, relevance: str,
      outcome: v => ['pending', 'met', 'unmet'].includes(v as string), rationale: str, evidence: str, result: str })),
    omissions: list(shape({ reference: str, reason: str })),
    analysis: optional(sourceAnalysis),
  })),
});
export function isReviewData(value: unknown): value is ReviewData {
  return shape({ type: v => v === 'review/data', scope: v => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v),
    revision: v => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v), snapshot: display,
    actions: shape({ openReview: bool, openIntent: optional(bool), chooseReview: bool, beginReview: optional(bool), inspectChange: optional(bool), openLocation: optional(bool), refreshAnalysis: optional(bool) }) })(value);
}
