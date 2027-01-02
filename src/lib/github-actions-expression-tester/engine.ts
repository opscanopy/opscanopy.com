/**
 * GitHub Actions Expression & Trigger Tester — PUBLIC façade.
 *
 * This is the only module the island (GithubActionsExpressionPlayground.astro)
 * imports. It fans out to the expression VM (parser + evaluator + functions) and
 * the trigger simulator. Every entry is synchronous, deterministic, and NEVER
 * throws — fatal problems come back via the result's `error`/`warnings`.
 */
import type { EvalContext, EvaluateResult } from './types';
import { parse } from './expr-parser';
import { evaluateAst, WOULD_RUN } from './expr-eval';
import { callsStatusFunction, conditionRefusal, isYamlBoolean } from './condition';
import { statusSuccess } from './functions';
import { analyzeIfCondition, extractExpressionBody, SPAN_RE } from './if-footgun';
import { REFUSED_TEXT } from './render';
import { defaultContext } from './context';
import { matchList } from './glob';
import { render, truthy } from './values';
import { GHA_SEMANTICS_VERSION } from './conformance';

export { simulateTriggers } from './triggers';
export { GHA_SEMANTICS_VERSION } from './conformance';
export { defaultContext, parseContext } from './context';
export type {
  EvalContext,
  EvaluateResult,
  ExprPart,
  ExprWarning,
  GhaValue,
  SimEvent,
  SimulateResult,
  JobDecision,
  FilterTrace,
} from './types';

/** Evaluate a BARE expression body (no `${{ }}` delimiters). Never throws. */
export function evaluateExpression(expr: string, ctx: EvalContext = defaultContext()): EvaluateResult {
  const { ast, error } = parse(expr);
  const out = evaluateAst(ast, ctx);
  return {
    value: out.value,
    rendered: render(out.value),
    truthy: truthy(out.value),
    impliedSuccess: false,
    stepRuns: truthy(out.value),
    explanation: out.explanation,
    breakdown: out.breakdown,
    warnings: out.warnings,
    error,
    semanticsVersion: GHA_SEMANTICS_VERSION,
  };
}

/** Evaluate a full `if:` VALUE (may contain `${{ }}` + literal text): refused by
 *  GitHub, or evaluated with the actions/runner#1173 footgun analysis and the
 *  success() GitHub adds by itself. Never throws. */
export function evaluateIfCondition(raw: string, ctx: EvalContext = defaultContext()): EvaluateResult {
  // An empty box means "nothing typed yet", not a broken condition.
  if (raw.trim() === '') return { ...evaluateExpression('', ctx), error: undefined };

  const refusal = conditionRefusal(raw);
  if (refusal) {
    return {
      value: null,
      rendered: '',
      truthy: false,
      impliedSuccess: false,
      stepRuns: false,
      breakdown: [],
      warnings: [],
      explanation: REFUSED_TEXT,
      error: refusal,
      semanticsVersion: GHA_SEMANTICS_VERSION,
    };
  }

  const result = evaluateCondition(isYamlBoolean(raw) ? raw.trim().toLowerCase() : raw, ctx);
  result.impliedSuccess = !callsStatusFunction(raw);
  if (!result.impliedSuccess || statusSuccess(ctx)) return result;

  result.stepRuns = false;
  result.hint = 'To run after a failure, call a status function, such as failure() or always().';
  result.explanation = result.explanation
    .replace(ALWAYS_RUNS, ALWAYS_BUT_SKIPPED)
    .replace(WOULD_RUN, 'but GitHub adds success() by itself, which is false now, so the step is skipped.');
  return result;
}

const ALWAYS_RUNS = 'The step runs on every event.';
const ALWAYS_BUT_SKIPPED =
  'The condition is always true, so it filters nothing. ' +
  'GitHub still adds success(), so the step is skipped after a failure.';

/** The condition alone, without the success() GitHub may add. */
function evaluateCondition(raw: string, ctx: EvalContext): EvaluateResult {
  const footgun = analyzeIfCondition(raw);
  const body = extractExpressionBody(raw);

  if (footgun) {
    // Model what the runner ACTUALLY does, rather than reporting the failed
    // parse of a string that was never a single expression.
    //
    // extractExpressionBody only unwraps `${{ … }}` when it spans the WHOLE
    // value, so here it hands back the raw text; evaluating that as one
    // expression fails on the literal `${{` and yields ''/false. The UI then
    // rendered "would SKIP the step" directly above a warning saying the
    // condition is ALWAYS TRUE — the two contradicted each other in exactly
    // the case this tool exists to explain (actions/runner#1173).
    //
    // The runner substitutes each `${{ }}` span in place, leaves the text
    // between spans literal, and coerces the resulting STRING. So substitute,
    // then apply string truthiness: non-empty wins, which is the whole bug.
    const substituted = substituteSpans(raw, ctx);
    return {
      value: substituted,
      rendered: substituted,
      truthy: truthy(substituted),
      impliedSuccess: false,
      stepRuns: truthy(substituted),
      // Field is `breakdown`, not `parts` — the playground reads
      // `result.breakdown.length` OUTSIDE its try/catch, so getting this name
      // wrong throws a TypeError and the whole result panel silently fails to
      // render. Keep the empty array: the warning and explanation carry the
      // message here, and a partial token gloss of a non-expression would
      // mislead more than it helps.
      breakdown: [],
      warnings: [footgun],
      // `error` is `string | undefined` — omit it rather than passing null.
      // There is no parse failure here: the substitution succeeded, and the
      // footgun is reported as a warning, not an error.
      explanation:
        'GitHub only evaluates what is inside ${{ }} — the rest stays literal text. ' +
        `After substitution this if: becomes the string "${substituted}", which is ` +
        `non-empty and therefore ALWAYS true. ${ALWAYS_RUNS}`,
      semanticsVersion: GHA_SEMANTICS_VERSION,
    };
  }

  return evaluateExpression(body, ctx);
}

/**
 * Replace every `${{ … }}` span with its evaluated, rendered value, leaving all
 * text outside the spans exactly as written. This reproduces the runner's
 * substitution pass for an `if:` value that is not one single expression.
 *
 * Broken spans never get here (conditionRefusal comes first). An unresolvable
 * context lookup renders empty, as in the runner.
 */
function substituteSpans(raw: string, ctx: EvalContext): string {
  return raw.trim().replace(SPAN_RE, (_match, inner: string) => {
    return evaluateExpression(String(inner).trim(), ctx).rendered;
  });
}

/** Test one ref/path name against one filter pattern (for the cheat-sheet). */
export function testGlob(name: string, pattern: string): { matched: boolean; reason: string } {
  const { included, decidedBy } = matchList(name, [pattern]);
  return {
    matched: included,
    reason: included ? `"${name}" matches ${decidedBy}.` : `"${name}" does not match "${pattern}".`,
  };
}
