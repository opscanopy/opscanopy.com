# Verify, weight, speed and accessibility: growth, January 2027

**Result of the second check: PASS.** Devika Menon, 2 January 2027. Branch `growth/2027-01`, repaired build against the live version 3dfb4af. I changed no product file.

- **Blocking time of the certificate page is back at the old level:** 160 ms against 152 ms, before the repair 358 (S1).
- **Its largest paint is still later** on the strongly slowed phone, by about 0.8 s. With only the network slowed it is 8 ms. I do not expect a visitor to notice, and it does not stop the release (S2).
- **The "Browser (…)" choice appears without moving anything,** whichever way a visitor comes.
- **A1, A2, A3 and T1 are closed.** All size limits are kept.
- **Two new low points,** both can wait: S2 and S3.
- **Sizes of the final build,** added by Daniel Brooks, 2 January 2027: three small repairs came after this measurement, in the code that every tool shares. Each tool page is **277 bytes** larger than the tables below say. So the shared part is about 1,473 bytes, the Docker page grew by 5,338 and the certificate page by 8,521 (257,255 → 265,776, 3.3 percent). Rohan Deshmukh found the first 131 of them. The limits that count now stand at the end of [decisions.md](../../plans/growth-2027-01/decisions.md). [M]

[M] measured, [E] estimate, [O] opinion. Sections 1 to 6 below are the **first check** of the same morning, on the build before the repairs. They are history: their limits and their result "FAIL" are replaced by this part.

## A. Second check, after the repairs

New build: `dist-release`. Old build: 3dfb4af, as before. Between the first and the second build only five script and style files changed in size: the page scripts of the certificate decoder (+55 bytes), the label selector tester (+35) and the systemd validator (+30), the decoder's styles (+21), and the shared style file (+15). Everything else I measured in the first check therefore still holds. [M]

### Findings

| No. | First check | Now | Proof [M] |
|---|---|---|---|
| S1 | The certificate page blocked 230 ms longer while loading | **Closed on phones.** The page no longer asks for the time zone while loading, at nine phone sizes from 320 × 568 to 430 × 932. On tablets and tall windows it still does, see S3 | Tables below |
| A1 | Five check boxes without a name in the YAML post | **Closed** in five languages | No check box left, five plain points in each post. axe finds nothing on them |
| A2 | The summary line was cut off | **Closed** for both panels | Nothing cut at 320, 360, 640 (200 % zoom), 760, 820, 1024 and 1280 px. One line at 1280, two from 640 to 1024, three to four at 360. The tool's name beside it is shortened with "…" from 640 to 1024 px; that is fine, the page heading gives it |
| A3 | The line about the link stayed without a link | **Closed** | Seven widths: shown with "Copy link", gone after "From the certificate above", back after the first example |
| T1 | Cron lines broke over three to four lines at 360 px | **Closed** in five languages | Every cron line stays on one line, the highest row fell from 185 to 89–113 px. None of the 74 post pages with tables is wider than the screen |
| W1, W2, W3 | Three size limits exceeded | **Closed** by the new limits | Table below |

**Tables that became wider with T1,** all at 360 px, in frames that scroll and take the keyboard: jq post 334 → 370 px, YAML post 337 → 385, `chown-command-linux` 328 → 345, `convert-docker-run-to-compose` 456 → 498, `test-github-actions-locally` 328 → 371. That is one more than I had named before. I looked at all of them in English: the first column reads better, the last column starts at the edge as a hint to scroll. In the other languages the widths differ by a few pixels.

axe-core on the renewal card (error, certificate, client messages), the renewal post, the YAML post in five languages and the privacy page in English and German, at 360 px dark and 1280 px light: no finding.

### Size

Same method as in section 1, gzip.

| Page | HTML | Script | Style | First load, old → new | Growth |
|---|---|---|---|---|---|
| `/` | +152 | +618 | +234 | 226,464 → 227,468 | +1,004 |
| `/certificate-decoder/` | +3,548 | +3,700 | +996 | 257,255 → 265,499 | +8,244 |
| `/kubernetes-label-selector-tester/` | +336 | +1,089 | +234 | 383,062 → 384,721 | +1,659 |
| `/systemd-unit-validator/` | +338 | +1,056 | +234 | 364,204 → 365,832 | +1,628 |
| `/docker-run-to-compose/` | +300 | +4,491 | +270 | 375,208 → 380,269 | +5,061 |
| `/privacy/` | +378 | +534 | +234 | 192,831 → 193,977 | +1,146 |
| `/blog/lets-encrypt-64-day-certificates/` (new) | 29,552 | 7,666 | 21,041 | – → 216,491 | – |
| `/blog/yaml-mapping-values-are-not-allowed/` (new) | 29,737 | 7,666 | 21,041 | – → 216,676 | – |

Fonts: no change on any page. Every page not listed has 15 bytes more than in section 1.

| Part | Limit | Measured | Result |
|---|---|---|---|
| Docker page | 5,120 | 5,061 | kept, 59 left |
| Renewal check, loads on entering the card | 11,264 | 10,721 | kept, 543 left |
| Shared part on a tool page | 1,280 | about 1,196 (956 script and styles, about 240 HTML) | kept |
| LogQL helper, engine | 1,500 | 1,485 | kept |
| Alertmanager tester, engine | 1,500 | 1,173 | kept |
| Kubernetes Secret | 4,608 | 4,276 | kept |
| umask | 3,072 | 2,973 | kept |
| Client messages | 3,072 | 1,613 | kept |
| Validator engine; one language file | 17,200; +250 | 17,183; +199 at most | kept |
| Bare mask; `cidrsubnet` lines | +500; +700 | +369; +562 | kept |

### Speed of `/certificate-decoder/`

Same settings as in section 2. 25 pairs, old and new in turns, in five blocks with a warm-up pair each. Before and after every block I checked that no test run or build was active on the computer; one block that overlapped other tests is not counted. Medians in ms, lowest and highest in brackets. [M]

| Slowed phone, processor "4 times slower" | Old | New | Difference within the pairs | First check |
|---|---|---|---|---|
| Blocking | 152 [0–329] | 160 [17–502] | +7, higher in 14 of 25: **no difference** | +230, higher in 34 of 36 |
| Largest paint | 5,764 [3,324–7,488] | 7,264 [3,084–8,972] | +772, later in 18 of 25: **still slower** | +834, later in 32 of 36 |
| First paint | 3,136 [1,724–4,124] | 3,892 [1,816–5,048] | +344, later in 17 of 25: could be chance | +302, later in 29 of 36 |
| Layout shift | 0 | 0 | 0 | 0 |

| Same phone and network, processor not slowed, 12 pairs | Old | New | Difference within the pairs |
|---|---|---|---|
| Blocking | 0 [0–0] | 0 [0–34] | 0 |
| Largest paint | 2,072 [2,004–2,136] | 2,074 [2,048–2,316] | +8 |
| First paint | 1,126 [1,080–1,236] | 1,162 [1,120–1,608] | +30 |
| Layout and styles | 269 [229–388] | 332 [290–437] | +59 |

**Would a visitor notice the later paint?** Hardly. [O] The emulated slowdown exaggerates: layout takes 269 ms without it and 3,159 ms with it, which is about 12 times and not 4. A phone that really is four times slower than this computer would need about a quarter of a second more. [E] The heading and the input are there before that; only the decoded result comes later. A measurement on a real phone would settle it.

### How the "Browser (…)" choice appears

Measured at 360 × 740 with touch and at 1280 × 900, with the zones Asia/Kolkata, America/Catamarca, America/Buenos_Aires and UTC. I recorded the place of every control of the card in the frame before and after the button arrives. [M]

| Way into the card | When the button arrives | What moves |
|---|---|---|
| Scrolling; a hard swipe straight to the field | One frame after the card comes near; 265 ms on the slowed processor. Its row is then still more than 1,200 px down | nothing |
| Tab from the decoder; Shift+Tab from the end of the page | Before the focus reaches the time zone. In the Tab order it stands after "UTC" and before the field | nothing |
| The line under the decoder's input | While the page scrolls. The focus stays on the heading | nothing |
| A shared link | While the page scrolls to the card. Pressed if the link names the same zone, otherwise not. The zone of the link stays in the field | nothing |
| Reload in the middle of the card, or a jump straight to the field | At once, beside "UTC" | nothing |
| Browser in UTC | No second button, as intended | – |

On a phone the row of choices scrolls sideways instead of wrapping, so even a long name cannot push the field down.

### New findings

| No. | Page, steps | What happens, what should happen | Proof and cause | Severity, size | Repair |
|---|---|---|---|---|---|
| S2 | `/certificate-decoder/` on a slow phone | The result is painted later than on the live version | Tables above. The page has 1,797 elements instead of 1,615; 144 of the new ones are the card. While loading, the browser lays out the whole page several times: 1,238 items instead of 882, and once more than before [M]. That this explains the whole delay is likely, not proven [E] | Low, M | None before the release. Later: put the form and the result of the card into the page only when it comes near. Drawing it late with `content-visibility` brought no clear gain in the first check |
| S3 | `/certificate-decoder/` at 768 × 1024, 1280 × 900, 1440 × 900 or 1920 × 1080, load the page | The time zone is still asked while loading. It should wait here too | Until the decoder has painted its result the page is short, so the card starts 1,084 px down (1,147 on the tablet) and counts as near. At 1280 × 720 and on phones it does not. `CertificateDecoderPlayground.astro`, `nearby.observe(root)` [M]. It costs 34 ms on a computer | Low, S | Start watching after the decoder has painted: `void decoderReady.then(() => nearby.observe(root));`. Not tried [E] |

### Not checked

As in section 5: real phones, a real screen reader, Firefox, Safari and the live site. That the label selector tester and the systemd validator no longer store a credential is the finding of Zara Hassan; I measured only their size.

**PASS.** Every finding I wanted repaired is closed, every limit is kept, and nothing that is left stops the release.

---

# First check, before the repairs (history)

**Result of the first check: FAIL, because three agreed size limits are exceeded.** Devika Menon, 2 January 2027. Branch `growth/2027-01`, final build (726 pages) against the live version 3dfb4af. I changed no product file.

- **Size:** the Docker page grew by 5,045 bytes (limit 4,608), the renewal check loads 10,721 (limit 10,240), and 27 of the 40 pages without an addition are above 1,280. All other limits are kept. No page grew by more than 3.2 %, and no fonts were added.
- **Speed:** the certificate decoder became measurably slower on a slowed phone. One call in the new renewal check blocks the page, and the new card costs drawing time. The other four pages show no measurable change.
- **Accessibility:** everything new works by keyboard, at 360 px and at 200 % zoom, and its contrast is sufficient in both themes. I found no barrier and no high fault.
- **The broken cron lines at 360 px** need no repair before the release. The repair is one line of CSS, tried on all 74 post pages with a table.
- **What turns this into a PASS:** Daniel Brooks accepts the measured sizes, or W1, W2 and W3 are repaired. Visitors will not notice these bytes, so I would accept them, and repair S1 first. [O]

[M] measured, [E] estimate, [O] opinion.

## 1. Page weight

**Method [M].** The same as for `baseline/page-weight.tsv`: local server, new Chrome profile at 1280 × 900, service worker off, other hosts blocked. I open the page, wait until the network is quiet, and list every file the browser asked for. Each file is packed from disk with Node's `gzipSync`, level 9; fonts count as they are. Pictures are not in the sum. My old figures for the home page, `/tools/` and the Docker converter equal the baseline to the byte.

"1,280 bytes" is the limit for pages without an addition.

| Page | HTML | Script | Style | Fonts | First load, old → new | Growth | 1,280 bytes |
|---|---|---|---|---|---|---|---|
| `/` | +151 | +618 | +219 | 0 | 226,464 → 227,452 | +988 | kept |
| `/tools/` | +203 | +519 | +219 | 0 | 207,012 → 207,953 | +941 | kept |
| `/loki-alert-rule-tester/` | +225 | +1,348 | +219 | 0 | 374,844 → 376,636 | +1,792 | **over by 512** |
| `/cve-ignore-converter/` | +236 | +1,244 | +219 | 0 | 375,053 → 376,752 | +1,699 | **over by 419** |
| `/ip-address-converter/` | +316 | +1,301 | +219 | 0 | 229,046 → 230,882 | +1,836 | **over by 556** |
| `/cidr-checker/` | +272 | +1,347 | +219 | 0 | 229,365 → 231,203 | +1,838 | **over by 558** |
| `/mac-address-formatter/` | +232 | +931 | +273 | 0 | 225,954 → 227,390 | +1,436 | **over by 156** |
| `/reverse-dns-ptr/` | +237 | +928 | +219 | 0 | 224,513 → 225,897 | +1,384 | **over by 104** |
| `/subnet-splitter/` | +474 | +1,656 | +358 | 0 | 225,403 → 227,891 | +2,488 | addition: rank 11 |
| `/jwt-decoder/` | +332 | +865 | +232 | 0 | 242,790 → 244,219 | +1,429 | **over by 149** |
| `/timestamp-converter/` | +246 | +1,095 | +279 | 0 | 228,348 → 229,968 | +1,620 | **over by 340** |
| `/base64-encoder-decoder/` | +654 | +2,135 | +539 | 0 | 227,375 → 230,703 | +3,328 | addition: rank 20 |
| `/hash-generator/` | +252 | +762 | +219 | 0 | 224,123 → 225,356 | +1,233 | kept |
| `/kubernetes-resource-calculator/` | +240 | +752 | +219 | 0 | 225,226 → 226,437 | +1,211 | kept |
| `/github-actions-expression-tester/` | +217 | +3,098 | +219 | 0 | 382,606 → 386,140 | +3,534 | **over by 2,254** |
| `/docker-run-to-compose/` | +299 | +4,491 | +255 | 0 | 375,208 → 380,253 | +5,045 | own limit |
| `/gitlab-ci-validator/` | +301 | +1,116 | +219 | 0 | 375,600 → 377,236 | +1,636 | **over by 356** |
| `/prometheus-relabel-tester/` | +237 | +1,533 | +219 | 0 | 377,035 → 379,024 | +1,989 | **over by 709** |
| `/alertmanager-route-tester/` | +303 | +2,709 | +219 | 0 | 374,073 → 377,304 | +3,231 | own limit |
| `/uuid-ulid-generator/` | +229 | +389 | +219 | 0 | 222,391 → 223,228 | +837 | kept |
| `/case-converter/` | +239 | +722 | +219 | 0 | 220,889 → 222,069 | +1,180 | kept |
| `/slugify/` | +254 | +721 | +219 | 0 | 221,727 → 222,921 | +1,194 | kept |
| `/chmod-calculator/` | +1,221 | +3,126 | +281 | 0 | 224,679 → 229,307 | +4,628 | addition: rank 16 |
| `/json-yaml-converter/` | +979 | +4,687 | +243 | 0 | 381,341 → 387,250 | +5,909 | **over by 4,629** |
| `/url-encoder-decoder/` | +254 | +1,769 | +234 | 0 | 237,672 → 239,929 | +2,257 | **over by 977** |
| `/data-size-converter/` | +241 | +721 | +219 | 0 | 231,928 → 233,109 | +1,181 | kept |
| `/dockerfile-linter/` | +251 | +917 | +217 | 0 | 363,399 → 364,784 | +1,385 | **over by 105** |
| `/jq-playground/` | +558 | +1,059 | +219 | 0 | 384,500 → 386,336 | +1,836 | **over by 556** |
| `/certificate-decoder/` | +3,540 | +3,645 | +960 | 0 | 257,255 → 265,400 | +8,145 | addition: ranks 14, 17 |
| `/grafana-dashboard-validator/` | +340 | +1,357 | +217 | 0 | 375,048 → 376,962 | +1,914 | **over by 634** |
| `/kubernetes-label-selector-tester/` | +336 | +1,054 | +219 | 0 | 383,062 → 384,671 | +1,609 | **over by 329** |
| `/systemd-unit-validator/` | +337 | +1,026 | +219 | 0 | 364,204 → 365,786 | +1,582 | **over by 302** |
| `/terraform-plan-summarizer/` | +289 | +792 | +219 | 0 | 244,655 → 245,955 | +1,300 | **over by 20** |
| `/llm-vram-calculator/` | +576 | +724 | +219 | 0 | 228,816 → 230,335 | +1,519 | **over by 239** |
| `/llm-token-counter/` | +247 | +1,236 | +219 | 0 | 224,913 → 226,615 | +1,702 | **over by 422** |
| `/aws-iam-policy-generator/` | +238 | +1,135 | +219 | 0 | 262,041 → 263,633 | +1,592 | **over by 312** |
| `/github-actions-validator/` | +574 | +2,555 | +219 | 0 | 390,632 → 393,980 | +3,348 | addition: rank 12 |
| `/cron-expression-tester/` | +469 | +1,005 | +219 | 0 | 235,306 → 236,999 | +1,693 | **over by 413** |
| `/cron-to-systemd/` | +602 | +1,026 | +238 | 0 | 345,969 → 347,835 | +1,866 | **over by 586** |
| `/regex-log-tester/` | +245 | +1,077 | +219 | 0 | 345,421 → 346,962 | +1,541 | **over by 261** |
| `/env-example-checker/` | +630 | +722 | +219 | 0 | 342,290 → 343,861 | +1,571 | **over by 291** |
| `/logql-promql-helper/` | +427 | +2,206 | +219 | 0 | 344,116 → 346,968 | +2,852 | own limit |
| `/promql-explainer/` | +239 | +1,348 | +219 | 0 | 366,650 → 368,456 | +1,806 | **over by 526** |
| `/subnet-calculator/` | +424 | +1,679 | +219 | 0 | 232,505 → 234,827 | +2,322 | addition: rank 7 |
| `/blog/github-actions-if-condition-always-true/` | -454 | +389 | +219 | 0 | 215,026 → 215,180 | +154 | kept |
| `/blog/unifying-cve-ignore-files/` | +517 | +389 | +219 | 0 | 212,200 → 213,325 | +1,125 | kept |
| `/blog/x509-certificate-signed-by-unknown-authority/` | +492 | +389 | +219 | 0 | 214,482 → 215,582 | +1,100 | kept |
| `/learn/guides/linux-for-devops/` | +244 | +389 | +219 | 0 | 385,837 → 386,689 | +852 | kept |
| `/mission-90/` | +109 | +389 | +219 | 0 | 230,079 → 230,796 | +717 | kept |
| `/blog/jq-cannot-index-array-with-string/` (new) | 29,694 | 7,666 | 21,026 | 158,232 | – → 216,618 | – | – |
| `/blog/certificate-name-mismatch/` (new) | 29,656 | 7,666 | 21,026 | 158,232 | – → 216,580 | – | – |
| `/blog/yaml-mapping-values-are-not-allowed/` (new) | 29,787 | 7,666 | 21,026 | 158,232 | – → 216,711 | – | – |
| `/blog/lets-encrypt-64-day-certificates/` (new) | 29,551 | 7,666 | 21,026 | 158,232 | – → 216,475 | – | – |

The four new posts also load 3.3 to 4.5 KB of pictures each.

**Where the growth comes from**

| Shared part | Bytes | On |
|---|---|---|
| Search palette +122, Tools menu +137, site search +130, style file +219 | 608 | every page |
| Snapshots and address bar: `wire.ts` +231, `snapshots.ts` +102 | 333 | every tool page |
| HTML: "Wrong result? Tell us" and similar | about 240 | every tool page |
| **Sum on a tool page** | **about 1,181** | leaves about 100 bytes for a tool's own repairs |
| js-yaml 4.3.2 → 4.4.0 | +345 | every page that reads YAML |

So the limit of 1,280 holds the shared part only. The 27 pages above it each have repairs of their own. The largest:

- `/json-yaml-converter/` +5,909: repairs in the tool, its text, and `json-fault.js` (1,184), which loads even when there is no fault.
- `/github-actions-expression-tester/` +3,534: repairs in its engine.
- `/url-encoder-decoder/` +2,257: repairs in the tool and its page script.

### Limits of the first check (see part A for the limits that count)

| Part | Limit | Measured | Result |
|---|---|---|---|
| Pages without an addition | 1,280 | 13 pages 154 to 1,233; 27 pages 1,300 to 5,909 | **exceeded on 27 of 40** |
| Docker page | 4,608 | 5,045 | **exceeded by 437** |
| LogQL helper | 1,500 | 1,485 (engine); page in all 2,852 | kept |
| Alertmanager tester | 1,500 | 1,173 (engine); page in all 3,231 | kept, see note 1 |
| Kubernetes Secret | 4,608 | 4,276 (1,413 with the page, 2,863 later) | kept, see note 2 |
| umask | 3,072 | 2,973 (script, styles and HTML of the block) | kept, see note 2 |
| Renewal check | 10,240 | 10,721 | **exceeded by 481** |
| Client messages | 3,072 | 1,613 | kept |
| Validator engine | 17,200 | 17,183 | kept, 17 bytes left |
| Validator, one language file | + 250 | + 155 (en) to + 199 (fr, pt-br) | kept |
| Bare mask, subnet calculator | + 500 | + 369 (engine) | kept |
| `cidrsubnet` lines, splitter | + 700 | + 562 (script and styles) | kept |
| 20 search phrases | no script | HTML only | kept |

1. The LogQL and Alertmanager limits were set on the engine alone, so I compare the engine. With the code that starts the Alertmanager engine and the page script it is 1,987, which would be 487 over. The reason given for both limits, "the code loads only when the tool is used", is wrong: both engines load when the page opens. That was so before this goal too.
2. Without the page's extra text. With all HTML of the page, the Secret view is about 5,006 and umask about 3,447.
3. **Docker:** engine +2,138, `link-note` +777, `hash-state` +312, js-yaml +345, page script +197, styles +36, HTML +299, shared code +941. Rohan Deshmukh's estimate of 4,601 was made before js-yaml 4.4.0 and the last shared changes; they explain the difference. Without the shared part the page grew by 4,104.
4. **Renewal check:** `renewal` 4,782, `renewal-render` 1,440, cron engine 3,757, `wall-clock` 742. Packed as one file it would be 9,773, which is why the earlier estimates (10,048 and 10,134) were under the limit. 6,222 are its own; the other two belong to the cron tester and are not downloaded again there.

### What each addition costs

For the founder. Sizes are downloads; a tool page weighs 220 to 390 KB in all.

| Addition | Cost | When it loads |
|---|---|---|
| Renewal check | 7.0 KB, then 10.7 KB | 7.0 KB with the certificate page; 10.7 KB when a visitor enters the card |
| Client messages | 1.6 KB | only when a host name does not match the certificate |
| umask | 3.0 KB | with the chmod page |
| Kubernetes Secret view | 1.4 KB, then 2.9 KB, plus the YAML reader of 14.5 KB | 1.4 KB with the Base64 page; the rest at the first `:` typed or pasted |
| `cidrsubnet` lines | 1.3 KB | with the splitter page |
| Bare masks | 1.1 KB | with the subnet calculator |
| Old runner names and near misses in the Actions validator | 2.2 KB | with the validator page |
| Notes of the LogQL helper | 1.5 KB | with the page |
| Repairs in the Alertmanager tester | 2.0 KB | with the page |
| Note about secrets and new options in the Docker converter | 4.1 KB | with the page |
| 20 search phrases | 0.1 to 0.4 KB for each page | with the page, text only |
| Shared repairs (search, menu, snapshots, feedback line) | 1.2 KB on a tool page, 0.6 KB elsewhere | with the page, then kept by the browser |
| Four new posts | 216 to 217 KB each, of which 158 KB are the fonts every page uses | with the post |

Everything else that loads later is unchanged: the token counter still fetches 1,006,685 bytes on first use.

## 2. Speed on a slowed phone

**Method [M].** 360 × 740, touch, processor slowed 4 times, 150 ms delay, 1.6 Mbit/s, empty cache. Old and new take turns in the same browser, 9 runs each after one pair that does not count. Values are medians in ms, with the lowest and highest in brackets. I waited before every series until no build or test suite of this project was running. Teammates used the computer at the same time, so only the comparison counts, not the single number.

| Page | | Old | New | Judgement |
|---|---|---|---|---|
| `/` | Largest paint | 3,164 [2,376–3,980] | 3,220 [2,284–4,096] | no measurable change |
| | Blocking | 0 [0–16] | 1 [0–24] | |
| `/certificate-decoder/`, 36 runs each | First paint | 3,488 [2,504–4,340] | 3,784 [2,676–4,648] | **slower** in 29 of 36 pairs, by 302 in the middle |
| | Largest paint | 6,038 [4,140–7,820] | 7,072 [5,532–8,716] | **slower** in 32 of 36 pairs, by 834 |
| | Blocking | 130 [31–425] | 358 [143–660] | **slower** in 34 of 36 pairs, by 230 |
| `/github-actions-validator/` | Largest paint | 3,720 [2,716–4,268] | 3,796 [2,644–4,548] | no measurable change |
| | Blocking | 1,164 [918–1,305] | 1,086 [548–2,646] | |
| `/docker-run-to-compose/` | Largest paint | 7,260 [5,236–8,132] | 7,196 [3,836–7,828] | no measurable change |
| | Blocking | 732 [574–875] | 876 [326–1,123] | higher in 7 of 9 pairs, but within the spread |
| `/blog/private-ip-address-ranges-rfc-1918/` (widest table) | Largest paint | 3,352 [3,044–4,052] | 3,308 [2,976–3,856] | no measurable change |
| | Blocking | 1,042 [12–1,236] | 253 [10–1,213] | jumps in both, no statement possible |

Layout shift is 0 on all pages, old and new, except the Docker converter with 0.011 in both (good is below 0.1).

**Why the certificate page is slower.** I repeated its series three times, because the first result looked odd, and all four agree. During the last 95 seconds of the fourth series a teammate's browser tests ran in another folder. The first three series alone say the same: largest paint +848 in 23 of 27 pairs, blocking +227 in 25 of 27.

- **Blocking: cause found [M].** `Intl.DateTimeFormat().resolvedOptions()` in `src/components/CertificateDecoderPlayground.astro:2184` asks for the browser's time zone as soon as the page starts. This first call takes 34 ms on this computer and 180 to 220 ms on the slowed one, in one piece. In a changed copy of the build without the call, blocking falls from 365 to 119 ms, lower in 17 of 18 pairs. That is the old level.
- **Paint: cause only likely [E].** The browser spends about 500 ms more on layout and styles. The new card adds 3.5 KB of HTML and sits in the page from the start. Hiding the card lowered the largest paint in the middle, but in only 5 of 9 pairs compared with the copy without the call. Drawing the card only near the screen (`content-visibility: auto`) brought no clear gain. I do not recommend it.
- **On a real phone** the difference will be smaller than these numbers, because "4 times slower" on this busy computer is slower than a usual phone. [O]

## 3. Accessibility

**Method [M].** axe-core from the repository, rules for WCAG 2.0 to 2.2 A and AA and best practice, on 28 states of the new and changed parts, each at 360 and 1280 px, light and dark. Then by hand in Chrome: keyboard, names and roles, what each status line announces while I type slowly (420 ms a key) and fast (90 ms), widths 320, 360 and 640 px (1280 at 200 %), touch targets, reduced motion. I looked at the pictures of every part in the table.

| Part | Keyboard, focus | Names, roles | Announced once | Error tied to field | Contrast, both themes | 360 px, 200 % | Touch 44 px |
|---|---|---|---|---|---|---|---|
| Renewal check | pass, 22 stops | pass | pass | pass | pass | A2 | pass |
| Client messages | pass | pass | as before, O1 | – | pass | A2 | pass |
| umask | pass | pass | pass | pass | pass | pass | old boxes, O4 |
| Secret view | pass | pass | pass, better than before | O2 | pass | pass | pass |
| `cidrsubnet` lines | pass | pass | O1 | O1 | pass | pass | pass |
| Bare masks | pass | pass | pass | – | pass | pass | pass |
| LogQL notes | pass | pass | pass | O2 | pass | pass | pass |
| AlertLint errors | pass | pass | O1 | O2 | pass | pass | pass |
| Docker errors and notes | pass | pass | O1 | O2 | pass | pass | pass |
| JSON/YAML errors | pass | pass | pass | pass | pass | pass | pass |
| JWT decoder | pass | pass | O1 | O2 | pass | pass | pass |
| Tables in posts | pass | pass | – | – | pass | T1 | – |
| Category row on `/tools/` | pass | pass | O1 | – | pass | pass | pass, O4 |
| 404 page | pass | pass | – | – | pass | pass | pass |
| Copy buttons | pass | pass | pass | – | pass | pass | pass |

- **Focus:** none of 92 stops going back with Shift+Tab is hidden under the header (renewal card 49, two other pages 31 and 12). The old fault K1 is repaired.
- **Secret view:** "Decode this Secret" moves the focus to "Decode". "Show value of username" becomes "Hide value of username", and the focus stays.
- **Copying** says "Copied to clipboard." and leaves the address as it is.
- **Sideways scrolling:** none at 320, 360 and 640 px. Wide tables scroll inside a frame that has a name and takes the keyboard.
- **Reduced motion:** nothing moves.

### The cron column at 360 px

[M] In the English post the first column is 58 px wide. `0 0,12 * * *` takes four lines, `0 3 1 * *` and `0 3 1 */2 *` take three. In German, Spanish, French and Portuguese every cron line takes two.

**It does not have to be repaired before the release.** Nothing is lost, the order stays right, and copying gives the correct line. It is still worth one line, because this column is what the table is about. [O]

**Smallest repair,** in `src/styles/global.css` after line 593:

```css
.rich-text:not(.cheatsheet) td:first-child:has(code) { min-width: 150px; }
```

I tried it on all 74 post pages with a table, in five languages: every cron line then stays on one line, and the tables (417 to 487 px) scroll in their frames. Four other English tables become 36 to 43 px wider. 136 px are too little. `white-space: nowrap` is worse, because tables with long messages grow up to 713 px. Non-breaking spaces would break a copied cron line.

The other first columns in the translated posts break long messages and commands at the spaces, which is fine.

## 4. Findings

### New in this goal

| No. | Page, steps | What happens, what should happen | Proof and cause | Severity, size | Repair |
|---|---|---|---|---|---|
| S1 (closed on phones, see S3) | `/certificate-decoder/`, open on a slow phone | The page blocks for 230 ms longer. It should not work for the renewal card before someone uses it | Section 2. `CertificateDecoderPlayground.astro:2184` [M] | Medium, S | Ask for the time zone when the visitor first enters the card, where the cron code loads too. Removing the call is tried, moving it is not |
| W1 (closed, new limit) | `/docker-run-to-compose/`, first load | 5,045 bytes more, limit 4,608 | Section 1, note 3 [M] | Low, S | Accept 5,120. Or load `link-note` only when a note appears: about 4,270 [E] |
| W2 (closed, new limit) | `/certificate-decoder/`, enter the renewal card | 10,721 bytes, limit 10,240 | Section 1, note 4 [M] | Low, S | Accept 11,264. 4,499 of these bytes are shared with the cron tester |
| W3 (closed, new limit) | 27 tool pages without an addition | 1,300 to 5,909 bytes more, limit 1,280 | Table in section 1 [M] | Low, S | Apply 1,280 to the shared part only, which is kept everywhere. Load `json-fault.js` only when there is a fault: 1,184 less on the JSON/YAML and Grafana pages [E] |
| A1 (closed) | `/blog/yaml-mapping-values-are-not-allowed/`, five languages, task list near the end | A screen reader meets five check boxes without a name. They should read as plain points | axe rule `label`. English file, lines 235 to 239, `- [ ]` [M] | Low, S | Write `-` instead of `- [ ]`. Four older posts have the same (O3) |
| A2 (closed) | `/certificate-decoder/` at 200 % zoom (640 px), press "From the certificate above" | The end of the one-line summary is cut off, by 288 px in the renewal card. It should wrap. The same facts stand in the boxes below | `src/styles/global.css:1201`, `flex: none` [M]. The decoder's own line has this on the live version too, 185 px | Low, S | `flex: 0 1 auto`. Tried at 640, 760, 820 and 1024 px: nothing is cut |
| A3 (closed) | `/certificate-decoder/`, certificate valid for more than 398 days, "From the certificate above" | The line "The link holds the dates and the rule, never the certificate." stays, although no "Copy link" is offered | `CertificateDecoderPlayground.astro:259`, `renewal.ts` `buildRenewalHash` [M] | Low, S | Hide the line together with the button |
| T1 (closed) | `/blog/lets-encrypt-64-day-certificates/` at 360 px, rule table | Cron lines break over three to four lines | See above, `global.css:591` [M] | Low, S | One line of CSS, see above |

### Older, on the live version too

| No. | What | Cause | Severity |
|---|---|---|---|
| O1 | Some messages are announced again at every pause while typing slowly: JWT decoder (23 times in 24 keys), splitter (9 in 11), AlertLint (15 in 17, because the run time changes between "<1 ms" and "1 ms"), Docker (9, before 12), host name (16), no-result line on `/tools/` (14). Typed fast: once | `role="alert"` is written anew each time: `jwt-decoder/render.ts:34`, `subnet-splitter/render.ts:25`, `alertlint/render.ts:53`, `docker-run-to-compose/render.ts:27` | Medium |
| O2 | The error is announced but not tied to its field (`aria-invalid`, `aria-describedby`): AlertLint, Docker, LogQL, JWT, Base64 with the Secret view. Checked in the browser | The playground scripts never set it. `JsonYamlConverterPlayground.astro` shows how | Low |
| O3 | Check boxes without a name in four older posts, five languages: `base64-is-not-encryption`, `chmod-command-linux`, `chown-command-linux`, `how-to-read-cidr-notation` | `- [ ]` in the text | Low |
| O4 | Below 44 px on a phone: boxes of the chmod table (18 × 18), "Clear filters" on `/tools/` (20 high), share buttons of the posts (40 × 40), "On this page" (16 high) | `ChmodCalculatorPlayground.astro:279`, `ToolsCatalog.astro:161` | Low |
| O5 | The comparison table on the JSON/YAML page cannot be scrolled by keyboard at 360 px | `json-yaml-converter.astro:267`, no `tabindex` | Low |
| O6 | axe reports the scroll area of AlertLint's test editor. The text in it can be reached, so I see no barrier | CodeMirror | Note |

## 5. Not checked

- Real phones, a real screen reader, Firefox and Safari. The announcements are measured as changes of the live regions, not heard.
- The live site. Both sides were local builds.
- Enlarging only the text instead of the page.
- The translated tool pages, apart from the posts. They use the same components.
- All keyboard paths in the dark theme. I checked the visible focus in both themes on the renewal check only.
- Response time to a tap on a slow phone.

## 6. How to repeat it

Serve the two builds on your own port, open the pages as described in each section, and block Google and Cloudflare analytics. My scripts and pictures are in my temporary folder outside the repository. Nothing was installed or built.

**First check, FAIL:** three size limits are exceeded (W1, W2, W3). Nothing in accessibility stops the release. It becomes a PASS when Daniel Brooks raises the three limits to the measured sizes or the repairs are made. I recommend S1 before the release; everything else can wait.
