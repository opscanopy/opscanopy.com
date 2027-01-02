/**
 * The `#gha=` link of the GitHub Actions validator. The part after `#` never
 * reaches a server, but it does reach the browser history and every copy of
 * the address, so only a press on "Copy link" makes one: nothing here writes a
 * workflow into the address bar.
 */
import { base64UrlDecode, base64UrlEncode } from '../codec';

const KEY = 'gha';

export function encodeShare(yamlText: string): string {
  return `#${KEY}=${base64UrlEncode(yamlText)}`;
}

const param = (hash: string): string | undefined =>
  hash.replace(/^#/, '').split('&').find((p) => p.startsWith(`${KEY}=`))?.slice(KEY.length + 1);

/** The workflow in a link, or null when there is none or it cannot be read. */
export function decodeShare(hash: string): string | null {
  const encoded = param(hash);
  if (!encoded) return null;
  try {
    return base64UrlDecode(encoded);
  } catch {
    return null;
  }
}

/** The text has changed, so the workflow in the address is an old one: take it out. */
export function dropShare(
  location: { hash: string; pathname: string; search: string },
  history: { state: unknown; replaceState: (state: unknown, unused: string, url: string) => void },
): void {
  if (param(location.hash) === undefined) return;
  try {
    history.replaceState(history.state, '', location.pathname + location.search);
  } catch {
    /* Safari limits how often the address may change; the old link stays. */
  }
}
