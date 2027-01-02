/**
 * Renewal check: will this rule replace the certificate before it ends, with
 * the lifetime it has now and with the shorter ones to come?
 *
 * It tests the RULE (a cron line, or a number of days). It cannot see a server.
 * The case table is in docs/plans/growth-2027-01/spec-pipelines-renewal.md,
 * section 3, and `renewal.test.ts` holds it cell for cell.
 *
 * Pure apart from one lazy import: the cron code is loaded when a cron rule is
 * evaluated. No clock is read here. "From a date" needs none, so the page can
 * render it on the server; for a pasted certificate the caller passes `now`.
 *
 * Times are whole seconds since 1970. `local` strings are the wall clock of the
 * rule's zone.
 */
import type { CertReport, ReportCert } from './types';

const HOUR = 3_600;
const DAY = 86_400;
/** Let's Encrypt dates a certificate back by about an hour. */
const BACKDATE = HOUR;
/** That hour, one clock change and the missing last second, taken together. */
const TOLERANCE = 3 * HOUR;
/** Five years, which is also how far one search of the cron code looks. */
const HORIZON = 5 * 366 * DAY;
/** The three tiles, in days. */
const LIFETIMES = [90, 64, 45];
const MAX_LIFETIME = 398;
const MAX_DAYS = 397;
const SHOWN_RUNS = 6;
const MAX_LINK_LENGTH = 300;

/* ------------------------------------------------------------------------- *
 * Types
 * ------------------------------------------------------------------------- */

/** What one run of the job does: always / `certbot renew` from 4.1 / up to 4.0. */
export type Job = 'always' | 'third' | '30d';
export type RenewalState = 'ok' | 'tight' | 'late' | 'often' | 'never';
export type RenewalField = 'date' | 'lifetime' | 'certificate' | 'cron' | 'zone' | 'days';

/** The panel's fields as typed. Fields of a chip that is not chosen are ignored. */
export interface RenewalForm {
  start: 'date' | 'certificate';
  /** `YYYY-MM-DD`, the value of a date field. */
  date: string;
  lifetime: string;
  rule: 'cron' | 'before' | 'after';
  cron: string;
  zone: string;
  /** '' until the visitor chooses: then the command on the line decides. */
  job: Job | '';
  /** For `before` and `after`. */
  days: string;
}

export interface Renewal {
  at: number;
  ends: number;
  /** `2027-05-01 03:00` in the rule's zone. */
  local: string;
  endsLocal: string;
  /** Negative when the certificate ends first. */
  daysLeft: number;
  late: boolean;
}

export interface RenewalTile {
  label: string;
  seconds: number;
  /** `seconds` in days, rounded. */
  days: number;
  state: RenewalState;
  /** `In time`, `Tight`, `Too late`, `Too often`, `Never runs`. */
  word: string;
  /** The sentence under the word. */
  line: string;
  /** Least and most days left over five years; 0 when there is no renewal. */
  min: number;
  max: number;
  firstLate: Renewal | null;
  /** In time for this issue date, but another one can miss. */
  dateDependent: boolean;
  /** After a failed renewal, the next run comes too late. */
  noRetry: boolean;
  /** The first six. */
  renewals: Renewal[];
}

export type RenewalNoteId =
  | 'no-retry'
  | 'date'
  | 'missed'
  | 'ended'
  | 'not-yet'
  | 'other-ca'
  | 'self-signed'
  | 'acme-sh'
  | 'day-step';

export interface RenewalNote {
  id: RenewalNoteId;
  text: string;
}

export interface RenewalReport {
  ok: true;
  /** The one `role="status"` line. */
  summary: string;
  /** `64 days`, `160 hours`. */
  lifetime: string;
  lifetimeSeconds: number;
  startsAt: number;
  startsLocal: string;
  rule: RenewalForm['rule'];
  /** Cron rules: the five fields, without the command. */
  expr: string | null;
  /** Cron rules: the plain-English reading of `expr`. */
  description: string | null;
  job: Job | null;
  /** Rules in days: N. */
  days: number | null;
  zone: string;
  /** The own lifetime first when it is not 90, 64 or 45 days, then those three. */
  tiles: RenewalTile[];
  /** The first six renewals at the own lifetime. */
  runs: Renewal[];
  notes: RenewalNote[];
}

export interface RenewalProblem {
  ok: false;
  field: RenewalField;
  error: string;
}

export const DEFAULT_FORM: RenewalForm = {
  start: 'date',
  date: '2027-03-01',
  lifetime: '64',
  rule: 'cron',
  cron: '0 3 1 */2 *',
  zone: 'UTC',
  job: '',
  days: '30',
};

/* ------------------------------------------------------------------------- *
 * The cron line
 * ------------------------------------------------------------------------- */

export type CronLine =
  | { ok: true; expr: string; job: Job; acmeSh: boolean }
  | { ok: false; error: string };

const CRON_FIELD = /^(?:[\d*?][\d*?,/-]*|(?:sun|mon|tue|wed|thu|fri|sat)(?:[-,](?:sun|mon|tue|wed|thu|fri|sat))*)$/i;

/**
 * Split a pasted crontab line into its time fields and what the command says
 * about the job. The command itself is dropped here and never returned.
 */
export function parseCronLine(line: string): CronLine {
  const error = (text: string): CronLine => ({ ok: false, error: text });
  const text = line.trim();
  if (text === '') return error('Enter a cron line, for example 0 3 1 * *.');
  if (text.startsWith('#')) return error('This line is a comment, so cron ignores it. Remove the #.');

  const words = text.split(/\s+/);
  if (/^OnCalendar\s*=/i.test(text) || words.slice(0, 3).some((w) => /^[\d*.,/]+-[\d*.,/]+-|^[\d*]+:\d/.test(w))) {
    return error('This looks like a systemd timer. Write the same time as a cron line, for example 0 3 * * *.');
  }
  if (/^[A-Za-z_]\w*\s*=/.test(text)) {
    return error('This is a setting, not a schedule. Paste the line with the five time fields.');
  }
  if (/^@reboot$/i.test(words[0])) {
    return error('@reboot runs only when the server starts, so there is no date to check.');
  }
  const count = words[0].startsWith('@') ? 1 : 5;
  if (count === 5 && words.length > 5 && CRON_FIELD.test(words[5]) && words.slice(0, 5).every((w) => CRON_FIELD.test(w))) {
    return error('This line has six time fields. A crontab uses five, without seconds.');
  }

  const command = words.slice(count).join(' ');
  const forced = /(?:^|\s)--(?:force-renewal|force-renew|renew-by-default)(?![\w-])/.test(command);
  const certbot = /certbot\b.*\srenew(?![\w-])/.test(command);
  return {
    ok: true,
    expr: words.slice(0, count).join(' '),
    job: certbot && !forced ? 'third' : 'always',
    acmeSh: /acme\.sh\b/.test(command) && /(?:^|\s)--cron(?![\w-])/.test(command),
  };
}

/* ------------------------------------------------------------------------- *
 * Runs of a cron line, as real moments
 * ------------------------------------------------------------------------- */

async function loadCron() {
  const [engine, clock] = await Promise.all([
    import('../cron-tester/engine'),
    import('../cron-tester/wall-clock'),
  ]);
  return { ...engine, ...clock };
}
type Cron = Awaited<ReturnType<typeof loadCron>>;

interface Zone {
  /** Seconds east of UTC at a moment. */
  offset(at: number): number;
  /** The first moment that shows this wall time; one hour on if it is skipped. */
  fromWall(wall: number): number;
}

const UTC: Zone = { offset: () => 0, fromWall: (wall) => wall };

function zoneOf(cron: Cron, name: string): Zone {
  if (name === 'UTC') return UTC;
  const offset = (at: number) => cron.zoneOffsetMinutes(at * 1000, name) * 60;
  return {
    offset,
    fromWall(wall) {
      const before = offset(wall - DAY);
      const first = wall - before;
      const there = offset(first);
      if (there === before) return first;
      const second = wall - there;
      // Neither offset shows this wall time: the clocks jumped over it, and
      // cron runs the job right after the change.
      return offset(second) === there ? second : first;
    },
  };
}

/** The first run at or after `from`, or null when none comes up to `until`. */
type NextRun = (from: number, until: number) => number | null;

/**
 * The cron code matches wall time, so it is asked in UTC about wall time and
 * the answers are turned into moments here: it leaves out a run whose time the
 * spring change skips, and for a job that runs every second month that would
 * move a renewal by weeks.
 *
 * A search over five years is the expensive part, so each stretch of time that
 * was searched is kept and serves all lifetimes. A rare job is searched from the
 * start without a gap. A frequent one, whose next run is never far, is looked
 * up where it is needed, 4 runs at a time.
 */
function cronRuns(cron: Cron, expr: string, zone: Zone, from: number): NextRun {
  interface Stretch {
    from: number;
    /** Nothing is missing from `runs` between `from` and here. */
    to: number;
    runs: number[];
  }
  const stretches: Stretch[] = [];
  let gap = 0;
  const isFrequent = (): boolean => gap < 14 * HOUR;

  const search = (at: number): Stretch => {
    const offset = zone.offset(at);
    // After a spring change, look back far enough to see the runs it skipped.
    const wall = at + offset - (offset > zone.offset(at - TOLERANCE) ? TOLERANCE : 0);
    const wanted = gap === 0 ? 25 : isFrequent() ? 4 : Math.ceil((from + HORIZON - at) / gap) + 1;
    const count = Math.max(1, Math.min(25, wanted));
    // The cron code starts after the minute it is given.
    const start = new Date((Math.ceil(wall / 60) - 1) * 60_000).toISOString();
    const runs = cron.nextRunEpochSeconds(expr, count, start, { timeZone: 'UTC' }).map(zone.fromWall);
    runs.sort((a, b) => a - b);
    if (gap === 0) gap = runs.length > 1 ? (runs[runs.length - 1] - runs[0]) / (runs.length - 1) : HORIZON;
    // Fewer runs than asked for: the search went on to its own end, five years.
    const to = runs.length === count ? runs[count - 1] : at + HORIZON - DAY;
    const stretch = { from: at, to, runs };
    stretches.push(stretch);
    return stretch;
  };

  search(from);
  return (at, until) => {
    let position = at;
    while (position <= until) {
      let known = stretches.find((s) => s.from <= position && position <= s.to);
      while (!known) {
        const next = search(isFrequent() ? position : stretches[stretches.length - 1].to + 1);
        if (position <= next.to) known = next;
      }
      const hit = known.runs.find((run) => run >= at);
      if (hit !== undefined) return hit <= until ? hit : null;
      position = Math.max(known.to, position) + 1;
    }
    return null;
  };
}

/* ------------------------------------------------------------------------- *
 * Following one rule through one lifetime
 * ------------------------------------------------------------------------- */

interface Rule {
  kind: 'cron' | 'before' | 'after';
  job: Job;
  /** `before` and `after`. */
  days: number;
  next: NextRun;
  local: (at: number) => string;
}

/** How long before the end the job starts to renew; Infinity = at every run. */
function windowOf(job: Job, lifetime: number): number {
  if (job === 'always') return Infinity;
  if (job === '30d') return 30 * DAY;
  return lifetime < 10 * DAY ? lifetime / 2 : lifetime / 3;
}

const days = (n: number): string => `${n.toLocaleString('en-US')} ${n === 1 ? 'day' : 'days'}`;

function lifetimeText(seconds: number): string {
  const whole = Math.round(seconds / DAY);
  if (Math.abs(seconds - whole * DAY) <= 2 || seconds >= 10 * DAY) return days(whole);
  const hours = Math.round(seconds / HOUR);
  return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
}

function follow(rule: Rule, label: string, lifetime: number, start: number, earliest: number): RenewalTile {
  const window = windowOf(rule.job, lifetime);
  const all: Renewal[] = [];
  let often = false;
  let noRetry = false;
  let dateDependent = false;

  const record = (at: number, ends: number): void => {
    all.push({
      at,
      ends,
      local: rule.local(at),
      endsLocal: rule.local(ends),
      daysLeft: Math.floor((ends - at + TOLERANCE) / DAY),
      late: at >= ends,
    });
  };

  if (rule.kind === 'cron') {
    let from = earliest;
    for (let begins = start; ; ) {
      const ends = begins + lifetime;
      // "Less than" the window is left: strictly after the moment it opens.
      const opens = Math.max(from, window === Infinity ? from : Math.floor(ends - window) + 1);
      const at = rule.next(opens, all.length === 0 ? opens + HORIZON : start + HORIZON);
      if (at === null) break;
      record(at, ends);
      if (all.length >= 6 && at - all[all.length - 6].at < 7 * DAY) {
        often = true;
        break;
      }
      if (!noRetry || (window !== Infinity && !dateDependent)) {
        const closes = window === Infinity ? 0 : at + window;
        const retry = rule.next(at + 1, Math.max(ends, closes) + 1) ?? Infinity;
        noRetry ||= retry >= ends;
        dateDependent ||= retry > closes && window !== Infinity;
      }
      begins = at - BACKDATE;
      from = at + 1;
    }
  } else {
    const step = rule.kind === 'after' ? rule.days * DAY : lifetime - rule.days * DAY;
    often = step < 1.4 * DAY;
    let begins = start;
    do {
      record(begins + step, begins + lifetime);
      begins += step - BACKDATE;
    } while (step > BACKDATE && begins + step <= start + HORIZON);
  }

  const left = all.map((r) => r.daysLeft);
  const min = Math.min(...left);
  const max = Math.max(...left);
  const firstLate = all.find((r) => r.late) ?? null;
  const few = min < Math.min(7, lifetime / DAY / 6);

  let state: RenewalState = 'ok';
  let word = 'In time';
  let line = min === max ? `${days(min)} left at each renewal` : `${min} to ${days(max)} left at each renewal`;
  if (all.length === 0) {
    state = 'never';
    word = 'Never runs';
    line = 'This schedule has no run in the next 5 years';
  } else if (often) {
    state = 'often';
    word = 'Too often';
    line = "Let's Encrypt allows 5 certificates for the same names in 7 days";
  } else if (firstLate) {
    state = 'late';
    word = 'Too late';
    const date = firstLate.local.slice(0, 10);
    line =
      firstLate.daysLeft === 0
        ? `The certificate ends before the renewal on ${date}, by a few hours`
        : `The certificate ends ${days(-firstLate.daysLeft)} before the renewal on ${date}`;
  } else if (few || dateDependent) {
    state = 'tight';
    word = 'Tight';
    line = few
      ? `Only ${days(min)} left at the closest renewal`
      : 'In time for this issue date, but not for every date';
  }

  const judged = state !== 'never' && state !== 'often';
  return {
    label,
    seconds: lifetime,
    days: Math.round(lifetime / DAY),
    state,
    word,
    line,
    min: all.length > 0 ? min : 0,
    max: all.length > 0 ? max : 0,
    firstLate: judged ? firstLate : null,
    dateDependent: judged && dateDependent,
    noRetry: judged && noRetry,
    renewals: all.slice(0, SHOWN_RUNS),
  };
}

function summaryOf(tiles: RenewalTile[]): string {
  if (tiles.every((t) => t.state === 'never')) return 'This rule never runs, so nothing is renewed.';
  const parts = tiles.map((t) => {
    const word = t.word.toLowerCase();
    if (t.state !== 'tight') return `${t.label}: ${word}`;
    const few = t.line.startsWith('Only');
    return `${t.label}: ${word} (${few ? `${days(t.min)} left` : 'depends on the issue date'})`;
  });
  return `${parts.join('; ')}.`;
}

/* ------------------------------------------------------------------------- *
 * The fields
 * ------------------------------------------------------------------------- */

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Midnight UTC of a typed day, or the error. */
function parseDay(text: string): number | string {
  const match = /^((?:19|20)\d{2})-(\d{2})-(\d{2})$/.exec(text.trim());
  const [year, month, day] = match ? match.slice(1).map(Number) : [0, 0, 0];
  if (month < 1 || month > 12 || day < 1 || day > 31) return 'Enter the day the certificate was issued.';
  const at = new Date(Date.UTC(year, month - 1, day));
  if (at.getUTCDate() !== day) return `There is no ${day} ${MONTHS[month - 1]} ${year}.`;
  return at.getTime() / 1000;
}

const wholeNumber = (text: string): number => (/^\d{1,6}$/.test(text.trim()) ? Number(text) : NaN);

/** `2027-05-01 03:00` for a wall time in seconds. */
const wallText = (wall: number): string => new Date(wall * 1000).toISOString().slice(0, 16).replace('T', ' ');

const isLetsEncrypt = (cert: ReportCert): boolean =>
  cert.issuer.rdns.some((rdn) => rdn.some((a) => a.label === 'O' && a.value === "Let's Encrypt"));

/** The report the page already has, and the time of day. */
export interface PastedCertificate {
  report: CertReport;
  /** Milliseconds, `Date.now()`. */
  now: number;
}

/**
 * Evaluate the panel. `pasted` is needed only for `start: 'certificate'`.
 *
 * Async because of the cron code: while one answer is on its way the visitor
 * can type on, so drop an answer that is no longer the newest.
 */
export async function checkRenewal(
  form: RenewalForm,
  pasted?: PastedCertificate,
): Promise<RenewalReport | RenewalProblem> {
  const problem = (field: RenewalField, error: string): RenewalProblem => ({ ok: false, field, error });

  // 1. The start, as far as it needs no zone.
  let cert: ReportCert | undefined;
  let day = 0;
  let lifetime = 0;
  if (form.start === 'certificate') {
    const certs = pasted?.report.certs ?? [];
    if (certs.length === 0) return problem('certificate', 'Paste a certificate above first.');
    cert = certs.find((c) => c.role === 'leaf' || c.role === 'self-signed');
    if (!cert) {
      return problem(
        'certificate',
        'This is the certificate of an authority, not of a server. Paste the first certificate of your fullchain.pem.',
      );
    }
    // The last second belongs to the lifetime.
    lifetime = (cert.notAfter.getTime() - cert.notBefore.getTime()) / 1000 + 1;
  } else {
    const parsed = parseDay(form.date);
    if (typeof parsed === 'string') return problem('date', parsed);
    day = parsed;
    const entered = wholeNumber(form.lifetime);
    if (!(entered >= 1 && entered <= MAX_LIFETIME)) {
      return problem('lifetime', `Enter a lifetime between 1 and ${MAX_LIFETIME} whole days.`);
    }
    lifetime = entered * DAY;
  }

  // 2. The rule.
  let zone = UTC;
  let zoneName = 'UTC';
  let line: Extract<CronLine, { ok: true }> | null = null;
  let description: string | null = null;
  let cron: Cron | null = null;
  let n = 0;
  if (form.rule === 'cron') {
    const read = parseCronLine(form.cron);
    if (!read.ok) return problem('cron', read.error);
    line = read;
    cron = await loadCron();
    zoneName = form.zone.trim();
    const reading = cron.explain(read.expr, { timeZone: zoneName });
    if (!reading.valid) {
      return problem(cron.isValidTimeZone(zoneName) ? 'cron' : 'zone', reading.error ?? 'This cron line cannot be read.');
    }
    description = reading.description;
    zone = zoneOf(cron, zoneName);
  } else {
    n = wholeNumber(form.days);
    if (!(n >= 1)) return problem('days', 'Enter a whole number of days, 1 or more.');
    if (n > MAX_DAYS) return problem('days', `Enter at most ${MAX_DAYS} days.`);
  }

  // 3. Every lifetime from the same start.
  const start = cert ? cert.notBefore.getTime() / 1000 : zone.fromWall(day);
  const earliest = cert ? start + BACKDATE : zone.fromWall(day + DAY);
  const local = (at: number): string => wallText(at + zone.offset(at));
  const rule: Rule = {
    kind: form.rule,
    job: line ? form.job || line.job : 'always',
    days: n,
    next: cron && line ? cronRuns(cron, line.expr, zone, earliest) : () => null,
    local,
  };
  const tiles = LIFETIMES.map((d) => follow(rule, days(d), d * DAY, start, earliest));
  const ownText = lifetimeText(lifetime);
  let own = tiles.find((t) => t.label === ownText);
  if (!own) {
    own = follow(rule, `${cert ? 'This' : 'Your'} certificate (${ownText})`, lifetime, start, earliest);
    tiles.unshift(own);
  }

  // 4. Notes.
  const notes: RenewalNote[] = [];
  const noRetry = tiles.filter((t) => t.noRetry).map((t) => t.days.toLocaleString('en-US'));
  if (noRetry.length > 0) {
    const list = noRetry.length > 1 ? `${noRetry.slice(0, -1).join(', ')} and ${noRetry[noRetry.length - 1]}` : noRetry[0];
    notes.push({
      id: 'no-retry',
      text: `If one renewal fails, the next try comes after the certificate has ended (at ${list} days).`,
    });
  }
  if (tiles.some((t) => t.dateDependent)) {
    notes.push({
      id: 'date',
      text: 'A certificate issued on another day can miss its renewal with this schedule. Let the job run every day.',
    });
  }
  if (cert && pasted) {
    const now = pasted.now / 1000;
    const first = own.renewals[0];
    if (first && first.at > start && first.at <= now) {
      notes.push({
        id: 'missed',
        text:
          `This rule should have replaced this certificate on ${first.local.slice(0, 10)}. If the server still uses ` +
          'it, the job did not run, it failed, or the server was not reloaded.',
      });
    }
    if (start + lifetime <= now) {
      const ended = local(start + lifetime - 1).slice(0, 10);
      notes.push({
        id: 'ended',
        text: `This certificate ended on ${ended}. The answers show what the rule does from its issue date on.`,
      });
    }
    if (start > now) {
      notes.push({ id: 'not-yet', text: `This certificate is not valid before ${local(start).slice(0, 10)}.` });
    }
    if (cert.role === 'self-signed') {
      notes.push({ id: 'self-signed', text: 'This certificate is self-signed. These limits do not apply to it.' });
    } else if (!isLetsEncrypt(cert)) {
      notes.push({
        id: 'other-ca',
        text:
          "Let's Encrypt did not issue this certificate. The 64 and 45 days are its plan. For every public " +
          'authority the limit is 100 days from 2027-03-15 and 47 days from 2029-03-15.',
      });
    }
  }
  if (line?.acmeSh) {
    notes.push({
      id: 'acme-sh',
      text: 'acme.sh decides itself when to renew. Use "Days after issue": 30 since version 3.1.3, 60 before.',
    });
  }
  const step = /^\*\/(\d+)$/.exec(line?.expr.split(' ')[2] ?? '');
  if (step && Number(step[1]) > 31) {
    notes.push({
      id: 'day-step',
      text: `*/${step[1]} in the day field does not mean every ${step[1]} days. It runs on the 1st of each month.`,
    });
  }

  return {
    ok: true,
    summary: summaryOf(tiles),
    lifetime: ownText,
    lifetimeSeconds: lifetime,
    startsAt: start,
    startsLocal: local(start),
    rule: form.rule,
    expr: line?.expr ?? null,
    description,
    job: line ? rule.job : null,
    days: line ? null : n,
    zone: zoneName,
    tiles,
    runs: own.renewals,
    notes,
  };
}

/* ------------------------------------------------------------------------- *
 * The share link
 * ------------------------------------------------------------------------- */

/**
 * `#renew=1&d=…&l=…&r=…`, or null when the lifetime fits no field. It holds the
 * day, the lifetime and the rule. Nothing else of a certificate and no command
 * goes in, because the report carries neither.
 */
export function buildRenewalHash(report: RenewalReport): string | null {
  const whole = Math.round(report.lifetimeSeconds / DAY);
  if (Math.abs(report.lifetimeSeconds - whole * DAY) > 2 || whole < 1 || whole > MAX_LIFETIME) return null;
  const pairs: [string, string][] = [
    ['renew', '1'],
    ['d', report.startsLocal.slice(0, 10)],
    ['l', String(whole)],
    ['r', report.rule],
  ];
  if (report.rule === 'cron') pairs.push(['c', report.expr ?? ''], ['z', report.zone], ['j', report.job ?? 'always']);
  else pairs.push(['n', String(report.days)]);
  const hash = `#${pairs.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&')}`;
  return hash.length <= MAX_LINK_LENGTH ? hash : null;
}

export const LINK_BROKEN = 'This link is not complete.';

/**
 * Read a raw fragment: null when it is not one of these links, else the form it
 * describes, checked like typed input, or the error to show over the example.
 */
export async function readRenewalHash(
  raw: string,
): Promise<{ ok: true; form: RenewalForm } | { ok: false; error: string } | null> {
  if (!raw.startsWith('#renew=')) return null;
  const broken = { ok: false as const, error: LINK_BROKEN };
  if (raw.length > MAX_LINK_LENGTH) return broken;

  const values = new Map<string, string>();
  try {
    for (const pair of raw.slice(1).split('&')) {
      const eq = pair.indexOf('=');
      if (eq > 0) values.set(pair.slice(0, eq), decodeURIComponent(pair.slice(eq + 1)));
    }
  } catch {
    return broken;
  }
  const get = (key: string): string => values.get(key) ?? '';
  const rule = get('r');
  const job = get('j');
  if (get('renew') !== '1' || (rule !== 'cron' && rule !== 'before' && rule !== 'after')) return broken;

  const form: RenewalForm = { ...DEFAULT_FORM, date: get('d'), lifetime: get('l'), rule };
  if (rule === 'cron') {
    if (job !== 'always' && job !== 'third' && job !== '30d') return broken;
    Object.assign(form, { cron: get('c'), zone: get('z'), job });
  } else {
    form.days = get('n');
  }
  const result = await checkRenewal(form);
  // A link holds the time fields alone; anything after them was put there by hand.
  return result.ok && (rule !== 'cron' || result.expr === form.cron) ? { ok: true, form } : broken;
}
