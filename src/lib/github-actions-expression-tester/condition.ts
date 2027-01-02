/**
 * What GitHub does with a whole `if:` value before any step runs.
 *
 *  - A condition its parser does not accept makes the whole workflow invalid:
 *    the run fails at once and no job starts ({@link conditionRefusal}).
 *  - A condition without a call of success(), always(), cancelled() or failure()
 *    is evaluated as `success() && (…)` ({@link callsStatusFunction}).
 *
 * Both look at the parsed expression, never at the text: 'success()' inside a
 * string is not a call. Pure, and never throws.
 */
import { parse, type Expr, type ParseResult } from './expr-parser';
import { isKnownContext } from './expr-eval';
import { isKnownFunction } from './functions';
import { SPAN_RE } from './if-footgun';

const STATUS_FUNCTIONS = new Set(['success', 'always', 'cancelled', 'failure']);

/** YAML reads `if: True` as a boolean before any expression is parsed. */
export function isYamlBoolean(raw: string): boolean {
  return /^(?:true|false)$/i.test(raw.trim());
}

/** The expressions in an `if:` value: each ${{ }} span, or else the whole text. */
function bodies(raw: string): string[] {
  const text = raw.trim();
  const spans = [...text.matchAll(SPAN_RE)].map((m) => m[1].trim());
  return spans.length > 0 ? spans : [text];
}

function children(node: Expr): Expr[] {
  switch (node.t) {
    case 'prop':
    case 'filter':
      return [node.obj];
    case 'index':
      return [node.obj, node.index];
    case 'call':
      return node.args;
    case 'not':
      return [node.arg];
    case 'logic':
    case 'eq':
    case 'cmp':
      return [node.left, node.right];
    default:
      return [];
  }
}

/** The first node, in reading order, that `test` accepts. */
function find(node: Expr, test: (n: Expr) => boolean): Expr | undefined {
  if (test(node)) return node;
  for (const child of children(node)) {
    const hit = find(child, test);
    if (hit) return hit;
  }
  return undefined;
}

function syntaxMessage(at: ParseResult['at']): string {
  if (!at || at.kind === 'eof') return 'The expression ends too early.';
  const character = at.from + 1;
  if (at.unterminated) return `The text that starts at character ${character} has no closing single quote.`;
  if (at.text === '"') {
    return `Use single quotes: GitHub expressions do not accept ". Problem at character ${character}.`;
  }
  if (/^[‘’“”]$/.test(at.text)) return `Use straight single quotes ('). Problem at character ${character}.`;
  const compare = at.text === '=' ? ' To compare two values, write ==.' : '';
  return `Unexpected "${at.text}" at character ${character}.${compare}`;
}

/** Why GitHub refuses this `if:` value, or undefined when it accepts it. */
export function conditionRefusal(raw: string): string | undefined {
  if (raw.trim() === '' || isYamlBoolean(raw)) return undefined;
  for (const body of bodies(raw)) {
    const { ast, error, at } = parse(body);
    if (error) return syntaxMessage(at);
    const unknown = find(
      ast,
      (n) => (n.t === 'ctx' && !isKnownContext(n.name)) || (n.t === 'call' && !isKnownFunction(n.name)),
    );
    if (unknown && 'name' in unknown) {
      return `GitHub does not know "${unknown.name}". To write text, put it in single quotes.`;
    }
  }
  return undefined;
}

/** Does the condition itself call one of the four status functions? */
export function callsStatusFunction(raw: string): boolean {
  return bodies(raw).some(
    (body) => find(parse(body).ast, (n) => n.t === 'call' && STATUS_FUNCTIONS.has(n.name.toLowerCase())) !== undefined,
  );
}
