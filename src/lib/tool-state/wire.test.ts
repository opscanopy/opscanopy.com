/**
 * The snapshot bar's wiring, run against small DOM-shaped fakes (vitest here
 * has no DOM). Only what wireSnapshotUI touches is modelled.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getRestoredLastInput, wireSnapshotUI } from './wire';
import { LAST_INPUT_KEY } from './last-input';
import { SNAPSHOT_KEY, parseSnapshotStore } from './snapshots';

class FakeEl {
  textContent = '';
  value = '';
  hidden = false;
  disabled = false;
  children: FakeEl[] = [];
  attrs = new Map<string, string>();
  focused = 0;
  bar: FakeEl | null = null;
  status: FakeEl | null = null;
  private listeners = new Map<string, Array<() => void>>();
  addEventListener(type: string, fn: () => void) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), fn]);
  }
  fire(type: string) {
    if (type === 'click' && this.disabled) return; // as a browser does
    this.listeners.get(type)?.forEach((fn) => fn());
  }
  appendChild(c: FakeEl) {
    this.children.push(c);
  }
  set innerHTML(_: string) {
    this.children = [];
    this.value = '';
  }
  setAttribute(k: string, v: string) {
    this.attrs.set(k, v);
  }
  getAttribute(k: string) {
    return this.attrs.get(k) ?? null;
  }
  removeAttribute(k: string) {
    this.attrs.delete(k);
  }
  closest() {
    return this.bar;
  }
  querySelector(sel: string) {
    return sel === '[data-snapshot-status]' ? this.status : null;
  }
  focus() {
    this.focused++;
  }
}

function fakeStorage() {
  const data = new Map<string, string>();
  return {
    data,
    refuse: false,
    drop: false,
    getItem: (k: string) => data.get(k) ?? null,
    setItem(k: string, v: string) {
      if (this.refuse) throw new DOMException('full', 'QuotaExceededError');
      if (!this.drop) data.set(k, v);
    },
  };
}

function setup(initial = 'typed text') {
  const bar = new FakeEl();
  const [save, select, del, status] = [new FakeEl(), new FakeEl(), new FakeEl(), new FakeEl()];
  save.textContent = 'Save snapshot';
  bar.status = status;
  save.bar = select.bar = del.bar = bar;
  const tool = { value: initial, loads: 0 };
  wireSnapshotUI({
    slug: 'subnet-calculator',
    saveBtn: save as unknown as HTMLButtonElement,
    snapshotSelect: select as unknown as HTMLSelectElement,
    deleteBtn: del as unknown as HTMLButtonElement,
    getValue: () => tool.value,
    setValue: (v) => {
      tool.value = v;
      tool.loads++;
    },
  });
  const pick = (v: string) => {
    select.value = v;
    select.fire('change');
  };
  return { save, select, del, status, tool, pick };
}

let storage: ReturnType<typeof fakeStorage>;
const stored = () => parseSnapshotStore(storage.getItem(SNAPSHOT_KEY)).snapshots;

beforeEach(() => {
  vi.useFakeTimers();
  storage = fakeStorage();
  vi.stubGlobal('localStorage', storage);
  vi.stubGlobal('document', { createElement: () => new FakeEl() });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('S1: the first entry of the menu', () => {
  it('leaves the typed text alone when it is chosen', () => {
    const t = setup('10.0.0.0/24');
    t.save.fire('click');
    t.tool.value = 'something newer';
    t.pick('');
    expect(t.tool).toEqual({ value: 'something newer', loads: 0 });
    expect(t.del.hidden).toBe(true);
  });

  it('deletes nothing when it is chosen', () => {
    const t = setup();
    t.save.fire('click');
    t.pick('');
    t.del.fire('click');
    expect(stored()).toHaveLength(1);
  });

  it('still loads the snapshot that is chosen', () => {
    const t = setup('10.0.0.0/24');
    t.save.fire('click');
    t.tool.value = 'x';
    t.pick('0');
    expect(t.tool).toEqual({ value: '10.0.0.0/24', loads: 1 });
  });
});

describe('S2: saving and deleting are announced and keep the focus', () => {
  it('says "Snapshot saved." and never disables the button', () => {
    const t = setup();
    t.save.fire('click');
    expect(t.save.textContent).toBe('Saved');
    expect(t.status.textContent).toBe('Snapshot saved.');
    expect(t.save.disabled).toBe(false);
    expect(t.save.getAttribute('aria-disabled')).toBe('true');
    vi.advanceTimersByTime(1500);
    expect(t.save.textContent).toBe('Save snapshot');
    expect(t.save.getAttribute('aria-disabled')).toBeNull();
    expect(t.status.textContent).toBe('');
  });

  it('ignores a second press while the answer stands', () => {
    const t = setup();
    t.save.fire('click');
    t.save.fire('click');
    expect(stored()).toHaveLength(1);
    vi.advanceTimersByTime(1500);
    expect(t.save.textContent).toBe('Save snapshot');
  });

  it('says "Snapshot deleted." and moves the focus to the save button', () => {
    const t = setup();
    t.save.fire('click');
    vi.advanceTimersByTime(1500);
    t.pick('0');
    t.del.fire('click');
    expect(stored()).toHaveLength(0);
    expect(t.status.textContent).toBe('Snapshot deleted.');
    expect(t.save.focused).toBe(1);
  });

  it('a delete during "Saved" does not lose its own announcement', () => {
    const t = setup();
    t.save.fire('click');
    vi.advanceTimersByTime(1000);
    t.pick('0');
    t.del.fire('click');
    vi.advanceTimersByTime(600);
    expect(t.save.textContent).toBe('Save snapshot');
    expect(t.status.textContent).toBe('Snapshot deleted.');
  });

  it('leaves a button alone that the tool itself has disabled', () => {
    const t = setup();
    t.save.fire('click');
    t.save.disabled = true;
    vi.advanceTimersByTime(3000);
    expect(t.save.disabled).toBe(true);
  });

  it('says nothing when the tool has nothing to save', () => {
    const t = setup('');
    t.save.fire('click');
    expect(t.save.textContent).toBe('Save snapshot');
    expect(t.status.textContent).toBe('');
  });
});

describe('ALL1: "Saved" appears only when it is stored', () => {
  it('saves 24,576 bytes', () => {
    const t = setup('a'.repeat(24_576));
    t.save.fire('click');
    expect(t.save.textContent).toBe('Saved');
    expect(stored()).toHaveLength(1);
  });

  it.each([
    ['24,577 bytes', 'a'.repeat(24_577)],
    ['8,193 three-byte characters', '€'.repeat(8_193)],
  ])('refuses %s and says why', (_, value) => {
    const t = setup(value);
    t.save.fire('click');
    expect(t.save.textContent).toBe('Too large to save (limit 24 KB)');
    expect(t.status.textContent).toBe('Too large to save (limit 24 KB)');
    expect(stored()).toHaveLength(0);
    vi.advanceTimersByTime(2999);
    expect(t.save.textContent).toBe('Too large to save (limit 24 KB)');
    vi.advanceTimersByTime(1);
    expect(t.save.textContent).toBe('Save snapshot');
  });

  it.each(['refuse', 'drop'] as const)('says "Not saved" when the browser does not keep it (%s)', (how) => {
    const t = setup();
    storage[how] = true;
    t.save.fire('click');
    expect(t.save.textContent).toBe('Not saved');
    expect(t.status.textContent).toBe('Not saved: the browser refused to store it.');
    vi.advanceTimersByTime(3000);
    expect(t.save.textContent).toBe('Save snapshot');
  });

  it('makes room by dropping the oldest snapshot, never the new one', () => {
    const t = setup('first');
    vi.setSystemTime(new Date('2027-01-01T10:00:00Z'));
    t.save.fire('click');
    vi.advanceTimersByTime(1500);
    const set = storage.setItem;
    let calls = 0;
    storage.setItem = function (k, v) {
      if (++calls === 1) throw new DOMException('full', 'QuotaExceededError');
      set.call(this, k, v);
    };
    t.tool.value = 'second';
    t.save.fire('click');
    expect(t.save.textContent).toBe('Saved');
    expect(stored().map((s) => s.value)).toEqual(['second']);
  });
});

describe('getRestoredLastInput: a token stored by an earlier version of the site', () => {
  const at = '2027-01-01T00:00:00.000Z';
  const TOKEN = 'ghp_16C7e42F292c6912E7710c838347Ae178B4a';
  let storage: ReturnType<typeof fakeStorage>;
  const keep = (entries: Record<string, string>) =>
    storage.data.set(
      LAST_INPUT_KEY,
      JSON.stringify({ v: 1, entries: Object.fromEntries(Object.entries(entries).map(([k, value]) => [k, { value, at }])) }),
    );
  const kept = () => Object.keys(JSON.parse(storage.data.get(LAST_INPUT_KEY)!).entries);

  beforeEach(() => {
    storage = fakeStorage();
    vi.stubGlobal('localStorage', storage);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('is not restored, and its entry goes', () => {
    keep({ 'regex-log-tester': JSON.stringify({ text: `a\n${TOKEN}` }), 'cidr-checker': '10.0.0.0/8' });
    expect(getRestoredLastInput('regex-log-tester')).toBeNull();
    expect(kept()).toEqual(['cidr-checker']);
  });

  it('is found in an encoded value through the decoder of the tool', () => {
    keep({ 'jq-playground': btoa(TOKEN) });
    expect(getRestoredLastInput('jq-playground', atob)).toBeNull();
    expect(kept()).toEqual([]);
  });

  it('is found in a percent-encoded address', () => {
    keep({ 'url-encoder-decoder': encodeURIComponent(`https://x.example/?token=${TOKEN}`) });
    expect(getRestoredLastInput('url-encoder-decoder')).toBeNull();
    expect(kept()).toEqual([]);
  });

  it('ordinary input comes back as it was stored', () => {
    keep({ 'jq-playground': btoa('{"a":1}') });
    expect(getRestoredLastInput('jq-playground', atob)).toBe(btoa('{"a":1}'));
    expect(kept()).toEqual(['jq-playground']);
  });

  it('a value the decoder cannot read is left to the tool', () => {
    keep({ 'jq-playground': '%%%' });
    const broken = () => {
      throw new Error('bad');
    };
    expect(getRestoredLastInput('jq-playground', broken)).toBe('%%%');
    expect(getRestoredLastInput('jq-playground', () => null)).toBe('%%%');
  });
});
