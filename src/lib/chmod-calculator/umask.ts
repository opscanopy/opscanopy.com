/**
 * umask — what new files and folders get, and which umask gives a wanted mode.
 *
 * Files are created with at most 0666 and directories with 0777; the umask only
 * takes bits away: `mode & ~umask`, never a subtraction (umask(2)). So no umask
 * can give a new file the execute bit.
 *
 * The result HTML is built here too, shared by the Astro frontmatter (the seeded
 * 022) and the island. Everything is pure and nothing throws on user input.
 */
import { escapeHtml } from '../escape-html';
import { ALERT_SVG, copyBtnHtml } from './render';

/** A parsed umask field. `empty` is not an error: nothing was typed. */
export type UmaskInput =
  | { valid: true; mask: number; note?: string }
  | { valid: false; empty: true }
  | { valid: false; empty?: undefined; error: string };

/** Everything a umask leads to. */
export interface UmaskResult {
  /** Three digits, e.g. `027`. */
  octal: string;
  files: string;
  filesSymbolic: string;
  dirs: string;
  dirsSymbolic: string;
  /** As `umask -S` prints it: the bits that stay, e.g. `u=rwx,g=rx,o=`. */
  symbolic: string;
  command: string;
}

/** The umask that gives a wanted mode. */
export interface WayBack {
  mask: number;
  target: 'files' | 'directories';
}

const ENTER = 'Enter a umask such as 022 or u=rwx,g=rx,o=rx.';
const CLASSES = ['u', 'g', 'o'] as const;

const octal3 = (n: number): string => n.toString(8).padStart(3, '0');

/** The three digits of a mode: user, group, other. */
const digits = (mode: number): number[] => [(mode >> 6) & 7, (mode >> 3) & 7, mode & 7];

const rwx = (digit: number, off: string): string =>
  (digit & 4 ? 'r' : off) + (digit & 2 ? 'w' : off) + (digit & 1 ? 'x' : off);

/** `0750` → `u=rwx,g=rx,o=` */
const clauses = (mode: number): string =>
  digits(mode)
    .map((digit, i) => `${CLASSES[i]}=${rwx(digit, '')}`)
    .join(',');

export function fromUmask(mask: number): UmaskResult {
  const files = 0o666 & ~mask;
  const dirs = 0o777 & ~mask;
  const ls = (mode: number): string =>
    digits(mode)
      .map((digit) => rwx(digit, '-'))
      .join('');
  return {
    octal: octal3(mask),
    files: octal3(files),
    filesSymbolic: ls(files),
    dirs: octal3(dirs),
    dirsSymbolic: ls(dirs),
    symbolic: clauses(dirs),
    command: `umask ${octal3(mask)}`,
  };
}

/** Read a umask as the shell does: `022`, `u=rwx,g=rx,o=`, or a pasted line with either. */
export function parseUmask(raw: string): UmaskInput {
  // `umask 027`, `umask -S u=rwx,…` and systemd's `UMask=0027`.
  const text = raw
    .trim()
    .replace(/^umask(?:\s*=\s*|\s+-S(?=\s|$)|(?=\s|$))/i, '')
    .trim();
  if (text === '') return { valid: false, empty: true };
  const fail = (error: string): UmaskInput => ({ valid: false, error });

  const prefixed = /^0o([0-7]{1,4})$/i.exec(text);
  if (prefixed) return fail(`Write ${prefixed[1].padStart(3, '0')}, without the o.`);

  if (/^\d+$/.test(text)) {
    const wrong = /[89]/.exec(text);
    if (wrong) return fail(`${wrong[0]} is not an octal digit. A umask uses the digits 0 to 7.`);
    if (text.length > 4) return fail('A umask has three digits, or four with a leading zero.');
    const mask = parseInt(text, 8) & 0o777;
    if (text.length === 4 && text[0] !== '0') {
      return { valid: true, mask, note: `Linux uses only the last three digits: ${octal3(mask)}.` };
    }
    return { valid: true, mask };
  }

  // A mode as `ls -l` prints it, with or without the type letter.
  const mode = /^[-a-z]?([r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-])$/.exec(text);
  if (mode) {
    const kept = [...mode[1]].reduce((sum, c, i) => sum | (/[rwxst]/.test(c) ? 0o400 >> i : 0), 0);
    return fail(`That is a mode, not a umask. Use the Symbolic field above, or write ${clauses(kept)}.`);
  }

  return parseSymbolicUmask(text, fail);
}

/** `u=rwx,g=rx,o=`: the bits that stay. bash refuses a space after a comma; we allow it. */
function parseSymbolicUmask(text: string, fail: (error: string) => UmaskInput): UmaskInput {
  const parts = text.split(',').map((part) => /^([ugoa]*)([=+-])(.*)$/.exec(part.trim()));
  if (parts.some((part) => part === null)) return fail(ENTER);
  const clauseList = parts as RegExpExecArray[];
  if (clauseList.some((part) => !/^[rwx]*$/.test(part[3]))) {
    return fail('After the sign, a umask takes only r, w and x.');
  }

  // `+` and `-` change the umask the shell has now. They are only readable here
  // once `=` has set every class they name.
  const kept: Partial<Record<(typeof CLASSES)[number], number>> = {};
  let known = true;
  for (const [, who, sign, letters] of clauseList) {
    const bits = (letters.includes('r') ? 4 : 0) | (letters.includes('w') ? 2 : 0) | (letters.includes('x') ? 1 : 0);
    for (const c of CLASSES) {
      if (who !== '' && !who.includes('a') && !who.includes(c)) continue;
      const now = kept[c];
      if (sign === '=') kept[c] = bits;
      else if (now === undefined) known = false;
      else kept[c] = sign === '+' ? now | bits : now & ~bits;
    }
  }
  const { u, g, o } = kept;
  if (!known || u === undefined || g === undefined || o === undefined) {
    return fail(
      `${text} changes the umask your shell has now, and this page cannot know it. ` +
        'Write all three parts, for example u=rwx,g=rx,o=rx.',
    );
  }
  return { valid: true, mask: 0o777 & ~((u << 6) | (g << 3) | o) };
}

/**
 * The umask for a wanted mode, or null when it would let everybody write to
 * every new file. A mode with an execute bit is read as a directory, any other
 * as a file. For a file, a digit without read also gives up execute, so that the
 * matching directories stay sensible: 640 gives 027, not 026.
 */
export function umaskForMode(mode: number): WayBack | null {
  if (mode & 0o002) return null;
  if (mode & 0o111) return { mask: 0o777 & ~mode, target: 'directories' };
  const [u, g, o] = digits(mode).map((digit) => (6 ^ digit) + (digit & 4 ? 0 : 1));
  return { mask: (u << 6) | (g << 3) | o, target: 'files' };
}

/** The line under the rows, for the mode in the matrix (`755`, `2775`). */
export function wayBackText(octal: string): string {
  const mode = parseInt(octal, 8);
  const back = umaskForMode(mode & 0o777);
  if (!back) {
    return (
      'A umask for this would let everybody write to every new file. ' +
      'Set this mode with chmod on the one folder that needs it.'
    );
  }
  const made = fromUmask(back.mask);
  const other = back.target === 'files' ? `New directories then get ${made.dirs}.` : `New files then get ${made.files}.`;
  const special = mode > 0o777 ? ' A umask cannot set setuid, setgid or sticky. Use chmod for those.' : '';
  return `To get ${octal3(mode & 0o777)} on new ${back.target}: umask ${made.octal}. ${other}${special}`;
}

/* ── HTML ─────────────────────────────────────────────────────────────────── */

export const UMASK_EMPTY_HTML = `<p class="chmod-empty body-sm text-mute">${ENTER}</p>`;

export function umaskResultHtml(result: UmaskResult, note?: string): string {
  const row = (label: string, shown: string, copied = shown): string =>
    '<div class="chmod-row">' +
    `<span class="chmod-row__k">${label}</span>` +
    `<span class="chmod-row__v-wrap"><span class="chmod-row__v">${escapeHtml(shown)}</span>${copyBtnHtml(label, copied)}</span></div>`;
  return (
    '<div class="chmod-card">' +
    row('New files', `${result.files} · ${result.filesSymbolic}`, result.files) +
    row('New directories', `${result.dirs} · ${result.dirsSymbolic}`, result.dirs) +
    row('Symbolic', result.symbolic) +
    row('Command', result.command) +
    '</div>' +
    (note ? `<p class="chmod-hint caption text-mute">${escapeHtml(note)}</p>` : '')
  );
}

export function umaskErrorHtml(message: string): string {
  return (
    '<div class="chmod-error">' +
    ALERT_SVG +
    '<div><p class="chmod-error__title">Could not read that umask</p>' +
    `<p id="chmod-umask-error" class="chmod-error__detail">${escapeHtml(message)}</p></div></div>`
  );
}

/** The status line: "umask 027 · new files 640 · new directories 750". */
export function umaskSummaryText(result: UmaskResult): string {
  return `umask ${result.octal} · new files ${result.files} · new directories ${result.dirs}`;
}
