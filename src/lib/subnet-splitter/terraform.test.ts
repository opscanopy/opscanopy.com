import { describe, it, expect } from 'vitest';
import { parseCidr, networkAddr, formatAddr } from '../ip-core';
import { split } from './engine';
import { resultHtml } from './render';
import { cidrSubnetLine, terraformText } from './terraform';

// https://developer.hashicorp.com/terraform/language/functions/cidrsubnet
describe('cidrSubnetLine()', () => {
  it.each([
    ['10.0.0.0/24', '10.0.0.64/26', 'cidrsubnet("10.0.0.0/24", 2, 1)'],
    ['10.0.0.0/24', '10.0.0.255/32', 'cidrsubnet("10.0.0.0/24", 8, 255)'],
    ['172.16.0.0/22', '172.16.2.128/25', 'cidrsubnet("172.16.0.0/22", 3, 5)'],
    ['2001:db8::/48', '2001:db8:0:1::/64', 'cidrsubnet("2001:db8::/48", 16, 1)'],
    [
      '2001:db8::/32',
      '2001:db8:ffff:ffff:ffff:ffff:ffff:ffff/128',
      'cidrsubnet("2001:db8::/32", 96, 79228162514264337593543950335)',
    ],
    ['10.0.0.77/24', '10.0.0.64/26', 'cidrsubnet("10.0.0.0/24", 2, 1)'],
  ])('%s and %s', (parent, block, line) => {
    expect(cidrSubnetLine(parent, block)).toBe(line);
  });

  it.each([
    ['the parent itself', '10.0.0.0/24', '10.0.0.0/24'],
    ['a wider block', '10.0.0.0/24', '10.0.0.0/23'],
    ['a block outside', '10.0.0.0/24', '10.0.1.0/26'],
    ['a block below', '10.0.1.0/24', '10.0.0.0/26'],
    ['another version', '10.0.0.0/24', '2001:db8::/64'],
    ['no block', '10.0.0.0/24', 'not an address'],
  ])('no line for %s', (_name, parent, block) => {
    expect(cidrSubnetLine(parent, block)).toBeNull();
  });

  it('gives back the block it came from, for every row of several splits', () => {
    for (const [parent, prefix] of [['10.0.0.0/20', 28], ['192.168.4.0/22', 30], ['2001:db8:4::/46', 52]] as const) {
      const p = parseCidr(parent)!;
      const bits = p.version === 4 ? 32 : 128;
      for (const { cidr } of split(parent, '', prefix).split!.subnets) {
        const [, newbits, netnum] = /^cidrsubnet\(".+", (\d+), (\d+)\)$/.exec(cidrSubnetLine(parent, cidr)!)!;
        const to = p.prefix + Number(newbits);
        const addr = networkAddr(p) + BigInt(netnum) * (1n << BigInt(bits - to));
        expect(`${formatAddr(p.version, addr)}/${to}`).toBe(cidr);
      }
    }
  });
});

describe('terraformText()', () => {
  it('lists the free blocks first, then the split', () => {
    expect(terraformText(split('10.0.0.0/24', '10.0.0.0/25', 26)).split('\n')).toEqual([
      'cidrsubnet("10.0.0.0/24", 1, 1)',
      'cidrsubnet("10.0.0.0/24", 2, 0)',
      'cidrsubnet("10.0.0.0/24", 2, 1)',
      'cidrsubnet("10.0.0.0/24", 2, 2)',
      'cidrsubnet("10.0.0.0/24", 2, 3)',
    ]);
  });

  it('names the real count when the rows are cut at 256', () => {
    const lines = terraformText(split('10.0.0.0/16', '', 26)).split('\n');
    expect(lines).toHaveLength(257);
    expect(lines[256]).toBe('# first 256 of 1,024 subnets');
    expect(terraformText(split('2001:db8::/32', '', 128)).split('\n').pop()).toBe('# first 256 of 2^96 subnets');
  });

  it('is empty when nothing is cut', () => {
    expect(terraformText(split('10.0.0.0/24', '', null))).toBe('');
    expect(terraformText(split('10.0.0.0/24', '10.0.0.0/24', null))).toBe('');
    expect(terraformText(split('nonsense', '', null))).toBe('');
  });
});

describe('the lines in the result', () => {
  const html = resultHtml(split('10.0.0.0/24', '10.0.0.0/26\n10.0.0.128/26', 26));
  const lineOf = (block: string) =>
    html.match(/<div class="spl-line.*?<\/div>/g)!.filter((row) => row.includes(`<span>${block}</span>`));

  it('stands under each free block and each row of the split', () => {
    expect(lineOf('10.0.0.64/26')).toHaveLength(2);
    for (const row of lineOf('10.0.0.64/26')) expect(row).toContain('cidrsubnet(&quot;10.0.0.0/24&quot;, 2, 1)');
  });

  it('is left out for the allocations', () => {
    const allocations = html.slice(html.indexOf('<span>Allocations</span>'));
    expect(allocations).toContain('10.0.0.128/26');
    expect(allocations).not.toContain('cidrsubnet');
  });

  it('is left out for the parent itself', () => {
    expect(resultHtml(split('10.0.0.0/24', '', null))).not.toContain('cidrsubnet');
  });
});
