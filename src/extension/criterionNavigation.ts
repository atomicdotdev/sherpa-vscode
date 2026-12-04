import * as path from 'node:path';
import { lstat, readFile, realpath } from 'node:fs/promises';
import * as vscode from 'vscode';
import { parseDocument } from 'yaml';
import { criterionId, criterionSourceUid, taskCriteria } from '../shared/criterionReference';

type Node = { type: string; name?: string; value?: string; attributes?: Record<string, string>; children?: Node[];
  position?: { start?: { offset?: number }; end?: { offset?: number } } };
type Index = { uid: string; criteria: string[]; tasks: { references: string[]; cards: { criterion: string; intent: string }[] }[] };
let parser: Promise<{ parse(source: string): unknown }> | undefined;
function unavailable(message: string): never { throw new Error(`Criterion link unavailable: ${message}`); }
/** Structured navigation index, not canonical lifting, evidence or approval. */
async function index(source: string): Promise<Index> {
  if (Buffer.byteLength(source) > 8 * 1024 * 1024) unavailable('intent document exceeds the navigation limit.');
  parser ??= Promise.all([import('unified'), import('remark-parse'), import('remark-directive'), import('remark-frontmatter')])
    .then(([{ unified }, parse, directive, frontmatter]) => unified().use(parse.default).use(frontmatter.default).use(directive.default));
  const root = (await parser).parse(source) as Node, yaml = root.children?.[0];
  if (yaml?.type !== 'yaml') return unavailable('the document is not an Atomic intent.');
  const metadata = parseDocument(yaml.value || '');
  if (metadata.errors.length || metadata.get('entry_type') !== 'intent') unavailable('the document is not an Atomic intent.');
  const uid = metadata.get('uid');
  if (typeof uid !== 'string' || !/^[0-9A-HJKMNP-TV-Z]{26}$/.test(uid)) unavailable('the intent has no canonical UID.');
  const result: Index = { uid, criteria: [], tasks: [] };
  const recognized = new Set(['why', 'task', 'acceptance-criterion', 'scope-in', 'scope-out', 'constraint']);
  const collect = (nodes: Node[]) => {
    for (const node of nodes) {
      if (node.type !== 'containerDirective' || !recognized.has(node.name || '')) continue;
      const from = node.position?.start?.offset, to = node.position?.end?.offset;
      if (from === undefined || to === undefined) continue;
      const header = source.slice(from, source.indexOf('\n', from) < 0 ? source.length : source.indexOf('\n', from));
      const closingFrom = source.lastIndexOf('\n', to - 1) + 1, closing = source.slice(closingFrom, to).trim(), opening = /^(:{3,})/.exec(header)?.[1];
      if (!opening || !/^:{3,}$/.test(closing) || closing.length < opening.length || closingFrom <= from) continue;
      if (node.name === 'acceptance-criterion') {
        const id = criterionId(node.attributes?.id); if (id) result.criteria.push(id);
      }
      if (node.name === 'task') {
        const references = taskCriteria(node.attributes || {}).map(criterionId).filter((v): v is string => !!v);
        const cards = (node.children || []).filter(n => n.type === 'leafDirective' && n.name === 'review-card').map(n => ({
          criterion: criterionId(n.attributes?.criterion) || '', intent: n.attributes?.intent || '',
        }));
        result.tasks.push({ references, cards });
      }
      collect(node.children || []);
    }
  };
  collect(root.children || []); return result;
}
export type CriterionDestination = { uri: vscode.Uri; criterion: string };
export async function resolveCriterionDestination(documentUri: vscode.Uri, source: string, reference: string,
  readOpenDocument: (uri: vscode.Uri) => string | undefined | Promise<string | undefined> = () => undefined): Promise<CriterionDestination> {
  const id = criterionId(reference);
  if (!id || documentUri.scheme !== 'file') unavailable('use a valid criterion reference in a local intent document.');
  const origin = await index(source);
  const declared = origin.tasks.filter(task => task.references.includes(id));
  if (!declared.length) unavailable('this criterion is not referenced by a task in the originating intent.');
  const local = origin.criteria.filter(value => value === id);
  if (local.length > 1) unavailable('the originating intent has duplicate criterion IDs.');
  if (local.length === 1) return { uri: documentUri.with({ fragment: '' }), criterion: id };
  const explicit = new Set(declared.flatMap(task => task.cards.filter(card => card.criterion === id)
    .map(card => card.intent.match(/^urn:atomic:intent:([0-9A-HJKMNP-TV-Z]{26})$/)?.[1]).filter((v): v is string => !!v)));
  const inferred = criterionSourceUid(id);
  if (explicit.size > 1 || explicit.size === 1 && inferred && !explicit.has(inferred)) unavailable('the source intent binding is ambiguous.');
  const targetUid = explicit.size ? [...explicit][0] : inferred;
  if (!targetUid) unavailable('the original source intent cannot be resolved from this reference.');
  const canonicalOrigin = await realpath(documentUri.fsPath);
  const originDirectory = path.dirname(canonicalOrigin), intentsRoot = path.dirname(originDirectory), vaultRoot = path.dirname(intentsRoot);
  if (path.basename(canonicalOrigin) !== 'intent.md' || path.basename(originDirectory) !== origin.uid || path.basename(intentsRoot) !== 'intents' || path.basename(vaultRoot) !== '.vault') {
    unavailable('cross-intent links require an existing canonical vault intent document.');
  }
  const candidate = path.join(intentsRoot, targetUid, 'intent.md');
  const stat = await lstat(candidate).catch(() => undefined);
  if (!stat?.isFile() || stat.isSymbolicLink() || stat.size > 8 * 1024 * 1024) unavailable('the source intent has no safe existing document. No file was created.');
  const [canonicalRoot, canonicalTarget] = await Promise.all([realpath(intentsRoot), realpath(candidate)]);
  if (canonicalTarget !== path.join(canonicalRoot, targetUid, 'intent.md')) unavailable('the source intent path escapes its canonical vault location.');
  const uri = vscode.Uri.file(canonicalTarget);
  let current = await readOpenDocument(uri);
  if (current === undefined) for (const document of vscode.workspace.textDocuments || []) {
    if (document.uri.scheme === 'file' && await realpath(document.uri.fsPath).catch(() => undefined) === canonicalTarget) { current = document.getText(); break; }
  }
  const target = await index(current ?? new TextDecoder('utf-8', { fatal: true }).decode(await readFile(canonicalTarget)));
  if (target.uid !== targetUid) unavailable('the target document identity does not match the source intent UID.');
  const matches = target.criteria.filter(value => value === id);
  if (matches.length !== 1) unavailable(matches.length ? 'the source intent has duplicate criterion IDs.' : 'the original criterion is no longer present in the source intent.');
  return { uri, criterion: id };
}
