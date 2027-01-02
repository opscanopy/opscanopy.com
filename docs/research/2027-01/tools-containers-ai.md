# The ten container, Kubernetes, Terraform and AI tools

By Oleksandr Kovalenko (Kubernetes & Platform Engineer), 2027-01-01. Live build `bf74ec6`; the code in `src/` is the same.

**Summary**
- 61 new findings: 20 high, 17 medium, 24 low. 54 are small, 7 need one to two days, none needs more.
- 29 are clear and small, and each has a test case ready.
- The December findings on these tools are all still there. Where I know more, it is under the tool.
- The Docker converter is the weakest tool: it writes wrong files and says "Converted".
- The label selector tester is the best one: apart from `>` and `<`, the answers I compared agree with the Kubernetes package.
- The Dockerfile linter calls a valid line an error (DL1) and is silent on files that Docker refuses (DL2).
- The CVE converter can turn an exception with an end date into one without (CV1).
- The VRAM calculator has none of the 50 most downloaded GGUF models, and its formula is wrong for 9 of the 11 current models I checked (VR1, VR2).
- "Save snapshot" says "Saved" when a text was too large and nothing was saved (X1).

**How to read it.** [M] measured, [E] estimate, [O] opinion. S is under half a day, M one to two days; sizes are estimates. "Clear" marks a repair that is small, beyond doubt, changes nothing that is right today and can be shown by a unit test. Paths are below `src/lib/<tool>/` unless a folder is given. ⏎ is a line break, [BOM] a byte order mark. All links were read on 2027-01-01.

| Tool | High | Medium | Low | Clear and small |
|---|---|---|---|---|
| docker-run-to-compose | 9 | 3 | 2 | 7 |
| dockerfile-linter | 2 | 3 | 5 | 5 |
| kubernetes-resource-calculator | 1 | 2 | 2 | 4 |
| kubernetes-label-selector-tester | 0 | 2 | 3 | 1 |
| terraform-plan-summarizer | 1 | 3 | 2 | 4 |
| cve-ignore-converter | 3 | 2 | 3 | 5 |
| llm-vram-calculator | 3 | 1 | 0 | 1 |
| llm-token-counter | 0 | 0 | 2 | 0 |
| data-size-converter | 0 | 1 | 2 | 1 |
| case-converter | 0 | 0 | 2 | 0 |
| All tools with snapshots | 1 | 0 | 1 | 1 |
| **Total** | 20 | 17 | 24 | 29 |

## docker-run-to-compose

**Tested:** About 80 commands and Compose files, and a sweep over the 102 options of `docker run --help`. **Compared with:** `docker compose config` 5.3.1 and `docker run --help`, unless a link is given.

**Works well:** Named volumes, UDP ports, `$(pwd)` mounts, health checks written as a list, 3,000 `-e` options, Windows line ends, tabs, non-Latin values, and YAML errors that name the line.

**December:** B4 and row 22 are all still there. Of the 102 options, 30 are carried over and 65 are skipped. Compose accepts many of the missing ones, such as `gpus`, `devices`, `shm_size`, `init`, `ulimits`, `dns`, `sysctls`, `security_opt` and `logging`. That is the full list for rank 7. The five examples show none of them.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Clear | Repair |
|---|---|---|---|---|---|---|---|---|---|
| DR1 | `docker run -e PASS='p$ss' postgres:17` | `PASS=p$ss`, marked "Converted". Compose reads the value as `p`, with a warning that `ss` is not set. `sh -c 'echo $HOME'` gets the home folder of the host | `PASS=p$$ss`. A `$` in single quotes or after `\` is literal and needs `$$`. An unquoted `$PWD` stays | [M] live and `config`; [Compose, interpolation](https://docs.docker.com/reference/compose-file/interpolation/) | `engine.ts:74-164` forgets the quotes, `:633` writes the text as it is | High | M | no | Let the tokenizer remember which `$` was quoted, and write those as `$$` |
| DR2 | Compose → run: `command: --default-authentication-plugin=mysql_native_password` | `mysql:8.0 sh -c --default-auth…`. MySQL does not start. The same for any `command:` written as one line | The words of the command behind the image, without a shell | [M] live; `config` shows a list of words and no shell | `engine.ts:1077-1087`; tests `engine.test.ts:375-376` and `:612` ask for it | High | S | no | Split the text into words as Compose does. The two tests change, so Rohan decides |
| DR3 | `docker run --no-healthcheck nginx:1.27` | "No image found". The option swallows the image. Six options do this | `image: nginx:1.27` and a note | [M] `docker run --help`: these options take no value | `engine.ts:346-354` | High | S | yes | Add the six names to the list of options without a value |
| DR4 | `docker run -c 512 nginx:1.27`, `-a stdin` | `image: "512"`, `image: stdin` | `image: nginx:1.27` | [M] `docker run --help`: `-c`, `-a` take a value | `engine.ts:175` | High | S | yes | Add `c` and `a` |
| DR5 | `--tty=false`; `-d=true` | `tty: true`; `user: e` and `tty: true` | Neither key | [M] `docker run --help` | `engine.ts:486-493` | Medium | S | yes | Read `=true` and `=false` on options without a value |
| DR6 | Compose → run with `shm_size`, `devices`, `gpus`, `init`, `security_opt`, `ulimits`, `dns`, `sysctls`, `logging`, `platform`, `ipc`, `pid`, `stop_grace_period`, or `healthcheck: disable` | The key is missing from the command, and the page says "Converted" without a note | At least one note for each | [M] `config` accepts the keys | `engine.ts:804-811` lists six keys only | High | S | yes | Note every key of the service that the function does not read |
| DR7 | Compose → run: `networks: {back: {aliases: [db]}}` | `--network back=` | `--network back --network-alias db` | [M] live; [docker run](https://docs.docker.com/reference/cli/docker/container/run/) | `engine.ts:1003`, `:829-839` | High | S | yes | Read networks as a map: the key is the name |
| DR8 | Compose → run: `image: nginx:${TAG:-latest}`, volume `~/x:/y` | `'nginx:${TAG:-latest}'` and `'~/x:/y'`. Single quotes stop the shell, so the image name is invalid and `~` stays a `~` | Double quotes around `${…}`; `~/` outside the quotes | [M] tool output; [Bash manual, single quotes](https://www.gnu.org/software/bash/manual/html_node/Single-Quotes.html) | `engine.ts:822-826` | High | S | no | Use double quotes when the value holds `${`, and leave a leading `~/` bare |
| DR9 | A byte order mark, or the prompt `$ `, before `docker run` | `image: "[BOM]docker"`, `image: $`, marked "Converted" | The same as without them | [M] tool output | `engine.ts:752-759` | High | S | yes | Remove both before reading |
| DR10 | `-e 'A=x⏎y'` (a value with a line break) | A file that Compose cannot read: "could not find expected ':'" | `"A=x\ny"` | [M] `config` | `engine.ts:601-620` | Medium | S | yes | Quote a value with a line break and escape it |
| DR11 | `docker pull x && docker run …`; `… \| grep y`; `TZ=x docker run …`; `# comment` above or behind; `\` and a space at the line end; PowerShell `` ` `` and cmd `^`; `docker build .`; `docker exec …`; a Compose file | A wrong file such as `image: pull`, `image: build`, `image: "services:"`, marked "Converted" | The `docker run` part converted, or a refusal that names the problem | [M] tool output. Part of rank 7, which lists only `sudo`, `podman` and two commands | `engine.ts:74-164`, `:752-759` | High | M | no | Cut the text into commands first. Refuse when none is `docker run` |
| DR12 | `--network name=a,alias=db` | A network called `name=a,alias=db` | Network `a` with alias `db` | [M]; [docker run, --network](https://docs.docker.com/reference/cli/docker/container/run/) | `engine.ts:360-515` | Medium | S | no | Read the `name=` form |
| DR13 | Compose → run: `D: 2024-01-01` under `environment` | `-e D=`, the value is gone | A value. Compose itself passes `2024-01-01 00:00:00 +0000 UTC` | [M] `config` | `engine.ts:814` | Low | S | no | Keep the text as written and add a note |
| DR14 | `-p 80:abc`; `--name x` | Written without a note. Compose refuses both | A note | [M] `config`: "invalid containerPort: abc" | `engine.ts:580` | Low | S | no | Check the container port and the name |

## dockerfile-linter

**Tested:** About 100 files: 52 against hadolint, 49 through BuildKit. **Compared with:** hadolint 2.20.0 and the converter of BuildKit v0.35.2 (commit 44bd848), run on `FROM scratch` copies of the files.

**Works well:** Windows line ends, byte order mark, tabs, lower case, heredocs, several stages, `ARG` in tags, cache mounts and line numbers. DF003 is right about a stage that is used before it is built: BuildKit refuses it too.

**December:** Row 33 is still there. Out of date in it: `EXPOSE 99999` is more than a missing hint, because Docker refuses the file (DL2).

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Clear | Repair |
|---|---|---|---|---|---|---|---|---|---|
| DL1 | `COPY --from=nginx /a /b` | Error DF003: "Docker cannot read it as an image either" | No error. Docker reads an unknown name as an image | [M] live; BuildKit converts it; [source](https://github.com/moby/buildkit/blob/44bd8481ac316b532d5514834d7796cfcd1f4ec6/frontend/dockerfile/dockerfile2llb/convert.go#L961-L990); [Docker, external image as a stage](https://docs.docker.com/build/building/multi-stage/#use-an-external-image-as-a-stage); hadolint gives a warning (DL3022) | `rules.ts:272-283`; two tests state the wrong behaviour | High | S | yes | Make it a warning with a true text: "read as the image `nginx:latest`" |
| DL2 | `FROM` alone; `FROM x AS`; `AS 1x`; `ENV FOO`; `LABEL foo`; `COPY a`; `EXPOSE 99999`; `USER`, `WORKDIR`, `VOLUME`, `ARG` or `STOPSIGNAL` without a value; `SHELL /bin/bash -c`; `--chwon`, `--intervall`, `--mont`; an image name in capitals | Nothing about it. With a `USER` line the page says "No findings … nice Dockerfile" | An error: Docker refuses each of these files | [M] BuildKit, e.g. "ENV must have two arguments", "unknown flag: --chwon (did you mean chown?)"; [parser](https://github.com/moby/buildkit/blob/44bd8481ac316b532d5514834d7796cfcd1f4ec6/frontend/dockerfile/instructions/parse.go) | No rule; `rules.ts:18-53` does not name it | High | M | no | One new rule, "Docker refuses this line", with the messages of BuildKit |
| DL3 | `ENV TOKEN_FILE=/x`, `PASSWORD_FILE`, `MAX_TOKENS=5` | DF009: "looks like a secret" | BuildKit stays silent on names with the word FILE, PUBLIC or VERSION, and on TOKENS. hadolint DL3064 reports them, so this is a choice | [M]; [BuildKit list](https://github.com/moby/buildkit/blob/44bd8481ac316b532d5514834d7796cfcd1f4ec6/frontend/dockerfile/dockerfile2llb/validations.go#L300-L330) | `rules.ts:499-500` | Medium | S | no | Take over the exceptions of BuildKit |
| DL4 | `FROM gcr.io/distroless/static-debian13:nonroot` | DF010: "the container runs as root" | No finding. The tag `nonroot` runs as user 65532 | [M]; [distroless tags](https://github.com/GoogleContainerTools/distroless#readme), [user 65532](https://github.com/GoogleContainerTools/distroless/blob/main/common/variables.bzl) | `rules.ts:564-636` | Medium | S | yes | Skip distroless images whose tag ends in `nonroot` |
| DL5 | Two `HEALTHCHECK` lines | Nothing | A warning, as for two `CMD` lines (DF013) | [M] BuildKit MultipleInstructionsDisallowed, hadolint DL3012 | `rules.ts:734-753` | Low | S | yes | Add HEALTHCHECK to DF013 |
| DL6 | Two stages with the same name | Nothing | A warning | [M] BuildKit DuplicateStageName, hadolint DL3024 | No rule | Low | S | yes | Warn on the second one |
| DL7 | `COPY . .` before `uv sync` or `poetry install` | Nothing | DF017, as for pip | [M] the same file with pip gives DF017 | `rules.ts:798-799` | Low | S | yes | Add uv and poetry to the list |
| DL8 | `CMD npm start` | Nothing | A hint: signals do not reach the program | [M] BuildKit JSONArgsRecommended, hadolint DL3025 | No rule | Low | S | no | New info rule |
| DL9 | A file without findings | "No findings across N lines — nice Dockerfile." | Say what was checked. hadolint and Docker check more than our 17 rules | [M] DL2 shows files with this verdict that do not build; wording [O] | `engine.ts:234` | Medium | S | no | "None of our 17 rules found anything in N lines." |
| DL10 | A file pasted with ` ``` ` lines, or a Compose file | "Unknown instruction" without a hint. `apt install` is called "apt-get install" | Name the likely mistake | [M] tool output; [O] | `engine.ts:180-181`, `rules.ts:446-493` | Low | S | no | Recognise both cases in the message |

## kubernetes-resource-calculator

**Tested:** 75 quantities and 15 forms. **Compared with:** `kubectl set resources --local` v1.36.1.

**Works well:** Exponents, CPU rounded up to 1m, the hint for memory in milli-units, the warning for a limit below its request, `1.5Gi`, and links, snapshots and copied text.

**December:** Row 20 is still there. It also holds for `1gb`, `1GiB`, `512mi` and values in quotes.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Clear | Repair |
|---|---|---|---|---|---|---|---|---|---|
| KR1 | CPU `0x10`, `0b1`, `1e3m`, `100 m` | 16 cores, 1 core, 1 core, 0.1 cores | Refuse them. Kubernetes does | [M] `kubectl` refuses all four | `engine.ts:59-70` uses `Number()` | High | S | yes | Check the text against the grammar before `Number()` |
| KR2 | CPU `100u`, `1n`, `1k`; memory `.5Gi`, `+1Gi` | "is not a valid CPU quantity" | Accept them. `kubectl top` and the metrics API use `n` | [M] `kubectl`; [Quantity](https://kubernetes.io/docs/reference/kubernetes-api/common-definitions/quantity/) | `engine.ts:59-109` | Medium | S | yes | Same change as KR1 |
| KR3 | Only a limit: memory `1Gi`, 2 replicas | Total limit 2Gi. Nothing about the request | Kubernetes uses the limit as the request, so 2Gi is also requested | [Kubernetes, requests and limits](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/): "copies the limit you specified" | `engine.ts:235-251` | Medium | S | yes | Add a note for CPU and for memory |
| KR4 | CPU request `1` | "1 cores (1000m)" in the total | "1 core" | [M] tool output | `engine.ts:220`, `:224` | Low | S | yes | Singular for 1 |
| KR5 | Replicas `99999999999999999999`; memory `10Ei`; `0.1Gi` | `1.024e+23Mi`; a value above the Kubernetes maximum; 107374182 bytes instead of 107374183 | A limit, a note, and rounding up | [M] `kubectl` caps at 9223372036854775807 | `engine.ts:112-133` | Low | S | no | Limit replicas to 2147483647 and round up |

## kubernetes-label-selector-tester

**Tested:** 72 selectors and 35 manifests. **Compared with:** The Kubernetes package itself, `k8s.io/apimachinery/pkg/labels` v0.36.1, in a small Go program, and `kubectl` v1.36.1.

**Works well:** Every match or refusal I compared equals the Kubernetes package, apart from `>` and `<`. It reads Deployments, CronJobs, Services, NetworkPolicies and ServiceMonitors, and its errors name the line. The best result of the ten [O].

**December:** Row 37 (`>` and `<`) is still there. The package accepts `version>10` and matches whole numbers.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Clear | Repair |
|---|---|---|---|---|---|---|---|---|---|
| LS1 | A Pod with `labels: {v: 1}`, selector `v=1` | "1 of 1 resource matches". The missing quotes are only a remark inside the card | Say it in the summary. The Pod is never created | [M] `kubectl`: "cannot unmarshal number into Go struct field ObjectMeta.metadata.labels of type string" | `engine.ts:375` | Medium | S | no | Add a warning beside the verdict |
| LS2 | `app not in (web)` | "write "in", not "IN"" | Add: write `notin` | [M] the package refuses it too | `selector-parse.ts:434` | Low | S | yes | Extra hint when the word is `not` |
| LS3 | YAML mode: `podAffinityTerm: {labelSelector: …}` or `matchLabel: {app: web}` | "matchLabels.podAffinityTerm is a map". The visitor never wrote `matchLabels` | Name the key as written, and suggest `labelSelector` or `matchLabels` | [M] tool output; [O] | `selector-parse.ts:813` | Low | S | no | Own message for an unknown key that holds a map |
| LS4 | `-l app=web` or `kubectl get pods -l app=web` | "label key name "-l" must be …" | Read the part behind `-l`, or say to paste only that | [M]; [O] | `selector-parse.ts:270` | Low | S | no | Cut a leading `-l`, `--selector=` or kubectl command |
| LS5 | The output of `kubectl get pods --show-labels` | "is a plain string, not a Kubernetes object" | Read it. It is the quickest way to get labels from a cluster [O] | [M]; [Kubernetes, labels](https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/) | `resources.ts:253` | Medium | M | no | Accept the table, and an example for it |

## terraform-plan-summarizer

**Tested:** 45 inputs. The plans came from a real project with create, change, replace, destroy, import, move and forget. **Compared with:** Terraform 1.17.3.

**Works well:** The totals of every action in the JSON plan, colours, Windows line ends, byte order mark, a plan inside a Markdown block, `-destroy`, and clear refusals of state files, HCL and apply logs. There is no share link; a plan can hold secrets [O].

**December:** Row 39 (grammar) is still there.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Clear | Repair |
|---|---|---|---|---|---|---|---|---|---|
| TF1 | A resource that is imported and changed in the same plan | "Count mismatch … treat the list below as incomplete", and 0 imports. With JSON the line of totals leaves the import out | No mismatch, 1 import | [M] live and real plan; [Terraform writes `(imported from …)`](https://github.com/hashicorp/terraform/blob/v1.17.3/internal/command/jsonformat/plan.go#L667) | `text-parser.ts:208` and `:410-421`; `engine.ts:151`, `json-parser.ts:163-166` | High | S | yes | Set `imported` from that line, and count imports by the flag |
| TF2 | `terraform plan -json` | "not valid JSON … probably truncated" | Say that this is the event stream and which command to use | [M]; [Terraform, machine-readable UI](https://developer.hashicorp.com/terraform/internals/machine-readable-ui) | `detect.ts`, `engine.ts:59-61` | Medium | S | yes | Recognise `"@level"` in the first line |
| TF3 | A plan copied from a raw GitHub Actions log | "no resource actions … paste the whole plan" | The same result as without the time stamps | [M] tool; [the runner writes time and a space](https://github.com/actions/runner/blob/main/src/Runner.Common/Logging.cs#L86) | `text-parser.ts:365` | Medium | S | yes | Remove the time stamp when every line has one. Terragrunt prefixes (`[vpc] `) later |
| TF4 | Destroying `google_storage_bucket`, `azurerm_storage_account`, `aws_docdb_cluster`, `aws_redshift_cluster`, `google_bigquery_dataset`, `kubernetes_persistent_volume_claim` and others | No high-risk mark. 19 of 33 types I tried have none. The page does say that a missing type is unclassified | Mark the stores of data | [M] tool; which types belong there is [O] | `blast-radius.ts:38-181` | Medium | S | no | Add the data stores of Google, Azure and Kubernetes |
| TF5 | `terraform plan -refresh-only` | Warning: no "Plan:" line, the paste is probably cut off | No warning. Such a plan never has that line | [M] real output | `engine.ts:73` | Low | S | yes | Look for "This is a refresh-only plan" |
| TF6 | A multi-line value that holds the text `# a.b will be destroyed` | Counted as a destroyed resource. The cross-check then reports a mismatch | Ignored | [M] real plan | `text-parser.ts:365` | Low | S | no | Skip the lines between `<<-EOT` and `EOT` |

## cve-ignore-converter

**Tested:** 33 files, and 11 small ones through Trivy. **Compared with:** Trivy 0.77.0, Grype 0.124.0, osv-scanner 2.8.1.

**Works well:** Expiry dates between all formats that have them, quotes and non-Latin reasons, line breaks in a reason, 20,000 IDs, and a note for an entry that has already expired.

**December:** The impossible ID `CVE-20-1` (row 2 of the tool table) is still accepted.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Clear | Repair |
|---|---|---|---|---|---|---|---|---|---|
| CV1 | osv-scanner → any: `effectiveUntil = 2027-03-01` | "Ignored unknown key", and the entry has no end date. An exception for two months becomes one for ever | Carry the date over | [M] live; osv-scanner 2.8.1 calls `ignoreUntil` "deprecated in favor of 'effectiveUntil'"; [documentation](https://google.github.io/osv-scanner/configuration/), new in 2.7.1 | `cve-ignore/engine.ts:410` | High | S | yes | Read both names. Keep writing `ignoreUntil` for now: old and new versions accept it |
| CV2 | The `[[PackageOverrides]]` example from the osv-scanner documentation | "not a valid TOML key = value". Nothing is converted | Convert the `[[IgnoredVulns]]` part and note the rest | [M] osv-scanner reads the same file; [documentation](https://google.github.io/osv-scanner/configuration/) | `cve-ignore/engine.ts:387` | High | S | yes | Skip the body of other tables without reading it |
| CV3 | Grype rule with `fix-state: not-fixed`, `namespace`, `match-type`, `language`, `upstream-name` or `include-aliases` | The field disappears without a note, so the new rule hides more than the old one | A note, as for `package.version` | [M] `grype config --load` shows all fields; [Grype, filter results](https://oss.anchore.com/docs/guides/vulnerability/filter-results/) | `cve-ignore/engine.ts:188-240` | High | S | yes | Add the fields to the existing note |
| CV4 | `.trivyignore.yaml` | One "not a recognized vulnerability ID" for each line | Read it, or say that only the plain format is supported | [M]; [Trivy, filtering](https://trivy.dev/docs/latest/configuration/filtering/) | `cve-ignore/engine.ts:130-179` | Medium | M | no | Fifth format. It holds paths, reason and expiry, which the plain one loses |
| CV5 | `CVE-2024-1111 exp:2027-13-45` | `ignoreUntil = 2027-13-45T00:00:00Z` | A note, and no entry | [M] osv-scanner refuses the file: "invalid datetime". Trivy warns and still reports the CVE | `cve-ignore/engine.ts:151`, `:681` | Medium | S | yes | Check that the date exists |
| CV6 | `CVE-2024-1111 exp:2027-06-01 accepted by ops` | The line is skipped | Read it. Trivy does | [M] `trivy convert --ignorefile` | `cve-ignore/engine.ts:158-170` | Low | S | yes | First word is the ID, `exp:` may stand anywhere |
| CV7 | `cve-2024-1111`; `CVE-2024-1111#why` | Carried over. Trivy ignores neither line | A note | [M] `trivy convert --ignorefile` | `cve-ignore/engine.ts:80`, `:154` | Low | S | no | Note both |
| CV8 | `.trivyignore` with `AVD-AWS-0001` or `aws-access-key-id` | Written to Grype and osv-scanner without a note | A note: these are not vulnerabilities, so the line does nothing there | [M] tool; [Trivy, filtering](https://trivy.dev/docs/latest/configuration/filtering/) | `cve-ignore/engine.ts:747-770` | Low | S | no | Same note as for `SNYK-` IDs |

## llm-vram-calculator

**Tested:** 714 combinations of preset, quantization and context, 17 awkward values and 11 current models. **Compared with:** The `config.json` and weights index of each publisher on Hugging Face, read 2027-01-01.

**Works well:** Weights: with the real parameter count the formula gives 8.41 GiB for Qwen3 14B Q4_K_M; [the publisher's file](https://huggingface.co/Qwen/Qwen3-14B-GGUF/tree/main) has 8.38. Errors name the allowed range, and links and snapshots are exact.

**December:** Row 40 is still there. A figure for it: Mistral Small 3.2 (24B, Q4_K_M, 32k) gives 26.7 GiB and a 32 GB card. With [its own shape](https://huggingface.co/mistralai/Mistral-Small-3.2-24B-Instruct-2506/blob/main/config.json) the same formula gives 20.2 GiB, which fits 24 GB.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Clear | Repair |
|---|---|---|---|---|---|---|---|---|---|
| VR1 | The list of 18 presets | The newest models in it are the DeepSeek-R1 distills. None of the 50 most downloaded GGUF models is in it | The models in the table below | [M] [Hugging Face, most downloaded GGUF files](https://huggingface.co/models?library=gguf&sort=downloads) | `presets.ts:17-36` | High | M | no | Add 11 presets after VR2. Keep the old ones, because links and model pages use them |
| VR2 | Any current model with mixed attention | The formula counts a full cache for every layer. Gemma 4 31B at 32k: 30.0 GiB | 5.8 GiB. 50 of its 60 layers keep only 1,024 tokens | [E] from [config.json](https://huggingface.co/google/gemma-4-31B-it/blob/main/config.json); the same method meets the llama.cpp figures below | `engine.ts:47-49` | High | M | no | Two more numbers for each preset: layers with a full cache, and layers with a window and its size |
| VR3 | Presets use the name as the size: Qwen2.5 "7B" has 7.62 billion parameters | Weights up to 8% too low. In 34 of 714 combinations the page names a card that is too small | The real number | [M] [weights index](https://huggingface.co/Qwen/Qwen2.5-7B); [the Q4_K_M file](https://huggingface.co/Qwen/Qwen2.5-7B-Instruct-GGUF/tree/main) has 4.36 GiB, we say 3.98 | `presets.ts:17-36` | High | S | yes, see note | Put in the real counts. **Note:** the model pages (`src/data/variants/llm-vram.ts`) may state figures in their text; check them in the same change |
| VR4 | Context above 131,072, models above 405B, cards above 80 GB | Refused, or "no card" | Current models go to 262,144 or 1,048,576 tokens, and DeepSeek-V3.2 has 685 billion parameters | [M] publishers' files, table below | `engine.ts:31-41` | Medium | S | no | Raise the limits, and add cards of 96 GB and more |

### Models that are missing

Picked from the download lists of Hugging Face on 2027-01-01 [M]; which ones to add is [O]. Every figure is from the publisher's `config.json` and weights index, linked in the first column. "Full" layers keep the whole context, "window" layers only the last tokens, "linear" layers no cache that grows.

| Model | Parameters (billion) | Layers: full / other | KV heads × size | Longest context | KV at 32k, our formula | KV at 32k, by layer [E] |
|---|---|---|---|---|---|---|
| [Qwen4 35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B) | 56.82 in the files; the card says 35, plus 20 for n-gram embedding and 2 for MTP | 10 / 30 linear | 2 × 256 | 1,048,576 | 2.50 GiB | 0.63 GiB |
| [Qwen3.8 27B](https://huggingface.co/Qwen/Qwen3.8-27B) | 27.78 | 16 / 48 linear | 4 × 256 | 262,144 | 8.00 | 2.00 |
| [Qwen3.6 35B-A3B](https://huggingface.co/Qwen/Qwen3.6-35B-A3B) | 35.95 | 10 / 30 linear | 2 × 256 | 262,144 | 2.50 | 0.63 |
| [Qwen3.5 9B](https://huggingface.co/Qwen/Qwen3.5-9B) | 9.65 | 8 / 24 linear | 4 × 256 | 262,144 | 4.00 | 1.00 |
| [Gemma 4 31B](https://huggingface.co/google/gemma-4-31B-it) | 31.27 | 10 / 50 window 1,024 | 16 × 256 | 262,144 | 30.00 | 5.78 |
| [Gemma 4 26B A4B](https://huggingface.co/google/gemma-4-26B-A4B-it) | 25.81 | 5 / 25 window 1,024 | 8 × 256 | 262,144 | 7.50 | 1.45 |
| [Gemma 4 12B](https://huggingface.co/google/gemma-4-12b-it) | 11.96 | 8 / 40 window 1,024 | 8 × 256 | 262,144 | 12.00 | 2.31 |
| [gpt-oss 20B](https://huggingface.co/openai/gpt-oss-20b) | 20.91 | 12 / 12 window 128 | 8 × 64 | 131,072 | 1.50 | 0.75 |
| [gpt-oss 120B](https://huggingface.co/openai/gpt-oss-120b) | 116.83 | 18 / 18 window 128 | 8 × 64 | 131,072 | 2.25 | 1.13 |
| [Qwen3 14B](https://huggingface.co/Qwen/Qwen3-14B) | 14.77 | 40 / 0 | 8 × 128 | 40,960 | 5.00 | 5.00 |
| [Mistral Small 3.2 24B](https://huggingface.co/mistralai/Mistral-Small-3.2-24B-Instruct-2506) | 24.01 | 40 / 0 | 8 × 128 | 131,072 | 5.00 | 5.00 |

The linear layers keep a small state of fixed size, which I did not count. The Gemma 4 card says that its global layers use one tensor for keys and values, so its real cache can be smaller. Qwen3 14B and Mistral Small fit the present formula and could go in first. **Out of date in the present list:** the five DeepSeek-R1 distills, Qwen2.5 and Gemma 2 have successors. I would keep them, because model pages and shared links use them.

### The formula against published figures

Source: the [llama.cpp guide for gpt-oss](https://github.com/ggml-org/llama.cpp/discussions/15396), total memory in GB (10⁹ bytes). "Today" is a custom size with Q4_K_M, as a visitor would enter it. "Own shape" uses the real layers and windows with our weights and our fixed 1.5 GiB.

| Model, context | Published | Today | Own shape [E] |
|---|---|---|---|
| 20B, 8,192 | 14.9 | 17.5 | 14.6 |
| 20B, 32,768 | 15.5 | 26.7 | 15.2 |
| 20B, 131,072 | 17.9 | 63.8 | 17.6 |
| 120B, 8,192 | 64.0 | 75.7 | 73.3 |
| 120B, 32,768 | 64.9 | 83.7 | 74.2 |
| 120B, 131,072 | 68.5 | 116.0 | 77.8 |

With its own shape the 20B model is within 2%. The 120B model stays 14% too high, because its published file has 61.0 GB and Q4_K_M would have 71.4: these models come in their own 4-bit format, so a preset needs its own file size. For Llama 3.1 our cache equals the [Hugging Face table](https://huggingface.co/blog/llama31) for 8B and 70B (15.62 and 39.06 at 128,000 tokens). For 405B we say half of it, because that table used 16 KV heads and today's `config.json` has 8 [E].

## llm-token-counter

**Tested:** About 20 texts with both encodings. **Compared with:** [tiktoken](https://github.com/openai/tiktoken/blob/main/tiktoken/model.py), main branch, 2027-01-01.

**Works well:** The counts for three texts equal the ones OpenAI publishes in its [cookbook](https://developers.openai.com/cookbook/examples/how_to_count_tokens_with_tiktoken). `<|endoftext|>` is counted as plain text, and empty input, emoji, Hindi, Japanese, Windows line ends and a byte order mark give sensible results. Nothing large is loaded before the first touch.

**December:** Row 41 (OpenAI only) is still there. The list of models is **not** out of date: it agrees with tiktoken, where `gpt-5` covers every name that starts so.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Clear | Repair |
|---|---|---|---|---|---|---|---|---|---|
| TK1 | A price, then the share link, a snapshot or a reload | The text comes back, the price does not | The price too, because the cost is part of the result | [M] live. Done on purpose according to the code, so this is a choice | `LlmTokenCounterPlayground.astro:514` | Low | S | no | Add the price to the saved state; old links stay valid |
| TK2 | Looking for gpt-oss | Not named | "gpt-oss" beside `o200k_base` | [M] tiktoken uses `o200k_harmony`, which has [the same word list](https://github.com/openai/tiktoken/blob/main/tiktoken_ext/openai_public.py#L123-L131) for ordinary text | `engine.ts:6` | Low | S | no | Add the name, with "without the chat format" |

## data-size-converter

**Tested:** 44 sizes and 23 speeds. **Compared with:** Arithmetic with exact fractions, and the SI.

**Works well:** Exact results up to 250 digits, `gb` against `GB`, decimal comma and thousands comma each with a note, spaces of every kind, and a time of 5 h 57 min 55 s for 750 GiB at 300 Mbps.

**December:** Row 32 found nothing. These three are new and small.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Clear | Repair |
|---|---|---|---|---|---|---|---|---|---|
| DS1 | Speed `100` | Read as 100 bytes per second: 10 GB takes 1157 days. The note says "Read 100 as 100/s" | Name the unit. Most people mean Mbps [O] | [M] tool output | `engine.ts:374` | Medium | S | yes | "Read as 100 bytes per second. Write 100 Mbps for a link speed." |
| DS2 | `1 RB`, `1 QB` | "Did you mean B, b, kB or KiB?" | Ronna and quetta exist since 2022 | [SI, resolution 3 of 2022](https://www.bipm.org/en/cgpm-2022/resolution-3) | `units.ts:648` | Low | S | no | Say that the scale ends at yotta |
| DS3 | "Copy all" for 750 GiB | "ZB: 0", "YB: 0". The screen marks these as rounded, the copied text does not | Leave them out, or mark them | [M] live | `render.ts:46` | Low | S | no | Leave out the steps that round to 0 |

## case-converter

**Tested:** 39 texts. **Compared with:** Reading the result; there is no reference program. So both points are opinion.

**Works well:** Accents, Cyrillic, Japanese, `ß`, `HTTP` in the middle of a word, tabs, smart quotes, and 200,000 characters without a pause.

**December:** Row 27 is still there: digits are split off, `UserIDs` becomes `user_i_ds`, and a list becomes one name.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Clear | Repair |
|---|---|---|---|---|---|---|---|---|---|
| CC1 | Any text | SCREAMING_SNAKE_CASE and CONSTANT_CASE always show the same value | One row with both names | [M] tool output; [O] | `engine.ts:103` | Low | S | no | Join the rows |
| CC2 | `😀 party time` | `party_time`. The symbol is dropped without a word | A short note that symbols are left out | [M] tool output; [O] | `engine.ts:36-63` | Low | S | no | Note when something other than a separator was dropped |

## All tools with snapshots

**Tested:** One plan of 32,227 characters in the Terraform tool. **Compared with:** The live page.

**Works well:** Save, load and delete bring back the same input in all ten tools.

**December:** The December research does not have these two.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Clear | Repair |
|---|---|---|---|---|---|---|---|---|---|
| X1 | Save snapshot with more than 24 KB | The button says "Saved". Nothing is stored, and no snapshot appears | Say that it is too large, and the limit | [M] live: storage stays empty | `tool-state/wire.ts:140-155`, `snapshots.ts:88` | High | S | yes | When `addSnapshot` returns the same store, show "Too large to save (24 KB)" instead of "Saved" |
| X2 | Input of more than 16 KB, then come back later | The last shorter input is restored instead | Nothing, or a hint | Read in the code, not tried | `tool-state/last-input.ts:126` | Low | S | no | Remove the older value when the new one is too large |

## Test cases for the clear and small repairs

The column "Today" was written by a script that ran each input through the present code. X1 needs a fake button, as in `src/lib/mark-changed.test.ts`: save a value of 24,577 bytes. Today the label becomes "Saved" and the store stays empty. Expected: a label that says it was too large.

| Finding | Function | Input | Today | Expected |
|---|---|---|---|---|
| DR3 | `runToCompose` | `docker run --no-healthcheck nginx:1.27` | No image found. A `docker run` command must name an image, e.g. `nginx:alpine`. | `image: nginx:1.27`, and the note that the flag was skipped. Same for `--oom-kill-disable`, `--sig-proxy`, `--use-api-socket` |
| DR3 | `runToCompose` | `docker run --publish-all nginx:1.27` | No image found. A `docker run` command must name an image, e.g. `nginx:alpine`. | as above |
| DR3 | `runToCompose` | `docker run --quiet nginx:1.27` | No image found. A `docker run` command must name an image, e.g. `nginx:alpine`. | as above |
| DR4 | `runToCompose` | `docker run -c 512 nginx:1.27` | image: "512" / command: / - nginx:1.27 | `image: nginx:1.27`, no `command`, and the note that the flag was skipped |
| DR4 | `runToCompose` | `docker run -a stdin nginx:1.27` | image: stdin / command: / - nginx:1.27 | as above |
| DR5 | `runToCompose` | `docker run --tty=false nginx:1.27` | image: nginx:1.27 / tty: true | `image: nginx:1.27` only, without `tty` and `user` |
| DR5 | `runToCompose` | `docker run -d=true nginx:1.27` | image: nginx:1.27 / user: e / tty: true | as above |
| DR6 | `composeToRun` | `services:⏎  db:⏎    image: postgres:17⏎    shm_size: 1gb` | docker run -d --name db postgres:17; no note | One note for each key that is not carried over, naming the key. The command may stay as it is |
| DR6 | `composeToRun` | `services:⏎  db:⏎    image: postgres:17⏎    devices: ["/dev/fuse"]` | docker run -d --name db postgres:17; no note | as above |
| DR6 | `composeToRun` | `services:⏎  db:⏎    image: postgres:17⏎    healthcheck:⏎      disable: true` | docker run -d --name db postgres:17; no note | as above |
| DR7 | `composeToRun` | `services:⏎  db:⏎    image: postgres:17⏎    networks:⏎      back:⏎        aliases: [db]` | docker run -d --name db --network back= postgres:17; no note | `--network back --network-alias db`, and never `back=` |
| DR9 | `runToCompose` | `[BOM]docker run nginx:1.27` | image: "[BOM]docker" / command: / - run / - nginx:1.27 | `image: nginx:1.27`, no `command` |
| DR9 | `runToCompose` | `$ docker run nginx:1.27` | image: $ / command: / - docker / - run / - nginx:1.27 | as above |
| DR10 | `runToCompose` | `docker run -e 'A=x⏎y' nginx:1.27` | image: nginx:1.27 / environment: / - A=x / y | `- "A=x\ny"`: double quotes with an escaped line break, so that the file can be read |
| DL1 | `lint` | `FROM alpine:3.20⏎COPY --from=nginx /a /b⏎USER 1000⏎` | DF003 error line 2 | No error. A warning that `nginx` is read as the image `nginx:latest`. The tests at `engine.test.ts:269-270` and `:441-442` state the wrong behaviour and change with it |
| DL4 | `lint` | `FROM gcr.io/distroless/static-debian13:nonroot⏎COPY app /app⏎` | DF010 warning line 1 | No DF010. The same file with the tag `latest` keeps it |
| DL5 | `lint` | `FROM alpine:3.20⏎HEALTHCHECK CMD a⏎HEALTHCHECK CMD b⏎USER 1000⏎` | No findings across 4 lines — nice Dockerfile. | DF013 warning on line 2: only the last one counts |
| DL6 | `lint` | `FROM alpine:3.20 AS b⏎USER 1000⏎FROM alpine:3.20 AS b⏎USER 1000⏎` | No findings across 4 lines — nice Dockerfile. | A warning on line 3: the stage name `b` is used twice |
| DL7 | `lint` | `FROM python:3.13-slim⏎COPY . .⏎RUN uv sync --frozen⏎USER 1⏎` | No findings across 4 lines — nice Dockerfile. | DF017 info on line 2, as for `pip install -r requirements.txt` |
| DL7 | `lint` | `FROM python:3.13-slim⏎COPY . .⏎RUN poetry install⏎USER 1⏎` | No findings across 4 lines — nice Dockerfile. | as above |
| KR1 | `calculate` | `{cpuRequest: "0x10"}` | CPU request (per pod): 16000m (16 cores); Replicas: 1; Total CPU request: 16 cores (16000m); warnings: 1 | The error "… is not a valid CPU quantity." for all four |
| KR1 | `calculate` | `{cpuRequest: "0b1"}` | CPU request (per pod): 1000m (1 core); Replicas: 1; Total CPU request: 1 cores (1000m); warnings: 1 | as above |
| KR1 | `calculate` | `{cpuRequest: "1e3m"}` | CPU request (per pod): 1000m (1 core); Replicas: 1; Total CPU request: 1 cores (1000m); warnings: 1 | as above |
| KR1 | `calculate` | `{cpuRequest: "100 m"}` | CPU request (per pod): 100m (0.1 cores); Replicas: 1; Total CPU request: 0.1 cores (100m); warnings: 1 | as above |
| KR2 | `calculate` | `{cpuRequest: "100u"}` | cpuRequest "100u" is not a valid CPU quantity. | Accepted: 1m (rounded up), 1000 cores, 512Mi, 1024Mi |
| KR2 | `calculate` | `{cpuRequest: "1k"}` | cpuRequest "1k" is not a valid CPU quantity. | as above |
| KR2 | `calculate` | `{memRequest: ".5Gi"}` | memRequest ".5Gi" is not a valid memory quantity. | as above |
| KR2 | `calculate` | `{memRequest: "+1Gi"}` | memRequest "+1Gi" is not a valid memory quantity. | as above |
| KR3 | `calculate` | `{memLimit: "1Gi",replicas: "2"}` | Memory limit (per pod): 1024Mi (1Gi, 1073741824 bytes); Replicas: 2; Total memory limit: 2048Mi (2Gi, 2147483648 bytes); warnings: 0 | The same rows, and one note: without a request Kubernetes uses the limit as the request, so 2Gi is requested in total |
| KR4 | `calculate` | `{cpuRequest: "1"}` | CPU request (per pod): 1000m (1 core); Replicas: 1; Total CPU request: 1 cores (1000m); warnings: 1 | Total CPU request: `1 core (1000m)` |
| LS2 | `testSelector` | `app not in (web)` | Selector: found "not", expected one of: in, notin, =, ==, != — selector operators are case-sensitive, so write "in", not "IN". | The same error, ending with: write `notin` as one word |
| TF1 | `summarizePlan` | `Terraform will perform the following actions:⏎⏎  # aws_instance.a will be updated in-place⏎  # (imported from "i-1")⏎  ~ resource "aws_instance" "a" {⏎    }⏎⏎Plan: 1 to import, 0 to add, 1 to change, 0 to destroy.` | cross-check mismatch, import total 0; Count mismatch. Terraform's "Plan:" line reports 0 to add, 1 to change, 0 to destroy, 1 to impo… | cross-check match, import total 1, change total 1, no message |
| TF2 | `summarizePlan` | `{"@level":"info","@message":"Terraform 1.17.3","type":"version"}⏎{"@level":"info","@message":"Plan: 1 to add","type":"change_summary"}` | The input starts with "{" so it was read as JSON, but it is not valid JSON. If it came out of a log the paste is probably truncated. | An error that names the format: this is the event stream of `terraform plan -json`. Run `terraform plan -out=tfplan`, then `terraform show -json tfplan` |
| TF3 | `summarizePlan` | `2027-01-01T10:00:00.1234567Z Terraform will perform the following actions:⏎2027-01-01T10:00:00.1234567Z ⏎2027-01-01T10:00:00.1234567Z   # aws_instance.a will be updated in-place⏎2027-01-01T10:00:00.1234567Z   ~ resource "aws_instance" "a" {⏎2027-01-01T10:00:00.1234567Z     }⏎2027-01-01T10:00:00.1234567Z ⏎2027-01-01T10:00:00.1234567Z Plan: 0 to add, 1 to change, 0 to destroy.` | The paste looks like Terraform output, but no resource actions, output changes or "Plan:" line could be read from it. If this is an excerpt, paste the whole plan. | The same result as without the time stamps: cross-check match |
| TF5 | `summarizePlan` | `  # terraform_data.old has moved to terraform_data.new⏎    resource "terraform_data" "new" {⏎    }⏎⏎This is a refresh-only plan, so Terraform will not take any actions to undo⏎these.` | cross-check absent, import total 0; No "Plan:" line was found, so these counts could not be cross-checked against Terraform's own t… | No warning about a missing "Plan:" line. A refresh-only plan has none |
| CV1 | `convert osv → trivyignore` | `[[IgnoredVulns]]⏎id = "CVE-2024-1111"⏎effectiveUntil = 2027-03-01⏎` | CVE-2024-1111; notes: Ignored unknown key “effectiveUntil” in [[IgnoredVulns]] at line 3. | `CVE-2024-1111 exp:2027-03-01`, no note |
| CV2 | `convert osv → trivyignore` | `[[PackageOverrides]]⏎name = "lib"⏎vulnerability.ignore = true⏎⏎[[IgnoredVulns]]⏎id = "CVE-2024-1111"⏎` | Could not parse line 3: “vulnerability.ignore = true” is not a valid TOML key = value. | `CVE-2024-1111`, and one note that `[[PackageOverrides]]` is not carried over |
| CV3 | `convert grype → trivyignore` | `ignore:⏎  - vulnerability: CVE-2024-1111⏎    fix-state: not-fixed⏎    namespace: alpine:distro⏎` | CVE-2024-1111; notes: none | `CVE-2024-1111`, and one note for each dropped field: the rule will match more broadly. Same for `match-type`, `vex-status`, `package.language`, `package.upstream-name`, `include-aliases` |
| CV5 | `convert trivyignore → osv` | `CVE-2024-1111 exp:2027-13-45` | [[IgnoredVulns]] / id = "CVE-2024-1111" / ignoreUntil = 2027-13-45T00:00:00Z; notes: none | No entry, and a note: line 1 has no valid date. Trivy itself warns and does not ignore the finding |
| CV6 | `convert trivyignore → osv` | `CVE-2024-1111 exp:2027-06-01 accepted by ops` | no output; notes: Skipped line 1: “CVE-2024-1111 exp:2027-06-01 accepted by ops” is not a recognized vulnerability ID. No suppressions were found to convert from Trivy. | The entry with `ignoreUntil = 2027-06-01T00:00:00Z` |
| VR3 | `estimate` | `{preset: "qwen2-5-7b",quant: "fp16",context: 8192}` | params 7, weights 13.04 GiB, total 14.98 GiB, smallest card 16 GiB | params 7.62: weights 14.19, total 16.13, card 24. Then params 7.25: weights 5.54, total 8.04, card 12 |
| VR3 | `estimate` | `{preset: "mistral-7b-v0-3",quant: "q6_k",context: 8192}` | params 7, weights 5.35 GiB, total 7.85 GiB, smallest card 8 GiB | as above |
| DS1 | `transferTime` | `100` | Read 100 as 100/s — a link speed is per second. | The same note, naming the unit: read as 100 **bytes** per second; write 100 Mbps for a link speed |

## What I did not check

- Phone layout and keyboard are Devika's part.
- No container was started and no image was built: the Docker service does not run on this computer. `docker compose config` and BuildKit's converter read files without it.
- Only the English pages were opened. The tools are the same in all languages.
- Snyk has no free program that works without an account, so its format rests on the documentation in the code.
- I measured no model's memory myself.
