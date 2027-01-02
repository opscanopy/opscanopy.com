/**
 * The share link of the regex & log line tester: pattern, flags and text,
 * base64url-coded in the part of the address after `#`. In a file of its own,
 * so that the page can make and read links without loading the engine, which
 * runs in a worker.
 */
import { base64UrlEncode, base64UrlDecode } from '../codec';
import type { ShareState } from './types';

/**
 * Encode the pattern + flags + sample text into a URL hash fragment, e.g.
 *   "#s=eyJwYXR0ZXJuIjoiLi4uIn0".
 */
export function encodeState(pattern: string, flags: string, text: string): string {
  const payload: ShareState = { pattern, flags, text };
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
    if (
      typeof parsed.pattern === 'string' &&
      typeof parsed.flags === 'string' &&
      typeof parsed.text === 'string'
    ) {
      return { pattern: parsed.pattern, flags: parsed.flags, text: parsed.text };
    }
    return null;
  } catch {
    return null;
  }
}
