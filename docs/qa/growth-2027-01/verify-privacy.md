# Verify, privacy and security: growth, January 2027

**Result: PASS.** Second check after the repairs, on the release build. Zara Hassan, White Hat Hacker, 2 January 2027. Branch `growth/2027-01` on 3dfb4af, nothing committed.

- **V1 is repaired.** The label selector tester and the systemd validator no longer store a pasted token or a Kubernetes Secret: 284 looks at the storage, 0 hits. Ordinary text is still remembered and comes back.
- **V2 is repaired.** No stored page address holds `?` or `#`. Offline still works.
- **V3 is repaired.** The privacy page names every stored entry, in five languages, and the new sentences are true.
- **V4 is accepted** and stays as it is.
- **The promise holds** for the changed tools: 0 of 653 requests carried my input.
- **New, low: V5.** A token that an earlier version of the site stored stays on the device and is shown again. It does not block the release.
- **V5 repaired after this check** by Daniel Brooks, together with tokens after a line break, which Priya Nair found. Proof: [verify-tests.md](verify-tests.md), section 9.

**History.** The first check, the same day on the build before the repairs, ended with **FAIL** because of V1. It found 0 of 6,059 requests with input in all 42 tools, the address rule kept everywhere, and no script that ran in 1,509 injection cases. Sections 1 to 6 are that first check; the repairs touch none of its other results. The second check is section 7.

Marks: **[M]** measured, **[E]** estimate, **[O]** opinion.

## How I tested the first time

The copy of the build (728 pages), served on this computer over HTTPS with the headers from its own `_headers`. All host names pointed to my server, so nothing reached Google, Cloudflare or the live site. My server recorded address, headers and body of every request, also from workers and the service worker. In the page I also recorded `fetch`, `sendBeacon`, `XMLHttpRequest`, `WebSocket`, image addresses, analytics events, titles and blocked requests. Chromium 159, fresh profile for each tool, analytics allowed so that it sends as much as it can.

For each tool: type, paste, run, copy, "Copy link", save and load a snapshot, choose an example, reload, open the link, change the text, go to another page. A marker word was searched in plain, percent-encoded and Base64 form; tools for numbers got a rare number.

**Can the test fail?** Yes. With five planted leaks it reported 3 requests and 7 attempts. A planted element in the injection test was reported as well.

## 1 and 2. The promise and the address bar [M]

- **File:** a tool of the rule in `decisions.md`; it must never write the address by itself. **Secret:** one of the five secret tools. **Other:** may write a short value.
- **Requests / with marker / attempts:** all requests, those that held the input, and events, titles, beacons or blocked requests that held it.
- **Address:** what typing, Run, the copy buttons and "Copy link" did to it.

| Tool | Kind | Requests | With marker | Attempts | Address | Link | Rule kept | Remembers last input | Snapshot |
|---|---|---|---|---|---|---|---|---|---|
| loki-alert-rule-tester | File | 151 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| cve-ignore-converter | File | 151 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| github-actions-validator | File | 154 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| cron-expression-tester | Other | 158 | 0 | 0 | Written | Yes | yes | Yes | Yes |
| cron-to-systemd | Other | 139 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| regex-log-tester | File | 147 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| env-example-checker | Secret | 118 | 0 | 0 | Never | None | yes | No | Yes |
| logql-promql-helper | Other | 157 | 0 | 0 | Written | Yes | yes | Yes | Yes |
| promql-explainer | Other | 160 | 0 | 0 | Written | Yes | yes | Yes | Yes |
| subnet-calculator | Other | 162 | 0 | 0 | Written | Yes | yes | Yes | Yes |
| ip-address-converter | Other | 146 | 0 | 0 | Written | Yes | yes | Yes | Yes |
| cidr-checker | Other | 154 | 0 | 0 | Written | Yes | yes | Yes | Yes |
| mac-address-formatter | Other | 154 | 0 | 0 | Written | Yes | yes | Yes | Yes |
| reverse-dns-ptr | Other | 162 | 0 | 0 | Written | Yes | yes | Yes | Yes |
| subnet-splitter | Other | 148 | 0 | 0 | Written | Yes | yes | Yes | Yes |
| jwt-decoder | Secret | 116 | 0 | 0 | Never | None | yes | No | Yes |
| timestamp-converter | Other | 170 | 0 | 0 | Written | Yes | yes | Yes | Yes |
| base64-encoder-decoder | Secret | 117 | 0 | 0 | Never | None | yes | No | Yes |
| hash-generator | Secret | 112 | 0 | 0 | Never | None | yes | No | Yes |
| kubernetes-resource-calculator | Other | 143 | 0 | 0 | Written | Yes | yes | Yes | Yes |
| github-actions-expression-tester | File | 152 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| docker-run-to-compose | Other | 148 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| gitlab-ci-validator | File | 148 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| prometheus-relabel-tester | File | 145 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| alertmanager-route-tester | File | 156 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| uuid-ulid-generator | Other | 115 | 0 | 0 | Never | Yes | yes | No | None |
| case-converter | Other | 165 | 0 | 0 | Written | Yes | yes | No | Yes |
| slugify | Other | 137 | 0 | 0 | Written | Yes | yes | No | Yes |
| chmod-calculator | Other | 153 | 0 | 0 | Written | Yes | yes | No | Yes |
| json-yaml-converter | Other | 155 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| url-encoder-decoder | Other | 131 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| data-size-converter | Other | 165 | 0 | 0 | Written | Yes | yes | Yes | Yes |
| dockerfile-linter | File | 137 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| jq-playground | File | 155 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| certificate-decoder | Secret | 114 | 0 | 0 | Never | Renewal check only | yes | No | Yes |
| grafana-dashboard-validator | Other | 123 | 0 | 0 | Never | None | yes | Yes | Yes |
| kubernetes-label-selector-tester | File | 146 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| systemd-unit-validator | File | 146 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| terraform-plan-summarizer | Other | 106 | 0 | 0 | Never | None | yes | Yes | Yes |
| llm-vram-calculator | Other | 150 | 0 | 0 | Written | Yes | yes | Yes | Yes |
| llm-token-counter | File | 132 | 0 | 0 | Never | Yes | yes | Yes | Yes |
| aws-iam-policy-generator | Other | 161 | 0 | 0 | Written | Yes | yes | Yes | Yes |

- **Opened links:** in every File tool the part after `#` stays when the link is opened and disappears with the first change. The second tab of the expression tester does the same.
- **Chmod and UUID tools:** their values are too short to search for reliably. I read their events and addresses instead; the address holds only the mode or the settings.
- **What goes to Google and Cloudflare:** page views, and the events `tool_engaged` and `result_copied`, with the path of the tool and nothing else. The part after `#` was in none of them.
- **Other languages:** certificate decoder and Loki tester in German, Base64 and Docker in Spanish, expression tester and Actions validator in French, jq and label selector in Portuguese. 0 with the marker, the address rule kept.

## 3. Storage [M]

| Check | Result |
|---|---|
| The five secret tools remember no last input | Right, all five |
| Base64 refuses to save a whole Kubernetes Secret | Right: YAML, JSON, `stringData`, quoted keys and two documents, in both modes. "Save" is off, nothing is stored |
| Docker refuses while it shows its note | Right for a password variable, a password in an address and a password option. The older command is deleted, and a reload does not bring the new one back |
| Renewal link | Only day, lifetime, rule and time zone, and for cron rules which certbot rule applies. With a certificate as the start: no name, issuer or time. The address stays empty |
| JWT decoder | The token only in a snapshot that the visitor saves. The secret, the payload of the encoder and the generated key are nowhere |
| "Decode as JWT" from the Base64 tool | The token arrives, the one-time entry is gone afterwards, 0 requests hold it |
| A token pasted into each of the 22 tools that remember text | First check: 20 refuse it, **two kept it: V1**. Repaired, see section 7 |
| IndexedDB, cookies | No database. Cookies only from Google Analytics, without input |
| Offline copies (Cache Storage) | V2, repaired, see section 7 |

**The privacy page** says the same in all five languages: I compared the passages on `oc-last-v1`, `oc-snap-v1` and `oc-handoff-v1`. In the first check it matched the tools except for V1 and V3; now it matches. The old entries of V5 were repaired after the check.

## 4. Injection and security policy [M]

1,509 cases, with the security policy switched off so that a mistake would really run. Text with HTML and script went into every field and into documents made for each new output: client messages, certificate names and fields, Secret keys and values, umask, renewal rule and zone, Terraform names, network lines, label templates, LogQL notes, Docker and JSON errors. Links were cut, mixed up and filled with foreign values. In 741 cases the hostile text stood visibly in the result, as text.

- Nothing ran, no element appeared, no link with `javascript:`.
- The Actions validator and the certificate decoder were also tested in German, Spanish, French and Portuguese.
- The code agrees: every new place that writes HTML uses an escaping helper first.
- **Security policy in normal use:** the only reports come from Google Analytics, see V4. The site's own code caused none.

## 5. Time limits for patterns [M]

- **Regex, relabel and Alertmanager testers:** three patterns that need very long stop with "This pattern takes too long on this text. Simplify the pattern or shorten the text." The page stays usable meanwhile. The regex tester refuses three others at once.
- **jq:** an endless filter is stopped with a message.
- **Limits answer at once:** 100,000 characters in the token counter, the length and number of clauses in the label selector.

Other load measurements are not part of this file.

## 6. Code, packages and files

| Check | Result |
|---|---|
| `node scripts/audit-gate.mjs` | Passes: 0 blocking, 2 on the allowlist (`domutils`, until 2027-02-10) |
| Packages | Only `js-yaml` 4.3.2 → 4.4.0. Nothing added |
| New `eval`, `new Function`, `document.write`, network calls | None |
| New outside addresses | Only links to documentation |
| Keys, tokens and passwords in the files for the commit | None real, only test values |
| Personal data in the new documents | One folder path in the first check; it is gone |

## 7. Second check after the repairs [M]

Release build (728 pages), same method, own inputs.

### V1: stored tokens

| Input | Result |
|---|---|
| Every kind the check knows: GitHub classic and fine-grained, GitLab, AWS, Slack, `sk-` keys, JWT, password in an address with and without a user name, private key | Not stored, in both tools |
| `kind: Secret` in YAML, JSON, a JSON and a YAML `List`, as the second document, with quoted keys | Not stored in the label selector tester. As plain YAML also tried in the systemd validator: not stored |
| The same ten kinds in the selector field: as a value, in a list, alone, and in the YAML form | Not stored, 40 inputs |
| After typing, after Run, after each change of the selector form or the scope, after a reload | Not stored. The page shows the older ordinary text again |
| French pages | The same |
| Ordinary text in the editor, the selector and the YAML selector | Stored and restored |

**The new test, `src/lib/tool-state/last-input-callers.test.ts`.** I gave its rule nine ways to make the mistake.

- **Caught (2):** a value named `fragment` or `payload`, handed over on one line without the check. That is the form of both old faults.
- **Missed (7):** the call spread over several lines; the text encoded inside the call, such as `encodeShare(text)` or `currentFragment()`; another name, such as `serial` or `hash`; `looksSecret()` asked about the encoded value; `looksSecret()` asked about one of two fields.
- No tool of today makes one of these mistakes. I read all callers, and the first check pasted a token into each of the 22 tools.
- **Better rule [O], size S:** list every tool that may hand over its text without a check, and let every other caller fail. Then a new tool is red until somebody has looked at it.

### V2: offline copies

One address, first with the December build, then with the release build.

| Check | Result |
|---|---|
| Search in two languages, a second search, two tool links, `/tools/?cat=…`, an address with `?` and `#` | 7 pages stored, none with `?` or `#`. My word is in no address and no content |
| Offline: `/search/` with other words, English and German | Opens, with the new words in the field |
| Offline: a tool link, also with `?x=1` before the `#` | Opens, and the value from the link is in the field |
| Offline: an ordinary page | Opens |
| Offline: two pages never visited | `/offline/` comes |
| Caches of the older build, with a search word and a tool link in them | All three gone once the new version is active |

- One file of the search, `pagefind-entry.json`, is stored with `?ts=` and a time. It holds no word of the visitor.
- Offline, a new search word gives "No matches", although the search files for it are only missing. Older than this branch, not a matter of privacy.

### V3: the privacy page

- **All stored entries are named.** I compared the list with every place in the code that writes to the browser's storage.
- **`oc-cron-tz`:** true. It is written only when a visitor chooses a time zone.
- **`oc-tests-v1`:** true. Best score, number of attempts and date of the last one; no answers.
- **Offline copies:** true, see V2.
- The five languages say the same.

### The promise

| What | Requests | With my input |
|---|---|---|
| Label selector tester, systemd validator, certificate decoder (German) | 406 | 0 |
| Renewal card with a certificate, host name, cron line, zone, link and snapshot, and the selector and jq inputs of this check | 247 | 0 |
| Ctrl+K, while typing | all | 0 |

- **Renewal link:** no name from the certificate. The address stays empty, no event holds input.
- **Site search:** following "Search the whole site" opens `/search/?q=…`, so the word goes to our own host as part of the address, as on any search page. Google's events do not hold it.

## Findings

| No. | Severity | New? | Size | State |
|---|---|---|---|---|
| V1 | Medium | No | S | **Repaired** |
| V2 | Low | No | S | **Repaired** |
| V3 | Low | No | S | **Repaired** |
| V4 | Low | No | S | **Accepted**, stays as it is |
| V5 | Low | No | S | **Repaired** after this check, see the note at the top |

### V1. Two tools remembered a pasted token [M]

- **Before:** `/kubernetes-label-selector-tester/` and `/systemd-unit-validator/` stored a pasted token in `oc-last-v1` on the visitor's own device and showed it again at the next visit. It did not leave the browser. The privacy page says such a value "is refused before it is written".
- **Cause:** both handed over the text in encoded form, in which the check for credentials cannot recognise it.
- **Repair:** both ask `looksSecret()` about the plain text first (`K8sLabelSelectorTesterPlayground.astro:1150`, with the selector, and `SystemdUnitValidatorPlayground.astro:1015`).
- **Proof:** section 7, 0 hits.

### V2. Opened links and searches stayed in the offline copy [M]

- **Before:** the service worker stored a page under its full address, with the part after `#` or the search words.
- **Repair:** `pageKey()` in `scripts/sw.template.js` takes only the plain address, for storing and for finding.
- **Proof:** section 7.

### V3. The privacy page did not name all stored entries [M]

- **Before:** `oc-cron-tz`, `oc-tests-v1` and the offline copies were missing.
- **Repair:** two lines and two sentences, in five languages.
- **Proof:** section 7.

### V4. The policy blocks one Google address [M]

- Analytics also tries `www.google.com/g/collect`, which the security policy does not allow: 99 reports in the browser console in 50 runs. The blocked requests held no input.
- **Accepted:** blocked is the better state for privacy.

### V5. A token stored by an earlier version stays [M]

**Repaired after this check** (Daniel Brooks, 2 January 2027). The steps below describe the state before.

- **Steps:** put an entry with a token into `oc-last-v1`, in the form the version of today writes it, and open the tool in the release build.
- **What happens:** the token is shown again and stays stored, also after Run. Seen in the label selector tester, the systemd validator, jq, the JSON/YAML converter and the Dockerfile linter. The first four could store one until now; in the other tools it concerns what the check has learned in this branch, such as a whole Kubernetes Secret.
- **It goes away** when the visitor enters an ordinary text in that tool (tried in four of the five) or presses "Delete remembered inputs".
- **Why low:** it stays on the visitor's own device, only for those who pasted one there before, and nothing new is stored.
- **Smallest repair:** when a tool restores its last input, ask `looksSecret()`, and if it says yes, delete the entry and show the example. Once in `getRestoredLastInput()` (`src/lib/tool-state/wire.ts`) for plain entries, and once after decoding in the four tools that store encoded text.

## Not checked

- The live site, Firefox, Safari and real phones.
- A browser in which no worker can start: there the testers fall back to the page itself.
- All 42 tools in every language. The four other languages had eight tools for the promise and two for injection, and the French pages of V1.
- The injection cases were not repeated on the release build.
- What Google and Cloudflare do with the page views they receive.
- One browser tab crashed once during the French run, on the overloaded computer. The same case then ran three times without a fault.

**PASS.** V5 was repaired after this check, before the release.
