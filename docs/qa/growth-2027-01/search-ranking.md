# Search safety: second check before the release

Rafael Monteiro (Search Rank Analyst), 2027-01-02. Branch `growth/2027-01`.

## Summary

- **Nothing that answers a search today is gone.** All 27 pages Google ever showed keep their address, title, description, canonical address and main heading. [M]
- **No page is lost and none became an orphan.** 20 addresses are new, and no link to a page section broke. [M]
- **The guard's links-in losses are harmless.** Most are "related" cards. One post lost eight links, because translations now link to their own language. The guard's last run has no open point. [M]
- **One repair before the release:** the tag pages `tls` and `certificates` would both open to Google with the same four posts.
- **The four new posts do not compete with our older pages.** Each has one clear winner. One small link change would make it clearer still.
- **All 20 missing phrases are on their pages in five languages.** [M]
- **A gap:** the jq and the YAML post have three sentence links in English, but only two in each other language. [M]
- **Traffic cannot prove much:** 5 clicks and 12 impressions in the last period. Watch the index state instead.

## How I checked

- **Old:** the guard's build of `3dfb4af`, 708 HTML files. **New:** the copy `dist-2027-01-02`, 728 HTML files. That is 20 more, the four posts in five languages. `404.html` and `500.html` are counted in both.
- **Newest build:** Marta Kowalczyk built again at 07:50, after 21 post files had changed. I compared all 728 pages of it with the copy: 35 differ, and the sitemap is the same. No title, description, canonical address, robots value, H1 or H2 moved. I read the 35 pages again, so **every figure below describes the build of 07:50**. [M]
- I read both with my own parser, not with `seo:diff`. Word counts cover the main part of a page with its menus and related lists, so they differ a little from the guard's.
- **Sentence link** means: in a sentence of the text. Header, footer, cards, lists of posts and "previous/next" do not count. The "Related:" line of a tool page counts.
- **Marks:** [M] measured, [E] estimate, [O] opinion. `S/2026-12-26:10` is line 10 of `reports/seo/2026-12-26.md`; `G/…` is the same for `reports/gsc/`. I fetched no new report.

## 1. The pages that bring impressions and clicks today

**The same on all 27 [M]:** address, title, description, canonical address, language, robots value and H1. The H2 headings are the same on 26; row 13 names the exception. Impressions and clicks are from the best report, as listed in `docs/research/2027-01/search.md`, section 2.

"Links out" are different pages linked from the main part. "Links in" are pages that link here, old → new.

| # | Page | Best figures: impressions / clicks | Opening paragraph | Words | Links out | Links in | Verdict | Reason |
|---|---|---|---|---|---|---|---|---|
| 1 | `/` | 47 / 6, S/2026-09-12:82 | same | 1,744 → 1,754 | 26 → 26 | 394 → 398 | **Same** | "Every week" is now "ten missions". The three newest posts replace three older ones |
| 2 | `/de/` | 9 / 1, S/2026-11-21:82 | same | 1,727 → 1,724 | 27 → 27 | 88 → 92 | **Same** | As `/` |
| 3 | `/fr/subnet-calculator/` | 9 / 1, S/2026-09-12:84 | same | 2,027 → 2,086 | 10 → 10 | 88 → 92 | **Stronger** | Rows /17 to /21, and "masque de sous-réseau en CIDR" with an answer that works |
| 4 | `/fr/` | 8 / 1, S/2026-12-05:98 | same | 1,949 → 1,948 | 27 → 27 | 88 → 92 | **Same** | As `/` |
| 5 | `/promql-explainer/` | 6 / 1, S/2026-08-22:37 | same | 1,644 → 1,658 | 10 → 10 | 390 → 394 | **Same** | Backticks became code. Same example, same result |
| 6 | `/es/mac-address-formatter/` | 1 / 1, S/2026-07-24:37 | same | 1,542 → 1,557 | 7 → 7 | 85 → 89 | **Same** | Only "Wrong result? Tell us" is new |
| 7 | `/es/` | 9 / 0, S/2026-09-05:87 | same | 1,948 → 1,954 | 27 → 27 | 85 → 89 | **Same** | As `/` |
| 8 | `/es/blog/reading-promql/` | 7 / 0, S/2026-09-12:89 | same | 1,457 → 1,537 | 14 → 14 | 12 → 12 | **Stronger** | Two corrections, and the paragraph on a missing datasource that the English post has |
| 9 | `/github-actions-expression-tester/` | 4 / 0, S/2026-07-24:46 | same | 2,536 → 2,550 | 11 → 11 | 386 → 390 | **Stronger** | Two FAQ answers are right now |
| 10 | `/blog/logql-vs-promql/` | 3 / 0, S/2026-07-24:39 | same | 1,624 → 1,703 | 17 → 17 | 12 → 12 | **Stronger** | `quantile` corrected, with a source |
| 11 | `/es/blog/regex-for-log-lines/` | 3 / 0, S/2026-07-24:44 | same | 1,371 → 1,398 | 11 → 11 | 8 → 8 | **Stronger** | One correction on `(?im)` |
| 12 | `/es/env-example-checker/` | 3 / 0, S/2026-07-24:53 | same | 1,990 → 2,087 | 8 → 8 | 85 → 89 | **Stronger** | A new answer on "variable is not set" |
| 13 | `/pt-br/blog/github-actions-if-condition-always-true/` | 2 / 0, S/2026-07-24:47 | same | 2,192 → 1,934 | 15 → 15 | 12 → 11 | **Stronger, but shorter** | See below |
| 14 | `/pt-br/blog/unifying-cve-ignore-files/` | 2 / 0, S/2026-07-24:48 | same | 1,415 → 1,464 | 14 → 14 | 10 → 10 | **Stronger** | Trivy's expiry date and Snyk's own number are right now |
| 15 | `/pt-br/cve-ignore-converter/` | 2 / 0, S/2026-07-24:49 | same | 2,380 → 2,393 | 8 → 8 | 88 → 92 | **Same** | Only "Wrong result?" is new |
| 16 | `/blog/cron-to-systemd-timers/` | 1 / 0, S/2026-07-24:38 | same | 1,719 → 1,740 | 17 → 18 | 11 → 12 | **Stronger** | Output that systemd does not print is gone. First sentence link to it |
| 17 | `/blog/reading-promql/` | 1 / 0, S/2026-07-24:40 | same | 1,416 → 1,439 | 17 → 17 | 15 → 15 | **Stronger** | Two corrections |
| 18 | `/chmod-calculator/600/` | 1 / 0, S/2026-10-10:83 | same words, now as code | 823 → 940 | 27 → 27 | 22 → 22 | **Stronger** | The umask part is new |
| 19 | `/de/blog/unifying-cve-ignore-files/` | 1 / 0, S/2026-08-22:40 | same | 1,227 → 1,273 | 14 → 14 | 10 → 10 | **Stronger** | As row 14 |
| 20 | `/de/regex-log-tester/` | 1 / 0, S/2026-07-24:42 | same | 2,088 → 2,104 | 8 → 8 | 88 → 92 | **Same** | Only "Wrong result?" is new |
| 21 | `/pt-br/subnet-splitter/` | 1 / 0, S/2026-07-24:50 | one sentence added | 1,467 → 1,512 | 7 → 7 | 88 → 92 | **Stronger** | Terraform lines are new. The list of blocks is the same |
| 22 | `/tests/aws-ai-practitioner/aif-c01-mock-exam-2/` | 1 / 0, S/2026-12-19:88 | same | 20,537 → 20,537 | 3 → 3 | 3 → 3 | **Same** | No visible change |
| 23 | `/timestamp-converter/` | 1 / 0, S/2026-07-24:51 | same | 1,729 → 1,746 | 9 → 9 | 374 → 378 | **Same** | One FAQ answer is more exact |
| 24 | `/tools/encoding/` | 1 / 0, S/2026-08-01:48 | same | 356 → 356 | 6 → 6 | 707 → 727 | **Same** | Untouched |
| 25 | `/tools/kubernetes/` | 1 / 0, S/2026-12-26:89 | same | 299 → 299 | 4 → 4 | 707 → 727 | **Same** | Untouched |
| 26 | `/tools/networking/` | 1 / 0, S/2026-12-26:90 | same | 478 → 478 | 8 → 8 | 707 → 727 | **Same** | Untouched |
| 27 | `/tools/observability/` | 1 / 0, S/2026-12-26:91 | same | 531 → 531 | 8 → 8 | 707 → 727 | **Same** | Untouched |

**None is weaker. [O]** 13 are stronger and 14 are the same.

**Row 13, the `if:` post.** It lost 11 to 13 percent of its words in all five languages, and it is the only post that lost more than 2 percent. [M] What went was false: that your own `if:` removes `success()`, and that quotes around the whole condition break it. One heading turned into its opposite, because GitHub's rule is the opposite. The answer to the title, text outside `${{ }}`, is still there. Someone who searched "my step runs although the step before failed" no longer finds that sentence, and should not: it was not true. The post now has two sentence links in each translation, from none, and three in English, from one. [M]

**Descriptions.** Three posts have a new one, as planned: cron time zone, OOMKilled, `ipcalc`. None of the three was ever shown by Google. Seven tag pages have a new one because it holds the number of posts.

## 2. The four new posts

### Do they answer the search?

Title, description, H1 and first H2 in the built pages, five languages. Every one has its own canonical address, six language links with `x-default`, a share image and a place in the sitemap. All four are in RSS and both `llms` files. [M]

| Post | Search named in the brief | English | Other languages | Judgement [O] |
|---|---|---|---|---|
| jq | "jq cannot index array with string" | Message in title, description, H1 and first H2. It also stands in the code right after the opening sentences | Message in English in all four, in the same places | **Answers it** |
| Certificate name | "x509 certificate is valid for"; curl's message | Title says "Certificate name mismatch". The Go message comes directly after the first paragraph, curl's in the first table. **Neither is in the title, description or a heading** | French keeps the English term, the others translate it. The messages stay in English | **Answers it, but the title serves another wording** |
| YAML | "mapping values are not allowed in this context" | Message in title, description, H1 and first H2 | The same | **Answers it** |
| 64 days | "certbot renew cron"; the forum question | The title answers the forum question. **"Certbot" is in no title, description or heading**, though 23 times in the text. The cron line to copy comes late, under "How do you fix it?" | The same | **Answers the forum question fully, the Certbot search only in the text** |

- **First paragraph:** all four open with a scene. That is fine, because the description stands directly above it and gives the answer. [O]
- **Translated titles:** `keywords.md` holds only English searches. Whether anybody searches for "Zertifikat passt nicht zum Hostnamen" I could not check.

### Do they compete with our own pages?

| Search | Our pages | Which should win | Settled already? | The one change |
|---|---|---|---|---|
| jq error messages | jq post, [jq playground](https://opscanopy.com/jq-playground/) (one table row for each message), [jq cheat sheet](https://opscanopy.com/cheatsheets/jq/) (does not name them) | **The post** | Yes. The playground links to it with the message as link text | None |
| "jq playground", "jq cheat sheet" | The same | **The tool and the sheet** | Yes. The post links to both by name | None |
| Wrong host name | Name post, certificate decoder (two table rows), x509 post (one sentence), "local issuer" post (one sentence) | **The name post** | Yes. All three link to it | None |
| "signed by unknown authority" | x509 post (title and H1), name post (names it) | **The x509 post** | Almost. The name post links to it with "who signed the certificate" | **Put the link on the message itself**, as the same sentence does for "unable to get local issuer certificate". `certificate-name-mismatch.md`, line 45 in English, line 47 in the others |
| "unable to get local issuer certificate" | That post (title and H1), name post, decoder | **That post** | Yes, the link text is the message | None |
| "certificate decoder", "SSL chain checker" | Decoder, three posts | **The tool** | Yes | None |
| "mapping values are not allowed" | YAML post, converter (one FAQ answer), GitLab post (one sentence) | **The post** | Yes. Both link to it with the message | None |
| "did not find expected key" | GitLab validator (a question of its own), YAML post (one table row), GitLab post | **The GitLab validator** | Almost. The YAML post gives its own short answer | None needed |
| "yaml validator" | Converter (one new sentence), GitHub Actions validator (title "GitHub Actions YAML Validator") | **The converter** for plain YAML, the other for workflows | Yes, the titles tell them apart | None |
| "cron expression", next runs | Cron tester, "Reading cron expressions", 64-day post | **The cron tester** | Yes. The post links to both | None |
| 64-day certificates, renewal | 64-day post, decoder (renewal check, one FAQ answer), cron tester (one sentence) | **The post**; the decoder for people who want to test a rule | Yes. Both tools link to it with "Let's Encrypt 64-day certificates" | None |

**Optional for Daniel Brooks [O]:** the heading "How do you check a cron line?" in the 64-day post could be "How do you check a Certbot cron line?". It is the only place where the searched word fits a heading without force.

### To repair: two tag pages with the same content

`/blog/tag/tls/` and `/blog/tag/certificates/` are closed to Google today, because each lists two posts. With the new posts both list **the same four**, both open, and both enter the sitemap. Their text differs only in the tag name. [M] The brief planned the opening, but not that the two are equal. Google already left 34 of 40 inspected pages out of its index (G/2026-12-31:28), so a twin is the last thing to add. [O]

**The change:** take the tag `certificates` out of `certificate-name-mismatch.md` and `lets-encrypt-64-day-certificates.md`, in five languages (10 lines). Then `tls` opens with four posts and `certificates` stays closed with two, as today. The sitemap has 635 addresses instead of 636. The rules for `certificates` in `scripts/seo-allow/growth-2027-01.json` go too. The tags must be the same in all languages, or `blog-translations.test.ts` fails. Covers do not change: their caption comes from the address and the tool, not from the tags.

`/blog/tag/yaml/` opens with three posts of its own and is fine.

## 3. The words the tool pages never said

**All 20 phrases were at 0 on their page and are there now, in all five languages. [M]** None stands more than three times on a page of 1,400 to 3,800 words, and each is part of a full sentence, a question or a table row. Nothing is stuffed. [O]

| # | Phrase | Page | Place, the same in five languages | Times | In the other languages |
|---|---|---|---|---|---|
| 1 | mapping values are not allowed | `/json-yaml-converter/` | New FAQ question and answer | 2 | In English, as the message |
| 2 | found character that cannot start any token | `/json-yaml-converter/` | The same | 2 | In English |
| 3 | yaml validator | `/json-yaml-converter/` | Paragraph under the result | 1 | YAML-Validator · validador de la sintaxis YAML · validateur YAML · validador de sintaxe YAML |
| 4 | cannot iterate over null | `/jq-playground/` | Reference table | 1 | In English |
| 5 | cannot index string with string | `/jq-playground/` | Reference table | 1 | In English |
| 6 | certificate is valid for … not … | `/certificate-decoder/` | Table of messages | 1 | In English |
| 7 | no alternative certificate subject name | `/certificate-decoder/` | Table of messages | 1 | In English |
| 8 | subject alternative name | `/certificate-decoder/` | Sentence about the table | 1 | In English, with "(SAN)" |
| 9 | invalid workflow file | `/github-actions-validator/` | FAQ answer on what is checked | 1 | In English |
| 10 | unrecognized named-value | `/github-actions-validator/` | The same answer, with its limit | 1 | In English |
| 11 | parallel | `/github-actions-validator/` | The same answer | 1 | The same key |
| 12 | stage does not exist | `/gitlab-ci-validator/` | The list of what is checked | 1 | In English. It reads "chosen stage … does not exist": GitLab puts the name in the middle, so the dots are right |
| 13 | bad unit file setting | `/systemd-unit-validator/` | The step "Say what systemd itself would do" | 1 | In English. German, Spanish and Portuguese add a translation |
| 14 | timer generator | `/cron-to-systemd/` | Paragraph under the result | 1 | systemd-Timer-Generator · generador de temporizadores · générateur de timers · gerador de temporizadores |
| 15 | private key | `/chmod-calculator/` | New FAQ question and answer, and the umask part | 3 | Translated in the FAQ. The umask part is English everywhere, as all tool labels are |
| 16 | jwt expired | `/jwt-decoder/` | FAQ answer on expiry | 1 | In English |
| 17 | variable is not set | `/env-example-checker/` | New FAQ question | 1 | In English |
| 18 | subnet mask to cidr | `/subnet-calculator/` | FAQ answer on masks | 1 | Subnetzmaske in CIDR umrechnen · máscara de subred a CIDR · masque de sous-réseau en CIDR · máscara de sub-rede para CIDR |
| 19 | ipv6 compression | `/ip-address-converter/` | Sentence beside the sample | 1 | IPv6-Komprimierung · compresión IPv6 · compression IPv6 · compressão IPv6 |
| 20 | can I run this LLM | `/llm-vram-calculator/` | New FAQ question | 1 | Translated, "LLM" and "GPU" stay |

Source of the phrases: `docs/research/2027-01/keywords.md`, section C; rank 8 in `docs/growth/opportunities.md`.

## 4. Internal links

### Links to the new posts

| Post | Sentence links, English | Sentence links, each other language | Pages that link at all: English / others |
|---|---|---|---|
| jq | **3:** Terraform post, course day 30, jq playground | **2:** Terraform post, jq playground | 16 / 14 |
| Certificate name | **5:** x509 post, "local issuer" post, 64-day post, networking guide, certificate decoder | **3:** "local issuer" post, 64-day post, decoder | 18 / 12 |
| YAML | **3:** GitLab post, course day 27, converter | **2:** GitLab post, converter | 22 / 19 |
| 64 days | **3:** cron-to-systemd post, certificate decoder, cron tester | **3:** the same | 22 / 19 |

- **Link texts are good:** the error message, or the title of the post. [O]
- **The goal of three is missed by one** for jq and YAML in German, Spanish, French and Portuguese, because the course exists in English only. Cards and lists link there as well, so Google finds the posts.
- **The third link, if wanted:**
  - **jq:** `grafana-datasource-was-not-found.md`, after the sentence "Try the filter on your own file in the jq playground": "If it stops with *Cannot index array with string*, the filter skipped a list." Five languages.
  - **YAML:** the "Related tools" line of the GitLab CI validator page: "A colon in the wrong place? See *mapping values are not allowed in this context*." Five languages.

### Links from the new posts to their tools

| Post | First link to the tool, in percent of the text | At the end |
|---|---|---|
| jq → playground | 42 (41 to 42 in all languages) | Yes, 98 |
| Certificate name → decoder | 34 (33 to 34) | Yes, 97 to 98 |
| YAML → converter | 33 (31 to 33) | Yes, 98 |
| 64 days → decoder | 29 (28 to 29) | Yes, 97 to 98. The cron tester is linked once, in the middle |

That is not "near the beginning" in the strict sense. It is much earlier than in our 36 older posts, where the middle value is 86 percent. [M] The link comes where the reader has understood the fault and wants to try. I would leave it. [O]

### Pages with fewer links in

An earlier run of the guard left 17 such points open. I looked up every lost link. Authors then added links in five older posts, and Marta Kowalczyk allowed the rest with reasons. The run of 07:52 shows **exit 0 and no open point** (`reports/seo-surface/2026-12-31-growth-2027-01.md:13`). The 17 points today: [M]

| Points | Page | Links in, old → new | What was lost | Harm [O] |
|---|---|---|---|---|
| 1 | `/blog/github-actions-security-misconfigurations/` | 22 → 16 | Eight sentence links from German, Spanish, French and Portuguese posts. **They now go to the translation in their own language**, which has 4 sentence links instead of 1. The English post has 5 instead of 11 | None. Better than before |
| 4 | `terraform-forces-replacement`, four languages | 17 → 13 | "Related" cards, now showing newer posts. It gained its first two sentence links, from the jq post and the 90-day post | None |
| 4 | `github-actions-if-condition-always-true`, four languages | 12 → 11 | Cards. It gained its first two sentence links | None |
| 4 | `convert-docker-run-to-compose`, four languages | 9 → 8 | One card | None |
| 4 | `how-to-read-cidr-notation`, four languages | 9 → 8 | One card | None |

**No sentence link was lost anywhere else on the site.** [M]

### Orphans

- **New orphans: none.** Every page that had a link still has one. [M]
- **Nearly orphans, unchanged:** 20 pages open to Google are linked from three pages or fewer. Four exam review pages have only one: `dva-c02-full-mock-exam`, `dva-c02-practice-exam-2`, `dop-c02-practice-set-3`, `dop-c02-sample-exam`. Others are `/learn/guides/` and the guide `terraform-iam-policy-examples` with two, and seven mission pages with three.
- **Without a sentence link, old → new:**

| Kind, English | Pages | None before | None now | Which |
|---|---|---|---|---|
| Tools | 42 | 1 | 1 | `url-encoder-decoder` |
| Posts | 36 → 40 | 16 | 12 | `base64-is-not-encryption`, `docker-run-vs-compose`, `env-example-drift`, `github-actions-cron-timezone-utc`, `jwt-io-alternative`, `learn-devops-in-90-days`, `private-ip-address-ranges-rfc-1918`, `prometheus-relabel-configs-explained`, `regex-for-log-lines`, `test-github-actions-locally`, `unifying-cve-ignore-files`, `unit-testing-loki-alert-rules` |
| Guides | 15 | 2 | 2 | `best-gpu-for-local-llm`, `terraform-iam-policy-examples` |

- **New sentence links went to four older posts that had none:** `common-gitlab-ci-mistakes`, `cron-expressions-explained`, `cron-to-systemd-timers` and `github-actions-workflow-not-triggering-filters` (from the GitHub Actions validator, as P28 planned).
- **Other languages:** 5 of 42 tools have none, as before. Posts went from 19 to 11 of 34 (Portuguese: 20 to 12).
- **Not comparable with `docs/research/2027-01/search.md`,** which counts 5 tools without a link: that file left out the "Related:" lines, and this one includes them.

### Seen on the way

- `src/content/guides/networking/networking-for-devops.md:653` advises an alert "at 30 days and 7 days before expiry". The 64-day post explains why 30 days is too early once certificates last 64 days. Both pages are ours, so they should agree by 10 February.
- Course day 82 explains "certificate is valid for X, not Y" (`day-082.md:371`) without a link to the new post. The Linux guide shows a Certbot cron line (`linux-for-devops.md:3199`) without a link to the 64-day post. Both are good places.

## 5. Figures to compare after the release

**When:** take the first weekly report whose window starts after the release day. If the release is on 4 January, that is the report of **6 February 2027**. Write down the release day. The old window holds Christmas, so a small rise in January may be the season and not our work.

**The last full period: 2026-11-28 to 2026-12-26.** Whole site: 5 clicks, 12 impressions, position 20.3 (S/2026-12-26:10, :11, :13). The rows by page add up to 17 impressions, because Google counts pages and the whole site differently.

| Group | Pages | Clicks | Impressions | Position | Index state | Expected after four weeks [E] | Expected in the third month, visits from all sources [E] |
|---|---|---|---|---|---|---|---|
| **New posts** | 4 posts, 20 addresses | – | – | – | New, so none | 0 to 2 clicks. Perhaps one or two posts read by Google | About 7 a month, between 1 and 33 |
| **Corrected posts** | 27 posts, 111 addresses | 0 | 0 | none | Of five in the weekly sample: two crawled but not indexed, three unknown (S/2026-12-26:45-49) | No change you can see | About 6 a month, between 1 and 28 |
| **Tools with additions** | 16 tools, 80 addresses: the 13 of section 3, Base64, subnet splitter, PromQL explainer | 0 | 0 | none | 10 of the 16 crawled but not indexed, 3 unknown: Actions validator, Base64, systemd (G/2026-12-31); the other 3 not in that list | No change you can see | About 7 a month, between 1 and 36 |
| **All others** | The rest | 5 | 17, by page | 24.2 for `/`, 1 to 8 for the rest | `/` indexed (S/2026-12-26:33) | 1 to 7 clicks, 11 to 49 impressions, as in all 23 reports | No change from this work |
| **All, other sources** | – | Bing 57, ChatGPT 21, Google 12 visits | – | – | S/2026-12-26:715-717 | Bing and ChatGPT together 50 to 110 | Part of the figures above |

- **"0" for the two middle groups is exact:** each of their addresses stands in the report's list of pages without an impression (S/2026-12-26, from line 93). [M]
- **The third month** adds up Zanele Dlamini's middle values in `docs/growth/opportunities.md`: 6.6, 5.7 and 7.1, in all 19.4. Her range is a fifth to five times that. These are visits from every source, not Google clicks.
- **New pages need weeks.** Six tool pages that have been online for months are still unknown to Google (G/2026-12-31:19-24).

### When to look again, when to go back

No percentages: from 5 clicks, one click is 20 percent. All levels are my proposal. [O]

| Group | Look again | Go back |
|---|---|---|
| **New posts** | After 90 days, if Google has indexed none of the four and none has a visit from Bing or an assistant. This is the brief's stop rule | Never for lack of visitors. At once if a command in a post does harm |
| **Corrected posts** | A post that was "crawled" becomes "unknown", "noindex" or "duplicate" | Never to the old text, because it was wrong. Repair forward |
| **Tools with additions** | The same, or a server or redirect error in Search Console | Only the one tool, if it gives wrong answers or does not load |
| **All others** | `/de/`, `/fr/`, `/es/` or one of the four `/tools/…/` pages was indexed before the release and is not in two checks a week apart. Or under 5 impressions in a full window; the lowest ever was 11 (S/2026-12-19:11) | **The home page is no longer indexed**, and a second check the next day confirms it. Then put back the last version, and look for the cause afterwards |
| **Whole site** | Bing and ChatGPT together under 39 visits in two reports that do not overlap. That is half of today's 78; the last five reports lie between 73 and 78 | Not for this alone. In autumn Bing fell from 107 (S/2026-10-31:712) to 46 (S/2026-11-28:712) without any release of this kind [M: the figures; cause unknown] |

**Believe a rise only from 15 clicks on.** That is twice the best report so far, which had 7. [O]

**Before the release, for the founder:** look up `/de/`, `/es/`, `/fr/`, `/tools/encoding/`, `/tools/kubernetes/`, `/tools/networking/` and `/tools/observability/` in Search Console (URL inspection) and write down the state. No report holds it. Without that note, the level for these pages cannot be used. **After the release:** request indexing for the four new English posts first, the 64-day post before the others, because its date is 10 February.

## What must be repaired, and what can wait

**Must be repaired before the release: one point, the twin tag pages `tls` and `certificates` (10 lines of tags); and the founder must write down the index state of seven pages. Everything else can wait: the third sentence link for the jq and YAML posts in four languages, the link text to the x509 post, the word "Certbot" in a heading, the alert days in the networking guide (by 10 February), and the links from course day 82 and the Linux guide.**
