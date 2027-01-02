/**
 * Timestamp Converter — engine. Detects the input form (a Unix epoch in
 * seconds / milliseconds / microseconds, or a parseable date string such as
 * ISO 8601) and renders every representation of that instant: Unix seconds and
 * milliseconds, the ISO 8601 UTC string, human-readable UTC and local times, a
 * humanized relative offset, and the UTC day of week.
 *
 * Pure + browser-safe; never throws on user input — bad input returns
 * { valid:false, error, rows:[] } so callers can render a friendly message.
 *
 * The relative offset is measured against `nowMs` (defaulting to Date.now()),
 * so callers can pass a fixed value for deterministic output.
 */
import type { TimeResult, TimeRow } from './types';
import { relative } from '../relative-time';

const ERR_EMPTY =
  'Enter a Unix timestamp (e.g. 1516239022) or a date string (e.g. 2018-01-18T01:30:22Z).';
const ERR_PARSE =
  'Could not read that as a Unix timestamp or a date string. Accepted: an epoch in seconds, ' +
  'milliseconds, microseconds or nanoseconds (digits only, a decimal fraction is fine), ISO 8601, ' +
  'or RFC 2822. Remove any unit suffix such as "s" or "ms".';

const ERR_YEAR =
  'That date has no year, so it does not name one moment. Add the year, for example Jul 1 2024 09:00:00.';

const MONTH = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*';
/** `2024-07`, `7/1/2024`, `2024 07 01`, `+012024-`, `2024T`: a date in numbers. */
const NUMBER_DATE =
  /\d{4}[-/.]\d{1,2}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}|^\d{1,4}\s+\d{1,2}\s+\d{1,4}|^[+-]\d{6}-|^\d{4}T/;
/** syslog's `Jul  1 09:00:00`, unless a year follows, as in the output of `date`. */
const SYSLOG_DATE = new RegExp(
  `^(?:[a-z]{2,9},?\\s+)?${MONTH}\\s+\\d{1,2}\\s+\\d{1,2}:\\d{2}(?::\\d{2}(?:\\.\\d+)?)?` +
    '(?![\\d:.])(?!\\s+(?:(?:[a-z]{1,5}|[+-]\\d{4})\\s+)?\\d{4}(?!\\d))',
  'i',
);

/**
 * `Date.parse` fills what is missing: V8 reads "Jul 1 09:00:00" as the year 2001
 * and "hello 5" as May 2001. Refuse a text that does not hold a whole date.
 */
function missingPart(s: string): string | null {
  if (SYSLOG_DATE.test(s) || /^\d{1,2}[-/]\d{1,2}$/.test(s)) return ERR_YEAR;
  if (NUMBER_DATE.test(s)) return null;
  if (!new RegExp(`(?:^|[^a-z])${MONTH}`, 'i').test(s)) return ERR_PARSE;
  // `Jul 2024` or `1 Jul 24`: the numbers outside the time and the zone hold the year.
  const numbers =
    s
      .replace(/\d{1,2}(?::\d{2})+(?:\.\d+)?|\d{1,2}\s*[ap]m\b/i, ' ')
      .replace(/(?:GMT|UTC|\s)[+-]\d{4}(?!\d)/i, ' ')
      .match(/\d+/g) ?? [];
  return numbers.length >= 2 || numbers[0]?.length === 4 ? null : ERR_YEAR;
}

/** Detected input forms, surfaced to the user. */
type Detected =
  | 'epoch seconds'
  | 'epoch milliseconds'
  | 'epoch microseconds'
  | 'epoch nanoseconds'
  | 'date string';

function bad(error: string): TimeResult {
  return { valid: false, error, rows: [] };
}

export function convert(input: string, nowMs?: number): TimeResult {
  const s = (input ?? '').trim();
  if (s.length === 0) return bad(ERR_EMPTY);

  let ms: number;
  let detected: Detected;
  const notes: string[] = [];

  // An optional leading "-" is still an epoch: pre-1970 timestamps are ordinary
  // negative Unix time. Without the sign here they fell through to Date.parse()
  // and came back tens of thousands of years in the FUTURE ("-86400" rendered
  // as +086399-12-31) with no error at all.
  let epochMatch = /^(-?)(\d+)(?:\.(\d+))?$/.exec(s);
  // Exponent form (1.7e9): expand to plain digits; the fraction is dropped.
  const expMatch = /^(-?)\d+(?:\.\d+)?e\+?\d+$/i.exec(s);
  if (expMatch) {
    const n = Math.abs(Number(s));
    if (!Number.isFinite(n) || n >= 1e21) return bad(ERR_PARSE);
    epochMatch = [s, expMatch[1], String(Math.trunc(n))] as unknown as RegExpExecArray;
  }
  if (epochMatch) {
    // Disambiguate the unit by DIGIT count (excluding the sign):
    // <=11 => seconds, 12-14 => milliseconds, 15-16 => microseconds, 17+ => nanoseconds.
    // Collapse sub-millisecond units to ms via BigInt so we never lose precision
    // past Number's safe-integer range before dividing.
    const sign = epochMatch[1] === '-' ? -1 : 1;
    const digits = epochMatch[2];
    const frac = epochMatch[3] ?? '';
    const len = digits.length;
    if (frac) {
      // Python's time.time() style: 1700000000.5. Unit by integer digits, fraction kept.
      const n = Number(`${digits}.${frac}`);
      const scale = len <= 11 ? 1000 : len <= 14 ? 1 : len <= 16 ? 0.001 : 1e-6;
      ms = sign * Math.round(n * scale);
      detected =
        len <= 11 ? 'epoch seconds' : len <= 14 ? 'epoch milliseconds' : len <= 16 ? 'epoch microseconds' : 'epoch nanoseconds';
    } else if (len <= 11) {
      ms = sign * Number(digits) * 1000;
      detected = 'epoch seconds';
    } else if (len <= 14) {
      ms = sign * Number(digits);
      detected = 'epoch milliseconds';
    } else if (len <= 16) {
      ms = sign * Number(BigInt(digits) / 1000n);
      detected = 'epoch microseconds';
    } else {
      ms = sign * Number(BigInt(digits) / 1000000n);
      detected = 'epoch nanoseconds';
    }
  } else {
    // Anything else: let the platform parse it (ISO 8601, RFC 2822, etc.).
    const missing = missingPart(s);
    if (missing !== null) return bad(missing);
    const parsed = Date.parse(s);
    if (Number.isNaN(parsed)) return bad(ERR_PARSE);
    // V8 rolls an impossible day (Feb 30) into the next month; refuse it instead.
    const ymd = /^(\d{4})-(\d{2})-(\d{2})(?!\d)/.exec(s);
    if (ymd) {
      const [y, m, d] = [Number(ymd[1]), Number(ymd[2]), Number(ymd[3])];
      const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
      if (m >= 1 && m <= 12 && d > dim) {
        const month = new Date(Date.UTC(y, m - 1, 1)).toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
        return bad(`${month} ${y} has ${dim} days, so day ${d} does not exist.`);
      }
    }
    if (/\d:\d/.test(s) && !/(Z|[+-]\d{2}:?\d{2}|\b(GMT|UTC|[A-Z]{3,4}))\s*$/.test(s)) {
      let zone = 'your browser zone';
      try {
        zone = Intl.DateTimeFormat().resolvedOptions().timeZone || zone;
      } catch {
        /* keep the generic label */
      }
      notes.push(`No timezone given, so this was read as local time (${zone}). Add Z for UTC.`);
    }
    if (/^\d{1,2}\/\d{1,2}\/\d{2,4}/.test(s)) {
      notes.push('Ambiguous slashed date: read as month/day/year (US order). Use YYYY-MM-DD to be explicit.');
    }
    ms = parsed;
    detected = 'date string';
  }

  if (!Number.isFinite(ms)) return bad(ERR_PARSE);

  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return bad(ERR_PARSE);

  const rows: TimeRow[] = [
    { label: 'Unix (seconds)', value: Math.floor(ms / 1000).toString(), mono: true },
    { label: 'Unix (milliseconds)', value: ms.toString(), mono: true },
    { label: 'ISO 8601 (UTC)', value: date.toISOString(), mono: true },
    { label: 'UTC', value: readable(date, 'UTC') },
    { label: 'Local', value: readable(date, undefined) },
    { label: 'Relative', value: relative(ms, nowMs ?? Date.now()) },
    { label: 'Day of week', value: dayOfWeekUtc(date) },
  ];

  return { valid: true, detected, rows, ...(notes.length ? { notes } : {}) };
}

/**
 * Human-readable date + time in the given IANA zone (or the runtime local zone
 * when `timeZone` is undefined). Falls back to the ISO string if Intl is
 * unavailable so the engine still never throws.
 */
function readable(date: Date, timeZone: string | undefined): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      ...(timeZone ? { timeZone } : {}),
      dateStyle: 'full',
      timeStyle: 'long',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function dayOfWeekUtc(date: Date): string {
  return DAYS[date.getUTCDay()];
}

// relative() moved to src/lib/relative-time.ts — shared with the JWT decoder.
