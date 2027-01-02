import { describe, it, expect } from 'vitest';
import { calculate, encodeState } from './engine';
import { examples } from './examples';
import { base64UrlDecode } from '../codec';
import type { K8sResult, K8sInput } from './types';

/**
 * Kubernetes Resource Calculator — engine tests. Vectors are anchored to the
 * documented contract: CPU normalises to millicores ("500m" → 500m / 0.5 cores,
 * "2" → 2000m / 2 cores) and memory normalises to bytes with binary suffixes at
 * 1024^n (256Mi = 268435456, 1Gi = 1073741824) and decimal suffixes at 1000^n
 * (1G = 1000000000). Totals multiply per-pod values across the replica count,
 * a limit below its request raises a non-fatal warning, blank fields are
 * skipped, and any unparseable field returns { valid:false } without throwing.
 */

/** Look up a single rendered row by its exact label. */
function row(result: K8sResult, label: string): string {
  const found = result.rows.find((r) => r.label === label);
  if (!found) throw new Error(`no row labelled "${label}"`);
  return found.value;
}

/** True when a row with the given label exists. */
function has(result: K8sResult, label: string): boolean {
  return result.rows.some((r) => r.label === label);
}

describe('k8s-resources calculate()', () => {
  describe('CPU parsing (millicores)', () => {
    it('reads "500m" as 500 millicores (0.5 cores)', () => {
      const r = calculate({ cpuRequest: '500m' });
      expect(r.valid).toBe(true);
      expect(row(r, 'CPU request (per pod)')).toBe('500m (0.5 cores)');
    });

    it('reads a bare "2" as 2000 millicores (2 cores)', () => {
      const r = calculate({ cpuRequest: '2' });
      expect(r.valid).toBe(true);
      expect(row(r, 'CPU request (per pod)')).toBe('2000m (2 cores)');
    });

    it('singularizes exactly one core', () => {
      const r = calculate({ cpuRequest: '1' });
      expect(r.valid).toBe(true);
      // 1000m === 1 core (singular, not "cores").
      expect(row(r, 'CPU request (per pod)')).toBe('1000m (1 core)');
    });

    it('parses a CPU limit independently of the request', () => {
      const r = calculate({ cpuLimit: '250m' });
      expect(r.valid).toBe(true);
      expect(row(r, 'CPU limit (per pod)')).toBe('250m (0.25 cores)');
    });
  });

  describe('memory parsing (bytes)', () => {
    it('256Mi === 268435456 bytes (binary, 1024^2)', () => {
      const r = calculate({ memRequest: '256Mi' });
      expect(r.valid).toBe(true);
      expect(row(r, 'Memory request (per pod)')).toContain('268435456 bytes');
    });

    it('1Gi === 1073741824 bytes (binary, 1024^3)', () => {
      const r = calculate({ memRequest: '1Gi' });
      expect(r.valid).toBe(true);
      expect(row(r, 'Memory request (per pod)')).toContain('1073741824 bytes');
    });

    it('1G === 1000000000 bytes (decimal, 1000^3)', () => {
      const r = calculate({ memRequest: '1G' });
      expect(r.valid).toBe(true);
      expect(row(r, 'Memory request (per pod)')).toContain('1000000000 bytes');
    });

    it('a plain integer is a byte count', () => {
      const r = calculate({ memRequest: '268435456' });
      expect(r.valid).toBe(true);
      expect(row(r, 'Memory request (per pod)')).toContain('268435456 bytes');
    });
  });

  describe('totals across replicas', () => {
    it('multiplies CPU and memory per-pod values by the replica count (×3)', () => {
      const r = calculate({ cpuRequest: '500m', memRequest: '256Mi', replicas: '3' });
      expect(r.valid).toBe(true);
      expect(row(r, 'Replicas')).toBe('3');
      // 500m × 3 = 1500m = 1.5 cores.
      expect(row(r, 'Total CPU request')).toBe('1.5 cores (1500m)');
      // 268435456 × 3 = 805306368 bytes.
      expect(row(r, 'Total memory request')).toContain('805306368 bytes');
    });

    it('defaults to a single replica when the count is blank (total === per-pod)', () => {
      const r = calculate({ cpuRequest: '2', memRequest: '1Gi' });
      expect(r.valid).toBe(true);
      expect(row(r, 'Replicas')).toBe('1');
      expect(row(r, 'Total CPU request')).toBe('2 cores (2000m)');
      expect(row(r, 'Total memory request')).toContain('1073741824 bytes');
    });

    it('totals the limit rows across replicas too', () => {
      const r = calculate({ cpuLimit: '1', memLimit: '512Mi', replicas: '3' });
      expect(r.valid).toBe(true);
      expect(row(r, 'Total CPU limit')).toBe('3 cores (3000m)');
      // 512Mi = 536870912 bytes × 3 = 1610612736 bytes.
      expect(row(r, 'Total memory limit')).toContain('1610612736 bytes');
    });
  });

  describe('limit-below-request warning', () => {
    it('warns when the CPU limit is below the CPU request', () => {
      const r = calculate({ cpuRequest: '1', cpuLimit: '500m' });
      expect(r.valid).toBe(true);
      expect(r.warnings.some((w) => /CPU limit is below the CPU request/i.test(w))).toBe(true);
    });

    it('warns when the memory limit is below the memory request', () => {
      const r = calculate({ memRequest: '1Gi', memLimit: '512Mi' });
      expect(r.valid).toBe(true);
      expect(r.warnings.some((w) => /Memory limit is below the memory request/i.test(w))).toBe(true);
    });

    it('does not fire the warning when the limit meets or exceeds the request', () => {
      const r = calculate({ cpuRequest: '500m', cpuLimit: '1', memRequest: '256Mi', memLimit: '512Mi' });
      expect(r.valid).toBe(true);
      expect(r.warnings.some((w) => /below the (CPU|memory) request/i.test(w))).toBe(false);
    });
  });

  describe('blank fields are skipped', () => {
    it('omits rows for fields that are not supplied', () => {
      const r = calculate({ cpuRequest: '500m' });
      expect(r.valid).toBe(true);
      expect(has(r, 'CPU request (per pod)')).toBe(true);
      expect(has(r, 'CPU limit (per pod)')).toBe(false);
      expect(has(r, 'Memory request (per pod)')).toBe(false);
      expect(has(r, 'Memory limit (per pod)')).toBe(false);
    });

    it('treats empty-string and whitespace-only fields as absent', () => {
      const r = calculate({ cpuRequest: '500m', cpuLimit: '', memRequest: '   ' });
      expect(r.valid).toBe(true);
      expect(has(r, 'CPU limit (per pod)')).toBe(false);
      expect(has(r, 'Memory request (per pod)')).toBe(false);
    });
  });

  describe('the documented examples', () => {
    it('every bundled example produces a valid result with rows', () => {
      for (const ex of examples) {
        const r = calculate(ex.input);
        expect(r.valid, `${ex.label} should be valid`).toBe(true);
        expect(r.error).toBeUndefined();
        expect(r.rows.length).toBeGreaterThan(0);
      }
    });

    it('the misconfigured example surfaces a limit-below-request warning', () => {
      const ex = examples.find((e) => e.id === 'limit-below-request');
      expect(ex).toBeDefined();
      const r = calculate(ex!.input);
      expect(r.valid).toBe(true);
      expect(r.warnings.length).toBeGreaterThan(0);
      expect(r.warnings.some((w) => /below the (CPU|memory) request/i.test(w))).toBe(true);
    });
  });

  describe('invalid input returns valid:false (never throws)', () => {
    it('flags an entirely empty input', () => {
      const r = calculate({});
      expect(r.valid).toBe(false);
      expect(r.error).toBeTruthy();
      expect(r.rows).toEqual([]);
    });

    it('flags a replicas-only input (no resource field)', () => {
      const r = calculate({ replicas: '3' });
      expect(r.valid).toBe(false);
      expect(r.error).toBeTruthy();
      expect(r.rows).toEqual([]);
    });

    it('flags an unparseable CPU quantity, naming the field', () => {
      const r = calculate({ cpuRequest: 'banana' });
      expect(r.valid).toBe(false);
      expect(r.error).toMatch(/cpuRequest/);
      expect(r.rows).toEqual([]);
    });

    it('flags an unparseable memory quantity, naming the field', () => {
      const r = calculate({ memRequest: '10MB' });
      expect(r.valid).toBe(false);
      expect(r.error).toMatch(/memRequest/);
      expect(r.rows).toEqual([]);
    });

    it('flags a non-positive-integer replica count', () => {
      const r = calculate({ cpuRequest: '500m', replicas: '0' });
      expect(r.valid).toBe(false);
      expect(r.error).toMatch(/replicas/);
      expect(r.rows).toEqual([]);
    });

    it('never throws on hostile input', () => {
      const hostile = [
        {},
        { cpuRequest: '🙂' },
        { cpuRequest: '-1' },
        { memRequest: 'NaN' },
        { memRequest: 'Infinity' },
        { replicas: '-5' },
        { cpuLimit: 'abc', memLimit: 'xyz' },
        { memRequest: '1.5.5Gi' },
      ];
      for (const input of hostile) {
        expect(() => calculate(input)).not.toThrow();
      }
    });
  });

  describe('encodeState() — pure output (decodeState() touches window.location and is intentionally left untested here, per the ip-hash.ts / AlertLint precedent)', () => {
    it('produces a "#s=" fragment whose payload decodes back to the given rows', () => {
      const rows: K8sInput[] = [
        { cpuRequest: '500m', cpuLimit: '1', memRequest: '256Mi', memLimit: '512Mi', replicas: '3' },
      ];
      const hash = encodeState(rows);
      expect(hash.startsWith('#s=')).toBe(true);
      const json = base64UrlDecode(hash.slice('#s='.length));
      expect(JSON.parse(json)).toEqual({ rows });
    });

    it('round-trips an empty rows array', () => {
      const hash = encodeState([]);
      const json = base64UrlDecode(hash.slice('#s='.length));
      expect(JSON.parse(json)).toEqual({ rows: [] });
    });

    it('round-trips multiple rows without dropping or reordering fields', () => {
      const rows: K8sInput[] = [
        { cpuRequest: '500m', replicas: '2' },
        { memRequest: '1Gi', memLimit: '2Gi' },
      ];
      const hash = encodeState(rows);
      const json = base64UrlDecode(hash.slice('#s='.length));
      expect(JSON.parse(json)).toEqual({ rows });
    });
  });
});

/**
 * Kubernetes quantity suffixes (see the `resource.Quantity` grammar): the
 * decimal SI set is n u m "" k M G T P E — lowercase `k` only, because `K` is
 * not an SI prefix — and the binary set is Ki Mi Gi Ti Pi Ei. Accepting `512K`
 * tells the user a manifest is fine that the API server will reject, and
 * rejecting `1Ei` refuses a quantity Kubernetes accepts.
 */
describe('memory suffixes match the Kubernetes grammar', () => {
  it('rejects uppercase K, which is not a Kubernetes suffix', () => {
    expect(calculate({ memRequest: '512K' }).valid).toBe(false);
  });

  it('still accepts lowercase k as decimal 1000', () => {
    const r = calculate({ memRequest: '512k' });
    expect(r.valid).toBe(true);
  });

  it('accepts E as the decimal exa suffix', () => {
    expect(calculate({ memRequest: '1E' }).valid).toBe(true);
  });

  it('accepts Ei as the binary exbi suffix', () => {
    expect(calculate({ memRequest: '1Ei' }).valid).toBe(true);
  });

  it('scales Ei as 1024^6 bytes, distinct from E', () => {
    const ei = calculate({ memRequest: '1Ei' });
    const e = calculate({ memRequest: '1E' });
    expect(ei.valid && e.valid).toBe(true);
    expect(row(ei, 'Memory request (per pod)')).not.toBe(row(e, 'Memory request (per pod)'));
  });

  it('leaves the other suffixes working', () => {
    for (const q of ['256Mi', '1Gi', '2Ti', '5Pi', '1M', '3G', '4T', '2P', '1024']) {
      expect(calculate({ memRequest: q }).valid, q).toBe(true);
    }
  });

  it('still rejects genuine nonsense', () => {
    for (const q of ['512Q', '1KB', 'Mi', '1.2.3Gi', '-5Mi']) {
      expect(calculate({ memRequest: q }).valid, q).toBe(false);
    }
  });
});

/** 2026-10-07 persona review: quantities the API accepts must not be called invalid. */
describe('review fixes (2026-10-07)', () => {
  it('accepts a decimal-exponent memory quantity (129e6)', () => {
    const r = calculate({ memRequest: '129e6' });
    expect(r.valid).toBe(true);
    expect(row(r, 'Memory request (per pod)')).toContain('129000000 bytes');
  });

  it('still reads a bare E as exa, not an exponent', () => {
    const r = calculate({ memRequest: '1E' });
    expect(row(r, 'Memory request (per pod)')).toContain('1000000000000000000 bytes');
  });

  it('parses memory "1m" as millibytes and warns it is probably a typo for 1Mi', () => {
    const r = calculate({ memRequest: '1m', memLimit: '128Mi' });
    expect(r.valid).toBe(true);
    expect(r.warnings.some((w) => /0\.001 bytes/.test(w) && /1Mi/.test(w))).toBe(true);
  });

  it('rounds sub-millicore CPU up to 1m, as Kubernetes does', () => {
    const r = calculate({ cpuRequest: '0.0001' });
    expect(row(r, 'CPU request (per pod)')).toBe('1m (0.001 cores)');
  });

  it('does not inflate exact CPU values through float error', () => {
    expect(row(calculate({ cpuRequest: '1.1' }), 'CPU request (per pod)')).toBe('1100m (1.1 cores)');
  });

  it('says a CPU limit below its request will be rejected', () => {
    const r = calculate({ cpuRequest: '1', cpuLimit: '500m' });
    expect(r.warnings).toContain('CPU limit is below the CPU request — Kubernetes will reject this pod.');
  });
});

describe('KR1: CPU quantities that Kubernetes refuses', () => {
  it.each(['0x10', '0b1', '1e3m', '100 m', '0x10m', 'Infinity'])('KR1 refuses %s', (cpuRequest) => {
    const r = calculate({ cpuRequest });
    expect(r.valid).toBe(false);
    expect(r.error).toBe(`cpuRequest "${cpuRequest}" is not a valid CPU quantity.`);
  });

  it.each([
    ['.5', '500m (0.5 cores)'],
    ['1.', '1000m (1 core)'],
    ['1e-1', '100m (0.1 cores)'],
    ['+2', '2000m (2 cores)'],
    ['0.5m', '1m (0.001 cores)'],
  ])('KR1 still reads %s', (cpuRequest, value) => {
    expect(calculate({ cpuRequest }).rows.find((r) => r.label.startsWith('CPU request'))?.value).toBe(value);
  });
});
