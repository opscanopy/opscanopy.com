/**
 * umask (rank 16). Cases U1–U26 and W1–W12 of
 * docs/plans/growth-2027-01/spec-pipelines-renewal.md, section 2. How each value
 * is read was compared with bash 5.2; the file modes follow umask(2).
 */
import { describe, it, expect } from 'vitest';
import {
  umaskSummaryText,
  fromUmask,
  parseUmask,
  UMASK_EMPTY_HTML,
  umaskErrorHtml,
  umaskForMode,
  umaskResultHtml,
  wayBackText,
} from './umask';

const maskOf = (input: string): string | undefined => {
  const r = parseUmask(input);
  return r.valid ? fromUmask(r.mask).octal : undefined;
};
const errorOf = (input: string): string | undefined => {
  const r = parseUmask(input);
  return r.valid || r.empty ? undefined : r.error;
};

describe('fromUmask', () => {
  const CASES: Array<[string, string, string, string, string, string, string]> = [
    ['U1', '022', '644', 'rw-r--r--', '755', 'rwxr-xr-x', 'u=rwx,g=rx,o=rx'],
    ['U2', '002', '664', 'rw-rw-r--', '775', 'rwxrwxr-x', 'u=rwx,g=rwx,o=rx'],
    ['U3', '027', '640', 'rw-r-----', '750', 'rwxr-x---', 'u=rwx,g=rx,o='],
    ['U4', '077', '600', 'rw-------', '700', 'rwx------', 'u=rwx,g=,o='],
    ['U5', '007', '660', 'rw-rw----', '770', 'rwxrwx---', 'u=rwx,g=rwx,o='],
    // The trap: subtracting 023 from 666 gives 643.
    ['U6', '023', '644', 'rw-r--r--', '754', 'rwxr-xr--', 'u=rwx,g=rx,o=r'],
    ['U7', '000', '666', 'rw-rw-rw-', '777', 'rwxrwxrwx', 'u=rwx,g=rwx,o=rwx'],
    ['U8', '777', '000', '---------', '000', '---------', 'u=,g=,o='],
  ];
  for (const [id, octal, files, filesSymbolic, dirs, dirsSymbolic, symbolic] of CASES) {
    it(`${id}: ${octal}`, () => {
      expect(fromUmask(parseInt(octal, 8))).toEqual({
        octal,
        files,
        filesSymbolic,
        dirs,
        dirsSymbolic,
        symbolic,
        command: `umask ${octal}`,
      });
    });
  }
});

describe('parseUmask', () => {
  const READ: Array<[string, string, string]> = [
    ['U9', '0027', '027'],
    ['U10', '22', '022'],
    ['U11', '2', '002'],
    ['U13', 'u=rwx,g=rx,o=', '027'],
    ['U14', 'u=rwx,go=rx', '022'],
    ['U15', 'a=rx,ug+w', '002'],
    ['U16', '=rx', '222'],
    ['U17', 'umask 027', '027'],
    ['U17', 'umask -S u=rwx,g=rx,o=', '027'],
    ['U17', 'UMask=0027', '027'],
    ['U25', 'u=rwx, g=rx,o=', '027'],
    ['a minus after every class is set', 'a=rwx,o-w', '002'],
    ['spaces around', '  022\n', '022'],
  ];
  for (const [id, input, octal] of READ) {
    it(`${id}: ${JSON.stringify(input)} is ${octal}`, () => {
      const r = parseUmask(input);
      expect(r).toMatchObject({ valid: true });
      expect(maskOf(input)).toBe(octal);
      expect(r.valid && r.note).toBeUndefined();
    });
  }

  it('U12: a fourth digit is dropped, with a note', () => {
    expect(parseUmask('1022')).toEqual({ valid: true, mask: 0o022, note: 'Linux uses only the last three digits: 022.' });
  });

  it('U18: an empty field is not an error', () => {
    for (const input of ['', '   ', 'umask']) expect(parseUmask(input)).toEqual({ valid: false, empty: true });
  });

  const unknowable = (input: string) =>
    `${input} changes the umask your shell has now, and this page cannot know it. ` +
    'Write all three parts, for example u=rwx,g=rx,o=rx.';
  const LETTERS = 'After the sign, a umask takes only r, w and x.';
  const WRONG: Array<[string, string, string]> = [
    ['U19', '028', '8 is not an octal digit. A umask uses the digits 0 to 7.'],
    ['U20', '10000', 'A umask has three digits, or four with a leading zero.'],
    ['U21', '0o22', 'Write 022, without the o.'],
    ['U22', 'g-w', unknowable('g-w')],
    ['U23', 'go=', unknowable('go=')],
    ['U23', 'u=rwx,g=rx', unknowable('u=rwx,g=rx')],
    ['U24', 'g=u', LETTERS],
    ['U24', 'go=X', LETTERS],
    ['U24', 'u=rwxs,go=', LETTERS],
    ['U26', 'rwxr-x---', 'That is a mode, not a umask. Use the Symbolic field above, or write u=rwx,g=rx,o=.'],
    ['U26, as ls prints it', '-rwxr-x---', 'That is a mode, not a umask. Use the Symbolic field above, or write u=rwx,g=rx,o=.'],
    ['neither form', 'hello', 'Enter a umask such as 022 or u=rwx,g=rx,o=rx.'],
    ['an empty part', 'u=rwx,,o=', 'Enter a umask such as 022 or u=rwx,g=rx,o=rx.'],
  ];
  for (const [id, input, error] of WRONG) {
    it(`${id}: ${input}`, () => {
      expect(errorOf(input)).toBe(error);
    });
  }

  it('reads every umask back from its own symbolic form', () => {
    for (let mask = 0; mask <= 0o777; mask++) expect(maskOf(fromUmask(mask).symbolic)).toBe(fromUmask(mask).octal);
  });
});

describe('the way back from a mode', () => {
  const CASES: Array<[string, string, string]> = [
    ['W1', '755', 'To get 755 on new directories: umask 022. New files then get 644.'],
    ['W2', '750', 'To get 750 on new directories: umask 027. New files then get 640.'],
    ['W3', '700', 'To get 700 on new directories: umask 077. New files then get 600.'],
    ['W4', '775', 'To get 775 on new directories: umask 002. New files then get 664.'],
    ['W5', '711', 'To get 711 on new directories: umask 066. New files then get 600.'],
    ['W6', '644', 'To get 644 on new files: umask 022. New directories then get 755.'],
    ['W7', '640', 'To get 640 on new files: umask 027. New directories then get 750.'],
    ['W8', '600', 'To get 600 on new files: umask 077. New directories then get 700.'],
    ['W9', '660', 'To get 660 on new files: umask 007. New directories then get 770.'],
    ['W10', '444', 'To get 444 on new files: umask 222. New directories then get 555.'],
    [
      'W11',
      '2775',
      'To get 775 on new directories: umask 002. New files then get 664. ' +
        'A umask cannot set setuid, setgid or sticky. Use chmod for those.',
    ],
  ];
  for (const [id, mode, text] of CASES) {
    it(`${id}: ${mode}`, () => expect(wayBackText(mode)).toBe(text));
  }

  it('W12: no umask is suggested that lets everybody write', () => {
    for (const mode of ['777', '666', '1777', '002']) {
      expect(umaskForMode(parseInt(mode, 8))).toBeNull();
      expect(wayBackText(mode)).toBe(
        'A umask for this would let everybody write to every new file. ' +
          'Set this mode with chmod on the one folder that needs it.',
      );
    }
  });

  it('gives exactly the wanted mode, for all 512', () => {
    for (let mode = 0; mode <= 0o777; mode++) {
      const back = umaskForMode(mode);
      if (mode & 0o002) {
        expect(back).toBeNull();
        continue;
      }
      const made = fromUmask(back!.mask);
      expect(parseInt(back!.target === 'directories' ? made.dirs : made.files, 8)).toBe(mode);
    }
  });
});

describe('the HTML of the block', () => {
  it('has four rows, each with a copy button', () => {
    const html = umaskResultHtml(fromUmask(0o022));
    for (const text of ['644 · rw-r--r--', '755 · rwxr-xr-x', 'u=rwx,g=rx,o=rx', 'umask 022']) expect(html).toContain(text);
    expect(html.match(/class="chmod-row"/g)).toHaveLength(4);
    expect([...html.matchAll(/data-copy="([^"]*)"/g)].map((m) => m[1])).toEqual(['644', '755', 'u=rwx,g=rx,o=rx', 'umask 022']);
    expect(html).not.toContain('Linux uses only');
    expect(umaskResultHtml(fromUmask(0o022), 'Linux uses only the last three digits: 022.')).toContain('Linux uses only');
  });

  it('escapes what the visitor typed', () => {
    const r = parseUmask('g-w<img src=x>');
    expect(r.valid).toBe(false);
    expect(umaskErrorHtml('<img src=x>')).toContain('&lt;img');
  });

  it('has a status line and an empty state', () => {
    expect(umaskSummaryText(fromUmask(0o027))).toBe('umask 027 · new files 640 · new directories 750');
    expect(UMASK_EMPTY_HTML).toContain('Enter a umask such as 022 or u=rwx,g=rx,o=rx.');
  });
});
