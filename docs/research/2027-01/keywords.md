# Keywords for January 2027: three posts and five tools

By Nikhil Bhatt (Keyword & Demand Researcher), 2027-01-01. Research only: nothing is built or written here.

## Summary

- **Three posts recommended:** the jq error "Cannot index array with string", the YAML error "mapping values are not allowed in this context", and the certificate name mismatch. For all three, our tool gave the right answer on the live site today.
- **The news nobody here had noticed:** since 2 December GitHub blocks `pull_request_target` by default in public repositories. 744 GitHub issues quote the message. Rival posts are good, so I advise updating two of our own posts first instead of writing a new one.
- **The parallel-steps post is now weaker than in December.** Another site already explains the linter error and the workaround.
- **Five tools with the strongest demand:** Docker Compose validator, Kubernetes manifest validator, nginx location tester, Helm template tester, and a `.gitignore` and `.dockerignore` tester.
- **Six new faults found in our tools** while testing (section D). Two posts must wait for a repair.
- **No search volumes exist for any of this.** Suggestions, views and reactions are signals, not searches per month.

## How to read this file

- **[M]** measured, **[E]** estimate, **[O]** opinion. All signals were read on 2027-01-01 unless a date is given.
- **Suggestions** are phrases that Google offers for a search (US, English, at most 10). "7 of 9" means that 7 of the 9 are on topic. The link opens the raw list.
- **Views** are all views since the question was asked, from the Stack Exchange API. They are not monthly and not search volume.
- **Issue counts** come from GitHub's search for the exact words with `is:issue`, so without pull requests, unless the text says otherwise. Copies and bots are included, and the count changes from day to day.
- **Reactions** include every type.
- **Who ranks** comes from Claude's WebSearch tool (US only), which is not a Google rank tracker. The order may differ from Google.
- **Our position:** none of these phrases appears in our reports. The [latest report](../../../reports/seo/2026-12-26.md) still names one query, "what is right answer" (1 impression). The window 2026-11-28 to 2026-12-26 has 12 impressions and 5 clicks for the whole site.
- **Demand score**, as in December: **3** = 10 suggestions, a question with 50,000 views, or 100 reactions. **2** = 5 to 9 suggestions, 10,000 views, or 40 reactions. **1** = any smaller signal. The strongest signal counts, and off-topic suggestions do not.


## A. Blog: eight proposals

### The choice

| # | Post | Demand score | Results today | Our tool today | Advice [O] |
|---|---|---|---|---|---|
| 1 | jq: Cannot index array with string | 3 | One good page, for one of the three shapes | Right, checked live | **Write** |
| 2 | YAML: mapping values are not allowed | 3 | Weak. Two pages that rank are partly wrong | Right, checked live | **Write** |
| 3 | Certificate name mismatch | 3 | One good page for one message. Mail lists and forums for the others | Right, checked live | **Write** |
| 4 | Illegal base64 data at input byte N | 3 | Fair. I found none that explains the number | Says "valid" where Kubernetes refuses. Repair S | First reserve, after the repair |
| 5 | pull_request_target blocked | 3 | Good: at least three recent, complete posts | Right for the common cases | Update two of our posts first |
| 6 | GitHub Actions parallel steps and linters | 3 | Good: RunsOn explains the linter error | Accepts valid steps, but does not check their rules | Second reserve |
| 7 | Unrecognized named-value | 3 | Weak: issues and reference pages | Finds only some cases. Repair M | After the repair |
| 8 | systemd status=203/EXEC | 3 | Good: two complete pages | Gives one wrong warning. Repair S | Last |

**Why these three.** They meet all your conditions: a question people ask, answers that leave something out, one tool that is right today, and no post of ours on the same subject. They also age slowly. All three are exact messages that people copy into a search box or an assistant.

**How people would find them [O].** Not through Google at first: in the [latest report](../../../reports/seo/2026-12-26.md) only the home page is indexed out of 21 sampled pages. Bing and the assistants are the realistic route, as in December. Link each post from its tool page on the first day.

**How sure I am [O].** Demand: high for all three. That our page will be seen: low, for the reason above. That the tool helps: high for jq and certificates. For YAML it is medium to high, because the tool shows the right place but uses other words than the error.

### 1. jq: Cannot index array with string, and how to fix it

- **Title:** jq: Cannot index array with string, and how to fix it (53 characters). **Address:** `/blog/jq-cannot-index-array-with-string/`
- **Question:** Why does my jq filter stop with this error, and what do I change?
- **Phrases:** main "jq cannot index array with string"; side "jq cannot iterate over null", "jq cannot index string with string", "jq error at stdin"
- **Evidence [M]:** [10 of 10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=jq%20cannot%20index%20array%20with%20string), [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=jq%20cannot%20index%20string%20with%20string) and [7 of 7](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=jq%20cannot%20iterate%20over%20null) for the two sister errors. Stack Overflow: [200,780 views](https://stackoverflow.com/q/34543829), [99,082 views](https://stackoverflow.com/q/43842672), [75,932 views](https://stackoverflow.com/q/54794749). 313 GitHub issues quote the first message with "jq"
- **Who ranks, and what they miss:** [Fabian Lee](https://fabianlee.org/2025/12/27/jq-resolving-cannot-index-array-with-string-errors-from-jq/) explains a list at the top level well, but not a list inside an object (`.items.name`), and not the two sister errors. [DevToolLab](https://devtoollab.com/blog/jq-select-filter-json) has two short paragraphs inside a post on `select`. [Mark Needham](https://markhneedham.com/blog/2015/10/09/jq-error-cannot-iterate-over-null-null/) covers the null case in 2015. None of the pages I read puts the three errors side by side
- **Tool:** [jq playground](https://opscanopy.com/jq-playground/), which runs the real jq 1.8.2. **No repair needed.** Checked live: `.items.name` on `{"items":[{"name":"a"}]}` gives the error, `.items[].name` gives `"a"`
- **Where the tool helps:** right after the first wrong example: the reader pastes their own JSON, sees the same message and adds `[]`
- **Nearest of ours:** the jq cheat sheet and day 30 of Mission 90. Both teach jq. Neither starts from the error. The jq page quotes only the first message, once
- **Sub-questions the post must answer:**
  1. What do the three messages mean, in one sentence each?
  2. How do I see the shape of my JSON at that point (`type`, `keys`)?
  3. When do I need `.[]`, `map()` or `.[0]`?
  4. Why does `.items.name` fail when `.items[].name` works?
  5. Why does `.[]` on an object give "Cannot index string with string"?
  6. How do I handle a field that is null or missing (`?`, `// []`), and what does that hide?
  7. Why does the same message look different in jq 1.7 and 1.8 (`"id"` or `("id")`)?
  8. Why does a script go on after the error, and what is exit code 5?
- **Primary sources:** [jq manual](https://jqlang.org/manual/), [jq FAQ](https://github.com/jqlang/jq/wiki/FAQ), [release notes of 1.8.2](https://github.com/jqlang/jq/releases/tag/jq-1.8.2), and runs of jq 1.8.2.
- **Ageing:** slow. Check again when a new jq version changes the messages.

### 2. YAML: mapping values are not allowed in this context

- **Title:** YAML: mapping values are not allowed in this context (52 characters). **Address:** `/blog/yaml-mapping-values-are-not-allowed/`
- **Question:** What is wrong with my YAML file, and on which line?
- **Phrases:** main "mapping values are not allowed in this context"; side "mapping values are not allowed here", "found character that cannot start any token", "did not find expected key"
- **Evidence [M]:** [10 of 10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=mapping%20values%20are%20not%20allowed%20in%20this%20context), with helm, docker compose, ansible and gitlab among them; [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=found%20character%20that%20cannot%20start%20any%20token); [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=did%20not%20find%20expected%20key%20yaml). Stack Overflow: [407,844 views](https://stackoverflow.com/q/56612042), [276,047 views](https://stackoverflow.com/q/44327773), [227,516 views](https://stackoverflow.com/q/31313452), [142,309 views](https://stackoverflow.com/q/19356278). 3,198 GitHub issues quote the message
- **Who ranks, and what they miss:** [GeeksforGeeks](https://www.geeksforgeeks.org/?p=1143994) tells readers that an equals sign is used for indentation, which is wrong. [Position Is Everything](https://www.positioniseverything.net/mapping-values-are-not-allowed-in-this-context/) says that 2 and 4 spaces cannot be mixed in one file; PyYAML 6.0.3 reads such a file without an error. [FixDevs](https://fixdevs.com/blog/yaml-mapping-values-not-allowed-here/) is better, but puts tabs first, and a tab gives a different message: kubectl answers "found character that cannot start any token". [Apimatic](https://docs.apimatic.io/rulesets/yaml-syntax-validation/mapping-value-not-allowed) is a rule page. I found no page that links each message to its own cause
- **Tool:** [JSON and YAML converter](https://opscanopy.com/json-yaml-converter/). **No repair needed.** Checked live: `- name: Deploy: prod` gives "A plain value cannot contain \": \" — at line 2, column 17. Wrap the value in quotes". Be honest in the post: for wrong indentation it says "Bad indentation of a mapping entry", not the words of the error
- **Where the tool helps:** after "find the line": the reader pastes the file and gets line and column
- **Nearest of ours:** day 27 of Mission 90, which mentions the message. [validate-gitlab-ci-yml](../../../src/content/blog/en/validate-gitlab-ci-yml.md) and [common-gitlab-ci-mistakes](../../../src/content/blog/en/common-gitlab-ci-mistakes.md) are about GitLab rules, not about YAML itself
- **Sub-questions the post must answer:**
  1. What does the message mean in plain words?
  2. What are the three common causes: a colon and space in a value, one space too many, a missing colon or a missing space after it?
  3. Why can the mistake be on the line above the one that is named?
  4. Which message does a tab give, and which an `@` or a backtick?
  5. How do I quote a value with a colon, such as a title, a time or a web address?
  6. Why do Helm files with `{{ }}` fail, and why must I render them first?
  7. How do I check the file with the program itself (kubectl, docker compose, ansible)?
  8. Why can a file be valid YAML and still be refused?
- **Primary sources:** [YAML 1.2.2, plain scalars](https://yaml.org/spec/1.2.2/#733-plain-style) and [indentation](https://yaml.org/spec/1.2.2/#61-indentation-spaces), [go-yaml](https://github.com/yaml/go-yaml), [PyYAML](https://pyyaml.org/wiki/PyYAMLDocumentation). I got the exact messages from the local kubectl and PyYAML 6.0.3 today.
- **Ageing:** very slow. The rules and the messages are years old.

### 3. Certificate name mismatch: one cause, five error messages

- **Title:** Certificate name mismatch: one cause, five error messages (57 characters). **Address:** `/blog/certificate-name-mismatch/`
- **Question:** The certificate is valid. Why does my client refuse the name?
- **Phrases:** main "x509 certificate is valid for, not"; side "no alternative certificate subject name matches target host name", "hostname/ip does not match certificate's altnames", "err_cert_common_name_invalid"
- **Evidence [M]:** Suggestions: [10 of 10 (Go)](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=x509%20certificate%20is%20valid%20for), [9 of 9 (curl)](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=ssl%20no%20alternative%20certificate%20subject%20name%20matches%20target%20host%20name), [9 of 9 (Node)](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=hostname/ip%20does%20not%20match%20certificate%27s%20altnames), [8 of 8 (mostly Java)](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=does%20not%20match%20any%20of%20the%20subject%20alternative%20names), [10 of 10 (Chrome)](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=err_cert_common_name_invalid). Stack Overflow: curl [373,525 views](https://stackoverflow.com/q/20842970), Node [261,656 views](https://stackoverflow.com/q/14262986), Java [153,347 views](https://stackoverflow.com/q/39762760), Go [46,001 views](https://stackoverflow.com/q/52915110)
- **Who ranks, and what they miss:** For the Go message, [DevOps AI Toolkit](https://devopsaitoolkit.com/blog/security-error-x509-certificate-name-mismatch/) is good and is the page to beat; it does not show the Node or Java message in the parts I could read. [DevErrors](https://deverrors.com/errors/docker-certificate-name-mismatch) says that clients look in the common name or the name list, which has not been true for Go since 1.15. For curl, the results are [mail lists](https://curl.se/mail/archive-2024-10/0002.html) and [an Ubuntu bug](https://bugs.launchpad.net/bugs/2028170). For Node they are [forum threads](https://discourse.nodered.org/t/http-request-node-err-tls-cert-altname-invalid/51841), some of which turn the check off
- **Tool:** [Certificate decoder](https://opscanopy.com/certificate-decoder/), field "Hostname to check". **No repair needed.** Checked live: `a.b.apps.example.com` against `*.apps.example.com` gives "replaces exactly one label, so it covers b.apps.example.com but not a.b.apps.example.com"
- **Where the tool helps:** after the `openssl s_client` command that saves the certificate: the reader pastes it, types the name and sees which listed name fails and why
- **Nearest of ours:** [x509-certificate-signed-by-unknown-authority](../../../src/content/blog/en/x509-certificate-signed-by-unknown-authority.md) and [unable-to-get-local-issuer-certificate](../../../src/content/blog/en/unable-to-get-local-issuer-certificate.md). Both are about trust: the client does not know the issuer. This post is about the name: the issuer is fine. The OpenSSL cheat sheet only has the command
- **Sub-questions the post must answer:**
  1. What do the messages of Go, curl, Node, Java and Chrome look like, and why are they the same problem?
  2. How do I see which names the certificate has?
  3. What does a wildcard cover, and what not?
  4. Why does an address such as 10.0.0.5 need its own entry?
  5. What does "relies on legacy Common Name field" mean?
  6. When does the server send the wrong certificate (SNI, default host, ingress)?
  7. How do I add the missing name (openssl, cert-manager, kubeadm)?
  8. Why is `curl -k` or `rejectUnauthorized: false` not a repair?
- **Primary sources:** [RFC 9525](https://www.rfc-editor.org/rfc/rfc9525), [Go crypto/x509](https://pkg.go.dev/crypto/x509#Certificate.VerifyHostname) and the [Go 1.15 notes](https://go.dev/doc/go1.15#commonname), [curl on certificates](https://curl.se/docs/sslcerts.html), [Node TLS](https://nodejs.org/api/tls.html), [kubeadm certificates](https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/).
- **Ageing:** slow. Commands for cert-manager and kubeadm need a check once a year.

### 4. Illegal base64 data at input byte 8: what it means

- **Title:** Illegal base64 data at input byte 8: what it means (50 characters). **Address:** `/blog/illegal-base64-data-at-input-byte/`
- **Question:** Kubernetes refuses my Secret. What is byte 8?
- **Phrases:** main "illegal base64 data at input byte"; side "illegal base64 data at input byte 4", "kubernetes secret illegal base64"
- **Evidence [M]:** [10 of 10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=illegal%20base64%20data%20at%20input%20byte), nine of them with a number (0, 1, 3, 4, 5, 6, 8, 12, 76). Stack Overflow: [232,745 views](https://stackoverflow.com/q/53394973), [123,007 views](https://stackoverflow.com/q/31031589). 1,221 GitHub issues quote it
- **Who ranks, and what they miss:** [Baeldung](https://www.baeldung.com/ops/kubernetes-secrets-illegal-base64-data-error), [Red Hat](https://access.redhat.com/solutions/7062899) and [a dev.to post on Flux](https://dev.to/devopsstart/fix-flux-sops-illegal-base64-data-at-input-byte-0-1fip) give causes and repairs. None of the parts I read explains the number. It is the place of the first bad character, counted from 0 [M, Go test]
- **Tool:** [Base64 tool](https://opscanopy.com/base64-encoder-decoder/). **Repair first, size S [E]** (fault N1). `cGFzc3dvcmQ` fails in Go at byte 8, but our tool says valid, "padding restored". It also does not say where the bad character is
- **Where the tool helps:** after the table of numbers: the reader pastes the value and sees the bad character
- **Nearest of ours:** [base64-is-not-encryption](../../../src/content/blog/en/base64-is-not-encryption.md), which explains what base64 is for, not this error
- **Sub-questions the post must answer:**
  1. What does the number count?
  2. Why does a plain password in `data:` cause it?
  3. When should I use `stringData`?
  4. Why do missing `=` signs, spaces, `-` and `_` fail?
  5. Why does `echo` without `-n` give a wrong password without any error?
  6. How do I find which key of the Secret is bad?
  7. Where else does it appear (Helm, kubeconfig, Docker login, Flux)?
- **Primary sources:** [Go encoding/base64](https://pkg.go.dev/encoding/base64#CorruptInputError), [RFC 4648](https://www.rfc-editor.org/rfc/rfc4648), [Kubernetes Secrets](https://kubernetes.io/docs/concepts/configuration/secret/).
- **Ageing:** very slow.

### 5. pull_request_target blocked: allow it or change it?

- **Title:** pull_request_target blocked: allow it or change it? (51 characters). **Address:** `/blog/pull-request-target-blocked/`
- **Question:** My workflow stopped on 2 December. Is it safe to allow it again?
- **Phrases:** main "pull_request_target blocked"; side "GitHub restricts pull_request_target on public repositories by default", "github actions startup failure"
- **Evidence [M]:** 744 GitHub issues quote the exact message, all since the change, for example [evcc](https://github.com/evcc-io/evcc/issues/36855) and [OpenMS](https://github.com/OpenMS/OpenMS/issues/11052). [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=pull_request_target) for the word itself, none yet for "blocked". Stack Overflow, older question: [39,558 views](https://stackoverflow.com/q/74957218). Source of the change: [GitHub, 2 December 2026](https://github.blog/changelog/2026-12-02-github-actions-will-block-pull-request-target-by-default-in-affected-public-repo/)
- **Who ranks, and what they miss:** [DevToolLab](https://devtoollab.com/blog/pull-request-target-blocked) has the message, three cases, a ready policy and its own checker. [Ajay Autade](https://ajayautade.com/blog/github-actions-pull-request-target-blocked) is also complete. [ComputingForGeeks](https://computingforgeeks.com/github-actions-pull-request-target-blocked) says the message is not documented and shows a different one. So this fails your condition "answered badly"
- **Tool:** [GitHub Actions validator](https://opscanopy.com/github-actions-validator/). **No repair needed for the main cases:** a label workflow gives no warning, a workflow that checks out the pull request code gives an error. A code checkout through `gh pr checkout` gives only the general warning (N5)
- **Where the tool helps:** before "allow it": paste the file and see whether it runs code from the pull request
- **Nearest of ours:** [github-actions-security-misconfigurations](../../../src/content/blog/en/github-actions-security-misconfigurations.md) and [github-actions-workflow-not-triggering-filters](../../../src/content/blog/en/github-actions-workflow-not-triggering-filters.md). Neither mentions the new default. **Advice: add it to both now [O].** It is the cheapest way to answer this question, and both posts are out of date without it
- **Sub-questions the post must answer:**
  1. What changed on 2 December, and for which repositories?
  2. What does the message look like, and why is there no log?
  3. Does my workflow run code from the pull request?
  4. When is `pull_request` enough?
  5. How do I split the work with `workflow_run`, and what stays risky?
  6. How do I allow one file with a policy?
  7. What does `allow-unsafe-pr-checkout` do?
- **Primary sources:** [GitHub: securely using pull_request_target](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target), [control workflow execution](https://docs.github.com/en/actions/how-tos/administer/control-workflow-execution), [changelog of 2 November](https://github.blog/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2), [actions/checkout](https://github.com/actions/checkout/blob/main/README.md).
- **Ageing:** fast. The interest will probably fall within months [E], and GitHub still changes this area.

### 6. GitHub Actions parallel steps: why your linter complains

- **Title:** GitHub Actions parallel steps: why your linter complains (56 characters). **Address:** `/blog/github-actions-parallel-steps-linter/`
- **Question:** GitHub accepts my `parallel:` steps. Why does my linter not?
- **Phrases:** main "github actions parallel steps"; side "actionlint unexpected key background", "github actions run steps in parallel"
- **Evidence [M]:** [3 of 5 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=github%20actions%20parallel%20steps). Stack Overflow: [25,369 views](https://stackoverflow.com/q/67218627), asked before the feature existed. [actionlint #693](https://github.com/rhysd/actionlint/issues/693): 104 reactions, still open. Only 46 issues and pull requests quote `unexpected key "background" for step`
- **Who ranks, and what they miss:** [RunsOn](https://runs-on.com/github-actions/parallel-steps/) now explains the rules, the actionlint 1.7.12 error and how to ignore it. [GitDash](https://gitdash.dev/blog/github-actions-parallel-steps) explains the syntax. What is missing is only a place to check a file today
- **Tool:** [GitHub Actions validator](https://opscanopy.com/github-actions-validator/). **Usable today:** it accepts valid `parallel`, `background`, `wait`, `wait-all` and `cancel` steps and finds the typo `paralel`. It does not check their rules (N4, repair S [E]), so the post may not say "checks your parallel steps"
- **Where the tool helps:** after the linter error: paste the file to see whether the other parts are right
- **Nearest of ours:** [test-github-actions-locally](../../../src/content/blog/en/test-github-actions-locally.md), which is about running workflows with act
- **Sub-questions the post must answer:**
  1. Which five keys are new, and since when?
  2. What exactly does actionlint 1.7.12 say?
  3. How do I silence only these messages?
  4. Which rules does GitHub set: ten at a time, no `if` on wait steps, none in composite actions?
  5. When do outputs become visible?
  6. Where does a failed background step show?
  7. When are separate jobs better?
- **Primary sources:** [workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax), [changelog of 25 June 2026](https://github.blog/changelog/2026-06-25-actions-steps-can-now-be-run-in-parallel/), actionlint issue 693 and [pull request 694](https://github.com/rhysd/actionlint/pull/694).
- **Ageing:** fast. The reason for the post ends on the day actionlint releases support.

### 7. Unrecognized named-value: 'env' in GitHub Actions

- **Title:** Unrecognized named-value: 'env' in GitHub Actions (49 characters). **Address:** `/blog/github-actions-unrecognized-named-value/`
- **Question:** Why can I use `env` or `secrets` in one place and not in another?
- **Phrases:** main "unrecognized named-value"; side "unrecognized named-value 'secrets'", "unrecognized named-value 'env'", "invalid workflow file"
- **Evidence [M]:** [10 of 10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=unrecognized%20named-value); [6 of 9](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=invalid%20workflow%20file). Stack Overflow: [28,946 views](https://stackoverflow.com/q/70249519) (secrets in `if`), [5,036 views](https://stackoverflow.com/q/76533385) (env). 547 GitHub issues quote it
- **Who ranks, and what they miss:** [actions/runner #480](https://github.com/actions/runner/issues/480), [a GitHub discussion](https://github.com/orgs/community/discussions/26671) and GitHub's reference pages. I found no article that shows the table with a repair for each case
- **Tool:** [GitHub Actions validator](https://opscanopy.com/github-actions-validator/). **Repair first, size M [E]** (N3). It finds `secrets` in `if` and unknown names. It misses `env` in `runs-on`, in a job `if`, in a matrix and in `with` of a reusable workflow
- **Where the tool helps:** after the table: paste the file and see each name in the wrong place
- **Nearest of ours:** [github-actions-if-condition-always-true](../../../src/content/blog/en/github-actions-if-condition-always-true.md): there the condition runs but is always true; here the file is refused
- **Sub-questions the post must answer:**
  1. What does the message mean?
  2. Which names may I use in which key?
  3. Why not `env` in `runs-on`, and what instead (`vars`, a matrix, a job output)?
  4. How do I test for an empty secret?
  5. How do I pass values to a reusable workflow?
  6. Why does one wrong name stop the whole file?
- **Primary sources:** [contexts reference](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts), with the table of keys.
- **Ageing:** medium. GitHub adds contexts from time to time.

### 8. systemd status=203/EXEC: find the cause in four checks

- **Title:** systemd status=203/EXEC: find the cause in four checks (54 characters). **Address:** `/blog/systemd-status-203-exec/`
- **Question:** Why does my service stop before the program starts?
- **Phrases:** main "status=203/exec"; side "systemd status 203 exec permission denied", "bad unit file setting"
- **Evidence [M]:** [10 of 10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=status%20203/exec) (December found none, because it searched other words); [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=bad%20unit%20file%20setting). Stack Overflow: [364,001 views](https://stackoverflow.com/q/45776003). 1,740 GitHub issues quote it
- **Who ranks, and what they miss:** [Stack Harbor](https://stackharbor.com/en/knowledge-base/systemd-service-status-203-exec-diagnosis/) and [SSD Nodes](https://www.ssdnodes.com/learn/systemd-unit-wont-start-exit-codes) are both complete and correct. Little is missing. So this also fails your condition "answered badly"
- **Tool:** [systemd unit validator](https://opscanopy.com/systemd-unit-validator/). **Repair first, size S [E]** (N2). It also cannot see the usual causes: a missing file, a missing execute bit, a bad first line
- **Where the tool helps:** only for the `ExecStart=` line: shell signs, a relative path
- **Nearest of ours:** [cron-to-systemd-timers](../../../src/content/blog/en/cron-to-systemd-timers.md)
- **Sub-questions the post must answer:**
  1. What does 203 mean?
  2. Does the file exist, with that exact path?
  3. Does it have the execute bit, and can the service user reach it?
  4. Is the first line of the script right, also after editing on Windows?
  5. Is it built for this processor?
  6. Can SELinux or `ProtectHome=` be the reason?
- **Primary sources:** [systemd.service](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html), [systemd.exec](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html).
- **Ageing:** slow.

### Considered and not proposed

| Idea | Why not now |
|---|---|
| AWS Policy Generator is closing (December rank 4) | Still after rank 3, coverage, size L. No suggestions today for ["alternative"](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=aws%20policy%20generator%20alternative) or ["deprecated"](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=aws%20policy%20generator%20deprecated). Amazon's date is 2027-03-31, so decide on rank 3 first |
| GitLab `rules` and `only` (rank 24) | [9 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=gitlab%20ci%20rules%20vs%20only). B3 (size M) does not touch this case: the validator already reports the two together. A fair fourth post, but GitLab's own page answers it well [O] |
| GitLab "chosen stage does not exist" | [8 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=chosen%20stage%20does%20not%20exist), [49,298 views](https://stackoverflow.com/q/67840199). Our post on seven GitLab mistakes starts with it. Improve that post instead |
| Variables in provisioned Grafana dashboards (rank 26) | [No suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=grafana%20provisioned%20dashboard%20variables). Our validator does not solve it |
| "undefined receiver" (rank 34) | [No suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=undefined%20receiver%20used%20in%20route). Needs B8 first, size S |
| Cron job not running (rank 38) | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=cron%20job%20not%20running), but our tools see one of the many causes. B7 (size M) is open |
| "ranges only allowed for vector selectors" | [7 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=ranges%20only%20allowed%20for%20vector%20selectors), [49,628 views](https://stackoverflow.com/q/61169517). Good subject, but our PromQL explainer accepts the wrong query (N6, size S) |
| Loki posts | B5 (L) and B6 (S) are open |
| "selector does not match template labels" | [4 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=selector%20does%20not%20match%20template%20labels), [73,945 views](https://stackoverflow.com/q/53304461). The tool works. Overlaps with [kubernetes-service-has-no-endpoints](../../../src/content/blog/en/kubernetes-service-has-no-endpoints.md) |
| `ubuntu-latest` is now Ubuntu 26.04 | [Good answers exist](https://ortamarco.me/en/blog/what-breaks-ubuntu-latest-ubuntu-26-04), and no tool of ours checks it |
| Kubernetes 1.38 upgrade (16 December) | [Many tested posts exist](https://www.ajayk.sh/blog/kubernetes-1-38-beta-tested-kind-cgroup-kuberc), and no tool of ours checks it |

Repair sizes for B3 to B8 are the December estimates [E].

## B. New tools

### Candidates for new tools

All can run in the browser with no server [O]. Freya checks the rivals for the same names in [competitors.md](competitors.md). That file had only names when I read it, so **rivals do not change these scores**.

| # | Tool | What people type | Evidence [M] | Who has the problem | Demand score |
|---|---|---|---|---|---|
| 1 | Prometheus alert rule tester (December rank 41) | promtool test rules; prometheus alert rule test | [2 of 3](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=promtool%20test%20rules); [1 of 3](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=prometheus%20alert%20rule%20test); [13,709 views](https://stackoverflow.com/q/46589949); [prometheus #1154](https://github.com/prometheus/prometheus/issues/1154), 7 reactions | People who write alerts and cannot run promtool | **2** |
| 2 | Compose to Quadlet converter (rank 48) | docker compose to quadlet; podman compose to quadlet | [4 of 5](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=docker%20compose%20to%20quadlet); [4 of 6](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=podman%20compose%20to%20quadlet); [podlet](https://github.com/containers/podlet), a program for the same job, 1,716 stars | Home servers and Red Hat users who move to Podman | **1** |
| 3 | nginx location tester | nginx location match; nginx location tester | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=nginx%20location%20match); [7 of 7](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=nginx%20location%20tester); [92,011 views](https://stackoverflow.com/q/5239131); [21,255 views](https://stackoverflow.com/q/8437613) | People whose request reaches the wrong block | **3** |
| 4 | Kubernetes manifest validator | kubernetes yaml validator | [8 of 8](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=kubernetes%20yaml%20validator); [100,726 views](https://stackoverflow.com/q/52097238); [kubeconform](https://github.com/yannh/kubeconform), 3,301 stars | Everybody who writes manifests by hand or with an assistant | **3** |
| 5 | Docker Compose file validator | docker compose validator; docker compose checker online | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=docker%20compose%20validator); [165,390 views](https://stackoverflow.com/q/29225972), which asks exactly this | Compose users without Docker on that computer | **3** |
| 6 | Terraform function and `cidrsubnet` tester | terraform cidrsubnet; terraform console online | [3 of 3](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=terraform%20cidrsubnet); [1 of 1](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=terraform%20console%20online); [15,113 views](https://stackoverflow.com/q/63171356) | People who plan subnets in Terraform | **2** |
| 7 | YAML and JSON diff that ignores order | yaml diff; yaml compare online | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=yaml%20diff); no matching question with many views; [dyff](https://github.com/homeport/dyff), 1,929 stars | People who compare two values files | **3** |
| 8 | CODEOWNERS tester | codeowners validator; codeowners syntax | [5 of 5](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=codeowners%20validator); [7 of 9](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=codeowners%20syntax); [7,289 views](https://stackoverflow.com/q/71135202) | Maintainers of larger repositories | **2** |
| 9 | .gitignore and .dockerignore tester | gitignore tester; gitignore not working | [3 of 4](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=gitignore%20tester); [none](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=dockerignore%20tester) for dockerignore; [1,105,367 views](https://stackoverflow.com/q/25436312); [108,694 views](https://stackoverflow.com/q/28097064) for dockerignore | People whose file is still tracked, or still sent to the build | **3** |
| 10 | Kubernetes NetworkPolicy tester | kubernetes network policy generator | [4 of 4](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=kubernetes%20network%20policy%20generator) on the subject, 1 of them for a generator; [none](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=network%20policy%20tester%20kubernetes) for "tester"; [66,012 views](https://stackoverflow.com/q/54827386) | Cluster teams who close traffic between namespaces | **3** |
| 11 | Kubernetes RBAC tester | kubernetes rbac generator; "forbidden" errors | [1 of 1](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=kubernetes%20rbac%20generator); [none](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=kubernetes%20rbac%20tester) for "tester"; [76,740 views](https://stackoverflow.com/q/67151953) | People who read "cannot list resource" | **3** |
| 12 | curl command converter | curl converter; curl to python | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=curl%20converter); [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=curl%20to%20python); [curlconverter](https://github.com/curlconverter/curlconverter), 8,180 stars, already does it in the browser | Developers, more than DevOps | **3** |
| 13 | SSH config tester | ssh config checker; ssh config not working | [5 of 6](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=ssh%20config%20tester); [20,469 views](https://stackoverflow.com/q/56413458) | People with several keys or jump hosts | **2** |
| 14 | Helm and Go template tester | helm template tester; helm template online | [7 of 9](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=helm%20template%20tester); [6 of 8](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=helm%20template%20online); [87,264 views](https://stackoverflow.com/q/57475521) ("nil pointer evaluating") | Chart authors | **3** |
| 15 | kubeconfig merge | merge kubeconfig files | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=merge%20kubeconfig); [4,536 views](https://stackoverflow.com/q/59646859) | People with several clusters. The file holds keys, so nothing may be stored or shared | **3** |

**Found later**, with the same rule, so that the choice is complete:

| Tool | What people type | Evidence [M] | Demand score |
|---|---|---|---|
| Compose to Kubernetes manifests | docker compose to kubernetes | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=docker%20compose%20to%20kubernetes); [4,642 views](https://stackoverflow.com/q/54834455); [kompose](https://github.com/kubernetes/kompose), 10,657 stars | **3** |
| HCL to JSON and back | hcl to json; json to hcl | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=hcl%20to%20json); [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=json%20to%20hcl); [35,918 views](https://stackoverflow.com/q/45498094) | **3** |
| logrotate explainer | logrotate not working | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=logrotate%20not%20working); [143,974 views](https://stackoverflow.com/q/25485047); [139,960 views on Server Fault](https://serverfault.com/q/375004). Only [1 of 2](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=logrotate%20tester) for "tester" | **3** |
| systemd service generator | systemd service generator | [7 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=systemd%20service%20generator). Could be a part of our unit validator | **2** |
| AWS policy checker (from Freya's list) | iam policy validator; aws policy tester | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=iam%20policy%20validator); [8 of 9](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=iam%20policy%20tester). Belongs to our policy tool, with rank 3 | **3** |
| Certificate request decoder (Freya; rank 27) | csr decoder | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=csr%20decoder). Belongs to our certificate decoder | **3** |
| Kubernetes Secret decoder (Freya; rank 23) | kubernetes secret decode | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=kubernetes%20secret%20decode). Belongs to our base64 tool | **3** |
| Quartz and EventBridge cron (Freya; rank 37) | quartz cron tester | [5 of 6](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=quartz%20cron%20tester); [none](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=aws%20eventbridge%20cron%20tester) for EventBridge. December had [10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=quartz%20cron%20expression%20generator) for a generator, which gives the 3 | **3** |
| OpenTelemetry Collector config validator (Freya) | otel config validator | [2 of 2](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=otel%20config%20validator) | **1** |
| Dependabot config validator (Freya) | dependabot.yml validator | [1 of 2](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=dependabot.yml%20validator); [1 of 1](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=dependabot%20config%20validator) | **1** |

Grok (rank 45) keeps its December row.

### The five with the strongest demand

The rule gives a 3 to many names. I put first those with **both** signs: people look for the tool itself, and a question with many views asks what the tool would answer.

| Order | Tool | Why it is here | How sure of the demand [O] |
|---|---|---|---|
| 1 | Docker Compose file validator | 10 tool phrases, and the question with 165,390 views asks for exactly this | High |
| 2 | Kubernetes manifest validator | 8 tool phrases, 100,726 views. Two Kubernetes tools of ours could link to it | High |
| 3 | nginx location tester | 7 tool phrases and 10 for the question itself, 92,011 views | High |
| 4 | Helm and Go template tester | 7 tool phrases, 87,264 views on one exact error | Medium to high |
| 5 | .gitignore and .dockerignore tester | The largest question of all, 1,105,367 views, but only 3 tool phrases: people want the answer and may not think of a tool | Medium |

**Just below:** HCL to JSON, Compose to Kubernetes, YAML diff and kubeconfig merge have 10 tool phrases each, but smaller questions. NetworkPolicy and RBAC reach 3 only through one question each. Nobody searches for a tester, so I would not choose them on demand.

**What could change this order**
- **Rivals.** My searches already met several for Compose ([DevToolLab](https://devtoollab.com/tools/docker-compose-validator), [Aback Tools](https://abacktools.com/tools/data/validators/docker-compose-validator)), nginx ([DevToolLab](https://devtoollab.com/tools/nginx-location-tester), [Incoherency](https://tools.incoherency.co.uk/nginx-location-match-explorer)), gitignore ([DevToolLab](https://devtoollab.com/tools/gitignore-tester)) and dockerignore ([Stack127](https://stack127.com/dockerignore-tester)). I did not test them. Freya decides how good they are.
- **Work in the browser.** Helm needs its real template engine, which is heavy. Kubernetes needs large schema files. Ignore rules and nginx matching are small [O].
- **Prometheus rule tests** score 2, but fit our audience and our existing observability tools better than any of the five [O].

## C. Words our tool pages never say

Measured on the live English pages on 2027-01-01: title, description and all text in the main part, without scripts. Each phrase below occurs **0 times** on its page. "Solved" means that the tool answers it today.

| # | Word or phrase | Page | Evidence [M] | Solved today | Where it belongs |
|---|---|---|---|---|---|
| 1 | mapping values are not allowed | [/json-yaml-converter/](https://opscanopy.com/json-yaml-converter/) | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=mapping%20values%20are%20not%20allowed%20in%20this%20context) | Yes | FAQ: "What does … mean?", with a link to post 2 |
| 2 | found character that cannot start any token | [/json-yaml-converter/](https://opscanopy.com/json-yaml-converter/) | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=found%20character%20that%20cannot%20start%20any%20token) | Yes for a tab. For `@` it says "bad indentation" | Same FAQ answer |
| 3 | yaml validator | [/json-yaml-converter/](https://opscanopy.com/json-yaml-converter/) | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=yaml%20validator) | Yes, for syntax only | First paragraph under the result: "works as a YAML validator for syntax" |
| 4 | cannot iterate over null | [/jq-playground/](https://opscanopy.com/jq-playground/) | [7 of 7](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=jq%20cannot%20iterate%20over%20null) | Yes | Reference table, next to the array error that is already there |
| 5 | cannot index string with string | [/jq-playground/](https://opscanopy.com/jq-playground/) | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=jq%20cannot%20index%20string%20with%20string) | Yes | Same table |
| 6 | certificate is valid for … not … | [/certificate-decoder/](https://opscanopy.com/certificate-decoder/) | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=x509%20certificate%20is%20valid%20for) | Yes | The table of error messages |
| 7 | no alternative certificate subject name | [/certificate-decoder/](https://opscanopy.com/certificate-decoder/) | [9 of 9](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=ssl%20no%20alternative%20certificate%20subject%20name%20matches%20target%20host%20name) | Yes | Same table |
| 8 | subject alternative name | [/certificate-decoder/](https://opscanopy.com/certificate-decoder/) | [7 of 7](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=check%20subject%20alternative%20name) | Yes. The page only writes "SAN" and "subjectAltName" | First use of "SAN": write it in full once |
| 9 | invalid workflow file | [/github-actions-validator/](https://opscanopy.com/github-actions-validator/) | [6 of 9](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=invalid%20workflow%20file) | Yes, for the causes it checks | FAQ on what the tool finds |
| 10 | unrecognized named-value | [/github-actions-validator/](https://opscanopy.com/github-actions-validator/) | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=unrecognized%20named-value) | Partly: `secrets` in `if` and unknown names (N3) | FAQ, and say which cases |
| 11 | parallel | [/github-actions-validator/](https://opscanopy.com/github-actions-validator/) | [3 of 5](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=github%20actions%20parallel%20steps) | Yes: valid steps are accepted | The list of what is checked |
| 12 | stage does not exist | [/gitlab-ci-validator/](https://opscanopy.com/gitlab-ci-validator/) | [8 of 8](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=chosen%20stage%20does%20not%20exist) | Yes | The section "Stage not declared in stages:": quote GitLab's message |
| 13 | bad unit file setting | [/systemd-unit-validator/](https://opscanopy.com/systemd-unit-validator/) | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=bad%20unit%20file%20setting) | Yes, for example two `ExecStart=` lines | Where the page says "refuses to load the unit" |
| 14 | timer generator | [/cron-to-systemd/](https://opscanopy.com/cron-to-systemd/) | [4 of 4](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=systemd%20timer%20generator) | Yes | First paragraph under the result |
| 15 | private key | [/chmod-calculator/](https://opscanopy.com/chmod-calculator/) | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=chmod%20private%20key); [5 of 5 for "too open"](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=permissions%200644%20for%20private%20key%20are%20too%20open) | Yes: 600 or 400 | FAQ, and next to the link to the 600 page |
| 16 | jwt expired | [/jwt-decoder/](https://opscanopy.com/jwt-decoder/) | [6 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=jwt%20expired) | Yes. Only in an example button, "Expired" | FAQ: "How do I see whether a token has expired?" |
| 17 | variable is not set | [/env-example-checker/](https://opscanopy.com/env-example-checker/) | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=variable%20is%20not%20set%20docker%20compose) | Partly: it compares two env files, it does not read the Compose file | FAQ, and say this limit |
| 18 | subnet mask to cidr | [/subnet-calculator/](https://opscanopy.com/subnet-calculator/) | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=subnet%20mask%20to%20cidr) | Partly: `192.168.1.0 255.255.255.0` works. A mask alone is read as one host, /32 | The FAQ on masks |
| 19 | ipv6 compression | [/ip-address-converter/](https://opscanopy.com/ip-address-converter/) | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=ipv6%20compression) | Yes. The page says "compressed form" | The step that explains the output |
| 20 | can I run this LLM | [/llm-vram-calculator/](https://opscanopy.com/llm-vram-calculator/) | [10 of 10](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=can%20i%20run%20this%20llm) | Yes | FAQ: "Can I run this model on my GPU?" |

**Before anyone edits:** titles, descriptions and structured data stay as they are. A changed FAQ changes the FAQ data on the page, so it needs the reason in a brief. FAQ texts exist in five languages and must change together. Plain text in the page also has four translated copies.

**Left out on purpose:** "illegal base64 data" on the base64 page and "ranges only allowed for vector selectors" on the PromQL page. Both are searched, but our tools give the wrong answer today (N1, N6). "Kubernetes secret" on the base64 page belongs to December rank 23.

## D. Faults found while testing

Found by running the tools' own code from this branch, not in the live pages. All are new against B1 to B13 of the December audit. Rohan owns the repairs. Sizes are [E].

| # | Tool and input | What happens | What should happen, and proof | Severity | Size | Repair |
|---|---|---|---|---|---|---|
| N1 | Base64, decode `cGFzc3dvcmQ` or `dGVz dA==` | "Valid". The first adds "padding restored", the second says nothing | Say that strict decoders refuse it, and where. Go gives "illegal base64 data at input byte 8" and "byte 4" ([M], Go `StdEncoding`, which Kubernetes uses). Cause: `src/lib/base64-codec/engine.ts:173` adds only a note | Medium | S | Keep decoding, add a line "Kubernetes and Go refuse this: byte N" |
| N2 | systemd validator, `ExecStart=node server.js` | Warning: "the command is not looked up in $PATH" | Allowed: a simple name is looked up in a fixed list of folders ([systemd.service](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html)). `./run.sh` is the real mistake. Cause: `src/lib/systemd-lint/rules.ts:543` | High | S | Accept a name without a slash. Keep the finding for a path that is not absolute |
| N3 | Actions validator, `runs-on: ${{ env.R }}`; also `env` in a job `if`, in a matrix, in `with` of a reusable workflow | No finding | "Unrecognized named-value: 'env'" ([contexts table](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts)) | High | M | Check each key against GitHub's table |
| N4 | Actions validator, `wait: y` where no step has the id `y`; `if:` on a `parallel` step; a group inside a group | No finding | At least the unknown id. The [syntax page](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) also forbids `if` on `wait` steps. I did not run these on GitHub | Medium | S | Add the rules that the page states |
| N5 | Actions validator, `pull_request_target` with `gh pr checkout` and `make`; separately `runs-on: ubuntu-20.04` | Only "uses checkout, review carefully"; nothing for the runner | The first runs foreign code. The runner was [retired on 2025-04-15](https://github.com/actions/runner-images/issues/11101) | Medium | S | Two small rules |
| N6 | PromQL explainer, `sum(x)[5m]` | Explains it as a subquery | Prometheus refuses it: "ranges only allowed for vector selectors" ([parser, 3.17.0](https://github.com/prometheus/prometheus/blob/v3.17.0/promql/parser/generated_parser.y)). `sum(x)[5m:]` is the right form | High | S | Return that message and the right form |

## E. Where the December files are out of date

- **Rank 2** is done: the validator is repaired and live. N3 to N5 are what is left.
- **Rank 13**, parallel steps: the tool no longer blocks it, but RunsOn has since answered the linter question. Lower it.
- **Rank 32**, 203/EXEC: more demand than written (10 suggestions, not 0), but two good answers now exist.
- **Rank 23**, Secret decoding: 10 suggestions for the shorter phrase "kubernetes secret decode". December used a longer phrase and had 5.
- **The `pull_request_target` change** of 2 December was missing. I should have found it in December.
- **Never crawled or unknown to Google:** the [sync of 2026-12-31](../../../reports/gsc/2026-12-31.md) lists six tools, now also the base64 tool and the relabel tester. The GitHub Actions validator is still among them.
- **Everything else I used still holds.** I did not check the other December rows again.

## F. What I could not find out

- Search volumes, and how many people would use a tool. No source was open to me.
- The real order of results in Google or Bing.
- Whether rival tools are right. That is Freya's part.
- Whether actionlint 1.7.12 behaves as quoted: Docker did not answer on this computer, so the quote comes from the issue and from RunsOn.
