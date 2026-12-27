/** Which known name did the author probably mean? Pure string rules, no lists. */

/**
 * Letters added, removed, changed, or two neighbours swapped. It keeps three
 * rows and not the whole table, because one file can ask a million times.
 */
export function editDistance(a: string, b: string): number {
  let older: number[] = [];
  let last: number[] = [];
  for (let j = 0; j <= b.length; j++) last.push(j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const change = a[i - 1] === b[j - 1] ? 0 : 1;
      let edits = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + change);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        edits = Math.min(edits, older[j - 2] + 1);
      }
      row.push(edits);
    }
    older = last;
    last = row;
  }
  return last[b.length];
}

/** The one name that is clearly nearest, for "Did you mean …?"; none on a tie. */
export function nearestName(name: string, known: readonly string[]): string | undefined {
  const wrong = name.toLowerCase();
  // The author's step ids can be many; comparing with thousands would take minutes.
  if (wrong.length > 60 || known.length > 200) return undefined;

  // `working-dir` is far from `working-directory` in edits, but it is its start.
  const sameStart = known.filter((k) => {
    const right = k.toLowerCase();
    return (
      Math.min(wrong.length, right.length) >= 4 && (right.startsWith(wrong) || wrong.startsWith(right))
    );
  });
  if (sameStart.length === 1) return sameStart[0];

  let distance = wrong.length <= 4 ? 1 : 2;
  let nearest: string[] = [];
  for (const k of known) {
    if (Math.abs(k.length - wrong.length) > distance) continue;
    const edits = editDistance(wrong, k.toLowerCase());
    if (edits > distance) continue;
    nearest = edits < distance ? [k] : [...nearest, k];
    distance = edits;
  }
  return nearest.length === 1 ? nearest[0] : undefined;
}

const digits = (s: string): string => s.replace(/\D/g, '');

/** Is `name` inside `label` between separators, as in `my-ubuntu-latest`? */
function containsWhole(label: string, name: string): boolean {
  const separator = (c: string | undefined) => c === undefined || /[-_.]/.test(c);
  for (let at = label.indexOf(name); at !== -1; at = label.indexOf(name, at + 1)) {
    if (separator(label[at - 1]) && separator(label[at + name.length])) return true;
  }
  return false;
}

/**
 * The hosted runner a label misspells, or undefined for a known name and for
 * anything that can be somebody's own runner. The digits must be equal, so
 * `ubuntu-20.04` (retired) is not taken for a typo of `ubuntu-24.04`.
 */
export function nearRunner(label: string, known: readonly string[]): string | undefined {
  const wrong = label.toLowerCase();
  if (wrong.length > 40 || known.some((k) => containsWhole(wrong, k))) return undefined;

  const parts = wrong.split('-');
  const numbers = digits(wrong);
  let nearest: string | undefined;
  let distance = Infinity;
  for (const k of known) {
    const right = k.split('-');
    // One edit in all, or one in each part, cannot bridge a greater difference.
    if (Math.abs(k.length - wrong.length) > right.length || digits(k) !== numbers) continue;
    const edits = editDistance(wrong, k);
    const partByPart =
      parts.length === right.length && parts.every((p, i) => editDistance(p, right[i]) <= 1);
    if ((edits <= 1 || partByPart) && edits < distance) {
      nearest = k;
      distance = edits;
    }
  }
  return nearest;
}
