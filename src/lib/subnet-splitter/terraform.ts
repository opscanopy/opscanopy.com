/**
 * Subnet Splitter — the Terraform call that gives each block back:
 * https://developer.hashicorp.com/terraform/language/functions/cidrsubnet
 */
import { BITS, parseCidr, networkAddr, formatAddr } from '../ip-core';
import type { SplitResult } from './types';

/**
 * `cidrsubnet("10.0.0.0/24", 2, 1)` for 10.0.0.64/26 in 10.0.0.0/24, or null
 * when the block is not a smaller part of the parent. Terraform itself accepts
 * a negative second argument and returns a wider block, so that is caught here.
 */
export function cidrSubnetLine(parent: string, block: string): string | null {
  const p = parseCidr(parent);
  const b = parseCidr(block);
  if (!p || !b || p.version !== b.version || b.prefix <= p.prefix) return null;
  const start = networkAddr(p);
  const newbits = b.prefix - p.prefix;
  const netnum = (networkAddr(b) - start) >> BigInt(BITS[b.version] - b.prefix);
  if (netnum < 0n || netnum >> BigInt(newbits) !== 0n) return null;
  return `cidrsubnet("${formatAddr(p.version, start)}/${p.prefix}", ${newbits}, ${netnum})`;
}

/** Every line the result shows, for the copy button: the free blocks, then the split. '' when there is none. */
export function terraformText({ parentCidr, freeCidrs, split }: SplitResult): string {
  if (!parentCidr) return '';
  const lines = [...freeCidrs, ...(split?.subnets ?? []).map((s) => s.cidr)]
    .map((block) => cidrSubnetLine(parentCidr, block))
    .filter((line) => line !== null);
  if (split?.truncated) {
    lines.push(`# first ${split.subnets.length} of ${split.total.replace(/\B(?=(\d{3})+$)/g, ',')} subnets`);
  }
  return lines.join('\n');
}
