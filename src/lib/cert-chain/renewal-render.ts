/**
 * Renewal check: the HTML of the result panel and the text of "Copy all".
 *
 * Pure, and used by the page's frontmatter and by its script, so the example
 * rendered on the server and every later answer come from one place. Classes
 * start with `cdr-`. A state is always a word; `data-state` is for the colour.
 * The summary is not in here: it belongs in the panel's `role="status"` line.
 */
import { escapeHtml } from '../escape-html';
import type { Job, Renewal, RenewalProblem, RenewalReport, RenewalTile } from './renewal';

const JOB_TEXT: Record<Job, string> = {
  always: 'requests a new certificate',
  third: 'certbot renew, Certbot 4.1 or newer',
  '30d': 'certbot renew, Certbot 4.0 or older',
};

export const LINK_CAPTION = 'The link holds the dates and the rule, never the certificate.';
export const DAYS_RULE_NOTE = 'This assumes that your client looks at least once a day.';

/** What the page cannot know. Always visible under the result. */
export const LIMITS_HTML =
  '<div class="cdr-limits"><p class="cdr-limits__head"><strong>This page checks the rule, not your server.</strong></p><ul>' +
  '<li><strong>The version of your client.</strong> Run <code>certbot --version</code>. Certbot renews by share of the lifetime since 4.1, before that 30 days before the end.</li>' +
  '<li><strong>Renewal information (ARI).</strong> Let&#39;s Encrypt can tell a client to renew earlier. Certbot asks since 4.1. Then the real date can be earlier than here.</li>' +
  '<li><strong>Whether the job runs at all.</strong> Look at <code>systemctl list-timers</code> or the log of cron.</li>' +
  '<li><strong>Whether the web server loads the new file.</strong> A renewed certificate on disk changes nothing until a reload. Use <code>--deploy-hook</code>.</li>' +
  '</ul></div>';

function daysLeftText(run: Renewal, unit: boolean): string {
  const n = Math.abs(run.daysLeft);
  const days = `${n.toLocaleString('en-US')} ${n === 1 ? 'day' : 'days'}`;
  if (run.late) return n === 0 ? 'a few hours too late' : `${days} too late`;
  return unit ? `${days} left` : n.toLocaleString('en-US');
}

function tileHtml(tile: RenewalTile): string {
  return (
    `<li class="cdr-tile" data-state="${tile.state}">` +
    `<span class="cdr-tile__label">${escapeHtml(tile.label)}</span>` +
    `<strong class="cdr-tile__word" data-k="tile:${tile.seconds}">${escapeHtml(tile.word)}</strong>` +
    `<span class="cdr-tile__line">${escapeHtml(tile.line)}</span></li>`
  );
}

function runsHtml(report: RenewalReport): string {
  const { runs } = report;
  if (runs.length === 0) return '';
  const zone = escapeHtml(report.zone);
  const count = runs.length === 1 ? 'The first renewal' : `The first ${runs.length} renewals`;
  const rows = runs.map((run, i) => {
    return (
      `<tr data-k="run:${i}"${run.late ? ' data-late' : ''}>` +
      `<td data-label="Renewal">${run.local} ${zone}</td>` +
      `<td data-label="Certificate ends">${run.endsLocal} ${zone}</td>` +
      `<td data-label="Days left">${daysLeftText(run, false)}</td></tr>`
    );
  });
  return (
    `<table class="cdr-runs"><caption>${count} at ${escapeHtml(report.lifetime)}</caption>` +
    '<thead><tr><th scope="col">Renewal</th><th scope="col">Certificate ends</th><th scope="col">Days left</th></tr></thead>' +
    `<tbody>${rows.join('')}</tbody></table>`
  );
}

/** Tiles, notes, runs, limits. */
export function renewalHtml(report: RenewalReport): string {
  const notes = report.notes.map((note) => `<li data-note="${note.id}">${escapeHtml(note.text)}</li>`).join('');
  return (
    `<ul class="cdr-tiles">${report.tiles.map(tileHtml).join('')}</ul>` +
    (notes ? `<ul class="cdr-notes">${notes}</ul>` : '') +
    runsHtml(report) +
    LIMITS_HTML
  );
}

/** The message alone; the page ties it to the field named by `problem.field`. */
export function problemHtml(problem: RenewalProblem): string {
  return `<p class="cdr-error" data-field="${problem.field}">${escapeHtml(problem.error)}</p>`;
}

/** "Copy all": summary, rule, zone, tiles and the renewals as plain text. */
export function copyAllText(report: RenewalReport): string {
  const rule =
    report.rule === 'cron'
      ? [`Rule: ${report.expr}`, `Each run: ${JOB_TEXT[report.job ?? 'always']}`]
      : [
          `Rule: ${report.days} ${report.days === 1 ? 'day' : 'days'} ${report.rule === 'after' ? 'after issue' : 'before the end'}`,
        ];
  const lines = [
    report.summary,
    '',
    `Issued: ${report.startsLocal.slice(0, 10)}`,
    `Lifetime: ${report.lifetime}`,
    ...rule,
    `Time zone: ${report.zone}`,
    '',
    ...report.tiles.map((tile) => `${tile.label}: ${tile.word}. ${tile.line}.`),
  ];
  if (report.runs.length > 0) {
    lines.push(
      '',
      `Renewals at ${report.lifetime}:`,
      ...report.runs.map(
        (run) =>
          `${run.local} ${report.zone}, certificate ends ${run.endsLocal} ${report.zone}, ${daysLeftText(run, true)}`,
      ),
    );
  }
  return lines.join('\n');
}
