/**
 * Auto-restore-last-input — one versioned localStorage blob (`oc-last-v1`)
 * keyed by tool slug, holding the most recent input per tool so a returning
 * visitor doesn't retype it. LRU-capped at 12 distinct tools (oldest-touched
 * slug evicted first); a value over the 16KB skip-write cap is never written
 * (the store is left as it was — a huge paste just doesn't get remembered,
 * it doesn't fail or truncate silently-wrong).
 *
 * Privacy-first by two independent mechanisms:
 *
 * 1. Tools whose input is ALWAYS secret-shaped never import this module at all
 *    (jwt-decoder, hash-generator, base64-encoder-decoder, env-example-checker,
 *    certificate-decoder) — see [[snapshots]] for their explicit-consent-only
 *    "Save snapshot" alternative instead.
 * 2. `looksSecret()` below refuses secret-shaped VALUES from every caller, so a
 *    tool whose input is *usually* safe (a cert chain that happens to have a
 *    private key pasted above it, a compose file with an inline token) cannot
 *    write credentials to disk just because nobody thought to exclude it.
 *
 * (1) alone was the original design and it failed exactly as you'd expect: the
 * exclusion list is a comment, so every tool added after it was written opted
 * in by default.
 */

export const LAST_INPUT_KEY = 'oc-last-v1';

const MAX_SLUGS = 12;
const MAX_VALUE_BYTES = 16 * 1024;

/**
 * High-precision patterns for "this value contains a credential". Precision
 * over recall on purpose: a false positive only costs the user a retype, so
 * these match issued-credential SHAPES (vendor prefixes, key blocks, URL
 * userinfo) rather than guessing at entropy. A miss is caught by mechanism (1).
 *
 * `PRIVATE KEY` matches every PEM label variant (RSA/EC/ENCRYPTED/OPENSSH) and
 * deliberately does NOT match `CERTIFICATE` or `PUBLIC KEY` — those are public
 * by definition and are the certificate decoder's actual input.
 *
 * They run on whole pasted files at every pause while typing, so each takes
 * time in proportion to the text (`last-input-speed.test.ts`). The address
 * pattern therefore asks for one character of the scheme, not for its start,
 * and a JWT has a function of its own.
 */
const SECRET_PATTERNS: readonly RegExp[] = [
  /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/,
  /\bghp_[A-Za-z0-9]{20,}\b/, //                     GitHub PAT (classic)
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/, //             GitHub PAT (fine-grained)
  /\bglpat-[A-Za-z0-9_-]{16,}\b/, //                 GitLab PAT
  /\bAKIA[0-9A-Z]{16}\b/, //                         AWS access key id
  /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/, //             Slack tokens
  /\bsk-[A-Za-z0-9_-]{16,}\b/, //                    OpenAI / Anthropic style
  /[a-z0-9+.-]:\/\/[^\s/:@]*:[^\s/@]+@/, //          password in a URL, with or without a user name
];

/** Three parts joined by dots, of 8 characters and more; the first begins with `eyJ`. */
function holdsJwt(text: string): boolean {
  for (const run of text.match(/[\w.-]+/g) ?? []) {
    const parts = run.split('.');
    for (let i = 0; i + 2 < parts.length; i += 1) {
      if (parts[i + 1].length >= 8 && parts[i + 2].length >= 8 && /\beyJ[\w-]{8}/.test(parts[i])) return true;
    }
  }
  return false;
}

/**
 * `kind: Secret` of a Kubernetes manifest, in YAML or JSON, anywhere in the
 * value: a later document, an item of a List, flow style. Several tools store
 * their input as JSON, so a line break may appear as the two characters `\n`
 * and a quote as `\"`; both forms match. `SecretStore`, `SealedSecret` and
 * `secretKeyRef` do not: they name a secret and hold none.
 */
const K8S_SECRET =
  /(?:^|[^\w.-]|\\[nrt])kind\\{0,3}["']?(?:\s|\\[nrt])*:(?:\s|\\[nrt])*(?:[!&][\w!]*\s+)?\\{0,3}["']?Secret(?:List)?(?![\w.-])/i;

/** True when `value` holds a Kubernetes Secret manifest. */
export function holdsKubernetesSecret(value: string): boolean {
  return K8S_SECRET.test(value);
}

/**
 * A line break or tab as JSON writes it, also when JSON stands inside JSON.
 * Left as it is, the `n` of `\n` sticks to the token after it, and `\b` no
 * longer finds the start of the token.
 */
const JSON_ESCAPED_GAP = /\\(?:u[0-9a-fA-F]{4}|[nrtbf])/g;

/**
 * A percent-encoded ASCII character, as an address carries it. In `%3Dghp_…`
 * the `D` sticks to the token, and `%3A%2F%2F` hides the address around a
 * password. One character at a time, so text that is no valid encoding cannot
 * throw.
 */
const PERCENT_ASCII = /%([0-7][0-9a-f])/gi;

/**
 * True when `value` contains something that looks like a credential, as it is
 * or behind up to two layers of percent-encoding.
 */
export function looksSecret(value: string): boolean {
  let text = value;
  for (let layer = 0; layer < 3; layer += 1) {
    if (holdsKubernetesSecret(text)) return true;
    const spaced = text.replace(JSON_ESCAPED_GAP, ' ');
    if ([text, spaced].some((form) => holdsJwt(form) || SECRET_PATTERNS.some((re) => re.test(form)))) return true;
    const next = text.replace(PERCENT_ASCII, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)));
    if (next === text) return false;
    text = next;
  }
  return false;
}

export interface LastInputEntry {
  value: string;
  at: string;
}

export interface LastInputStore {
  v: 1;
  entries: Record<string, LastInputEntry>;
}

const EMPTY: LastInputStore = { v: 1, entries: {} };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Real tool slugs never collide with these — reject explicitly (see tool-prefs/prefs.ts). */
const RESERVED = new Set(['constructor', 'prototype', '__proto__']);

function isSlug(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value) &&
    !RESERVED.has(value)
  );
}

function byteLength(value: string): number {
  return new TextEncoder().encode(value).length;
}

/** Defensively parse the raw localStorage string. Never throws. */
export function parseLastInputStore(raw: string | null): LastInputStore {
  if (raw === null || raw === '') return EMPTY;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return EMPTY;
  }
  if (!isRecord(parsed) || !isRecord(parsed.entries)) return EMPTY;
  const entries: Record<string, LastInputEntry> = {};
  for (const [slug, v] of Object.entries(parsed.entries)) {
    if (!isSlug(slug) || !isRecord(v)) continue;
    if (typeof v.value !== 'string') continue;
    if (typeof v.at !== 'string' || Number.isNaN(Date.parse(v.at))) continue;
    entries[slug] = { value: v.value, at: v.at };
  }
  return { v: 1, entries };
}

export function serializeLastInputStore(store: LastInputStore): string {
  return JSON.stringify(store);
}

/**
 * Record `value` as the last input for `slug`. A value over MAX_VALUE_BYTES,
 * or one that `looksSecret()`, is a no-op (store returned unchanged) — never
 * written, never truncated, and the slug's PREVIOUS value is left intact
 * rather than cleared. When recording pushes distinct slugs past MAX_SLUGS,
 * the least-recently-touched slug (oldest `at`) is evicted.
 */
export function recordLastInput(
  store: LastInputStore,
  slug: string,
  value: string,
  atIso: string,
): LastInputStore {
  if (!isSlug(slug)) return store;
  if (byteLength(value) > MAX_VALUE_BYTES) return store;
  if (looksSecret(value)) return store;

  const withoutSlug = Object.fromEntries(
    Object.entries(store.entries).filter(([s]) => s !== slug),
  );
  const nextEntries = { ...withoutSlug, [slug]: { value, at: atIso } };

  const slugs = Object.keys(nextEntries);
  if (slugs.length <= MAX_SLUGS) return { v: 1, entries: nextEntries };

  const sortedOldestFirst = Object.entries(nextEntries).sort((a, b) =>
    a[1].at < b[1].at ? -1 : a[1].at > b[1].at ? 1 : 0,
  );
  const kept = sortedOldestFirst.slice(sortedOldestFirst.length - MAX_SLUGS);
  return { v: 1, entries: Object.fromEntries(kept) };
}

/** The store without `slug`; the same store when it holds nothing for it. */
export function forgetLastInput(store: LastInputStore, slug: string): LastInputStore {
  if (!Object.hasOwn(store.entries, slug)) return store;
  return { v: 1, entries: Object.fromEntries(Object.entries(store.entries).filter(([s]) => s !== slug)) };
}

/** The last input recorded for `slug`, or null if none / malformed slug. */
export function getLastInput(store: LastInputStore, slug: string): string | null {
  if (!isSlug(slug)) return null;
  return store.entries[slug]?.value ?? null;
}
