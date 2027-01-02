/**
 * Renewal check: every reference case of
 * docs/plans/growth-2027-01/spec-pipelines-renewal.md, section 3.
 *
 * `TABLE` is the spec's own table, cell for cell. The test turns the spec's
 * wording into input and the answer back into the spec's wording, so a
 * difference shows up as two sentences that can be compared by eye.
 */
import { describe, expect, it } from 'vitest';
import { analyzeChain } from './engine';
import * as fixtures from './fixtures';
import {
  DEFAULT_FORM,
  buildRenewalHash,
  checkRenewal,
  parseCronLine,
  readRenewalHash,
  type Job,
  type RenewalForm,
  type RenewalReport,
  type RenewalTile,
} from './renewal';

const TABLE: [id: string, issued: string, rule: string, jobAndZone: string, d90: string, d64: string, d45: string, noRetry: string, first: string][] = [
  ['R1', '2027-03-01', '0 3 1 */2 *', 'always, UTC', 'in time 28 to 31', 'tight 2 to 5', 'too late -17 to -14 (2027-05-01: -16)', '90, 64, 45', '2027-05-01 03:00 (3), 2027-07-01 03:00 (3), 2027-09-01 03:00 (2)'],
  ['R2', '2027-03-01', '0 3 1 * *', 'always, UTC', 'in time 59 to 62', 'in time 33 to 36', 'in time 14 to 17', '45', '2027-04-01 03:00 (33), 2027-05-01 03:00 (34), 2027-06-01 03:00 (33)'],
  ['R3', '2027-03-01', '0 0,12 * * *', 'third, UTC', 'in time 29 to 30', 'in time 21', 'in time 14 to 15', '–', '2027-04-13 00:00 (21), 2027-05-26 00:00 (21), 2027-07-08 00:00 (21)'],
  ['R4', '2027-03-01', '0 0,12 * * *', '30d, UTC', 'in time 29 to 30', 'in time 29 to 30', 'in time 29 to 30', '–', '2027-04-04 12:00 (29), 2027-05-08 12:00 (30), 2027-06-11 12:00 (30)'],
  ['R5', '2027-03-01', '0 3 1 * *', 'third, UTC', 'too late 0 to 30 (2029-04-01: 0)', 'tight 2 to 5, date', 'too late -15 to 15 (2028-04-01: -15)', '90, 64, 45', '2027-05-01 03:00 (3), 2027-07-01 03:00 (3), 2027-09-01 03:00 (2)'],
  ['R6', '2027-03-20', '0 3 1 * *', 'third, UTC', 'too late 0 to 30 (2030-04-01: 0)', 'too late -9 to 5 (2027-06-01: -9)', 'too late -15 to 15 (2028-04-01: -15)', '90, 64, 45', '2027-06-01 03:00 (-9), 2027-08-01 03:00 (3), 2027-10-01 03:00 (3)'],
  ['R7', '2027-03-01', '0 3 1 */3 *', 'always, UTC', 'too late -2 to 59 (2027-07-01: -1)', 'too late -28 to 33 (2027-07-01: -27)', 'too late -47 to 14 (2027-07-01: -46)', '90, 64, 45', '2027-04-01 03:00 (33), 2027-07-01 03:00 (-27), 2027-10-01 03:00 (-28)'],
  ['R8', '2027-03-01', '0 3 */60 * *', 'always, UTC', 'in time 59 to 62', 'in time 33 to 36', 'in time 14 to 17', '45', '2027-04-01 03:00 (33), 2027-05-01 03:00 (34), 2027-06-01 03:00 (33)'],
  ['R9', '2027-03-01', '0 3 31 */2 *', 'always, UTC', 'too late -94 to 60 (2028-01-31: -94)', 'too late -120 to 34 (2028-01-31: -120)', 'too late -139 to 15 (2027-05-31: -16)', '90, 64, 45', '2027-03-31 03:00 (34), 2027-05-31 03:00 (3), 2027-07-31 03:00 (3)'],
  ['R10', '2027-03-01', '0 3 30 * *', 'always, UTC', 'in time 30 to 61', 'tight 4 to 35', 'too late -15 to 16 (2028-03-30: -15)', '90, 64, 45', '2027-03-30 03:00 (35), 2027-04-30 03:00 (33), 2027-05-30 03:00 (34)'],
  ['R11', '2027-03-01', '0 3 31 2 *', 'always, UTC', 'never runs', 'never runs', 'never runs', '–', 'none'],
  ['R12', '2027-03-01', '0 3 29 2 *', 'always, UTC', 'too late -1371 to -275 (2028-02-29: -275)', 'too late -1397 to -301 (2028-02-29: -301)', 'too late -1416 to -320 (2028-02-29: -320)', '90, 64, 45', '2028-02-29 03:00 (-301), 2032-02-29 03:00 (-1397)'],
  ['R13', '2027-02-28', '30 2 28 * *', 'always, Europe/Berlin', 'in time 59 to 62', 'in time 33 to 36', 'in time 14 to 17', '45', '2027-03-28 03:30 (36), 2027-04-28 02:30 (33), 2027-05-28 02:30 (34)'],
  ['R14', '2027-09-01', '0 3 1 */2 *', 'always, Europe/Berlin', 'in time 28 to 31', 'tight 2 to 5', 'too late -17 to -14 (2027-11-01: -17)', '90, 64, 45', '2027-11-01 03:00 (2), 2028-01-01 03:00 (3), 2028-03-01 03:00 (4)'],
  ['R15', '2027-02-14', '30 2 14 * *', 'always, America/New_York', 'in time 59 to 62', 'in time 33 to 36', 'in time 14 to 17', '45', '2027-03-14 03:30 (36), 2027-04-14 02:30 (33), 2027-05-14 02:30 (34)'],
  ['R16', '2027-03-01', '0 3 * * *', 'always, UTC', 'too often', 'too often', 'too often', '–', '2027-03-02 03:00, 2027-03-03 03:00, 2027-03-04 03:00'],
  ['R17', '2027-03-01', '0 3 1 */2 1', 'always, UTC', 'in time 52 to 89', 'in time 26 to 63', 'in time 7 to 44', '45', '2027-03-08 03:00 (57), 2027-03-15 03:00 (57), 2027-03-22 03:00 (57)'],
  ['R18', '2027-03-01', '0 3 1 */2 *', 'third, UTC', 'too late -30 to 30 (2029-05-01: -30)', 'tight 2 to 5, date', 'too late -17 to -14 (2027-05-01: -16)', '90, 64, 45', '2027-05-01 03:00 (3), 2027-07-01 03:00 (3), 2027-09-01 03:00 (2)'],
  ['R19', '2027-03-20', '0 3 1 */2 *', 'third, UTC', 'too late -30 to 30 (2027-07-01: -13)', 'too late -39 to 5 (2027-07-01: -39)', 'too late -17 to 3 (2027-07-01: -16)', '90, 64, 45', '2027-07-01 03:00 (-39), 2027-09-01 03:00 (2), 2027-11-01 03:00 (3)'],
  ['R20', '2027-03-01', '0 3 1 1 *', 'always, UTC', 'too late -276 to -216 (2028-01-01: -216)', 'too late -302 to -242 (2028-01-01: -242)', 'too late -321 to -261 (2028-01-01: -261)', '90, 64, 45', '2028-01-01 03:00 (-242), 2029-01-01 03:00 (-302), 2030-01-01 03:00 (-301)'],
  ['R21', '2027-03-01', '0 3 * * 1', 'third, UTC', 'in time 27', 'in time 15', 'in time 10', '–', '2027-04-19 03:00 (15), 2027-06-07 03:00 (15), 2027-07-26 03:00 (15)'],
  ['R22', 'BADSSL_WILDCARD_LEAF', '0 3 1 */2 *', 'always, UTC', 'in time 28 to 55', 'tight 2 to 29', 'too late -17 to 10 (2026-11-01: -16)', '90, 64, 45', '2026-09-01 03:00 (29), 2026-11-01 03:00 (3), 2027-01-01 03:00 (3)'],
  ['R23', '2027-02-10', '0 3 1 */2 *', 'always, UTC', 'in time 28 to 71', 'tight 2 to 45', 'too late -17 to 26 (2027-05-01: -16)', '90, 64, 45', '2027-03-01 03:00 (45), 2027-05-01 03:00 (3), 2027-07-01 03:00 (3)'],
  ['R24', '2027-03-01', '0 3 1 */2 *', '30d, UTC', 'too late -30 to 30 (2029-05-01: -30)', 'tight 2 to 5, date', 'too late -17 to -14 (2027-05-01: -16)', '90, 64, 45', '2027-05-01 03:00 (3), 2027-07-01 03:00 (3), 2027-09-01 03:00 (2)'],
  ['R25', '2027-03-01', '0 3 1,15 * *', 'third, UTC', 'in time 14 to 30', 'in time 16 to 20', 'too late 0 to 15 (2029-04-01: 0)', '90, 45', '2027-04-15 03:00 (19), 2027-06-01 03:00 (17), 2027-07-15 03:00 (20)'],
  ['R26', 'BADSSL_WILDCARD_LEAF', '0 0,12 * * *', 'third, UTC', 'in time 29 to 30', 'in time 20 to 21', 'in time 14 to 15', '–', '2026-09-10 00:00 (20), 2026-10-23 00:00 (21), 2026-12-05 00:00 (21)'],
  ['A1', '2027-03-01', '1 day after issue', '–', 'too often', 'too often', 'too often', '–', '2027-03-02 00:00'],
  ['A30', '2027-03-01', '30 days after issue', '–', 'in time 60', 'in time 34', 'in time 15', '–', '2027-03-31 00:00 (34)'],
  ['A55', '2027-03-01', '55 days after issue', '–', 'in time 35', 'in time 9', 'too late -10 (2027-04-25: -10)', '–', '2027-04-25 00:00 (9)'],
  ['A60', '2027-03-01', '60 days after issue', '–', 'in time 30', 'tight 4', 'too late -15 (2027-04-30: -15)', '–', '2027-04-30 00:00 (4)'],
  ['A64', '2027-03-01', '64 days after issue', '–', 'in time 26', 'too late 0 (2027-05-04: 0)', 'too late -19 (2027-05-04: -19)', '–', '2027-05-04 00:00 (0)'],
  ['A83', '2027-03-01', '83 days after issue', '–', 'in time 7', 'too late -19 (2027-05-23: -19)', 'too late -38 (2027-05-23: -38)', '–', '2027-05-23 00:00 (-19)'],
  ['B5', '2027-03-01', '5 days before the end', '–', 'tight 5', 'tight 5', 'tight 5', '–', '2027-04-29 00:00 (5)'],
  ['B30', '2027-03-01', '30 days before the end', '–', 'in time 30', 'in time 30', 'in time 30', '–', '2027-04-04 00:00 (30)'],
  ['B45', '2027-03-01', '45 days before the end', '–', 'in time 45', 'in time 45', 'too often', '–', '2027-03-20 00:00 (45)'],
  ['B60', '2027-03-01', '60 days before the end', '–', 'in time 60', 'in time 60', 'too often', '–', '2027-03-05 00:00 (60)'],
  ['B83', '2027-03-01', '83 days before the end', '–', 'in time 83', 'too often', 'too often', '–', '2027-02-10 00:00'],
];

const NOW = Date.UTC(2027, 0, 1);

async function certificate(pem: string, now: number) {
  return { report: await analyzeChain(pem, now), now };
}

function formOf(issued: string, rule: string, jobAndZone: string): RenewalForm {
  const form: RenewalForm = { ...DEFAULT_FORM, start: 'date', date: issued, lifetime: '64' };
  if (!/^\d{4}-/.test(issued)) form.start = 'certificate';
  const days = /^(\d+) days? (after issue|before the end)$/.exec(rule);
  if (days) return { ...form, rule: days[2] === 'after issue' ? 'after' : 'before', days: days[1] };
  const [job, zone] = jobAndZone.split(', ');
  return { ...form, rule: 'cron', cron: rule, zone, job: job as Job };
}

async function run(form: RenewalForm, pem?: string, now = NOW): Promise<RenewalReport> {
  const result = await checkRenewal(form, pem ? await certificate(pem, now) : undefined);
  if (!result.ok) throw new Error(`${result.field}: ${result.error}`);
  return result;
}

const WORDS = { ok: 'in time', tight: 'tight', late: 'too late', often: 'too often', never: 'never runs' };

/** A tile in the words of the spec's table. */
function cell(tile: RenewalTile): string {
  if (tile.state === 'often' || tile.state === 'never') return WORDS[tile.state];
  const range = tile.min === tile.max ? `${tile.min}` : `${tile.min} to ${tile.max}`;
  const late = tile.firstLate ? ` (${tile.firstLate.local.slice(0, 10)}: ${tile.firstLate.daysLeft})` : '';
  const date = tile.state === 'tight' && tile.dateDependent ? ', date' : '';
  return `${WORDS[tile.state]} ${range}${late}${date}`;
}

const tileOf = (report: RenewalReport, days: number) => report.tiles.find((t) => t.seconds === days * 86_400)!;

describe('the reference table', () => {
  it('has all 37 cases', () => expect(TABLE).toHaveLength(37));

  it.each(TABLE)('%s: issued %s, %s, %s', async (_, issued, rule, job, d90, d64, d45, noRetry, first) => {
    const pem = (fixtures as Record<string, string>)[issued];
    const report = await run(formOf(issued, rule, job), pem);
    expect([90, 64, 45].map((d) => cell(tileOf(report, d)))).toEqual([d90, d64, d45]);

    const list = report.tiles.filter((t) => t.noRetry && [90, 64, 45].includes(t.days)).map((t) => t.days);
    expect(list.join(', ') || '–').toBe(noRetry);

    const tile = tileOf(report, 64);
    if (first === 'none') expect(tile.renewals).toEqual([]);
    else {
      const wanted = first.split(', ');
      const shown = tile.renewals.slice(0, wanted.length).map((r) => {
        return wanted[0].includes('(') ? `${r.local} (${r.daysLeft})` : r.local;
      });
      expect(shown).toEqual(wanted);
    }
  });
});

describe('lifetimes outside the three tiles', () => {
  it('S1: the six-day certificate, 160 hours', async () => {
    // No form field takes hours, so this certificate is made up: 2027-03-01, 160 hours.
    const { report, now } = await certificate(fixtures.BADSSL_WILDCARD_LEAF, NOW);
    const notBefore = new Date(Date.UTC(2027, 2, 1));
    const notAfter = new Date(notBefore.getTime() + 160 * 3_600_000 - 1000);
    const made = { ...report, certs: [{ ...report.certs[0], notBefore, notAfter }] };
    const form = formOf('certificate', '0 0,12 * * *', 'third, UTC');
    const result = await checkRenewal(form, { report: made, now });
    if (!result.ok) throw new Error(result.error);
    expect(result.tiles[0]).toMatchObject({ label: 'This certificate (160 hours)', state: 'ok' });
    expect(result.runs[0]).toMatchObject({ local: '2027-03-04 12:00', daysLeft: 3 });
  });

  it('S2: DEMO_LEAF, 1,826 days, 30 days before the end', async () => {
    const report = await run(formOf('certificate', '30 days before the end', '–'), fixtures.DEMO_LEAF);
    expect(report.tiles[0]).toMatchObject({ label: 'This certificate (1,826 days)', state: 'ok', min: 30, max: 30 });
    expect(report.runs[0]).toMatchObject({ daysLeft: 30 });
    expect(report.runs[0].local.slice(0, 10)).toBe('2031-05-02');
  });

  it('S3: BADSSL_EXPIRED_LEAF, 4 days', async () => {
    const report = await run(formOf('certificate', '0 0,12 * * *', 'third, UTC'), fixtures.BADSSL_EXPIRED_LEAF);
    expect(report.tiles[0]).toMatchObject({ label: 'This certificate (4 days)', state: 'ok', min: 1, max: 2 });
    expect(report.runs[0].local).toBe('2015-04-11 12:00');
  });

  it('an entered lifetime gets its own tile in front', async () => {
    const report = await run({ ...DEFAULT_FORM, lifetime: '199' });
    expect(report.tiles.map((t) => t.label)).toEqual(['Your certificate (199 days)', '90 days', '64 days', '45 days']);
    expect((await run({ ...DEFAULT_FORM, lifetime: '90' })).tiles).toHaveLength(3);
  });
});

describe('pasted certificates', () => {
  const R22 = formOf('certificate', '0 3 1 */2 *', 'always, UTC');
  const R26 = formOf('certificate', '0 0,12 * * *', 'third, UTC');
  const B30 = formOf('certificate', '30 days before the end', '–');
  const LEAF = fixtures.BADSSL_WILDCARD_LEAF;
  const ids = (r: RenewalReport) => r.notes.map((n) => n.id);
  const text = (r: RenewalReport, id: string) => r.notes.find((n) => n.id === id)?.text;

  it('C1: 90 days, no fourth tile, nothing missed yet', async () => {
    const r = await run(R22, LEAF, Date.UTC(2026, 7, 15));
    expect(r.lifetime).toBe('90 days');
    expect(r.tiles.map((t) => t.label)).toEqual(['90 days', '64 days', '45 days']);
    expect(ids(r)).toEqual(['no-retry']);
  });

  it('C2: the first renewal is in the past', async () => {
    const r = await run(R22, LEAF, Date.UTC(2026, 9, 1));
    expect(text(r, 'missed')).toBe(
      'This rule should have replaced this certificate on 2026-09-01. If the server still uses it, the job did not run, it failed, or the server was not reloaded.',
    );
    expect(ids(r)).not.toContain('ended');
  });

  it('C3: the certificate has ended', async () => {
    const r = await run(R22, LEAF, NOW);
    expect(text(r, 'ended')).toBe(
      'This certificate ended on 2026-10-26. The answers show what the rule does from its issue date on.',
    );
    expect(text(r, 'missed')).toContain('on 2026-09-01.');
  });

  it('C4: certbot renew, before its first renewal', async () => {
    const r = await run(R26, LEAF, Date.UTC(2026, 8, 20));
    expect(ids(r)).not.toContain('missed');
    expect(r.runs[0]).toMatchObject({ local: '2026-09-27 00:00', daysLeft: 29 });
  });

  it('C5: the leaf of a chain in the wrong order', async () => {
    const r = await run(B30, fixtures.DEMO_CHAIN_ROOT_FIRST);
    expect(r.lifetime).toBe('1,826 days');
    expect(r.runs[0].local.slice(0, 10)).toBe('2031-05-02');
    expect(text(r, 'other-ca')).toBe(
      "Let's Encrypt did not issue this certificate. The 64 and 45 days are its plan. For every public authority the limit is 100 days from 2027-03-15 and 47 days from 2029-03-15.",
    );
  });

  it.each(['DEMO_ROOT', 'LE_R11_CHAIN'] as const)('C6: %s is no server certificate', async (name) => {
    expect(await checkRenewal(B30, await certificate(fixtures[name], NOW))).toEqual({
      ok: false,
      field: 'certificate',
      error: 'This is the certificate of an authority, not of a server. Paste the first certificate of your fullchain.pem.',
    });
  });

  it('C7: self-signed', async () => {
    const r = await run(B30, fixtures.BADSSL_SELF_SIGNED_LEAF);
    expect(r.lifetime).toBe('730 days');
    expect(r.runs[0].local.slice(0, 10)).toBe('2028-06-27');
    expect(text(r, 'self-signed')).toBe('This certificate is self-signed. These limits do not apply to it.');
    expect(ids(r)).not.toContain('other-ca');
  });

  it('C8: not valid yet', async () => {
    const r = await run(formOf('certificate', '60 days after issue', '–'), fixtures.DEMO_LEAF_NOT_YET_VALID);
    expect(r.lifetime).toBe('366 days');
    expect(r.runs[0]).toMatchObject({ daysLeft: 306 });
    expect(r.runs[0].local.slice(0, 10)).toBe('2028-03-01');
    expect(text(r, 'not-yet')).toMatch(/^This certificate is not valid before \d{4}-\d{2}-\d{2}\.$/);
    expect(ids(r)).toContain('other-ca');
  });

  it('C9: a private key above the certificate changes nothing', async () => {
    expect(await run(B30, fixtures.KEY_AND_CERT)).toEqual(await run(B30, fixtures.DEMO_LEAF));
  });

  it('C10: no certificate in the text', async () => {
    const wanted = { ok: false, field: 'certificate', error: 'Paste a certificate above first.' };
    expect(await checkRenewal(B30, await certificate('hello', NOW))).toEqual(wanted);
    expect(await checkRenewal(B30)).toEqual(wanted);
  });

  it('C11: two server certificates in one text', async () => {
    const pem = `${fixtures.DEMO_LEAF}\n${fixtures.BADSSL_WILDCARD_LEAF}`;
    const { report } = await certificate(pem, NOW);
    const leaf = report.certs.find((c) => c.role === 'leaf')!;
    const r = await run(B30, pem);
    expect(r.startsAt).toBe(leaf.notBefore.getTime() / 1000);
  });

  it("a certificate of Let's Encrypt gets no note about its issuer", async () => {
    expect(ids(await run(B30, LEAF))).not.toContain('other-ca');
  });
});

describe('reading the cron line', () => {
  it.each([
    ['0 0,12 * * * root certbot renew -q', '0 0,12 * * *', 'third'],
    ['0 3 1 */2 * certbot renew --force-renewal', '0 3 1 */2 *', 'always'],
    ['0 3 1 */2 * certbot renew --force-renew', '0 3 1 */2 *', 'always'],
    ['0 3 1 */2 * certbot renew --renew-by-default', '0 3 1 */2 *', 'always'],
    ['  0\t3 1  * *  /snap/bin/certbot -q renew', '0 3 1 * *', 'third'],
    ['@monthly /opt/renew.sh', '@monthly', 'always'],
    ['@daily certbot renew', '@daily', 'third'],
    ['0 3 1 * *', '0 3 1 * *', 'always'],
    ['0 3 1 * * 7z a backup.7z /etc/letsencrypt', '0 3 1 * *', 'always'],
  ])('%s', (line, expr, job) => {
    expect(parseCronLine(line)).toMatchObject({ ok: true, expr, job });
  });

  it('knows acme.sh', async () => {
    const r = await run({ ...DEFAULT_FORM, cron: '12 3 * * * "/root/.acme.sh"/acme.sh --cron --home "/root/.acme.sh"' });
    expect(r.notes.find((n) => n.id === 'acme-sh')?.text).toBe(
      'acme.sh decides itself when to renew. Use "Days after issue": 30 since version 3.1.3, 60 before.',
    );
  });

  it('explains */60 in the day field', async () => {
    const r = await run({ ...DEFAULT_FORM, cron: '0 3 */60 * *' });
    expect(r.description).toContain('on the 1st of the month');
    expect(r.notes.find((n) => n.id === 'day-step')?.text).toBe(
      '*/60 in the day field does not mean every 60 days. It runs on the 1st of each month.',
    );
    expect((await run({ ...DEFAULT_FORM, cron: '0 3 */31 * *' })).notes.map((n) => n.id)).not.toContain('day-step');
  });

  it('takes the job from the command until one is chosen', async () => {
    const line = '0 0,12 * * * certbot renew -q';
    expect((await run({ ...DEFAULT_FORM, cron: line, job: '' })).job).toBe('third');
    expect((await run({ ...DEFAULT_FORM, cron: line, job: '30d' })).job).toBe('30d');
  });

  it('never returns the command', async () => {
    const r = await run({ ...DEFAULT_FORM, cron: '0 3 1 * * certbot renew --deploy-hook MARKER', job: '' });
    expect(JSON.stringify(r)).not.toContain('MARKER');
    expect(JSON.stringify(r)).not.toContain('certbot');
  });
});

describe('errors name the field', () => {
  const cron = (line: string): Partial<RenewalForm> => ({ rule: 'cron', cron: line });
  it.each<[string, Partial<RenewalForm>, string, string | RegExp]>([
    ['no date', { date: '' }, 'date', 'Enter the day the certificate was issued.'],
    ['a date in another form', { date: '1.3.2027' }, 'date', 'Enter the day the certificate was issued.'],
    ['2027-02-30', { date: '2027-02-30' }, 'date', 'There is no 30 February 2027.'],
    ['lifetime 0', { lifetime: '0' }, 'lifetime', 'Enter a lifetime between 1 and 398 whole days.'],
    ['lifetime 1.5', { lifetime: '1.5' }, 'lifetime', 'Enter a lifetime between 1 and 398 whole days.'],
    ['lifetime 399', { lifetime: '399' }, 'lifetime', 'Enter a lifetime between 1 and 398 whole days.'],
    ['lifetime as text', { lifetime: 'ninety' }, 'lifetime', 'Enter a lifetime between 1 and 398 whole days.'],
    ['N is 0', { rule: 'before', days: '0' }, 'days', 'Enter a whole number of days, 1 or more.'],
    ['N is negative', { rule: 'after', days: '-3' }, 'days', 'Enter a whole number of days, 1 or more.'],
    ['N is 1.5', { rule: 'after', days: '1.5' }, 'days', 'Enter a whole number of days, 1 or more.'],
    ['N is empty', { rule: 'after', days: '' }, 'days', 'Enter a whole number of days, 1 or more.'],
    ['N is 398', { rule: 'before', days: '398' }, 'days', 'Enter at most 397 days.'],
    ['an empty cron line', cron('  '), 'cron', 'Enter a cron line, for example 0 3 1 * *.'],
    ['four fields', cron('0 3 1 */2'), 'cron', /^Expected 5 fields .*found 4\.$/],
    ['hour 25', cron('0 25 * * *'), 'cron', 'Value out of range in the hour field: allowed 0–23.'],
    ['six fields', cron('0 0 3 1 * *'), 'cron', 'This line has six time fields. A crontab uses five, without seconds.'],
    ['six fields and a command', cron('0 0 3 1 * * /opt/renew.sh'), 'cron', 'This line has six time fields. A crontab uses five, without seconds.'],
    ['a comment', cron('# 0 3 1 * *'), 'cron', 'This line is a comment, so cron ignores it. Remove the #.'],
    ['MAILTO', cron('MAILTO=x'), 'cron', 'This is a setting, not a schedule. Paste the line with the five time fields.'],
    ['PATH', cron('PATH = /usr/bin'), 'cron', 'This is a setting, not a schedule. Paste the line with the five time fields.'],
    ['@reboot', cron('@reboot certbot renew'), 'cron', '@reboot runs only when the server starts, so there is no date to check.'],
    ['a systemd time', cron('*-*-* 03:00:00'), 'cron', 'This looks like a systemd timer. Write the same time as a cron line, for example 0 3 * * *.'],
    ['OnCalendar', cron('OnCalendar=daily'), 'cron', 'This looks like a systemd timer. Write the same time as a cron line, for example 0 3 * * *.'],
    ['an unknown zone', { zone: 'Mars/Base' }, 'zone', /Mars\/Base/],
  ])('%s', async (_, change, field, error) => {
    const result = await checkRenewal({ ...DEFAULT_FORM, ...change });
    expect(result).toMatchObject({ ok: false, field });
    if (!result.ok) expect(result.error).toEqual(typeof error === 'string' ? error : expect.stringMatching(error));
  });

  it('ignores the fields of the chips that are not chosen', async () => {
    const off = { cron: '', zone: '', days: '30', rule: 'before' as const };
    expect((await checkRenewal({ ...DEFAULT_FORM, ...off })).ok).toBe(true);
    expect((await checkRenewal({ ...DEFAULT_FORM, days: '' })).ok).toBe(true);
  });
});

describe('summary and sentences', () => {
  const line = async (form: Partial<RenewalForm>) => (await run({ ...DEFAULT_FORM, ...form })).summary;

  it('the example at the start', async () => {
    expect(await line({})).toBe('90 days: in time; 64 days: tight (2 days left); 45 days: too late.');
  });

  it('the other words', async () => {
    expect(await line({ cron: '0 3 * * *' })).toBe('90 days: too often; 64 days: too often; 45 days: too often.');
    expect(await line({ cron: '0 3 31 2 *' })).toBe('This rule never runs, so nothing is renewed.');
    expect(await line({ rule: 'after', days: '63' })).toContain('64 days: tight (1 day left)');
    expect(await line({ lifetime: '120', cron: '0 3 1 * *', job: '30d' })).toContain(
      'Your certificate (120 days): tight (depends on the issue date)',
    );
  });

  it('a line for every tile', async () => {
    const lines = async (form: Partial<RenewalForm>) => (await run({ ...DEFAULT_FORM, ...form })).tiles.map((t) => t.line);
    expect(await lines({})).toEqual([
      '28 to 31 days left at each renewal',
      'Only 2 days left at the closest renewal',
      'The certificate ends 16 days before the renewal on 2027-05-01',
    ]);
    expect(await lines({ rule: 'after', days: '64' })).toEqual([
      '26 days left at each renewal',
      'The certificate ends before the renewal on 2027-05-04, by a few hours',
      'The certificate ends 19 days before the renewal on 2027-05-04',
    ]);
    expect((await lines({ cron: '0 3 * * *' }))[0]).toBe(
      "Let's Encrypt allows 5 certificates for the same names in 7 days",
    );
    expect((await lines({ cron: '0 3 31 2 *' }))[0]).toBe('This schedule has no run in the next 5 years');
    expect((await lines({ lifetime: '120', cron: '0 3 1 * *', job: '30d' }))[0]).toBe(
      'In time for this issue date, but not for every date',
    );
  });

  it('the notes of the example', async () => {
    expect((await run(DEFAULT_FORM)).notes).toEqual([
      {
        id: 'no-retry',
        text: 'If one renewal fails, the next try comes after the certificate has ended (at 90, 64 and 45 days).',
      },
    ]);
    const monthly = await run({ ...DEFAULT_FORM, cron: '0 3 1 * *', job: 'third' });
    expect(monthly.notes.find((n) => n.id === 'date')?.text).toBe(
      'A certificate issued on another day can miss its renewal with this schedule. Let the job run every day.',
    );
  });

  it('gives six renewals with both dates', async () => {
    const r = await run(DEFAULT_FORM);
    expect(r.runs).toHaveLength(6);
    expect(r.runs[0]).toMatchObject({ local: '2027-05-01 03:00', endsLocal: '2027-05-04 00:00', daysLeft: 3, late: false });
  });
});

describe('the clock is read by nobody', () => {
  it('the same answer whatever the time of day is', async () => {
    const real = Date.now;
    const before = JSON.stringify(await run(DEFAULT_FORM));
    Date.now = () => Date.UTC(2031, 5, 5);
    try {
      expect(JSON.stringify(await run(DEFAULT_FORM))).toBe(before);
    } finally {
      Date.now = real;
    }
  });
});

describe('the share link', () => {
  const back = async (form: RenewalForm) => {
    const report = await run(form);
    const hash = buildRenewalHash(report)!;
    return { hash, form: await readRenewalHash(hash), report };
  };

  it('carries a cron rule', async () => {
    const { hash, form, report } = await back({ ...DEFAULT_FORM, zone: 'Europe/Berlin' });
    expect(hash).toBe('#renew=1&d=2027-03-01&l=64&r=cron&c=0%203%201%20*%2F2%20*&z=Europe%2FBerlin&j=always');
    expect(form).toMatchObject({ ok: true });
    if (form?.ok) expect((await run(form.form)).summary).toBe(report.summary);
  });

  it('carries a rule in days', async () => {
    const { hash, form } = await back({ ...DEFAULT_FORM, rule: 'before', days: ' 30 ' });
    expect(hash).toBe('#renew=1&d=2027-03-01&l=64&r=before&n=30');
    expect(form).toEqual({ ok: true, form: { ...DEFAULT_FORM, rule: 'before', days: '30' } });
  });

  it('holds the five fields, never the command', async () => {
    const { hash } = await back({ ...DEFAULT_FORM, cron: '0 0,12 * * * root certbot renew --deploy-hook MARKER', job: '' });
    expect(hash).toContain('&c=0%200%2C12%20*%20*%20*&');
    expect(hash).toContain('&j=third');
    expect(hash).not.toContain('MARKER');
  });

  it('holds day and lifetime of a pasted certificate and nothing else of it', async () => {
    const form = formOf('certificate', '30 days before the end', '–');
    const report = await run(form, fixtures.BADSSL_WILDCARD_LEAF);
    expect(buildRenewalHash(report)).toBe('#renew=1&d=2026-07-28&l=90&r=before&n=30');
  });

  it('is not offered for a lifetime that no field can hold', async () => {
    const form = formOf('certificate', '30 days before the end', '–');
    expect(buildRenewalHash(await run(form, fixtures.DEMO_LEAF))).toBeNull();
  });

  it('is somebody else’s when it does not start with renew', async () => {
    for (const hash of ['', '#', '#playground', '#ip=10.0.0.1']) expect(await readRenewalHash(hash)).toBeNull();
  });

  it.each([
    '#renew=1',
    '#renew=2&d=2027-03-01&l=64&r=before&n=30',
    '#renew=1&d=2027-02-30&l=64&r=before&n=30',
    '#renew=1&d=2027-03-01&l=999&r=before&n=30',
    '#renew=1&d=2027-03-01&l=64&r=sometimes&n=30',
    '#renew=1&d=2027-03-01&l=64&r=before&n=x',
    '#renew=1&d=2027-03-01&l=64&r=cron&c=0%203%201%20*&z=UTC&j=always',
    '#renew=1&d=2027-03-01&l=64&r=cron&c=0%203%201%20*%20*%20rm%20-rf&z=UTC&j=always',
    '#renew=1&d=2027-03-01&l=64&r=cron&c=0%203%201%20*%20*&z=Mars&j=always',
    '#renew=1&d=2027-03-01&l=64&r=cron&c=0%203%201%20*%20*&z=UTC&j=never',
    '#renew=1&d=%E0%A4%A&l=64&r=before&n=30',
    `#renew=1&d=2027-03-01&l=64&r=before&n=30&x=${'1'.repeat(300)}`,
  ])('is refused when a value is wrong: %s', async (hash) => {
    expect(await readRenewalHash(hash)).toEqual({ ok: false, error: 'This link is not complete.' });
  });
});

describe('speed', () => {
  it.each([
    ['* * * * *', '30d'],
    ['* * * * *', 'always'],
    ['* * 29 2 *', 'third'],
    ['0 3 1 * *', 'always'],
    ['*/7 1-5 * * 1', 'third'],
    ['0 3 31 2 *', 'always'],
  ])('%s as %s answers in well under two seconds', async (cron, job) => {
    const t0 = performance.now();
    await run({ ...DEFAULT_FORM, cron, job: job as Job, zone: 'America/New_York' });
    expect(performance.now() - t0).toBeLessThan(2000);
  });
});
