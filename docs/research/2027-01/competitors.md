# Rivals for the new tools, and for the site as a whole

Freya Andersson, 2027-01-01. Continues the December file (`git show research/2026-12:docs/research/competitors.md`). Nothing is built here.

## Summary

- I tried my own input on rivals for **16 tool ideas**: **3 yes, 2 yes as a part of a tool we have, 11 no**. Ten more groups of names were looked at only briefly, and all are a no for now.
- The ideas with the most searches (Compose, Kubernetes YAML, nginx, Helm, ignore files) each already have a free, good tool that runs in the browser.
- **Best five, in order [O]:** Prometheus alert rule tests, OpenTelemetry Collector config check, Alertmanager message preview, Terraform expression tester, grok patterns.
- **Number 1 has a cost:** the official query engine is a 2.9 MB compressed download, almost three times our largest file. The official test runner does not compile for the browser as it is.
- **Number 2 is cheaper than it looks:** the project publishes its own field lists, 30 KB compressed for the core part. Few people search for it.
- **New since December:** amlint shows Slack messages from an Alertmanager file since 2026-12-28. Number 3 is therefore smaller than I thought.
- **Whole site:** we already have snapshots, share links, pins, recent tools and offline pages. We lack opening a file, saving a result as a file, an embed and a command-line version.
- **Found on the way:** a file dropped on our GitHub Actions validator lands in the middle of the example text. Repair this first.

## How to read this

- **[M]** measured or seen by me on 2027-01-01, **[E]** estimate, **[O]** opinion. All links were opened on 2027-01-01. Four refused my script with error 403: the two grok pages named in section 4, and two npm pages, whose facts come from npm's own registry. Stars, licences and last changes come from GitHub's API on the same day.
- **"Stays in the browser"** means: I put the marker `zqx77` in the input and searched every request the page made for it. "None" means that no request held it.
- **"Free, no account"** means that I could use the page without paying or signing in.
- **"No source link"** means that I saw no link to the page's source code. It does not prove that there is none.
- **Effort:** S under half a day, M one to two days, L more. All are [E].
- **Demand score** is Nikhil's, from [keywords.md](keywords.md): 3 is the strongest. December ranks are from `opportunities.md` on the research branch.
- **Inputs** are in section 5, so that anybody can repeat a test. They are made up.
- **Sizes** are my own builds, made outside the repository. Compare: our largest file today is the token table at 1.03 MB compressed (`CLAUDE.md`).

## 1. What changed in the last week

- **amlint** was not in the December file. Version 0.9.0 of [2026-12-28](https://github.com/danikdanik2013/amlint/pull/74) draws the Slack message that an alert sends, in its [browser playground](https://danikdanik2013.github.io/amlint/playground/). It also lists problems in the config and shows the route. It is a direct rival of our Alertmanager route tester. [M]
- **DevOpsHacks** has more in our field than the December file names: a [GitLab rules tester](https://devopshacks.dev/tools/gitlab-ci-rules-tester), a [Terraform function playground](https://devopshacks.dev/tools/terraform-function-playground) and a [Helm previewer](https://devopshacks.dev/tools/helm-template-previewer). I cannot say when they were added. [M]
- **Scarlet Beast** was not in the December file either. It publishes careful one-file checkers, such as [logrotate](https://scarletbeast.com/logrotate-check/) and [prometheus.yml](https://scarletbeast.com/prometheus-config-check/). [M]
- I did not repeat the December tests.

## 2. New tools: 16 ideas, tested

### The table

| # | Idea | Demand score | Best free browser rival | Sends input? | What is left for us | Verdict |
|---|---|---|---|---|---|---|
| C1 | Prometheus alert rule tests | 2 | None that runs a test file | No | The whole job | **Yes, first** |
| C2 | OpenTelemetry Collector config check | 1 | OTelStarter Doctor, OTelBin | No (one rival does) | Wrong fields and wrong values | **Yes, second** |
| C3 | Alertmanager message preview | not measured | amlint, Slack only | No | Email, PagerDuty, own template files | **Yes, as a part of our route tester** |
| C4 | Terraform expression and `cidrsubnet` tester | 2 | DevOpsHacks | No | Three functions it lacks, real language code | **Yes, fourth** |
| C5 | Grok patterns | December rank 45 | DevToolLab, with two faults | No | Right answers | **Yes, as a part of our regex tester** |
| C6 | Docker Compose validator | 3 | DevOpsHacks, all faults found | No | Almost nothing | No |
| C7 | Kubernetes manifest validator | 3 | ToolEnhancer, all faults found | No | Almost nothing | No |
| C8 | nginx location tester | 3 | ToolNinja, all right | No | Nothing | No |
| C9 | Helm template tester | 3 | Chris Collins, Helm's own code | No | Nothing | No |
| C10 | `.gitignore` and `.dockerignore` tester | 3 | Stack127, all right | No | Nothing | No |
| C11 | NetworkPolicy tester | 3 | Chris Collins, all right | No | Nothing | No |
| C12 | RBAC tester | 3 | Ajay Autade, all right | No | Nothing | No |
| C13 | CODEOWNERS tester | 2 | DevToolLab, all right | No | Nothing | No |
| C14 | Compose to Quadlet | 1 | madrzejewski.com, nearly complete | No | Filling in `${TAG:-1.29}` | No |
| C15 | `prometheus.yml` check | not measured | Scarlet Beast, 6 of 8 and honest about the rest | No | Two checks | No |
| C16 | GitLab `rules:` tester | not measured | DevOpsHacks, all right | No | Nothing | No |

### C1. Prometheus alert rule tests (December rank 41): yes

- **Web page:** [ToolSorcerer alert rules builder](https://toolsorcerer.com/prometheus_alert_rules_builder). Free, no account, adverts, no source link. Input sent: none. [M]
- **Command line:** [promtool test rules](https://prometheus.io/docs/prometheus/latest/configuration/unit_testing_rules/), Apache-2.0, version 3.17.0. This is the reference.
- **Command line, rule style:** [pint](https://github.com/cloudflare/pint), Apache-2.0, 1,067 stars, last change 2026-12-28. It checks rules but does not run test files. I found no editor plug-in that runs them.
- **Real input:** an error-ratio alert with its test file. promtool: success. ToolSorcerer reads the three rules and writes test files, but I found no place to run mine. It plays a made-up hour of traffic instead. It also changed `severity: page` to `warning` without saying so. [M]
- **Awkward input:** `absent_over_time` and `histogram_quantile`. promtool: both alerts fire as expected. ToolSorcerer says of the first that it "does not end with a comparison", and its simulator does not use my series. [M]
- **An old attempt exists:** [promtool in WebAssembly](https://www.josherich.me/short/prometheus-promtool-wasm), from 2023, checks rules and configs but does not run tests. Its repository has 3 stars and has not changed since 2023-09-30. [M]
- **Ours could:** run a real test file on real series in the browser and show, minute by minute, why an alert did or did not fire.
- **Building blocks [M]:**
  - **Query engine** of [Prometheus](https://github.com/prometheus/prometheus), Apache-2.0, maintained (v3.17.0, 2026-12-11). I compiled it to WebAssembly: 14.7 MB, **2.9 MB with Brotli**, 3.6 MB with gzip. It answered a small query.
  - **The test runner does not compile** unchanged: its package for limits needs system calls that a browser does not have. We would write the loop of [unittest.go](https://github.com/prometheus/prometheus/blob/main/cmd/promtool/unittest.go) again on top of the engine, or patch it.
  - **[promql-rs](https://github.com/prometheus-community/promql-rs)**, Apache-2.0, 29 stars, says itself that it is not complete. Watch it.
- **Effort:** L. **Risk [O]:** the download. Load it only after the first press, as the token counter does.

### C2. OpenTelemetry Collector config check: yes

- **Web pages:**
  - [OTelStarter Doctor](https://otelstarter.com/doctor). Free, no account, no source link. Input sent: none. [M]
  - [OTelBin](https://www.otelbin.io/) in "Browser-only" mode. Free, no account, [Apache-2.0](https://github.com/dash0hq/otelbin), 591 stars, last change 2026-12-26. Input sent: none. Its other mode checks on a server. [M]
  - [ollystack](https://www.ollystack.com/validate) gives the real Collector's answer, but **sends the whole config**: I saw `POST /api/v1/validate` with my marker. [M]
- **Command line:** `otelcol validate`, [Apache-2.0](https://github.com/open-telemetry/opentelemetry-collector), version 0.167.0. This is the reference. I did not look for an editor plug-in.

| Planted fault (reference: otelcol 0.167.0) | OTelStarter | OTelBin, browser | [tools.bubble.ro](https://tools.bubble.ro/tools/otel-collector-validator) | ollystack, server |
|---|---|---|---|---|
| Exporter `otlp/backend` is not defined | found | 1 error shown | found | found |
| Unknown field `send_batch_sizes` | **missed** | **missed** | **missed** | found |
| No endpoint for `otlphttp/backend` | **missed** | **missed** | **missed** | not reached |
| No `check_interval` in `memory_limiter` | **missed** | **missed** | **missed** | not reached |
| Second file: old field `metrics.address` | **missed** | **missed**, 0 errors | **missed** | not tested |
| Second file: `spike_limit_mib` above `limit_mib` | **missed** | **missed**, 0 errors | **missed** | not tested |

- The second file is the awkward one: the Collector refuses to start, and all three browser pages show no error. bubble.ro even warns that the valid name `otlp_http` is unknown. [M]
- **Ours could:** name wrong fields, missing values and impossible limits for the common components, without sending the config.
- **Building blocks [M]:**
  - **Official field lists:** the project keeps one `config.schema` file per component: 45 in the [core repository](https://github.com/open-telemetry/opentelemetry-collector) (**30 KB compressed together**) and 410 in [contrib](https://github.com/open-telemetry/opentelemetry-collector-contrib). Apache-2.0. The list for `batch` was last changed on 2026-12-01. They do not forbid unknown fields, so our tool must do that itself. Some refer to shared parts that must be joined first.
  - **[Ajv](https://github.com/ajv-validator/ajv)**, a schema checker: MIT, 8.21.0 of 2026-12-26, 33 KB compressed.
  - **Not the real Collector code:** with only six components it is 48 MB, 9.2 MB compressed. [Cloudflare allows 25 MiB per file](https://developers.cloudflare.com/workers/platform/limits/).
- **Effort:** L, because rules such as the `memory_limiter` limits must be written by hand. **Risk [O]:** demand score 1. It fits our readers better than it fits search.

### C3. Alertmanager message preview: yes, inside our route tester

- **Web page and editor:** [amlint](https://danikdanik2013.github.io/amlint/playground/), [MIT](https://github.com/danikdanik2013/amlint), 1 star, version 0.9.0 of 2026-12-28. Free, no account. Input sent: none; it loads Python from a public network first. It also has a [VS Code extension](https://marketplace.visualstudio.com/items?itemName=dpyly.amlint). [M]
- **Command line:** `amtool template render`, [Apache-2.0](https://github.com/prometheus/alertmanager), version 0.35.1. This is the reference.
- **Web pages for Go templates:** [gotemplate.io](https://www.gotemplate.io/) (no source link) and [repeatit.io](https://repeatit.io/) ([MIT](https://github.com/rytsh/repeatit)). Free, no account. Input sent: none.
- **Real input:** a Slack title with `toUpper` and `reReplaceAll`. amtool and amlint: `[FIRING:1] Cpu`. gotemplate.io and repeatit.io: `function "toUpper" not defined`. [M]
- **Awkward input:** an email with a template file and a PagerDuty text. amlint finds the receiver but shows no message. [M]
- **Ours could:** show the message for email, PagerDuty and webhooks too, with the reader's own template file and a mix of firing and resolved alerts, next to the route.
- **Building block [M]:** Alertmanager's own [template package](https://github.com/prometheus/alertmanager/blob/main/template/template.go), Apache-2.0, maintained (v0.35.1, 2026-11-24). Compiled to WebAssembly with its functions: 10.9 MB, **2.1 MB with Brotli**, 2.6 MB with gzip. It gave the right answer for `toUpper`.
- **Effort:** M to L. **Risk [O]:** amlint may add email soon. Build this only after the route tester's December and January faults are repaired.

### C4. Terraform expression and `cidrsubnet` tester: yes, fourth

- **Web page:** [DevOpsHacks playground](https://devopshacks.dev/tools/terraform-function-playground). Free, no account, no source link. Input sent: none. [M]
- **Web page with real Terraform:** [hcl-playground.com](https://hcl-playground.com/). Free, no account, source public but [without a licence file](https://github.com/scottx611x/hcl-playground). It **runs on a server** (`POST /evaluate`). [M]
- **Command line:** [terraform console](https://developer.hashicorp.com/terraform/cli/commands/console), version 1.14.3. This is the reference. **Editor:** the official [VS Code extension](https://github.com/hashicorp/vscode-terraform) completes and checks code. I did not test whether it runs expressions.
- **Real input:** `cidrsubnets("10.1.0.0/16", 4, 8, 4)`. DevOpsHacks and Terraform agree. [M]
- **Awkward input:** eleven more expressions. DevOpsHacks refuses `formatdate` and `yamlencode`, although it names them as real functions, and does not know `templatestring`. It handled the other eight, among them the error for `cidrhost` outside the block. [M]
- **Ours could:** evaluate with the language's own code and draw the blocks that `cidrsubnet` cuts, linked with our subnet tools.
- **Building blocks [M]:** [HCL](https://github.com/hashicorp/hcl), MPL-2.0, maintained (last change 2026-12-22), with go-cty. Compiled to WebAssembly with nine functions: 8.1 MB, 2.1 MB with gzip. It ran `cidrsubnet`, `formatdate` and `yamlencode`. **Cheaper start:** our own `src/lib/ip-core.ts` already has the arithmetic for the four network functions.
- **Effort:** S for the `cidrsubnet()` line in our subnet splitter (December rank 22), L for the full tester. Do the small part first.

### C5. Grok patterns: yes, inside our regex tester

- **Web pages:** [DevToolLab](https://devtoollab.com/tools/grok-pattern-tester), free, no account, no source link, input sent: none [M]. [Inventive HQ](https://inventivehq.com/tools/developer/grok-pattern-builder) and [grok-debugger.shoellein.de](https://grok-debugger.shoellein.de/) put a robot check in front: **could not check**.
- **Program:** Logstash itself, or the library [go-grok](https://github.com/elastic/go-grok). I ran neither.
- **Real input:** time, level, thread, bytes. DevToolLab is right, and turns `:int` into a number. [M]
- **Awkward input:** a named group `(?<queue>…)` and the address `2001:db8::1`. DevToolLab drops `queue` and cuts the address to `2001:db8::`, so the seconds are lost too. There is no warning. [M]
- **Ours could:** show every field, and warn when a pattern matches only a part of an address.
- **Building blocks [M]:** the [official pattern files](https://github.com/logstash-plugins/logstash-patterns-core), Apache-2.0, 2,178 stars, last change 2026-07-29. They are text, so the download is small [E]. The ready-made JavaScript library [grok-js](https://www.npmjs.com/package/grok-js) is from 2020: do not use it.
- **Effort:** M. **Risk [O]:** the patterns use rules that JavaScript's regular expressions lack. Name what is not supported.

### C6 to C16: no, a good free tool exists

Every page in this table is free and was used without an account. None sent my input. [M]

| # | Existing answers | Licence and adverts | Real input | Awkward input | Building block, if we ever want it | Why not |
|---|---|---|---|---|---|---|
| C6 Compose validator | [DevOpsHacks](https://devopshacks.dev/tools/docker-compose-validator), [InBrowser.App](https://inbrowser.app/tools/docker-compose-validator), [Anaroq](https://anaroq.com/tools/compose-analyzer); command line `docker compose config`, [docker-compose-linter](https://github.com/zavoloklom/docker-compose-linter) (MIT) | No source link on DevOpsHacks or Anaroq. InBrowser.App: [public](https://github.com/InBrowserApp/InBrowserApp), no licence file | Four planted faults: DevOpsHacks found 4. InBrowser.App found only the wrong key, Anaroq missed the undefined volume and service | New syntax (`models`, `gpus`, `post_start`): DevOpsHacks accepts it, as Docker Compose 5.3.1 does | [Official schema](https://github.com/compose-spec/compose-spec/blob/main/schema/compose-spec.json), Apache-2.0, 13 KB compressed, maintained | DevOpsHacks is complete on my files |
| C7 Kubernetes manifests | [ToolEnhancer](https://toolenhancer.com/developer/kubernetes-yaml-validator), [InBrowser.App](https://inbrowser.app/tools/kubernetes-yaml-validator); command line [kubeconform](https://github.com/yannh/kubeconform) (Apache-2.0); editor [YAML language server](https://github.com/redhat-developer/yaml-language-server) | ToolEnhancer: no source link | Misspelt field, wrong types: both found them | Selector that does not match, removed API, `500mb`, bad name: ToolEnhancer found all. InBrowser.App missed the selector, the name and the quantity. kubeconform has no answer for the removed API | [Schemas](https://github.com/yannh/kubernetes-json-schema), 218 KB compressed for version 1.35 | ToolEnhancer finds more than kubeconform |
| C8 nginx location | [ToolNinja](https://toolninja.io/tools/nginx-location-tester), [OpsResolve](https://www.opsresolve.com/nginx), [Gixy-Next](https://gixy.io/scanner/) (a security scan); command line `nginx -t` | ToolNinja: adverts, no source link. Gixy-Next: [public](https://github.com/MegaManSec/Gixy-Next) | Prefix, exact and regex locations: ToolNinja agrees with nginx 1.29.4 | Nested location, `/%73tatic/`, double slash: ToolNinja right on all nine addresses I tried. OpsResolve: could not check, it did not take my file | None ready for the browser. [crossplane](https://github.com/nginxinc/crossplane) is Python, Apache-2.0 | A solved problem |
| C9 Helm templates | [Chris Collins](https://geekychris.github.io/tools/helm-kustomize/), [DevOpsHacks](https://devopshacks.dev/tools/helm-template-previewer), [helm-playground.com](https://helm-playground.com/); command line `helm template` | Chris Collins: no source link. helm-playground: [AGPL-3.0](https://github.com/shipmight/helm-playground), last change 2025-08-14 | My chart: DevOpsHacks renders it, also the large number as `1.2345678e+07`, as Helm does | `.Capabilities.APIVersions.Has`: helm-playground stops with an error, DevOpsHacks is right. Chris Collins uses Helm 4.2.3's own code; I did not get my whole chart through it | Helm in WebAssembly, Apache-2.0, 7.7 MB download on the Collins page | Two working tools, one of them with Helm's own code |
| C10 Ignore files | [Stack127](https://stack127.com/dockerignore-tester), [0xelitesystem](https://0xelitesystem.github.io/dockerignore-vs-gitignore-pattern-tester/); command line `git check-ignore` | Stack127: names an advert network, no source link. 0xelitesystem: [MIT](https://github.com/0xelitesystem/dockerignore-vs-gitignore-pattern-tester) | `node_modules`, `*.log`: right | `!docs/README.md` after `docs/`, nested paths: Stack127 agrees with Docker's own code on 11 of 11 | [ignore](https://www.npmjs.com/package/ignore), MIT, 7.0.19 of 2027-01-01, 4 KB compressed | Right, and one page shows Git and Docker side by side |
| C11 NetworkPolicy | [Chris Collins](https://geekychris.github.io/tools/network-policy/), [CodingTool](https://codingtool.dev/zero-trust-policy-simulator) (not tested); command line [Cyclonus](https://github.com/mattfenwick/cyclonus) (MIT) | No source link | Named port: right | `endPort` with two selectors in one rule: right, in a matrix | None needed | Right, with the reason for each pair |
| C12 RBAC | [Ajay Autade](https://ajayautade.com/tools/kubernetes-rbac-generator), [NestedBit](https://nestedbit.com/tools/kubernetes-rbac-explainer); command line [kubectl-who-can](https://github.com/aquasecurity/kubectl-who-can) (Apache-2.0) | No source links | ClusterRole through a RoleBinding: both limit it to the namespace | `list` on one named Secret, and a role that is missing: Ajay Autade explains both and the field selector that is needed | None needed | Better than most documentation |
| C13 CODEOWNERS | [DevToolLab](https://devtoollab.com/tools/codeowners-tester), [Protooli](https://protooli.com/codeowners) (GitLab too, not tested); command line [codeowners](https://github.com/hmarr/codeowners) (MIT) | DevToolLab: no source link. Protooli: adverts | Last match wins: right | Empty owner, `!` and `[Db]`: right on all 7 paths, and it says which lines GitHub skips | Small enough to write by hand | Complete |
| C14 Compose to Quadlet | [madrzejewski.com](https://madrzejewski.com/en/tools/docker-compose-podman-quadlet-converter), [QuadletGen](https://quadletgen.com/), [ProHomeLab](https://prohomelab.com/en/tools/compose-quadlet); command line [podlet](https://github.com/containers/podlet) (MPL-2.0) | QuadletGen: [MIT](https://github.com/liqi199315/compose-to-quadlet). madrzejewski: no source link | Two services: all convert the common fields | Memory limit, network alias, `${TAG:-1.29}`: madrzejewski keeps the first two and leaves the variable. ProHomeLab fills in the variable and refuses the other two. podlet rejects the variable | podlet is written in Rust; not measured | Demand score 1, and the best one is nearly complete |
| C15 prometheus.yml | [Scarlet Beast](https://scarletbeast.com/prometheus-config-check/), [Granafa](https://granafa.com/tools/) (a generator); command line `promtool check config` | No source links | Valid file: no problem found | Eight files with one fault each: 6 found in promtool's own words. For the wrong role `pods` and the open bracket in a regex it says that it cannot tell | Prometheus's config package did not compile for the browser together with the test runner | Good, and honest about its limits |
| C16 GitLab rules | [DevOpsHacks](https://devopshacks.dev/tools/gitlab-ci-rules-tester), [gitlab-ci-visualizer](https://github.com/yyewolf/gitlab-ci-visualizer) (web and VS Code, MIT, not tested); command line [gitlab-ci-local](https://github.com/firecow/gitlab-ci-local) (MIT, 4,203 stars) | DevOpsHacks: no source link | `rules:` with a branch: right | `extends`, `!reference` and old `only:`: right by GitLab's documentation. I had no GitLab to compare with | None needed | Repair our GitLab validator first (December rank 8) |

### Looked at briefly, not tested

These are not part of the 16. I ran no input of mine, except for logrotate. All are a no as a new tool.

| Idea | What exists in the browser | Advice [O] |
|---|---|---|
| Promtail to Alloy | I found none. [`alloy convert`](https://grafana.com/docs/alloy/latest/reference/cli/convert/) does it on the command line. Promtail [ended on 2026-03-02](https://grafana.com/docs/alloy/latest/set-up/migrate/from-promtail/). The converter sits in an [internal package](https://github.com/grafana/alloy/tree/main/internal/converter) that other programs cannot import | The only open field here, but it shrinks every month. Not now |
| logrotate check | [Scarlet Beast](https://scarletbeast.com/logrotate-check/) found both of my planted faults (`size 100m`, a comment after `rotate 4`). [ToolQuill](https://toolquill.net/sysadmin/logrotate-dry-run-simulator) simulates runs | No |
| HCL to JSON and back | [DevToolbox](https://www.dev-toolbox.tech/tools/hcl-json), [iotools](https://iotools.cloud/tool/json-to-hcl-converter), and more | No |
| YAML diff | [ToolsZone](https://www.toolszone.net/en/tools/yaml-diff-viewer), [DevUtils.lol](https://devutils.lol/tools/yaml-diff) (MIT), [JSONCompare](https://jsoncompare.com/yaml-compare) | No |
| curl converter | [curlconverter](https://curlconverter.com/), MIT, 8,180 stars | No |
| SSH config | [Toolbox](https://toolbox.thoughtasylum.com/ssh-config), [Go-Supertools](https://go-supertools.com/tool/ssh-config-analyzer) | No |
| kubeconfig merge | [kubeconfig-merger](https://github.com/QJoly/kubeconfig-merger) (MIT), and kubectl itself | No. The file holds keys |
| AWS policy tester, AWS cron | [Policy simulator](https://hidekazu-konishi.com/tools/iam_policy_simulator_tool.html) and [EventBridge check](https://hidekazu-konishi.com/tools/eventbridge_cron_rate_validator_tool.html) by one author; command line [iam-simulate](https://github.com/act-security-labs/iam-simulate) (AGPL-3.0) | No. Keep ranks 3 and 37 as parts of our tools |
| Kubernetes Secret decoder, certificate requests, Dependabot and `action.yml` | Not compared again. They are December ranks 23, 27 and 36 | No new pages. Keep them as parts of our tools |
| Ingress to Gateway API | [RawOps](https://rawops.dev/tools/ingress-to-gateway-api), [Saileshrijal](https://saileshrijal.com.np/tools/ingress-to-gateway-api); command line [ingress2gateway](https://github.com/kubernetes-sigs/ingress2gateway) (Apache-2.0) | No |

### The five best, with reasons [O]

1. **Prometheus alert rule tests (C1).** The only idea where I found no browser tool that does the job. It belongs beside our Loki alert rule tester and relabel tester.
2. **OpenTelemetry Collector check (C2).** All three browser pages pass a file that the Collector refuses, and the page that is right sends the config away. That is our promise exactly.
3. **Alertmanager message preview (C3).** Makes our route tester whole again next to amlint.
4. **Terraform expressions (C4).** One good rival with clear gaps. The first step costs half a day.
5. **Grok (C5).** The one rival I could test cuts data without a word. A part of an existing tool, no new page to rank.

**Where I differ from the demand list.** Nikhil's first five by demand are C6, C7, C8, C9 and C10. I would build none of them: we would be the third or fourth right answer, on a site that Google hardly shows yet. If the founder prefers demand to an open field, take **C6, the Compose validator**. Its official schema is 13 KB, and our docker run converter could link to it.

## 3. The whole site: what others offer

Looked at: [it-tools](https://it-tools.tech/) (GPL-3.0, 41,652 stars), [CyberChef](https://gchq.github.io/CyberChef/) (Apache-2.0, 36,936 stars), [crontab.guru](https://crontab.guru/), [jwt.io](https://www.jwt.io/), [amlint](https://github.com/danikdanik2013/amlint) (the GitHub and VS Code based one), [InBrowser.App](https://inbrowser.app/) (374 stars) and [Chris Collins' tools](https://geekychris.github.io/tools/) (784 tools by its own count). The last two stand in for "grew recently". I have no figure for their visitors, so that is my choice [O]. All work without an account.

"We have it" was checked in our code. [M]

| Feature | Who has it [M] | Do we have it? [M] | Would it help our visitors? [O] | Possible without sending input? | Effort [E] |
|---|---|---|---|---|---|
| **Open or drop a file** | CyberChef (up to 2 GB), Chris Collins (also whole folders) | **Half, by accident.** No button anywhere. A file dropped on the GitHub Actions validator is inserted into the example text. 19 of our playgrounds use the same editor | Yes, much: these are files on a disk, not text in the clipboard | Yes | **S** for the repair, **M** for a button in the shared kit |
| **Save the result as a file** | it-tools ("Download docker-compose.yml"), CyberChef, Chris Collins | No. `src/lib/download.ts` exists, but only Mission 90 uses it | Yes, for Compose files, systemd units and policies | Yes | **S** |
| **Embed in other pages** | I saw no embed button on any of the seven. it-tools, CyberChef, crontab.guru and jwt.io send no header that forbids it | No. `public/_headers:92` forbids it. Planned in `docs/plans/growth-2026-10/PLAN.md:112`, not merged | Little for visitors, more for being found: each embed is a link | Yes, but the frame rule must change for those pages only | **M** |
| **Command-line version** | amlint (pip, Docker, Homebrew), CyberChef ([npm package](https://github.com/gchq/CyberChef/wiki/Node-API), 11.7.0) | No | Some: a check in a pipeline. But amlint has one and 1 star, so it does not bring fame by itself | Yes | **L** |
| **Editor plug-in** | amlint (VS Code, Neovim, Helix) | No | Some, for the GitHub Actions validator. actionlint is strong there | Yes | **L** |
| **API** | None of the seven on the web | No | No. It needs a server, and the input would leave the browser | **No** | Do not build |
| **Saved work** | CyberChef (recipes), Chris Collins (keeps the last text) | Yes, snapshots in all 42 tools. One fault: above 24 KB nothing is stored ([ALL1](tools-observability.md)) | Repair the fault | Yes | **S** |
| **Share links** | CyberChef, amlint, Chris Collins | Yes, in 38 of 42. Left out on purpose in Base64, env checker, hash generator and JWT decoder | Have it | Yes, after the `#` | none |
| **Favourites** | it-tools, CyberChef | Yes, pins (at most 10) | Have it | Yes | none |
| **History** | Chris Collins (recent tools) | Yes, recent tools and the last input. No list of earlier inputs per tool | Little. Snapshots do this job, and pasted secrets should not pile up | Yes | Do not build |
| **Offline use** | it-tools (service worker seen), CyberChef (download the whole app), InBrowser.App ("Install app") | Yes for pages visited before, with an install button. Not for the rest of the site | Some, for people on closed networks. The Docker image already serves them | Yes | **M** |
| **Examples** | amlint, Chris Collins | Yes, in every tool | Have it | Yes | none |
| **Steps in a chain** | CyberChef (recipes) | Half: a hand-over between some tools (`src/lib/tool-state/handoff.ts`) | Little for DevOps files | Yes | **L**, do not build |
| **More languages** | InBrowser.App (I counted 23 in its menu) | Five | No. Localized pages are hardly indexed yet | Yes | Do not build |

### The three best ideas from this table [O]

1. **Open or drop a file, everywhere.** First the repair: a dropped file must replace the text, and the page must say so. Then one "Open file" button in the shared kit. Everything stays in the browser.
2. **Save the result as a file**, with the right name (`compose.yaml`, `app.service`, `policy.json`). The code exists.
3. **The embed that is already planned.** The only idea here that could bring in new visitors and links. It needs a decision, because it changes the frame rule in `public/_headers` for the embed pages.

### One finding

| No. | Page | Steps | What happens | What should happen | Proof | Cause | Severity | Size | Repair |
|---|---|---|---|---|---|---|---|---|---|
| F1 | [/github-actions-validator/](https://opscanopy.com/github-actions-validator/), and probably every tool with the same editor | Open the page, drop a file `ci.yml` on the editor | The file's text is put where it was dropped: `naname: dropped … me: PR Build (insecure)` | The file replaces the text | Live build `bf74ec6`, with a simulated drop in Chrome [M]. One tool tested | The editor's own default: `node_modules/@codemirror/view/dist/index.js:5137` | Medium | S | Catch the drop in the shared kit and replace the whole text |

## 4. What I could not check

- **Grok:** two of three pages stand behind a robot check.
- **OpsResolve's nginx tester** kept its own sample. I do not know if its answers are right.
- **A converter on [mylinux.work](https://mylinux.work/projects/promtail-to-alloy)** for Promtail stands behind a robot check. Its description says that it is a Bash script.
- **GitLab and Logstash:** no reference program here. Those verdicts rest on the documentation.
- **Chris Collins' Helm page** with my complete chart: I changed two of its files, and it then reported an error in its own sample, as Helm would.
- **Speed on a phone:** not measured. The sizes above are downloads, not waiting times.
- **Size of a complete test runner for C1:** unknown until the loop is written. 2.9 MB is the engine alone.
- **Late names from [keywords.md](keywords.md):** Compose to Kubernetes and the systemd service generator. I did not look for their rivals.
- **Who visits these sites:** no public figure seen, so none is given.

## 5. The inputs

Reference programs: promtool 3.17.0, amtool 0.35.1, otelcol 0.167.0, terraform 1.14.3, nginx 1.29.4, kubeconform 0.8.0, podlet 0.3.2, Docker Compose 5.3.1, Helm 4.3.3, git.

**C1, rules** (the test file feeds `http_requests_total` with 90 good and 10 bad requests a minute, and three buckets; alerts are expected at 12 and 15 minutes)

```yaml
groups:
  - name: shop
    rules:
      - alert: HighErrorRatio
        expr: sum by (job) (rate(http_requests_total{code=~"5.."}[5m])) / sum by (job) (rate(http_requests_total[5m])) > 0.05
        for: 5m
        labels: {severity: page}
        annotations:
          summary: '{{ $labels.job }} fails {{ $value | humanizePercentage }}'
      - alert: BackupMissing
        expr: absent_over_time(backup_last_success_timestamp_seconds{job="nightly"}[10m])
        for: 10m
        labels: {severity: ticket}
      - alert: SlowRequests
        expr: histogram_quantile(0.9, sum by (le) (rate(req_seconds_bucket[5m]))) > 0.5
        for: 2m
```

**C2, first and second file**

```yaml
receivers: {otlp: {protocols: {grpc: {}}}}
processors: {batch: {send_batch_sizes: 100}, memory_limiter: {limit_mib: 400}}
exporters: {debug: {}, otlphttp/backend: {}}
service: {pipelines: {traces: {receivers: [otlp], processors: [memory_limiter, batch], exporters: [debug, otlp/backend]}}}
---
receivers: {otlp: {protocols: {grpc: {endpoint: 0.0.0.0:4317}}}}
processors: {batch: {timeout: 5}, memory_limiter: {check_interval: 1s, limit_mib: 400, spike_limit_mib: 500}}
exporters: {otlp_http/backend: {endpoint: "http://x.example.test:4318", retry_on_failure: {enabled: true}}}
connectors: {forward: {}}
service:
  telemetry: {metrics: {address: 0.0.0.0:8888}}
  pipelines:
    traces/in: {receivers: [otlp], processors: [memory_limiter, batch], exporters: [forward]}
    traces/out: {receivers: [forward], exporters: [otlp_http/backend]}
```

**C3, Slack title, and the awkward receiver**

```yaml
title: '[{{ .Status | toUpper }}:{{ .Alerts.Firing | len }}] {{ .CommonLabels.alertname | reReplaceAll "High(.*)" "$1" }}'
---
email_configs:
  - to: ops@example.test
    html: '{{ template "mail.html" . }}'
pagerduty_configs:
  - routing_key: x
    description: '{{ .CommonLabels.alertname | toUpper }}'
```

**C4, the twelve expressions**

```hcl
cidrsubnets("10.1.0.0/16", 4, 8, 4)
cidrsubnet("fd00::/48", 16, 255)
cidrhost("10.0.0.0/30", 4)
setproduct(["a","b"],[1,2])
formatdate("YYYY-MM-DD", timeadd("2027-01-31T00:00:00Z","24h"))
jsondecode("{\"a\":1.50}")
yamlencode({b=true,a=[1,"2"]})
{for k,v in {a=1,b=1}: v => k...}
regexall("[a-z]+","1ab2cd")
templatestring("x")
sort([3,10,1])
coalescelist([],["z"])
```

`templatestring("x")` is also wrong in Terraform, which wants two values. The point is that the page calls the function unknown.

**C5, pattern and line**

```text
%{TIMESTAMP_ISO8601:ts} %{LOGLEVEL:level} \[%{DATA:thread}\] (?<queue>[0-9A-F]{6}): %{NUMBER:bytes:int} bytes from %{IPORHOST:client}(?: in %{NUMBER:secs:float}s)?
2027-01-01T10:00:00,123Z WARN [worker-1] 4F2A9C: 512 bytes from 2001:db8::1 in 0.25s
```

**C6, the file with four faults**

```yaml
services:
  web:
    image: nginx:1.29
    port: ["8080:80"]
    depends_on: [databse]
    restart: on-fail
  db:
    image: postgres:17
    volumes: ["pgdata:/var/lib/postgresql/data"]
    ports: ["8080:5432"]
```

**C7 to C16, in words**

- **C7:** a Deployment with `replcas`, a selector that does not match and `containerPort: "80"`; a PodDisruptionBudget in `policy/v1beta1`; a ConfigMap with `yes` and `8080`; a Pod named `Bad_Name` with `500mb`; a Certificate.
- **C8:** eight locations of every kind, one nested in another. Addresses such as `/static/img/a.png`, `/api/v2/x.png`, `/%73tatic/a.png`, `//static/a.png` and `/A.PNG`.
- **C9:** one template with `include`, `tpl`, `required`, `toYaml`, `lookup` and `.Capabilities`; values with `big: 12345678`.
- **C10:** `node_modules`, `*.log`, `docs/`, `!docs/README.md`, `/build/*`, `!build/keep.txt`, `**/tmp`, `secret?.env`, and 11 paths.
- **C11:** four Pods in two namespaces. One policy: `web` by the named port `http`; `prom` in `ops` by ports 8999 to 9001.
- **C12:** a ClusterRole with `list` on the Secret `tls-cert`, bound in `shop`, and a binding to a Role that does not exist.
- **C13:** `*`, `*.js`, `docs/*`, `/apps/`, `/apps/api/` without owner, a line with `!`, two with `[ ]`, `*.sql` without owner.
- **C14:** two services with `${TAG:-1.29}`, `$$HOME`, a UDP port, a health check, a memory limit and a network alias.
- **C15:** one valid file; eight with one fault each: `scrape_intervall`, a timeout above the interval, a URL as target, the role `pods`, an open bracket in a regex, `hashmod` without `modulus`, `lables`, the action `drp`.
- **C16:** `workflow: rules`, `extends`, `!reference`, a tag regex, `changes`, a job without rules and a job with `only: [tags]`, run for a push to the default branch.
