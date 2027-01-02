/**
 * Shared `#ip=` deep-link fragment helpers for the networking playgrounds.
 */

/**
 * The longest fragment that is read, in encoded characters. The list tool
 * writes links of up to 2,000; the rest is room for links made by hand.
 */
export const MAX_READ_LENGTH = 16_000;

/**
 * The value of a raw `#<key>=…` fragment, trimmed, or null when it is another
 * fragment, empty, malformed or longer than `MAX_READ_LENGTH`. Pure.
 */
export function parseFragment(key: 'ip' | 'list', raw: string): string | null {
  const prefix = `#${key}=`;
  if (raw.length > MAX_READ_LENGTH || !raw.startsWith(prefix)) return null;
  try {
    const decoded = decodeURIComponent(raw.slice(prefix.length)).trim();
    return decoded.length > 0 ? decoded : null;
  } catch {
    return null;
  }
}

/**
 * Read via `new URL(location.href).hash` rather than `location.hash`:
 * Firefox returns `location.hash` already percent-decoded, so a value
 * containing an encoded `%` (e.g. an IPv6 zone ID) would make
 * `decodeURIComponent` throw; the URL serializer is never pre-decoded.
 */
export function readIpHash(): string | null {
  return parseFragment('ip', new URL(window.location.href).hash);
}

export function buildIpHash(value: string): string {
  return '#ip=' + encodeURIComponent(value);
}

/**
 * `#list=` variant for the multi-line list tools (CIDR / Subnet Checker).
 * Same defensive URL-serializer read as `readIpHash` — Firefox pre-decodes
 * `location.hash`, so an encoded `%` would make `decodeURIComponent` throw.
 */
export function readListHash(): string | null {
  return parseFragment('list', new URL(window.location.href).hash);
}

export function buildListHash(value: string): string {
  return '#list=' + encodeURIComponent(value);
}
