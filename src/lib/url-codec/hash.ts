/**
 * Tool-local deep-link fragment for the URL Encoder / Decoder: the
 * hash-in-hash problem.
 *
 * Every other tool on the site shares a plain value (`#ip=10.0.0.0/8`). This
 * one shares URLs, which may themselves contain `#`, `%` and `&` — so the
 * payload is `encodeURIComponent`-wrapped, which escapes exactly those three
 * (`%23`, `%25`, `%26`) and makes the mode suffix unambiguous:
 *
 *     #in=<encodeURIComponent(input)>&mode=<parse|decode|encode>
 *
 * `readUrlCodecHash()` reads through `new URL(location.href).hash` rather than
 * `location.hash`, because Firefox returns `location.hash` already
 * percent-decoded — a shared URL containing `%25` would then make
 * `decodeURIComponent` throw (the same guard `src/lib/ip-hash.ts` documents).
 *
 * The parse half is pure and unit-tested; only the one-line window read is not.
 * A fragment whose payload cannot be decoded is NOT discarded: the raw text is
 * handed to the engine so the user gets a positioned diagnostic instead of a
 * silently blank playground.
 *
 * Deliberately NOT carried in the fragment: the per-mode checkboxes. Every
 * bundled example works on the defaults (`+ is a space` resolves itself from the
 * input), so a restored link reproduces any chip exactly; a link shared after a
 * manual toggle restores the input and mode, then re-derives the rest.
 */
import { looksSecret } from '../tool-state/last-input';
import type { UrlCodecMode } from './types';

/** Fragments beyond this length stop being dependable URLs (proxies, chat clients). */
export const MAX_HASH_LEN = 2000;

export interface UrlCodecHash {
  input: string;
  mode: UrlCodecMode;
}

function toMode(value: string | undefined): UrlCodecMode {
  return value === 'encode' || value === 'decode' ? value : 'parse';
}

export function buildUrlCodecHash(input: string, mode: UrlCodecMode): string {
  return `#in=${encodeURIComponent(input)}&mode=${mode}`;
}

/**
 * Parse a raw fragment (leading `#` included) into input + mode, or null when it
 * is not this tool's fragment. Pure — pass `window.location.hash` in from the
 * caller so this stays testable.
 */
export function parseUrlCodecHash(rawHash: string): UrlCodecHash | null {
  if (!rawHash.startsWith('#in=')) return null;
  const body = rawHash.slice(1);
  let encoded = '';
  let mode: string | undefined;
  for (const pair of body.split('&')) {
    const eq = pair.indexOf('=');
    if (eq === -1) continue;
    const key = pair.slice(0, eq);
    const value = pair.slice(eq + 1);
    if (key === 'in') encoded = value;
    else if (key === 'mode') mode = value;
  }
  let input: string;
  try {
    input = decodeURIComponent(encoded);
  } catch {
    // Malformed payload (`#in=%%%`): keep the raw text so the engine can name
    // the problem, rather than dropping the link on the floor.
    input = encoded;
  }
  if (input.length === 0) return null;
  return { input, mode: toMode(mode) };
}

/** Browser read of the current fragment. */
export function readUrlCodecHash(): UrlCodecHash | null {
  try {
    return parseUrlCodecHash(new URL(window.location.href).hash);
  } catch {
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/* What a copied link would carry                                             */
/* -------------------------------------------------------------------------- */

/** `//user:password@host`, with the scheme and the user name optional. */
const AUTHORITY_PASSWORD = /\/\/[^\s/?#:@]*:[^\s/?#@]+@/;
/** `user:password@host` at the very start; `mailto:` and its kind are not that. */
const BARE_PASSWORD = /^\s*(?!(?:mailto|sips?|xmpp|acct|urn):)[^\s/?#:@&=]+:[^\s/?#@]+@[^\s/@]/i;

/** One `name=value`, in a query string, a fragment, a form body or plain text. */
const PAIR = /(?:^|[?&#;\s])([^\s?&#;=]{1,80})=([^\s?&#;]+)/g;

/** Names compared in lower case with everything but letters and digits removed. */
const SECRET_NAME =
  /(?:token|password|passwd|passphrase|secret|apikey|secretkey|accesskey|privatekey|signature|credentials?)$|^(?:pwd|pass|sig|jwt|auth|authorization|sid|session|sessionid|otp|samlresponse)$/;
/** Paging and cancel tokens carry no access. */
const HARMLESS_NAME = /(?:page|next|continuation|cancel|sync)token$/;
/** Common words: a secret only when the value is as long as an issued one. */
const SECRET_WHEN_LONG = /^(?:key|code|authcode)$/;
const ISSUED_LENGTH = 16;

function decodeLoose(text: string): string {
  return text.replace(/(?:%[0-9A-Fa-f]{2})+/g, (run) => {
    try {
      return decodeURIComponent(run);
    } catch {
      return run;
    }
  });
}

function isSecretPair(name: string, value: string): boolean {
  const plain = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (HARMLESS_NAME.test(plain)) return false;
  return SECRET_NAME.test(plain) || (SECRET_WHEN_LONG.test(plain) && value.length >= ISSUED_LENGTH);
}

/**
 * The sentence shown beside "Copy link" when the input holds a password, a
 * parameter whose name says it is a secret, or a token of a known shape; ''
 * when there is nothing to say. Looks through up to two layers of
 * percent-encoding, so a nested `redirect_uri` counts too. Pure.
 */
export function linkNote(input: string): string {
  const layers = [input];
  for (let i = 0; i < 2; i += 1) {
    const next = decodeLoose(layers[i]);
    if (next === layers[i]) break;
    layers.push(next);
  }

  const password = layers.some((text) => AUTHORITY_PASSWORD.test(text) || BARE_PASSWORD.test(text));
  const names = new Map<string, string>();
  for (const text of layers) {
    for (const [, name, value] of text.matchAll(PAIR)) {
      if (!isSecretPair(name, value)) continue;
      // The decoded spelling of a name replaces the encoded one.
      names.set(decodeLoose(name).toLowerCase(), decodeLoose(name));
    }
  }

  const parts: string[] = [];
  if (password) parts.push('the password in the address');
  const listed = [...names.values()];
  if (listed.length === 1) parts.push(`the value of “${listed[0]}”`);
  else if (listed.length === 2) parts.push(`the values of “${listed[0]}” and “${listed[1]}”`);
  else if (listed.length > 2) {
    parts.push(`the values of “${listed[0]}”, “${listed[1]}” and ${listed.length - 2} more`);
  }
  if (parts.length === 0 && layers.some(looksSecret)) parts.push('text that looks like a key or token');
  return parts.length === 0 ? '' : `This link will contain ${parts.join(' and ')}.`;
}
