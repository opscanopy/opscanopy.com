/**
 * Visitor-facing text of the validator's newer findings and of the verdict box.
 * English is the source; the other languages are typed as `Messages`, so a
 * missing key is a type error. `{name}` is a placeholder, filled by format.ts.
 *
 * Backticks become <code> in titles, details and fix texts (render.ts escapes
 * first). The texts here use them in the fixes only.
 * The older findings stay English in every language and live in engine.ts.
 */
export const en = {
  'unknownKey.workflow': 'The workflow has a top-level key GitHub does not accept: “{key}”.',
  'unknownKey.job': 'Job “{job}” has a key GitHub does not accept: “{key}”.',
  'unknownKey.step': 'Step {step} in job “{job}” has a key GitHub does not accept: “{key}”.',
  'unknownKey.nested': '“{path}” has a key GitHub does not accept: “{key}”.',
  'unknownKey.detail': 'Only a fixed set of keys is allowed here. One wrong key makes GitHub reject the whole workflow file, so nothing in it runs.',
  'unknownKey.fixNear': 'Did you mean `{near}`?',
  'unknownKey.fixList': 'Remove the key or correct its spelling. Keys accepted here: {keys}.',
  'runner.title': 'Job “{job}” asks for the runner “{label}”, which looks like a misspelling of “{near}”.',
  'runner.detail': 'GitHub has no hosted runner with this name. Unless you have a self-hosted or custom runner called exactly this, the job waits in the queue and never starts.',
  'runner.fix': 'Write `{near}`. If the name in your file is your own runner, ignore this warning.',
  'actionRef.title': 'Step {step} in job “{job}” uses “{action}” without a version.',
  'actionRef.detail': 'An action from another repository needs a version after the @ sign. Without it GitHub rejects the workflow file, so nothing in it runs.',
  'actionRef.fix': 'Write `{action}@<full-commit-SHA>`. A version tag also works, but its owner can move it to other code.',
  'actionRef.fixLocal': 'For an action in this repository, start the path with `./`: `./{action}`.',
  'context.title': '“{name}” is not a name GitHub knows in an expression.',
  'context.detail': 'An expression can read only the contexts GitHub provides. An unknown first name makes the whole workflow file invalid, so nothing in it runs.',
  'context.fixNear': 'Did you mean `{near}`?',
  'context.fixList': 'Use one of: {names}. Put plain text in single quotes.',
  'property.title': '“{ref}” does not exist: the {context} context has no “{name}”.',
  'property.detail': 'The value is an empty string, and GitHub shows no error for the wrong name itself.',
  'property.fixNear': 'Did you mean `{context}.{near}`?',
  'property.fixList': 'Correct the name. The {context} context has: {names}.',
  'stepRef.title': 'Job “{job}” reads “{ref}”, but no step in this job has the id “{name}”.',
  'stepRef.detail': 'The steps context holds only the steps of the same job that have an id. Any other name becomes an empty string.',
  'stepRef.fixNear': 'Did you mean `steps.{near}`?',
  'stepRef.fix': 'Add `id: {name}` to the step you mean, or correct the name.',
  'matrixNone.title': 'Job “{job}” uses “{ref}”, but the job has no matrix.',
  'matrixNone.detail': 'Without strategy.matrix the value is an empty string. Where GitHub needs a value, as in runs-on, it stops the job with an error; elsewhere the job runs with a blank value.',
  'matrixNone.fix': 'Add `strategy:` with a `matrix:` that declares `{name}`, or remove the reference.',
  'timezone.title': 'The schedule time zone “{zone}” does not exist.',
  'timezone.titleEmpty': 'The schedule has a timezone without a name.',
  'timezone.detail': 'A schedule accepts only names from the IANA time zone database, written out in full. This check uses the time zone list built into your browser.',
  'timezone.fix': 'Use a name such as `America/New_York`, `Europe/Berlin` or `UTC`.',
  'repeat.lines': 'The same mistake is also on: {lines}.',
  'repeat.line': 'line {n}',
  'list.more': 'Further findings that are not shown: {count}',
  'runnerEnd.title': 'Job “{job}” uses the runner “{label}”. GitHub’s end date for it is {date}.',
  'runnerEnd.detail': 'From that day GitHub starts no job with this name, and planned test stops can fail jobs before it. A self-hosted runner with the same name keeps working.',
  'runnerEnd.fix': 'Use `{next}` and run the workflow once to see that it still passes. GitHub’s announcement: {page}',
  'verdict.cleanTitle': 'No issues found.',
  'verdict.checkedLabel': 'Checked:',
  'verdict.checked': 'YAML syntax; trigger names; workflow, job and step keys; misspelled or retired GitHub runner names in runs-on; missing action versions; context, step and matrix names in expressions; schedule time zones; common security mistakes.',
  'verdict.notCheckedLabel': 'Not checked:',
  'verdict.notChecked': 'shell code in run steps; the inputs of actions; expression syntax and function names; whether a key or context is allowed in its place; step ids in wait and cancel; YAML merge keys (<<); whether actions, secrets and variables exist; whether the workflow succeeds when it runs.',
};

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;
