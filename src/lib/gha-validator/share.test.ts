import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dropShare, encodeShare, decodeShare } from './share';

const WORKFLOW = 'on: push\njobs:\n  a:\n    runs-on: ubuntu-latest # é “x”\n';

/** The two browser objects dropShare touches. */
const page = (hash: string, search = '') => {
  const seen: unknown[][] = [];
  const location = { hash, search, pathname: '/de/github-actions-validator/' };
  const history = { state: { at: 1 }, replaceState: (...args: unknown[]) => void seen.push(args) };
  return { seen, location, history };
};

describe('the link', () => {
  it('opens with the text it was made from', () => {
    expect(decodeShare(encodeShare(WORKFLOW))).toBe(WORKFLOW);
  });

  it('a link made before 2027 opens as before', () => {
    expect(decodeShare('#gha=b246IHB1c2g')).toBe('on: push');
    expect(decodeShare('#x=1&gha=b246IHB1c2g')).toBe('on: push');
  });

  it.each(['', '#', '#faq', '#gha=', '#gha=%%%', '#ghax=b246IHB1c2g'])('%s holds no workflow', (hash) => {
    expect(decodeShare(hash)).toBeNull();
  });
});

describe('the address after the text has changed', () => {
  it('loses the old workflow and keeps the path, the query and the history state', () => {
    const { seen, location, history } = page(encodeShare(WORKFLOW), '?from=x');
    dropShare(location, history);
    expect(seen).toEqual([[{ at: 1 }, '', '/de/github-actions-validator/?from=x']]);
  });

  it('a link that cannot be read is removed too', () => {
    const { seen, location, history } = page('#gha=%%%');
    dropShare(location, history);
    expect(seen).toHaveLength(1);
  });

  it.each(['', '#faq', '#playground'])('"%s" is left alone', (hash) => {
    const { seen, location, history } = page(hash);
    dropShare(location, history);
    expect(seen).toEqual([]);
  });

  it('a browser that refuses to change the address stops nothing', () => {
    const { location } = page('#gha=b246');
    const history = { state: null, replaceState: () => { throw new Error('too many calls'); } };
    expect(() => dropShare(location, history)).not.toThrow();
  });
});

describe('the playground', () => {
  const script = readFileSync(new URL('../../components/GhaValidatorPlayground.astro', import.meta.url), 'utf8');

  it('never writes the address itself', () => {
    expect(script).not.toMatch(/(?:replaceState|pushState)\s*\(|location\.(?:hash|href)\s*=[^=]/);
  });

  it('makes a link in one place only, for the Copy link button', () => {
    expect(script.match(/encodeShare\(/g)).toHaveLength(1);
    expect(script).toMatch(/shareBtn\.dataset\.copy = .*encodeShare\(doc\)/);
  });

  it('removes the old link when the document changes', () => {
    expect(script).toMatch(/if \(u\.docChanged\) \{\s*dropShare\(window\.location, window\.history\);/);
  });
});
