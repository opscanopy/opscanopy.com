/**
 * The #1 GitHub Actions footgun (actions/runner#1173).
 *
 * GitHub treats an `if:` value as an expression. The runner ONLY evaluates the
 * parts inside `${{ }}`; any operator/literal text OUTSIDE the delimiters is left
 * as literal text after substitution. Because a non-empty string is always
 * truthy, a condition like:
 *
 *     if: ${{ github.event_name }} == 'push'
 *
 * substitutes `${{ github.event_name }}` to e.g. `push`, leaving the literal
 * string `push == 'push'` — which, as a whole non-empty string, is ALWAYS TRUE.
 * The fix is to wrap the WHOLE condition in one `${{ … }}`:
 *
 *     if: ${{ github.event_name == 'push' }}
 *
 * This module detects that shape, text outside `${{ }}`, and returns a warning the
 * island surfaces prominently. Text with no `${{ }}` at all is another matter:
 * GitHub reads it as an expression and refuses it when it is none (condition.ts).
 */
import type { ExprWarning } from './types';

/** One ${{ }} span. A `}}` inside a single-quoted literal does not close it
 *  (`''` escapes fall out of the alternation: two adjacent literals). A `'`
 *  with no closing quote after it is an ordinary character, so an unterminated
 *  literal still forms a span and reaches the parser's error. */
export const SPAN_RE = /\$\{\{((?:'[^']*'|'(?![^']*')|[^'])*?)\}\}/g;

/** Analyse a full `if:` value. Returns a warning when the footgun is present. */
export function analyzeIfCondition(raw: string): ExprWarning | null {
  const text = raw.trim();
  if (text === '') return null;

  const spans = [...text.matchAll(SPAN_RE)];

  // No ${{ }} at all: the whole text is one expression, valid or refused.
  if (spans.length === 0) return null;

  // One or more ${{ }} spans, but meaningful text exists OUTSIDE them.
  // After substitution that leftover text makes the whole value a literal string.
  const outside = text.replace(SPAN_RE, '').trim();
  if (outside !== '') {
    return {
      id: 'literal-if-always-true',
      severity: 'warning',
      message:
        'Operators (==, &&, …) appear OUTSIDE ${{ }}. After substitution the result is a literal string, which is always true. Move the ENTIRE condition inside one ${{ … }}.',
      from: 0,
      to: raw.length,
    };
  }

  return null;
}

/** Extract the bare expression body from an `if:` value for evaluation.
 *  If the whole (trimmed) value is exactly one `${{ … }}`, return its inner
 *  body; otherwise return the raw string (the evaluator will parse it as a body,
 *  and the footgun warning will already have fired). */
export function extractExpressionBody(raw: string): string {
  const text = raw.trim();
  const m = text.match(/^\$\{\{([\s\S]*)\}\}$/);
  if (m) return m[1].trim();
  return text;
}
