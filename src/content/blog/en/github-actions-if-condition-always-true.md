---
title: "Why your GitHub Actions \"if\" condition always runs"
description: "GitHub Actions if condition always running true? It is the literal-text footgun: any text outside ${{ }} coerces to a truthy string. The cause and the fix."
pubDate: 2026-06-14
updatedDate: 2027-01-02
tags: ["github-actions", "ci-cd"]
relatedTool:
  name: "GitHub Actions Expression & Trigger Tester"
  href: "/github-actions-expression-tester"
---
![GitHub Actions if condition that always runs true because literal text outside the expression braces coerces to a truthy string](/blog/github-actions-if-condition-always-true-hero.svg)

You added an `if:` to a step so it would only run on `main`, or only on a tag, or only when a previous step set an output. Then you pushed — and the step ran anyway. Every time. On every branch. The condition is just decoration.

If your GitHub Actions `if` condition is not working — specifically, if it *always* evaluates to true — you almost certainly hit the single most common footgun in the whole product: **putting literal text where GitHub expects an expression.** The runner doesn't error on it. It quietly coerces your text to a non-empty string, decides a non-empty string is truthy, and runs the step. This post shows the exact bad patterns, the fixes, and the coercion rules underneath so you stop guessing.

## The footgun: literal text outside `${{ }}` is always truthy

In an `if:`, GitHub already evaluates the value as an expression — you do **not** wrap the whole thing in `${{ }}`. But the moment any literal text leaks outside the expression braces, the runner stops treating the line as a condition and starts treating it as a string. A non-empty string is truthy. Your step always runs.

```yaml
# BAD — the ${{ }} is embedded in a larger string, so the whole if: is a string
- name: Deploy
  if: ${{ github.ref == 'refs/heads/main' }} && success()
  run: ./deploy.sh
```

That looks reasonable, but the runner sees: evaluate `${{ ... }}` to `true`, then concatenate ` && success()` as **literal text**. The final value is the string `"true && success()"` — non-empty, therefore truthy. The step runs on every branch.

The fix is to write **one** expression with no braces and no stray text:

```yaml
# FIXED — a single bare expression, no ${{ }}, no trailing literal
- name: Deploy
  if: github.ref == 'refs/heads/main' && success()
  run: ./deploy.sh
```

Quotes around the *whole* value are harmless. YAML removes them before GitHub reads the line, so `if: "${{ steps.check.outputs.changed == 'true' }}"` is one expression and works. The trap is text **between or after** the braces, never the quotes. When you copy such a line into the tester below, leave the outer quotes out: no YAML parser removes them there.

Rule of thumb: **in an `if:`, write one bare expression.** If you use `${{ }}`, put the entire condition inside one pair. When the condition starts with `!`, [GitHub asks for the braces, or for quotes or parentheses](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#jobsjob_idif), because `!` is a reserved character in YAML.

Paste the first example into the [GitHub Actions Expression & Trigger Tester](/github-actions-expression-tester/) and watch it flag the literal text before you push. The behaviour is documented in [actions/runner#1173](https://github.com/actions/runner/issues/1173).

![A GitHub Actions if condition that is always true because it returns a truthy string, next to the corrected boolean expression](/blog/github-actions-if-condition-always-true-diagram.svg)

## The implicit `success()` stays when you add an `if:`

Here's the second surprise, and it's the reason "my cleanup step is skipped when the build fails."

Every step and job has an **implicit `success()` condition**. With no `if:` at all, a step runs only if everything before it succeeded. That's why pipelines stop on the first failure without you writing anything.

Adding a custom `if:` does **not** remove it. [GitHub still requires `success()`](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#status-check-functions) unless your condition calls a status function itself: `success()`, `always()`, `failure()` or `cancelled()`.

```yaml
# Runs on main, and only when everything before it succeeded
- name: Notify on main
  if: github.ref == 'refs/heads/main'
  run: ./notify.sh

# Runs on main even after a failure: always() replaces the default
- name: Upload logs
  if: always() && github.ref == 'refs/heads/main'
  run: ./upload-logs.sh
```

This is why a "cleanup" step with an ordinary condition is skipped after a failure: the guard is still there until you write `always()`.

![Synthwave illustration: a retro CRT terminal where an if condition coerces to a truthy string, so every run pours through the gate straight to TRUE](/blog/in-content/github-actions-if-condition-always-true.webp)

## `success()` vs `always()` vs `failure()` vs `cancelled()`

These four status functions decide *whether the step considers prior results at all*. Mixing them up is the other half of "my `if` doesn't behave."

- **`success()`** — true only if all previous steps/jobs succeeded. (This is the implicit default.)
- **`failure()`** — true if any previous step failed. Use it for failure notifications.
- **`always()`** — true unconditionally; the step runs even if a prior step failed *or the workflow was cancelled*. Use for cleanup that must always happen.
- **`cancelled()`** — true only when the workflow was cancelled.

For a failure-only alert:

```yaml
# Runs only when something before it failed
- name: Alert
  if: failure()
  run: ./page-oncall.sh
```

## Coercion surprises: `==`, strings, and case-insensitivity

Even with correctly-formed expressions, GitHub's comparison rules trip people up because they're JavaScript-*like* but not JavaScript.

**String `==` is case-insensitive.** This burns people comparing branch refs or input values:

```yaml
# Surprise: both of these are TRUE
${{ 'MAIN' == 'main' }}          # true — case-insensitive
${{ 'Refs/Heads/Main' == github.ref }}  # may be true unexpectedly
```

**Loose coercion across types.** When the two sides differ in type, GitHub coerces toward a number: booleans become `1`/`0`, and strings are parsed as numbers (an empty string and `'0'` are `0`; non-numeric strings become `NaN`, and any comparison with `NaN` is false). So:

```yaml
${{ true == 1 }}        # true
${{ '' == 0 }}          # true  — empty string coerces to 0
${{ '3.0' == 3 }}       # true
${{ 'abc' == 0 }}       # false — 'abc' is NaN, NaN != anything
```

**`&&` and `||` return operands, not booleans.** Just like JavaScript, `a && b` returns `b` if `a` is truthy, otherwise `a`. This is great for defaults (`inputs.name || 'default'`) but means `if: inputs.flag && 'yes'` evaluates to the string `'yes'` — truthy — not a clean boolean.

[The falsy values](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#literals) are exactly: `false`, `0`, `-0`, `''` (empty string), and `null`. Everything else is truthy, including the strings `'false'` and `'0'`. That single fact causes many "my boolean input is always true" bugs, because [`github.event.inputs` holds every input as a string](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch), while `inputs` keeps a boolean as a boolean:

```yaml
# GOOD — with `type: boolean`, `inputs.deploy` is a real boolean
on:
  workflow_dispatch:
    inputs:
      deploy: { type: boolean }
jobs:
  go:
    if: inputs.deploy
```

```yaml
# BAD — the same input through `github.event.inputs` is a string
- if: github.event.inputs.deploy   # string 'false' is truthy!
  run: ./deploy.sh
```

```yaml
# FIXED — compare explicitly so the string is interpreted as data
- if: github.event.inputs.deploy == 'true'
  run: ./deploy.sh
```

## `contains` and `startsWith` aren't the same as `==`

Filtering by ref prefix is another spot where the wrong function silently over-matches:

```yaml
# BAD — contains matches ANYWHERE, so 'feature/main-fix' passes too
- if: contains(github.ref, 'main')
  run: ./deploy.sh
```

```yaml
# FIXED — anchor to the start, or compare the full ref
- if: startsWith(github.ref, 'refs/heads/release/')
  run: ./deploy.sh
# or, for an exact branch:
- if: github.ref == 'refs/heads/main'
  run: ./deploy.sh
```

Remember both `contains` and `startsWith` do string comparison case-insensitively, same as `==`.

## Test your `if:` before you push

The reason these bugs are so persistent is the feedback loop: the only way to "test" a condition has traditionally been to commit, push, and read the logs — then guess, edit, and push again. Every wrong guess is a round-trip.

The [GitHub Actions Expression & Trigger Tester](/github-actions-expression-tester/) closes that loop. Paste your `if:` expression, set a mock `github` / `env` / `steps` / `needs` context, and see the evaluated result with GitHub's exact operator, coercion, and case-insensitivity rules — plus an explicit warning when you've left literal text outside `${{ }}` and accidentally built an always-truthy condition. It runs entirely in your browser; nothing about your workflow is uploaded.

If you've ever shipped an `if:` and hoped it would skip, this is the check that tells you before the runner does.

[Try the GitHub Actions Expression & Trigger Tester →](/github-actions-expression-tester/)
