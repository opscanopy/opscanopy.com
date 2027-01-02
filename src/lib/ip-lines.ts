/**
 * How people write addresses in a list: one per line, with comments, sometimes
 * with a port. Shared by the networking tools, so that `parseCidr` in ip-core
 * can stay strict. Pure; never throws.
 */
import { parseIPv4, parseIPv6 } from './ip-core';

/**
 * The entries of a list, one per line: trimmed, without blank lines and without
 * comments. A comment is a whole line that starts with `#`, or the rest of a
 * line from a blank followed by `#`.
 */
export function readIpLines(input: string): string[] {
  return input
    .split('\n')
    .map((line) => {
      const comment = line.search(/\s#/);
      return (comment === -1 ? line : line.slice(0, comment)).trim();
    })
    .filter((line) => line !== '' && !line.startsWith('#'));
}

/** The message for `10.0.0.5:8080` or `[2001:db8::1]:443` (RFC 3986, 3.2.2), or null for anything else. */
export function portError(text: string): string | null {
  const v4 = /^([\d.]+):\d{1,5}$/.exec(text);
  const v6 = /^\[([^\]%]+)(?:%[^\]]*)?\]:\d{1,5}$/.exec(text);
  const address = v4 && parseIPv4(v4[1]) !== null ? v4[1] : v6 && parseIPv6(v6[1]) !== null ? v6[1] : null;
  return address && `This is an address with a port. Remove the port: ${address}`;
}
