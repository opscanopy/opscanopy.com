import { describe, expect, it } from 'vitest';
import { LOCALES, useTranslations } from '../../i18n/utils';
import { siteSearchHref, siteSearchLabel } from './site-search';

const words = ['zzz', 'workflow not triggering', 'a&b=c#d?e+f%20', '"><img src=x onerror=alert(1)>', 'größe 日本', '$& $1 {query}'];

describe('siteSearchHref', () => {
  it.each(words)('carries %s to /search/ unchanged, in ?q= only', (word) => {
    const url = new URL(siteSearchHref('/de/search/', `  ${word} `), 'https://opscanopy.com');
    expect(url.pathname).toBe('/de/search/');
    expect([...url.searchParams]).toEqual([['q', word]]);
    expect(url.hash).toBe('');
  });
});

describe('siteSearchLabel', () => {
  it.each(words)('shows %s exactly as typed', (word) => {
    expect(siteSearchLabel('Search for “{query}”', word)).toBe(`Search for “${word}”`);
  });

  it.each([...LOCALES])('has one place for the words in %s', (lang) => {
    const label = useTranslations(lang)('search.wholeSite');
    expect(label.split('{query}')).toHaveLength(2);
  });
});

/** The texts of January 2027. A language without one shows the English text. */
describe('"Wrong result?" line', () => {
  it.each([...LOCALES])('keeps both links in %s', (lang) => {
    const t = useTranslations(lang);
    expect(t('crosslinks.report').match(/\{\w+\}/g)?.sort()).toEqual(['{email}', '{github}']);
    for (const key of ['crosslinks.reportGithub', 'crosslinks.reportEmail'] as const) expect(t(key)).not.toBe(key);
  });
});
