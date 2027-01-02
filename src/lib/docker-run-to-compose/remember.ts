import { LAST_INPUT_KEY, parseLastInputStore, serializeLastInputStore } from '../tool-state/last-input';
import { recordToolLastInput } from '../tool-state/wire';

/**
 * Keep `value` for the next visit. While the note about a secret is shown,
 * nothing is stored and the tool's older entry is removed: the page would
 * otherwise warn about a text and keep it at the same time.
 */
export function remember(slug: string, value: string, note: string): void {
  if (!note) return recordToolLastInput(slug, value);
  try {
    const store = parseLastInputStore(localStorage.getItem(LAST_INPUT_KEY));
    if (!Object.hasOwn(store.entries, slug)) return;
    delete store.entries[slug];
    localStorage.setItem(LAST_INPUT_KEY, serializeLastInputStore(store));
  } catch {
    /* storage blocked: nothing is stored there either */
  }
}
