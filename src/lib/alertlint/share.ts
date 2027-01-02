/**
 * The share link of the Loki alert rule tester: both documents, base64url-coded
 * in the part of the address after `#`. In a file of its own, so that the page
 * can make and read links without loading the engine, which runs in a worker.
 */
import { base64UrlEncode, base64UrlDecode } from '../codec';
import type { ShareState } from './types';

/**
 * Encode the editor state into a URL hash fragment, e.g.
 *   "#s=eyJydWxlcyI6Ii4uLiJ9".
 */
export function encodeState(rules: string, test: string): string {
  const payload: ShareState = { rules, test };
  return '#s=' + base64UrlEncode(JSON.stringify(payload));
}

/**
 * Decode the current `location.hash` into a ShareState, or null when absent /
 * malformed. SSR-safe: returns null when `window` is undefined.
 */
export function decodeState(): ShareState | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash ?? '';
  const m = hash.match(/[#&]s=([^&]+)/);
  if (!m) return null;
  try {
    const json = base64UrlDecode(m[1]);
    const parsed = JSON.parse(json) as Partial<ShareState>;
    if (typeof parsed.rules === 'string' && typeof parsed.test === 'string') {
      return { rules: parsed.rules, test: parsed.test };
    }
    return null;
  } catch {
    return null;
  }
}
