# Content, round 1: Camila Duarte

2027-01-02, branch `growth/2027-01`. Nothing committed. Every source below was opened on 2027-01-02.

**Programs:** PyYAML 6.0.3 on Python 3.13.13 (own scanner and C library), kubectl 1.36.1, Docker Compose 5.3.1, and our converter with js-yaml 4.3.2, in Chrome on the build in `dist/` of 2027-01-02 00:16.

## 1. New post: `yaml-mapping-values-are-not-allowed`

**Question:** What is wrong with my YAML file, and on which line?
**Form:** title 52 characters, description 159, 1,757 words with samples. Two links to the converter: one under "How do you find the line?", one at the end.

### Samples

The samples were taken out of the finished file by a script, so line and column belong to the text as printed. "Scanner" is the message of `yaml.safe_load`; the C library says "in this context" at the same place.

| Sample | Scanner | Converter | kubectl |
|---|---|---|---|
| `description: Deploy: prod` | `mapping values are not allowed here`, 2:20 | `A plain value cannot contain ": "`, 2:20 | `line 2: mapping values are not allowed in this context` |
| The same in quotes | loads | converts | – |
| `- run: echo "Status: ok"` | the same message, 2:22 | `A plain value cannot contain ": "`, 2:22 | the same, `line 2` |
| The same with `run: \|` | loads | converts | – |
| `title: Note:` | the same message, 1:12 | the same as above, 1:12 | the same message, **no line** |
| `url`, `image`, `path` without quotes | loads | converts | – |
| Deployment with `labels:` too deep | the same message, 5:11 | `Bad indentation of a mapping entry`, 5:11 | `error: error parsing deployment.yaml: error converting YAML to JSON: yaml: line 5: mapping values are not allowed in this context` |
| The same, repaired | loads | converts | loads, then asks for a cluster |
| Compose file with `ports:` too deep | the same message, 4:12 | `Bad indentation of a mapping entry`, 4:12 | `line 4`. Compose: `go-yaml load error in scanner at L4.C12: mapping values are not allowed in this context` |
| The same, repaired | loads | converts | Compose: exit 0 |
| Two lines of text with `>-` | loads | converts | – |
| `spec` without a colon | the same message, 2:11 | `End of the stream or a document separator is expected`, 2:11 | `line 2` |
| `host:localhost` | the same message, 3:7 | `Bad indentation of a mapping entry`, 3:7 | `line 3` |
| The same, repaired | loads | converts | – |
| `at: 12:30` | loads as 750 | text `12:30` | – |
| Tab at the start of a line | `found character '\t' that cannot start any token`, 2:1 | `Tab characters must not be used for indentation`, 2:1 | `line 2: found character that cannot start any token` |
| `user: @alice` | `found character '@' that cannot start any token`, 1:7 | `Bad indentation of a mapping entry`, 1:7 | the C library's words, no line |
| ``cmd: `date` `` | the same with the backtick, 1:6 | `Bad indentation of a mapping entry`, 1:6 | the same, no line |
| `cmd: "echo" hi` | `expected <block end>, but found '<scalar>'`, 1:13. C library: `did not find expected key` | `Bad indentation of a mapping entry`, 1:13 | `did not find expected key`, no line |
| `cmd: '"echo" hi'` | loads | converts | – |
| `image: {{ .Values.image }}` | `found unhashable key`, 1:9 | `{{ .Values.image }} is a template placeholder, not YAML`, 1:8 | `invalid map key` |
| `dir: "{{ base }}/app"` | loads | converts | – |
| GitLab `- echo "Status: ok"` | loads as a mapping | converts, as a mapping | – |
| The same in single quotes | loads as text | converts, as text | – |
| `ports:`, `  - 80`, `  name: x` (named in words only) | error at 3:3 | `Bad indentation of a mapping entry`, 3:3 | `line 2: did not find expected '-' indicator` |
| Second document after `---`, fault on line 6 of the file | – | – | `line 4` |

**Found while testing:** a comment behind `spec` or `host:localhost` changes the message to `did not find expected key`, because a comment ends the text before it. So those lines carry no comment in the post.

### Facts

| Fact | Source |
|---|---|
| A value without quotes must never hold a colon and a space | https://yaml.org/spec/1.2.2/#733-plain-style |
| Addresses and times need no quotes; `a:1` is text | https://yaml.org/spec/1.2.2/#742-flow-mappings |
| No tabs in indentation | https://yaml.org/spec/1.2.2/#61-indentation-spaces |
| `@` and the backtick are reserved | https://yaml.org/spec/1.2.2/#53-indicator-characters |
| Which parser prints which words | The scanners of [LibYAML](https://github.com/yaml/libyaml/blob/master/src/scanner.c), [go-yaml](https://github.com/yaml/go-yaml/blob/main/internal/libyaml/scanner.go) and [PyYAML](https://github.com/yaml/pyyaml/blob/main/lib/yaml/scanner.py) |
| `windows_drive: c:`, and quotes around `{{ }}` | https://docs.ansible.com/projects/ansible/latest/reference_appendices/YAMLSyntax.html#gotchas |
| `helm template` renders on your computer | https://helm.sh/docs/helm/helm_template/ |
| `config --quiet` only checks | https://docs.docker.com/reference/cli/docker/compose/config/ |
| `--syntax-check` does not run the playbook | https://docs.ansible.com/projects/ansible/latest/cli/ansible-playbook.html |
| `--dry-run=client` does not send the object | https://kubernetes.io/docs/reference/kubectl/generated/kubectl_apply/ |
| GitLab: single quotes around commands with a colon | https://docs.gitlab.com/ci/yaml/script/#use-special-characters-with-script |

## 2. Corrected posts

All six have `updatedDate: 2027-01-02`. Titles and descriptions are unchanged. None of them says that the address holds the input.

| Post and its question | Corrected | Source or proof |
|---|---|---|
| `validate-gitlab-ci-yml`: How do I check the file before I push? | No runner starts for a broken file | https://docs.gitlab.com/ci/debugging/#verify-syntax |
| | New error text for a job without a script | [jobs.rb](https://gitlab.com/gitlab-org/gitlab/-/blob/master/lib/gitlab/ci/config/entry/jobs.rb), line 20 |
| | `.pre` and `.post`, `include`, `rules` as a list | https://docs.gitlab.com/ci/yaml/ |
| | `glab ci lint`, and that it needs a project | https://docs.gitlab.com/cli/ci/lint/ and its [source](https://gitlab.com/gitlab-org/cli/-/blob/main/internal/commands/ci/lint/lint.go), line 93 |
| | Duplicate key: our validator reports it | Run: `duplicated mapping key (line 3, column 3)` |
| | The hook refuses `!reference` | PyYAML: `could not determine a constructor for the tag '!reference'`; https://docs.gitlab.com/ci/yaml/yaml_optimization/#reference-tags |
| `common-gitlab-ci-mistakes`: Which mistakes stop my pipeline? | Stages and error text as above | As above |
| | A missing job in `dependencies` | [yaml_processor.rb](https://gitlab.com/gitlab-org/gitlab/-/blob/master/lib/gitlab/ci/yaml_processor.rb), `validate_job_dependency!`. Our validator: `depends on “compile”, which is not defined` |
| | `only` and `except` are deprecated | https://docs.gitlab.com/ci/yaml/deprecated_keywords/ |
| | A template without the dot | https://docs.gitlab.com/ci/jobs/#hide-a-job |
| `debug-alertmanager-routing`: Why does the alert reach the wrong receiver? | An open quote stops the whole file | [parse.go](https://github.com/prometheus/alertmanager/blob/main/pkg/labels/parse.go), lines 165 and 174. Our tester refuses it too |
| | `severity=~".*"` matches without the label | https://prometheus.io/docs/alerting/latest/configuration/#inhibit_rule. Our tester: matches |
| | What the tester reads and checks | Run: an unknown receiver and an unknown time interval are both named. A defined mute time does not change the result, and nothing says so |
| `debug-prometheus-relabeling`: Why did my target disappear? | Dropped targets through the API | https://prometheus.io/docs/prometheus/latest/querying/api/#targets |
| | The limit `keep_dropped_targets` | https://prometheus.io/docs/prometheus/latest/configuration/configuration/ |
| | An empty `__address__` is logged | [scrape.go](https://github.com/prometheus/prometheus/blob/v3.17.0/scrape/scrape.go#L459), line 459 |
| `cron-expressions-explained`: What does this cron line mean? | 15 times the load, three characters | Counted |
| | Clock changes, in agreement with F3 | [cronie](https://github.com/cronie-crond/cronie/blob/master/src/cron.c), cases "medium" and "negative"; https://manpages.debian.org/testing/cron/cron.8.en.html |
| | The tester leaves out a skipped time and warns | F3, and `build-tunde.md`, CT16 |
| `cron-to-systemd-timers`: How do I move a cron job to a timer? | Sample output left out, command kept | https://man7.org/linux/man-pages/man1/systemd-analyze.1.html |
| | One crontab line at a time | `blog-facts.md`, post 18 (B7 is not repaired) |

## 3. Links to the new post

- **Set:** `src/content/mission90/day-027.md`, on "mapping values are not allowed here". The same sentence blamed "an indentation or tab slip". It now says "an indentation slip or a colon without quotes", because a tab gives another message.
- **Set:** `validate-gitlab-ci-yml.md`, after "is almost always one of these".
- **For Hannah Weiss**, `src/pages/json-yaml-converter.astro`, at the end of the "Related" line: "Stuck on a YAML error? See mapping values are not allowed in this context." The last eight words link to `/blog/yaml-mapping-values-are-not-allowed/`.

## 4. Not run

- **Ansible and Helm:** not installed. The commands come from their documentation.
- **GitLab, `glab`, amtool, Prometheus, systemd, cron:** not run. Those facts rest on the sources above.
- **The dev server on port 4321:** its folder `node_modules/.vite/deps` was emptied at 00:10 while it ran. CodeMirror gets error 504 there, and a page took 45 seconds. I left the server alone and used `dist/`.
- **The new post as a page:** loaded once from the dev server: 11 sections, 3 tables and 16 code blocks are in the HTML. Not looked at in a browser. Its cover is there, and the picture text describes it.

## 5. Tests

`blog-dates`, `blog-relatedtool`, `blog-kind` and `rehype-blog-thumb`: 102 pass, 3 fail, none because of these seven posts.

- `blog-dates`: only `lets-encrypt-64-day-certificates`, dated 2027-01-02. The test reads the day in UTC, where it was still 1 January.
- `blog-kind` and `rehype-blog-thumb`: the cover of `jq-cannot-index-array-with-string` is missing. The second test stops there, so the seven posts were checked one by one: first picture is their own cover, and the small picture has the same size.
