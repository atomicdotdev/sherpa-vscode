import type { ChangeEvidence, ExplorerEvent, ExplorerState, EvidenceSelection, EvidenceNode, ProvenanceEvidence, GraphInteractionRequest } from '../../src/shared/atomicEvidence';
import { readAtomicWhy } from './helpers/atomicIntentDocument';
import { formatRecordedCost, formatTokens, summarizeRecordedUsage } from './recordedUsage';
import { displayChangeHash } from '../../src/shared/atomicHash';
import { mountBlastRadius } from './blastRadius';
import { plural } from './blastRadiusModel';
import { intentReferences } from '../../src/shared/changeIntentContext';
import { activityGroups, isVaultPath, recordedActivityCount, recordedRequest } from './changeNarrative';

/** A change-local provenance dashboard. Native tree navigation owns selection. */
export function mountAtomicGraph(root: HTMLElement, send: (message: unknown) => void): { receive(event: ExplorerEvent): void; dispose(): void } {
  const doc = root.ownerDocument;
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string) => {
    const item = doc.createElement(tag); if (text !== undefined) item.textContent = text; if (className) item.className = className; return item;
  };
  let state: ExplorerState | undefined, selected: ChangeEvidence | undefined, interactive = false;
  let blast: ReturnType<typeof mountBlastRadius> | undefined;
  let interactionRevision: number | undefined;
  function interactionUsed(interaction: GraphInteractionRequest['interaction']) {
    if (interactionRevision === undefined || !Number.isSafeInteger(interactionRevision) || interactionRevision < 1) return;
    const message: GraphInteractionRequest = { action: 'graphInteraction', interaction, revision: interactionRevision };
    send(message);
  }
  const header = el('header', undefined, 'overview-toolbar');
  const heading = el('span', 'Atomic', 'command-heading');
  const headerActions = el('div', undefined, 'change-header-actions');
  const status = el('p', 'Select a change hash beneath a view in the left pane.', 'overview-status'); status.setAttribute('role', 'status');
  const main = el('main', undefined, 'view-overview');
  function button(label: string, run: () => void, className?: string) {
    const owner = state, change = selected;
    const item = el('button', label, className); item.type = 'button'; item.addEventListener('click', () => {
      if (label === 'Refresh' || interactive && state === owner && selected === change) run();
    }); return item;
  }
  function resetActions() { headerActions.replaceChildren(button('Refresh', () => send({ action: 'refresh' }), 'toolbar-button')); }
  resetActions(); header.append(heading, headerActions);
  root.replaceChildren(header, status, main);
  function line(parent: HTMLElement, text: string, className = '') { parent.append(el('p', text, `native-line ${className}`)); }
  function fact(parent: HTMLElement, label: string, value: string, className = '') {
    const row = el('dl', undefined, `native-fact ${className}`); row.append(el('dt', `${label}: `), el('dd', value)); parent.append(row);
  }
  function section(parent: HTMLElement, title: string, className = '') {
    const item = el('section', undefined, `native-section ${className}`);
    const h2 = el('h2', title);
    item.append(h2); parent.append(item); return item;
  }
  function empty(message: string) { blast?.dispose(); blast = undefined; status.hidden = false; main.replaceChildren(el('p', message, 'native-line muted')); }
  function fileLink(change: ChangeEvidence, path: string): HTMLElement {
    const link = change.diffPaths?.includes(path) ? button(path, () => send({ action: 'openDiff', id: change.id, path })) : el('span', path);
    link.className = 'impact-path';
    link.title = change.diffPaths?.includes(path) ? 'Open recorded before/after diff in VS Code' : 'No reconstructable text diff available (directory, binary, oversized or missing revision).';
    if (link.tagName === 'BUTTON') link.setAttribute('aria-label', `Open diff for ${path}`);
    return link;
  }
  function fileRow(change: ChangeEvidence, symbol: string | undefined, path: string, info?: string): HTMLElement {
    const row = el('p', undefined, 'native-line native-indent file-summary');
    row.dataset.kind = symbol?.startsWith('📁') ? 'directory' : 'file';
    if (symbol !== undefined) { const mark = el('span', `${symbol} `, 'file-symbol'); mark.dataset.symbol = symbol; row.append(mark); }
    row.append(fileLink(change, path));
    if (info !== undefined) row.append(doc.createTextNode(' '), el('span', info, 'file-info muted'));
    return row;
  }
  function renderHeading(change: ChangeEvidence) {
    const short = el('code', displayChangeHash(change.id).slice(0, 12), 'hash-short');
    short.title = displayChangeHash(change.id);
    const date = change.recordedAt ? new Date(change.recordedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short',
      year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC' : 'Date not recorded';
    heading.replaceChildren(el('strong', state?.view || 'Atomic', 'view-name'), el('span', '›', 'breadcrumb-separator'),
      el('span', 'change'), short, el('span', `${date} · ${change.authors.join(', ') || 'Author not recorded'}`, 'change-header-meta'));
  }
  function renderFacts(report: HTMLElement, change: ChangeEvidence) {
    fact(report, 'Author', change.authors.join(', ') || 'Not recorded');
    fact(report, 'Date', change.recordedAt ? change.recordedAt.replace('T', ' ').replace(/\.\d{3}Z$/, ' UTC') : 'Not returned by native runtime', change.recordedAt ? '' : 'muted');
    const intentContext = change.intentContext;
    const typedContext = intentContext && intentContext.status !== 'unavailable' ? intentContext : undefined;
    const legacyPlans = intentContext ? [] : [...new Set(change.provenance.flatMap((ledger) => ledger.planId ? [ledger.planId] : []))];
    const planId = typedContext ? typedContext.planId : legacyPlans.length === 1 ? legacyPlans[0] : undefined;
    fact(report, 'Plan ID', planId || (typedContext?.status === 'ambiguous' || !typedContext && legacyPlans.length > 1 ? 'Ambiguous — see recorded references'
      : intentContext?.status === 'unavailable' ? 'Unavailable — native context could not be interpreted'
      : typedContext?.status === 'partial' ? 'Unresolved — lookup incomplete' : 'Not recorded in returned data'), planId ? 'change-plan-id' : 'change-plan-id muted');
    const source = typedContext?.plans.find((binding) => binding.planId === planId);
    if (source?.intent?.title) fact(report, 'Intent', `${source.intent.title} · current vault title`, 'change-intent-title');
    if (source) fact(report, 'Plan source', `${source.source === 'provenance_graph' ? 'Recorded provenance graph' : 'Recorded session turn'}${source.turnNumber != null ? ` ${source.turnNumber} (zero-based)` : ''}`, 'muted');
    if (typedContext?.status === 'partial') fact(report, 'Plan lookup', 'Partial — see plan/intent notes for coverage', 'muted');
    const associated = typedContext?.associatedIntents || [];
    if (associated.length) fact(report, 'Associated intent', `${associated.slice(0, 3).map((item) => item.intent?.id || `${item.path} (identity unavailable)`).join(', ')}${associated.length > 3 ? ` (+${associated.length - 3} more)` : ''} · intent document changed`, 'change-intent-associations');
    return { intentContext, typedContext, legacyPlans, planId };
  }
  function renderMessage(report: HTMLElement, message: string) {
    const [subject, ...rest] = message.split(/\r?\n/);
    const block = el('p', undefined, 'change-message');
    block.append(el('span', subject, 'change-subject'));
    if (rest.length) block.append(doc.createTextNode(`\n${rest.join('\n')}`));
    report.append(block);
  }
  function renderFiles(report: HTMLElement, change: ChangeEvidence) {
    const files = section(report, 'What changed', 'change-files');
    const graph = change.metadata?.graphSummary;
    const rows = el('div', undefined, 'changed-file-list');
    const nativeFiles = graph?.files || (change.affectedPaths || []).map((path) => ({ path, symbol: undefined, info: undefined }));
    const filters = el('div', undefined, 'file-filters'); filters.setAttribute('role', 'group'); filters.setAttribute('aria-label', 'Filter changed paths');
    const controls: HTMLButtonElement[] = [];
    const show = (filter: 'all' | 'code' | 'vault') => {
      rows.replaceChildren();
      const visible = nativeFiles.filter((file) => filter === 'all' || (filter === 'vault') === isVaultPath(file.path));
      for (const file of visible) rows.append(fileRow(change, file.symbol, file.path, file.info));
      if (!visible.length) line(rows, 'No returned paths in this group.', 'muted');
      controls.forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.filter === filter)));
    };
    for (const [key, label] of [['all', 'All'], ['code', 'Code & other'], ['vault', 'Vault']] as const) {
      const count = nativeFiles.filter((file) => key === 'all' || (key === 'vault') === isVaultPath(file.path)).length;
      const control = button(`${label} · ${count}`, () => show(key), 'file-filter'); control.dataset.filter = key;
      controls.push(control); filters.append(control);
    }
    files.append(filters);
    if (graph) {
      line(files, `Graph: +${graph.verticesAdded} vertices, ~${graph.edgesChanged} edges, ${graph.contentBytes} bytes`, 'graph-summary');
      const header = el('p', `Files changed: ${graph.filesChanged}`, 'native-line'); files.append(header);
      const directories = graph.files.filter((file) => file.symbol.startsWith('📁')).length;
      if (directories) header.append(el('span', ` (${plural(graph.files.length - directories, 'file')} · ${plural(directories, 'directory', 'directories')})`, 'file-kinds muted'));
    } else {
      line(files, 'Graph summary unavailable. Use a compatible Atomic runtime and nodeatomic consumer.', 'muted');
      line(files, 'Affected paths (native graph counts unavailable):', 'muted');
    }
    files.append(rows); show('all');
  }
  function renderUsage(report: HTMLElement, change: ChangeEvidence) {
    const attestation = section(report, 'Who wrote it, and what it cost', 'draft-metrics dashboard-card usage-card');
    const usage = summarizeRecordedUsage([change]);
    const cost = el('p', undefined, 'usage-total');
    cost.append(el('strong', usage.costMicroUsd != null ? formatRecordedCost(usage.costMicroUsd) : 'Not recorded', 'usage-cost'));
    cost.append(el('span', usage.costMicroUsd != null ? (usage.costMissing || usage.partial ? 'USD · recorded subtotal' : 'USD · recorded cost') : 'No cost estimate substituted', 'muted'));
    attestation.append(cost);
    const count = recordedActivityCount(change);
    const fileCount = change.metadata?.graphSummary?.filesChanged;
    const fileScope = fileCount != null ? `${fileCount} ${fileCount === '1' ? 'file' : 'files'} (native count)`
      : change.affectedPaths ? plural(change.affectedPaths.length, 'returned path') : 'Paths unavailable';
    line(attestation, `${fileScope} · ${count == null ? 'Ledger unavailable' : plural(count, 'recorded activity', 'recorded activities')}`, 'usage-scope muted');
    for (const record of change.metadata?.usage || []) {
      const detail = el('div', undefined, 'native-indent recorded-usage'); attestation.append(detail);
      fact(detail, 'Vendor', record.vendor, 'native-value'); fact(detail, 'Model', record.model, 'native-value');
      fact(detail, 'Tool', record.tool, 'native-value');
      if (record.modelVersion) fact(detail, 'Version', record.modelVersion, 'native-value');
      fact(detail, 'Session', record.sessionId || 'Not recorded', 'muted');
      if (record.requestId) fact(detail, 'Request ID', record.requestId, 'muted');
    }
    const totals = el('div', undefined, 'native-indent'); attestation.append(totals);
    fact(totals, 'Tokens', usage.totals ? `${formatTokens(usage.totals.input)} / ${formatTokens(usage.totals.output)} (input / output)` : 'Not available', usage.totals ? 'native-value' : 'muted');
    if (usage.totals) fact(totals, 'Cache', `${formatTokens(usage.totals.cacheRead)} / ${formatTokens(usage.totals.cacheWrite)} / ${formatTokens(usage.totals.reasoning)} / ${formatTokens(usage.totals.total)} (read / write / reasoning / total)`, 'native-value');
    line(attestation, 'Recorded attribution and usage, not independent proof of who authored the code.', 'usage-disclaimer muted');
    return usage;
  }
  /** One ledger entry on a quiet timeline: marker | kind | label | tool + duration, then the detail under the label. */
  function activityRow(node: EvidenceNode): HTMLElement {
    const row = el('div', undefined, 'activity-row'); row.dataset.nodeId = node.id; row.dataset.kind = node.kind;
    const mark = el('span', undefined, 'activity-mark'); mark.setAttribute('aria-hidden', 'true');
    const summary = el('p', undefined, 'activity-summary');
    summary.append(el('span', node.kind, 'activity-kind'), el('span', ' » ', 'activity-sep muted'), el('span', node.label, 'activity-label'));
    const meta = el('span', undefined, 'activity-meta');
    if (node.toolName) meta.append(el('span', ` [${node.toolName}]`, 'muted'));
    if (node.durationMs != null) meta.append(el('span', ` ${node.durationMs} ms`, 'activity-duration'));
    if (meta.childElementCount) summary.append(meta);
    row.append(mark, summary);
    const detail = node.detail ? actionDetail(node.detail, node.toolName) : '';
    // A command that merely repeats the label is shown once, as the label with a prompt.
    if (detail === `$ ${node.label}`) row.dataset.command = 'true';
    else if (detail) row.append(el('pre', detail, 'activity-detail'));
    return row;
  }
  function ledgerNodeMetadata(node: EvidenceNode, ledger: ProvenanceEvidence): HTMLElement | undefined {
    const edges = ledger.edges.filter((edge) => edge.from === node.id || edge.to === node.id);
    if (!edges.length && node.durationMs == null) return undefined;
    const extra = el('div', undefined, 'ledger-node-meta');
    extra.append(el('p', `${node.id} · ${node.kind} » ${node.label}`, 'ledger-node-title muted'));
    if (node.durationMs != null) fact(extra, 'Duration', `${node.durationMs} ms`);
    if (edges.length) fact(extra, 'Recorded relationships', edges.map((edge) => `${edge.from} — ${edge.label} → ${edge.to}`).join('\n'));
    if (node.detail) extra.append(el('pre', node.detail, 'ledger-node-raw'));
    return extra;
  }
  function renderLedger(report: HTMLElement, change: ChangeEvidence) {
    const log = section(report, 'Change Ledger', 'provenance-log');
    for (const ledger of change.provenance) {
      if (!ledger.available) { line(log, ledger.reason || 'Ledger unavailable.', 'muted'); continue; }
      const info = el('div', undefined, 'native-indent ledger-facts'); log.append(info);
      fact(info, 'Session', ledger.session || 'Not recorded', 'native-value');
      fact(info, 'Agent', ledger.agent || 'Not recorded', 'native-value');
      fact(info, 'Plan ID', ledger.planId || 'Not recorded in this ledger', ledger.planId ? '' : 'muted');
      fact(info, 'Nodes', `${ledger.nodes.length}  Edges: ${ledger.edges.length}`);
      const actions = el('div', undefined, 'ledger-actions'); log.append(actions);
      const metadata = el('details', undefined, 'native-supplement ledger-metadata');
      metadata.append(el('summary', 'Recorded ledger metadata'));
      // Once opened, the raw ledger keeps its own order, kind names and inline
      // details. Dashboard groupings never reorder or replace this evidence.
      for (const node of ledger.nodes) {
        actions.append(activityRow(node));
        const extra = ledgerNodeMetadata(node, ledger);
        if (extra) metadata.append(extra);
      }
      if (ledger.raw) {
        const raw = el('details', undefined, 'raw-provenance'); raw.append(el('summary', 'Exact recorded ledger JSON'));
        raw.append(el('pre', ledger.raw, 'ledger-node-raw')); metadata.append(raw);
      }
      if (metadata.childElementCount > 1) log.append(metadata);
    }
    if (!change.provenance.length) line(log, 'No recorded ledger returned.', 'muted');
  }
  function renderStory(parent: HTMLElement, change: ChangeEvidence, planId?: string) {
    const story = section(parent, 'Recorded request', 'dashboard-card request-card');
    const { primary, count } = recordedRequest(change);
    story.querySelector('h2')!.textContent = primary ? 'Request recorded in the ledger' : 'Change message · request unavailable';
    const title = el('h1', primary?.node.label || change.message.split(/\r?\n/)[0], 'request-title'); story.append(title);
    if (primary) line(story, count > 1 ? `${count} recorded goals returned. Showing the first; all remain in the raw ledger.` : 'Recorded goal text, not a reconstructed prompt.', 'muted request-source');
    if (primary?.session) line(story, `Session ${primary.session}`, 'request-session muted');
    if (primary) {
      const label = el('p', 'Recorded change message', 'message-label muted'); story.append(label);
      renderMessage(story, change.message);
    } else if (change.message.includes('\n')) renderMessage(story, change.message);
    const chain = el('ol', undefined, 'provenance-chain'); chain.setAttribute('aria-label', 'Evidence from request to change');
    const agent = [...new Set(change.provenance.filter((ledger) => ledger.available).flatMap((ledger) => ledger.agent ? [ledger.agent] : []))];
    const items = [
      ['Request', primary ? 'Recorded goal' : 'Not returned', Boolean(primary)],
      ['Intent', planId || 'No single governor recorded', Boolean(planId)],
      ['Agent run', agent.join(', ') || 'Not recorded', Boolean(agent.length)],
      ['Change', displayChangeHash(change.id).slice(0, 10), true],
      ['Signature', change.signature.startsWith('Signature present') ? 'Present · not verified' : 'No signature reported', false],
    ] as const;
    for (const [label, value, present] of items) {
      const step = el('li', undefined, present ? 'chain-step is-recorded' : 'chain-step');
      const mark = el('span', undefined, 'chain-mark'); mark.setAttribute('aria-hidden', 'true');
      step.append(mark, el('strong', label), el('span', value, 'chain-value')); chain.append(step);
    }
    story.append(chain);
    line(story, 'Evidence links are not validation or approval. Signature verification is shown separately.', 'chain-note muted');
  }
  function renderJourney(parent: HTMLElement, change: ChangeEvidence) {
    const journey = section(parent, 'How the agent got there', 'dashboard-card journey-card');
    line(journey, 'Display groups follow consecutive recorded kinds, not inferred phases. Steps are ledger positions.', 'journey-note muted');
    const groups = activityGroups(change);
    for (const group of groups) {
      const disclosure = el('details', undefined, 'journey-group'); disclosure.dataset.kind = group.kind;
      disclosure.open = group.kind === 'verification';
      const summary = el('summary');
      summary.title = `Recorded kind: ${group.kind}. Consecutive ledger entries, not an inferred phase.`;
      summary.append(el('strong', group.label), el('span', group.nodes[0].label, 'journey-preview muted'), el('span', String(group.nodes.length), 'journey-count muted'));
      disclosure.append(summary);
      if (change.provenance.filter((ledger) => ledger.available).length > 1) line(disclosure, `Ledger ${group.ledger + 1} · ${group.session || 'Session not recorded'}`, 'muted journey-ledger');
      group.nodes.forEach((node, index) => {
        const row = el('div', undefined, 'journey-event'); row.dataset.nodeId = node.id;
        row.append(el('span', String(group.start + index), 'journey-step muted'), el('span', node.label, 'journey-label'));
        if (node.durationMs != null) row.append(el('span', `${node.durationMs} ms`, 'journey-duration muted'));
        if (node.toolName) row.append(el('span', node.toolName, 'journey-tool muted'));
        if (node.detail) row.append(el('pre', actionDetail(node.detail, node.toolName), 'journey-detail'));
        disclosure.append(row);
      });
      journey.append(disclosure);
    }
    if (!groups.length) line(journey, 'No supported activity ledger returned. No agent phases inferred.', 'muted');
    const decisions = change.provenance.filter((ledger) => ledger.available).flatMap((ledger) =>
      ledger.nodes.map((node, index) => ({ node, step: index + 1 })).filter(({ node }) => node.kind === 'decision'));
    const decision = decisions.at(-1);
    if (decision) {
      const quote = el('blockquote', undefined, 'recorded-decision');
      quote.append(el('p', `Recorded decision · ledger step ${decision.step}`, 'decision-label'), el('p', decision.node.label));
      if (decision.node.detail) quote.append(el('pre', actionDetail(decision.node.detail), 'decision-detail'));
      journey.append(quote);
    }
  }
  function renderTrust(parent: HTMLElement, change: ChangeEvidence, context: ReturnType<typeof renderFacts>) {
    const trust = section(parent, 'Can I trust it?', 'dashboard-card trust-card');
    const stateLabel = el('p', 'Recorded evidence · verification incomplete', 'trust-state'); trust.append(stateLabel);
    const item = (title: string, detail: string, tone: string) => {
      const row = el('div', undefined, `trust-item ${tone}`); row.append(el('strong', title), el('p', detail)); trust.append(row);
    };
    item(context.planId ? 'Governing intent recorded' : 'No single governing intent', context.planId || 'See recorded references and associations below.', context.planId ? 'recorded' : 'unknown');
    item('Signature', change.signature, 'unverified');
    item('SHACL validation', 'Not run by this query. Recorded verification commands are not independent conformance results.', 'unknown');
    item('Signer trust', 'Unknown · not established by this view.', 'unknown');
    const actions = el('div', undefined, 'trust-actions');
    for (const reference of intentReferences(change)) {
      const intent = state?.draft?.intents.find((entry) => entry.id === reference.id);
      if (intent?.canOpenSource) {
        const open = button('Open linked intent', () => send({ action: 'openIntent', id: reference.id }));
        open.setAttribute('aria-label', `Open linked intent ${reference.id}`); open.title = reference.id; actions.append(open);
      }
      if (intent) {
        const inspect = button('Inspect stored attestation', () => send({ action: 'intent', id: reference.id }));
        inspect.setAttribute('aria-label', `Inspect stored attestation for ${reference.id}`); inspect.title = reference.id; actions.append(inspect);
      }
    }
    if (actions.childElementCount) trust.append(actions);
    return trust;
  }
  function renderNotes(report: HTMLElement, change: ChangeEvidence, context: ReturnType<typeof renderFacts>, usage: ReturnType<typeof summarizeRecordedUsage>) {
    const { intentContext, typedContext, legacyPlans, planId } = context;
    // Editor-only affordances stay secondary to the native report.
    const supplement = el('details', undefined, 'native-supplement'); supplement.append(el('summary', 'Plan, intent & verification notes')); report.append(supplement);
    const intentSection = section(supplement, 'Plan & intent', 'linked-intent');
    const ambiguous = typedContext?.status === 'ambiguous' || !typedContext && legacyPlans.length > 1;
    line(intentSection, ambiguous ? 'Multiple recorded governing plan references were returned; no single plan was selected.'
      : intentContext?.status === 'unavailable' ? 'Native plan-resolution data is unsupported or does not match this change. No governing identity was inferred.'
      : typedContext?.status === 'partial' ? 'Plan/intent lookup is incomplete. Known recorded declarations and associations are shown below.'
      : typedContext?.status === 'missing' ? 'No governing plan_id was found in the returned change/turn records. Intent-document associations are separate from governing declarations.'
      : planId ? 'A governing plan_id is recorded. Its presence is not a validation or signature result.'
      : 'Native plan-resolution metadata is unavailable, and no plan_id is present in the returned ledgers. This is not a validation failure.',
      ambiguous ? 'notice intent-link-ambiguous' : 'intent-link-status');
    for (const binding of typedContext?.plans || []) {
      fact(intentSection, 'Recorded plan_id', binding.planId);
      fact(intentSection, 'Recorded source', `${binding.source} · session ${binding.sessionId}${binding.turnNumber != null ? ` · turn ${binding.turnNumber} (zero-based)` : ''}`, 'muted');
      fact(intentSection, 'Provenance', displayChangeHash(binding.provenanceHash), 'muted');
    }
    for (const reference of intentReferences(change)) {
      const { id } = reference;
      const intent = state?.draft?.intents.find((item) => item.id === id);
      intentSection.append(el('h3', intent?.title || reference.identity?.title || id)); fact(intentSection, 'Intent', id);
      if (reference.identity?.uid) fact(intentSection, 'Intent UID', reference.identity.uid, 'muted');
      fact(intentSection, 'Relationship', [reference.governing ? 'Recorded governing plan reference' : '', reference.edited ? 'Intent document changed by this change (not itself a governing declaration)' : ''].filter(Boolean).join('; '));
      for (const association of typedContext?.associatedIntents.filter((item) => item.intent?.id === id) || []) {
        fact(intentSection, 'Intent document', association.path, 'muted');
        if (association.commitmentNodeIds.length) fact(intentSection, 'Causal edit evidence', `${association.commitmentNodeIds.join(', ')} — committed_via → ${association.patchNodeIds.join(', ')}`, 'muted');
      }
      let why = ''; try { if (intent?.body) why = readAtomicWhy(intent.body); } catch { /* Never infer rationale. */ }
      line(intentSection, why || 'Intent rationale unavailable.', 'intent-why');
      if (intent?.notice) line(intentSection, intent.notice, 'notice');
      const links = el('p', undefined, 'native-line supplement-actions');
      if (intent?.canOpenSource) links.append(button('Open linked intent', () => send({ action: 'openIntent', id })), doc.createTextNode('  '));
      if (intent) links.append(button('Inspect stored attestation', () => send({ action: 'intent', id })));
      if (links.childElementCount) intentSection.append(links);
    }
    for (const association of typedContext?.associatedIntents.filter((item) => !item.intent) || []) fact(intentSection, 'Associated document', `${association.path} (current intent identity unavailable)`);
    if (intentContext) {
      line(intentSection, intentContext.context, 'muted');
      intentContext.warnings.forEach((warning) => line(intentSection, warning, 'notice'));
    }
    const notes = section(supplement, 'Verification notes');
    line(notes, 'SHACL validation: not run by this query. Repository-wide 1:1 uniqueness: not checked. Missing metadata is not a validation failure.', 'muted shacl-status');
    fact(notes, 'Signature', change.signature);
    line(notes, change.provenanceNotice, 'muted');
    usage.warnings.forEach((warning) => line(notes, warning, 'notice'));
  }
  function renderChange(change: ChangeEvidence) {
    blast?.dispose(); main.replaceChildren(); status.hidden = true;
    const owner = state;
    renderHeading(change);
    const report = el('article', undefined, 'change-detail'); main.append(report);
    const facts = el('details', undefined, 'native-supplement change-record-facts'); facts.append(el('summary', 'Recorded change identity & dependencies'));
    line(facts, displayChangeHash(change.id), 'muted change-hash');
    const context = renderFacts(facts, change);
    line(facts, `Dependencies: ${change.dependencies.length}`);
    for (const hash of change.dependencies) line(facts, displayChangeHash(hash), 'dependency-hash');
    const top = el('div', undefined, 'change-top-grid'); report.append(top);
    renderStory(top, change, context.planId);
    const usage = renderUsage(top, change);
    const grid = el('div', undefined, 'change-evidence-grid'); report.append(grid);
    renderJourney(grid, change);
    const changed = el('div', undefined, 'dashboard-card changed-card'); grid.append(changed);
    renderFiles(changed, change);
    blast = mountBlastRadius(changed, change, () => interactive && state === owner && selected === change,
      (path) => send({ action: 'openDiff', id: change.id, path }), interactionUsed);
    const trust = renderTrust(grid, change, context); trust.append(facts);
    renderNotes(trust, change, context, usage);
    const raw = el('details', undefined, 'raw-ledger native-supplement'); raw.append(el('summary', 'Raw ledger · all recorded activities & relationships'));
    report.append(raw); renderLedger(raw, change);
    const rawButton = button('Raw ledger', () => { raw.open = !raw.open; if (raw.open) raw.scrollIntoView?.({ block: 'start' }); }, 'toolbar-button');
    rawButton.setAttribute('aria-expanded', 'false'); raw.addEventListener('toggle', () => rawButton.setAttribute('aria-expanded', String(raw.open)));
    const graphButton = button('Open change graph', () => {
      const toggle = changed.querySelector<HTMLButtonElement>('.blast-graph-toggle');
      if (toggle?.getAttribute('aria-expanded') !== 'true') toggle?.click();
      changed.querySelector('.blast-graph')?.scrollIntoView?.({ block: 'start' });
    }, 'toolbar-button primary-action');
    headerActions.replaceChildren(rawButton, graphButton, button('Refresh', () => send({ action: 'refresh' }), 'toolbar-button refresh-action'));
  }
  function renderAttestation(selection: Extract<EvidenceSelection, { kind: 'intent' }>) {
    main.querySelector('.stored-attestation')?.remove();
    const item = section(main, 'Stored intent attestation', 'stored-attestation');
    fact(item, 'Intent', selection.id); fact(item, 'Historical signature', selection.signature);
    fact(item, 'Stored-source freshness', selection.source); fact(item, 'Signer', selection.signer);
    fact(item, 'Signer trust', selection.trust); fact(item, 'Current editor buffer', selection.buffer);
    if (selection.reason) fact(item, 'Backend explanation', selection.reason);
    if (selection.canOpenSigned) item.append(button('Open exact stored signed document (read-only)', () => send({ action: 'openSigned' })));
  }
  return {
    dispose() { blast?.dispose(); interactive = false; state = undefined; selected = undefined; },
    receive(event) {
      interactionRevision = event.interactionRevision;
      if (event.type === 'state') {
        state = event.state; selected = undefined; interactive = true; main.inert = false;
        resetActions(); heading.replaceChildren(el('strong', state.view, 'view-name'), el('span', ' · no change selected', 'muted'));
        status.textContent = `Inspecting only · working copy: ${state.workingCopyView}`;
        empty('Expand this view in the left pane, then select a change hash.');
      } else if (event.type === 'selection') {
        if (!state) return;
        interactive = true; main.inert = false;
        if (event.selection.kind === 'change') { selected = event.selection; renderChange(selected); }
        else renderAttestation(event.selection);
      } else if (event.type === 'busy') {
        interactive = false; main.inert = true; status.hidden = false; status.textContent = event.label;
        if (event.label !== 'Reading stored attestation…') { selected = undefined; empty(event.label); }
      } else {
        interactive = false; selected = undefined; main.inert = false;
        resetActions();
        const message = event.type === 'invalidated' ? 'Repository state changed. Select the change again or refresh.' : event.message;
        status.textContent = message; empty(message);
      }
    }
  };
}

/** Display the native command/path preview when recognized, otherwise preserve text. */
function actionDetail(detail: string, tool?: string): string {
  try {
    const value: unknown = JSON.parse(detail);
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const record = value as Record<string, unknown>;
      if (typeof record.command === 'string') return `$ ${record.command}`;
      if (typeof record.path === 'string') return `${tool === 'edit' ? 'edit: ' : ''}${record.path}`;
      const files = record.files;
      if (Array.isArray(files) && files.length && files.every((file) => typeof file === 'string')) return files.join('\n');
    }
  } catch { /* Plain-text details are already display-ready. */ }
  return detail;
}
