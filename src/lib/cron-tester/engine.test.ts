import { describe, it, expect } from 'vitest';
import { explain, nextRunEpochSeconds, nextRuns, matchesAt } from './engine';

describe('explain — "every N" is only claimed when the list really tiles the field', () => {
  it('does not fabricate "Every 45 minutes" for 0,45 (the real gap is 15 minutes)', () => {
    expect(explain('0,45 * * * *').description).toBe('Minute 0 and 45 of every hour.');
  });

  it('does not fabricate "Every 59 minutes" for 0,59', () => {
    expect(explain('0,59 * * * *').description).toBe('Minute 0 and 59 of every hour.');
  });

  it('does not fabricate "Every 23 hours" for hours 0,23', () => {
    expect(explain('0 0,23 * * *').description).toBe('At 00:00 and 23:00.');
  });

  it('enumerates */5 hours honestly — 20:00 → 00:00 is a 4-hour gap, not 5', () => {
    expect(explain('0 */5 * * *').description).toBe(
      'At 00:00, 05:00, 10:00, 15:00, and 20:00.',
    );
  });

  it('still says "Every 15 minutes" for a genuinely tiling list', () => {
    expect(explain('0,15,30,45 * * * *').description).toBe('Every 15 minutes.');
  });

  it('still says "Every N" for real step expressions that tile', () => {
    expect(explain('*/5 * * * *').description).toBe('Every 5 minutes.');
    expect(explain('*/15 * * * *').description).toBe('Every 15 minutes.');
    expect(explain('0 */2 * * *').description).toBe('Every 2 hours at :00.');
    expect(explain('0 */6 * * *').description).toBe('Every 6 hours at :00.');
  });
});

describe('nextRunEpochSeconds', () => {
  it('returns a real epoch for the next local midnight after `from`', () => {
    const from = '2026-07-19T10:00:00Z';
    const [first] = nextRunEpochSeconds('0 0 * * *', 1, from);
    // Cron expressions are local-time based (matching real crontab semantics —
    // see the documented UTC-vs-local fix in cron-tester's verify engine), so
    // assert on local wall-clock fields rather than a hardcoded UTC epoch.
    const d = new Date(first * 1000);
    expect(d.getHours()).toBe(0);
    expect(d.getMinutes()).toBe(0);
    expect(d.getSeconds()).toBe(0);
    expect(d.getTime()).toBeGreaterThan(Date.parse(from));
  });

  it('returns an empty array for an invalid expression', () => {
    expect(nextRunEpochSeconds('not a cron expression')).toEqual([]);
  });

  it('returns an empty array for @reboot (no schedulable times)', () => {
    expect(nextRunEpochSeconds('@reboot')).toEqual([]);
  });

  it('respects the requested count', () => {
    const runs = nextRunEpochSeconds('0 0 * * *', 3, '2026-07-19T10:00:00Z');
    expect(runs).toHaveLength(3);
    expect(runs[1]).toBeGreaterThan(runs[0]);
    expect(runs[2]).toBeGreaterThan(runs[1]);
  });
});

/* ── Timezone ────────────────────────────────────────────────────────────────
 * A crontab fires on the wall clock of the HOST's timezone. This engine matched
 * against Date#getHours(), i.e. the visitor's laptop — a defensible default
 * (see verify.ts's local-time note) that was never labelled, so a next-run time
 * computed in Asia/Calcutta was presented as fact to someone whose job runs in
 * a UTC container. The zone is now explicit, selectable, and reported back.
 * ------------------------------------------------------------------------- */

describe('timezone — explicit, selectable, reported', () => {
  const at = (iso: string) => Math.floor(Date.parse(iso) / 1000);
  const from = '2026-03-07T12:00:00.000Z'; // Saturday before US spring-forward

  it('omitting the option keeps the runtime zone — no behaviour change', () => {
    const runtime = Intl.DateTimeFormat().resolvedOptions().timeZone;
    expect(nextRunEpochSeconds('0 2 * * *', 1, from)).toEqual(
      nextRunEpochSeconds('0 2 * * *', 1, from, { timeZone: runtime }),
    );
  });

  it('an explicit zone changes the instant', () => {
    // 02:00 UTC on the 8th.
    expect(nextRunEpochSeconds('0 2 * * *', 1, from, { timeZone: 'UTC' })[0]).toBe(
      at('2026-03-08T02:00:00Z'),
    );
    // 09:00 IST on the 8th = 03:30Z.
    expect(nextRunEpochSeconds('0 9 * * *', 1, from, { timeZone: 'Asia/Kolkata' })[0]).toBe(
      at('2026-03-08T03:30:00Z'),
    );
  });

  it('spring-forward: a wall time that does not exist is skipped', () => {
    // 02:00 EST would be 07:00Z, but 2026-03-08 has no 02:xx wall hour in New
    // York, so the next fire is 02:00 EDT on the 9th = 06:00Z. The old
    // setMinutes(+1) walk lost the hour and returned nothing for that day.
    expect(nextRunEpochSeconds('0 2 * * *', 1, from, { timeZone: 'America/New_York' })[0]).toBe(
      at('2026-03-09T06:00:00Z'),
    );
  });

  it('fall-back: a repeated wall time fires once, on its first occurrence', () => {
    const f = '2026-11-01T00:00:00.000Z';
    const runs = nextRunEpochSeconds('30 1 * * *', 2, f, { timeZone: 'America/New_York' });
    expect(runs[0]).toBe(at('2026-11-01T05:30:00Z')); // 01:30 EDT
    expect(runs[1]).not.toBe(at('2026-11-01T06:30:00Z')); // not the 01:30 EST repeat
  });

  it('matchesAt honours the zone', () => {
    const t = new Date('2026-03-08T03:30:00Z'); // 09:00 IST
    expect(matchesAt('0 9 * * *', t, { timeZone: 'Asia/Kolkata' })).toBe(true);
    expect(matchesAt('0 9 * * *', t, { timeZone: 'UTC' })).toBe(false);
  });

  it('nextRuns renders the wall time of the chosen zone', () => {
    const [s] = nextRuns('0 9 * * *', 1, from, { timeZone: 'Asia/Kolkata' });
    expect(s).toMatch(/09:00/);
    const [u] = nextRuns('0 9 * * *', 1, from, { timeZone: 'UTC' });
    expect(u).toMatch(/09:00/); // same wall time, different instant
  });

  it('explain reports the zone it actually used, so the UI can label it', () => {
    expect(explain('0 9 * * *', { timeZone: 'Asia/Kolkata' }).timeZone).toBe('Asia/Kolkata');
    expect(explain('0 9 * * *', { timeZone: 'UTC' }).timeZone).toBe('UTC');
    expect(explain('0 9 * * *').timeZone).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone);
  });

  it('an unknown zone is a friendly error, never a throw', () => {
    const bad = { timeZone: 'Mars/Olympus' };
    expect(() => explain('* * * * *', bad)).not.toThrow();
    const r = explain('* * * * *', bad);
    expect(r.valid).toBe(false);
    expect(r.error).toMatch(/Mars\/Olympus/);
    expect(nextRunEpochSeconds('* * * * *', 1, from, bad)).toEqual([]);
    expect(nextRuns('* * * * *', 1, from, bad)).toEqual([]);
    expect(matchesAt('* * * * *', new Date(from), bad)).toBe(false);
  });

  it('a half-hour zone lands on :30, not :00', () => {
    // Regression guard for any future "offset in whole hours" shortcut.
    const [r] = nextRunEpochSeconds('0 0 * * *', 1, from, { timeZone: 'Asia/Kolkata' });
    expect(new Date(r * 1000).toISOString()).toBe('2026-03-07T18:30:00.000Z');
  });
});

describe('next-run search — day/hour jumping', () => {
  const from = '2026-01-01T00:00:00.000Z';

  it('a never-firing expression answers fast', () => {
    // ~30-50ms typical, against ~512ms for the old exhaustive minute walk. The
    // bound is 150ms rather than the measured figure: the day jump deliberately
    // stops short of midnight near a possible DST transition (see
    // DST_MARGIN_MIN), which costs a few extra hops per skipped day, and a
    // tight bound would make this flaky on a loaded machine. What matters is
    // that it stays well inside the playground's 150ms debounce.
    const t0 = performance.now();
    expect(nextRunEpochSeconds('0 0 30 2 *', 1, from, { timeZone: 'UTC' })).toEqual([]);
    expect(performance.now() - t0).toBeLessThan(150);
  });

  it('a sparse but real expression is still found years out', () => {
    expect(nextRunEpochSeconds('0 0 29 2 *', 1, from, { timeZone: 'UTC' })[0]).toBe(
      Math.floor(Date.parse('2028-02-29T00:00:00Z') / 1000),
    );
  });

  it('jumping never skips a run — agrees with an exhaustive minute walk', () => {
    // The invariant: a jump may only skip candidates the field test would have
    // rejected anyway. These expressions between them exercise every jump path
    // — month-restricted, day-of-month, the day-of-month/day-of-week OR rule,
    // hour-restricted, and a dense minute field.
    for (const expr of [
      '15 3 1,15 * 1', // OR rule: 1st, 15th, AND every Monday
      '0 0 29 2 *', //    leap day only
      '*/7 */5 * * *', //  step fields
      '30 4 1 1 *', //     one minute a year
      '0 0 * * 0', //      Sundays
      '* * * * *', //      every minute
    ]) {
      const jumped = nextRunEpochSeconds(expr, 8, from, { timeZone: 'America/New_York' });
      const walked = exhaustiveWalk(expr, 8, from, 'America/New_York');
      expect(jumped, `mismatch for ${expr}`).toEqual(walked);
    }
  }, 30_000);

  it('jumping is DST-safe — it cannot tunnel over a transition', () => {
    // Around both 2026 US transitions, jumped and walked must still agree.
    for (const f of ['2026-03-07T00:00:00.000Z', '2026-10-31T00:00:00.000Z']) {
      for (const expr of ['0 2 * * *', '30 1 * * *', '0 * * * *']) {
        expect(
          nextRunEpochSeconds(expr, 6, f, { timeZone: 'America/New_York' }),
          `mismatch for ${expr} from ${f}`,
        ).toEqual(exhaustiveWalk(expr, 6, f, 'America/New_York'));
      }
    }
  });
});

/**
 * Reference implementation: brute-force minute-by-minute over the public
 * matchesAt(), independent of the engine's internal search. Deliberately slow.
 */
function exhaustiveWalk(expr: string, count: number, fromIso: string, timeZone: string): number[] {
  const out: number[] = [];
  let ms = Math.floor(Date.parse(fromIso) / 60000) * 60000 + 60000;
  // Must match the engine's own horizon exactly. A shorter one makes a
  // once-a-year expression find fewer runs and reports a false mismatch.
  const limit = 5 * 366 * 24 * 60;
  let lastKey = '';
  for (let i = 0; i < limit && out.length < count; i++, ms += 60000) {
    if (matchesAt(expr, new Date(ms), { timeZone })) {
      // The engine's fall-back rule for a job with a fixed time.
      const key = new Intl.DateTimeFormat('en-US', {
        timeZone,
        hourCycle: 'h23',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(ms);
      if (key !== lastKey) {
        lastKey = key;
        out.push(Math.floor(ms / 1000));
      }
    }
  }
  return out;
}

describe('day-jump across a DST boundary — regression', () => {
  // The day jump advances by the wall-minutes remaining until midnight. A
  // spring-forward day is only 23 hours, so treating those as real minutes
  // overshot the boundary and skipped the target day's 00:00-00:59 — it
  // returned the run a YEAR later. Every earlier DST test used a wildcard day
  // field, so the day jump never fired and none of them caught it.
  const tz = 'America/New_York';

  it('finds a 00:30 run on the day after spring-forward', () => {
    const want = Math.floor(Date.parse('2026-03-09T04:30:00Z') / 1000); // 00:30 EDT
    expect(matchesAt('30 0 9 3 *', new Date(want * 1000), { timeZone: tz })).toBe(true);
    expect(nextRunEpochSeconds('30 0 9 3 *', 1, '2026-03-07T12:00:00Z', { timeZone: tz })[0]).toBe(
      want,
    );
  });

  it('finds a 00:30 run on the day after fall-back', () => {
    const want = Math.floor(Date.parse('2026-11-02T05:30:00Z') / 1000); // 00:30 EST
    expect(matchesAt('30 0 2 11 *', new Date(want * 1000), { timeZone: tz })).toBe(true);
    expect(nextRunEpochSeconds('30 0 2 11 *', 1, '2026-10-31T12:00:00Z', { timeZone: tz })[0]).toBe(
      want,
    );
  });

  it('day-restricted expressions agree with the exhaustive walk across both transitions', () => {
    // The gap in the earlier equivalence test: these RESTRICT the day fields, so
    // the day jump actually fires while crossing a transition.
    for (const from of ['2026-03-01T00:00:00.000Z', '2026-10-25T00:00:00.000Z']) {
      for (const expr of ['30 0 * * 1', '0 0 9,10 * *', '45 0 1,15 * *', '30 0 * 3,11 0']) {
        expect(
          nextRunEpochSeconds(expr, 4, from, { timeZone: tz }),
          `mismatch for ${expr} from ${from}`,
        ).toEqual(exhaustiveWalk(expr, 4, from, tz));
      }
    }
  });
});

describe('day-of-month / day-of-week: a field starting with "*" means AND (Vixie/cronie DOM_STAR)', () => {
  const from = '2026-10-08T00:00:00Z';
  const iso = (secs: number[]) => secs.map((s) => new Date(s * 1000).toISOString().slice(0, 10));

  it('0 0 */2 * 1 fires only on odd-numbered days that are Mondays', () => {
    expect(iso(nextRunEpochSeconds('0 0 */2 * 1', 5, from, { timeZone: 'UTC' }))).toEqual([
      '2026-10-19', '2026-11-09', '2026-11-23', '2026-12-07', '2026-12-21',
    ]);
    expect(matchesAt('0 0 */2 * 1', new Date('2026-10-09T00:00:00Z'), { timeZone: 'UTC' })).toBe(false);
  });

  it('describes the AND, not an OR', () => {
    const d = explain('0 0 */2 * 1', { timeZone: 'UTC' }).description;
    expect(d).not.toMatch(/or on Monday/);
    expect(d).toMatch(/only on Monday/);
  });

  it('keeps the OR rule when neither field starts with "*"', () => {
    expect(iso(nextRunEpochSeconds('0 0 13 * 5', 2, from, { timeZone: 'UTC' }))).toEqual([
      '2026-10-09', '2026-10-13',
    ]);
  });
});

/* ── Clocks going back ────────────────────────────────────────────────────────
 * One wall hour happens twice. cronie (cron.c, "case negative"; entry.c sets
 * MIN_STAR / HR_STAR) runs a job whose minute or hour field starts with "*" in
 * both hours and never repeats any other job. Each case: line, zone, start, and
 * the first runs in UTC.
 * ------------------------------------------------------------------------- */
describe('clocks going back: a job with * in the minute or hour runs in both hours', () => {
  const NY = 'America/New_York';
  const cases: [string, string, string, string, string[]][] = [
    ['CT1', '0 * * * *', NY, '2027-11-07T04:30Z', ['11-07T05:00', '11-07T06:00', '11-07T07:00']],
    ['CT2', '@hourly', NY, '2027-11-07T04:30Z', ['11-07T05:00', '11-07T06:00', '11-07T07:00']],
    ['CT3', '30 * * * *', NY, '2027-11-07T04:00Z', ['11-07T04:30', '11-07T05:30', '11-07T06:30', '11-07T07:30']],
    ['CT4', '15 */1 * * *', NY, '2027-11-07T05:00Z', ['11-07T05:15', '11-07T06:15', '11-07T07:15']],
    ['CT5', '0 * * * *', 'Europe/Berlin', '2027-10-30T23:30Z', ['10-31T00:00', '10-31T01:00', '10-31T02:00']],
    ['CT6', '0 * * * *', 'Europe/London', '2027-10-30T23:30Z', ['10-31T00:00', '10-31T01:00', '10-31T02:00']],
    ['CT7', '45 * * * *', 'Australia/Lord_Howe', '2027-04-03T13:50Z', ['04-03T14:45', '04-03T15:15', '04-03T16:15']],
    ['CT8', '0,30 1 * * *', NY, '2027-11-07T03:30Z', ['11-07T05:00', '11-07T05:30', '11-08T06:00', '11-08T06:30']],
    ['CT9', '30 1 * * *', NY, '2027-11-07T05:45Z', ['11-08T06:30']],
    ['CT10', '30 1 * * *', NY, '2027-11-07T03:30Z', ['11-07T05:30', '11-08T06:30']],
    ['CT11', '*/30 * * * *', NY, '2027-11-07T04:45Z', ['11-07T05:00', '11-07T05:30', '11-07T06:00', '11-07T06:30', '11-07T07:00', '11-07T07:30']],
    ['CT12', '*/20 1 * * *', NY, '2027-11-07T03:30Z', ['11-07T05:00', '11-07T05:20', '11-07T05:40', '11-07T06:00', '11-07T06:20', '11-07T06:40']],
    ['CT13', '0 0-23 * * *', NY, '2027-11-07T04:30Z', ['11-07T05:00', '11-07T07:00', '11-07T08:00']],
    ['CT14', '0 0 * * *', 'America/Havana', '2027-11-06T12:00Z', ['11-07T04:00', '11-08T05:00']],
    ['CT15', '0 * * * *', 'UTC', '2027-11-07T04:30Z', ['11-07T05:00', '11-07T06:00', '11-07T07:00']],
    ['CT16', '0 * * * *', NY, '2027-03-14T05:30Z', ['03-14T06:00', '03-14T07:00', '03-14T08:00']],
  ];

  for (const [id, expr, timeZone, from, expected] of cases) {
    it(`${id}: ${expr} in ${timeZone} from ${from}`, () => {
      const runs = nextRunEpochSeconds(expr, expected.length, from, { timeZone });
      expect(runs.map((s) => new Date(s * 1000).toISOString().slice(5, 16))).toEqual(expected);
    });
  }
});

describe('clocks going back: a time that the clock shows twice carries the short zone name', () => {
  const NY = 'America/New_York';
  /** What stands between the clock time and " · in …"; '' for an ordinary row. */
  const names = (expr: string, count: number, from: string, timeZone: string) =>
    nextRuns(expr, count, from, { timeZone }).map((row) => /\d\d:\d\d(?: [ap]m)? ?(.*) · /i.exec(row)?.[1]);

  const cases: [string, string, string, string[]][] = [
    ['0 * * * *', NY, '2027-11-07T04:30Z', ['EDT', 'EST', '', '']],
    ['30 * * * *', NY, '2027-11-07T04:00Z', ['', 'EDT', 'EST', '']],
    // Runs once, but the clock shows 01:30 twice: the name says which one.
    ['30 1 * * *', NY, '2027-11-07T03:30Z', ['EDT', '']],
    ['0 * * * *', 'Europe/Berlin', '2027-10-30T22:30Z', ['', 'GMT+2', 'GMT+1', '']],
    ['45 * * * *', 'Australia/Lord_Howe', '2027-04-03T13:50Z', ['GMT+11', 'GMT+10:30', '']],
    ['0 * * * *', 'Antarctica/Troll', '2027-10-30T22:30Z', ['GMT+2', 'GMT+2', 'GMT', 'GMT', '']],
    ['0 * * * *', NY, '2027-03-14T05:30Z', ['', '', '']],
    ['0 * * * *', NY, '2027-06-01T00:30Z', ['', '']],
    ['0 * * * *', 'UTC', '2027-11-07T04:30Z', ['', '']],
  ];
  for (const [expr, timeZone, from, expected] of cases) {
    it(`${expr} in ${timeZone} from ${from}`, () => {
      expect(names(expr, expected.length, from, timeZone)).toEqual(expected);
    });
  }
});
