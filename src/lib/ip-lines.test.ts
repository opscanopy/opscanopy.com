import { describe, it, expect } from 'vitest';
import { readIpLines, portError } from './ip-lines';

describe('readIpLines()', () => {
  it.each([
    ['one line', '10.0.0.0/24', ['10.0.0.0/24']],
    ['a comment after the block', '10.0.0.0/24 # office', ['10.0.0.0/24']],
    ['a comment after a tab', '10.0.0.0/24\t# office', ['10.0.0.0/24']],
    ['a comment right behind the blank', '10.0.0.0/24 #office', ['10.0.0.0/24']],
    ['a second # inside the comment', '10.0.0.0/24 # office # floor 2', ['10.0.0.0/24']],
    ['whole-line comments and blank lines', '# head\n\n  # indented\n10.0.0.1\n   \n', ['10.0.0.1']],
    ['Windows line ends', '10.0.0.0/24 # a\r\n10.0.1.0/24\r\n', ['10.0.0.0/24', '10.0.1.0/24']],
    ['IPv6', '2001:db8::/48 # lab', ['2001:db8::/48']],
    ['empty text', '', []],
  ])('%s', (_name, input, expected) => {
    expect(readIpLines(input)).toEqual(expected);
  });

  it('leaves a # that touches the block alone, so the line is still reported', () => {
    expect(readIpLines('10.0.0.0/24#office')).toEqual(['10.0.0.0/24#office']);
  });

  it('reads 100,000 blanks without a # in no time', () => {
    const start = performance.now();
    expect(readIpLines('1' + ' '.repeat(100_000) + '1')).toHaveLength(1);
    expect(performance.now() - start).toBeLessThan(200);
  });
});

// RFC 3986, 3.2.2: an address with a port is `10.0.0.5:8080` or `[2001:db8::1]:443`.
describe('portError()', () => {
  it.each([
    ['10.0.0.5:8080', '10.0.0.5'],
    ['10.0.0.5:0', '10.0.0.5'],
    ['10.0.0.5:65535', '10.0.0.5'],
    ['[2001:db8::1]:443', '2001:db8::1'],
    ['[::ffff:10.0.0.5]:80', '::ffff:10.0.0.5'],
    ['[fe80::1%eth0]:22', 'fe80::1'],
  ])('%s', (input, address) => {
    expect(portError(input)).toBe(`This is an address with a port. Remove the port: ${address}`);
  });

  it.each([
    '', '10.0.0.5', '2001:db8::1', '[2001:db8::1]', '::ffff:10.0.0.5', '10.0.0.500:80', '10.0.0.5:http',
    '[10.0.0.5]:80', '[zz::1]:80', '1:2', '10.0.0.5:808080',
  ])('%s is no address with a port', (input) => {
    expect(portError(input)).toBeNull();
  });
});
