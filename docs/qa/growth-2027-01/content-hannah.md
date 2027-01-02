# Content round 1: Hannah Weiss

2027-01-02, branch `growth/2027-01`, nothing committed. All sources below were opened on 2027-01-02. "Tested" means run by me on that day.

## 1. New post: `jq-cannot-index-array-with-string`

**Question it answers:** Why does my jq filter stop with this error, and what do I change?

### Every command in the post, with its real output

A script takes the commands out of the post and runs them in Git Bash with jq 1.8.2 (the program from the official release; its SHA-256 equals the published one). Run again after the last text change.

```text
$ echo '[{"name":"web"},{"name":"db"}]' > in.json
[exit 0]
$ jq '.name' in.json
jq: error (at in.json:1): Cannot index array with string ("name")
[exit 5]
$ jq '.name' in.json
jq: error (at in.json:1): Cannot index array with string ("name")
[exit 5]
$ jq -r '.[].name' in.json
web
db
[exit 0]
$ echo '{"items":[{"name":"web"},{"name":"db"}]}' > items.json
[exit 0]
$ jq '.items.name' items.json
jq: error (at items.json:1): Cannot index array with string ("name")
[exit 5]
$ jq -r '.items[].name' items.json
web
db
[exit 0]
$ echo '{"Reservations":[{"Instances":[{"InstanceId":"i-1"}]}]}' > ec2.json
[exit 0]
$ jq '.Reservations[].Instances.InstanceId' ec2.json
jq: error (at ec2.json:1): Cannot index array with string ("InstanceId")
[exit 5]
$ jq -r '.Reservations[].Instances[].InstanceId' ec2.json
i-1
[exit 0]
$ jq -c 'select(.name == "web")' in.json
jq: error (at in.json:1): Cannot index array with string ("name")
[exit 5]
$ jq -c '.[] | select(.name == "web")' in.json
{"name":"web"}
[exit 0]
$ jq -c 'map(select(.name == "web"))' in.json
[{"name":"web"}]
[exit 0]
$ jq '.items | type' items.json
"array"
[exit 0]
$ jq -c 'map_values(type)' items.json
{"items":"array"}
[exit 0]
$ jq -c 'paths(type == "array")' ec2.json
["Reservations"]
["Reservations",0,"Instances"]
[exit 0]
$ echo '{"items":null}' > null.json
[exit 0]
$ echo '{}' > empty.json
[exit 0]
$ jq '.items[]' null.json
jq: error (at null.json:1): Cannot iterate over null (null)
[exit 5]
$ jq '.items[]' empty.json
jq: error (at empty.json:1): Cannot iterate over null (null)
[exit 5]
$ jq -c '[.items // [] | .[]]' null.json
[]
[exit 0]
$ echo '{"name":"web","port":80}' > obj.json
[exit 0]
$ jq '.[].name' obj.json
jq: error (at obj.json:1): Cannot index string with string ("name")
[exit 5]
$ jq -r '.name' obj.json
web
[exit 0]
$ echo '{"body":"{\"id\":7}"}' > body.json
[exit 0]
$ jq '.body.id' body.json
jq: error (at body.json:1): Cannot index string with string ("id")
[exit 5]
$ jq '.body | fromjson | .id' body.json
7
[exit 0]
$ jq -r 'if type == "array" then .[] else . end | .name' in.json
web
db
[exit 0]
$ jq -r 'if type == "array" then .[] else . end | .name' obj.json
web
[exit 0]
```

Three differences from `spec.md` section 7, all correct:

- **Line number.** The spec shows `(at in.json:0)`, the post `(at in.json:1)`. The number counts the lines read. The spec's file had no line break at its end, a file made with `echo` has one. Tested: 0 without a line break, 1 with it, 3 for a file of three lines.
- **Older wording.** Tested with jq 1.5, 1.6 and 1.7.1: `Cannot index array with string "name"`, without brackets.
- **Windows.** Tested: PowerShell 5.1 gives `web/0 is not defined` for the `select` example. `cmd` refuses the single quotes.

### Facts

| Fact | Source |
|---|---|
| `.name` looks up a key; null if the key is missing | [jq manual](https://jqlang.org/manual/v1.8/#object-identifier-index) |
| `.[0]` looks up a position | [jq manual](https://jqlang.org/manual/v1.8/#array-index) |
| `.[]` returns every element, or every value of an object; `[]?` gives no error | [jq manual](https://jqlang.org/manual/v1.8/#array-object-value-iterator) |
| `map(f)` returns an array if nothing fails | [jq manual](https://jqlang.org/manual/v1.8/#map-map_values) |
| `type`, `//`, `fromjson`, `--slurp` | jq manual: [type](https://jqlang.org/manual/v1.8/#type), [//](https://jqlang.org/manual/v1.8/#alternative-operator), [fromjson](https://jqlang.org/manual/v1.8/#convert-to-from-json), [invoking](https://jqlang.org/manual/v1.8/#invoking-jq) |
| An API that wraps events in a list only if there are several | [jq manual](https://jqlang.org/manual/v1.8/#destructuring-alternative-operator) |
| `docker inspect` prints a JSON array | [Docker](https://docs.docker.com/reference/cli/docker/inspect/) |
| A Kubernetes list has its objects under `items` | [Kubernetes API concepts](https://kubernetes.io/docs/reference/using-api/api-concepts/) |
| `Reservations` and `Instances` are lists | [AWS CLI](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-instances.html) |
| Exit code 5, message on standard error | Tested, see above |

## 2. Corrected posts

All have `updatedDate: 2027-01-02`. Titles are unchanged. Only the description of the time-zone post changed, as `brief.md` section 7 says. Every YAML sample went through our validator, single steps wrapped in a small workflow. All parse. In the security post each "bad" sample gives the finding it is named after, and no "fixed" one does. The job with `if: inputs.deploy` is a fragment, so the validator misses its `runs-on` and `steps`.

### `github-actions-if-condition-always-true`

**Question:** Why does my `if:` run every time?

| Fact | Source or test |
|---|---|
| `success()` stays unless the condition calls a status function | [expressions](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions), "Status check functions" |
| Falsy values: `false`, `0`, `-0`, `""`, `''`, `null`. The strings `'0'` and `'false'` are true | [expressions](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions), "Literals"; tested in our tester |
| A condition that starts with `!` needs braces, quotes or parentheses | [workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax), `jobs.<job_id>.if`. Wider than the ready text, which named only the braces |
| `github.event.inputs` holds strings; `inputs` keeps booleans | [events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), `workflow_dispatch` |
| Text outside the braces makes the condition always true | [actions/runner#1173](https://github.com/actions/runner/issues/1173), closed; tested in our tester |

### `github-actions-cron-timezone-utc`

**Question:** In which time zone does my schedule run, and how do I change it?

| Fact | Source or test |
|---|---|
| UTC by default, `timezone:` with an IANA name, shortest interval five minutes, delays and dropped runs | [events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), `schedule` |
| `timezone:` exists since March 2026 | [GitHub changelog](https://github.blog/changelog/2026-03-26-github-actions-late-march-2026-updates/) |
| A run in the skipped hour moves to the next valid time, 2:30 to 3:00 | [events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), `schedule`, note |
| `0 9 * * 1-5` in `Europe/Berlin` lands at 09:00 before and after both clock changes of 2027 | Tested in our cron engine. 02:30 on 28 March is skipped, on 31 October it runs once |
| `Europe/Berln` gives a warning, `Europe/Berlin` none | Tested in our validator |
| `import cron from 'node-cron'`, option `timezone` | [node-cron README](https://github.com/node-cron/node-cron#timezones-and-dst) |
| `OnCalendar=` takes an IANA zone | [systemd.time(7)](https://man7.org/linux/man-pages/man7/systemd.time.7.html) |
| crontab.guru shows no time zone beside the next run | Opened in Chrome: "next at 2027-01-04 09:00:00". The old sentence stays |

### `github-actions-security-misconfigurations`

**Question:** Which security mistakes does a linter not find?

| Fact | Source or test |
|---|---|
| The workflow and the default checkout come from the default branch; `pull_request` checks out the merge commit | [using pull_request_target](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target) |
| Blocked by default in affected public repositories since 2 December 2026 | [GitHub changelog](https://github.blog/changelog/2026-12-02-github-actions-will-block-pull-request-target-by-default-in-affected-public-repo/) |
| `actions/checkout` refuses a fork's code; fixed older pins do not | [GitHub changelog](https://github.blog/changelog/2026-06-18-safer-pull_request_target-defaults-for-github-actions-checkout/). So the post says "current versions" and names older pins as exposed |
| `a284dc18…` is v45.0.9, v44.5.7 is `c65cd883…` | GitHub API, commits of both tags |
| March 2025, CVE-2025-30066 | [GHSA-mrrh-fwg8-r2c3](https://github.com/advisories/GHSA-mrrh-fwg8-r2c3) |
| MD5 is not acceptable where collisions matter | [RFC 6151](https://www.rfc-editor.org/rfc/rfc6151#section-2) |
| actionlint finds the script injection and not the other four | [actionlint checks](https://github.com/rhysd/actionlint/blob/main/docs/checks.md#untrusted-inputs) for the first half. The second half is the measurement in `blog-facts.md` (1.7.12); I did not repeat it |

### `github-actions-workflow-not-triggering-filters`

**Question:** Why did my workflow not start?

| Fact | Source or test |
|---|---|
| 3,000 files, 1,000 commits, diff that times out | [workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax), "Git diff comparisons" |
| `?` is zero or one of the character before it | [workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax), "Filter pattern cheat sheet"; tested: `*.jsx?` matches `page.js` and `page.jsx` |
| With only `branches:` set, tags do not start the workflow | [workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax), `on.push.<branches\|tags>`; tested in our tester |
| `pull_request_target` uses the default branch's file | [using pull_request_target](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target) |

### `test-github-actions-locally`

**Question:** How do I try a workflow before I push it?

| Fact | Source or test |
|---|---|
| Large image: about 17GB download, 53.1GB storage | [act v0.2.99, root.go](https://github.com/nektos/act/blob/v0.2.99/cmd/root.go#L756) |
| What our validator finds | The samples above, and `Europe/Berln` |

## 3. Links to the jq post

| Place | Link text |
|---|---|
| `src/content/mission90/day-030.md` | index that array with a string key |
| `src/content/blog/en/terraform-forces-replacement.md` | `Cannot index array with string`, in the new sentence "If it stops with …, the filter skipped a list." The post keeps its date |
| `src/pages/jq-playground.astro`, line of related links | Cannot index array with string |

No place belongs to another writer.

## 4. Tool pages

"Engine": the tool's own code, run outside the page. "Browser": typed into the page on the dev server.

| # | Page and place | Before | After | Tried |
|---|---|---|---|---|
| P1 | json-yaml-converter, lede | (nothing) | It also works as a YAML validator for syntax: a broken line is named with its line and column. It does not check a schema. | Engine: `a: 1` / `  b: 2` → "Bad indentation of a mapping entry — at line 2, column 4." `kind: Podd` passes |
| P2 | jq-playground, table | (nothing) | Two rows: `[.items[]?]` and `.body \| fromjson \| .id`, texts as in spec 4.8 | jq 1.8.2: `[]` and `7`. Without the repair: the two quoted messages |
| P3 | certificate-decoder, table | Nine messages … not in the SAN list | Two rows (Go, curl). "Eleven messages … not in the Subject Alternative Name (SAN) list" | Engine, certificate for `www.example.com`, host `api.example.com`: both messages. **curl says "target hostname"**, one word, so the planned "target host name" was changed |
| P4 | certificate-decoder, "why" | (nothing) | Enter a hostname that the certificate does not cover, and the page shows what curl, Go, Node.js, Java and Chrome say about it, each in its own words. The renewal check below the decoder looks ahead: give it the date of issue and your cron line, and it shows whether the certificate is replaced in time at 90, 64 and 45 days. It checks the rule, not your server. | Engine: five messages. Browser: "90 days: in time; 64 days: tight (2 days left); 45 days: too late." |
| P5 | base64-encoder-decoder, lede | (nothing) | In Decode mode you can also paste a whole Kubernetes Secret, as YAML or JSON: every key is decoded, and a value that Kubernetes would refuse is named. Values stay hidden until you press Show. | Engine: `password` decoded, `abc$` → "illegal base64 data at input byte 3" |
| P6 | chmod-calculator, lede | (nothing) | Below the result, type a umask to see which permissions new files and folders get: 027 gives 640 and 750. | Browser: "umask 027 · new files 640 · new directories 750" |
| P7 | subnet-splitter, lede | (nothing) | Under each block stands the Terraform cidrsubnet() line that gives the same block. | Engine: `10.0.0.64/26` in `10.0.0.0/24` → `cidrsubnet("10.0.0.0/24", 2, 1)` |
| P8 | gitlab-ci-validator | … refuses the pipeline. | … refuses the pipeline. GitLab’s own words are “chosen stage … does not exist”. | [GitLab source](https://gitlab.com/gitlab-org/gitlab/-/blob/master/lib/gitlab/ci/yaml_processor.rb): `chosen stage X does not exist`. **The name stands in the middle**, so I added the dots |
| P9 | gitlab-ci-validator | … exists in the file. A reference … | … exists in the file. A need with optional: true may be missing. A reference … | Engine: no finding with `optional: true`, error without it. [GitLab docs](https://docs.gitlab.com/ci/yaml/#needsoptional) |
| P10 | systemd-unit-validator | … ignores the line”. Where … | … ignores the line”. When systemd refuses a unit, systemctl says that it “has a bad unit file setting”. Where … | [systemd source](https://github.com/systemd/systemd/blob/main/src/core/dbus-unit.c): "Unit %s has a bad unit file setting." |
| P11 | systemd-unit-validator, comment | 439 names | 440 names | Counted in `directives.ts`: 440 |
| P12 | systemd-unit-validator | Absolute path. | Absolute path, or a bare name from systemd’s own folders. | Engine: `sleep 5` → looked up in systemd's own list; `./run.sh` → warning |
| P13 | cron-to-systemd, lede | (nothing) | So it is a systemd timer generator for people who think in cron. | Engine: gives a `.timer` and a `.service` |
| P14 | cron-to-systemd | env, MAILTO, working dir | MAILTO, working dir, assignments that need a shell | Engine: `FOO=bar` moves to `Environment=`; `FOO="a b"` and a pipe give a note |
| P15 | cron-to-systemd | per-line environment assignments (move to …) | assignments with quotes or in a line that needs a shell (move to …) | As P14 |
| P16 | ip-address-converter | … — in each form: | … — in each form. The first line is the result of IPv6 compression: leading zeros go, and the longest run of zero groups becomes ::. | True for the sample. See "Open" |
| P17 | logql-promql-helper, two lists | count_over_time | sum_over_time | Engine: `sum_over_time` keeps its name, `count_over_time` becomes `increase` |
| P18 | dockerfile-linter | A numeric index at or past the current stage, and a bare name that matches no stage, both fail the build with "invalid from flag value". | An index that does not exist yet, or a stage further down, fails the build. A bare name that matches no stage is a warning: Docker reads it as an image and pulls its latest tag. | Engine: error, error, warning; `nginx:1.27` no finding |
| P19 | alertmanager-route-tester | uses its route: block | uses its route: block and is checked for receivers and time intervals that do not exist | Engine: `undefined receiver "ghost"`, `undefined time interval "nights"` |

## 5. Open

1. **IPv6 sample, `ip-address-converter.astro:75`.** For `::ffff:192.168.1.10` the page shows `::ffff:c0a8:10a` as the compressed form, our tool prints `::ffff:192.168.1.10`. `texts.md` says that the line stays, so I left it.
2. **Expression tester and quotes.** If the outer quotes of `if: "${{ … }}"` are pasted too, the tester warns "always true". On GitHub the line is fine. The post tells the reader to leave them out.
3. **Day 30** quotes `Cannot index array with "Config"`. None of jq 1.5, 1.6, 1.7.1 and 1.8.2 prints that; all say `array with string`. I only added the link.
4. **Cover of the jq post** (Daniel Okafor). The image text says: a filter asks a JSON list for the key `name` and stops with an error; with square brackets added, the same filter reaches each object and prints web and db.
5. **Translations** (Julien Moreau): posts 1, 9 and 12, the Terraform sentence, P1 to P19. The jq post has no translation.

## 6. Checks

- **Blog tests:** `blog-relatedtool` passes. `blog-kind` and `rehype-blog-thumb` are red only because the cover of the jq post is missing. `blog-dates` is red only for `lets-encrypt-64-day-certificates` (not my post): its date is 2 January, and in UTC it was still 1 January.
- **Page shape:** `rail`, `type-scale` and `tool-hero-h1` pass.
- **Dev server:** all 21 changed pages answer with 200 and contain the new text. The jq post has no script error and no sideways scrolling at 1280 and 375 px.
- **Not tried in the browser:** most tool sentences. The computer was overloaded and the pages loaded too slowly, so I ran the engines directly (section 4). In the page itself I tried P4 (renewal), P6, the jq error and the quotes case.
- **Not run:** build, type check, full tests, as told.
