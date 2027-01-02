# Fact check of the 36 English blog posts

Elena Petrova (Technical Editor & Fact Checker), 2027-01-01. Branch `growth/2027-01`. No post was changed.

## Summary

- All 36 posts read in full. **12 are right, 16 need small corrections, 8 are wrong or outdated in substance.** [M]
- The worst is `github-actions-if-condition-always-true`: it teaches the opposite of GitHub's rule for `success()`, and our tool page repeats the error in its FAQ in five languages.
- Next: "UTC only" in the cron post, "no expiry" for Trivy in the CVE post, a "Guaranteed" pod that is not, and two security samples that are not valid YAML.
- Samples that fail today: two in the security post, one in the Loki post (it fails in our own tool), and the Compose files of two posts.
- Every fault in a translated post also stands in de, es, fr and pt-br. I confirmed each line.
- Three diagrams repeat a wrong fact and must be drawn again. No cover picture is wrong.
- One protected field is false today: the description of the cron time-zone post.
- I found four tool faults on the way that no other file lists (section 5).

**Marks:** [M] measured or run by me, [O] opinion. Everything else has a source key such as `gh-events`; the links are in section 7, all read on 2027-01-01 unless another date is given. B numbers refer to `docs/research/site-audit.md` on `research/2026-12`.

**Translations:** "tr 40" means line 40 in de, es, fr and pt-br alike. "EN only" means there is no translation.

## 1. Verdict for each post

| # | Post | Verdict | Corrections |
|---|---|---|---|
| 1 | `github-actions-if-condition-always-true` | **Outdated in substance** | 9 |
| 2 | `github-actions-cron-timezone-utc` (EN only) | **Outdated in substance** | 12 |
| 3 | `unifying-cve-ignore-files` | **Outdated in substance** | 7, diagram |
| 4 | `kubernetes-oomkilled-exit-code-137` (EN only) | **Outdated in substance** | 7 |
| 5 | `unit-testing-loki-alert-rules` | **Outdated in substance** (sample fails) | 3, diagram |
| 6 | `x509-certificate-signed-by-unknown-authority` (EN only) | **Outdated in substance** | 7 |
| 7 | `docker-build-failed-to-solve-exit-code-1` (EN only) | **Outdated in substance** | 5 |
| 8 | `ipv6-subnet-calculator-ipcalc-sipcalc` (EN only) | **Outdated in substance** (main command wrong) | 3 |
| 9 | `github-actions-security-misconfigurations` | Small corrections, two serious | 10 |
| 10 | `docker-run-vs-compose` | Small corrections, two serious | 6 |
| 11 | `convert-docker-run-to-compose` | Small corrections, two serious | 6 |
| 12 | `github-actions-workflow-not-triggering-filters` | Small corrections, one serious | 7, diagram |
| 13 | `validate-gitlab-ci-yml` | Small corrections | 9 |
| 14 | `common-gitlab-ci-mistakes` | Small corrections | 6 |
| 15 | `debug-alertmanager-routing` | Small corrections | 4 |
| 16 | `debug-prometheus-relabeling` | Small corrections | 3 |
| 17 | `cron-expressions-explained` | Small corrections | 3 |
| 18 | `cron-to-systemd-timers` | Small corrections | 2 |
| 19 | `logql-vs-promql` | Small corrections | 3 |
| 20 | `reading-promql` | Small corrections | 2 |
| 21 | `regex-for-log-lines` | Small corrections | 1 |
| 22 | `prometheus-relabel-configs-explained` | Small corrections | 2 |
| 23 | `how-alertmanager-routing-works` | Small corrections | 2 |
| 24 | `test-github-actions-locally` (EN only) | Small corrections | 2 |
| 25 | `grafana-datasource-was-not-found` | Right | Optional: two links redirect |
| 26 | `env-example-drift` | Right | |
| 27 | `private-ip-address-ranges-rfc-1918` | Right | |
| 28 | `how-to-read-cidr-notation` | Right | |
| 29 | `base64-is-not-encryption` | Right | |
| 30 | `jwt-io-alternative` | Right | |
| 31 | `terraform-forces-replacement` | Right | |
| 32 | `unable-to-get-local-issuer-certificate` | Right | |
| 33 | `learn-devops-in-90-days` | Right | |
| 34 | `chmod-command-linux` | Right (read, not run on Linux) | |
| 35 | `chown-command-linux` | Right (read, not run on Linux) | |
| 36 | `kubernetes-service-has-no-endpoints` | Right (read, no cluster to run it on) | |

## 2. Posts that are wrong or outdated in substance

### 1. `github-actions-if-condition-always-true`

Title, description, cover and diagram stay. The core of the post (text outside `${{ }}` is always true, lines 16 to 36) is right.

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 38–52 | A quoted `if: "${{ … }}"` is always true | YAML removes the quotes. GitHub gets one expression. `gh-expr`; PyYAML [M] | Replace lines 38 to 52: "Quotes around the *whole* value are harmless. YAML removes them before GitHub reads the line, so `if: "${{ steps.check.outputs.changed == 'true' }}"` is one expression and works. The trap is text **between or after** the braces, never the quotes." | 40–54 |
| 54 | "no `${{ }}` and no surrounding quotes" | Both are allowed. Braces are required when the expression starts with `!`. `gh-syntax` | "Rule of thumb: **in an `if:`, write one bare expression.** If you use `${{ }}`, put the entire condition inside one pair. You need the braces when the condition starts with `!`, because YAML reads a leading `!` as a tag." | 56 |
| 56 | "paste either of these"; "most-reacted bug in the runner repo" | #1173 is closed and has 69 reactions; #2372, also a bug, has 226, and #1182 has 1,773 `gh-1173` [M] | "Paste the first one into the [GitHub Actions Expression & Trigger Tester](/github-actions-expression-tester/) and watch it flag the literal text before you push. The behaviour is documented in [actions/runner#1173](https://github.com/actions/runner/issues/1173)." | 58 |
| 60–66 | A custom `if:` removes `success()` | "A default status check of `success()` is applied unless you include one of these functions" `gh-expr` | Heading: "## The implicit `success()` stays when you add an `if:`". Line 66: "Adding a custom `if:` does **not** remove it. GitHub still requires `success()` unless your condition calls a status function itself: `success()`, `always()`, `failure()` or `cancelled()`." Line 62: "Here's the second surprise, and it's the reason \"my cleanup step is skipped when the build fails.\"" | 62–68 |
| 68–84 | `if: github.ref == …` "runs on main EVEN IF the build above failed" | It is skipped after a failure. Same source | See the block under this table. Line 84: "This is why a \"cleanup\" step with an ordinary condition is skipped after a failure: the guard is still there until you write `always()`." | 70–86 |
| 97–113 | Draft text left in: "wait, no — it's gone, so it runs? See below." | The step is skipped on failure | Delete lines 97 to 113; the new block above covers both cases | 99–115 |
| 147 | "`'0'` is falsy because it coerces to the number `0`"; draft text "wait:" | Falsy values are `false`, `0`, `-0`, `""`, `''`, `null` `gh-expr`. The string `'0'` is true; our tool agrees [M] | "The falsy values are exactly: `false`, `0`, `-0`, `''` (empty string), and `null`. Everything else is truthy, including the strings `'false'` and `'0'`. That single fact causes many \"my boolean input is always true\" bugs:" | 149 |
| 149–158 | Sample headed "BAD" ends with "this is fine..." | `inputs.deploy` with `type: boolean` is a real boolean; `github.event.inputs.deploy` is a string `gh-events` | Comment: "# GOOD — with `type: boolean`, `inputs.deploy` is a real boolean". Remove "with type: boolean this is fine...". Line 161: "# BAD — the same input through `github.event.inputs` is a string" | 151–160 |
| 197 | "GitHub's exact operator … rules" | True for operators; the tool does not yet apply the default `success()` (section 5, N2) | Add: "It judges the condition alone: GitHub also skips the step after a failure unless you call a status function." | 199 |

Replacement for lines 68 to 82:

```yaml
# Runs on main, and only when everything before it succeeded
- name: Notify on main
  if: github.ref == 'refs/heads/main'
  run: ./notify.sh

# Runs on main even after a failure: always() replaces the default
- name: Upload logs
  if: always() && github.ref == 'refs/heads/main'
  run: ./upload-logs.sh
```

**Same fault outside the blog:** `src/data/tool-faqs/en.ts:264` and line 258 of de, es, fr and pt-br ("writing any custom if: removes the implicit success() guard"). It is also in the page's FAQ markup. Owner: Julien Moreau. Ready text for the last but one sentence: "A custom if: keeps the implicit success() guard, so if: env.DEPLOY == 'true' is still skipped after a failed step. Only a status function in the condition, such as always() or failure(), replaces it."

### 2. `github-actions-cron-timezone-utc` (EN only)

Rank 5 is confirmed. GitHub: "By default, scheduled workflows run in UTC. You can optionally specify a timezone using an IANA timezone string" `gh-events`, announced in `gh-log-03-26`.

**Protected:** the title is true by default and the brief keeps it. The **description is false** ("always fires on UTC") and appears on link cards. Decision needed. `search.md` T1 has a correct text; I checked its facts. Its proposal to change the title too goes against the brief.

| Line | Says | Ready text |
|---|---|---|
| 14 | "full stop … no `timezone:` key" | "**GitHub Actions cron timezone UTC** is the default: unless you say otherwise, every `schedule` trigger is evaluated against the UTC clock. Since March 2026 you can say otherwise, with a `timezone:` key next to `cron:`. This post shows how to set it, what daylight saving time does with and without it, and how to get an honest next-run time in the zone you care about." |
| 16 | "always runs in UTC" | "## GitHub Actions schedule cron runs in UTC unless you set a timezone" |
| 18 | "no per-workflow timezone override"; old link | "GitHub's documentation for the [`schedule` event](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) says scheduled workflows run in UTC by default, and that you can add an IANA timezone to each schedule. On its own, `cron: '0 9 * * 1-5'` means 09:00 UTC on weekdays." Keep the rest: five minutes, delays and dropped runs are right |
| 20 | "GitHub doesn't have one … it's arithmetic" | "The fix is one line:" and then the block below |
| 22 (heading), 24 | DST shifts the time | Heading: "## Without a timezone, DST shifts the wall-clock time twice a year". Line 24 stays |
| 33 | A time that does not exist "is skipped" | Right for our tool [M]. Add: "GitHub is different here: with a `timezone:` set, a run that falls in the skipped hour moves to the next valid time, so 2:30 AM becomes 3:00 AM." `gh-events` |
| 38 | `require('node-cron')` | `import cron from 'node-cron';` as in its README `node-cron` (the old form was not tested) |
| 49 | "GitHub's `schedule` event simply doesn't have" this; "no long-lived runtime to hold a timezone setting" | "GitHub's `schedule:` now has the same setting. The difference is who keeps the clock: `node-cron` only runs while your process is alive, and GitHub's scheduler runs regardless of any process you control." The reason given today has no source and must go |
| 53 | "a UTC-fixed GitHub Actions schedule" | "… precisely the ambiguity that bites when a schedule has no `timezone:`" |
| 58, 59 | Convert to UTC, check again after DST | "2. Write the `cron:` line in that local time and add `timezone:` with the zone's IANA name." / "3. If you leave `timezone:` out, convert to UTC yourself and check again after each DST change." |
| 61 | Move the job to `node-cron` to follow DST | Delete. `timezone:` does this |
| 65, 67 | "Accept that it's UTC-only"; "unlike GitHub's `schedule:`" | 65: "Set `timezone:` if people care about the local time." 67: "… into a `systemd` `.timer` unit, which can also be pinned to a timezone in `OnCalendar=`." `systemd-time` |

```yaml
on:
  schedule:
    - cron: '0 9 * * 1-5'
      timezone: 'Europe/Berlin'   # 09:00 in Berlin, summer and winter
```

Our validator passes this sample and warns on `Europe/Berln` [M], which is a natural link to `/github-actions-validator/`. Not checked: what line 53 says about crontab.guru.

### 3. `unifying-cve-ignore-files`

Title and description stay. **The diagram is wrong** ("Flat ID list — no expiry, no scope"; `.snyk` keyed by a CVE; "Only the CVE id survives verbatim"): `scripts/diagram-src/unifying-cve-ignore-files-diagram.svg`, used in all five languages.

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 24–27 | `.trivyignore` with the date in a comment | `CVE-… exp:2023-01-01` is a real field `trivy` | `CVE-2023-45853 exp:2026-09-01` under the comment line. Our converter reads and writes this [M] | 23–26 |
| 43–50 | `.snyk` entry `CVE-2023-45853:` | Entries use the Snyk ID `snyk`. Our converter warns that a CVE there "may suppress nothing" [M] | `SNYK-…:` with the ID from your own `snyk test` output, and the line: "Snyk keys the file by its own issue ID, not by the CVE. Copy it from the `snyk test` output." No invented ID | 42–49 |
| 61 | "The CVE ID is the only thing that survives verbatim across all of them" | Not for Snyk | "Four files. The CVE ID carries over to three of them; Snyk wants its own ID." | 60 |
| 69 | "A `CVE-…` ID is a `CVE-…` ID everywhere" | Same | "**The identifier, except for Snyk.** Trivy, Grype and osv-scanner accept a `CVE-…` ID. Snyk needs its own `SNYK-…` ID, so that one has to be looked up." Keep the osv sentence | 68 |
| 70, 83 | Grype, Snyk and osv have a reason field | Right: Grype has `reason:` `grype`. But the Grype sample hides it in a comment | Sample lines 36–37: `reason: zlib MiniZip not reachable, re-review 2026-09-01`. Line 83: say "the flat `.trivyignore`", because `.trivyignore.yaml` has `statement` | 69, 82 |
| 71, 77 | "`.trivyignore` has no expiry field at all" | False since `exp:`; `.trivyignore.yaml` has `expired_at`, `statement` and `paths` `trivy`. **Grype** has no expiry `grype` | "**Expiry is asymmetric.** Snyk, osv-scanner and Trivy enforce a date: `expires`, `ignoreUntil`, and `exp:` after the ID in a `.trivyignore`. Grype has no expiry field. Convert an ignore *with* a date into `.grype.yaml` and the date survives only in the reason text, a note to a human and not a rule the scanner enforces. That is a real loss of safety, and it should be flagged, not hidden." | 70, 76 |
| 91 | "precisely which parts were lossy" | Right in kind [M] | Keep | 90 |

### 4. `kubernetes-oomkilled-exit-code-137` (EN only)

Title and description stay.

| Line | Says | True | Ready text |
|---|---|---|---|
| 112–119 | Sample: "equal to request -> Guaranteed" | **Burstable.** Guaranteed needs CPU *and* memory limits equal to the requests in every container `k8s-qos` | Add `cpu: "250m"` under `limits`, and move the comment to its own line: "# CPU and memory limits both equal the requests -> Guaranteed" |
| 102–108 | The class "decides who gets killed first" | The kubelet does not use the class. It ranks by usage above the request, then priority, then usage relative to the request `k8s-evict` | "The second half is what happens when the *node* runs out of memory. The kubelet first evicts pods that use more than they requested, then looks at priority. The Quality of Service class is a good estimate of that order:" and change "Eviction order" to "Likely order", "Killed first" to "Usually first", "Killed last" to "Usually last" |
| 110 | "even if it was using very little"; "set request equal to limit and get `Guaranteed`" | Same sources | "A pod with no request at all is `BestEffort`: anything it uses is above its request, so it is among the first to go. If a workload matters, give it a request. For `Guaranteed`, set CPU and memory requests equal to their limits in every container. That is the one case where you accept a CPU limit." |
| 20, 21 | "Mon, 29 Aug 2026" | That was a Saturday, and it is after the post's date, 22 August [M] | "Mon, 17 Aug 2026" in both lines |
| 58 | `kubectl get events … reason=OOMKilling` | That event comes from node-problem-detector `npd`; the kubelet records `SystemOOM` `kubelet-oom` | Comment above the command: "# only on clusters that run node-problem-detector" |
| 71 | Go "sizes its heap against the node's total memory" | Go has no ceiling by default; the heap may grow to about twice the live data `go-gc` | "Go with no `GOMEMLIMIT` knows nothing about the limit and lets its heap grow until the kernel steps in." Keep Java and Node |
| 82–91 | `GOMEMLIMIT` = the whole limit | Go advises leaving 5 to 10% free `go-gc` | `- name: GOMEMLIMIT` / `value: "460MiB"   # about 90% of a 512Mi limit`. Line 91: "Leave 5 to 10% for memory the Go runtime does not count, and change both numbers together." |

### 5. `unit-testing-loki-alert-rules`

The main claim still holds: `lokitool rules` 3.7.11 has no test command [M], and `loki-7655` and `loki-16659` are open. Title and description stay. **The diagram** shows the old time format (`eval_time: 2026-06-08T10:05:00Z`) and must be drawn again.

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 42–67 | The sample test | **Fails in our own AlertLint:** "Expected 1 alert(s), but 0 fired" [M] | The block below. It passes, and fails as it should with one panic line removed [M] | 41–66 |
| 85 | "before `10:05`" | The new sample counts from zero | "given two panic lines in the five minutes before `5m`, …" | 84 |
| 91 | "runs exactly this test loop" | A subset: no `\| logfmt`, no ratios, no `absent_over_time` (B5, still there [M]) | "**AlertLint** runs this loop in your browser for the common case: stream selectors, line filters, `count_over_time` or `rate`, `sum by`, and a threshold. Parsers such as `\| logfmt` and ratios are not supported yet, and it says so." Keep the rest | 90 |

```yaml
tests:
  - name: panic in api logs fires PanicDetected
    input_streams:
      - stream: { app: api, env: prod }
        logs:
          - "30s    level=info msg=ok"
          - "1m10s  level=error msg=panic: nil map"
          - "2m40s  level=error msg=panic: nil map"
    alert_rule_test:
      - eval_time: 5m
        alertname: PanicDetected
        exp_alerts:
          - exp_labels: { app: api, env: prod, severity: critical }
            exp_annotations:
              summary: "Panic detected in api"
```

### 6. `x509-certificate-signed-by-unknown-authority` (EN only)

Title and description stay.

| Line | Says | True | Ready text |
|---|---|---|---|
| 98 | "Minimal base images ship no trust store" | Some do not `debian-slim` | "Some minimal base images ship no trust store, and then *every* public certificate …" |
| 101–106 | Alpine has no bundle; Debian slim usually has one | **The other way round.** Alpine ships `ca-certificates-bundle` `alpine`; `debian:stable-slim` has none `debian-slim` | "# Debian/Ubuntu slim — no CA bundle by default" above the `apt-get` lines, first. Then "# Alpine — the bundle is there; install the package when you need update-ca-certificates" above `apk add` |
| 109 | "`scratch` or distroless" | Distroless images contain the certificates `distroless` | "A `scratch` image has nothing at all, so copy the bundle in from a build stage:" |
| 138 | The daemon "does not use the system trust store" | On Linux it uses the system roots **and** the directory `docker-certs`, `moby` | "**The Docker daemon reads a per-registry directory** in addition to the system roots. The path must match the registry hostname *and port* exactly:" |
| 146, 153 | Restart the daemon | "You do not need to restart Docker" `distribution` | Delete line 146. Line 153: "- **No restart is needed** for this directory. Restart the daemon only after you change the system trust store." Line 148 stays ("Three details") |
| 151 | "must be named `ca.crt`" | Any `*.crt` file is read as a CA; `*.cert` and `*.key` are the client pair `docker-certs` | "- **The ending decides.** A `*.crt` file is read as a CA. `*.cert` with `*.key` is a client certificate. A CA saved as `ca.pem` or `ca.cert` is not used as one." |
| 155 | The kubelet reads the node's store; restart the kubelet | The container runtime pulls. containerd reads `/etc/containerd/certs.d/<host>/hosts.toml` `containerd` | "For Kubernetes pulling the same registry, this path does not apply. The node's container runtime pulls the image, not Docker. With containerd, put the CA in `/etc/containerd/certs.d/<host>/hosts.toml`, or install it in the node's trust store and restart containerd." Keep the last sentence |

### 7. `docker-build-failed-to-solve-exit-code-1` (EN only)

The title is a real message and stays. "Seventeen rules" on line 151 is right [M].

| Line | Says | True | Ready text |
|---|---|---|---|
| 17, 23, 26, 149 | `apt-get install` ends with exit code 1 | `apt-get` returns **100** on error `apt-get`, as the post's own table says | Use `RUN npm run build` in lines 17, 23 and 26. Line 149: "why *your specific* `npm run build` returned 1 — that depends on your code" |
| 47, 133 | CRLF gives `126` or `exec format error` | The kernel reports a missing file, and `/bin/sh` turns that into **127**, "not found" `execve`, `dash`. `exec format error` means a wrong architecture or no shebang | Row 126: "permissions, or a directory". Row 127: add "or a script with CRLF line endings". Line 133: "a script committed with CRLF line endings fails with a confusing `not found`, because the kernel looks for an interpreter called `/bin/sh\r`." |
| 73–78 | "Every successful step leaves an image behind"; run its ID | That was the old builder. BuildKit prints no image IDs `buildx-debug` | "BuildKit keeps no image for each step, so build up to the line before the failure. Comment out the failing line and everything below it, then:" / `docker build -t debug .` / `docker run --rm -it debug sh` |
| 80 | "Then run the failing command by hand" | Right | Keep |
| 116 | `[[`, arrays and `source` fail on Alpine | Alpine's shell has `[[` and `source` `busybox`. Arrays fail | "A script using arrays, `<( )` or other bash-only syntax will fail even though it is a perfectly good bash script." |

### 8. `ipv6-subnet-calculator-ipcalc-sipcalc` (EN only)

Title and description stay. The maths and our tool's result are right [M].

| Line | Says | True | Ready text |
|---|---|---|---|
| 24, 27 | `sipcalc -v6 -s 64 2001:db8::/48` | `-v` prints the version and `-s` splits IPv4. IPv6 uses `-S` `sipcalc`. sipcalc itself was not run | "Its `-S` flag splits an IPv6 network into equal subnets (`-s` does the same for IPv4)" and `sipcalc -S 64 2001:db8::/48` |
| 48 | RFC 4291 defines SLAAC; the host uses "its interface hardware" | SLAAC is RFC 4862. RFC 8064 recommends stable addresses that do not contain the hardware address `rfc` | "RFC 4291 sets a 64-bit interface identifier, and stateless address autoconfiguration (SLAAC, RFC 4862) depends on it: a host makes the low 64 bits itself, today usually a stable random-looking value (RFC 7217) and not the hardware address, so …" |
| 18 | The other `ipcalc` belongs to "`initscripts`/`NetworkManager` tooling" | It is its own project, a fork of Fedora's tool, with "transparent IPv6 support" `ipcalc` | "Fedora and Red Hat ship a different `ipcalc`, now its own project, which supports IPv6." |

## 3. Posts that need small corrections

### 9. `github-actions-security-misconfigurations`

The known faults are confirmed. Title, description and diagram stay. **Serious: lines 58, 68 and 86.**

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 58 | `run: echo "Building PR: ${{ … }}"` | Not valid YAML: a colon and a space in plain text. PyYAML, our tool and GitHub's parser refuse it [M] | `run: \|` and on the next line, indented: `echo "Building PR: ${{ github.event.pull_request.title }}"`. Parses [M] | 57 |
| 68 | `run: echo "Building PR: $PR_TITLE"` | Same | `run: \|` and `echo "Building PR: $PR_TITLE"`. Parses, and our validator finds nothing [M] | 67 |
| 86 | `a284dc18…` is `# v44.5.7` | That commit is v45.0.5 to v45.0.9. v44.5.7 is `c65cd883420fd2eb864698a825fc4162dd94482c` (`git ls-remote`, 2026-12-26 [M]) | `# v45.0.9` | 85 |
| 89 | "March 2024", "thousands of repos" | 14 to 15 March **2025**, over 23,000 repositories `ghsa` | "the March 2025 `tj-actions/changed-files` compromise (CVE-2025-30066)" | 88 |
| 19 | Checks out "the *target* branch" | The workflow and the default checkout come from the base repository's default branch `gh-prt`. Since 2 December 2026 GitHub blocks this trigger by default in affected public repositories `gh-log-12-02`, and `actions/checkout` refuses a fork's code unless you opt out `gh-log-06-18` | After the first sentence: "GitHub now blocks this trigger by default in affected public repositories, and `actions/checkout` refuses a fork's code unless you set `allow-unsafe-pr-checkout: true`. Private repositories and workflows that opted out are still exposed." And "the *default* branch" for "the *target* branch" | 18 |
| 43 | "checks out PR head" | `pull_request` checks out the merge commit `gh-prt` | `# checks out the PR's merge commit, unprivileged` | 42 |
| 15 | "None of them are caught by `actionlint`'s syntax pass" | actionlint 1.7.12 reports the title injection and none of the other four [M] | "`actionlint` catches one of them, the script injection, and passes the other four. All five are common …" | 14 |
| 146 | `md5sum` | MD5 is not safe against a made-up file `rfc6151` | `echo "<sha256 from the release page>  install.sh" \| sha256sum -c -` | 145 |
| 156 | Tool finds the five mistakes "alongside the ordinary YAML errors" | Right but short | Add: "It also finds wrong keys, runner names, missing action versions, unknown contexts and steps, and time zones that do not exist." | 155 |
| 158 | "this is the step that makes sure" | No check can promise that [O] | "this is the check to run first." | 157 |

### 10. `docker-run-vs-compose`

**Serious: two Compose samples do not start, and line 129 breaks the health check.**

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 34–47, 98–101 | `pgdata` with no top-level entry; no password | Compose: "service \"db\" refers to undefined volume pgdata: invalid compose project" [M]. The postgres image stops without a password `postgres` | Add `volumes:` / `  pgdata:` at the end and `- POSTGRES_PASSWORD=change-me`. The corrected file passes `docker compose config` [M]. Add `-e POSTGRES_PASSWORD=change-me` to the run command too | 36–49, 100–103 |
| 51 | `5432:5432` is read as base 60 | Only when both parts are below 60: `22:22` becomes 1342, `5432:5432` stays text (PyYAML). Compose reads both correctly [M] | "Note the quotes around `"5432:5432"`: older YAML readers turn a pair of small numbers such as `22:22` into a base-60 number, so quoting every port is a safe habit." | 53 |
| 59 | `docker run --rm -it redis:7-alpine redis-cli` | No server runs in that container, so it cannot connect [O, not run] | `docker run --rm -it redis:7-alpine redis-cli -h host.docker.internal` (Docker Desktop) | 61 |
| 129 | `test: "CMD-SHELL redis-cli ping"` | Compose runs the words `CMD-SHELL redis-cli ping` as the command [M] | `test: ["CMD-SHELL", "redis-cli ping"]` [M] | 131 |
| 151 | The tool will not add a top-level `networks:` | It does: `networks: backend: {}` [M]. Compose refuses a file without it [M] | "One thing the table cannot show: a named network or volume also needs a top-level entry, or Compose refuses the file. The converter adds it. If `backend` already exists because you ran `docker network create`, change that entry to `external: true`, or Compose will create a second network." | 153 |
| 195 | "paste a `docker run` command" | Right for one command; `sudo`, `podman` and two commands at once fail (B4) | Add "one" before "`docker run` command" until B4 is repaired | 197 |

### 11. `convert-docker-run-to-compose`

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 92 | Base 60 | As post 10, line 51 | "Quote every port. Older YAML readers turn a pair of small numbers such as `22:22` into a base-60 number, and quotes cost nothing." | 94 |
| 138–140, 214–231 | `networks: - backend` and `pgdata` with no top-level entry | "service \"api\" refers to undefined network backend: invalid compose project" [M] | Add `networks:` / `  backend:` (and `volumes:` / `  pgdata:` in the full file). The network sample passes with it [M] | 140–142, 216–233 |
| 171 | `"CMD-SHELL redis-cli ping"` | As post 10, line 129. Our converter writes the list form [M] | `test: ["CMD-SHELL", "redis-cli ping"]` | 173 |
| 239 | The tool "does **not** synthesize the top-level `volumes:` block"; Compose makes the volume "implicitly" | Both wrong: the tool writes it, Compose refuses the file without it [M] | "The converter keeps the string as written and adds the top-level `volumes:` entry, because Compose refuses a named volume that is not declared:" | 241 |
| 251 | "neither overrides a variable that's already set in the shell … unless you reference it" | Unclear, and it reads the wrong way round. Shell values reach a container only when the file refers to them `compose-env` | "A variable in your shell does not reach the container on its own. It does when you write `KEY` without a value or `${KEY}`." | 253 |
| 255 | There is no run flag for `expose:` | `docker run --expose` exists `docker-run` | "`docker run --expose` is the equivalent of Compose's `expose:` (container-to-container only). `-p` is not." | 257 |

Line 15 ("every mapping here matches what the converter emits") becomes true with these repairs.

### 12. `github-actions-workflow-not-triggering-filters`

**Serious: line 123. The diagram repeats it** ("Over 300 changed files: filtering gives up and the run proceeds").

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 123, 125 | 300 files, then the workflow runs | The limit is 3,000 files. A match beyond it means **no run**. More than 1,000 commits, or a diff that times out, means it always runs `gh-syntax` | "GitHub compares at most 3,000 changed files. If the only match comes after that, the workflow does **not** run. With more than 1,000 commits, or when the diff times out, it always runs." Line 125: "… and these limits mean it's not a hard guarantee on large changes." | 125, 127 |
| 59, 162 | `?` = one character | "Matches zero or one of the preceding character" `gh-syntax` | 59: "`?` (zero or one of the preceding character)". 162: "`?` = zero or one of the preceding" | 61, 164 |
| 96 | `branches: ['**']` "changes nothing" | It stops tag pushes: with only `branches` set, tags do not start the workflow `gh-syntax` | "it isn't. For branches it changes nothing, but it does stop pushes of tags." | 98 |
| 98–108 | Two `on:` keys in one block, "behave identically" | A duplicate key; our validator refuses it [M] | Two separate blocks; comment: "# the same for branches; this one ignores tags" | 100–110 |
| 43 | "# matches release/1.2 ... actually this IS fine" | Draft text | `# fine: matches release/1.2` | 45 |
| 140 | `pull_request_target` reads the **base** branch's file | The **default** branch's file, and blocked by default as in post 9 `gh-prt` | "note that it uses the workflow file from the **default** branch, that GitHub now blocks it by default in affected public repositories, and that it carries real security risk, …" | 142 |
| 168 | "the same glob engine … GitHub uses" | Our simulator reads `?` as one character (section 5, N1) | "and AND-semantics GitHub documents" until N1 is repaired | 170 |

### 13. `validate-gitlab-ci-yml`

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 15, 25, 32, 82 | A broken file burns a CI minute and a runner | GitLab refuses the file and creates no jobs, so no runner starts `gl-debug` | 15: "until you've pushed." 25: `# wait for GitLab to refuse the pipeline...` 32: "a commit you didn't want and a context switch". 82: "These are the ones that make you push only to be told the pipeline never started." | 17, 27, 34, 84 |
| 69 | "the first value is silently lost" | Our tool reports the duplicate key as an error [M] | `# duplicate key — one value is lost, and the validator reports it` | 71 |
| 86 | "job config should implement a script: or a trigger: keyword" | Now: "config should implement the script:, run:, or trigger: keyword" `gl-jobs` | Use the new message | 88 |
| 97, 145 | Five stages are always there | With your own `stages:` only `.pre` and `.post` are added. The five are the default without one `gl-yaml` | 97: "If a job's `stage:` isn't in your `stages:` list (`.pre` and `.post` are always allowed), …" 145: "your declared `stages:` list, or the five defaults if you have none" | 99, 147 |
| 111 | "in the same file" | Or in a file from `include:` `gl-yaml` | "… in the same file, or in one it includes." | 113 |
| 124 | A mapping under `rules:` "silently changes when a job runs" | GitLab refuses it: rules must be a list `gl-yaml` | "a bare mapping is a common mistake, and GitLab rejects it." | 126 |
| 139 | CI Lint only in the editor | There is also `glab ci lint` `glab` | Add: "From a terminal, `glab ci lint` runs the same check, and it needs a project too." | 141 |
| 149 | "catches the entire class of mistakes" | `retry: 5`, `parallel: 500` and `stagee:` pass (B3 [M]) | "It catches the most common mistakes that fail a pipeline before any job runs." | 151 |
| 157–168 | Hook with `yaml.safe_load` | It stops on GitLab's own `!reference` tag [M] and reads the file on disk, not the staged one [O] | Add under the block: "This simple hook rejects files that use `!reference`. If yours does, call `glab ci lint` instead." | 159–170 |

### 14. `common-gitlab-ci-mistakes`

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 30 | "one of the five implicit stages GitLab always provides" | As post 13, line 97 | "… in your top-level `stages:` list. Only `.pre` and `.post` are always available. `build`, `test` and `deploy` are the default when you write no list." | 32 |
| 57 | The old message | As post 13, line 86 | The new message | 59 |
| 102 | `dependencies` on a missing job "fails at runtime" | GitLab refuses the file `gl-proc`. Our tool also reports it [M] | "… or GitLab rejects the file." | 104 |
| 119 | `only`/`except` "no longer actively developed" | The docs now list them as deprecated `gl-dep` | "still work, but GitLab has deprecated them" | 121 |
| 178 | A template without the dot triggers the no-script error | Only if it has no script. With a script it runs as a real job `gl-yaml` | "GitLab treats it as a real job. If it has a script, it runs in every pipeline; if not, you get the no-script error from mistake two." | 180 |
| 222 | What the tool checks | The list is right [M]; it does not check values such as `retry: 5` (B3) | Keep. Extend after B3 is repaired | 224 |

Line 149: `golang:1.22` is an old image; optional.

### 15. `debug-alertmanager-routing`

All 20 route samples load and the 11 routing claims are right with amtool 0.35.1 [M].

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 98 | An invalid matcher means "the route is skipped" | Alertmanager refuses the whole file: "matcher value contains unescaped double quote" [M] | "Get the quoting wrong, such as an open quote, and Alertmanager refuses the whole file. `amtool check-config` shows the error before you reload." | 100 |
| 135 | `severity=~".*"` needs a `severity` label | It also matches an alert without the label `am-conf` | "matches **every** alert, even one without a `severity` label, because a missing label counts as an empty string." | 137 |
| 233 | "against the alerts labels" | Apostrophe | "against the alert's labels" (English only; changes the anchor only if it is linked, and nothing links to it) | — |
| 259 | "reproduces the semantics exactly" | It does not warn about a receiver that is not defined and ignores mute times (B8 [M]) | "It follows the same rules: …" and add "It does not check that the receiver exists, and it ignores mute times." | 261 |

### 16. `debug-prometheus-relabeling`

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 21, 138 | A dropped target cannot be seen; remove the rules and reload | `/api/v1/targets?state=dropped` lists dropped targets with `discoveredLabels` `prom-api` | 21: keep, and end with "You can still ask the API for it, as shown below." 138: "Prometheus keeps the labels from before relabeling, the `__meta_*` set, for active **and** dropped targets. You do not have to change the rules:" | 22, 139 |
| 149–154 | Read `/service-discovery` with curl | That address returns the web page, not the labels `prom-api` | "For a target that was dropped entirely, ask for the dropped ones:" / `curl -s 'localhost:9090/api/v1/targets?state=dropped' \| jq '.data.droppedTargets[].discoveredLabels'` and "The same list is on the **Service Discovery** page of the web UI." | 150–155 |
| 130 | An empty `__address__` "doesn't throw" | Prometheus logs "Creating target failed" and makes no target `prom-src` | "because an empty `instance` doesn't throw: the target just collides with another. An empty `__address__` is different: Prometheus logs \"Creating target failed\" and scrapes nothing." | 131 |

### 17. `cron-expressions-explained`

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 61 | "60× the load", "two characters wide" | Every minute is 15 times every 15 minutes, and `/15` has three characters [M] | "15× the load. What separates a tidy schedule from an accidental denial-of-service is three characters wide." | 60 |
| 91 | A 02:30 job runs "zero times" in spring and "twice" in autumn | Depends on the program. Debian's cron runs a skipped job soon after the change and does not repeat one `cron8`. In the US the repeated hour is 01:00 to 02:00 | "A 02:30 job can be skipped on the spring night, and a job in the repeated hour can run twice. Some versions, such as Debian's, correct for this; many do not." | 90 |
| 101 | "the next ten times" | The tool shows five at first [M] | "here are the next times it fires" | 100 |

### 18. `cron-to-systemd-timers`

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 98–106 | Output with "(next 3)" | The program prints "Iteration #2:" `systemd-src` | Use `systemd-analyze calendar --iterations=3 'Mon..Fri *-*-* 09:00:00'` and paste real output from a Linux machine. I have none, so **do not write it by hand** | 96–104 |
| 182 | "paste a crontab line" | Right for one line; two lines become one (B7) | Keep "a"; add "one line at a time" until B7 is repaired | 180 |

### 19. `logql-vs-promql`

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 51 | `quantile` is the same in both | LogQL has no `quantile` aggregation: logcli says syntax error [M]; list in `loki-metric` | Take `quantile` out of the list and add: "(PromQL's `quantile` has no LogQL twin; use `quantile_over_time` on an unwrapped value.)" | 49 |
| 69, 92, 111 | LogQL has no counter resets at all | `rate_counter(… \| unwrap x [5m])` treats values as a counter `loki-metric` | 69, at the end: "If a log line carries a counter value, `rate_counter` over `\| unwrap` is the exception." 111: take out nothing, `resets()` itself has no LogQL form | 67, 90, 109 |
| 117 | The tool gives notes on what did not map | Right, but an error ratio becomes A/A (B6 [M]) | Keep; repair the tool | 113 |

### 20. `reading-promql`

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 116 | `rate(...)[5m]) > 0` | A bracket too many. promtool refuses it [M]. With `bool` a comparison does return 0 or 1 `prom-ops` | "`rate(...[5m]) > 0` doesn't return booleans (unless you write `> bool 0`) — it *drops* …" | 115 |
| 115 | `histogram_quantile` needs `le` | Only for classic histograms; native ones have no `le` `prom-fn` | "`histogram_quantile` over a classic histogram needs the `le` label intact, …" | 114 |

### 21. `regex-for-log-lines`

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 88, 92 | `(?i)`, `(?im)` | JavaScript and our own tester refuse them: "JavaScript has no inline (?im) flags" [M] | After the block on line 92: "JavaScript does not accept `(?im)` at the start. In JavaScript and in our tester, leave it out and switch on the `i` and `m` flags." | 87, 91 |

### 22. `prometheus-relabel-configs-explained`

All samples pass promtool 3.17.0 [M].

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 92 | "When tmp_instance is empty, this DELETES the instance label" | The regex does not match, so nothing happens, as line 99 says [M] | `# When tmp_instance is empty, (.+) does not match and instance stays.` | 94 |
| 249 | "exactly which two or three" of four | A guessed figure | "you'll see exactly which ones land on shard `0` and survive" | 251 |

### 23. `how-alertmanager-routing-works`

| Line | Says | True | Ready text | tr |
|---|---|---|---|---|
| 69 | `match:` and `match_re:` are "older forms" | The docs mark them deprecated `am-conf`; they still load [M] | Add: "Alertmanager marks both as deprecated, so write new routes with `matchers:`." | 71 |
| 42 | "regardless of its own matchers" | The root may not have any: "root route must not have any matchers" (amtool [M]) | "it is entered for **every** alert and may not have matchers of its own." | 44 |

### 24. `test-github-actions-locally` (EN only)

Title length: `search.md` T2. Its proposal to use `seoTitle` **does not work for posts**: that field belongs to guides and cheat sheets, and the blog schema does not have it (`src/content.config.ts:13–41`).

| Line | Says | True | Ready text |
|---|---|---|---|
| 60 | "Only Large (over 18GB)" | act 0.2.99 asks for more: "ca. 17GB download + 53.1GB storage, you will need 75GB of free disk space" `act` | "Only Large (about 17GB to download and 53GB on disk) comes close …" |
| 141 | Validator: "YAML errors plus security checks" | It now finds much more | "… for YAML errors, wrong keys and names, missing versions and security mistakes, in the browser." |

## 4. Posts that are right

| Post | What I checked |
|---|---|
| `grafana-datasource-was-not-found` | All jq filters give the printed output, before and after [M]. The Grafana source for 13.4.1 is unchanged, `grafana-10786` is still open. Optional: lines 76 and 78 may name 13.4.1; two Grafana links redirect |
| `env-example-drift` | Every sample gives the stated missing and unused keys in our tool [M] |
| `private-ip-address-ranges-rfc-1918`, `how-to-read-cidr-notation` | All figures computed again, Python samples run [M] |
| `base64-is-not-encryption`, `jwt-io-alternative` | Every shell sample run; output matches [M]. The privacy sentence matches `public/_headers` |
| `terraform-forces-replacement` | Both jq filters run, the guard exits with 1 as stated [M]. `tf-36097` is closed, as stated |
| `unable-to-get-local-issuer-certificate` | `openssl` against `incomplete-chain.badssl.com` prints 20, 21 and code 21 as shown [M] |
| `learn-devops-in-90-days` | 90 live days, 10 missions, 78.8 hours ("roughly 80"), 349 interview questions by Day 85 ("more than 300") [M]. EKS at $0.10 an hour is about $73 a month `eks` |
| `chmod-command-linux`, `chown-command-linux` | Read against the manual; not run, no Linux machine |
| `kubernetes-service-has-no-endpoints` | Read; the `kubectl` output was not run, no cluster |

## 5. Faults in our tools found on the way

B3 to B8 are confirmed where a post depends on them. These four are not in `site-audit.md` or `tools-ci-linux.md`. All are in the expression tester, for Rohan Deshmukh.

| No. | Input | What happens [M] | What should happen | Cause | Severity | Size |
|---|---|---|---|---|---|---|
| N1 | Trigger filter `*.ya?ml` with the file `foo.yml` | No match | Match: `?` is "zero or one of the preceding character" `gh-syntax` | `src/lib/github-actions-expression-tester/glob.ts:45` | High: a wrong "SKIPPED" | S |
| N2 | `github.ref == 'refs/heads/main'` with the job status set to failure | "would RUN the step" | Skipped: `success()` applies by default `gh-expr` | `engine.ts:51` in the same folder; no rule for it | High: a wrong result | S |
| N3 | `"${{ false }}"` pasted with its YAML quotes | "ALWAYS true" | `false`. Remove a pair of outer quotes first | `if-footgun.ts:48` | Medium | S |
| N4 | The tool page's FAQ on `success()` | States the false rule, in five languages | See post 1 | `src/data/tool-faqs/en.ts:264`, others `:258` | High | S |

## 6. Order of repair

Each correction goes into all existing languages in the same change, with one `updatedDate` for all of them.

1. `github-actions-if-condition-always-true`, together with N4 and N2.
2. `github-actions-cron-timezone-utc`, with the decision on its description and the three cron sentences in `tools-ci-linux.md`.
3. `github-actions-security-misconfigurations`.
4. `unifying-cve-ignore-files`, with its diagram.
5. `kubernetes-oomkilled-exit-code-137`.
6. `docker-run-vs-compose` and `convert-docker-run-to-compose`, in one go.
7. `unit-testing-loki-alert-rules`, with its diagram.
8. `x509-certificate-signed-by-unknown-authority`, then `docker-build-failed-to-solve-exit-code-1`.
9. `github-actions-workflow-not-triggering-filters`, with its diagram and N1.
10. `ipv6-subnet-calculator-ipcalc-sipcalc` and the other small ones.

**Decisions for Daniel Brooks:** (a) the false description of the cron time-zone post; (b) the three new diagrams.

## 7. Sources

Read 2027-01-01 unless a date is given.

| Key | Source |
|---|---|
| `gh-events`, `gh-syntax`, `gh-expr` | https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows · …/workflow-syntax · …/expressions |
| `gh-prt` | https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target |
| `gh-log-03-26`, `gh-log-06-18`, `gh-log-12-02` | https://github.blog/changelog/2026-03-26-github-actions-late-march-2026-updates · https://github.blog/changelog/2026-06-18-safer-pull_request_target-defaults-for-github-actions-checkout · https://github.blog/changelog/2026-12-02-github-actions-will-block-pull-request-target-by-default-in-affected-public-repo/ |
| `gh-1173` | https://github.com/actions/runner/issues/1173 |
| `ghsa` | https://github.com/advisories/GHSA-mrrh-fwg8-r2c3 |
| `node-cron` | https://github.com/node-cron/node-cron |
| `act` | https://github.com/nektos/act/blob/v0.2.99/cmd/root.go#L756 |
| `trivy`, `grype`, `snyk` | https://github.com/aquasecurity/trivy/blob/v0.77.0/docs/guide/configuration/filtering.md · https://github.com/anchore/grype/blob/v0.124.0/grype/match/ignore.go · https://docs.snyk.io/developer-tools/snyk-cli/commands/ignore |
| `k8s-qos`, `k8s-evict` | https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/ · https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/ |
| `npd`, `kubelet-oom` | https://github.com/kubernetes/node-problem-detector/blob/master/config/kernel-monitor.json · https://github.com/kubernetes/kubernetes/blob/v1.38.0/pkg/kubelet/oom/oom_watcher_linux.go |
| `go-gc` | https://go.dev/doc/gc-guide |
| `loki-7655`, `loki-16659`, `loki-metric` | https://github.com/grafana/loki/issues/7655 · https://github.com/grafana/loki/issues/16659 · https://grafana.com/docs/loki/latest/query/metric_queries/ |
| `alpine`, `debian-slim`, `distroless` | https://github.com/docker-library/repo-info/blob/master/repos/alpine/local/latest.md · https://github.com/docker-library/repo-info/blob/master/repos/debian/local/stable-slim.md · https://github.com/GoogleContainerTools/distroless/blob/main/base/README.md |
| `docker-certs`, `moby`, `distribution`, `containerd` | https://docs.docker.com/engine/security/certificates/ · https://github.com/moby/moby/blob/master/daemon/pkg/registry/registry.go · https://distribution.github.io/distribution/about/insecure/ · https://github.com/containerd/containerd/blob/main/docs/hosts.md |
| `apt-get`, `execve`, `dash`, `busybox` | https://manpages.debian.org/testing/apt/apt-get.8.en.html · https://man7.org/linux/man-pages/man2/execve.2.html · https://sources.debian.org/src/dash/0.5.12-12/src/exec.c/ (lines 132–143) · https://github.com/mirror/busybox/blob/master/shell/ash.c |
| `buildx-debug`, `docker-run`, `compose-env`, `postgres` | https://github.com/docker/buildx/blob/master/docs/debugging.md · https://docs.docker.com/reference/cli/docker/container/run/ · https://docs.docker.com/compose/how-tos/environment-variables/envvars-precedence/ · https://hub.docker.com/_/postgres |
| `sipcalc`, `ipcalc`, `rfc` | https://manpages.debian.org/testing/sipcalc/sipcalc.1.en.html · https://gitlab.com/ipcalc/ipcalc · https://www.rfc-editor.org/rfc/rfc4862, /rfc7217, /rfc8064 |
| `gl-yaml`, `gl-dep`, `gl-debug` | https://docs.gitlab.com/ci/yaml/ · https://docs.gitlab.com/ci/yaml/deprecated_keywords/ · https://docs.gitlab.com/ci/debugging/ |
| `gl-jobs`, `gl-proc`, `glab` | https://gitlab.com/gitlab-org/gitlab/-/blob/master/lib/gitlab/ci/config/entry/jobs.rb · https://gitlab.com/gitlab-org/gitlab/-/blob/master/lib/gitlab/ci/yaml_processor.rb · https://docs.gitlab.com/cli/ci/lint/ |
| `am-conf` | https://prometheus.io/docs/alerting/latest/configuration/ |
| `prom-api`, `prom-src`, `prom-ops`, `prom-fn` | https://github.com/prometheus/prometheus/blob/v3.17.0/docs/querying/api.md · https://github.com/prometheus/prometheus/blob/v3.17.0/scrape/scrape.go · https://prometheus.io/docs/prometheus/latest/querying/operators/ · https://prometheus.io/docs/prometheus/latest/querying/functions/ |
| `cron8`, `systemd-src`, `systemd-time` | https://manpages.debian.org/testing/cron/cron.8.en.html · https://github.com/systemd/systemd/blob/main/src/analyze/analyze-calendar.c · https://man7.org/linux/man-pages/man7/systemd.time.7.html |
| `grafana-10786`, `tf-36097`, `eks` | https://github.com/grafana/grafana/issues/10786 · https://github.com/hashicorp/terraform/issues/36097 · https://aws.amazon.com/eks/pricing/ |
| `rfc6151` | https://www.rfc-editor.org/rfc/rfc6151 |

## 8. How it was checked, and what was not

- **Samples:** all 284 code blocks were extracted. YAML, JSON and TOML were parsed, shell blocks passed `bash -n`. Compose files went through Docker Compose, routes through amtool 0.35.1, relabel rules and PromQL through promtool 3.17.0, LogQL through logcli 3.7.11, and the rest through our own engines and jq.
- **Links:** all 34 outside links answer with 200; four redirect. All internal links, anchors and pictures exist in `dist/`.
- **Not run:** Dockerfile builds, containers, `act`, `kubectl`, systemd, chmod and chown on a real system, a workflow on GitHub, and sipcalc. There was no Docker engine, cluster or Linux machine.
- **Not checked:** the crontab.guru remark, and the language quality of the translations. I confirmed only that the same fault stands on the line given.

## 9. The blog's format, for the three new posts

**Front matter** (`src/content.config.ts:11–41`): `title` and `description` (no limit is enforced; aim for 60 and 160 characters), `pubDate` (different from every other English post, not in the future), optional `updatedDate`, `tags`, `relatedTool: {name, href}` (a live tool, `href` **without** a final slash), optional `kind: incident | note | guide`. `author` defaults to OpsCanopy. There is no `seoTitle`.

**Order**
1. Cover: `![a sentence that describes the picture](/blog/<slug>-hero.svg)`. It must be the first image.
2. Comments right under it: `<!-- keywords: primary: … | secondaries: … | source: … (date) -->` and, in the newest posts, `<!-- insight: the one fact other pages miss … | serp-checked: date -->`. Write only figures that are in our keyword files.
3. Opening: a situation the reader is in, with the exact error text.
4. `> **TL;DR**` with three or four points. Seven of the newer posts have it.
5. H2 headings, in the newest posts as questions. Under each, the answer first, then a sample marked `# BAD` / `# FIXED`, or "Tell / Fix / Verify".
6. Tables, callouts (`> **Tip:**`, `Warning`, `Important`, `Gotcha`, `Key`, `In practice`) and a diagram if it explains something.
7. A short checklist, then the tool, then often a question to the reader. **No FAQ:** no post has one.

**Tone and length:** "you", short sentences, exact messages and version numbers, and a source link next to each claim. Posts have 969 to 2,406 words; the newest 1,300 to 2,400.

**Tools:** one link in a sentence where the reader needs it, one at the end, both **with** a final slash. Say what the tool does not do. Older posts end with `[Try the X →](/slug/)`; a full sentence is better.

**Pictures:** add an icon to `scripts/blog-hero-icons.mjs` and run `npm run gen:heroes` (Daniel Okafor owns both). Diagrams: edit `scripts/diagram-src/<slug>-diagram.svg` with live text, then `node scripts/replate-diagrams.mjs`.

**Tests that watch posts** (`src/lib/`)

| Test | Fails when |
|---|---|
| `blog-cover.test.ts` | the cover does not match the title, or differs from a fresh render |
| `blog-diagram.test.ts` | a diagram has live text, a wrong colour, or differs from its source |
| `blog-dates.test.ts` | two English posts share a date, a date is in the future, `updatedDate` is before `pubDate`, or a translation has other dates |
| `blog-kind.test.ts` | an incident post (slug with `debug-`, `exit-code`, `not-found`, `unable-to` …) is missing at the **end** of the list in `blog-kind.ts` |
| `blog-relatedtool.test.ts` | `relatedTool.href` is not a live tool |
| `rehype-blog-thumb.test.ts` | the first image is not the post's own cover |

`rehype-code-header.test.ts` and `figcap.test.ts` watch the code headers and captions. After writing, run these tests and `npm run check`.
