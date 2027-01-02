/**
 * Every name the validator compares a workflow with: keys, contexts and hosted
 * runners. This is the only place to edit when GitHub adds one.
 *
 * OWNER: the Tech Lead. WHEN: with every change to this tool, and when GitHub's
 * changelog announces new workflow syntax or runner images. HOW: take the UNION
 * of the documentation and GitHub's own schema, because neither is complete
 * (`cache-mode` is only in the docs, `cancel-timeout-minutes` only in the
 * schema). An outdated key list turns a valid file into an error, so check the
 * key lists first. All lists were read on 2026-12-26.
 *
 *   Docs    https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax
 *   Schema  https://github.com/actions/languageservices/blob/main/workflow-parser/src/workflow-v1.0.json
 */

/* ── Keys. Docs and schema, 2026-12-26 ───────────────────────────────────── */

export const WORKFLOW_KEYS: readonly string[] = [
  'name',
  'run-name',
  'description',
  'on',
  'permissions',
  'env',
  'defaults',
  'concurrency',
  'cache-mode',
  'jobs',
];

export const JOB_KEYS: readonly string[] = [
  'name',
  'permissions',
  'needs',
  'if',
  'runs-on',
  'snapshot',
  'environment',
  'concurrency',
  'outputs',
  'env',
  'defaults',
  'steps',
  'timeout-minutes',
  'cancel-timeout-minutes',
  'strategy',
  'continue-on-error',
  'container',
  'services',
  'uses',
  'with',
  'secrets',
  'cache-mode',
];

/** The shorter list for a job that calls a reusable workflow (`uses:`). */
export const REUSABLE_JOB_KEYS: readonly string[] = [
  'name',
  'uses',
  'with',
  'secrets',
  'strategy',
  'needs',
  'if',
  'concurrency',
  'permissions',
  'cache-mode',
];

/** Not allowed there either, but the rule `reusable-forbidden-keys` reports these. */
export const REUSABLE_FORBIDDEN_KEYS: readonly string[] = [
  'steps',
  'runs-on',
  'container',
  'services',
  'environment',
  'env',
  'defaults',
];

export const STEP_KEYS: readonly string[] = [
  'id',
  'if',
  'name',
  'uses',
  'run',
  'working-directory',
  'shell',
  'with',
  'env',
  'continue-on-error',
  'timeout-minutes',
  'background',
  'wait',
  'wait-all',
  'cancel',
  'parallel',
];

const RUN_DEFAULTS = ['shell', 'working-directory'];
const CONCURRENCY = ['group', 'cancel-in-progress', 'queue'];
const BRANCH_FILTERS = ['types', 'branches', 'branches-ignore'];
const PATH_FILTERS = ['paths', 'paths-ignore'];
const CONTAINER = ['image', 'credentials', 'env', 'ports', 'volumes', 'options'];
const CREDENTIALS = ['username', 'password'];

/**
 * Maps inside the workflow or a job whose keys GitHub fixes, as [path, keys].
 * In a path, `*` is any name the author chose and `[]` is each item of a list.
 */
export type NestedKeys = readonly (readonly [path: string, keys: readonly string[]])[];

export const WORKFLOW_NESTED_KEYS: NestedKeys = [
  ['on.push', ['branches', 'branches-ignore', 'tags', 'tags-ignore', ...PATH_FILTERS]],
  ['on.pull_request', [...BRANCH_FILTERS, ...PATH_FILTERS]],
  ['on.pull_request_target', [...BRANCH_FILTERS, ...PATH_FILTERS]],
  ['on.merge_group', BRANCH_FILTERS],
  ['on.workflow_run', [...BRANCH_FILTERS, 'workflows']],
  ['on.schedule.[]', ['cron', 'timezone']],
  ['on.workflow_call', ['inputs', 'outputs', 'secrets']],
  ['on.workflow_call.inputs.*', ['description', 'type', 'required', 'default']],
  ['on.workflow_call.outputs.*', ['description', 'value']],
  ['on.workflow_call.secrets.*', ['description', 'required']],
  ['on.workflow_dispatch', ['inputs']],
  ['on.workflow_dispatch.inputs.*', ['description', 'type', 'required', 'default', 'options']],
  ['defaults', ['run']],
  ['defaults.run', RUN_DEFAULTS],
  ['concurrency', CONCURRENCY],
];

export const JOB_NESTED_KEYS: NestedKeys = [
  ['defaults', ['run']],
  ['defaults.run', RUN_DEFAULTS],
  ['concurrency', CONCURRENCY],
  ['environment', ['name', 'url', 'deployment']],
  ['runs-on', ['group', 'labels']],
  ['snapshot', ['image-name', 'version', 'if']],
  ['strategy', ['matrix', 'fail-fast', 'max-parallel']],
  ['container', CONTAINER],
  ['container.credentials', CREDENTIALS],
  ['services.*', [...CONTAINER, 'command', 'entrypoint']],
  ['services.*.credentials', CREDENTIALS],
];

/* ── Contexts, 2026-12-26 ────────────────────────────────────────────────────
 * https://docs.github.com/en/actions/reference/workflows-and-actions/contexts
 * plus the `github` properties only actionlint knows (output, state,
 * step_summary, repository_visibility, artifact_cache_size_limit):
 * https://github.com/rhysd/actionlint/blob/main/expr_sema.go
 * A missed typo costs less than a false alarm. */

export const CONTEXTS: readonly string[] = [
  'github',
  'env',
  'vars',
  'job',
  'jobs',
  'steps',
  'runner',
  'secrets',
  'strategy',
  'matrix',
  'needs',
  'inputs',
];

/** The first property, for the contexts whose properties GitHub fixes. */
export const CONTEXT_PROPERTIES: ReadonlyMap<string, readonly string[]> = new Map([
  [
    'github',
    [
      'action',
      'action_path',
      'action_ref',
      'action_repository',
      'action_status',
      'actor',
      'actor_id',
      'api_url',
      'artifact_cache_size_limit',
      'artifacts',
      'artifacts_list',
      'base_ref',
      'env',
      'event',
      'event_name',
      'event_path',
      'graphql_url',
      'head_ref',
      'job',
      'output',
      'path',
      'ref',
      'ref_name',
      'ref_protected',
      'ref_type',
      'repository',
      'repository_id',
      'repository_owner',
      'repository_owner_id',
      'repository_visibility',
      'repositoryUrl',
      'retention_days',
      'run_attempt',
      'run_id',
      'run_number',
      'secret_source',
      'server_url',
      'sha',
      'state',
      'step_summary',
      'token',
      'triggering_actor',
      'workflow',
      'workflow_ref',
      'workflow_sha',
      'workspace',
    ],
  ],
  ['runner', ['name', 'os', 'arch', 'temp', 'tool_cache', 'debug', 'environment', 'workspace']],
  [
    'job',
    [
      'check_run_id',
      'container',
      'services',
      'status',
      'workflow_ref',
      'workflow_sha',
      'workflow_repository',
      'workflow_file_path',
    ],
  ],
  ['strategy', ['fail-fast', 'job-index', 'job-total', 'max-parallel']],
]);

/* ── Runners, 2026-12-26 ─────────────────────────────────────────────────────
 * https://docs.github.com/en/actions/reference/runners/github-hosted-runners
 * https://github.com/actions/runner-images */

/** On a tie between two near misses the first one here wins. */
export const HOSTED_RUNNERS: readonly string[] = [
  'ubuntu-latest',
  'ubuntu-26.04',
  'ubuntu-26.04-arm',
  'ubuntu-24.04',
  'ubuntu-24.04-arm',
  'ubuntu-22.04',
  'ubuntu-22.04-arm',
  'ubuntu-slim',
  'windows-latest',
  'windows-2025',
  'windows-2025-vs2026',
  'windows-2022',
  'windows-11-arm',
  'windows-11-vs2026-arm',
  'macos-latest',
  'macos-latest-large',
  'macos-latest-xlarge',
  'macos-26',
  'macos-26-intel',
  'macos-26-large',
  'macos-26-xlarge',
  'macos-15',
  'macos-15-intel',
  'macos-15-large',
  'macos-15-xlarge',
  'xcode-27',
  'xcode-27-xlarge',
];

/* ── Runners with an end date, 2027-01-01 ────────────────────────────────────
 * From the announcements of GitHub; `page` is the source of each row.
 *
 * The engine has no clock, so the severity is written here and changed by hand:
 * `info` while the end is more than half a year away, then `warning`. When a
 * day has passed, take the name out of HOSTED_RUNNERS and leave the row. Next:
 * 2027-04-17 ubuntu-22.04 has ended; 2027-08-02 macos-15 becomes a warning. */

export interface RunnerEnd {
  labels: readonly string[];
  /** The last day, as GitHub announced it. */
  date: string;
  /** `warning`, unless the row says otherwise. */
  severity?: 'info';
  /** What to use instead, in the order of `labels`. */
  next: readonly string[];
  page: string;
}

const ISSUES = 'https://github.com/actions/runner-images/issues/';

export const RUNNER_ENDS: readonly RunnerEnd[] = [
  {
    labels: ['ubuntu-22.04', 'ubuntu-22.04-arm'],
    date: '2027-04-17',
    next: ['ubuntu-24.04', 'ubuntu-24.04-arm'],
    page: `${ISSUES}14254`,
  },
  {
    labels: ['macos-15', 'macos-15-intel', 'macos-15-large', 'macos-15-xlarge'],
    date: '2027-11-29',
    severity: 'info',
    next: ['macos-26', 'macos-26-intel', 'macos-26-large', 'macos-26-xlarge'],
    page: `${ISSUES}15456`,
  },
  {
    labels: ['macos-14', 'macos-14-large', 'macos-14-xlarge'],
    date: '2026-11-02',
    next: ['macos-26', 'macos-26-large', 'macos-26-xlarge'],
    page: `${ISSUES}13518`,
  },
  {
    labels: ['macos-13', 'macos-13-large', 'macos-13-xlarge'],
    date: '2025-12-04',
    next: ['macos-26-intel', 'macos-26-large', 'macos-26-xlarge'],
    page: `${ISSUES}13046`,
  },
  {
    labels: ['windows-2019'],
    date: '2025-06-30',
    next: ['windows-2025'],
    page: `${ISSUES}12045`,
  },
  {
    labels: ['ubuntu-20.04'],
    date: '2025-04-15',
    next: ['ubuntu-24.04'],
    page: `${ISSUES}11101`,
  },
  {
    labels: ['macos-12', 'macos-12-large', 'macos-12-xlarge'],
    date: '2024-12-03',
    next: ['macos-26-intel', 'macos-26-large', 'macos-26-xlarge'],
    page: `${ISSUES}10721`,
  },
  {
    labels: ['macos-11'],
    date: '2024-06-28',
    next: ['macos-26-intel'],
    page: 'https://github.blog/changelog/2024-05-20-actions-upcoming-changes-to-github-hosted-macos-runners/',
  },
  {
    labels: ['ubuntu-18.04'],
    date: '2023-04-03',
    next: ['ubuntu-24.04'],
    page: `${ISSUES}6002`,
  },
  {
    labels: ['macos-10.15'],
    date: '2022-12-01',
    next: ['macos-26-intel'],
    page: `${ISSUES}5583`,
  },
  {
    labels: ['windows-2016'],
    date: '2022-03-15',
    next: ['windows-2022'],
    page: `${ISSUES}4312`,
  },
  {
    labels: ['ubuntu-16.04'],
    date: '2021-09-20',
    next: ['ubuntu-24.04'],
    page: `${ISSUES}3287`,
  },
];

/** Labels GitHub gives every self-hosted runner. */
export const SELF_HOSTED_LABELS: readonly string[] = [
  'self-hosted',
  'linux',
  'windows',
  'macos',
  'x64',
  'arm',
  'arm64',
];
