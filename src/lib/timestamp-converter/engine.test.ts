import { describe, it, expect } from 'vitest';
import { convert } from './engine';
import { examples } from './examples';
import type { TimeResult } from './types';

/**
 * The Unix epoch on which most vectors are anchored:
 * 2018-01-18T01:30:22Z === 1516239022 s === 1516239022000 ms.
 */
const ANCHOR_MS = 1516239022000;

/** Look up a single rendered row by its label. */
function row(result: TimeResult, label: string): string {
  const found = result.rows.find((r) => r.label === label);
  if (!found) throw new Error(`no row labelled "${label}"`);
  return found.value;
}

describe('timestamp-converter convert()', () => {
  describe('epoch length detection (s / ms / µs)', () => {
    it('reads a 10-digit value as epoch seconds', () => {
      const r = convert('1516239022');
      expect(r.valid).toBe(true);
      expect(r.detected).toBe('epoch seconds');
      // 10-digit seconds scale up by 1000 to the anchor instant.
      expect(row(r, 'Unix (milliseconds)')).toBe(String(ANCHOR_MS));
      expect(row(r, 'Unix (seconds)')).toBe('1516239022');
    });

    it('reads a 13-digit value as epoch milliseconds', () => {
      const r = convert('1516239022000');
      expect(r.valid).toBe(true);
      expect(r.detected).toBe('epoch milliseconds');
      expect(row(r, 'Unix (milliseconds)')).toBe(String(ANCHOR_MS));
      expect(row(r, 'Unix (seconds)')).toBe('1516239022');
    });

    it('reads a 16-digit value as epoch microseconds (collapsed to ms via BigInt)', () => {
      const r = convert('1516239022000000');
      expect(r.valid).toBe(true);
      expect(r.detected).toBe('epoch microseconds');
      expect(row(r, 'Unix (milliseconds)')).toBe(String(ANCHOR_MS));
      expect(row(r, 'Unix (seconds)')).toBe('1516239022');
    });

    it('treats the 11-digit boundary as seconds and 12-digit as milliseconds', () => {
      expect(convert('11111111111').detected).toBe('epoch seconds'); // 11 digits
      expect(convert('111111111111').detected).toBe('epoch milliseconds'); // 12 digits
    });
  });

  describe('the documented examples', () => {
    it('every bundled example parses to a valid result', () => {
      for (const ex of examples) {
        const r = convert(ex.input);
        expect(r.valid, `${ex.label} should be valid`).toBe(true);
        expect(r.error).toBeUndefined();
        expect(r.rows.length).toBeGreaterThan(0);
      }
    });

    it('the seconds and milliseconds examples render the same instant', () => {
      const s = convert('1516239022');
      const msVal = convert('1516239022000');
      expect(row(s, 'ISO 8601 (UTC)')).toBe(row(msVal, 'ISO 8601 (UTC)'));
      expect(row(s, 'ISO 8601 (UTC)')).toBe('2018-01-18T01:30:22.000Z');
    });

    it('renders the UTC day of week for the anchor instant', () => {
      // 2018-01-18 was a Thursday (UTC).
      expect(row(convert('1516239022'), 'Day of week')).toBe('Thursday');
    });
  });

  describe('ISO 8601 round-trip', () => {
    it('parses an ISO string and re-renders the canonical ISO of the same instant', () => {
      const r = convert('2018-01-18T01:30:22Z');
      expect(r.valid).toBe(true);
      expect(r.detected).toBe('date string');
      expect(row(r, 'ISO 8601 (UTC)')).toBe('2018-01-18T01:30:22.000Z');
      expect(row(r, 'Unix (seconds)')).toBe('1516239022');
      expect(row(r, 'Unix (milliseconds)')).toBe(String(ANCHOR_MS));
    });

    it('round-trips: epoch -> ISO row -> epoch yields the original seconds', () => {
      const fromEpoch = convert('1516239022');
      const iso = row(fromEpoch, 'ISO 8601 (UTC)');
      const reparsed = convert(iso);
      expect(reparsed.valid).toBe(true);
      expect(row(reparsed, 'Unix (seconds)')).toBe('1516239022');
    });
  });

  describe('"0" is the Unix epoch', () => {
    it('renders 1970-01-01T00:00:00Z (a Thursday)', () => {
      const r = convert('0');
      expect(r.valid).toBe(true);
      expect(r.detected).toBe('epoch seconds');
      expect(row(r, 'Unix (seconds)')).toBe('0');
      expect(row(r, 'Unix (milliseconds)')).toBe('0');
      expect(row(r, 'ISO 8601 (UTC)')).toBe('1970-01-01T00:00:00.000Z');
      expect(row(r, 'Day of week')).toBe('Thursday');
    });
  });

  describe('relative offset against a fixed nowMs', () => {
    it('a now five minutes later than the instant reads as "ago"', () => {
      const now = ANCHOR_MS + 5 * 60 * 1000; // 5 minutes after the instant
      const r = convert('1516239022000', now);
      expect(row(r, 'Relative')).toBe('5 minutes ago');
    });

    it('a now five minutes before the instant reads as "in"', () => {
      const now = ANCHOR_MS - 5 * 60 * 1000; // 5 minutes before the instant
      const r = convert('1516239022000', now);
      expect(row(r, 'Relative')).toBe('in 5 minutes');
    });

    it('singularizes a one-unit offset', () => {
      const now = ANCHOR_MS + 60 * 60 * 1000; // exactly one hour later
      const r = convert('1516239022000', now);
      expect(row(r, 'Relative')).toBe('1 hour ago');
    });

    it('sub-second offsets read as "just now"', () => {
      const r = convert('1516239022000', ANCHOR_MS + 200);
      expect(row(r, 'Relative')).toBe('just now');
    });

    it('chooses the largest fitting unit (days, not hours)', () => {
      const now = ANCHOR_MS + 3 * 24 * 60 * 60 * 1000; // 3 days later
      const r = convert('1516239022000', now);
      expect(row(r, 'Relative')).toBe('3 days ago');
    });
  });

  describe('invalid input', () => {
    it('flags an empty string without throwing', () => {
      const r = convert('');
      expect(r.valid).toBe(false);
      expect(r.error).toBeTruthy();
      expect(r.rows).toEqual([]);
    });

    it('flags whitespace-only input', () => {
      const r = convert('   ');
      expect(r.valid).toBe(false);
      expect(r.rows).toEqual([]);
    });

    it('flags unparseable text', () => {
      const r = convert('not a timestamp');
      expect(r.valid).toBe(false);
      expect(r.error).toBeTruthy();
      expect(r.rows).toEqual([]);
    });

    it('never throws on hostile input', () => {
      for (const bad of ['', '   ', 'xyz', '2018-99-99', '🙂', 'NaN']) {
        expect(() => convert(bad)).not.toThrow();
      }
    });
  });
});

/**
 * Negative epochs (pre-1970). `/^\d+$/` does not match a leading "-", so these
 * fell through to Date.parse() and came back as a date tens of thousands of
 * years in the FUTURE — confidently wrong, with no error.
 */
describe('convert() — negative (pre-1970) epochs', () => {
  const iso = (input: string) =>
    convert(input).rows.find((r) => r.label === 'ISO 8601 (UTC)')?.value;

  it('reads -86400 as one day before the epoch', () => {
    const r = convert('-86400');
    expect(r.valid).toBe(true);
    expect(r.detected).toBe('epoch seconds');
    expect(iso('-86400')).toBe('1969-12-31T00:00:00.000Z');
  });

  it('reads -1 as one second before the epoch', () => {
    expect(iso('-1')).toBe('1969-12-31T23:59:59.000Z');
  });

  it('never renders a five-digit year for a negative epoch', () => {
    for (const s of ['-1', '-86400', '-1000000000']) {
      expect(iso(s), s).toMatch(/^19[0-6]\d-/);
    }
  });

  it('still reads 0 as the epoch itself', () => {
    expect(iso('0')).toBe('1970-01-01T00:00:00.000Z');
  });

  it('applies the same digit-count unit rule to negative values (13 digits = ms)', () => {
    expect(convert('-1700000000000').detected).toBe('epoch milliseconds');
  });
});

describe('review fixes', () => {
  it('accepts fractional epoch seconds', () => {
    const r = convert('1700000000.5', 1700000000000);
    expect(r.valid).toBe(true);
    expect(r.detected).toBe('epoch seconds');
    expect(r.rows[1].value).toBe('1700000000500');
  });

  it('accepts exponent epoch', () => {
    const r = convert('1.7e9');
    expect(r.valid).toBe(true);
    expect(r.rows[0].value).toBe('1700000000');
  });

  it('error lists accepted formats for a suffixed epoch', () => {
    const r = convert('1700000000s');
    expect(r.valid).toBe(false);
    expect(r.error).toMatch(/Accepted:.*ISO 8601/);
  });

  it('rejects an impossible calendar date', () => {
    const r = convert('2024-02-30T00:00:00Z');
    expect(r.valid).toBe(false);
    expect(r.error).toMatch(/February 2024 has 29 days/);
  });

  it('still accepts a leap day', () => {
    expect(convert('2024-02-29T00:00:00Z').valid).toBe(true);
  });

  it('notes a missing timezone, but not when Z is present', () => {
    expect(convert('2024-03-10T12:00:00').notes?.[0]).toMatch(/No timezone given/);
    expect(convert('2024-03-10T12:00:00Z').notes).toBeUndefined();
    expect(convert('2024-03-10').notes).toBeUndefined();
  });

  it('flags an ambiguous slashed date', () => {
    expect(convert('10/03/2024').notes?.join(' ')).toMatch(/month\/day\/year/);
  });
});

describe('TS1: a date without a year, and a word that is no date', () => {
  it.each([
    'Jul  1 09:00:00',
    'Jul  1 09:00:00 +0000',
    'Mon Jul  1 09:00:00',
    'Jul  1 09:00:00 web-1 sshd[2024]: Accepted',
    '1 Jul 09:00',
    '10/7',
    '01 July GMT+0200',
    'Sept 01, 9:00 AM +0200',
  ])('TS1-1 says that %j has no year', (input) => {
    const r = convert(input);
    expect(r.valid).toBe(false);
    expect(r.error).toBe(
      'That date has no year, so it does not name one moment. Add the year, for example Jul 1 2024 09:00:00.',
    );
  });

  it.each(['hello 5', 'error 12', 'hello 2024', 'exit 1 2024'])('TS1-2 does not read %j as a date', (input) => {
    const r = convert(input);
    expect(r.valid).toBe(false);
    expect(r.error).toMatch(/Could not read that as a Unix timestamp or a date string/);
  });

  it.each([
    ['Mon, 01 Jul 2024 09:00:00 GMT', '2024-07-01T09:00:00.000Z'],
    ['Mon, 01 Jul 24 09:00:00 GMT', '2024-07-01T09:00:00.000Z'],
    ['Mon Jul  1 09:00:00 UTC 2024', '2024-07-01T09:00:00.000Z'],
    ['Jul 1, 2024 9:00 AM UTC', '2024-07-01T09:00:00.000Z'],
    ['2024-07-01 09:00:00Z', '2024-07-01T09:00:00.000Z'],
    ['2024/07/01 09:00:00 +0200', '2024-07-01T07:00:00.000Z'],
    ['7/1/2024 09:00 UTC', '2024-07-01T09:00:00.000Z'],
    ['2024-07', '2024-07-01T00:00:00.000Z'],
    ['+012024-07-01T00:00:00Z', '+012024-07-01T00:00:00.000Z'],
  ])('TS1-3 still reads %j', (input, iso) => {
    expect(convert(input).rows.find((r) => r.label === 'ISO 8601 (UTC)')?.value).toBe(iso);
  });
});
