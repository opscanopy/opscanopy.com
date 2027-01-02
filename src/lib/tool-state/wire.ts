/**
 * Shared client-side wiring for auto-restore-last-input + Save-snapshot,
 * so each of the ~25 tool playgrounds only needs a few lines of glue rather
 * than re-implementing localStorage read/write/eviction 25 times. Reuses
 * whatever the tool already reuses as its "share serializer" (a hash-state
 * key's built value, a JSON encodeState, or — for tools with none — the raw
 * input text) as the stored value.
 *
 * The pure logic lives in last-input.ts and snapshots.ts and is tested there;
 * the snapshot bar's wiring is tested against DOM-shaped fakes (wire.test.ts).
 */
import {
  LAST_INPUT_KEY,
  parseLastInputStore,
  serializeLastInputStore,
  recordLastInput,
  getLastInput,
  forgetLastInput,
  looksSecret,
} from './last-input';
import {
  SNAPSHOT_KEY,
  parseSnapshotStore,
  serializeSnapshotStore,
  addSnapshot,
  isSnapshotTooLarge,
  removeSnapshotAt,
  snapshotsForSlug,
  type Snapshot,
  type SnapshotStore,
} from './snapshots';

function readLastInputStore() {
  try {
    return parseLastInputStore(localStorage.getItem(LAST_INPUT_KEY));
  } catch {
    return parseLastInputStore(null);
  }
}

function writeLastInputStore(store: ReturnType<typeof parseLastInputStore>): void {
  try {
    localStorage.setItem(LAST_INPUT_KEY, serializeLastInputStore(store));
  } catch {
    /* storage blocked or quota exceeded — the tool just won't remember this one */
  }
}

/**
 * Call once during init, BEFORE seeding from an example — the restored value, or null.
 *
 * Earlier versions of the site stored some credentials they should have
 * refused. Such a value is deleted here instead of restored. A tool that stores
 * its input encoded passes `readPlain`, which returns the text inside.
 */
export function getRestoredLastInput(
  slug: string,
  readPlain?: (stored: string) => string | null | undefined,
): string | null {
  const store = readLastInputStore();
  const value = getLastInput(store, slug);
  if (value === null) return null;
  let plain: string | null | undefined;
  try {
    plain = readPlain?.(value);
  } catch {
    /* not readable: the tool decides what to do with it */
  }
  if (!looksSecret(value) && !looksSecret(plain ?? '')) return value;
  writeLastInputStore(forgetLastInput(store, slug));
  return null;
}

/** Call after every successful, user-initiated evaluation, for tools with autoRestore enabled. */
export function recordToolLastInput(slug: string, value: string): void {
  const store = readLastInputStore();
  const next = recordLastInput(store, slug, value, new Date().toISOString());
  if (next !== store) writeLastInputStore(next);
}

function readSnapshotStore(): SnapshotStore {
  try {
    return parseSnapshotStore(localStorage.getItem(SNAPSHOT_KEY));
  } catch {
    return parseSnapshotStore(null);
  }
}

/** Store the blob and read it back: true only when the browser really kept it. */
function storeSnapshots(store: SnapshotStore): boolean {
  const raw = serializeSnapshotStore(store);
  try {
    localStorage.setItem(SNAPSHOT_KEY, raw);
    return localStorage.getItem(SNAPSHOT_KEY) === raw;
  } catch {
    return false;
  }
}

/**
 * Evict-oldest-retry-once on quota, across ALL tools' snapshots (one shared
 * cap). The list is newest-first and the last of equal times goes, so the
 * snapshot just added is never the one evicted. Returns whether it was stored.
 */
function writeSnapshotStore(store: SnapshotStore): boolean {
  if (storeSnapshots(store)) return true;
  if (store.snapshots.length < 2) return false;
  const oldestIndex = store.snapshots.reduce(
    (oldest, s, i) => (s.at <= store.snapshots[oldest].at ? i : oldest),
    0,
  );
  return storeSnapshots(removeSnapshotAt(store, oldestIndex));
}

function formatSnapshotLabel(atIso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(
      new Date(atIso),
    );
  } catch {
    return atIso;
  }
}

export interface SnapshotUiOptions {
  slug: string;
  saveBtn: HTMLButtonElement;
  snapshotSelect: HTMLSelectElement;
  deleteBtn: HTMLButtonElement;
  /** The current serialized value to snapshot (reuse the tool's own share serializer). */
  getValue: () => string;
  /** Restore a snapshot's value into the tool's own input, then re-evaluate. */
  setValue: (value: string) => void;
  savedLabel?: string;
  placeholderLabel?: string;
  emptyLabel?: string;
}

/** Wire the Save-snapshot button + restore <select> + delete button for one tool instance. */
export function wireSnapshotUI(opts: SnapshotUiOptions): void {
  const {
    slug,
    saveBtn,
    snapshotSelect,
    deleteBtn,
    getValue,
    setValue,
    savedLabel = 'Saved',
    placeholderLabel = 'Load a snapshot…',
    emptyLabel = 'No snapshots yet',
  } = opts;
  const status = saveBtn.closest('[data-snapshot-bar]')?.querySelector('[data-snapshot-status]');
  let statusTimer: ReturnType<typeof setTimeout> | undefined;

  /** Announce one line, then clear it so the same line is announced again next time. */
  function announce(text: string, ms: number): void {
    if (!status) return;
    clearTimeout(statusTimer);
    status.textContent = text;
    statusTimer = setTimeout(() => {
      status.textContent = '';
    }, ms);
  }

  /**
   * Show the outcome on the save button. `aria-disabled` rather than
   * `disabled`: a disabled button drops the keyboard focus.
   */
  function showOnButton(label: string, statusText: string, ms: number): void {
    const original = saveBtn.textContent;
    saveBtn.textContent = label;
    saveBtn.setAttribute('aria-disabled', 'true');
    announce(statusText, ms);
    setTimeout(() => {
      saveBtn.textContent = original;
      saveBtn.removeAttribute('aria-disabled');
    }, ms);
  }

  function currentSnapshots(): Snapshot[] {
    return snapshotsForSlug(readSnapshotStore(), slug);
  }

  function renderOptions(): void {
    const snaps = currentSnapshots();
    snapshotSelect.innerHTML = '';
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = snaps.length > 0 ? placeholderLabel : emptyLabel;
    snapshotSelect.appendChild(placeholder);
    snaps.forEach((s, i) => {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = formatSnapshotLabel(s.at);
      snapshotSelect.appendChild(opt);
    });
    snapshotSelect.disabled = snaps.length === 0;
    // A picker with nothing to pick is noise: hidden until the first save.
    // Only the kit's SnapshotBar opts in (it server-renders the select
    // `hidden`); a playground not yet migrated still renders it visible, and
    // hiding it on hydration there would be a layout shift.
    if (snapshotSelect.closest('[data-snapshot-bar]')) snapshotSelect.hidden = snaps.length === 0;
    deleteBtn.hidden = !snapshotSelect.value;
  }

  saveBtn.addEventListener('click', () => {
    if (saveBtn.getAttribute('aria-disabled') === 'true') return;
    const value = getValue();
    if (!value) return;
    if (isSnapshotTooLarge(value)) {
      const text = 'Too large to save (limit 24 KB)';
      showOnButton(text, text, 3000);
      return;
    }
    const store = readSnapshotStore();
    const next = addSnapshot(store, slug, value, new Date().toISOString());
    if (next !== store && writeSnapshotStore(next)) {
      renderOptions();
      showOnButton(savedLabel, 'Snapshot saved.', 1500);
    } else {
      showOnButton('Not saved', 'Not saved: the browser refused to store it.', 3000);
    }
  });

  /** The chosen snapshot's place in this tool's list, or -1 for the first entry. */
  const chosenIndex = (): number => (snapshotSelect.value === '' ? -1 : Number(snapshotSelect.value));

  snapshotSelect.addEventListener('change', () => {
    deleteBtn.hidden = !snapshotSelect.value;
    const snap = currentSnapshots()[chosenIndex()];
    if (snap) setValue(snap.value);
  });

  deleteBtn.addEventListener('click', () => {
    // Read the store ONCE and derive both the per-slug list and the global
    // index from that SAME instance — parseSnapshotStore() JSON.parses fresh
    // objects on every call, so comparing a snapshot read earlier against a
    // freshly re-read store's array via indexOf() would never match (always
    // a different object reference for identical content).
    const store = readSnapshotStore();
    const target = snapshotsForSlug(store, slug)[chosenIndex()];
    if (!target) return;
    const globalIndex = store.snapshots.indexOf(target);
    if (globalIndex === -1) return;
    if (!storeSnapshots(removeSnapshotAt(store, globalIndex))) return;
    renderOptions();
    // The delete button has just been hidden, so the focus needs a new place.
    saveBtn.focus();
    announce('Snapshot deleted.', 3000);
  });

  renderOptions();
}
