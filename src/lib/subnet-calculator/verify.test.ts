import { describe, it, expect } from 'vitest';
import { verifyClaims } from './verify';

describe('subnet verifyClaims()', () => {
  describe('base input', () => {
    it('is invalid for empty input', () => {
      const r = verifyClaims('', {});
      expect(r.valid).toBe(false);
      expect(r.error).toBeTruthy();
      expect(r.checks).toEqual([]);
    });

    it('is invalid for a garbage CIDR', () => {
      const r = verifyClaims('not-an-ip', {});
      expect(r.valid).toBe(false);
      expect(r.error).toBeTruthy();
    });

    // Regression: verify.ts used to call the bare-CIDR-only `parseCidr`
    // directly, rejecting the tool's own accepted "addr netmask" / "addr/
    // netmask" grammar — a user pasting exactly what's already in the
    // calculator above (a dotted-netmask form) got refused here.
    it('accepts the same "addr netmask" and "addr/netmask" grammar the calculator itself accepts', () => {
      const spaceForm = verifyClaims('192.168.1.0 255.255.255.0', { network: '192.168.1.0' });
      expect(spaceForm.valid).toBe(true);
      expect(spaceForm.checks[0].verdict).toBe('match');

      const slashForm = verifyClaims('192.168.1.0/255.255.255.0', { network: '192.168.1.0' });
      expect(slashForm.valid).toBe(true);
      expect(slashForm.checks[0].verdict).toBe('match');
    });

    // A host address (not yet masked down) plus a dotted netmask must still
    // resolve to the correct NETWORK, exactly like the calculator does.
    it('masks a host address given with a dotted netmask down to the network', () => {
      const r = verifyClaims('192.168.1.73 255.255.255.0', { network: '192.168.1.0' });
      expect(r.checks[0].verdict).toBe('match');
    });

    it('is valid with zero checks when no claims are given', () => {
      const r = verifyClaims('192.168.1.0/24', {});
      expect(r.valid).toBe(true);
      expect(r.checks).toEqual([]);
      expect(r.mismatchCount).toBe(0);
      expect(r.summary).toBe('No claims entered yet.');
    });
  });

  describe('IPv4 /24 — 192.168.1.0/24', () => {
    const CIDR = '192.168.1.0/24';

    it('matches every correct claim', () => {
      const r = verifyClaims(CIDR, {
        network: '192.168.1.0',
        broadcast: '192.168.1.255',
        netmask: '255.255.255.0',
        wildcard: '0.0.0.255',
        first: '192.168.1.1',
        last: '192.168.1.254',
        usableHosts: '254',
        totalAddresses: '256',
      });
      expect(r.valid).toBe(true);
      expect(r.mismatchCount).toBe(0);
      expect(r.checks).toHaveLength(8);
      expect(r.checks.every((c) => c.verdict === 'match')).toBe(true);
      expect(r.summary).toBe('All 8 claims match.');
    });

    it('accepts a prefix form for the netmask claim', () => {
      const r = verifyClaims(CIDR, { netmask: '/24' });
      expect(r.checks[0].verdict).toBe('match');
    });

    it('accepts thousands-separated counts', () => {
      const r = verifyClaims('10.0.0.0/8', { totalAddresses: '16,777,216' });
      expect(r.checks[0].verdict).toBe('match');
    });

    it('flags an unmasked host address as echoed-back, not masked down', () => {
      const r = verifyClaims('192.168.1.73/24', { network: '192.168.1.73' });
      expect(r.checks[0].verdict).toBe('mismatch');
      expect(r.checks[0].actual).toBe('192.168.1.0');
      expect(r.checks[0].note).toMatch(/echoed back/i);
    });

    it('flags a broadcast claimed as the next block\'s network (classic off-by-one)', () => {
      const r = verifyClaims(CIDR, { broadcast: '192.168.2.0' });
      expect(r.checks[0].verdict).toBe('mismatch');
      expect(r.checks[0].note).toMatch(/next block/i);
    });

    it('flags usableHosts equal to totalAddresses as forgetting reservations', () => {
      const r = verifyClaims(CIDR, { usableHosts: '256' });
      expect(r.checks[0].verdict).toBe('mismatch');
      expect(r.checks[0].note).toMatch(/reserve/i);
    });

    it('flags a wildcard/netmask swap', () => {
      const netmaskAsWildcard = verifyClaims(CIDR, { wildcard: '255.255.255.0' });
      expect(netmaskAsWildcard.checks[0].verdict).toBe('mismatch');
      expect(netmaskAsWildcard.checks[0].note).toMatch(/netmask, not the wildcard/i);

      const wildcardAsNetmask = verifyClaims(CIDR, { netmask: '0.0.0.255' });
      expect(wildcardAsNetmask.checks[0].verdict).toBe('mismatch');
      expect(wildcardAsNetmask.checks[0].note).toMatch(/wildcard mask, not the netmask/i);
    });

    it('marks an unparseable address claim as unreadable, not a mismatch', () => {
      const r = verifyClaims(CIDR, { network: 'not an address' });
      expect(r.checks[0].verdict).toBe('unreadable');
      expect(r.mismatchCount).toBe(0);
    });

    it('marks an unparseable count claim as unreadable', () => {
      const r = verifyClaims(CIDR, { totalAddresses: 'a lot' });
      expect(r.checks[0].verdict).toBe('unreadable');
    });

    it('checks only the fields that were actually claimed', () => {
      const r = verifyClaims(CIDR, { network: '192.168.1.0', last: '192.168.1.254' });
      expect(r.checks.map((c) => c.field)).toEqual(['network', 'last']);
    });
  });

  describe('/31 — RFC 3021 point-to-point (203.0.113.4/31)', () => {
    const CIDR = '203.0.113.4/31';

    it('both addresses are usable — no reservation', () => {
      const r = verifyClaims(CIDR, {
        first: '203.0.113.4',
        last: '203.0.113.5',
        usableHosts: '2',
      });
      expect(r.checks.every((c) => c.verdict === 'match')).toBe(true);
    });
  });

  describe('/32 — single host (198.51.100.7/32)', () => {
    it('first, last and network all coincide', () => {
      const r = verifyClaims('198.51.100.7/32', {
        network: '198.51.100.7',
        first: '198.51.100.7',
        last: '198.51.100.7',
        usableHosts: '1',
      });
      expect(r.checks.every((c) => c.verdict === 'match')).toBe(true);
    });
  });

  describe('IPv6 — 2001:db8::/48', () => {
    const CIDR = '2001:db8::/48';

    it('matches network, first, last, and total addresses (as 2^N)', () => {
      const r = verifyClaims(CIDR, {
        network: '2001:db8::',
        first: '2001:db8::',
        last: '2001:db8:0:ffff:ffff:ffff:ffff:ffff',
        totalAddresses: '2^80',
      });
      expect(r.checks.every((c) => c.verdict === 'match')).toBe(true);
    });

    it('has no usable-hosts reservation — total and usable are the same', () => {
      const r = verifyClaims(CIDR, { usableHosts: '2^80' });
      expect(r.checks[0].verdict).toBe('match');
    });

    it('marks netmask/wildcard claims unreadable for IPv6', () => {
      const r = verifyClaims(CIDR, { netmask: '255.255.255.0', wildcard: '0.0.0.255' });
      expect(r.checks[0].verdict).toBe('unreadable');
      expect(r.checks[0].note).toMatch(/IPv6/);
      expect(r.checks[1].verdict).toBe('unreadable');
    });
  });

  it('never throws on adversarial input', () => {
    expect(() =>
      verifyClaims('¯\\_(ツ)_/¯', {
        network: '\u0000',
        broadcast: '{}',
        netmask: '/999',
        wildcard: '256.256.256.256',
        first: '',
        last: '   ',
        usableHosts: '-1',
        totalAddresses: '2^99999',
      }),
    ).not.toThrow();
  });
});

describe('a mask on its own', () => {
  it('has no network to check claims against', () => {
    const r = verifyClaims('255.255.255.0', { usableHosts: '254' });
    expect(r.valid).toBe(false);
    expect(r.error).toBe('255.255.255.0 is a netmask without an address. Type an address in front of it, like 10.0.0.0/24.');
  });
});
