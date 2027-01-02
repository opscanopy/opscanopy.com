import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * `recordLastInput()` refuses a value that looks like a credential. It cannot
 * do that for a value a tool has encoded first (compressed or Base64, the form
 * of a share link): the token is no longer readable in it. So every tool either
 * stands in the list below, because it stores text that can be read as it is,
 * or asks `looksSecret()` about the plain text right where it records, and
 * hands `getRestoredLastInput()` a way to read the stored value.
 *
 * A new tool is in neither group and fails here until somebody has decided.
 */
const DIR = join(process.cwd(), 'src', 'components');

const STORES_READABLE_TEXT = new Set([
  'AlertLintPlayground.astro',
  'AlertmanagerRouteTesterPlayground.astro',
  'AwsIamPolicyGeneratorPlayground.astro',
  'CidrCheckerPlayground.astro',
  'CronTesterPlayground.astro',
  'CronToSystemdPlayground.astro',
  'CveConverterPlayground.astro',
  'DataSizeConverterPlayground.astro', // a link of checked numbers only
  'DockerfileLinterPlayground.astro',
  'GhaValidatorPlayground.astro',
  'GithubActionsExpressionPlayground.astro',
  'GitlabCiValidatorPlayground.astro',
  'GrafanaDashboardValidatorPlayground.astro',
  'IpConverterPlayground.astro',
  'K8sResourceCalculatorPlayground.astro',
  'LlmTokenCounterPlayground.astro',
  'LlmVramCalculatorPlayground.astro',
  'LogqlPromqlPlayground.astro',
  'MacFormatterPlayground.astro',
  'PrometheusRelabelTesterPlayground.astro',
  'PromqlExplainerPlayground.astro',
  'PtrHelperPlayground.astro',
  'RegexLogTesterPlayground.astro',
  'SubnetCalculatorPlayground.astro',
  'SubnetSplitterPlayground.astro',
  'TerraformPlanSummarizerPlayground.astro',
  'TimestampConverterPlayground.astro',
  'UrlCodecPlayground.astro',
]);

const read = (name: string) => readFileSync(join(DIR, name), 'utf8').replace(/\r\n/g, '\n');
const calls = (source: string, fn: string) => [...source.matchAll(new RegExp(`(?<![\\w.])${fn}\\(`, 'g'))].map((m) => m.index);

const tools = readdirSync(DIR)
  .filter((name) => name.endsWith('.astro') && calls(read(name), 'recordToolLastInput').length > 0)
  .sort();
const checked = tools.filter((name) => !STORES_READABLE_TEXT.has(name));

describe('a tool that remembers its last input', () => {
  it('stands in the list only while it exists and records', () => {
    expect([...STORES_READABLE_TEXT].filter((name) => !tools.includes(name))).toEqual([]);
  });

  it.each([...STORES_READABLE_TEXT])('%s encodes nothing inside the call', (name) => {
    const source = read(name);
    for (const at of calls(source, 'recordToolLastInput')) {
      expect(source.slice(at, source.indexOf(';', at))).not.toMatch(/encode|compress|btoa|toBase64/i);
    }
  });

  it.each(checked)('%s checks the plain text before it stores it', (name) => {
    const source = read(name);
    for (const at of calls(source, 'recordToolLastInput')) {
      const statement = source.slice(source.lastIndexOf('\n', at) + 1, at);
      expect(statement).toMatch(/!looksSecret\(/);
    }
  });

  it.each(checked)('%s can read what an earlier version stored', (name) => {
    const source = read(name);
    for (const at of calls(source, 'getRestoredLastInput')) {
      expect(source.slice(at, at + 60)).toMatch(/getRestoredLastInput\(SLUG, /);
    }
  });
});
