# Spec: the build of January 2027

Rohan Deshmukh (Tech Lead), 2027-01-01, corrected after the first build wave. Branch `growth/2027-01`.

Where this file and the section "Decisions after the first build wave" of [decisions.md](decisions.md) still differ, that section counts.

- **What is built:** 64 repairs, five more additions and 25 points on the site. Each has an owner, files, input, expected result and source, here or behind a link.
- **Order:** three waves. Foundations first, then behaviour, then texts.
- **My own cases** in section 2 were run as a prototype in a copy of `src/` outside the repository [M]. The messages are what it prints, except the example address in note 1 of 2.5, which I changed afterwards.
- **Real programs asked:** Terraform 1.17.3 (163 generated lines, no difference), amtool 0.35.1 and jq 1.8.2 [M].
- **Owners:** section 5.2. No file has two owners.
- **Addresses, titles and redirects stay.** Two posts get a new description, three tag pages may now be found by search engines, and twenty addresses are new (section 6).
- **Package 0** comes first. Daniel Brooks gives the details to each owner in person.

**[M]** measured here, **[E]** estimate, **[O]** opinion or my decision.

Linked files: [brief](brief.md) · [decisions](decisions.md) · [rules](rules.md) · [Tunde's spec](spec-pipelines-renewal.md) (package 4, umask, renewal check) · [Oleksandr's spec](spec-containers-names.md) (packages 2 and 3, Kubernetes Secret, client messages) · [repairs.md](../../research/2027-01/repairs.md)

---

## 1. Index

**Where the cases stand**, short names used below:

| Short name | File and place | Columns used |
|---|---|---|
| OBS | [tools-observability.md, test cases](../../research/2027-01/tools-observability.md#test-cases-for-the-small-findings) | Input, today, expected. The source is in the row with the same number further up |
| CON | [tools-containers-ai.md, test cases](../../research/2027-01/tools-containers-ai.md#test-cases-for-the-clear-and-small-repairs) | The same |
| CI | [tools-ci-linux.md, test cases](../../research/2027-01/tools-ci-linux.md#test-cases-for-the-27-clear-and-small-repairs) | The same |
| NET | [tools-network-security.md, ready tests](../../research/2027-01/tools-network-security.md#ready-tests) | Finished test code |
| TB | [spec-pipelines-renewal.md](spec-pipelines-renewal.md) | Case tables and texts |
| OK | [spec-containers-names.md](spec-containers-names.md) | Case tables and texts. It adds to CON and OBS, and wins where the two differ |
| Here | Section 2 of this file | |

"Ready" means that the test case exists in the research: 50 of the 64, which are 49 of the first 60 and JWT-1. Fourteen had none and are written now: LP2, Dec B6, Dec B8, AM3, DR2, DR8, EX1, Dec B11, blog N1, blog N2, blog N4 and ranks 7, 11 and 12.

### Package 0: robustness

| No. | Tool | Owner | Files | Case |
|---|---|---|---|---|
| Package 0 | Several | The owner of each folder; `src/lib/regex-safety.ts` Rohan Deshmukh | That folder, and `src/lib/regex-safety.ts` | From Daniel Brooks, in person. Each gets a test that fails first |

### Package 1: rules and alerts. Owner: Sofia Lindqvist

| No. | Tool | Files | Case |
|---|---|---|---|
| LK1 | Loki rule tester | `src/lib/alertlint/` | Ready, OBS |
| LK2 | Loki rule tester | `src/lib/alertlint/` | Ready, OBS |
| LK3 | Loki rule tester | `src/lib/alertlint/` | Ready, OBS |
| LP1 | LogQL helper | `src/lib/logql-promql/` | Ready, OBS. Use the error text of 2.2 for a second query |
| LP9 | LogQL helper | `src/lib/logql-promql/` | Ready, OBS; exact text in 2.2 |
| Dec B6 | LogQL helper | `src/lib/logql-promql/` | Here, 2.2 |
| LP2 | LogQL helper | `src/lib/logql-promql/` | Here, 2.1 |
| PQ1 | PromQL explainer | `src/lib/promql-explainer/` | Ready, OBS |
| PQ2 | PromQL explainer | `src/lib/promql-explainer/` | Ready, OBS |
| PQ5 | PromQL explainer | `src/lib/promql-explainer/` | Ready, OBS |
| PQ6 | PromQL explainer | `src/lib/promql-explainer/` | Ready, OBS |
| PQ8 | PromQL explainer | `src/lib/promql-explainer/` | Ready, OBS |
| RL1 | Relabel tester | `src/lib/prometheus-relabel-tester/` | Ready, OBS |
| RL2 | Relabel tester | `src/lib/prometheus-relabel-tester/` | Ready, OBS |
| Dec B8 | Alertmanager tester | `src/lib/alertmanager-route-tester/` | Here, 2.3 |
| AM1 | Alertmanager tester | `src/lib/alertmanager-route-tester/` | Ready, OBS |
| AM2 | Alertmanager tester | `src/lib/alertmanager-route-tester/` | Ready, OBS |
| AM3 | Alertmanager tester | `src/lib/alertmanager-route-tester/` | Here, 2.3 |
| AM4 | Alertmanager tester | `src/lib/alertmanager-route-tester/` | Ready, OBS |

### Package 2: files and data. Owner: Oleksandr Kovalenko

| No. | Tool | Files | Case |
|---|---|---|---|
| GR1 | Grafana validator | `src/lib/grafana-dashboard-validator/` | Ready, OBS; OK |
| GR2 | Grafana validator | `src/lib/grafana-dashboard-validator/` | Ready, OBS; OK. No new rule id, so the FAQ keeps "23 rules" |
| JY1 | JSON/YAML converter | `src/lib/json-yaml-converter/` | Ready, OBS; OK |
| JY2 | JSON/YAML converter | `src/lib/json-yaml-converter/` | Ready, OBS; OK |
| TS1 | Timestamp converter | `src/lib/timestamp-converter/` | Ready, OBS; OK |
| TF1 | Terraform summarizer | `src/lib/terraform-plan-summarizer/` | Ready, CON; OK |

### Package 3: containers. Owner: Oleksandr Kovalenko

| No. | Tool | Files | Case |
|---|---|---|---|
| DR2 | docker run converter | `src/lib/docker-run-to-compose/` | OK |
| DR3 | docker run converter | `src/lib/docker-run-to-compose/` | Ready, CON; OK |
| DR4 | docker run converter | `src/lib/docker-run-to-compose/` | Ready, CON; OK |
| DR6 | docker run converter | `src/lib/docker-run-to-compose/` | Ready, CON; OK |
| DR7 | docker run converter | `src/lib/docker-run-to-compose/` | Ready, CON; OK |
| DR8 | docker run converter | `src/lib/docker-run-to-compose/` | OK |
| DR9 | docker run converter | `src/lib/docker-run-to-compose/` | Ready, CON; OK |
| DL1 | Dockerfile linter | `src/lib/dockerfile-linter/` | Ready, CON; OK |
| KR1 | Kubernetes resources | `src/lib/k8s-resources/` | Ready, CON; OK |
| CV1 | CVE converter | `src/lib/cve-ignore/` | Ready, CON; OK |
| CV2 | CVE converter | `src/lib/cve-ignore/` | Ready, CON; OK |
| CV3 | CVE converter | `src/lib/cve-ignore/` | Ready, CON; OK |

### Package 4: pipelines and Linux. Owner: Tunde Bakare, except the last two rows

| No. | Tool | Files | Case |
|---|---|---|---|
| CS1 | Cron to systemd | `src/lib/cron-systemd/` | Ready, CI (T6). Together with SU1 |
| CS2 | Cron to systemd | `src/lib/cron-systemd/` | Ready, CI (T7) |
| CS3 | Cron to systemd | `src/lib/cron-systemd/` | Ready, CI (T8) |
| SU1 | systemd validator | `src/lib/systemd-lint/` | Ready, CI (T12) |
| SU2 | systemd validator | `src/lib/systemd-lint/` | Ready, CI (T13) |
| SU4 | systemd validator | `src/lib/systemd-lint/` | Ready, CI (T14); exact text in TB |
| GL1 | GitLab validator | `src/lib/gitlab-ci-validator/` | Ready, CI (T20) |
| GL2 | GitLab validator | `src/lib/gitlab-ci-validator/` | Ready, CI (T21) |
| EX1 | Expression tester | `src/lib/github-actions-expression-tester/` | TB. Together with Dec B11 |
| Dec B11 | Expression tester | `src/lib/github-actions-expression-tester/` | TB |
| EX3 | Expression tester | `src/lib/github-actions-expression-tester/` | Ready, CI (T19) |
| blog N1 | Expression tester | `src/lib/github-actions-expression-tester/` | TB |
| blog N2 | Expression tester | `src/lib/github-actions-expression-tester/` | TB |
| blog N4 | Expression tester, FAQ. **Owner: Julien Moreau** | `src/data/tool-faqs/` | TB. After blog N2 |
| Rank 12 | Actions validator. **Owner: Rohan Deshmukh**, four languages Julien Moreau | `src/lib/gha-validator/` | Here, 2.7 |

### Package 5: network and security. Owner: Soo-ah Han

| No. | Tool | Files | Case |
|---|---|---|---|
| SHARED-1 | Subnet calculator, CIDR checker | `src/lib/ip-core.ts` (**Rohan Deshmukh**, package 5a), then `src/lib/subnet-calculator/`, `src/lib/cidr-checker/` | Ready, NET |
| SHARED-2 | The same, IP converter | `src/lib/ip-core.ts` (**Rohan Deshmukh**, package 5a), then `src/lib/ip-converter/` | Ready, NET |
| SHARED-3 | The same three | `src/lib/subnet-calculator/`, `src/lib/cidr-checker/`, `src/lib/ip-converter/` | Ready, NET |
| CIDR-1 | CIDR checker | `src/lib/cidr-checker/` | Ready, NET. One line reader with SPLIT-1, in the new file `src/lib/ip-lines.ts` |
| SPLIT-1 | Subnet splitter | `src/lib/subnet-splitter/` | Ready, NET |
| URL-2 | URL encoder | `src/lib/url-codec/` | Ready, NET |
| IAM-1 | AWS policy generator | `src/lib/aws-iam-policy-generator/` | Ready, NET |
| IAM-6 | AWS policy generator | `src/lib/aws-iam-policy-generator/`, `src/components/AwsIamPolicyGeneratorPlayground.astro` | Ready, NET |
| JWT-1 | JWT decoder | `src/lib/jwt-decoder/` | Ready, NET; all texts here, 2.4 |
| Rank 7 | Subnet calculator | `src/lib/subnet-calculator/`, `src/components/SubnetCalculatorPlayground.astro` | Here, 2.5 |
| Rank 11 | Subnet splitter | `src/lib/subnet-splitter/`, `src/components/SubnetSplitterPlayground.astro` | Here, 2.6 |

### Package 6: snapshots. Owner: Rohan Deshmukh

| No. | Tool | Files | Case |
|---|---|---|---|
| ALL1 | 41 tools | `src/lib/tool-state/`, `src/components/playground/SnapshotBar.astro` | Ready, OBS; exact texts in section 4, points 1 and 13 |

### Additions of section 5 of the brief

| No. | Addition | Owner | Files | Case |
|---|---|---|---|---|
| Rank 12 | Retired runner names | As above (one of the 64) | `src/lib/gha-validator/` | Here, 2.7 |
| Rank 14 | Renewal check | Engine Soo-ah Han, page Mia Torres | New: `src/lib/cert-chain/renewal.ts`, `src/lib/cert-chain/renewal-render.ts`, `src/lib/cert-chain/renewal-examples.ts`. Page: `src/components/CertificateDecoderPlayground.astro` | TB, section 3 |
| Rank 16 | umask | Tunde Bakare | `src/lib/chmod-calculator/`, `src/components/ChmodCalculatorPlayground.astro` | TB, section 2 |
| Rank 17 | Client messages | Engine Soo-ah Han, page Mia Torres | New files in `src/lib/cert-chain/`, named in OK. Page: `src/components/CertificateDecoderPlayground.astro` | OK |
| Rank 20 | Kubernetes Secret | Oleksandr Kovalenko | `src/lib/base64-codec/`, `src/components/Base64Playground.astro` | OK |
| Rank 8 | 20 phrases | Page text Lena Park, FAQ and translations Julien Moreau | Section 4, "Rank 8" | Section 4, "Rank 8" |

Ranks 18 and 19 start only when everything here is finished and checked. They need a spec of their own.

---

## 2. My cases

### 2.1 LP2: `count_over_time` becomes `increase`

File `src/lib/logql-promql/engine.ts:184`. Direction LogQL → PromQL only. PromQL `count_over_time` → LogQL stays as it is.

| Input | Expected output |
|---|---|
| `count_over_time({app="x"}[5m])` | `increase({app="x"}[5m])` |
| `count_over_time({job="sshd"}[1h] offset 1d)` | `increase({job="sshd"}[1h] offset 1d)` |
| `sum by(level) (count_over_time({job="ingress"} \| logfmt [1m]))` | `sum by(level)(increase({job="ingress"}[1m]))` |
| `sum(count_over_time({app="x"} \|= "error" [5m])) > 10` | `sum(increase({app="x"}[5m])) > 10` |

- **First note in every case:** `count_over_time counts log lines. Prometheus keeps such a count in a counter, so it became increase(), which estimates how much the counter grew and can give a fraction. PromQL has a count_over_time too, but it counts scrapes, not events.` All other notes stay.
- **Source:** promtool 3.17.0 [M]: a counter that grows by 10 every 15 s gives 20 with `count_over_time` and 200 with `increase` over 5 minutes (OBS, row LP2). [Prometheus, `increase()`](https://prometheus.io/docs/prometheus/latest/querying/functions/#increase).
- **Page text with it:** section 4, "Sentences on tool pages".

### 2.2 Dec B6 and LP9: two queries in one line

File `src/lib/logql-promql/engine.ts`, where the rest behind the aggregation is added back (`convert`, near line 655). Both directions.

**Rule:** the rest may hold operators, numbers, brackets, `bool`, `inf` and `nan`. Anything else with a letter or a `{` is a second query, and the result is an error without output.

| Direction | Input | Expected |
|---|---|---|
| LogQL → PromQL | `sum(rate({app="a"} \|= "error" [5m])) / sum(rate({app="a"}[5m]))` | Error, text A with `/`, then text B |
| LogQL → PromQL | `sum(rate({app="a"}[5m])) / sum(rate({app="b"}[5m]))` | Error, text A with `/` |
| LogQL → PromQL | `sum(rate({app="a"}[5m])) and sum(rate({app="b"}[5m]))` | Error, text A with `and` |
| PromQL → LogQL | `sum(a{x="1"}) / sum(b{x="1"})` (LP9) | Error, text A with `/` |
| PromQL → LogQL | `sum(rate(a{x="1"}[5m])) / on(x) group_left sum(rate(b{x="1"}[5m]))` | Error, text A with `/` |
| LogQL → PromQL | `sum(rate({app="a"}[5m])) * 60 > 5` | `sum(rate({app="a"}[5m])) * 60 > 5`, as today |
| LogQL → PromQL | `sum(rate({app="a"}[5m])) > bool 0.5` | Unchanged, as today |
| LogQL → PromQL | `sum(rate({app="a"}[5m])) / (1024 * 1024)` | Unchanged, as today |

- **Text A:** `This is a calculation with two queries, and only one can be converted at a time. Convert each side of “/” on its own, then join the results with “/” again.` The sign is the operator of the input.
- **Text B**, only for LogQL → PromQL and only when the input has a line filter or a parser: ` Mind the line filter or parser: PromQL has none. Without it both sides of an error ratio are the same query, and the result is always 1. Each side needs its own metric.`
- **Today [M]:** the first row gives `sum(rate({app="a"}[5m])) / sum(rate({app="a"}[5m]))`, which is always 1.
- **Source:** PromQL has no line filter ([Prometheus, query basics](https://prometheus.io/docs/prometheus/latest/querying/basics/); [Loki, log pipeline](https://grafana.com/docs/loki/latest/query/log_queries/)).
- **Without an aggregation** in front, LP1 splits the line. A second query there gets the same text A.

### 2.3 Dec B8 and AM3: receivers and time intervals that do not exist

File `src/lib/alertmanager-route-tester/engine.ts`, step 2b. Every text stands behind the sentence that exists today: `Alertmanager would refuse to load this config: `.

Base for the table: `route: {receiver: default}` and `receivers: [{name: default}]`. Alert labels: `team=a`.

| Case | Change to the base | amtool 0.35.1 says [M] | Expected behind the sentence |
|---|---|---|---|
| B8-a | Child route with `receiver: ghost` | `undefined receiver "ghost" used in route` | `root → route #1: undefined receiver "ghost" used in route.` |
| B8-b | Root with `receiver: ghost` | The same | `root: undefined receiver "ghost" used in route.` |
| B8-c | Three children: `ghost`, `ghost`, `other` | Only the first | `root → route #1: undefined receiver "ghost" used in route. root → route #3: undefined receiver "other" used in route.` Each name once |
| B8-d | `receivers: []` | `undefined receiver "default" used in route` | `root: undefined receiver "default" used in route.` |
| B8-e | Root with `receiver: Default` | `undefined receiver "Default" used in route` | The same with `root: `. Names are case-sensitive |
| B8-f | Root `receiver: 123`, list `- name: 123` | SUCCESS | Route shown, receiver `123` |
| B8-g | Child without a receiver | SUCCESS | Route shown, receiver `default` |
| B8-h | Child with `mute_time_intervals: [nope]`, or `active_time_intervals: [nope]` | `undefined time interval "nope" used in route` | `root → route #1: undefined time interval "nope" used in route.` |
| B8-i | The same with `w`, and `w` defined under `time_intervals:` or the old `mute_time_intervals:` | SUCCESS | Route shown |
| B8-j | Child to `ghost`, and **no `receivers:` key at all** | `undefined receiver "default" used in route` | Route shown, as today. No check |
| AM3-a | Root without `receiver:`, also `receiver:` empty or `""` | `root route must specify a default receiver` | `root route must specify a default receiver.` |
| AM3-b | A bare route without `route:` around it: `routes: [{match: {team: a}, receiver: x}]` | The same | The same as AM3-a |

- **Why B8-j differs from amtool:** people paste only the route, and five of our six examples do. Without the list we cannot know the names. [O]
- **All faults are listed**, not only the first. That is how the tool already reports load errors.
- **The warning "resolved to NO receiver"** can no longer appear. Remove it with its loop.
- **Source:** [Alertmanager, config.go](https://github.com/prometheus/alertmanager/blob/main/config/config.go) (`checkReceiver`, `checkTimeInterval`), and the amtool runs above.

### 2.4 JWT-1: expired at the exact second

File `src/lib/jwt-decoder/engine.ts`: the comparison in `freshnessOf`, and both in the `exp` row of `buildClaims`, from `<` to `<=`. The comment "the strict < keeps …" goes.

Token: header `{"alg":"HS256"}`, payload `{"exp":1577836800}`, any signature.

| Clock in ms, compared with `exp` | Status | Row text | Tone |
|---|---|---|---|
| 1,000 before | `valid`, `Expires in 1 second (exp 2020-01-01 00:00:00 UTC)` | `1577836800 · 2020-01-01 00:00:00 UTC (expires in 1 second)` | ok |
| 1 before | `valid`, `Expires just now (exp …)` | `… (expires just now)` | ok |
| **Exactly** | `expired`, `Expired just now (exp 2020-01-01 00:00:00 UTC)` | `… (expired just now)` | **error** |
| 1 after | The same | The same | error |
| 1,000 after | `expired`, `Expired 1 second ago (exp …)` | `… (expired 1 second ago)` | error |

**Source:** [RFC 7519, 4.1.4](https://www.rfc-editor.org/rfc/rfc7519#section-4.1.4): the token "MUST NOT be accepted for processing" "on or after" this time. `nbf` stays: it is right today.

### 2.5 Rank 7: a mask on its own

Files `src/lib/subnet-calculator/` (`engine.ts`, `types.ts`, `render.ts`) and the playground.

**Rule:** a bare address counts as a mask only when its first number is 255. Addresses from 240.0.0.0 upwards are [reserved](https://www.rfc-editor.org/rfc/rfc1112#section-4), so no host has one. A bare wildcard mask from `/8` to `/31` gives an error that names the prefix. Everything with a `/` or a second part works as today.

| Input | Expected |
|---|---|
| `255.255.255.0` | Title `/24`. Summary `/24 — 254 usable hosts`. Tiles: Usable hosts 254, Total addresses 256. One group, "Masks": Netmask `255.255.255.0`, Wildcard mask `0.0.0.255`, Netmask (binary) `11111111.11111111.11111111.00000000`. Note 1 |
| `255.255.255.128` | `/25`, 126 and 128 |
| `255.255.255.254` | `/31 — 2 usable hosts (RFC 3021)`, 2 and 2 |
| `255.0.0.0` | `/8`, 16777214 and 16777216 |
| `255.255.255.255` | As today: one host, `/32`. Mask and address mean the same |
| `0.0.0.0`, `128.0.0.0`, `240.0.0.0`, `254.0.0.0` | As today: an address, `/32`. Masks from /0 to /7 are not read, because the same text can be an address [O] |
| `255.255.255.0/32` | As today: the single address |
| `192.0.2.7` | As today: one host |
| `255.0.255.0`, `255.255.255.1` | Error 1 |
| `0.0.0.255`, `0.0.15.255`, `0.255.255.255` | Error 2, with /24, /20 and /8 |
| `0.0.0.1`, `0.0.0.3` | Error 2, with /31 and /30 |
| `1.255.255.255`, `127.255.255.255`, `255.255.255.255` | As today: an address. Wildcard masks from /0 to /7 are not read, as with netmasks |
| `0.0.0.5` | As today: an address. It is no wildcard mask |
| `255.255.255.0 192.168.1.0` | As today: error about `192.168.1.0` |
| `255.255.255.256` | As today: `Octet 256 is greater than 255 — each octet runs 0–255.` |

**Texts**, with the values of the input:

- **Note 1:** `Read as the netmask /24, because 255.255.255.0 is a mask and not a host address. Type an address in front of it to see the network, like 10.0.0.0/24. If you mean this single address, type 255.255.255.0/32.`
- **Error 1:** `255.0.255.0 is not a contiguous netmask — the 1-bits must run unbroken from the left, like 255.255.240.0. If you mean this single address, type 255.0.255.0/32.`
- **Error 2:** `0.0.0.255 looks like a wildcard mask. As a prefix that is /24 — try /24 behind your address, like 10.0.0.0/24, or the netmask 255.255.255.0. If you mean this single address, type 0.0.0.255/32.`

**Share links**

| Link | Today | Afterwards |
|---|---|---|
| `#ip=255.255.255.0%2F32`, the form our button has always made | One host | **The same** |
| `#ip=255.255.255.0`, typed by hand or sent by the IP converter | One host | The mask `/24` |
| "Copy link" on a mask result | – | `#ip=255.255.255.0`. `normalized` is the mask itself |

- **No links to other tools** on a mask result: there is no network to hand over. Add `maskOnly?: true` to `SubnetResult`, and leave the chips out when it is set.
- **Copy all** begins with `Prefix: /24` instead of `Network: …`.
- **Sources:** contiguous masks, [RFC 4632, 5.1](https://www.rfc-editor.org/rfc/rfc4632#section-5.1); `0.x` as "this network", [RFC 1122, 3.2.1.3](https://www.rfc-editor.org/rfc/rfc1122#section-3.2.1.3).

### 2.6 Rank 11: the `cidrsubnet()` line

New file `src/lib/subnet-splitter/terraform.ts` with `cidrSubnetLine(parent, block): string | null`. `render.ts` calls it for each free block and each row of the split.

**Calculation**, in `BigInt`: `newbits` is the block's prefix minus the parent's. `netnum` is the distance between the two network addresses divided by the size of the block. The parent is the cleaned form (`10.0.0.77/24` becomes `10.0.0.0/24`).

| Parent | Block | Line |
|---|---|---|
| `10.0.0.0/24` | `10.0.0.64/26` | `cidrsubnet("10.0.0.0/24", 2, 1)` |
| `10.0.0.0/24` | `10.0.0.255/32` | `cidrsubnet("10.0.0.0/24", 8, 255)` |
| `172.16.0.0/22` | `172.16.2.128/25` | `cidrsubnet("172.16.0.0/22", 3, 5)` |
| `2001:db8::/48` | `2001:db8:0:1::/64` | `cidrsubnet("2001:db8::/48", 16, 1)` |
| `2001:db8::/32` | `2001:db8:ffff:ffff:ffff:ffff:ffff:ffff/128` | `cidrsubnet("2001:db8::/32", 96, 79228162514264337593543950335)` |
| `10.0.0.0/24` | `10.0.0.0/24`, the parent itself | No line: nothing is cut |
| `10.0.0.0/24` | `10.0.0.0/23`, wider | No line |
| `10.0.0.0/24` | `10.0.1.0/26`, outside | No line |
| `10.0.0.0/24` | `2001:db8::/64`, other version | No line |

- **What `cidrsubnet` cannot express:** a block outside the parent, or wider than it. Terraform itself says for `cidrsubnet("10.0.0.0/24", 2, 4)`: `prefix extension of 2 does not accommodate a subnet numbered 4`, and for `("10.0.0.0/24", 9, 0)`: `insufficient address space to extend prefix of 24 by 9` [M]. Free blocks and split rows always lie inside, so our lines never run into this.
- **Two traps for the builder:** Terraform accepts `("10.0.0.0/24", -1, 0)` and returns `/23` without an error. So leave our line out; do not rely on Terraform to refuse it. And there is **no limit of 32 new bits** in Terraform 1.17.3, although older articles name one [M].
- **Same result, other spelling:** Terraform prints `2001:db8:0:0:c000::/66`, and we print `2001:db8::c000:0:0:0/66`. Compare addresses, not text.
- **Checked [M]:** all 163 lines for seven parents, IPv4 and IPv6, went through Terraform 1.17.3. 163 results were equal.
- **Source:** [Terraform, cidrsubnet](https://developer.hashicorp.com/terraform/language/functions/cidrsubnet): `netnum` must fit into `newbits` binary digits.

**On the page:** the line stands under its block, mono, 12px, in `inverse-mute`, and wraps between arguments. One button `Copy Terraform lines` (`CopyButton kind="value"`, id `spl-copy-tf`) above the first list copies all shown lines, free blocks first, then the split, one per line. It is hidden when there are none. Allocations get no line. Caption beside the heading: `Terraform` and the function name. The limit of 256 shown rows also limits the copied lines; then a last line says `# first 256 of 1,024 subnets`, with the real count.

### 2.7 Rank 12: retired and retiring runner names

**List:** `RUNNER_ENDS` in `src/lib/gha-validator/github-names.ts`. Every date and page was read on 2027-01-01 [M].

| Labels | Last day | Severity | Use instead | GitHub's page |
|---|---|---|---|---|
| `ubuntu-22.04` · `ubuntu-22.04-arm` | 2027-04-17 | warning | `ubuntu-24.04` · `ubuntu-24.04-arm` | [#14254](https://github.com/actions/runner-images/issues/14254) |
| `macos-15` · `macos-15-intel` · `macos-15-large` · `macos-15-xlarge` | 2027-11-29 | **info**, warning from 2027-08-02 | `macos-26` · `macos-26-intel` · `macos-26-large` · `macos-26-xlarge` | [#15456](https://github.com/actions/runner-images/issues/15456) |
| `macos-14` · `macos-14-large` · `macos-14-xlarge` | 2026-11-02 | warning | `macos-26` · `macos-26-large` · `macos-26-xlarge` | [#13518](https://github.com/actions/runner-images/issues/13518) |
| `macos-13` · `macos-13-large` · `macos-13-xlarge` | 2025-12-04 | warning | `macos-26-intel` · `macos-26-large` · `macos-26-xlarge` | [#13046](https://github.com/actions/runner-images/issues/13046) |
| `windows-2019` | 2025-06-30 | warning | `windows-2025` | [#12045](https://github.com/actions/runner-images/issues/12045) |
| `ubuntu-20.04` | 2025-04-15 | warning | `ubuntu-24.04` | [#11101](https://github.com/actions/runner-images/issues/11101) |
| `macos-12` · `macos-12-large` · `macos-12-xlarge` | 2024-12-03 | warning | `macos-26-intel` · `macos-26-large` · `macos-26-xlarge` | [#10721](https://github.com/actions/runner-images/issues/10721) |
| `macos-11` | 2024-06-28 | warning | `macos-26-intel` | [Changelog, 2024-05-20](https://github.blog/changelog/2024-05-20-actions-upcoming-changes-to-github-hosted-macos-runners/) |
| `ubuntu-18.04` | 2023-04-03 | warning | `ubuntu-24.04` | [#6002](https://github.com/actions/runner-images/issues/6002) |
| `macos-10.15` | 2022-12-01 | warning | `macos-26-intel` | [#5583](https://github.com/actions/runner-images/issues/5583) |
| `windows-2016` | 2022-03-15 | warning | `windows-2022` | [#4312](https://github.com/actions/runner-images/issues/4312) |
| `ubuntu-16.04` | 2021-09-20 | warning | `ubuntu-24.04` | [#3287](https://github.com/actions/runner-images/issues/3287) |

- **macOS 13:** the title of #13046 says 4 December, its text 8 December. We use the earlier day, which [GitHub's changelog](https://github.blog/changelog/2025-09-19-github-actions-macos-13-runner-image-is-closing-down/) repeats.
- **Left out:** `windows-2025-vs2026` and `windows-11-vs2026-arm`. [#15373](https://github.com/actions/runner-images/issues/15373) calls them deprecated, but names no last day. `windows-2022` and `ubuntu-24.04` have no announcement.
- **No clock.** The text names the day and is true before and after it. So the built page and the browser always agree.

**English texts** (`messages/en.ts`). Id of the finding: `runner-label-retired`.

| Key | Text |
|---|---|
| `runnerEnd.title` | `Job “{job}” uses the runner “{label}”. GitHub’s end date for it is {date}.` |
| `runnerEnd.detail` | `From that day GitHub starts no job with this name, and planned test stops can fail jobs before it. A self-hosted runner with the same name keeps working.` |
| `runnerEnd.fix` | `` Use `{next}` and run the workflow once to see that it still passes. GitHub’s announcement: {page} `` |
| `verdict.checked` | Today's text, with `misspelled or retired GitHub runner names in runs-on` in place of `misspelled GitHub runner names in runs-on` |

Julien Moreau writes the same four keys in `de.ts`, `es.ts`, `fr.ts` and `pt-br.ts`. `{date}` stays in the form 2027-04-17 in every language.

**What is looked at**

| `runs-on:` | Expected |
|---|---|
| `ubuntu-20.04` | One warning, line of `runs-on` |
| `Ubuntu-22.04` | One warning. Capitals do not matter, and the title shows the name as typed |
| `macos-15` | One info |
| `[ubuntu-20.04]` | One warning |
| `[self-hosted, ubuntu-20.04]` | Nothing: a name of their own |
| `{group: g, labels: ubuntu-20.04}` | Nothing: a runner group belongs to the organisation |
| `${{ matrix.os }}` with `os: [ubuntu-latest, ubuntu-20.04]` and `include: [{os: windows-2019}, {node: 22}]` | Two warnings, each on the line of the value |
| `[self-hosted, "${{ matrix.os }}"]` with the same matrix | Nothing |
| `${{ matrix.cfg.os }}` | Nothing. Only `matrix.<name>` is followed [O] |
| `${{ inputs.r \|\| 'ubuntu-20.04' }}` and every other expression | Nothing: we cannot know the value |
| `ubuntu-24.04`, `blacksmith-2vcpu-ubuntu-2204`, `ubuntu-2004` | Nothing |

- **Matrix values get this check only.** The check for misspelled names still skips them (fixture `r10` stays as it is).
- **Each name once per job**, as the check for misspelled names does. A matrix, list or row that YAML aliases put into several jobs is reported once, where it is written, as in the other checks.
- **At most 1,000 values of a matrix list are read.** GitHub runs [at most 256 jobs from one matrix](https://docs.github.com/en/actions/reference/limits).
- **`render.ts`:** the id is in `LIMITED_IDS`. In the same file, titles and details show backticks as code (P21, section 4). What a finding quotes from the visitor's file, between “…”, „…“ or «…», stays as written.
- **Real files [M]:** among 108 workflows of well-known projects the finished engine gives 8 new findings in 4 files and changes no other finding. I read each line: all 8 are right.

**Who updates the list, and when:** the Tech Lead, as the head of `github-names.ts` says.

1. With every change to the validator.
2. When GitHub opens an issue with a last day in `actions/runner-images`.
3. On fixed days: 2027-03-23 (test stops for `ubuntu-22.04` begin), 2027-04-17 (take it out of `HOSTED_RUNNERS`), 2027-08-02 (`macos-15` from info to warning), 2027-11-29.

An ended name leaves `HOSTED_RUNNERS` and stays in `RUNNER_ENDS`. `runner-ends.test.ts` checks it against the day on which the list was last read, so change that day with the list.

---

## 3. Existing tests that change

I ran the tests against the prototype of section 2. 26 went red, all for the reasons below: 1 for LP2, 1 for AM3, 2 for JWT-1, 6 for rank 12, and 16 because the four other languages do not have the new texts yet [M].

| No. | Test | What changes | Reason |
|---|---|---|---|
| LP2 | `src/lib/logql-promql/engine.test.ts:95` | `count_over_time` → `increase` | The old output counts scrapes, not log lines |
| AM3 | `src/lib/alertmanager-route-tester/engine.test.ts:352-363` | A warning becomes the error of 2.3 | Alertmanager does not start with such a file |
| JWT-1 | `src/lib/jwt-decoder/engine.test.ts:99-104` and `:155-158` | At the exact second: expired | RFC 7519. **Two tests**, not one as the brief says |
| DL1 | `src/lib/dockerfile-linter/engine.test.ts:440-443` and the fixture at `:269-270` | Error → warning, with a true text | Docker builds the file. `--from=1` (`:134-150`, `:430-438`) stays an error. A name defined further down (`:446`): see OK |
| DR2 | `src/lib/docker-run-to-compose/engine.test.ts:375-380` | No `/bin/sh -c` in front | Compose splits the words itself. **`:612` can stay:** it uses the list form. The research names both |
| EX1, Dec B11 | `src/lib/github-actions-expression-tester/conformance.ts:128` | The stored result is replaced by refused cases | It records a wrong result. New cases in TB |
| EX1, Dec B11 | `src/lib/github-actions-expression-tester/engine.test.ts:31` | The loop learns the new field `refused` | The same |
| SU2 | `src/lib/systemd-lint/engine.test.ts:1775-1776` | 439 → 440, in the name of the test and in the number. Also the comment at `:1605` | `PrivateBPF=` is one more name |
| SU2 | `src/data/tool-faqs.frozen.test.ts` | **Do not change the test.** It reads the count from the engine and is red until the FAQ says 440 in five languages | So the number in the FAQ belongs to the same wave as the engine |
| SU4 | `src/lib/systemd-lint/engine.test.ts:1299` | The new text | The old reason is false. Text in TB |
| Rank 12 | `src/lib/gha-validator/fixtures/cases-steps/expected.json`, cases `r01`, `r02`, `r12` | 4, 2 and 6 new findings | They use `ubuntu-22.04`, `macos-15` and older names. Read by `cases.test.ts` and `baseline.test.ts` |
| Rank 12 | `src/lib/gha-validator/messages.test.ts` | No change. Red until all five languages have the three new keys | That is its job |

- **No change needed**, checked with the prototype: the tests of ranks 7 and 11, `src/data/variants/variants.test.ts`, and `name-checks.test.ts:107-108`.
- **LK2 and AM2:** old tests may change where the source code of Loki or Alertmanager shows that the program refuses the input. Name the source in the proof file.
- **`src/lib/learn/learn.test.ts`** (Lena Park) accepts `/mission-90/day/N/` when day N is live. All other links are checked as before.
- **Never change a test for another reason.** If one more goes red, stop and tell me.
- **New test file:** `src/lib/tool-state/wire.test.ts` for ALL1, phone S1 and phone S2.
- **Known failures before any change**, not to be counted: `src/lib/cheatsheets.test.ts`, the sitemap filter in `variants.test.ts`, one cron test that can time out.

---

## 4. The site

"Tester" says how to see that the point works. Page text in other languages comes from Julien Moreau.

### 4.1 The 25 points

| # | No. | Owner | Files | Behaviour afterwards | Tester |
|---|---|---|---|---|---|
| 1 | phone S1 | Rohan Deshmukh | `src/lib/tool-state/wire.ts` (`:171`, `:179`) | The first entry of the snapshot menu does nothing. The value `""` is no longer read as entry 0 | Save a snapshot, type `192.168.7.0/24`, choose "Load a snapshot…": the typed text stays |
| 2 | P3 | Mia Torres | `src/components/ToolsCatalog.astro`, `src/components/CommandPalette.astro`, `src/components/MegaMenu.astro`, `src/i18n/ui/en.ts` | No match: a link `Search the whole site for “{query}”` to `/search/?q=…`. In Ctrl+K it is also the last line whenever something is typed. Search words go through `encodeURIComponent` and are written as text, never as HTML. In the other languages it goes to their own `/…/search/` | Type `zzz` in all three places: link there, Enter opens the search with the word filled in. Repeat in `/de/` |
| 3 | P1, step 1 | Mia Torres | `src/lib/palette/match.ts` | Loose matching (letters in order, with gaps) works on names only, and only from four typed letters | Ctrl+K: `password`, `csr`, `tls` and `podman` give no tool. `ghact` still finds the Actions tools, and `jwt`, `subnet`, `crontab` are unchanged |
| 4 | Dec S10 | Lena Park | `src/data/variants/cron.ts` | Texts in 4.2 | Read the three pages. Search the build for "only in UTC", "in UTC only", "always UTC": 0 |
| 5 | P21 | See 4.3 | See 4.3 | Commands shown as code | The count script of 4.3 gives 0 |
| 6 | P22 | Lena Park | `src/pages/mission-90/index.astro` (`:799`) | Text in 4.2 | Read the page |
| 7 | P6 | Lena Park | `src/pages/index.astro`, `src/pages/learn/index.astro`, `src/pages/mission-90/index.astro`, `src/content/blog/en/learn-devops-in-90-days.md`, and the four home pages (Julien Moreau) | Texts in 4.2, diagram in 4.4 | Search the build for "every week", "weekly mission", "Weekly" on these pages: 0 |
| 8 | P4, step 1 | Lena Park | 11 files `src/content/mission90/day-NNN.md` | One line before "## Go Deeper". Texts in 4.5 | 11 pages, one link each, all open |
| 9 | P5 | Lena Park | `src/data/roadmaps.ts` | 11 links to our lessons. Table in 4.6 | `/learn/roadmaps/devops/`: 11 more links, all open. The structured data is unchanged |
| 10 | P9 | Mia Torres | `src/components/ToolCrossLinks.astro`, `src/i18n/ui/en.ts` | Last line of the block: `Wrong result? Tell us on GitHub or by email.` "on GitHub" → `https://github.com/opscanopy/opscanopy.com/issues/new?template=bug.yml`, "by email" → `mailto:hello@opscanopy.com`. Both addresses are fixed text | Type a marker word into a tool, then read both addresses: the marker is not in them |
| 11 | SP1 | Lena Park | – | **Not done.** Measured, and over the limit. See 4.7 | – |
| 12 | phone K1 | Mia Torres | `src/styles/global.css` (`:610`) | `:focus-visible { scroll-margin-top: 72px; }` | Tab to the FAQ and go back with Shift+Tab: no focused control lies under the header, at 375 and at 1280 px |
| 13 | phone S2, ALL1 | Rohan Deshmukh | `src/lib/tool-state/wire.ts`, `src/lib/tool-state/snapshots.ts`, `src/components/playground/SnapshotBar.astro` | See below the table | Keyboard only: Save, Delete; read the focus and the status line |
| 14 | phone T1 | Lena Park | `src/components/DockerfileLinterPlayground.astro` (`:436`), `GrafanaDashboardValidatorPlayground.astro` (`:435`), `JsonYamlConverterPlayground.astro` (`:294`), `K8sLabelSelectorTesterPlayground.astro` (`:246`), `SystemdUnitValidatorPlayground.astro` (`:214`, `:515`), `CronToSystemdPlayground.astro` (`:183`) | Height 44 px on touch screens (`--control-h-lg`) | Emulated phone with touch: each button measures 44 px or more. With a mouse nothing changes |
| 15 | phone T2 | Class Mia Torres. Use: Lena Park; Base64 Oleksandr Kovalenko; chmod Tunde Bakare | `src/styles/global.css` (new class `.check-row`), `src/components/EnvCheckerPlayground.astro`, `UuidUlidGeneratorPlayground.astro`, `SlugifyPlayground.astro`, `JwtDecoderPlayground.astro`, `Base64Playground.astro`, `ChmodCalculatorPlayground.astro` | The label of each check box is 44 px high on touch screens | As 14 |
| 16 | phone T3 | Lena Park | `src/components/JwtDecoderPlayground.astro` (`:867-880`) | The shared copy button, 44 px on touch screens | As 14. Copy works, and the status line says so |
| 17 | phone L1 | Lena Park | `src/components/MacFormatterPlayground.astro` (`:219`), `src/components/TimestampConverterPlayground.astro` (`:236`) | Under 480 px the label stands above its value | 320 and 375 px: no label touches a value |
| 18 | phone L2 | Sofia Lindqvist | `src/components/AlertmanagerRouteTesterPlayground.astro` (`:136`) | `summaryClass="whitespace-nowrap"` goes | 320 px: the whole summary can be read |
| 19 | phone A4 | Lena Park | `src/components/tests/TestRunner.astro` (`:81-88`) | `aria-label="Questions answered"` on the progress bar | Read the name in the accessibility tree |
| 20 | R1 | Mia Torres | `src/components/SearchPage.astro` | With `?q=` in the address the result area is one screen high before the first paint. It stays so until the next typed search | `/search/?q=subnet`: layout shift 0.1 or less on a phone and a computer. Today 0.27 and 0.35 [M] |
| 21 | P12 | Mia Torres | `src/pages/404.astro` (`:31`) | `or search the whole site`, linked to `/search/`. The ⌘K sign goes | Open a wrong address |
| 22 | P11 | Mia Torres | `src/i18n/pages/en.ts` (`links`) | Security: `Privacy Policy` → `/privacy/`, `SECURITY.md on GitHub` → `https://github.com/opscanopy/opscanopy.com/blob/main/SECURITY.md`, `security.txt` → `/.well-known/security.txt`. Terms: `Contact` → `/contact/` | All links open in five languages |
| 23 | P25 | Mia Torres | `src/i18n/pages/en.ts` (`:271`) | "…many tool pages list what they deliberately do not look at." | Read the page |
| 24 | P28 | Lena Park | `src/pages/github-actions-validator.astro`, slot `links` | At its end: `If a workflow does not start at all, read why your GitHub Actions workflow didn’t trigger.` Link from "why" to "trigger" → `/blog/github-actions-workflow-not-triggering-filters/` | The link opens in five languages, each to its own copy |
| 25 | P19, step 1 | Lena Park | `src/pages/subnet-calculator.astro` (`:75`) | Five rows between /22 and /16: `/21 2,048 2,046` · `/20 4,096 4,094` · `/19 8,192 8,190` · `/18 16,384 16,382` · `/17 32,768 32,766` | Compare with our calculator |

**Point 13 in full: saving a snapshot**

| Situation | Button | Status line for screen readers |
|---|---|---|
| Saved | `Saved`, 1.5 s, as today | `Snapshot saved.` |
| Value above 24 KB (24,576 bytes pass, 24,577 do not) | `Too large to save (limit 24 KB)`, 3 s. Nothing is stored | The same text |
| The browser refuses, for example in a private window | `Not saved`, 3 s | `Not saved: the browser refused to store it.` |
| Deleted | – | `Snapshot deleted.` |

- "Saved" appears only after the value was read back from the browser's storage.
- While the text stands, the button has `aria-disabled="true"` and ignores clicks. It never gets `disabled`, because that throws the focus away.
- After deleting, the focus goes to the Save button.
- The status line is a visually hidden `role="status"` in `SnapshotBar.astro` with `data-snapshot-status`. It is separate from the result summary.

### 4.2 English sentences

| Place | Today | New |
|---|---|---|
| `cron.ts:66` | …at most every 5 minutes, and only in UTC. | …at most every 5 minutes, in UTC unless you set a `timezone`. |
| `cron.ts:218` | GitHub Actions runs it in UTC only. | GitHub Actions runs it in UTC unless the schedule sets a `timezone`. |
| `cron.ts:303` | GitHub Actions schedules are always UTC, and Kubernetes… | GitHub Actions schedules run in UTC unless you add a `timezone` such as `America/New_York`, and Kubernetes… |
| `mission-90/index.astro:799` (P22) | Founding note: … | Founding note: I’m building this in the open. If you play Day 1 or the first mission, I’d genuinely like to hear your reaction — email hello@opscanopy.com and tell me what landed and what didn’t. Your feedback decides what I improve next. |
| `index.astro:308` (P6) | A guided path — … at the end of every week. … | A guided path — one focused lesson a day, and ten story-driven missions along the way, each one a broken system you fix in an in-page terminal. All 90 days and 10 missions are live now — open from day one. |
| `learn/index.astro:79` | …with story-driven missions … at the end of every week. | …one focused lesson a day, with ten story-driven missions along the way that you play in your browser to fix a broken system. |
| `mission-90/index.astro:141` | Weekly | Ten missions |
| The same card, its text | End the week inside a broken system… | Step into a broken system and fix it live in your browser — a story-driven mission, no setup, no code required. |
| `mission-90/index.astro:157` | the first weekly mission | the first mission |
| `mission-90/index.astro:158` | …and every weekly mission are live… | …and all ten missions are live… This is an FAQ answer: its data changes too |
| `mission-90/index.astro:264-267` | …every week. | …one focused lesson a day, with ten story-driven missions along the way to fix a broken system. |
| `mission-90/index.astro:427` | Every week ends in a broken system. | Ten broken systems to fix along the way. |
| `learn-devops-in-90-days`, line 15 | with a story-driven incident mission to fix at the end of every week | with ten story-driven incident missions to fix along the way |

- **The number ten** comes from the registry (`missions` with the status live) where the page already reads it. Otherwise it is text.
- **The texts on the mission buttons stay word for word.** The guard watches them.
- **Source for the time zone:** [GitHub, `on.schedule`](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#onschedule).

### 4.3 P21: 50 pages with raw backticks

Counted by script on the last full build: 50 English pages, and 41 pages in other languages (German 11, Spanish 8, French 11, Portuguese 11) [M].

**Repair:** `inlineCode()` from `src/lib/inline-code.ts` with `set:html`. It escapes first and then makes the code marks. Structured data and copied text stay plain.

| Pages | Number | File | Owner |
|---|---|---|---|
| `/chmod-calculator/<number>/` | 18 | `src/pages/chmod-calculator/[octal].astro` and the same file under `de`, `es`, `fr`, `pt-br` | Lena Park |
| `/cron-expression-tester/<name>/` | 13 | `src/pages/cron-expression-tester/[slug].astro` | Lena Park |
| Course days 1, 3, 12, 20, 23, 55 | 6 | `src/components/mission90/MissionDay.astro` (`:226`, `:249`) | Lena Park |
| Dockerfile linter, Grafana validator, label selector tester, systemd validator, Terraform summarizer | 5 | `src/pages/dockerfile-linter.astro`, `src/pages/grafana-dashboard-validator.astro`, `src/pages/kubernetes-label-selector-tester.astro`, `src/pages/systemd-unit-validator.astro`, `src/pages/terraform-plan-summarizer.astro` | Lena Park |
| GitHub Actions validator | 1 | `src/lib/gha-validator/render.ts` (title and detail of a finding) | Rohan Deshmukh |
| PromQL explainer | 1 | `src/lib/promql-explainer/render.ts` (`:53`, `:83`) | Sofia Lindqvist |
| `/llm-vram-calculator/llama-3-1-405b/` | 1 | `src/pages/llm-vram-calculator/[model].astro` (`:57`) | Lena Park |
| `/security/` | 1 | `src/components/page/InfoPage.astro` | Lena Park |
| `/learn/roadmaps/devops/`, `/learn/roadmaps/networking/` | 2 | `src/pages/learn/roadmaps/[slug].astro` (`:103-104`) | Lena Park |
| `/mission-90/job-ready/` | 1 | `src/pages/mission-90/job-ready.astro` (`:143`, `:166`) | Lena Park |
| `/learn/guides/linux-for-devops/` | 1 | `src/content/guides/linux/linux-for-devops.md` (`:3717`, `:3718`, `:3723`) | Lena Park |

- **Found after the first wave:** nine more pages. Eight come from `src/components/ToolPipeline.astro`, `src/components/FaqList.astro` and `src/components/mission90/M90DayCheck.astro` (Lena Park), one is the Actions validator.
- **The Linux guide is another fault:** a `|` inside code splits the table cell. Write `\|`. No text is lost today, but the row is broken.
- **Translated tool pages** with the same arrays belong to Julien Moreau.
- **The two `render.ts` files** also draw the seed in the page. Escape first; the tests against injected HTML stay green.
- **Tester:** count the sign `` ` `` in the text of `<main>` of every built page, outside `script`, `style`, `pre`, `code`, `template` and `textarea`. Expected: 0 on all pages. Do not work from this list alone.

### 4.4 The diagram "every week"

| File | Owner | Change |
|---|---|---|
| `scripts/diagram-src/learn-devops-in-90-days-diagram.svg` | Daniel Okafor | `aria-label`: `The 90-day path: five phases from Linux fundamentals to job-ready, with ten incident missions along the way`. Line 13: `Each phase lets you debug the layer above it — ten incident missions along the way` |
| `public/blog/learn-devops-in-90-days-diagram.svg` | Daniel Okafor | Only by `node scripts/replate-diagrams.mjs` |
| `src/content/blog/en/learn-devops-in-90-days.md`, line 29 | Lena Park | The picture's description, the same sentence as the `aria-label` |
| The same post in `de`, `es`, `fr`, `pt-br` | Julien Moreau | Lines 15 and 29. The words in the picture stay English, as in every diagram |

Tester: `npx vitest run src/lib/blog-diagram.test.ts`, and a look at the picture on a phone: no label is cut or squeezed. All five files get the same new `updatedDate`.

### 4.5 P4: one line in 11 lessons

Form: `**Try it with our tool:** …`, as its own paragraph directly before `## Go Deeper`.

| Day | Text after the bold words |
|---|---|
| 5 | Type `755` or `rwxr-xr-x` into the [chmod calculator](/chmod-calculator/) and check it against the modes you set today. |
| 10 | Paste a unit file into the [systemd unit validator](/systemd-unit-validator/) and see which lines systemd would refuse or ignore. |
| 24 | Paste today's Dockerfile into the [Dockerfile linter](/dockerfile-linter/) and read what it says about caching, users and tags. |
| 27 | Paste a long `docker run` command into the [docker run to Compose converter](/docker-run-to-compose/) and compare the result with the file you wrote. |
| 32 | Paste today's `ci.yml` into the [GitHub Actions validator](/github-actions-validator/) before you push the next change. |
| 33 | Paste the matrix workflow into the [GitHub Actions validator](/github-actions-validator/), misspell `matrix.node` once, and see what it reports. |
| 47 | Build a policy that only reads one bucket in the [AWS IAM policy generator](/aws-iam-policy-generator/) and compare it with `AmazonS3ReadOnlyAccess`. |
| 50 | Enter `10.0.0.0/16` in the [subnet splitter](/subnet-splitter/), mark `10.0.1.0/24` as used, and ask for the next free `/24`. |
| 69 | Paste the Service selector and your pod labels into the [label selector tester](/kubernetes-label-selector-tester/) and see which pods match. |
| 71 | Enter today's requests and limits in the [Kubernetes resource calculator](/kubernetes-resource-calculator/) and see the total for all replicas. |
| 76 | Paste the output of `terraform plan` into the [Terraform plan summarizer](/terraform-plan-summarizer/) and check what it would create, change or destroy. |

Lena Park tries each sentence in the tool before it stands in the lesson. If a tool does not do what the sentence says, the sentence changes.

### 4.6 P5: links in the DevOps roadmap

At the end of each stage, `kind: 'optional'`, `href: '/mission-90/day/N/'`. The label is `Day N: ` and the short title.

| Stage | Days and labels |
|---|---|
| Version control | `Day 17: Branching, merge vs rebase` · `Day 18: PRs, reviews, tags, releases` |
| CI/CD | `Day 31: CI/CD concepts` · `Day 32: Workflow anatomy, triggers` · `Day 33: Jobs, matrices, secrets` · `Day 34: Build and push an image` |
| Observability | `Day 60: Prometheus and Grafana` · `Day 61: Alerts, SLOs and Loki` |
| Cloud | `Day 76: Terraform first apply` · `Day 77: Variables, outputs, state` · `Day 78: Modules and workspaces` |

Terraform has no stage of its own. A new stage would change the structured data, which lists the stages. So it goes to "Cloud".

### 4.7 SP1: the fonts

**Not done.** Without the three font preloads the page jumped by 0.213 and 0.136 [M, Lena Park]; the limit was 0.1. `src/layouts/Layout.astro` stays as it is.

### 4.8 Rank 8: the 20 phrases

Source and demand for every phrase: [keywords.md, section C](../../research/2027-01/keywords.md#c-words-our-tool-pages-never-say). FAQ answers are plain text without links. A new question stands **last** in its list, in all five files. English text:

| # | Phrase | File, owner | English text |
|---|---|---|---|
| 1, 2 | mapping values are not allowed · found character that cannot start any token | `src/data/tool-faqs/en.ts`, new question. Julien Moreau | Q: `What do “mapping values are not allowed” and “found character that cannot start any token” mean?` A: text F1 |
| 3 | yaml validator | `src/pages/json-yaml-converter.astro`, lede. Lena Park | At the end: `It also works as a YAML validator for syntax: a broken line is named with its line and column. It does not check a schema.` |
| 4 | cannot iterate over null | `src/pages/jq-playground.astro`, table. Lena Park | Filter `[.items[]?]`, input `{"items":null}`, output `[]`, note: `Without the ? jq stops with "Cannot iterate over null (null)". The list is missing or null; the ? skips it.` |
| 5 | cannot index string with string | The same table | Filter `.body \| fromjson \| .id`, input `{"body":"{\"id\":7}"}`, output `7`, note: `body is text, not an object, so .body.id fails with "Cannot index string with string". fromjson turns the text into data first.` |
| 6 | certificate is valid for … not … | `src/pages/certificate-decoder.astro`, table. Lena Park | Message `x509: certificate is valid for www.example.com, not api.example.com`, where `Go`, meaning: `The server sent a certificate without the name you asked for. Compare the name with the list in the certificate. A wildcard covers one level only.` |
| 7 | no alternative certificate subject name | The same table | Message `SSL: no alternative certificate subject name matches target host name`, where `curl`, meaning: `The same fault in curl’s wording. The name in the address is not in the certificate.` |
| 8 | subject alternative name | The same page, `:247` | "a name that is not in the SAN list" → `a name that is not in the Subject Alternative Name (SAN) list`. "Nine messages" → `Eleven messages` |
| 9, 10, 11 | invalid workflow file · unrecognized named-value · parallel | `src/data/tool-faqs/en.ts:39`. Julien Moreau | Text F2 |
| 12 | stage does not exist | `src/pages/gitlab-ci-validator.astro:97`. Lena Park | At the end: `GitLab’s own words are “chosen stage does not exist”.` |
| 13 | bad unit file setting | `src/pages/systemd-unit-validator.astro:75`. Lena Park | After the first sentence: `When systemd refuses a unit, systemctl says that it “has a bad unit file setting”.` |
| 14 | timer generator | `src/pages/cron-to-systemd.astro:138`. Lena Park | At the end: `So it is a systemd timer generator for people who think in cron.` |
| 15 | private key | `src/data/tool-faqs/en.ts`, new question. Julien Moreau | Q: `Which permissions does a private key need?` A: text F3 |
| 16 | jwt expired | `src/data/tool-faqs/en.ts:207`. Julien Moreau | Text F6 |
| 17 | variable is not set | `src/data/tool-faqs/en.ts`, new question. Julien Moreau | Q: `What does “variable is not set” mean in Docker Compose?` A: text F4 |
| 18 | subnet mask to cidr | `src/data/tool-faqs/en.ts:126`. Julien Moreau | Text F7 |
| 19 | ipv6 compression | `src/pages/ip-address-converter.astro:75`. Lena Park | `compressed (RFC 5952)` stays. In the text beside it: `The first line is the result of IPv6 compression: leading zeros go, and the longest run of zero groups becomes ::.` |
| 20 | can I run this LLM | `src/data/tool-faqs/en.ts`, new question. Julien Moreau | Q: `Can I run this LLM on my GPU?` A: text F5 |

**FAQ texts**

- **F1:** `Both are messages from YAML readers such as PyYAML. “Mapping values are not allowed” means that a line has a second “: ” where only plain text may stand, as in msg: error: disk full. Put the value in quotes: msg: "error: disk full". Wrong indentation in the line above gives the same message. “Found character that cannot start any token” usually means a tab at the start of a line; YAML allows only spaces there. Paste the file and the converter names the line and column of either fault in its own words.`
- **F2:** `YAML and structure, names, and security. It finds the usual causes of GitHub’s message “Invalid workflow file”: syntax errors and wrong workflow, job and step keys. The newer step keys such as parallel, background and wait are known. It also reports misspelled or retired GitHub runner names in runs-on, actions without a version, unknown schedule time zones, and unknown context, step and matrix names in expressions. The last group is part of what GitHub calls “Unrecognized named-value”; a context that exists but is not allowed in its place is not reported.` The rest of today's answer, from "The security checks cover", stays word for word.
- **F3:** `600: you can read and write it, and nobody else can do anything. 400 works too and also protects it from being overwritten by accident. ssh ignores a private key that others can read and says “Permissions 0644 for … are too open”. Set it with chmod 600 and the path of the key, for example chmod 600 ~/.ssh/id_ed25519. The folder ~/.ssh itself should be 700.`
- **F4:** `Docker Compose found a name such as ${TAG} in the Compose file but no value for it, neither in your shell nor in the .env file. It warns and uses an empty text. This checker solves a part of that: it compares your code or an env file with .env.example and lists the names that are missing. It does not read the Compose file itself.`
- **F5:** `Choose the model, the quantization, the context length and your GPU, and the calculator says whether they fit. It adds the weights, the KV cache and 1.5 GiB for the runtime. For example, Llama 3.1 8B in Q4_K_M with 8,192 tokens of context needs about 7.1 GiB, so it fits a card with 8 GiB, with little to spare. The result is an estimate from the published model sizes; it does not test your computer.`
- **F6:** `Paste the token into the JWT Decoder and look at the exp row. The tool turns the Unix time into a readable UTC date and marks the token as expired from that second on. That is the usual reason for the error “jwt expired”: get a new token, or check the clock of the server if the date looks right. The iat (issued at) and nbf (not before) claims are shown as dates as well.`
- **F7:** `Yes. Type the address and mask together — 192.168.1.0 255.255.255.0 or 192.168.1.0/255.255.255.0 — and it is converted to the /24 prefix automatically. A mask on its own works too: 255.255.255.0 gives /24, so the calculator also answers “subnet mask to CIDR”. The mask must be contiguous (255.0.255.0 is rejected with an explanation), and if you paste a Cisco wildcard mask like 0.0.0.255 the calculator tells you the equivalent netmask and prefix.`

**Checked [M]:** PyYAML prints `mapping values are not allowed here` and `found character '\t' that cannot start any token`. Our converter answers the first with `A plain value cannot contain ": "` and the second with `Tab characters must not be used for indentation`, both with line and column. The two jq rows were run with jq 1.8.2. 4.6 + 1 + 1.5 GiB are the page's own figures. The sentences about ssh, curl, Go, GitLab, systemd and Docker Compose come from the evidence in `keywords.md`; **before the release Oleksandr Kovalenko compares the two certificate messages with the real ones he collects.**

### 4.9 Other FAQ answers and tool page sentences

| Place | New text | Because of |
|---|---|---|
| `src/data/tool-faqs/en.ts:104` | `Label matchers ({app="checkout", env=~"prod\|stage"}), the range functions rate, increase, sum_over_time and avg_over_time, aggregation operators (sum, avg, max, min, count, topk) with by/without grouping, and threshold comparisons all share near-identical syntax. The helper maps these directly and leaves your label names and durations untouched. One function changes its name: count_over_time in LogQL counts log lines, so in PromQL it becomes increase().` | LP2 |
| `src/data/tool-faqs/en.ts:203` | "is the instant after which the token must be rejected" → `is the instant from which on the token must be rejected` | JWT-1 |
| `src/data/tool-faqs/en.ts:262` | Remove `or if: always-deploy`. The rest stays word for word | EX1 |
| `src/data/tool-faqs/en.ts:264` | TB, "Blog N4" | blog N4 |
| `src/data/tool-faqs/en.ts:69` | "and per-line environment assignments (move these to Environment= or an EnvironmentFile= in the .service)" goes. New last sentence: `Assignments in front of the command, such as FOO=bar, are moved to Environment= for you.` | CS3 |
| `src/data/tool-faqs/en.ts:461` | 439 → 440, in five languages | SU2 |
| `src/data/tool-faqs/en.ts:221` | "Enter any human-readable or ISO 8601 date string" → `Enter an ISO 8601 date or another date with a year`. The rest stays | TS1 |
| `src/pages/logql-promql-helper.astro:206-210` and `:252` | `count_over_time` → `sum_over_time` in both lists | LP2 |
| `src/pages/systemd-unit-validator.astro:81`, a comment | 439 → 440 | SU2 |
| `src/pages/certificate-decoder.astro`, the line on share links | TB, section 3 | Rank 14 |

Each owner of a repair also reads the page and the FAQ of the tool for a sentence about the old behaviour, and sends it to the owner of the text.

---

## 5. Order and owners

### 5.1 Three waves

| Wave | What | Who |
|---|---|---|
| **1. Foundations** | Package 0 · package 5a, `src/lib/ip-core.ts` · package 6 with phone S1 and S2 · phone K1 and the class `.check-row` in `src/styles/global.css` · the engines of ranks 14 and 17 in `src/lib/cert-chain/` | Each owner · Rohan Deshmukh · Rohan Deshmukh · Mia Torres · Soo-ah Han |
| **2. Behaviour** | Packages 1 to 5 with ranks 7, 11, 12 · ranks 16 and 20 · the pages of ranks 14 and 17 · the address bar (6.1) · the other site points except pure text · the four languages of rank 12 · "440" in the FAQ | Each owner · Tunde Bakare, Oleksandr Kovalenko · Mia Torres · the owners in 6.1 · Mia Torres, Lena Park · Julien Moreau · Julien Moreau |
| **3. Texts** | FAQ answers (blog N4 among them) · rank 8 · sentences on tool pages · all translations · posts, diagrams, covers · the links to new posts | Julien Moreau · Lena Park · the writers of the posts · Daniel Okafor |

**Why no wave waits for itself**

| Needs | First | Then |
|---|---|---|
| SHARED-1 and SHARED-2 in the tools | `ip-core.ts`, wave 1 | Package 5, wave 2 |
| Every package that uses `regex-safety.ts` | Package 0, wave 1 | Packages 1 and others, wave 2 |
| Pages of ranks 14 and 17 | Their engines, wave 1 | `CertificateDecoderPlayground.astro`, wave 2 |
| Phone T2 | `.check-row`, wave 1 | Playgrounds, wave 2 |
| CS1 and SU1 (one rule in two folders) | One person, one change | – |
| FAQ on `success()`, blog N4 | blog N2, wave 2 | Wave 3 |
| YAML post | JY2, wave 2 | Wave 3 |
| Post on `if:` · post on triggers · post on Alertmanager | blog N2 · blog N1 · Dec B8, all wave 2 | Wave 3 |
| Certificate posts | Ranks 14 and 17, waves 1 and 2 | Wave 3 |

**Two things run side by side in wave 2 and do not wait for each other:** rank 12 and its four languages, and SU2 and the number 440. Both work from the texts in this file. Tests and type check are red in between, and green at the end of the wave.

**At the end of each wave:** the unit tests, `npm run check` with 0 errors, `git diff --check`, then **one** build by one person (Mia Torres). Nobody starts the next wave before that.

### 5.2 One owner for each file

The more exact row wins: `src/pages/404.astro` belongs to Mia Torres although `src/pages/*.astro` belongs to Lena Park. Tests beside an engine belong to the owner of the folder. Who needs a change in another person's file asks that person.

<!-- owners:begin -->
| Owner | Files |
|---|---|
| Rohan Deshmukh | `src/lib/ip-core.ts` `src/lib/ip-core.test.ts` `src/lib/regex-safety.ts` `src/lib/regex-safety.test.ts` `src/lib/tool-state/**` `src/lib/eval-worker/**` `src/lib/gha-validator/**` `src/components/playground/**` `src/components/GhaValidatorPlayground.astro` `src/lib/playground-kit/**` `src/data/tools.ts` `scripts/seo-allow/growth-2027-01.json` |
| Soo-ah Han | `src/lib/subnet-calculator/**` `src/lib/cidr-checker/**` `src/lib/ip-converter/**` `src/lib/subnet-splitter/**` `src/lib/url-codec/**` `src/lib/aws-iam-policy-generator/**` `src/lib/jwt-decoder/**` `src/lib/ip-hash.ts` `src/lib/ip-hash.test.ts` `src/lib/ip-lines.ts` `src/lib/ip-lines.test.ts` `src/lib/cert-chain/**` `src/components/SubnetCalculatorPlayground.astro` `src/components/SubnetSplitterPlayground.astro` `src/components/AwsIamPolicyGeneratorPlayground.astro` |
| Sofia Lindqvist | `src/lib/alertlint/**` `src/lib/logql-promql/**` `src/lib/promql-explainer/**` `src/lib/prometheus-relabel-tester/**` `src/lib/alertmanager-route-tester/**` `src/components/AlertLintPlayground.astro` `src/components/AlertmanagerRouteTesterPlayground.astro` `src/components/PrometheusRelabelTesterPlayground.astro` `src/components/RegexLogTesterPlayground.astro` |
| Oleksandr Kovalenko | `src/lib/grafana-dashboard-validator/**` `src/lib/json-yaml-converter/**` `src/lib/timestamp-converter/**` `src/lib/terraform-plan-summarizer/**` `src/lib/docker-run-to-compose/**` `src/lib/dockerfile-linter/**` `src/lib/k8s-resources/**` `src/lib/cve-ignore/**` `src/lib/base64-codec/**` `src/components/Base64Playground.astro` `src/components/Base64VerifyPanel.astro` `src/components/JqPlayground.astro` `src/components/LlmTokenCounterPlayground.astro` `src/lib/llm-token-counter/**` `src/lib/kubernetes-label-selector-tester/**` |
| Tunde Bakare | `src/lib/cron-systemd/**` `src/lib/systemd-lint/**` `src/lib/gitlab-ci-validator/**` `src/lib/github-actions-expression-tester/**` `src/lib/chmod-calculator/**` `src/components/ChmodCalculatorPlayground.astro` `src/lib/cron-tester/**` `src/components/GitlabCiValidatorPlayground.astro` |
| Mia Torres | `src/components/CertificateDecoderPlayground.astro` `src/components/ToolsCatalog.astro` `src/components/CommandPalette.astro` `src/components/MegaMenu.astro` `src/components/ToolCrossLinks.astro` `src/components/SearchPage.astro` `src/lib/palette/**` `src/styles/global.css` `src/pages/404.astro` `src/i18n/ui/en.ts` `src/i18n/pages/en.ts` |
| Lena Park | `src/pages/*.astro` `src/pages/learn/**` `src/pages/mission-90/**` `src/pages/chmod-calculator/[octal].astro` `src/pages/de/chmod-calculator/[octal].astro` `src/pages/es/chmod-calculator/[octal].astro` `src/pages/fr/chmod-calculator/[octal].astro` `src/pages/pt-br/chmod-calculator/[octal].astro` `src/pages/cron-expression-tester/[slug].astro` `src/pages/llm-vram-calculator/[model].astro` `src/data/variants/cron.ts` `src/data/roadmaps.ts` `src/content/mission90/**` `src/content/guides/**` `src/content/blog/en/learn-devops-in-90-days.md` `src/components/mission90/MissionDay.astro` `src/components/page/InfoPage.astro` `src/components/tests/TestRunner.astro` `src/components/ToolPipeline.astro` `src/components/FaqList.astro` `src/components/mission90/M90DayCheck.astro` `src/lib/learn/learn.test.ts` `src/components/*Playground.astro` |
| Julien Moreau | `src/data/tool-faqs/**` `src/data/tool-faqs.test.ts` `src/data/tool-faqs.frozen.test.ts` `src/pages/de/**` `src/pages/es/**` `src/pages/fr/**` `src/pages/pt-br/**` `src/i18n/ui/de.ts` `src/i18n/ui/es.ts` `src/i18n/ui/fr.ts` `src/i18n/ui/pt-br.ts` `src/i18n/pages/de.ts` `src/i18n/pages/es.ts` `src/i18n/pages/fr.ts` `src/i18n/pages/pt-br.ts` `src/lib/gha-validator/messages/de.ts` `src/lib/gha-validator/messages/es.ts` `src/lib/gha-validator/messages/fr.ts` `src/lib/gha-validator/messages/pt-br.ts` `src/content/blog/de/**` `src/content/blog/es/**` `src/content/blog/fr/**` `src/content/blog/pt-br/**` |
| Daniel Okafor | `scripts/diagram-src/**` `scripts/blog-hero-icons.mjs` `public/blog/**` |
| The writer named by Daniel Brooks, one for each post | `src/content/blog/en/**` |
<!-- owners:end -->

**After the build waves** [decisions.md](decisions.md) and [texts.md](texts.md) count where they differ from this table: in the content stage Hannah Weiss has the English tool pages and `src/data/` without the FAQ. Rohan Deshmukh made the last small repairs in `src/components/RegexLogTesterPlayground.astro`, `src/lib/regex-tester/**`, `src/components/GithubActionsExpressionPlayground.astro`, `src/lib/cert-chain/chain.ts` with its test, and `src/lib/cron-tester/verify.test.ts`.

**Nobody** changes `CLAUDE.md`, `package.json`, `package-lock.json`, `src/data/site.ts`, `public/_headers` or `public/_redirects`.

**Clashes and gaps, and how they were settled [O]**

| Clash or gap | Decision |
|---|---|
| English tool pages had no owner, although three groups need them | Lena Park |
| Translated page files: "every translation" is Julien Moreau, the chmod copies are Lena Park | Julien Moreau has the folders; Lena Park has the four named `[octal].astro` files |
| `src/lib/gha-validator/` is mine, but its texts in four languages are translations | Julien Moreau has the four files. I have `messages/en.ts` |
| `JwtDecoderPlayground.astro`: the engine is Soo-ah Han's, the phone points are Lena Park's | Lena Park. JWT-1 needs no change there |
| `CertificateDecoderPlayground.astro` is in no phone point | Mia Torres alone |
| `src/i18n/ui` and `src/i18n/pages`: each string would have had two owners | English Mia Torres, the others Julien Moreau. A missing translation falls back to English, so nobody waits |
| Courses get links from P4 (Lena Park) and from the posts (days 27 and 30) | Lena Park enters all. The writer of the post sends the sentence |
| Links to new posts inside posts that do not change otherwise | The writer of that post, or, if it has none, the writer of the new post |
| Raw backticks in two `render.ts` files | The owner of the folder, with the other changes there |
| One line reader for CIDR-1 and SPLIT-1 had no place | New file `src/lib/ip-lines.ts`, Soo-ah Han. `ip-core.ts` stays strict |
| The list of allowed differences for the search comparison | Rohan Deshmukh, `scripts/seo-allow/growth-2027-01.json`, in the format of its [README](../../../scripts/seo-allow/README.md) |

---

## 6. Privacy and search

### 6.1 What must never leave the browser

"Link" is the address that "Copy link" makes. The address bar follows this rule:

**Where a visitor pastes a whole file, a log or free text for a program, typing, an example or Run never writes that text into the address.** Only a press on "Copy link" makes the link. Links that exist today open as before. When a page was opened from a link and the text then changes, the old part after `#` is removed.

| Tools | Who |
|---|---|
| jq playground, token counter | Oleksandr Kovalenko |
| Dockerfile linter, label selector tester, systemd validator | Lena Park |
| Loki alert tester, Alertmanager tester, relabel tester, regex tester | Sofia Lindqvist |
| GitLab CI validator | Tunde Bakare |
| GitHub Actions validator, GitHub Actions expression tester | Rohan Deshmukh |

Tools with one short value (an address, a cron line, a query, a size) write the address as today. Each owner proves the rule in the browser before and after.

| Addition | Never leaves, never stored | What a link may hold |
|---|---|---|
| Rank 7 | – | The mask or address, as today |
| Rank 11 | The Terraform lines | The parent block, as today |
| Rank 12 | The workflow and its findings. GitHub's page is text, not a request | The workflow, as today, but only after "Copy link". The address bar is never written |
| Rank 14 | Certificate, names, issuer, serial number, fingerprint, time of issue, the renewal command | The day of issue, the lifetime in days and the rule. Keys and limits in TB, section 3. The address bar is never written |
| Rank 16 | – | The mode, as today. The umask is not in it |
| Rank 17 | Certificate and host name, and every message made from them | Nothing |
| Rank 20 | The Secret, its decoded values **and the names of its keys**. No last input, no snapshot | Nothing |
| Rank 8 | Text only | – |
| P3 | The typed search words go only into our own address `/search/?q=` after a click | The words |
| P9 | The input, the result and the page's `#` part. Both addresses are fixed text | – |

**Tester, for every addition:** record all requests in the browser, type a marker word, press every button. The marker appears in no request, not in `localStorage` or `sessionStorage`, and in no address except where the table allows it. New requests go only to our own files in `/_astro/`. `public/_headers` does not change.

### 6.2 Addresses, titles, descriptions, links

- **No existing title, address, canonical address, `h1`, language link or redirect changes.**
- **`noindex` goes on three pages that exist today:** `/blog/tag/tls/`, `/blog/tag/certificates/` and `/blog/tag/yaml/`. With the new posts they list three posts or more. They enter the sitemap and the site search and get the site's own structured data.
- **The descriptions of seven tag pages** change their number of posts: `tls` and `certificates` 4, `yaml` 3, `developer-experience` 5, `debugging` 7, `devops` 8, `security` 10. The sentence stays.
- **Two descriptions of posts change**, word for word as in [section 7 of the brief](brief.md#7-what-a-search-engine-can-see): `github-actions-cron-timezone-utc` and `kubernetes-oomkilled-exit-code-137`. Both are English only.
- **20 new addresses:** four posts in five languages. No other address is new.
- **FAQ data changes** on the pages of the brief's table, and of 4.8 and 4.9 here.
- **How-to data** changes in five languages for the systemd validator, cron to systemd and the Alertmanager tester, because sentences in their steps are corrected (texts.md, P10, P14, P19).
- **One more hidden line** on every tool page with a snapshot bar, the pages for a single value included (`/chmod-calculator/755/`, `/subnet-calculator/16/`): the status "Snapshot saved.". On `/tools/` the link to the site search is hidden until a search finds no tool.
- **Links:** only new ones, from the brief's table. No link is removed.
- **Headings:** "Every week ends in a broken system." is an `h2` and changes (P6).
- **New dates in the sitemap** for the about, contact and privacy pages, if their shared source file changes.
- **Check:** `npm run seo:diff` against commit `3dfb4af` with the list of allowed differences. Each entry names its reason. Any other difference is a fault.

---

## 7. Facts for the jq post

Run on 2027-01-01 with the program jq 1.8.2 for Windows and with the engine of our playground, which is also jq 1.8.2. Both give the same [M]. Manual: [jq 1.8](https://jqlang.org/manual/v1.8/).

### The three shapes

**Shape 1: the list is the whole file.** `in.json`: `[{"name":"web"},{"name":"db"}]`

| Command | Exact output | Manual |
|---|---|---|
| `jq '.name' in.json` | `jq: error (at in.json:0): Cannot index array with string ("name")` | [Object index](https://jqlang.org/manual/v1.8/#object-identifier-index) |
| `jq -r '.[].name' in.json` | `web`<br>`db` | [Iterator](https://jqlang.org/manual/v1.8/#array-object-value-iterator) |
| `jq -r '.[0].name' in.json` | `web` | [Array index](https://jqlang.org/manual/v1.8/#array-index) |
| `jq -c 'map(.name)' in.json` | `["web","db"]` | [map](https://jqlang.org/manual/v1.8/#map-map_values) |

**Shape 2: the list is inside an object.** `in.json`: `{"items":[{"name":"web"},{"name":"db"}]}`

| Command | Exact output |
|---|---|
| `jq '.items.name' in.json` | `jq: error (at in.json:0): Cannot index array with string ("name")` |
| `jq -r '.items[].name' in.json` | `web`<br>`db` |
| `jq -c '.items \| map(.name)' in.json` | `["web","db"]` |

**Shape 3: a list inside a list.** `in.json`: `{"Reservations":[{"Instances":[{"InstanceId":"i-1"}]}]}`

| Command | Exact output |
|---|---|
| `jq '.Reservations[].Instances.InstanceId' in.json` | `jq: error (at in.json:0): Cannot index array with string ("InstanceId")` |
| `jq -r '.Reservations[].Instances[].InstanceId' in.json` | `i-1` |

### Beside them

| Input | Command | Exact output |
|---|---|---|
| Shape 1 | `jq -c 'select(.name == "web")' in.json` | The same error as in shape 1 |
| Shape 1 | `jq -c '.[] \| select(.name == "web")' in.json` | `{"name":"web"}` |
| Shape 1 | `jq '.name?' in.json` | Nothing, exit code 0. **It hides the fault, it does not repair it** |
| Shape 2 | `jq -c '.items \| type' in.json` | `"array"` ([type](https://jqlang.org/manual/v1.8/#type)) |
| Shape 2 | `jq -c 'map_values(type)' in.json` | `{"items":"array"}` |
| `{"items":null}` | `jq '.items[]' in.json` | `jq: error (at in.json:0): Cannot iterate over null (null)` |
| `{"items":null}` | `jq -c '[.items // [] \| .[]]' in.json` | `[]` ([`//`](https://jqlang.org/manual/v1.8/#alternative-operator)) |
| `{"user":"ann"}` | `jq '.user.name' in.json` | `jq: error (at in.json:0): Cannot index string with string ("name")` |
| `{"body":"{\"id\":7}"}` | `jq '.body \| fromjson \| .id' in.json` | `7` |

- **Every error** goes to the error output, the normal output stays empty, and the exit code is 5.
- **The place in brackets:** `(at in.json:0)` from a file, `(at <stdin>:0)` from a pipe. Our playground shows only the part from "Cannot" on.
- **On Windows** these lines work in Git Bash as they stand. In Windows PowerShell 5.1 the ones without `"` inside work too, but `select(.name == "web")` fails: PowerShell removes the inner quotes, and jq says `web/0 is not defined` [M]. `cmd` does not know single quotes [O].
- **Older versions** may print the message without the brackets around the name. I ran only 1.8.2, so the post says "jq 1.8.2".

---

## 8. Size budgets

**How:** `npm run build`, then the files of `dist/_astro/` with Node's `gzipSync(data, { level: 9 })`, without a file name inside. Before: [baseline/page-weight.tsv](baseline/page-weight.tsv) from commit `3dfb4af`, method in [its README](baseline/README.md). After: the same on the finished build. "Limit" is the growth of that page's own files.

| Addition | Measured [M] | Limit | If it is exceeded |
|---|---|---|---|
| Rank 12, validator engine | 16,374 → 17,195 bytes, finished engine with package 0, in my bundle; 15,881 in the real build | **17,200 bytes** for the whole engine. The old limit was 16,500 | Shorten the list: drop the oldest names first |
| Rank 12, one language file | English 1,631 → 1,784 | + 250 bytes | Shorten the detail |
| Rank 7 | + 498 bytes with SHARED-1 and SHARED-3, finished | + 500 bytes | – |
| Rank 11 | + 527 bytes with SPLIT-1, finished | + 700 bytes [E] | – |
| LP1, LP2, LP9, Dec B6 | + 1,379 bytes, finished | **+ 1,500 bytes.** 700 was set before all repairs were counted; the code loads only when the tool is used | – |
| AM1 to AM4, Dec B8 | + 1,349 bytes, finished | **+ 1,500 bytes.** 600 was set before all repairs were counted; the code loads only when the tool is used | – |
| Rank 14 | 6,071 bytes: engine, HTML and examples, without the panel's script and styles | **10,240 bytes**, as a file of its own that loads when the mode is opened [E] | Tell Rohan Deshmukh before shipping |
| Rank 16 | About 3.0 KB, of which 1,859 bytes load only when the tool starts | **+ 3,072 bytes.** 1,536 was an estimate made before the text was written; raised by Daniel Brooks | Shorten the text |
| Rank 17 | 1,654 bytes, without the page part | **3,072 bytes**, loaded with the first check of a host name [E] | – |
| Rank 20 | 4,502 bytes in all: 1,567 with the page, the rest with the first `:` typed or pasted | **+ 4,608 bytes.** 2,560 was an estimate; raised by Daniel Brooks. No YAML library on the page at the start | Load it on use |
| Rank 8 | – | No script. HTML only | – |
| P3, P9, phone S2 | – | + 1,024 bytes on each page in all [E] | – |

**Every other page:** at the first load no more than 1,024 bytes above the baseline.

---

## 9. Decisions and open points

**My decisions [O]**

1. **A bare mask** is read only from `/8` up. From `/0` to `/7` the same text can be an address.
2. **A bare wildcard mask** from `/8` to `/31` is an error that names the prefix, not a guess.
3. **Receivers are checked only when the file has a `receivers:` list.** Time intervals are checked the same way.
4. **A second query is refused** with one text in both directions. We do not try to convert both halves.
5. **Runner names:** no clock. `macos-15` is only an info until 2027-08-02. Matrix values are followed in the simple form only.
6. **The validator's size limit** rises from 16,500 to 17,200 bytes.
7. **Ctrl+K** matches loosely from four letters on. Names alone would still give nonsense for `tls` and `csr` [M].
8. **Terraform lessons** go to the roadmap stage "Cloud".
9. **Owners:** the table in 5.2.
10. **The number 440** and the four languages of rank 12 belong to wave 2, not to the texts of wave 3.

**Different from the brief or the research**

- JWT-1 changes two tests, not one. DR2 changes one test, not two.
- The 50th page with raw backticks is a broken table in the Linux guide.
- `guid` in Ctrl+K still gives the Actions validator. That needs everyday words in the tool list, which is step 2 of P1 and not in this goal.
- Somebody else now checks runner names too: [Versyka](https://versyka.com/github-actions-deprecations) reads a workflow in the browser. The research said that no checker came up. The page refuses scripts (answer 402), so I saw it only through a search result's text. It is no reason to leave rank 12 out.

**Open:** nothing in this spec. The writers of the posts and the limits of ranks 16 and 20 are decided, see [decisions.md](decisions.md).
