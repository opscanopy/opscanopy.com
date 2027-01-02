import { describe, expect, it } from 'vitest';
import { checkRenewal, type RenewalForm, type RenewalReport } from './renewal';
import { renewalExamples } from './renewal-examples';
import { LIMITS_HTML, copyAllText, problemHtml, renewalHtml } from './renewal-render';

async function run(form: RenewalForm): Promise<RenewalReport> {
  const result = await checkRenewal(form);
  if (!result.ok) throw new Error(result.error);
  return result;
}
const first = renewalExamples[0].form;
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/\s+/g, ' ').replace(/ \./g, '.').trim();

describe('the examples', () => {
  it('carry the four labels of the spec', () => {
    expect(renewalExamples.map((ex) => ex.label)).toEqual([
      'Every two months',
      'certbot renew twice a day',
      '60 days after issue',
      '30 days before the end',
    ]);
  });

  it.each([
    [0, '90 days: in time; 64 days: tight (2 days left); 45 days: too late.'],
    [1, '90 days: in time; 64 days: in time; 45 days: in time.'],
    [2, '90 days: in time; 64 days: tight (4 days left); 45 days: too late.'],
    [3, '90 days: in time; 64 days: in time; 45 days: in time.'],
  ])('example %i: %s', async (i, summary) => {
    expect((await run(renewalExamples[i].form)).summary).toBe(summary);
  });
});

describe('renewalHtml', () => {
  it('shows the example at the start: tiles, note, runs and limits, in this order', async () => {
    const text = plain(renewalHtml(await run(first)));
    const parts = [
      '90 days In time 28 to 31 days left at each renewal',
      '64 days Tight Only 2 days left at the closest renewal',
      '45 days Too late The certificate ends 16 days before the renewal on 2027-05-01',
      'If one renewal fails, the next try comes after the certificate has ended (at 90, 64 and 45 days).',
      'The first 6 renewals at 64 days',
      'Renewal Certificate ends Days left',
      '2027-05-01 03:00 UTC 2027-05-04 00:00 UTC 3',
      'This page checks the rule, not your server.',
    ];
    const at = parts.map((part) => text.indexOf(part));
    expect(at, text).not.toContain(-1);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  it('gives the same page at every build', async () => {
    expect(renewalHtml(await run(first))).toBe(renewalHtml(await run(first)));
  });

  it('carries the state as an attribute and as a word', async () => {
    const html = renewalHtml(await run(first));
    expect([...html.matchAll(/data-state="(\w+)"/g)].map((m) => m[1])).toEqual(['ok', 'tight', 'late']);
  });

  it('labels every cell, for the stacked layout on a phone', async () => {
    const html = renewalHtml(await run(first));
    expect(html.match(/<tr data-k=/g)).toHaveLength(6);
    for (const label of ['Renewal', 'Certificate ends', 'Days left']) {
      expect(html.match(new RegExp(`data-label="${label}"`, 'g'))).toHaveLength(6);
    }
  });

  it('says how late a renewal is', async () => {
    const late = plain(renewalHtml(await run({ ...first, lifetime: '45' })));
    expect(late).toContain('2027-05-01 03:00 UTC 2027-04-15 00:00 UTC 16 days too late');
    const zero = plain(renewalHtml(await run({ ...first, rule: 'after', days: '64' })));
    expect(zero).toContain('a few hours too late');
  });

  it('has no table when nothing ever runs', async () => {
    const html = renewalHtml(await run({ ...first, cron: '0 3 31 2 *' }));
    expect(html).not.toContain('<table');
    expect(plain(html)).toContain('Never runs This schedule has no run in the next 5 years');
  });

  it('names the zone of the rule', async () => {
    expect(plain(renewalHtml(await run({ ...first, zone: 'Europe/Berlin' })))).toContain('03:00 Europe/Berlin');
  });
});

describe('the other texts', () => {
  it('problemHtml escapes what was typed', () => {
    const html = problemHtml({ ok: false, field: 'zone', error: 'Unknown timezone “<img src=x onerror=alert(1)>”.' });
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;img');
  });

  it('the limits name what the page cannot know', () => {
    const text = plain(LIMITS_HTML);
    for (const part of [
      'The version of your client. Run certbot --version. Certbot renews by share of the lifetime since 4.1, before that 30 days before the end.',
      "Renewal information (ARI). Let's Encrypt can tell a client to renew earlier. Certbot asks since 4.1. Then the real date can be earlier than here.",
      'Whether the job runs at all. Look at systemctl list-timers or the log of cron.',
      'Whether the web server loads the new file. A renewed certificate on disk changes nothing until a reload. Use --deploy-hook.',
    ]) {
      expect(text).toContain(part);
    }
  });

  it('Copy all is plain text', async () => {
    expect(copyAllText(await run(first))).toBe(
      [
        '90 days: in time; 64 days: tight (2 days left); 45 days: too late.',
        '',
        'Issued: 2027-03-01',
        'Lifetime: 64 days',
        'Rule: 0 3 1 */2 *',
        'Each run: requests a new certificate',
        'Time zone: UTC',
        '',
        '90 days: In time. 28 to 31 days left at each renewal.',
        '64 days: Tight. Only 2 days left at the closest renewal.',
        '45 days: Too late. The certificate ends 16 days before the renewal on 2027-05-01.',
        '',
        'Renewals at 64 days:',
        '2027-05-01 03:00 UTC, certificate ends 2027-05-04 00:00 UTC, 3 days left',
        '2027-07-01 03:00 UTC, certificate ends 2027-07-04 02:00 UTC, 3 days left',
        '2027-09-01 03:00 UTC, certificate ends 2027-09-03 02:00 UTC, 2 days left',
        '2027-11-01 03:00 UTC, certificate ends 2027-11-04 02:00 UTC, 3 days left',
        '2028-01-01 03:00 UTC, certificate ends 2028-01-04 02:00 UTC, 3 days left',
        '2028-03-01 03:00 UTC, certificate ends 2028-03-05 02:00 UTC, 4 days left',
      ].join('\n'),
    );
  });

  it.each([
    ['third', 'certbot renew, Certbot 4.1 or newer'],
    ['30d', 'certbot renew, Certbot 4.0 or older'],
  ] as const)('the job %s names the right versions', async (job, text) => {
    expect(copyAllText(await run({ ...first, job }))).toContain(`\nEach run: ${text}\n`);
  });

  it('Copy all names a rule in days', async () => {
    const text = copyAllText(await run(renewalExamples[3].form));
    expect(text).toContain('\nRule: 30 days before the end\nTime zone: UTC\n');
    expect(text).not.toContain('Each run');
  });
});
