import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validate } from './engine';
import { allMessages } from './messages/all';
import { en, type MessageKey, type Messages } from './messages/en';
import { format } from './messages/format';
import { loadMessages } from './messages/load';

const keys = Object.keys(en) as MessageKey[];
const placeholders = (text: string) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();
/** Code, not prose: it must reach the reader unchanged in every language. */
const code = (text: string) => (text.match(/`[^`]*`/g) ?? []).sort();
const languages = Object.entries(allMessages) as [string, Messages][];
const translations = languages.filter(([lang]) => lang !== 'en');

describe('the five languages', () => {
  it('are all there', () => {
    expect(languages.map(([lang]) => lang).sort()).toEqual(['de', 'en', 'es', 'fr', 'pt-br']);
  });

  it.each(languages)('%s has every text of English and no other', (_lang, messages) => {
    expect(Object.keys(messages).sort()).toEqual([...keys].sort());
  });

  it.each(languages)('%s keeps the placeholders and the code of every text', (_lang, messages) => {
    for (const key of keys) {
      expect(placeholders(messages[key]), key).toEqual(placeholders(en[key]));
      expect(code(messages[key]), key).toEqual(code(en[key]));
    }
  });

  it.each(languages)('%s has no empty text and none with a space at an end', (_lang, messages) => {
    for (const key of keys) {
      expect(messages[key], key).not.toBe('');
      expect(messages[key], key).toBe(messages[key].trim());
    }
  });

  it.each(languages)('%s has backticks in the fix texts only', (_lang, messages) => {
    // render.ts draws them as <code> everywhere; the style of these texts is “…” outside a fix.
    const wrong = keys.filter((k) => messages[k].includes('`') && !/\.fix[A-Z]?\w*$/.test(k));
    expect(wrong).toEqual([]);
  });

  it.each(languages)('%s separates the items of the verdict with semicolons', (_lang, messages) => {
    expect(messages['verdict.checked'].split('; ')).toHaveLength(8);
    expect(messages['verdict.notChecked'].split('; ')).toHaveLength(8);
  });

  it.each(translations)('%s left nothing in English', (_lang, messages) => {
    const same = keys.filter((k) => en[k].length > 25 && messages[k] === en[k]);
    expect(same).toEqual([]);
  });

  it.each(languages)('%s: the seven-mistake file gives seven findings on the same lines', (_lang, messages) => {
    const text = readFileSync(new URL('./fixtures/cases-names/seven-mistakes.yml', import.meta.url), 'utf8');
    const rows = (m: Messages) => validate(text, m).findings.map((f) => `${f.severity} ${f.id} ${f.line}`);
    expect(rows(messages)).toHaveLength(7);
    expect(rows(messages)).toEqual(rows(en));
    for (const f of validate(text, messages).findings) {
      expect(`${f.title} ${f.detail} ${f.remediation}`).not.toMatch(/\{\w+\}/);
    }
  });
});

describe('loadMessages', () => {
  it.each(languages)('loads %s', async (lang, messages) => {
    expect(await loadMessages(lang)).toEqual(messages);
  });

  it.each([undefined, '', 'xx', 'DE', 'constructor', '__proto__'])('gives English for %s', async (lang) => {
    expect(await loadMessages(lang)).toEqual(en);
  });
});

describe('format', () => {
  it('fills every place in one pass and never reads a value as a template', () => {
    expect(format('{a} {b} {a}', { a: '{b}', b: '$&' })).toBe('{b} $& {b}');
  });

  it('leaves a name without a value as written', () => {
    expect(format('{a} {constructor}', { a: 1 })).toBe('1 {constructor}');
  });
});
