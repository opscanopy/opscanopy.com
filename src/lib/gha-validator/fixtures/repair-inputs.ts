/**
 * Edges of the repairs in spec section 2: `$/` on a job, expressions where
 * GitHub allows them, `image_version`, five permission names.
 * The case files alone do not catch a repair that goes too far; these do.
 * `before.json` holds what the engine at 9925d96 said about each of them.
 */
const STEPS = '    steps:\n      - run: echo hi\n';
const JOB = 'jobs:\n  a:\n    runs-on: ubuntu-latest\n';
const READ = 'permissions:\n  contents: read\n';

const scopes = (list: string) => `on: push\npermissions:\n${list}${JOB}${STEPS}`;
const call = (uses: string, more = '') => `on: push\n${READ}jobs:\n  a:\n    uses: ${uses}\n${more}`;
const strategy = (keys: string) =>
  `on: push\n${READ}${JOB}    strategy:\n${keys}      matrix:\n        os: [a]\n${STEPS}`;
/** A job that reads `matrix.zzz`, a name no matrix here declares. Line 7 is the first line given. */
const reads = (lines: string) =>
  `on: push\n${READ}${JOB}${lines}    steps:\n      - run: echo \${{ matrix.zzz }}\n`;
const NAMES = '${{ fromJSON(vars.NAMES) }}';

export const repairInputs: Record<string, string> = {
  'three counted writes and a new name': scopes(
    '  contents: write\n  issues: write\n  packages: write\n  code-quality: write\n',
  ),
  'two counted writes and a new name': scopes('  contents: write\n  issues: write\n  code-quality: write\n'),
  'all five new names': scopes(
    '  artifact-metadata: write\n  code-quality: read\n  copilot-requests: write\n  drives: write\n  vulnerability-alerts: read\n',
  ),
  // GitHub allows only write and none here. A missed mistake, chosen on purpose.
  'copilot-requests with read': scopes('  copilot-requests: read\n'),
  'new name with a wrong level': scopes('  code-quality: wrte\n'),
  'typo of a new name': scopes('  code-qality: read\n'),
  'unrelated wrong name': scopes('  zzz: read\n'),
  'self reference': call('$/.github/workflows/x.yml'),
  'self reference with a version': call('$/.github/workflows/x.yml@v1'),
  'self reference with inherited secrets and runs-on': call(
    '$/.github/workflows/x.yml',
    '    secrets: inherit\n    runs-on: x\n',
  ),
  'other repository on a branch': call('o/r/.github/workflows/x.yml@main'),
  'other repository without a version': call('o/r/.github/workflows/x.yml'),
  'dollar sign without a slash': call('$x/y.yml'),
  'limits from expressions': strategy(
    "      fail-fast: ${{ github.event_name == 'push' }}\n      max-parallel: ${{ fromJSON(vars.MAX) }}\n",
  ),
  'limits in quotes': strategy('      fail-fast: "true"\n      max-parallel: "4"\n'),
  'limits that only contain an expression': strategy(
    '      fail-fast: "x ${{ vars.A }}"\n      max-parallel: 0\n',
  ),
  'event image_version': `on:\n  image_version:\n    names: [x]\n${READ}${JOB}${STEPS}`,
  'typo of image_version': `on: image_versions\n${READ}${JOB}${STEPS}`,
  // In GitHub's schema, but its page says to use issue_comment.
  'event pull_request_comment': `on: pull_request_comment\n${READ}${JOB}${STEPS}`,

  'strategy from an expression': reads(`    strategy: ${NAMES}\n`),
  'strategy as plain text': reads('    strategy: foo\n'),
  'strategy as text with an expression in it': reads(`    strategy: x ${NAMES}\n`),
  'include item from an expression': reads(
    `    strategy:\n      matrix:\n        os: [a]\n        include:\n          - os: b\n          - ${NAMES}\n`,
  ),
  'include with nothing but an expression item': reads(
    `    strategy:\n      matrix:\n        include:\n          - ${NAMES}\n`,
  ),
  'exclude item from an expression': reads(
    `    strategy:\n      matrix:\n        os: [a]\n        exclude: ['${NAMES}']\n`,
  ),
  'include item as plain text': reads(
    '    strategy:\n      matrix:\n        os: [a]\n        include:\n          - foo\n',
  ),
  'include with plain text beside an expression': reads(
    `    strategy:\n      matrix:\n        os: [a]\n        include:\n          - ${NAMES}\n          - foo\n`,
  ),
  'unsafe job with a strategy from an expression': `on: pull_request_target
jobs:
  a:
    runs-on: ubuntu-latest
    strategy: ${NAMES}
    steps:
      - uses: actions/checkout@v4
        with:
          ref: \${{ github.event.pull_request.head.sha }}
      - uses: some-org/x@main
      - run: echo "\${{ github.event.pull_request.title }}"
      - run: curl https://example.com/x | bash
  b:
    strategy: ${NAMES}
    uses: some-org/x/.github/workflows/y.yml@main
    secrets: inherit
`,
  // GitHub allows no expression in any of these places, so every error is true.
  'expressions where GitHub allows none': `on: push
permissions:
  contents: \${{ vars.LEVEL }}
jobs:
  a: \${{ vars.JOB }}
  b:
    runs-on: ubuntu-latest
    steps: \${{ fromJSON(vars.STEPS) }}
  c:
    runs-on: ubuntu-latest
    needs: \${{ vars.NEEDS }}
    steps:
      - \${{ fromJSON(vars.STEP) }}
  d:
    uses: ./.github/workflows/x.yml
    with: \${{ fromJSON(vars.WITH) }}
    secrets: \${{ fromJSON(vars.SECRETS) }}
`,
  'jobs from an expression': `on: push\n${READ}jobs: \${{ fromJSON(vars.JOBS) }}\n`,
  'trigger from an expression': `on: \${{ vars.EVENT }}\n${READ}${JOB}${STEPS}`,
};
