import { describe, expect, it } from 'vitest';
import { MAX_READ_LENGTH, buildIpHash, buildListHash, parseFragment } from './ip-hash';

describe('share-link fragments', () => {
  it.each(['10.0.0.0/8', 'fe80::1%eth0', '::ffff:192.0.2.1'])('reads back the address %s', (value) => {
    expect(parseFragment('ip', buildIpHash(value))).toBe(value);
  });

  it('reads back a list, comments and blank lines included', () => {
    const list = '# office\n10.0.0.5\n\n10.0.0.0/24\n2001:db8::/32';
    expect(parseFragment('list', buildListHash(list))).toBe(list);
  });

  it('trims the value', () => {
    expect(parseFragment('ip', '#ip=%2010.0.0.1%0A')).toBe('10.0.0.1');
  });

  it.each(['', '#', '#ip=', '#ip=%20', '#ip=%', '#list=10.0.0.1', '#ipx=1'])('answers null for %j', (raw) => {
    expect(parseFragment('ip', raw)).toBeNull();
  });

  it('opens every link the list tool writes: up to 2,000 characters', () => {
    const list = Array.from({ length: 125 }, (_, i) => `10.20.${i}.0/24`).join('\n');
    const hash = buildListHash(list).slice(0, 2000).replace(/%[0-9A-F]?$/, '');
    expect(hash.length).toBeGreaterThan(1990);
    expect(parseFragment('list', hash)).toBe(decodeURIComponent(hash.slice(6)).trim());
  });

  it('reads up to MAX_READ_LENGTH characters and nothing longer', () => {
    expect(MAX_READ_LENGTH).toBe(16_000);
    const longest = `#list=${'1'.repeat(MAX_READ_LENGTH - 6)}`;
    expect(parseFragment('list', longest)).toHaveLength(MAX_READ_LENGTH - 6);
    expect(parseFragment('list', `${longest}1`)).toBeNull();
    expect(parseFragment('ip', `#ip=${'1'.repeat(MAX_READ_LENGTH)}`)).toBeNull();
  });
});
