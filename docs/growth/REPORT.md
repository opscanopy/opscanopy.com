# OpsCanopy: what this round of work changed, and what you need to decide

Camila Duarte, 2 January 2027. Written for the founder. The work is on the branch `growth/2027-01`; nothing is committed or live yet.

**What the site gains.** Four new blog posts in five languages, 25 older posts with their mistakes corrected, and about 30 tools that no longer give a wrong or confusing answer in the cases we found. Visitors can now check whether their certificate renewal still works when Let's Encrypt shortens its certificates on 10 February 2027. They can also read a whole Kubernetes Secret, calculate a umask, get a Terraform line for each subnet, and see which GitHub runners are about to be switched off. False statements on the home page, the course page and the security page are gone.

**Can it ship? Yes.** The type check, the build, the security audit and the privacy, accessibility and search checks pass. Two test files fail on this Windows computer, as they did before this work; with Linux line endings both pass. Sofia Lindqvist rehearsed the whole release in a separate copy on Linux, and the way back too: [both work](../qa/growth-2027-01/release-rehearsal.md). GitHub runs the same checks before every release and stops a bad one.

**What to expect.** Few new visitors at first. The site had 5 clicks from Google in its last full period. Our own estimate for everything built here is about 19 more visits a month in the third month, and it could be anything from 4 to 97. The sure gain is that the wrong answers we found are gone.

**Do these three things first:**

1. **Before the release, look up seven pages in Google Search Console and write down whether each is indexed:** `/de/`, `/es/`, `/fr/`, `/tools/encoding/`, `/tools/kubernetes/`, `/tools/networking/` and `/tools/observability/`. Without this note nobody can tell later whether the release did harm.
2. **Release well before 10 February 2027.** The post on 64-day certificates is worth little after that day. On the release day, set the real dates of the four posts and check two version numbers (section 8).
3. **Put 10 February in your calendar for a second reason.** Two exceptions in our security audit end that day. From then on every release is stopped until they are repaired or renewed (section 8).

**How to read this report.** "Estimate" or "est." marks a figure that nobody measured. "Rank" is the fixed number of an idea in [the ranked list](opportunities.md). Sizes of work: small is under half a day, medium is one to two days, large is more; all sizes are estimates.

---

## 1. The ranked list

Zanele Dlamini ranked 48 ideas by expected visits for each hour of work. After a second search the scores changed, so an idea has a fixed **rank** and a **place today**. The table follows the rank.

**How we chose.** The new posts and the five tool proposals come from the top of the first version of that list. You ordered two exceptions yourself on 1 January 2027: a fourth post, on 64-day certificates (rank 13), and building the certificate renewal check now instead of only describing it (rank 14). You also added ranks 12, 16, 17 and 20, and all 20 missing phrases of rank 8. Today, only the renewal check and the Prometheus tests would still be chosen as proposals by score; the second search found good free rivals for the other three.

**The result:** 22 entries are built and checked, one is built in part, and 25 are not started. Four of those 25 have a finished plan on paper.

### Ranks 1 to 20

Blog files are in `src/content/blog/<language>/`, test files beside the code they test.

| Rank | Place today | Entry | State | What it brings a visitor | File or page |
|---|---|---|---|---|---|
| 1 | 4 | Post: jq "Cannot index array with string" | Built and checked | Finds the list that stops the filter and repairs it | `jq-cannot-index-array-with-string.md` |
| 2 | 5 | Post: certificate name mismatch | Built and checked | Recognises one cause behind five different error messages | `certificate-name-mismatch.md` |
| 3 | 24 | Refresh: GitHub Actions `if:` always true | Built and checked | No longer learns the opposite of GitHub's rule | `github-actions-if-condition-always-true.md`, answers in `src/data/tool-faqs/` |
| 4 | 26 | Post: YAML "mapping values are not allowed" | Built and checked | Finds the line with the extra colon | `yaml-mapping-values-are-not-allowed.md` |
| 5 | 1 | Refresh: one ignore decision for four security scanners | Built and checked | Gets the right expiry rules for each scanner, and a right diagram | `unifying-cve-ignore-files.md` |
| 6 | 12 | Refresh: "certificate signed by unknown authority" | Built and checked | Gets the right steps for Alpine and Debian | `x509-certificate-signed-by-unknown-authority.md` (English only) |
| 7 | 13 | Subnet calculator reads a mask alone | Built and checked | `255.255.255.0` gives /24, not a single host | `src/lib/subnet-calculator/` |
| 8 | 2 | 20 search phrases that our tool pages never said | Built and checked | Finds the words of the error message on the page | 13 tool pages in five languages |
| 9 | 3 | Refresh: two Docker Compose posts | Built and checked | The Compose samples start | `docker-run-vs-compose.md`, `convert-docker-run-to-compose.md` |
| 10 | 17 | Refresh: GitHub schedules and time zones | Built and checked | Learns that a schedule can have a time zone | `github-actions-cron-timezone-utc.md` (English only), three cron pages from `src/data/variants/cron.ts` |
| 11 | 32 | Subnet splitter prints a Terraform line | Built and checked | Copies the `cidrsubnet()` line for each block | `src/lib/subnet-splitter/terraform.ts` |
| 12 | 37 | Actions validator warns about ending runners | Built and checked | Learns that `ubuntu-22.04` stops on 17 April 2027 | `src/lib/gha-validator/github-names.ts` |
| 13 | 6 | Post: 64-day certificates | Built and checked | Knows whether the renewal is early enough | `lets-encrypt-64-day-certificates.md` |
| 14 | 20 | Renewal check in the certificate decoder | Built and checked | Tests the own certificate and the own cron line together | `src/lib/cert-chain/renewal.ts`, `/certificate-decoder/` |
| 15 | 33 | Grok debugger | Not started, plan on paper | – | [new-tools.md](new-tools.md) |
| 16 | 25 | umask in the chmod calculator | Built and checked | Sees which permissions a umask gives to files and folders | `src/lib/chmod-calculator/umask.ts` |
| 17 | 23 | What each client prints for a wrong host name | Built and checked | Sees the message of curl, Go, Node.js, Java and Chrome for the own certificate | `src/lib/cert-chain/client-messages.ts` |
| 18 | 15 | Actions validator: `env` where GitHub forbids it, and a post | **Not started** | – | `src/lib/gha-validator/` has no such rule |
| 19 | 7 | GPU memory calculator: six new models | **Not started** | – | `src/lib/llm-vram-calculator/presets.ts` is unchanged |
| 20 | 27 | Base64 tool reads a whole Kubernetes Secret | Built and checked | Sees every value decoded, and why Kubernetes refuses one | `src/lib/base64-codec/secret.ts` |

**Why ranks 18 and 19 are not started.** Your condition was "only if everything above is finished and checked". The checks took the remaining time, and the rule was that a half-built tool does not ship.

- **Rank 18** needs about 23 hours (est.). A wrong rule would reject a right workflow, which is worse than no rule. The validator page now names the message and says what the tool does not check.
- **Rank 19** needs about 24 hours (est.). Sources for the new models differ by up to five times, so the memory formula must be corrected first. The calculator page only gained an answer to "Can I run this LLM on my GPU?".

### Ranks 21 to 48

| Rank | Place today | Entry | State | File, page or where I looked |
|---|---|---|---|---|
| 21 | 47 | One schedule on five schedulers | Not started, plan on paper. One part, the repeated hour in autumn, is repaired in the cron tester | [new-tools.md](new-tools.md) |
| 22 | 48 | jq playground: the result after each step | Not started, plan on paper | [new-tools.md](new-tools.md) |
| 23 | 8 | PromQL explainer refuses `sum(x)[5m]` and names the error | Built and checked | `src/lib/promql-explainer/engine.test.ts` |
| 24 | 9 | 30 missing links inside sentences | **Built in part:** 1 of the 30 is in, from course day 10 to the systemd validator. Other new links were added beside this list | [List of the 30](../research/2027-01/search.md), compared with each file |
| 25 | 39 | Alertmanager week calendar | Not started | `src/lib/alertmanager-route-tester/` |
| 26 | 35 | Refresh: workflow does not start | Built and checked | `github-actions-workflow-not-triggering-filters.md` and its diagram |
| 27 | 10 | Refresh: testing Loki alert rules | Built and checked | `unit-testing-loki-alert-rules.md` and its diagram |
| 28 | 11 | Refresh: GitHub Actions security mistakes | Built and checked | `github-actions-security-misconfigurations.md` |
| 29 | 14 | Refresh: Kubernetes exit code 137 | Built and checked | `kubernetes-oomkilled-exit-code-137.md` (English only) |
| 30 | 36 | Public comparison with the official programs | Not started | No such page in `src/pages/` |
| 31 | 16 | Validator description, exam codes in six titles | Not started. With 12 impressions nobody could measure the effect | `src/pages/github-actions-validator.astro`, `src/pages/tests/` |
| 32 | 18 | IP range to CIDR | Not started | `src/lib/cidr-checker/`, `src/lib/subnet-calculator/` |
| 33 | 19 | UUID version 7 | Not started. The tool reads one but makes none | `src/lib/uuid-ulid-generator/engine.ts` |
| 34 | 21 | Our tools inside other people's pages | Not started | No `embed` page; `public/_headers` forbids framing |
| 35 | 29 | AWS policy generator: far more services | Not started. Only two wrong results were repaired | `src/lib/aws-iam-policy-generator/` |
| 36 | 22 | Prometheus alert rule tests | Not started, plan on paper | [new-tools.md](new-tools.md) |
| 37 | 43 | Alertmanager message preview | Not started | Not in `src/data/tools.ts` |
| 38 | 45 | OpenTelemetry Collector check | Not started | Not in `src/data/tools.ts` |
| 39 | 28 | Smallest `GITHUB_TOKEN` permissions | Not started | Not in `src/data/tools.ts` |
| 40 | 30 | Ignore-file tester | Not started | Not in `src/data/tools.ts` |
| 41 | 31 | Certificate signing requests in the decoder | Not started. The tool only recognises one | `src/lib/cert-chain/pem.ts` |
| 42 | 34 | nginx location tester | Not started | Not in `src/data/tools.ts` |
| 43 | 38 | Docker Compose validator | Not started | Not in `src/data/tools.ts` |
| 44 | 40 | Quartz and EventBridge cron lines | Not started | `src/lib/cron-tester/engine.ts` |
| 45 | 41 | Docker converter: GPU, memory and limit options | Not started. Other repairs of this tool are in (section 3) | `src/lib/docker-run-to-compose/engine.ts` |
| 46 | 42 | Terraform expression tester | Not started | Not in `src/data/tools.ts` |
| 47 | 44 | Kubernetes manifest validator | Not started | Not in `src/data/tools.ts` |
| 48 | 46 | Helm template tester | Not started | Not in `src/data/tools.ts` |

---

## 2. Blog

### Four new posts

All four exist in English, German, Spanish, French and Brazilian Portuguese, so 20 new addresses. A translation has the language in front, for example `/de/blog/…`. The commands and sources behind each post are in the proof files of [Hannah Weiss](../qa/growth-2027-01/content-hannah.md), [Aoife Brennan](../qa/growth-2027-01/content-aoife.md), [Camila Duarte](../qa/growth-2027-01/content-camila.md) and [Daniel Okafor](../qa/growth-2027-01/content-daniel-okafor.md).

| Post and address | File | The question it answers | Tool it leads to |
|---|---|---|---|
| jq: Cannot index array with string, and how to fix it · `/blog/jq-cannot-index-array-with-string/` | [English file](../../src/content/blog/en/jq-cannot-index-array-with-string.md) | Why does my jq filter stop with this error, and what do I change? | jq playground |
| Certificate name mismatch: one cause, five error messages · `/blog/certificate-name-mismatch/` | [English file](../../src/content/blog/en/certificate-name-mismatch.md) | The certificate is valid. Why does my client refuse the name? | Certificate decoder |
| YAML: mapping values are not allowed in this context · `/blog/yaml-mapping-values-are-not-allowed/` | [English file](../../src/content/blog/en/yaml-mapping-values-are-not-allowed.md) | What is wrong with my YAML file, and on which line? | JSON/YAML converter |
| Let's Encrypt 64-day certificates: does your renewal work? · `/blog/lets-encrypt-64-day-certificates/` | [English file](../../src/content/blog/en/lets-encrypt-64-day-certificates.md) | Does my renewal still work at 64 days? | Certificate decoder (renewal check) and cron tester |

### Updated posts

Files are `src/content/blog/<language>/<name>.md`. **19 of these 25 posts exist in five languages and were corrected in all five. Six exist in English only, as before;** they are marked "English only". No title or address of an old post changed. Three descriptions changed because the old text was wrong: time zones, exit code 137 and IPv6.

| File name | The question | What was wrong before |
|---|---|---|
| `github-actions-if-condition-always-true` | Why does my `if:` run every time? | Said that your own `if:` removes the built-in success check. GitHub says the opposite |
| `unifying-cve-ignore-files` | How do I write one decision for four scanners? | Said that Trivy has no expiry date; it has one. The diagram was wrong too |
| `x509-certificate-signed-by-unknown-authority` (English only) | Why is the authority unknown? | Mixed up Alpine and Debian slim, and asked for a Docker restart that is not needed |
| `github-actions-cron-timezone-utc` (English only) | In which time zone does my schedule run? | Said "always UTC". A time zone can be set since March 2026 |
| `unit-testing-loki-alert-rules` | How do I test a Loki alert? | The sample failed in our own tool; the diagram repeated it |
| `kubernetes-oomkilled-exit-code-137` (English only) | Why was my pod killed? | Gave a pod the wrong class and explained eviction wrongly |
| `docker-build-failed-to-solve-exit-code-1` (English only) | Which command failed, and why? | Showed a wrong exit code for `apt-get`, and a way to debug that Docker no longer has |
| `ipv6-subnet-calculator-ipcalc-sipcalc` (English only) | Which tool splits an IPv6 network? | The main command was wrong; said that ipcalc reads only IPv4 |
| `github-actions-security-misconfigurations` | Which security mistakes does a linter miss? | Two samples were not valid YAML; a wrong version label and a wrong year |
| `docker-run-vs-compose` | Should I use Compose? | Two samples did not start; a health check was broken |
| `convert-docker-run-to-compose` | How do I convert a command? | The network and volume sections at the end of the file were missing |
| `github-actions-workflow-not-triggering-filters` | Why did my workflow not start? | Named 300 changed files as the limit. It is 3,000, and beyond it the workflow does not run. The diagram was wrong too |
| `validate-gitlab-ci-yml` | How do I check the file before I push? | Said at which point GitLab refuses a file wrongly, with an old error text |
| `common-gitlab-ci-mistakes` | Which mistakes stop my pipeline? | Was wrong on which stages always exist; `only` and `except` are out of date |
| `debug-alertmanager-routing` | Why does the alert reach the wrong receiver? | Said that a bad matcher breaks one route. It stops the whole file |
| `debug-prometheus-relabeling` | Why did my target disappear? | Said that dropped targets cannot be seen. The API lists them |
| `cron-expressions-explained` | What does this cron line mean? | Said 60 times the load where it is 15, and was vague on clock changes |
| `cron-to-systemd-timers` | How do I move a cron job to a timer? | Showed output that systemd does not print |
| `logql-vs-promql` | How do the two languages differ? | Named a function that LogQL does not have, and denied one that it has |
| `reading-promql` | How do I read a query? | One bracket too many; a rule given for all histograms that holds only for the classic kind |
| `regex-for-log-lines` | Which pattern fits my log line? | Showed a notation that browsers do not accept |
| `prometheus-relabel-configs-explained` | What does each action do? | A comment said the opposite of the rule beside it; one figure was a guess |
| `how-alertmanager-routing-works` | Where does my alert go? | Used `match:`, which is out of date; the top route may not have matchers |
| `test-github-actions-locally` (English only) | How do I try a workflow before I push it? | A wrong download size, and an old description of our validator |
| `learn-devops-in-90-days` | How do I learn DevOps in 90 days? | Promised a mission every week. There are ten in 90 days. The diagram was wrong too |

Two more posts, `unable-to-get-local-issuer-certificate` and `terraform-forces-replacement`, each gained one sentence that links to a new post. Four diagrams were drawn again. The other older posts needed no change; [blog-facts.md](../research/2027-01/blog-facts.md) says why.

---

## 3. Tool refinements

The site has 42 tools. Tests are in `src/lib/<folder>/engine.test.ts` unless another file is named. Each repair has a test that failed before and passes now, apart from display repairs, which were checked in a browser.

| Tool | Before | After | Folder or test |
|---|---|---|---|
| Loki alert rule tester (AlertLint) | Of two rules with the same name only the last was tested. An unknown template was dropped and the test "passed" | Both are tested. Templates in labels are filled in, and an unknown one is an error that names it | `alertlint` |
| LogQL and PromQL helper | Lost a threshold, converted half of a ratio | Keeps the threshold. Says clearly what it cannot convert | `logql-promql` |
| PromQL explainer | Explained queries that Prometheus refuses | Refuses `sum(x)[5m]`, names curly quotes and `==`, recognises a pasted `expr:` line | `promql-explainer` |
| Prometheus relabel tester | Ignored a misspelled key such as `source_label` | Shows an error; two more forms of pattern work | `prometheus-relabel-tester` |
| Alertmanager route tester | Accepted files that Alertmanager refuses, for example with an undefined receiver | Refuses them and names the cause. The summary fits on a phone | `alertmanager-route-tester` |
| Grafana dashboard validator | Called a valid `$A` undefined | Accepts it, and explains what it can read of the newer format | `grafana-dashboard-validator` |
| JSON/YAML converter | Pointed at the wrong line; printed "[object Object]" for a Helm template | Points at the wrong word, names a stray backslash, explains a Helm template | `json-yaml-converter` |
| Timestamp converter | Read a date without a year as 2001 | Asks for the year. Labels and values are easy to read on a phone | `timestamp-converter` |
| Terraform plan summarizer | Counted a resource wrongly when it was imported and changed | Counts it right | `terraform-plan-summarizer` |
| Docker run converter | Put a shell in front of a command; took the image for the value of an option; read `sudo docker run` as an image called "sudo" | Writes the command as Docker runs it, understands `sudo` and `podman`, names everything it leaves out. Input with a secret is not remembered | `docker-run-to-compose`, also `remember.test.ts` |
| Dockerfile linter | Reported `COPY --from=nginx` as an error | Gives a warning with a true text, because Docker builds the file | `dockerfile-linter` |
| Kubernetes resource calculator | Accepted `0x10` and `100 m` | Refuses them, as Kubernetes does | `k8s-resources` |
| CVE ignore converter | Lost an expiry date; stopped at one section of a valid file | Keeps the date, converts the file, names the Grype fields it drops | `cve-ignore` |
| Cron to systemd | Made a timer that systemd refuses from `*/60` | Makes a valid timer; turns the user column and variables into the right lines | `cron-systemd` |
| systemd unit validator | Missed a schedule that systemd refuses; did not know a newer setting | Reports the first, accepts the second | `systemd-lint` |
| GitLab CI validator | Reported shared command lists and optional `needs` as errors | Accepts both | `gitlab-ci-validator` |
| GitHub expression tester | Accepted conditions that GitHub refuses; gave a wrong answer after a failed step | Agrees with GitHub: in 24,568 comparisons it refused nothing that GitHub accepts | `github-actions-expression-tester/growth-2027-01.test.ts` |
| GitHub Actions validator | Said nothing about runners that end | Warns with the date and the link to GitHub | `gha-validator/runner-ends.test.ts` |
| Cron tester | Wrong run times in the hour that repeats in autumn | Hourly jobs run in both hours, a job at a fixed time once | `cron-tester` |
| Subnet calculator, CIDR checker, IP converter | Called a block private when only a part is; named special ranges wrongly | Right names, and a clear message for an address with a port. The CIDR checker ignores comments; the calculator reads a mask alone | `subnet-calculator`, `cidr-checker`, `ip-converter`, `ip-core.test.ts`, `ip-lines.test.ts` |
| Subnet splitter | Showed a used block with a comment as free | Counts it as used; prints the Terraform line for each block | `subnet-splitter`, also `terraform.test.ts` |
| URL encoder | Curly quotes around an address gave a wrong host | Ignores the quotes | `url-codec` |
| AWS policy generator | Called a GitHub trust policy without a `sub` condition valid, and a key permission in a bucket policy too | Reports both | `aws-iam-policy-generator` |
| JWT decoder | Said "valid" in the exact second of expiry; kept the example secret beside a pasted token | Says "expired"; the example secret goes. Copy buttons fit a finger | `jwt-decoder` |
| Base64 encoder and decoder | Read one value at a time | Reads a whole Secret; "Check an AI's answer" works when decoding too | `base64-codec/secret.test.ts`, `verify.test.ts` |
| Chmod calculator | No umask | Calculates both ways | `chmod-calculator/umask.test.ts` |
| Certificate decoder | Showed dates, but not whether the renewal comes in time | Checks the renewal at 90, 64 and 45 days and shows what each client prints for a wrong name | `cert-chain/renewal.test.ts`, `client-messages.test.ts` |
| MAC address formatter | Labels ran into values on a phone | Labels stand above values | Checked in a browser |
| Env checker, UUID generator, slug maker | Check boxes too small for a finger | 44 pixels high on touch screens | Checked in a browser |

**Changes in many tools at once**

| Where | Before | After | Test |
|---|---|---|---|
| Saved versions ("snapshots") | Opening the menu replaced typed text. A text that was too large was reported as saved but was not | Typed text stays. Too large a text is refused with a message | `tool-state/wire.test.ts` |
| 13 tools for pasted files and logs | The text was written into the page address while typing | Only "Copy link" makes a link | `share.test.ts` in three tool folders, browser tests |
| Label selector tester, systemd validator, regex tester, CVE converter, URL decoder and others | A pasted token or Kubernetes Secret was remembered on the visitor's own device | Text that looks like a credential is not stored | `tool-state/last-input-callers.test.ts`, `last-input.test.ts` |
| The same tools, returning visitors | A token stored by an earlier version came back | It is deleted and the example is shown | `tool-state/wire.test.ts` |
| Offline copies of pages | Stored with the search words or the shared input in their address | Stored under the plain address | `src/lib/sw.test.ts` |
| Privacy page, five languages | Did not name two stored entries and the offline copies | Names them | Read |
| Certificate page | Was slower to react while loading on a slow phone | Back at the old level; the page asks for the time zone only when the renewal card comes near | `tests/e2e/j12-renewal-card.spec.ts` |

Daniel Brooks made the last five repairs after the privacy and accessibility checks, and the one for the URL decoder after the last review. The remembered text never left the visitor's browser.

The hash generator, case converter, data size converter, reverse DNS helper, GPU memory calculator and jq playground give the same answers as before. They share the repairs to saved versions and copying, and some gained a sentence or a clean address. The proof files `docs/qa/growth-2027-01/build-*.md` hold the details, for example [the network and certificate tools](../qa/growth-2027-01/build-soo-ah.md) and [the observability tools](../qa/growth-2027-01/build-sofia.md).

---

## 4. Site improvements outside the tools

24 of the 25 chosen points are done. Proof: [Lena Park](../qa/growth-2027-01/build-lena.md), [Mia Torres](../qa/growth-2027-01/build-mia.md), [Julien Moreau](../qa/growth-2027-01/build-julien.md).

| Area | What a visitor notices |
|---|---|
| Finding a tool | When no tool matches, the tool list, the quick search and the Tools menu offer a search of the whole site. "password" no longer leads to a Kubernetes tool. The 404 page links to the search |
| True statements | The home page and course page say ten missions, not one every week. The course no longer says that days are still unwritten. Three cron pages are right about GitHub's time zones. The security page no longer promises something that is not there |
| Tidy text | 91 pages showed raw backticks around commands; now none does |
| Links | 11 course days link to the matching tool, and the DevOps roadmap links 11 of our own lessons |
| Trust | "Wrong result? Tell us" on every tool page. The link never carries the visitor's input |
| Phone and keyboard | Larger buttons, a visible focus under the header, a name for the progress bar in the exams |
| Steady pages | The search page no longer jumps when results appear |

**The one point that is out:** loading fonts later. Two pages would have jumped on a phone (0.213 and 0.136, where 0.1 is the limit).

### Found, but not done

In order of value, then effort. The full table with every page is in [repairs.md](../research/2027-01/repairs.md), section 1.

| Value | Point | Effort (est.) |
|---|---|---|
| High | Bing Webmaster Tools, and the setting for AI answers in Search Console | Small, needs your login |
| High | Seven pages in Search Console before the release | Small, needs your login |
| High | Names and two sentences about each person on the About page | Small, needs your text |
| High | Everyday words in the tool search. 35 of 97 searches we tried find nothing | Medium |
| High | Error messages interrupt screen readers while a right value is being typed, in seven tools | Medium |
| High | Exam answers are lost after a reload; questions have no numbers | Medium |
| High | A changelog that says what changed | Medium |
| Medium | Phone menu with the search first | Small |
| Medium | "Loki Alert Rule Tester" instead of "AlertLint" in lists | Small, needs your yes |
| Medium | "Newest" in the tool list sorts by the last change | Small |
| Medium | Unfinished wording on `/verify-ai/` | Small |
| Medium | Two saved versions of the same minute look alike | Small |
| Medium | The UUID reader announces nothing to screen readers; one field of the AWS generator is too narrow on phones | Small |
| Medium | The validator's description and the exam codes in six titles (rank 31) | Small |
| Medium | 186 presses of the Tab key to pass one list in the AWS generator | Medium |
| Medium | The result starts below the first phone screen in 34 tools | Medium |
| Medium | German, Spanish, French and Portuguese words find no tool | Medium |
| Medium | Search results that show the kind of page; an answer to "500 hosts" | Medium |
| Medium | Two sections marked "Coming soon" | Medium, needs your decision |
| Medium | More links between guides, posts, cheat sheets, lessons and tools | Medium |
| Low | About a dozen small texts, sizes and contrasts | Small each |
| Low | Own pictures for shared guides; more text on the model pages | Medium each |

---

## 5. The five tool proposals

The renewal check is built. The other four are complete plans in [new-tools.md](new-tools.md), with reference cases, so a later round can start without new research. **Scope only: nothing of the four is built.**

Demand means Google's search suggestions and lifetime views on Stack Overflow, read on 1 January 2027. Nobody here has real search volumes. Visits are estimates for the third month: low / middle / high.

**Recommended order, if you want more than one:** 1. Prometheus alert rule tests, 2. steps in the jq playground, 3. the small version of the schedule comparison, 4. grok debugger. This follows Zanele's advice. It differs from the order in the plan, which was fixed before the rivals were found.

| | Renewal check | Prometheus alert rule tests | Steps in the jq playground | One schedule on five schedulers | Grok debugger |
|---|---|---|---|---|---|
| **State** | Built | On paper | On paper | On paper | On paper |
| **Rank** | 14 | 36 | 22 | 21 | 15 |
| **Demand** | 9 suggestions for "certbot renew cron", 10 for "47 day certificate" | Small: 3 suggestions, 13,709 views | 6 suggestions for "jq playground", none for "jq step by step" | 10 for "cron timezone", 9 for "cron daylight saving", 58,634 views | 10 for "grok debugger", 71,101 views |
| **Who has the problem** | People whose renewal runs on a fixed schedule | Teams that test Prometheus alerts and do not want to install a program | People with a long jq filter that gives the wrong result | People whose 02:30 backup is missing or runs twice when the clocks change | Logstash and Elasticsearch users with a line that does not match |
| **Rivals** | Tables and planners. None we found reads a certificate and a schedule together | None found | One does exactly this, others come near | Two do exactly this | Logit.io is free, private and was right on all eight of our cases; at least seven more |
| **Our advantage** | Both inputs at once, in the browser | The whole tool | A note where a step differs, five languages | Five languages, nothing else | Five languages and notes on odd cases: "that is little" |
| **How it works in the browser** | Our own code reads the certificate and the cron line | Prometheus's own program, translated for the browser. A trial agreed with the original on 13 of 13 files | The jq we already ship runs the filter piece by piece | Our cron code plus the rules of each scheduler | A translator for patterns and 362 official patterns, on the code of our regex tester |
| **Download** | 7.0 KB with the page, 10.7 KB when used | 5.5 MB, or 3.8 MB as our site sends it, only after "Run" | About 4 KB (est.) | Under 15 KB (est.) | 36 KB |
| **Hours (est.)** | 14, planned | 48, then 2 to 4 for each new version | 12 | 24 for the page, 7 for the small version | 20 |
| **Visits a month (est.)** | 0.2 / 1 / 5 | 0.6 / 3 / 15 | 0.03 / 0.1 / 0.7 | 0.06 / 0.3 / 1.5 | 0.1 / 0.6 / 3 |
| **Main risks** | It cannot know which Certbot version runs on your server, and says so | The file is 23.3 MiB before packing and Cloudflare's limit is 25. Somebody must own it for years | A wrong cut shows a wrong step; few new visitors | We copy what two rivals do well; GitHub and Amazon stay "not known" | Nobody finds the page |
| **Zanele's advice** | Build, done | If only one is built, this one | A fair gift to people who already come. Take it if the Prometheus download is too large | Do not build the page. Extend our cron tester | Only if you want the logs category complete |

**First in reserve:** a week calendar for the Alertmanager route tester (rank 25), 14 hours (est.). No rival does it.

**Out of reach, because they need a server, an account or a paid service:**

- A public API for our tools.
- Checking the certificate of a live host by its name; DNS, WHOIS and certificate log lookups.
- Mail or chat reminders before a certificate ends.
- Running the real Terraform, OpenTelemetry Collector or a GitHub workflow.
- GitLab's official check, `promtool` or an AWS policy test against the visitor's own system.
- Loading a repository or file by its address; sending a test alert to Slack or PagerDuty.
- Saved work across devices, comments, ratings and public snippets.
- Answers written by an AI model; live prices for clouds or graphics cards.

---

## 6. What it costs in download size

Measured by Devika Menon on packed files (gzip), against the live version. Source: [weight and accessibility](../qa/growth-2027-01/verify-weight-accessibility.md).

| Addition | Cost for the visitor |
|---|---|
| Renewal check | 7.0 KB with the page, 10.7 KB more only when the visitor uses it |
| Messages of each client | 1.6 KB, only when a name does not match |
| umask | 3.0 KB |
| Kubernetes Secret | 1.4 KB with the page, 2.9 KB more when used; a YAML reader of 14.5 KB loads at the first colon |
| Terraform lines, mask alone | 1.3 KB and 1.1 KB |
| Runner names and dates | 2.2 KB |
| Repairs of the Docker converter | 4.1 KB |
| Repairs of the Alertmanager tester and the LogQL helper | 2.0 KB and 1.5 KB |
| The 20 phrases | 0.1 to 0.4 KB on a page |
| Repairs shared by all tools | About 1.5 KB on a tool page, 0.6 KB elsewhere |
| A new post | 216 to 217 KB in all, of which 158 KB are fonts that the site already uses |

- **No page grew by more than 3.3 percent.** The certificate page grew most, from 257,255 to 265,776 bytes.
- **Speed:** the certificate page blocks for 160 milliseconds while loading, against 152 before. On a strongly slowed phone its largest part appears about 0.8 seconds later; with only the network slowed it is 8 milliseconds. Other pages show no measurable change.

---

## 7. What was checked

### Results

| Check | Result |
|---|---|
| Lint | **There is no linter.** In its place: the type check, a white-space check, tests that read the source for sizes and colours, and the checks after the build. Nobody checks code style, unused files or complexity |
| Type check | 1,065 files, no errors |
| Unit tests | 13,089 of 13,091 pass. One fails and one waits for the build, where it passes. One file, `cheatsheets.test.ts`, does not load. The failing test and that file are the two known Windows cases; with Linux line endings every test passes: 13,167, none fails |
| Security audit of packages | Nothing blocking; two exceptions, both for `domutils` |
| Build from empty | 728 pages (708 before); every check after the build passes |
| Browser tests | 174 of 174 in the last full run. In the run before, one jq test clicked "Copy" before the page's script had arrived; repeated alone it passed 16 of 16 times. The cause is on the later list (section 9) |
| Privacy, by Zara Hassan | Passed. None of 6,059 requests from all 42 tools carried the visitor's input, and none of 653 in the second check. 1,509 attempts to make pasted text run as code: none ran |
| Accessibility, by Devika Menon | Passed. Everything new works by keyboard, at 360 pixels and at 200 percent zoom |
| Comparison with the live version | No unexplained difference in titles, descriptions, addresses, language links or structured data. 748 planned differences. 20 posts and two tag pages are new; no address is gone |
| Links | 134,899 internal links, none dead |

Details: [tests](../qa/growth-2027-01/verify-tests.md) (section 10 has the final numbers), [privacy](../qa/growth-2027-01/verify-privacy.md), [search](../qa/growth-2027-01/search-surface.md), [ranking](../qa/growth-2027-01/search-ranking.md).

### Not checked

- The live site. Everything was measured on copies on one computer, without Cloudflare.
- Firefox, Safari, real phones and real screen readers.
- GitHub's own computers. The rehearsal used the same Node 22 on Linux, in a container.
- The steps after a release that inform Bing and Google.
- All 42 tools in all five languages; the other languages were checked in samples.
- Google's own test for structured data, which needs a public address.
- A real certificate renewal, and whole runs against a real GitLab, AWS account or Kubernetes cluster.
- Real search volumes and our real place in Google and Bing.

---

## 8. What you have to decide or do

### Before and on the release day

| Question or task | Our recommendation | If nothing is decided |
|---|---|---|
| Are the seven pages named at the top indexed today? | Look up each one with "URL inspection" in Search Console and write down the answer and the day | If one drops out later, nobody can say whether it was ever in |
| The real dates of the four posts | They carry 30 and 31 December and 1 and 2 January. Set the real days. Each English post needs its own date, none in the future, and the translations the same date | The posts carry the dates on which they were written |
| Certbot and acme.sh in the 64-day post | On the release day, check the latest versions again. On 2 January they were Certbot 5.12.1 and acme.sh 3.1.8 | The post may name an old version on its first day |
| **A real work address and a company domain in the public Linux guide.** Two lines hold a work address and a third the domain. I found neither in the course days. The guide is already online | Replace both with `example.com` | They stay public, and mail robots can collect the address |

### With a date

| Until | Question or task | Our recommendation | If nothing is decided |
|---|---|---|---|
| 9 January | More cheat sheets? On 31 December Google had indexed none of the four pages | If that is still so, write no more, as the October plan says | Work goes into pages that nobody finds |
| 10 February | Two exceptions for the package `domutils` in `scripts/audit-allowlist.json`. It is used only while building and does not reach visitors | Look for a repaired version in the first week of February. If there is none, renew them for up to 45 days | **Every release stops after that day,** urgent ones too |
| 10 February | The number of alert days in the networking guide | Correct it with the next small release | The guide gives advice for 90-day certificates |
| 14 March | May somebody test with a harmless workflow in our public repository what GitHub does when the clocks change? Is there an Amazon account for the same test? | Yes to GitHub; Amazon only if an account exists | Our answer for both stays "not known". The next chance is in autumn |
| 31 March | Amazon's list of services. We could offer all 477 services, but found no licence that clearly allows it, and the chance ends on this day | Ask AWS or a lawyer this month. Ship nothing before the answer | The generator stays at 12 services |

### After the release

| Question or task | Our recommendation | If nothing is decided |
|---|---|---|
| Bing Webmaster Tools | Open an account. Bing is our largest known source, and this shows what people really search for. It is the most useful free step on this list | We keep guessing half of our figures |
| Ask Google to read the changed pages | The 64-day post first, then the other three new English posts, the GitHub Actions validator and the corrected posts; about ten a day | Google comes when it wants; six tool pages are unknown to it after months |
| Copies of two of our posts on dev.to | Correct them. They carry the old mistakes and came up in searches before our own pages. One is the `if:` post; our notes do not name the other, so compare every copy with the 25 posts in section 2 | The wrong text stays easier to find than the right one |
| Which of the four tools on paper comes next? | Prometheus alert rule tests, if you accept a download of 3.8 to 5.5 MB after "Run" and name a person who owns the program for years. Otherwise the jq steps | None is built |
| The schedule comparison as a small version? | Yes: about 7 hours in the cron tester instead of 24 for a page (est.) | Nothing is lost; the worst fault is repaired |
| GPU memory calculator | First of the larger work: correct the formula, then add the six models | New models are missing, and searches for them find others |
| AlertLint's name | Show "Loki Alert Rule Tester" in lists, as a release of its own, because it changes a link on every page | Nobody understands the name |
| About page | Write two sentences about each of the two people. We will not invent them | The page does not answer "who makes this?" |
| The sections marked "Coming soon" on the Loki and env pages | Remove them if nobody is building the command-line version | An old promise stays on two pages in five languages |
| Three more pages in the weekly search sample | Yes: one guide, one number page, one translation. Note the date, because the totals change | We do not learn whether these groups do worse |
| Should GitHub run the browser tests? | Yes, before or beside each release. They take about ten minutes | Somebody must remember to start them |
| A real linter | Yes, in a round of its own, first with few rules | Style and unused files stay unchecked |
| A separate package for robustness after this release | Yes, as the next work | It waits |
| When do we stop writing posts? | If after 90 days Google has indexed none of the four and none has a visit from Bing or an assistant, write no more until other sites link to us | Work goes into posts that nobody reads |
| Visits from assistants are below the level in the October plan (ChatGPT 21, level 80) | Check in Bing Webmaster Tools whether our pages are in Bing's index, before adding content for assistants | We do not learn the cause |

The sources for these points are [decisions.md](../plans/growth-2027-01/decisions.md), [brief.md](../plans/growth-2027-01/brief.md) and [search-ranking.md](../qa/growth-2027-01/search-ranking.md).

---

## 9. Later list

Small things that were found and left. None of them stops the release. All sizes are estimates.

**Results and messages of single tools**

| Point | Size |
|---|---|
| Relabel tester: no warning for `source_labels: app` without brackets | Small |
| Grafana validator: knows dashboard format 41, Grafana is at 42 | Small |
| Dockerfile linter: follow Docker's own check for secrets | Small |
| Cron tester: the clock change in spring; notes touch the left edge of their box | Small |
| Expression tester: says "always true" when the outer quotes are pasted too | Small |
| GitLab validator: blames a missing `script` for a colon in `echo "Status: ok"` | Small |
| CVE converter: writes an older field name than osv-scanner prefers | Small |
| Alertmanager tester: accepts `team=="x"`, the official program does not | Small |
| AlertLint: accepts an annotation that the test does not list; of two recording rules with one name only the last counts; annotations can use the labels of the rule, which Prometheus does not allow | Small each |
| Timestamp converter: reads `release-2024-07` as a date | Small |
| Cron to systemd: takes `cd` at the start of a command for a user name | Small |
| Docker converter: an unclear message for `docker -D ps -a` | Small |
| CVE converter, Docker converter, Actions validator: a broken link shows our example without a word | Small |

**Pages and text**

| Point | Size |
|---|---|
| Older translated posts link to English tool pages; 44 links in Spanish alone | Medium |
| The other 29 planned links inside sentences (rank 24) | Medium |
| A third link to the jq and YAML posts in four languages; links from course day 82 and the Linux guide to the new posts; a clearer link text to one certificate post; "Certbot" in a heading | Small |
| LogQL answer "One function changes its name" is true only of the functions it lists | Small |
| Five steps on `/mission-90/setup/` differ from their hidden data for search engines; live today too | Small |
| The sample mission shows a command that the mission refuses | Small |
| The share picture of the AWS generator shows an old design | Small |
| Everyday words for the quick search, such as `gha` or `decode certificate` | Small |
| Offline, the site search says "No matches" for every word | Small |

**Comfort, accessibility and speed**

| Point | Size |
|---|---|
| Copy buttons do nothing until the page's script has arrived | Small |
| Some messages are announced again at every pause while typing; five tools do not tie the error to its field | Medium |
| Check boxes without a name in four older posts; small buttons in the chmod table and for sharing posts | Small |
| The largest part of the certificate page appears later on a very slow phone | Medium |
| The same page asks for the time zone while loading on tablets and tall windows, about 34 milliseconds | Small |
| A part of the JSON checker loads without need, about 1.2 KB on two pages | Small |

**Behind the scenes**

| Point | Size |
|---|---|
| One optional browser test for the CVE converter builds a link that the tool never makes | Small |
| Some exceptions in the search comparison allow too much. After a change of text on those pages, compare by hand | Small |

---

## 10. Ship and roll back

- A merge into `main` releases the site by itself, after the automatic checks.
- The commands, the order and the way back are in [docs/growth/release.md](release.md), written by Ingrid Solberg.
- Do the tasks under "Before and on the release day" in section 8 first.
- To go back means to release the last good version again. The signs for it are in section 11.

---

## 11. Search figures to compare in four weeks

**The last full period, 28 November to 26 December 2026, had 5 clicks and 12 impressions.** At this size one click is 20 percent, so a small change proves nothing. Source: [search-ranking.md](../qa/growth-2027-01/search-ranking.md), section 5, from the [weekly report of 26 December](../../reports/seo/2026-12-26.md).

**When:** take the first weekly report whose period starts after the release. For a release on 4 January that is the report of **6 February 2027**. Write down the release day.

| Figure | Today | Expected after four weeks (est.) |
|---|---|---|
| Clicks from Google, whole site | 5 | 1 to 7, as in all 23 reports so far |
| Impressions in Google | 12 | 11 to 49, as in all 23 reports |
| Average position | 20.3 | Says nothing at this size |
| Visits from Bing and ChatGPT | 57 and 21 | 50 to 110 together |
| Visits from Google | 12 | Too few to judge |
| Visits without a known source | 845 | We do not know what they are |
| The four new posts | New | 0 to 2 clicks; perhaps one or two read by Google |
| Corrected posts and improved tools | 0 clicks, 0 impressions | No change you can see |
| Pages indexed in the weekly sample | 1 of 21, the home page | One more would be news |

In the third month we expect about 19 visits a month from all sources through this work, between 4 and 97 (est.). The old period includes Christmas, so a small rise in January may be the season. Believe a rise only from 15 clicks on; the best report so far had 7.

**Look again, without undoing anything, when:**

- Bing and ChatGPT together bring under 39 visits in two reports that do not overlap. That is half of today. In autumn Bing fell from 107 to 46 without a release of this kind, and we do not know why.
- Google shows under 5 impressions in a full period. The lowest so far was 11.
- One of the seven pages from your note was indexed before and is not in two checks a week apart.
- After 90 days none of the four posts is indexed and none has a visit.

**Go back when:**

- **The home page is no longer indexed,** and a second look the next day confirms it. Put the last version back first, then look for the cause.
- **A single tool** gives wrong answers or does not load. Put back only that tool.
- A command in a new post does harm. Take the post down at once.

Never put back the old text of a corrected post, because it was wrong. All these levels are our proposal; no rule of Google's stands behind them.
