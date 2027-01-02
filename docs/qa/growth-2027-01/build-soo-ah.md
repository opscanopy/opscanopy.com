# Build, first wave: Soo-ah Han

2027-01-01, branch `growth/2027-01`, nothing committed. This covers package 0 in my folders and the engines of rank 14 (renewal check) and rank 17 (client messages). Mia Torres builds the page for both.

## Proof

"Before" for a new module means that the test file ran while the module was not there.

| Item | Test file in `src/lib/` | Tests | Before | Now |
|---|---|---|---|---|
| Package 0 | – | 56 | 54 failed. 2 compare results that must stay the same, so they passed | 56 pass |
| Rank 14, engine | `cert-chain/renewal.test.ts` | 123 | File fails: `Cannot find module './renewal'` | 123 pass |
| Rank 14, HTML and examples | `cert-chain/renewal-render.test.ts` | 16 | File fails: `Cannot find module './renewal-render'` | 16 pass |
| Rank 17 | `cert-chain/client-messages.test.ts` | 36 | File fails: the module is missing | 36 pass |

- **Old tests changed:** none. New tests were added to `cidr-checker/engine.test.ts`.
- **Last run:** my folders, `cron-tester` (not changed) and five repo-wide tests (playground kit, type scale, figure labels, changed values, contrast): 23 files, 889 tests, all pass.
- **Types:** TypeScript reports 0 errors for my files and for the script of `UrlCodecPlayground.astro`. `npm run check` was not run.

### Reference cases and where they are tested

| Cases in the spec | Test |
|---|---|
| R1 to R26, A1 to A83, B5 to B83 (37 rows, all columns) | `the reference table`, generated from the spec's own table |
| S1 to S3 | `lifetimes outside the three tiles` |
| C1 to C11 | `pasted certificates` |
| The table of cron lines, the table of errors | `reading the cron line`, `errors name the field` |
| Notes, summary, sentence of each tile | `summary and sentences` |
| Share link: keys, limits, what must never be in it | `the share link` |
| H1 to H12 and every row of the message tables | `clientMessages: reference cases`, `… the edges of the templates` |

### Checks beside the tests

- **Go and Node.js texts:** I compared our texts with Go 1.26.4 (`VerifyHostname`) and Node.js 24.16.0 (`tls.checkServerIdentity`) for 100 pairs of certificate and host. No difference. In 10 comparisons our text is shortened, so only the part before `… (n more)` was compared. curl, Java and Chrome were not run again; their texts are those of the spec.
- **Renewal search:** I made the search faster after the first version passed the table. Both versions gave the same answer on 280 random rules in seven time zones.

## Sizes

`gzipSync(data, { level: 9 })` on an esbuild bundle, minified. This is not the real build, so measure again after it.

| Part | Measured | Limit in spec.md, section 8 |
|---|---|---|
| Rank 14: engine, HTML and examples | 6,071 bytes | 10,240 bytes, with the panel's own script and styles still to come |
| Cron code, already shipped for the cron tester, loaded with the first cron rule | 4,216 bytes | Not counted there |
| Rank 17 | 1,654 bytes | 3,072 bytes |

**Time for one answer** (Node.js on this shared computer): rules in days 1 to 2 ms, most cron lines 25 to 90 ms, lines that run once a year or never 70 to 230 ms.

## For Mia Torres

Load both modules with `await import(...)` in the script, never with a plain `import`, so that they stay out of the page's first load. Use `import type` for the types. The frontmatter may import them normally.

### Renewal check

```ts
// src/lib/cert-chain/renewal.ts
checkRenewal(form: RenewalForm, pasted?: { report: CertReport; now: number }): Promise<RenewalReport | RenewalProblem>
parseCronLine(line: string): { ok: true; expr: string; job: Job; acmeSh: boolean } | { ok: false; error: string }
buildRenewalHash(report: RenewalReport): string | null
readRenewalHash(raw: string): Promise<{ ok: true; form: RenewalForm } | { ok: false; error: string } | null>
DEFAULT_FORM, LINK_BROKEN

// src/lib/cert-chain/renewal-render.ts
renewalHtml(report: RenewalReport): string      // tiles, notes, runs, limits
problemHtml(problem: RenewalProblem): string
copyAllText(report: RenewalReport): string
LINK_CAPTION, DAYS_RULE_NOTE, LIMITS_HTML       // LIMITS_HTML is already inside renewalHtml

// src/lib/cert-chain/renewal-examples.ts
renewalExamples: { id: string; label: string; form: RenewalForm }[]   // the four chips
```

The form holds the fields as typed, all strings:

```ts
interface RenewalForm {
  start: 'date' | 'certificate';
  date: string;                          // '2027-03-01'
  lifetime: string;                      // '64'
  rule: 'cron' | 'before' | 'after';
  cron: string;
  zone: string;
  job: 'always' | 'third' | '30d' | '';  // '' until the visitor chooses
  days: string;                          // N for 'before' and 'after'
}
```

Server-rendered example:

```ts
const seed = await checkRenewal(renewalExamples[0].form);
if (!seed.ok) throw new Error(seed.error);
const seedHtml = renewalHtml(seed);   // for set:html
const seedSummary = seed.summary;     // '90 days: in time; 64 days: tight (2 days left); 45 days: too late.'
```

After typing:

```ts
const mine = ++newest;
const result = await checkRenewal(form, lastReport ? { report: lastReport, now: Date.now() } : undefined);
if (mine !== newest) return;          // an older answer arrived late
if (result.ok) results.innerHTML = renewalHtml(result);
else showError(result.field, result.error);   // 'date' | 'lifetime' | 'certificate' | 'cron' | 'zone' | 'days'
```

- **What the job does:** send `job: ''` until the visitor chooses, and mark the option named by `result.job`.
- **Under the cron field:** `result.description`.
- **Under a rule in days:** `DAYS_RULE_NOTE`.
- **Copy link:** put `location.origin + location.pathname + hash` on the clipboard. Hide the button when `buildRenewalHash` gives `null`, which happens for a lifetime above 398 days or in hours.
- **Opening a link:** `null` means it is not one of these links. `ok: false` means: show the example and `error`.
- **Classes to style:** `cdr-tiles`, `cdr-tile` (`data-state="ok | tight | late | often | never"`), `cdr-tile__label`, `cdr-tile__word`, `cdr-tile__line`, `cdr-notes` (`data-note` on each item), `cdr-runs` (every cell has `data-label` for the phone layout, late rows have `data-late`), `cdr-limits`, `cdr-error`.

### Client messages

```ts
// src/lib/cert-chain/client-messages.ts
hostMessages(cert: ParsedCert, typed: string): { messages: ClientMessage[]; curlLine: string | null }
clientMessages(cert: ParsedCert, host: string, cnMatches: boolean): ClientMessage[]   // the form in the spec
CLIENT_MESSAGES_ABOVE, CLIENT_MESSAGES_BELOW

interface ClientMessage { client: string; version: string; text: string | null }      // null: 'Accepts this certificate.'
```

```ts
const { messages, curlLine } = hostMessages(report.certs[0], hostField.value);
if (messages.length === 0) hideBlock();
```

`hostMessages` decides by itself when to stay silent, so the page needs no second rule. The texts hold names from the certificate, so pass them through `escapeHtml()`. Chrome's text has a line break after the error code.

## Decisions I made where the spec is silent

1. **An entered lifetime that is not 90, 64 or 45 days gets its own tile**, `Your certificate (199 days)`. Without it, the page would give no verdict for the number the visitor typed.
2. **If a tile is tight for both reasons**, it names the days left. The note about the issue date appears as well.
3. **An IPv6 address with an IPv4 tail** (`::ffff:192.0.2.1`) gets no client messages, because nobody ran the clients with one.
4. **An IP address that stands only in the common name** gives Go's text about the common name field. Go 1.26.4 printed it in my run. The spec's table does not name this case.

## Sentences that are no longer true

| Where | Sentence | Why |
|---|---|---|
| `src/data/tool-faqs/en.ts:431`, and line 425 in `de`, `es`, `fr`, `pt-br` | "every current client requires the hostname to appear in the subjectAltName extension instead" | Node.js 24.16.0 and Java 25 still accept a certificate that has only a common name. The new block will say so on the same page |
| `src/components/CertificateDecoderPlayground.astro:113` | "No share links on this tool — inputs may be secrets." | No longer true once the renewal panel is on the page. The spec has the new text |

## Open

- Nothing loads the two new engines yet. That they stay out of the first load can only be checked on Mia Torres's page.
- Sizes in the real build.
- `npm run check`, the full tests and the build, which one person runs at the end.

# Wave 2

2027-01-01, same branch, nothing committed. The rest of package 5, rank 7, rank 11 and the signature of `buildRenewalHash`.

## Proof

Test files are in `src/lib/`. "Before" is the run of the new tests on the code of the first wave. Tests that passed before hold a result that must stay.

| Number | Test | Tests | Before | Now |
|---|---|---|---|---|
| SHARED-1, SHARED-2 | `subnet-calculator/engine.test.ts`: `address type of a whole block` | 15 | 6 fail: `expected 'Private (RFC 1918)' to be 'Mixed: more than one address type'` | Pass |
| SHARED-3 | `ip-lines.test.ts`: `portError()` | 17 | The file fails: `Cannot find module './ip-lines'` | Pass |
| SHARED-3 | `subnet-calculator` and `ip-converter`, `engine.test.ts`: `an address with a port` | 9 | 8 fail: `expected 'Expected 8 colon-separated groups (or…' to be 'This is an address with a port. Remov…'` | Pass |
| CIDR-1, with SHARED-1 and SHARED-3 | `cidr-checker/engine.test.ts`: `address type, ports and comments` | 6 | 6 fail. A comment: `expected false to be true` | Pass |
| CIDR-1, SPLIT-1, the line reader | `ip-lines.test.ts`: `readIpLines()` | 11 | The file fails, as above | Pass |
| SPLIT-1 | `subnet-splitter/engine.test.ts`: `a comment after an allocation` | 1 | Fails: both blocks are `ok: false` | Pass |
| URL-2 | `url-codec/engine.test.ts`: `parseUrl() — quotes around the address` | 11 | 9 fail: `expected 'https://xn--https-hw3b//a.example/?a=…' to be 'https://a.example/?a=1'` | Pass |
| IAM-1 | `aws-iam-policy-generator/engine.test.ts`: `GitHub Actions trust policy` | 14 | 7 fail: `expected true to be false` (valid) | Pass |
| IAM-6 | Same file: `actions in a bucket policy` | 7 | 2 fail: `expected true to be false` (valid) | Pass |
| JWT-1 | `jwt-decoder/engine.test.ts`: `the second in which a token expires` | 5 | 1 fails: `expected { state: 'valid', …(1) } to deeply equal { state: 'expired', …(1) }` | Pass |
| Rank 7 | `subnet-calculator/engine.test.ts`, `render.test.ts`, `verify.test.ts`: `a mask on its own` | 26 | 14 fail: `expected [ '255.255.255.128/32', …(4) ] to deeply equal [ '/25', …(3) ]` | Pass |
| Rank 11 | `subnet-splitter/terraform.test.ts` | 19 | The file fails: `Cannot find module './terraform'` | Pass |

- **Together:** 141 new tests. 94 could run before, and 54 of them failed. The other 47 are in the two files whose module was missing.
- **Last run:** all tests of my folders, 1,140 pass. Of the repo-wide tests that read my components, and `src/data/variants`, 392 pass and 1 fails: the sitemap filter in `variants.test.ts`, known before any change.
- **Types:** TypeScript reports 0 errors for my files and for the scripts of the four changed components. `npm run check`, the full tests and the build were not run.

### Old tests that changed

| Test | Change | Reason |
|---|---|---|
| `jwt-decoder/engine.test.ts`: `does NOT mark exp expired when nowMs is at/before the exp instant` | Now checks 1 ms before, and the name says `before` | JWT-1. [RFC 7519, 4.1.4](https://www.rfc-editor.org/rfc/rfc7519#section-4.1.4): not accepted "on or after" that time |
| Same file: `exp exactly at now reads "(expires just now)"` | Expects `(expired just now)` | The same |
| `cert-chain/renewal.test.ts`, three calls | One argument instead of two | `buildRenewalHash(report)`. The expected results are the same |

### Checks beside the tests

- **Old against new code on random input:** calculator 40,000 inputs, CIDR checker 4,000 lists, converter 40,000, splitter 3,000, URL parser 20,000, JWT 20,000. The only differences are the planned ones: address types, bare masks, and a token at its exact second.
- **Long input:** four texts of 100,000 characters through five engines took 44 ms together.
- **Browser** (dev server, Chromium, fresh profile, analytics blocked), at 1280 and 360 px and with the keyboard: calculator, CIDR checker, converter, splitter, URL tool, IAM tool, JWT decoder. No script error and no sideways scrolling.
- **Old links** open in the calculator (also `#ip=255.255.255.0%2F32`, still one host), CIDR checker, converter, splitter, URL tool and IAM tool.
- **Terraform lines:** after typing, copying and saving a snapshot, `cidrsubnet` is not in the address bar, the share link, `localStorage` or `sessionStorage`. Terraform itself was not run again. The tests turn every line of three splits back into its block.

## Sizes

gzip level 9 of an esbuild bundle, first wave against now. Measure again after the real build.

| Tool | Script with engine | Styles | Limit |
|---|---|---|---|
| Subnet calculator: rank 7 with SHARED-1 and SHARED-3 | +498 bytes | 0 | 500 |
| Subnet splitter: rank 11 with SPLIT-1 | +405 bytes | +122 bytes | 700 |
| CIDR checker | +194 bytes | 0 | – |
| URL tool | +308 bytes | 0 | – |
| IAM tool | +366 bytes | 0 | – |
| Converter, engine only | +125 bytes | 0 | – |
| JWT decoder, engine only | +1 byte | 0 | – |

`render.ts` of the splitter now needs `ip-core.ts`, as the spec places the call there. That code was loaded right after the page script before; now it comes with it.

## Decisions I made where the spec is silent

1. **"Verify the AI" with a bare mask** gives an error that asks for an address. Without it, the panel would check claims against one host while the calculator shows `/24`.
2. **Comments:** a `#` counts only after a blank or a tab. `10.0.0.0/24#office` is still reported as a bad line.
3. **Quotes around a URL** are removed only when one stands at the start, because a quote at the end can belong to the address. A form body such as `"a"=1&b=2` keeps its quotes.
4. **Bucket policy:** actions of `s3express`, `s3-outposts` and the other S3 services pass too, because directory and Outposts buckets have their own prefix.
5. **The service list in bucket mode** shows S3, plus the services the statement already uses. Otherwise nobody could untick `kms:Decrypt` after switching from an identity policy.
6. **GitHub trust policy:** a condition that only excludes (`StringNotLike`) is an error too, because every other repository could still assume the role. AWS's pages do not say whether IAM refuses that form.
7. **URL tool:** an old `#in=` part leaves the address bar once the text changes, as the rule for the address bar says.
8. **Caption `Terraform cidrsubnet()`** stands once, beside the copy button above the first list, and not in each block heading. There is no room for it at 360 px.

## Sentences that are no longer true

Not changed by me. In `src/data/tool-faqs/`, the line numbers are `en`, then `de`, `es`, `fr`, `pt-br`.

| Where | Sentence | Why |
|---|---|---|
| `src/components/SubnetCalculatorPlayground.astro:104` | "A bare address means one host (/32 or /128)." | Not for a mask such as `255.255.255.0` |
| CIDR checker FAQ, line 156, then 150 | "Blank lines and lines starting with # are ignored" | True but incomplete: a comment after a block is ignored too |
| JWT FAQ, line 203, then 197 | "exp (expiration time) is the instant after which the token must be rejected" | At that instant too. The RFC says "on or after" |
| JWT FAQ, line 207, then 201 | "flags the token as expired if the current time has passed the exp value" | Also when it has just reached it |

The calculator FAQ (line 126, then 120, and line 134 in English) says that the tool explains a pasted wildcard mask and reads a mask alone. That was not true before and is now.

## Open

- **IPv6 blocks wider than a special range:** `2001:db8::/30` is now called "Global unicast (2000::/3)", because `classifyCidr()` takes the narrowest range that holds the whole block. The wrong "Documentation" is gone, but the block does hold the documentation range. This is a choice in `ip-core.ts`, for Rohan Deshmukh.
- No policy was sent to AWS. IAM-1 and IAM-6 rest on its documentation.
- Sizes in the real build, `npm run check`, the full tests and the build.
