# Exact cases: containers, files, Kubernetes Secrets and client messages

By Oleksandr Kovalenko (Kubernetes & Platform Engineer), 2027-01-01. Branch `growth/2027-01`. Read with `decisions.md`, `brief.md` and `docs/research/2027-01/repairs.md`.

- **Every expected result rests on a run of the real program today**, or on its source where the text says so. Nothing in our code was changed.
- **DR2 changes one existing test, not two.** The second one named in the research uses a list and must keep passing.
- **DR2 is more than "no shell in front".** Docker Compose drops everything after an unquoted `&&`, `;`, `|`, `<` or `>`, so the tool must warn.
- **DL1 also changes one sentence on the linter page**, in five languages. It says such a build fails, and that is wrong.
- **JY2:** the message names the placeholder, the line and the repair. It flagged none of 1,084 valid YAML files.
- **Secrets:** values are hidden until the visitor asks. The input is written in two places today, and both must stop for a Secret.
- **Client messages:** one function of 1.1 KB builds the texts. They equal the real programs in 89 of 89 comparisons.
- **Not every client refuses a certificate that has only a common name.** Node, Java and curl up to 8.23 accept it. Go, Chrome and curl 8.24 refuse it.
- **YAML post:** two main causes and two further ones, 13 samples. Our converter explains only the first cause in clear words.

**[M]** is measured, **[E]** an estimate, **[O]** an opinion. All links were read on 2027-01-01. `⏎` is a line break in an input.

**Programs:** Docker Compose 5.3.1, BuildKit 0.35.2, GNU bash (Git for Windows), kubectl 1.36.1, the Kubernetes packages v0.36.1, Go 1.26.4, Node.js 24.16.0, Java 25.0.5.1 (Temurin), Apache HttpClient 5.7, curl 8.24.0 and 8.23.0 (curl.se builds), Chrome 159.0.8154.113, Python 3.13.13, PyYAML 6.0.3, js-yaml 4.3.2, OpenSSL 3.1.4.

---

## 1. Packages 2 and 3

### 1.1 Cases that are ready

| Repairs | Where the input and the result are |
|---|---|
| GR1, GR2, JY1, TS1 | `docs/research/2027-01/tools-observability.md`, test table at lines 298–308 |
| TF1, DR3, DR4, DR6, DR7, DR9, KR1, CV1, CV2, CV3 | `docs/research/2027-01/tools-containers-ai.md`, test table at lines 250–293 |
| DR2, DR8, DL1, JY2 | Below. These replace the short versions in the research |

### 1.2 DR2: a one-line `command:`

**Rule.** Compose splits the line into words itself and starts no shell. It uses [go-shellwords](https://github.com/mattn/go-shellwords/blob/v1.0.13/shellwords.go), and we do the same:

1. Spaces, tabs and line breaks separate words. Single and double quotes keep them together and disappear.
2. A backslash outside single quotes takes the next character as it is. `\n` becomes a line break and `\t` a tab.
3. **At the first unquoted `;`, `&`, `|`, `<` or `>` Compose stops and drops the rest without a message.** A word that starts with a digit right before `>` goes too (`2>/tmp/x`).
4. An open quote, a lone bracket or a backslash at the end is an error.
5. `*`, `~` and `#` have no special meaning, so our command must quote them.

`entrypoint:` on one line follows the same rule [M]: the first word goes to `--entrypoint`, the others go behind the image.

In every case the file is `services:⏎  s:⏎    image: busybox⏎    command: <input>`. The result starts with `docker run -d --name s`. Source for all rows: `docker compose config`, and the words our command gives in bash [M].

| # | `command:` | Expected after the name | Today |
|---|---|---|---|
| DR2-1 | `--default-authentication-plugin=mysql_native_password` | `busybox --default-authentication-plugin=mysql_native_password` | `busybox sh -c --default-…` |
| DR2-2 | `postgres -c max_connections=200 -c shared_buffers=256MB` | `busybox postgres -c max_connections=200 -c shared_buffers=256MB` | One word behind `sh -c` |
| DR2-3 | `sh -c 'echo a && echo b'` | `busybox sh -c 'echo a && echo b'` | A shell inside a shell |
| DR2-4 | `"echo a && echo b"` | `busybox echo a` and warning W1 with `&` | `sh -c 'echo a && echo b'`, which does more than Compose |
| DR2-5 | `"cmd arg 2>/tmp/x"` | `busybox cmd arg` and W1 with `>` | `sh -c 'cmd arg 2>/tmp/x'` |
| DR2-6 | `"echo $$HOME"` | `busybox echo '$HOME'` | The shell would fill in `$HOME`. Compose passes the text |
| DR2-7 | `"run ${TWO} --z=\"${TWO}\""` | `busybox run ${TWO} "--z=${TWO}"` | No variable works |
| DR2-8 | `"ls *.txt ~/x"` | `busybox ls '*.txt' '~/x'` | A shell would expand both |
| DR2-9 | `"a '' b"` | `busybox a '' b` | One word behind `sh -c` |
| DR2-10 | `""` | `busybox`, no warning | `busybox sh -c ''` |
| DR2-11 | `"echo 'a"` | Error E1 | A command that cannot run |
| DR2-12 | `"echo (a)"` | Error E1 | As above |
| DR2-13 | `entrypoint: /docker-entrypoint.sh --flag`, no `command:` | `--entrypoint /docker-entrypoint.sh busybox --flag` | `--entrypoint '/docker-entrypoint.sh --flag'`, a program that does not exist |

- **W1:** ``Docker Compose reads a one-line `command:` without a shell and stops at the first unquoted `&`. It ignores the rest, and so does this command. If you need a shell, write `command: sh -c "…"`.`` The character and the key (`command` or `entrypoint`) are filled in.
- **E1:** ``Docker Compose refuses this `command:` (invalid command line string). Check the quotes, brackets and backslashes, or write it as a list.``

**Proof of the rule [M]:** a prototype gave the same words as Compose for 1,500 random lines, and bash read 20,000 generated commands back without a difference.

**Tests that change**

| Test in `src/lib/docker-run-to-compose/engine.test.ts` | Change |
|---|---|
| Lines 366–381, "preserves a shell-form string command as a single unit on round-trip" | **Changes.** It asks for `sh -c` and for `- echo a && echo b`. New expectation: DR2-4. For the way back use DR2-3: the YAML holds `- sh`, `- -c` and `- echo a && echo b` |
| Lines 608–613, "unescapes compose $$ when going to docker run" | **Stays as it is.** Its command is a list, and a list is not split. The research named it by mistake |

### 1.3 DR8: `${TAG}` and `~`

**Rule.** Compose fills in `$NAME` and `${…}` in every value, and it turns a leading `~` of a volume source into the home folder. `$$` is a plain dollar sign. Therefore:

1. A value without a variable keeps today's quoting.
2. A value with a variable goes into double quotes.
3. If the rest of such a value holds `"`, `\`, a backtick, `$` or `!`, those parts go into single quotes and only the variable into double quotes. Inside double quotes bash would read them ([Bash manual](https://www.gnu.org/software/bash/manual/html_node/Double-Quotes.html)).
4. In a volume source, a leading `~/` stays outside the quotes ([Bash manual, tilde expansion](https://www.gnu.org/software/bash/manual/html_node/Tilde-Expansion.html)). In `environment:` it stays quoted, because Compose does not expand it there [M].
5. In a one-line `command:`, a variable outside quotes stays bare, because Compose splits its value into words too [M].

| # | Compose value | Expected part of the command | Today |
|---|---|---|---|
| DR8-1 | `image: nginx:${TAG:-latest}` | `"nginx:${TAG:-latest}"` | `'nginx:${TAG:-latest}'` |
| DR8-2 | `image: nginx:$TAG` | `"nginx:$TAG"` | `'nginx:$TAG'` |
| DR8-3 | Volume `~/x:/y` | `-v ~/x:/y` | `-v '~/x:/y'` |
| DR8-4 | Volume `~/my dir:/m` | `-v ~/'my dir:/m'` | `-v '~/my dir:/m'` |
| DR8-5 | Volume `${HOME}/z:/z` | `-v "${HOME}/z:/z"` | `-v '${HOME}/z:/z'` |
| DR8-6 | Environment `C=${X}` | `-e "C=${X}"` | `-e 'C=${X}'` |
| DR8-7 | Environment `A=~/x` | `-e 'A=~/x'` | The same. It is right |
| DR8-8 | Environment `B=$${X}` | `-e 'B=${X}'` | The same. It is right |
| DR8-9 | Environment `D=pa"ss${X}` | `-e 'D=pa"ss'"${X}"` | `-e 'D=pa"ss${X}'` |
| DR8-10 | Environment `E=it's` | `-e 'E=it'\''s'` | The same. It is right |
| DR8-11 | `command: ["sh", "-c", "echo $$HOME && sleep 1"]` | `sh -c 'echo $HOME && sleep 1'` | The same. Existing test, line 608 |

All rows: the value that bash passes on equals the value in `docker compose config` [M].

One warning for the whole command when it holds a variable: ``This command uses variables: `TAG`. Docker Compose also reads them from a `.env` file, and your shell does not. Set them before you run it.`` Each name appears once.

**Hint for the build:** `strOf` turns `$$` into `$`, and after that nobody can tell it from a variable. Mark it with a private character there and change it back in `shellQuote` (`engine.ts:815-826`).

### 1.4 DL1: `COPY --from=nginx`

What BuildKit 0.35.2 does with each form [M]:

| `--from=` | BuildKit | Severity after the repair |
|---|---|---|
| `nginx`, `my_app`, a misspelt stage name | Reads it as an image and asks the registry | **Warning** |
| `2` when there is no stage 2 | `invalid stage index 2` | Error, as today |
| A stage further down | `cannot copy from stage "later", it needs to be defined before current stage "a"` | Error, as today |
| The stage itself | `circular dependency detected on stage: me` | Error, as today |
| `Nginx` (capital letter) | `invalid reference format: repository name (library/Nginx) must be lowercase` | Error, as today |
| `$V`, `${V}` | `variable expansion is not supported for --from, define a new stage with FROM using ARG from global scope as a workaround` | Error, with a new text |

Source: [convert.go in BuildKit 0.35.2](https://github.com/moby/buildkit/blob/v0.35.2/frontend/dockerfile/dockerfile2llb/convert.go#L961-L994). A name can be an image when it fits `^[a-z0-9]+(?:(?:\.|_|__|-+)[a-z0-9]+)*$`.

| # | Input | Expected DF003 |
|---|---|---|
| DL1-1 | `FROM alpine:3.20⏎COPY --from=nginx /a /b⏎USER 1000` | **Warning**, line 2. Title as today: `COPY --from=nginx names no stage in this file.` Detail: ``“nginx” matches no `AS` name, so Docker reads it as the image `nginx:latest` and pulls it.`` Repair: ``If you mean the image, write it with a tag, for example `nginx:latest`. If you mean a stage, give that stage the name with `AS`.`` |
| DL1-2 | `FROM alpine:3.20 AS base⏎FROM alpine:3.20⏎COPY --from=bsae /a /b⏎USER 1000` | **Warning**, line 3, same title and detail with `bsae`. Repair: ``If you mean the image, write it with a tag, for example `bsae:latest`. If you mean a stage, the names in this file are: `base`.`` |
| DL1-3 | `ARG V=nginx⏎FROM alpine:3.20⏎COPY --from=$V /a /b⏎USER 1000` | Error, line 3. Title: `COPY --from=$V uses a variable, and Docker does not fill it in here.` Repair: ``Add a stage with `FROM $V AS source` and copy with `--from=source`.`` |
| DL1-4 | `FROM alpine:3.20⏎COPY --from=Nginx /a /b⏎USER 1000` | Error, line 2, title as today. Detail: `“Nginx” matches no stage, and it is not a valid image name either.` |
| DL1-5 | `FROM alpine:3.20⏎COPY --from=2 /a /b⏎USER 1000` | Error, line 2, title as today |
| DL1-6 | `FROM alpine:3.20⏎COPY --from=nginx:1.27 /a /b⏎USER 1000` | None, as today |

- **Drop this sentence from the detail of the errors** (`rules.ts:244`): `Anything else fails the build with "invalid from flag value".` BuildKit prints other words, as the first table shows.
- **Tests that change** in `src/lib/dockerfile-linter/engine.test.ts`: the sample for DF003 at line 270 becomes `FROM alpine:3.20⏎COPY --from=1 /a /b⏎USER app⏎`, so that the count "three errors, twelve warnings, two notes" (line 362) stays true. The test at line 440 passes unchanged and gains a check for the severity `warning`.
- **The page text is wrong in five languages:** `dockerfile-linter.astro:98`, and the same entry in `de` and `es` (line 100), `fr` (100) and `pt-br` (101). English text to translate: `A stage can only copy from one defined above it. An index that does not exist yet, or a stage further down, fails the build. A bare name that matches no stage is a warning: Docker reads it as an image and pulls its latest tag. Anything carrying a registry, tag or digest is treated as an external image and left alone.`

### 1.5 JY2: templates in the YAML converter

**When to report.** Only in the direction YAML to JSON, and only if the parser failed or the result has a mapping as a key. Then look for the first `{{ … }}`, `{% … %}` or `{# … #}` that stands where a value, a key or a line begins. Skip quoted text, comments and block text (`|`, `>`). If a parser error stands on an earlier line, show that error instead.

New id `yaml-template-placeholder`, severity error, with one of two texts. The placeholder is cut after 40 characters. Columns count from 1, as in our other messages.

- **T1, a value or a key:** `{{ .Values.image }} is a template placeholder, not YAML — at line 1, column 8. Render the template first (for a Helm chart: helm template), or put the whole value in single quotes to keep the placeholder as text.`
- **T2, a whole line:** `{{- if .Values.on }} is a line of a template, not YAML — at line 2, column 1. Render the template first (for a Helm chart: helm template) and paste the result.`

| # | Input | Expected | Today |
|---|---|---|---|
| JY2-1 | `image: {{ .Values.image }}` | T1, line 1, column 8 | `{"image":{"[object Object]":null}}`, no message |
| JY2-2 | `image: '{{ .Values.image }}'` | `{"image":"{{ .Values.image }}"}`, no message | The same. It is right |
| JY2-3 | `image: "{{ .Values.image }}"` | As JY2-2 | The same |
| JY2-4 | `image: {{ .Values.image }}:{{ .Values.tag }}` | T1, line 1, column 8 | "Bad indentation of a mapping entry", column 27 |
| JY2-5 | `msg: {{ "a" \| upper }}` | T1, line 1, column 6 | "Missed comma between flow collection entries" |
| JY2-6 | `a: 1⏎{{- if .Values.on }}⏎b: 2⏎{{- end }}` | T2, line 2, column 1 | "Missed comma between flow collection entries", line 2, column 3 |
| JY2-7 | `spec:⏎  {{- toYaml .Values.r \| nindent 2 }}` | T2, line 2, column 3 | As above |
| JY2-8 | Ansible: `- hosts: all⏎  vars:⏎    dir: {{ base }}/app` | T1, line 3, column 10 | "Bad indentation of a mapping entry", line 3, column 20 |
| JY2-9 | Ansible, quoted: `dir: "{{ base }}/app"` | `{"dir":"{{ base }}/app"}`, no message | The same |
| JY2-10 | Jinja: `{% if x %}⏎a: 1⏎{% endif %}` | T2, line 1, column 1 | "Missed comma …", line 1, column 2 |
| JY2-11 | `- {{ item }}` | T1, line 1, column 3 | `[{"[object Object]":null}]` |
| JY2-12 | `{{ .Values.key }}: value` | T1, line 1, column 1 | A key `[object Object]` |
| JY2-13 | Real YAML: `labels: { a: b }` | `{"labels":{"a":"b"}}`, no message | The same |
| JY2-14 | Real YAML: `labels: {a: {b: c}}` | `{"labels":{"a":{"b":"c"}}}`, no message | The same |
| JY2-15 | Real YAML, a mapping as a key: `x: {{ a: b }: c}` | The result of today and the warning `complex-key-flattened` | The same result **without** the warning |
| JY2-16 | `image: repo/{{ .Values.name }}:1.0` | The text as it is, no message. YAML reads it as plain text | The same |
| JY2-17 | GitHub: `if: ${{ github.ref }}` | The text as it is, no message | The same |
| JY2-18 | `run: \|⏎  {{ x }}⏎b: c: d` | The error for line 3, as today | The same |
| JY2-19 | `a: b: c⏎image: {{ .Values.image }}` | The error for line 1, as today | The same |
| JY2-20 | `# don't touch⏎image: {{ x }}` | T1, line 2, column 8. The apostrophe in the comment must not hide it | A key `[object Object]`, no message |

- **JY2-15 in the code:** `hasComplexKey` (`diagnose.ts:414`) looks only at the start of a line. Warn also when the result holds the key `[object Object]` and the input does not contain that text.
- **Sources:** PyYAML says `found unhashable key` and kubectl says `invalid map key` for JY2-1 [M]. Ansible: ["If a value after a colon starts with a “{”, YAML will think it is a dictionary, so you must quote it"](https://docs.ansible.com/projects/ansible/latest/reference_appendices/YAMLSyntax.html). Flow mappings: [YAML 1.2.2, 7.4.2](https://yaml.org/spec/1.2.2/#742-flow-mappings).
- **Single quotes in T1**, because a Helm value often holds double quotes itself.
- **False findings:** 0 in 1,084 valid YAML files (our repository, its packages and two Kubernetes modules) [M].

---

## 2. Base64: a whole Kubernetes Secret (rank 20, N1)

### 2.1 What the visitor sees

- **Decode mode:** if the input holds a `:`, it is not Base64. Read it as a manifest and show the Secret. Today this is always the error "That is not valid base64", so no good result is lost.
- **Encode mode:** the result stays as today. If the text looks like a Secret, one line appears above it: `This looks like a Kubernetes Secret.` with the button `Decode this Secret`, which switches the mode.
- **One new example chip:** `Kubernetes Secret`, with made-up values. The first example and the result in the page's HTML stay.

| Part | Text |
|---|---|
| Heading of one Secret | `Secret db`, then `namespace prod`, the type and `immutable` if present |
| Columns | `Key`, `Size`, `Value` |
| Hidden value | `••••••••`, always eight dots. The size stands beside it |
| Buttons of a row | `Show` or `Hide`, and `Copy`. Accessible names: `Show value of password`, `Copy value of password` |
| Button above the rows | `Show all values` or `Hide all values` |
| Status line | `Secret db: 2 keys decoded.`, or `Secret db: 1 of 2 keys refused by Kubernetes.`, or `3 Secrets, 5 keys decoded.` |
| Nothing found | `This is a ConfigMap, not a Secret. Its values are plain text, so there is nothing to decode.` Other kinds: `This is a Deployment, not a Secret. Paste a manifest with kind: Secret.` |
| Skipped objects | `Skipped: 1 ConfigMap.` |
| Broken YAML | `This is not valid YAML: duplicated mapping key — at line 7, column 3.` |

### 2.2 Decision: values are hidden first

Hidden until the visitor presses `Show`. **Reasons [O]:**

1. People open such a page in a shared screen or send a picture of it. Sizes, errors and hints already answer most questions without a value.
2. Kubernetes does the same: ["The commands `kubectl get` and `kubectl describe` avoid showing the contents of a Secret by default."](https://kubernetes.io/docs/tasks/configmap-secret/managing-secret-using-kubectl/)
3. The price is one click. `Copy` works without showing the value.

Every change of the input, the mode or the example, and `Clear`, hides everything again. A hidden value is **not in the page's HTML**, not even in `data-copy`. The copy button gets it from `payload: (btn) => …` in `wireCopyButtons` (`src/lib/playground-kit/copy.ts`). There is no `Copy all`: values with line breaks cannot be joined without damage.

Normal Base64 input stays visible at once, as today.

### 2.3 Where the input is written today

Line numbers are for `src/components/Base64Playground.astro` unless another file is named.

| # | Place | What it writes | Change for a Secret |
|---|---|---|---|
| 1 | Line 641, `writeHandoff(input!.value.trim())`, from the chips "Hash this text" and "Decode as JWT" | The whole input, into `sessionStorage` (`src/lib/tool-state/handoff.ts:38-43`) | Show no such chips for a Secret (`chainsHtml`, `render.ts:31-41`), **and** return before the call when `mustNotStore()` is true |
| 2 | Lines 726–738, `wireSnapshotUI({ … getValue … })` | The whole input, into `localStorage`, when the visitor presses "Save snapshot" | `getValue` returns `''` when `mustNotStore()` is true. Disable the button and show `A Secret is not saved.` The guard in `getValue` decides, because `wire.ts` enables the button again after 1.5 seconds |
| 3 | `src/components/Base64VerifyPanel.astro` | Puts the real result into the page to compare it with the AI's answer | Stay silent for a Secret: `Not available for a whole Secret.` |
| 4 | Line 549, `copyBtn!.dataset.copy = text` | The result, into the page's HTML | Hide this button for a Secret. Row buttons use `payload` |

These places need **no change**. A test should keep it so:

| Place | Why it is safe |
|---|---|
| Line 743, `readHandoffOnce()` | Reads and clears, writes nothing |
| Last input (`recordToolLastInput`, `src/lib/tool-state/wire.ts`) | This tool does not import it. Test: the component's text never contains `recordToolLastInput` |
| Address and share link | This tool writes no `#` part and has no share button. Test: it contains neither `replaceState` nor `location.hash` |
| Analytics (`src/layouts/Layout.astro:194-241`) | `tool_engaged` and `result_copied` send the path of the page only |
| Recent tools (`Layout.astro:268-300`) | Stores the tool's name only |
| `console.error`, line 571 | Logs a failed download of the engine, not the input |
| Textarea | Has `autocomplete="off"` and `spellcheck="false"`. Add `translate="no"` to shown values |

**`mustNotStore()` reads the text in the box at that moment**, not a stored flag, because the result follows the typing 140 ms later:

- Decode mode: true if the text holds a `:`. That covers every manifest, a lone `data:` block and the JSON of `kubectl -o jsonpath`.
- Encode mode: true if the text matches `/["']?kind["']?\s*:\s*["']?(Secret|SecretList|List)\b/` or `/^\s*["']?(data|stringData)["']?\s*:/m`.

**Tests [S]:** put a Secret into the box and press every button. `localStorage`, `sessionStorage`, `location.hash` and `document.cookie` are the same before and after. `#playground` does not contain the decoded value until `Show` is pressed.

### 2.4 How a value is read

Kubernetes uses Go's strict decoder ([base64.go, Go 1.26.4](https://github.com/golang/go/blob/go1.26.4/src/encoding/base64/base64.go)). Line breaks inside the text are allowed. Spaces, `-`, `_`, a missing `=` and text after `=` are not.

**The byte counts from 0.** It is the place of the first wrong character. For a missing `=` it is the start of the last unfinished group of four. `keywords.md` (N1) describes only the first case.

```ts
/** Byte offset that Go's base64.StdEncoding reports for `text`, or -1 when it accepts it. */
export function goBase64ErrorAt(text: string): number {
  const src = new TextEncoder().encode(text);
  const isNl = (b: number) => b === 10 || b === 13;
  const isAlpha = (b: number) =>
    (b >= 65 && b <= 90) || (b >= 97 && b <= 122) || (b >= 48 && b <= 57) || b === 43 || b === 47;
  let i = 0;
  for (;;) {
    let have = 0; // characters read of this group of four
    while (have < 4) {
      if (i === src.length) return have === 0 ? -1 : i - have;
      const b = src[i++];
      if (isAlpha(b)) { have++; continue; }
      if (isNl(b)) continue;
      if (b !== 61 || have < 2) return i - 1; // not "=", or "=" too early
      if (have === 2) {
        while (i < src.length && isNl(src[i])) i++;
        if (i === src.length) return src.length;
        if (src[i] !== 61) return i - 1;
        i++;
      }
      while (i < src.length && isNl(src[i])) i++;
      return i < src.length ? i : -1; // anything after the padding is wrong
    }
  }
}
```

It gave the same answer as Go for 300,000 random texts, 53,315 of them valid [M].

**Error of a row:** `Kubernetes refuses this value: illegal base64 data at input byte 8.` Then one hint, the first that fits:

| Condition | Hint |
|---|---|
| The value starts with `ENC[` | `It is encrypted with SOPS. Decrypt the file first.` |
| The value holds `{{`, or the YAML has a placeholder there | `It is a template placeholder. Render the template first (for a Helm chart: helm template).` |
| The byte is the start of an unfinished group at the end | `The "=" at the end is missing.` |
| A space or tab at that byte | `There is a space in the value. A line break in a folded or plain YAML text becomes a space. Put the value on one line (base64 -w 0) or use "\|".` |
| `-` or `_` at that byte | `This is the URL-safe alphabet. Kubernetes accepts only "+" and "/".` |
| The character before that byte is `=` | `There is text after the "=". These may be two values.` |
| Otherwise | `This looks like plain text. Put it under stringData, or encode it first.` |

**Notes on a good value:**

| Condition | Note |
|---|---|
| Ends with a line break | `Ends with a line break, which is part of the value. echo -n or printf leaves it out.` |
| The result is strict Base64 again, ends with `=` or has at least 16 characters, and decodes to readable text | `The result is Base64 again. It may have been encoded twice.` |
| Same key under `data` and `stringData` | On the `data` row: `Replaced: stringData sets the same key, and Kubernetes uses that value.` ([Kubernetes](https://kubernetes.io/docs/tasks/configmap-secret/managing-secret-using-config-file/)) |
| Not text (not UTF-8, or control characters) | `Not text.` `Show` gives the first 32 bytes in hex. `Copy` gives the Base64 text |
| 0 bytes | `Empty.` |

**Reading the YAML:** js-yaml with `CORE_SCHEMA`, so that dates stay text. `kind: List` and `SecretList` are followed one level deep. A mapping without `kind` is read as a Secret if it has `data` or `stringData`. If it has neither and all its values are text, it is read as the `data` part itself. Show at most 50 Secrets and 200 keys, then `Showing the first 50 of 73 Secrets.` Kubernetes allows [1 MiB for one Secret](https://kubernetes.io/docs/concepts/configuration/secret/).

**Download:** js-yaml is 14.6 KB compressed [M] and loads only when the input holds a `:`. Other tools already use it.

### 2.5 Reference cases

`H` stands for `apiVersion: v1⏎kind: Secret⏎metadata:⏎  name: db⏎`. The real program is kubectl 1.36.1 (`kubectl set env --local -f FILE A=b`, which decodes the file without a cluster) together with the decoder of the Kubernetes packages v0.36.1, which also gives the sizes. All rows [M].

| # | Input | Real program | Our tool shows |
|---|---|---|---|
| S1 | `H` + `data:⏎  username: YWRtaW4=⏎  password: cEAkJHcwcmQ=` | `admin` (5 bytes), `p@$$w0rd` (8 bytes) | Both keys, type Opaque |
| S2 | S1 with `password: b2xk`, and `stringData:⏎  password: new` | `old` (3), `new` (3) | Both rows. The first one is marked as replaced |
| S3 | `kind: List` with Secret `a` (`k: YQ==`), ConfigMap `c`, Secret `b` in namespace `prod` (`k: Yg==`) | `a`, a ConfigMap, `b` | Two Secrets, `Skipped: 1 ConfigMap.` |
| S4 | Three documents with `---`: Secret `a` (`YQ==`), ConfigMap `c`, Secret `b` (`YWRtaW4`) | `illegal base64 data at input byte 4` | `a` decoded, `b` refused at byte 4. kubectl stops at the first error, we show every key |
| S5 | `H` + `data:⏎  key.bin: AP8Qgg==` | 4 bytes `00 ff 10 82` | `Not text.`, 4 bytes |
| S6 | `H` + `data:⏎  empty: ""⏎  nothing:` | Both 0 bytes | Both `Empty.` |
| S7 | `H` + `immutable: true⏎data:⏎  k: YQ==` | Accepted, `a` | `immutable` in the heading |
| S8 | JSON from `kubectl get secret -o json` with `"password": "aHVudGVyMg=="` | `hunter2` (7) | The same |
| S9 | `kind: ConfigMap` with `data:⏎  k: v` | Not a Secret | `This is a ConfigMap, not a Secret. …` |
| S10 | `password: cGFzc3dvcmQ` | `illegal base64 data at input byte 8` | The same, hint "missing" |
| S11 | `password: hunter2!` | `… input byte 7` | The same, hint "plain text" |
| S12 | `password: my-password` | `… input byte 2` | The same, hint "URL-safe" |
| S13 | `token: Pj4-Pj8_` | `… input byte 3` | The same, hint "URL-safe" |
| S14 | A value folded with `>-` after 76 characters | `… input byte 76` | The same, hint "space" |
| S15 | The same value under `\|` | Accepted, 90 bytes | Accepted |
| S16 | `two: YQ==Yg==` | `… input byte 4` | The same, hint "two values" |
| S17 | `p: "YWRtaW4= "` | `… input byte 8` | The same, hint "space" |
| S18 | `pin: 12345678` | `json: cannot unmarshal number into Go struct field Secret.data of type []uint8` | The same text, hint "plain text" |
| S19 | `stringData:⏎  port: 5432` | `json: cannot unmarshal number into Go struct field Secret.stringData of type string` | The same text, hint `Put the value in quotes.` |
| S20 | `password: cGFzc3dvcmQK` | 9 bytes, `password` and a line break | Note "line break" |
| S21 | `password: Y0dGemMzZHZjbVE9` | `cGFzc3dvcmQ=` (12) | Note "encoded twice" |
| S22 | `password: ENC[AES256_GCM,…]` | `… input byte 3` | The same, hint "SOPS" |
| S23 | `password: {{ .Values.password \| b64enc }}` | `yaml: invalid map key: map[interface {}]interface {}{".Values.password \| b64enc":interface {}(nil)}` | Hint "template" alone |
| S24 | `password: "{{ .Values.password \| b64enc }}"` | `… input byte 0` | The same, hint "template" |
| S25 | `p: w7xiZXI=` | `über`, 5 bytes | The same |
| S26 | `p: YR==` | `a`. Go accepts the spare bits | The same |
| S27 | `H` alone, without `data` | Accepted, no keys | `Secret db has no keys.` |
| S28 | The same key twice under `data` | `kubectl --local` takes the last. The strict decoder says `key "a" already set in map` | `This is not valid YAML: duplicated mapping key — at line 7, column 3.` |
| S29 | S1 with Windows line ends | Accepted | The same as S1 |
| S30 | `type: kubernetes.io/dockerconfigjson` with `.dockerconfigjson: eyJhdXRocyI6e319` | `{"auths":{}}` (12) | The same |

**One known difference [M]:** kubectl reads an unquoted `yes`, `on` or `off` as true or false and says `cannot unmarshal bool`. Our parser keeps the text and says `illegal base64 data at input byte 0`. Both refuse the value.

**Not run:** nothing was sent to a cluster. `metadata`, name rules and required keys of a type are checked by the server only, and the tool must not claim to check them.

### 2.6 Normal Base64 input and old links

The output, the size, the note and the four examples stay as they are. This tool has no links with an input, so none can break. Saved snapshots load as before.

One line is new, in Decode mode, when our decoder accepts a text that Go refuses and the box "URL-safe" is not ticked. Spaces around the whole input are cut off first, as YAML does.

`Kubernetes and Go refuse this value: illegal base64 data at input byte 8.`

| # | Input | Output, as today | New line |
|---|---|---|---|
| N1-1 | `cGFzc3dvcmQ` | `password`, 8 bytes, `padding restored.` | Byte 8 |
| N1-2 | `dGVz dA==` | `test`, 4 bytes | Byte 4 |
| N1-3 | `YWRtaW4=` and a line break | `admin`, 5 bytes | None |
| N1-4 | `aGVs⏎bG8=` | `hello`, 5 bytes | None. Go skips line breaks |
| N1-5 | `Pj4-Pj8_`, box not ticked | `>>>>??`, `url-safe input detected.` | Byte 3 |
| N1-6 | `Pj4-Pj8_`, box ticked (the third example) | The same | None |
| N1-7 | `hunter2!` | Today's error | None, the error is enough |

Add the result as a new field (`strictError`). `valid`, `output`, `bytes` and `note` keep their meaning, so the existing tests pass.

### 2.7 Keyboard, phone and accessibility

- **Keyboard:** `wireRunKeys` with `insert-then-run` stays. `Show`, `Copy` and `Show all values` are real buttons in the order of the rows. After `Show` the focus stays on the button, which now says `Hide`.
- **Screen reader:** one `role="status"` line, as today. It never reads out a value. The results area has no `aria-live`. The button changes its name (`Show value of …`, `Hide value of …`) and has no `aria-pressed`: both together would read as "Hide, pressed" (changed while building).
- **Phone:** under 480 px each key becomes a block: key and size, then the value, then the buttons. Buttons are 44 px high on touch screens. Long values wrap inside their box.
- **Errors** wait 600 ms, as the other tools do. Every key, type, name and value goes through `escapeHtml()`.
- **Language:** the interface stays English. The FAQ entry goes through Julien Moreau in five languages.

### 2.8 Found on the way: the "Check an AI's answer" panel

`src/components/Base64VerifyPanel.astro` always checks in Encode mode. I read this in the code and did not run it. It looks for the class `is-active` (line 258 and line 392), but the buttons mark the pressed state only with `aria-pressed`. So a decoded answer is compared with the encoded text. **Repair [S]:** look for `[aria-pressed="true"]` in both lines. Daniel gave it to me for wave 2.

**Cases [S].** "Actual" and "Verdict" are the columns of the panel. "Today" is the run in the browser before the repair.

| # | Input above | Mode | URL-safe | Claimed | Actual | Verdict and note | Today |
|---|---|---|---|---|---|---|---|
| V1 | `hello world` | Encode | no | `aGVsbG8gd29ybGQ=` | `aGVsbG8gd29ybGQ=` | Match | Not measured in the browser |
| V2 | `hello world` | Encode | no | `aGVsbG8gd29ybGQ` | `aGVsbG8gd29ybGQ=` | Mismatch: `Same characters, different padding ("=") — the underlying bytes match.` | Right |
| V3 | `aGVsbG8gd29ybGQ=` | Decode | no | `hello world` | `hello world` | Match | Mismatch with `YUdWc2JHOGdkMjl5YkdRPQ==` |
| V4 | `aGVsbG8gd29ybGQ=` | Decode | no | `hello w0rld` | `hello world` | Mismatch: `First difference at character 8.` | The same wrong text. Once the mode is right, the place is still wrong, because spaces are not counted |
| V5 | `>>>>??` | Encode | yes | `Pj4-Pj8_` | `Pj4-Pj8_` | Match | Right |
| V6 | `>>>>??` | Encode | yes | `Pj4+Pj8/` | `Pj4-Pj8_` | Mismatch: `Right bytes, wrong alphabet — standard vs URL-safe characters (+/ vs -_) differ.` | Right |
| V7 | `SGVsbG8sIPCfjI4` | Decode | yes | `Hello, 🌎` | `Hello, 🌎` | Match | Mismatch with `U0dWc2JHOHNJUENmakk0` |
| V8 | A whole Secret | Decode | no | anything | – | `Not available for a whole Secret.` | The general line |
| V9 | The second example, then a press on the first one | – | no | `hello world` | `aGVsbG8gd29ybGQ=` | Checked again after an example, `Clear` and the mode | The old result stays |

---

## 3. What each client prints for a wrong host name (rank 17)

### 3.1 How the messages were made [M]

A Node.js server on this computer sent certificates from a test authority made for this purpose. The names pointed to 127.0.0.1. All servers are stopped and all keys are deleted. A right name was accepted by every client.

| Client | Command or call |
|---|---|
| curl 8.24.0, 8.23.0 | `curl --cacert ca.pem --resolve shop.example.com:18441:127.0.0.1 https://shop.example.com:18441/` |
| Go 1.26.4 | `http.Client` with the authority in `RootCAs` |
| Node.js 24.16.0 | `https.get(url, { ca, lookup })` |
| Java 25.0.5.1 | `HttpClient`, `HttpsURLConnection` and Apache HttpClient 5.7, with a hosts file (`-Djdk.net.hosts.file`) |
| Chrome 159.0.8154.113 | `--host-resolver-rules`, the authority trusted in a throw-away profile |
| kubectl 1.36.1 | `kubectl --server … --certificate-authority ca.pem --tls-server-name …` |

### 3.2 The templates

Gaps: `{host}` is the typed name, `{names}` the DNS names with `, ` between them, `{cn}` the common name, `{ips}` the IP addresses.

**A DNS name that does not match.** The same for a wrong name and for a wildcard one level too deep:

| Client | Text |
|---|---|
| curl | `curl: (60) SSL: no alternative certificate subject name matches target hostname '{host}'` |
| Go | `tls: failed to verify certificate: x509: certificate is valid for {names}, not {host}` |
| Go, 100 names or more | `tls: failed to verify certificate: x509: certificate is valid for {count} names, but none matched {host}` |
| Node.js | `Hostname/IP does not match certificate's altnames: Host: {host}. is not in the cert's altnames: DNS:{name}, DNS:{name}` (code `ERR_TLS_CERT_ALTNAME_INVALID`; the full stop after the host belongs to it) |
| Java | `(certificate_unknown) No subject alternative DNS name matching {host} found.` |
| Chrome | `NET::ERR_CERT_COMMON_NAME_INVALID` and `This server could not prove that it is {host}; its security certificate is from {name}. This may be caused by a misconfiguration or an attacker intercepting your connection.` |

`{name}` in Chrome is the DNS name that equals the common name, else the first DNS name. Node lists the other kinds too: `IP Address:10.0.0.5`, `email:…`, `URI:…`.

**An IP address that is not in the certificate:**

| Client | The certificate has no IP entry | It has other IP entries |
|---|---|---|
| curl | `… matches target IPv4 address '{host}'`, or `IPv6 address '[{host}]'` | The same |
| Go | `x509: cannot validate certificate for {host} because it doesn't contain any IP SANs` | `x509: certificate is valid for {ips}, not {host}` |
| Node.js | `… altnames: IP: {host} is not in the cert's list: ` (ends there) | `… is not in the cert's list: {ips}` |
| Java | `No subject alternative names matching IP address {host} found` | The same. An IPv6 address is written in full: `0:0:0:0:0:0:0:1` |
| Chrome | As for a DNS name | The same |

**Only a common name, no subjectAltName:**

| Client | `{cn}` equals the host | Another host | An IP address |
|---|---|---|---|
| curl 8.24.0 | **Refuses**, usual text | Usual text | Usual text for IP |
| curl 8.23.0 | Accepts | `SSL: certificate subject name '{cn}' does not match target hostname '{host}'` | The same with the address |
| Go | **Refuses:** `x509: certificate relies on legacy Common Name field, use SANs instead` | `x509: certificate is not valid for any names, but wanted to match {host}` | `cannot validate certificate for {host} because …` |
| Node.js | Accepts | `Host: {host}. is not cert's CN: {cn}` | `IP: {host} is not in the cert's list: ` |
| Java | Accepts | `No name matching {host} found` (no full stop) | `No subject alternative names present` |
| Chrome | **Refuses:** `…; its security certificate does not specify Subject Alternative Names. This may be caused by …` | The same | The same |

**Two rarer cases:** a certificate with IP entries only and the host in the common name is accepted by Node and Java and refused by Go, curl and Chrome. A certificate without any name gives `Cert does not contain a DNS name` in Node.

**Not run:** Chrome with an IPv6 address, and Chrome with a common name only and another host. The texts for both follow from its source.

**Source of the texts:** [Go `verify.go:109-143`](https://github.com/golang/go/blob/go1.26.4/src/crypto/x509/verify.go#L109-L143), [Node `tls.js:399-457`](https://github.com/nodejs/node/blob/v24.16.0/lib/tls.js#L399-L457), [Java `HostnameChecker.java`](https://github.com/openjdk/jdk25u/blob/master/src/java.base/share/classes/sun/security/util/HostnameChecker.java), [curl `openssl.c:2045-2165`](https://github.com/curl/curl/blob/curl-8_24_0/lib/vtls/openssl.c#L2045-L2165), Chrome [`error_info.cc`](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.113/components/ssl_errors/error_info.cc#37) and [`ssl_errors_strings.grdp`](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.113/components/ssl_errors_strings.grdp).

### 3.3 When the tool shows them

**Show** the block "What each client prints" under the host name check when `report.certs[0]` exists and the host is usable, and one of these is true:

1. `matched` is false.
2. `matched` is true only through the common name (`usedCn`). Then Node.js and Java get `Accepts this certificate.` instead of a message.

**Stay silent** when:

- the host field is empty or the input is not a host name (`unusable`);
- the name matches through a DNS or IP entry;
- there is no certificate, or it could not be read;
- the host holds a character outside `a-z 0-9 . - _ : *`, because clients change such names first;
- the certificate has a wildcard that is not `*.` with at least two labels behind it (`w*.example.com`, `*.com`). Clients treat these differently, and we did not run them.

**Text above the messages:** `If the chain is trusted and the dates are valid, these clients stop with these words.`

**Text below:** `Wording changes with versions. These texts are from curl 8.24.0, Go 1.26.4, Node.js 24.16.0, Java 25 and Chrome 159, run on 2027-01-01.`

**One more line in case 2:** `curl before 8.24.0 accepts this certificate too.`

### 3.4 For the build

- New file `src/lib/cert-chain/client-messages.ts`: `clientMessages(cert, host, cnMatches)` returns a list of `{ client, version, text }`. `text: null` means "accepts". `host` is `HostnameResult.hostname`. `cnMatches` is `matchHostname({ ...cert, sans: [] }, host).usedCn`, needed for the certificate with IP entries only.
- **Long lists:** show five names, then `, … (115 more)`. Go itself gives a count from 100 names on, and the same for IP addresses (`valid for {count} IP SANs, but none matched {host}`).
- **Report text:** add the block to `reportText` in `CertificateDecoderPlayground.astro` (lines 1098–1135). Each message gets a copy button. All texts go through `escapeHtml()`.
- **Size [M]:** the function is 1,124 bytes compressed. With the markup the whole block stays under 3 KB [E].
- **Upkeep:** run the five clients again once a year, or when a reader reports another wording. One file holds all texts and versions.

### 3.5 Reference cases

Full texts come from the templates. The prototype gave the same text as the real program in 89 of 89 comparisons over 21 pairs of certificate and host [M].

| # | DNS names | IP entries | Common name | Host | Expected |
|---|---|---|---|---|---|
| H1 | `www.example.com`, `example.com` | – | `www.example.com` | `shop.example.com` | Five refuse. Go: `… valid for www.example.com, example.com, not shop.example.com` |
| H2 | `*.apps.example.com` | – | `*.apps.example.com` | `a.b.apps.example.com` | Five refuse |
| H3 | `*.apps.example.com` | – | `*.apps.example.com` | `apps.example.com` | Five refuse |
| H4 | `*.apps.example.com` | – | `*.apps.example.com` | `a.apps.example.com` | Silent |
| H5 | `www.example.com`, `example.com` | – | `www.example.com` | `127.0.0.1` | Five refuse. Go: `… doesn't contain any IP SANs` |
| H6 | `www.example.com` | `10.0.0.5` | `www.example.com` | `127.0.0.1` | Five refuse. Go: `… valid for 10.0.0.5, not 127.0.0.1` |
| H7 | – | – | `www.example.com` | `www.example.com` | Node.js and Java accept. curl, Go and Chrome refuse |
| H8 | – | – | `www.example.com` | `shop.example.com` | Five refuse. Java: `No name matching shop.example.com found` |
| H9 | – | `10.0.0.5` | `www.example.com` | `www.example.com` | Node.js and Java accept. Go: `… not valid for any names, but wanted to match www.example.com` |
| H10 | 120 names | – | – | `shop.example.com` | Go: `… valid for 120 names, but none matched shop.example.com`. Node.js: five names and the count |
| H11 | `www.example.com`, and email, URI | `10.0.0.5`, `2001:db8::1` | `www.example.com` | `::1` | curl: `… IPv6 address '[::1]'`. Java: `… 0:0:0:0:0:0:0:1 found` |
| H12 | Any | – | Any | `https://shop.example.com` | Silent, today's hint stays |

---

## 4. Facts for the post "Certificate name mismatch: one cause, five error messages"

**The one cause:** the name in the address is not among the names in the certificate. The client checks the name it was asked for, not the name of the server.

### 4.1 The five messages

For a certificate with `www.example.com` and `example.com`, and the address `https://shop.example.com:18441/` [M]:

| Client | Message |
|---|---|
| curl 8.24.0 | `curl: (60) SSL: no alternative certificate subject name matches target hostname 'shop.example.com'` |
| Go 1.26.4 | `Get "https://shop.example.com:18441/": tls: failed to verify certificate: x509: certificate is valid for www.example.com, example.com, not shop.example.com` |
| Node.js 24.16.0 | `Hostname/IP does not match certificate's altnames: Host: shop.example.com. is not in the cert's altnames: DNS:www.example.com, DNS:example.com` |
| Java 25.0.5.1 | `javax.net.ssl.SSLHandshakeException: (certificate_unknown) No subject alternative DNS name matching shop.example.com found.` |
| Chrome 159 | `NET::ERR_CERT_COMMON_NAME_INVALID`, page "Your connection is not private" |

Further ones, if the writer needs them [M]:

| Client | Message |
|---|---|
| kubectl 1.36.1 | `Unable to connect to the server: tls: failed to verify certificate: x509: certificate is valid for www.example.com, example.com, not shop.example.com` |
| Python 3.13 | `[SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: Hostname mismatch, certificate is not valid for 'shop.example.com'. (_ssl.c:1032)` |
| `openssl s_client` | `verify error:num=62:hostname mismatch` |
| curl on Windows (Schannel) 8.23.0 | `schannel: CertGetNameString() failed to match connection hostname (shop.example.com) against server certificate names` |

**Only Go and Node.js list the names of the certificate.** Chrome shows one of them. curl and Java show none, so there you must look at the certificate yourself.

**Wording of older curl versions** (from the source, not run): "host name" in two words up to 8.8.0, "hostname" since 8.9.0. For addresses, "ipv4 address" in small letters up to 8.21.0.

### 4.2 The rules

| Rule | Source |
|---|---|
| The common name does not count: "The Common Name RDN MUST NOT be used to identify a service" | [RFC 9525, section 2](https://www.rfc-editor.org/rfc/rfc9525.txt). It replaces RFC 6125 |
| A wildcard is the whole first label, and only one: "A wildcard in a presented identifier can only match one label" | RFC 9525, section 6.3 |
| An IP address needs its own entry, and it must be exactly the same address | RFC 9525, sections 6.2 and 6.4 |
| Chrome has ignored the common name since version 58 | [Chrome 58](https://developer.chrome.com/blog/chrome-58-deprecations) |
| Firefox has required a subjectAltName in newly issued public certificates since version 48 | The same page |
| Go has ignored the common name by default since 1.15. The switch to turn it back on is gone since 1.17 | [Go 1.15](https://go.dev/doc/go1.15#commonname), [Go 1.17](https://go.dev/doc/go1.17) |
| curl with OpenSSL has ignored it since 8.24.0 (2026-12-09) | [curl 8.24.0](https://curl.se/ch/8.24.0.html), [commit](https://github.com/curl/curl/commit/575afad2976e7ac7dc9bcee6a23d763477e92486) |

**Do not write "no client accepts a common name any more".** Node.js 24.16.0, Java 25.0.5.1, Python 3.13.13 and curl 8.23.0 accepted such a certificate [M]. This explains "it works in my service and fails in the browser".

### 4.3 How to find and repair it

| Step | Command or setting | Checked |
|---|---|---|
| See which names the server sends | `openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null 2>/dev/null \| openssl x509 -noout -ext subjectAltName` | [M] with OpenSSL 3.1.4 on opscanopy.com |
| Right certificate, wrong server | `-servername` decides which certificate a shared server sends. Compare the output with and without it | [openssl s_client](https://docs.openssl.org/3.5/man1/openssl-s_client/) |
| Make a test certificate with names | `openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 30 -subj "/CN=shop.example.com" -addext "subjectAltName=DNS:shop.example.com,DNS:*.apps.example.com,IP:10.0.0.5"` | [M] with OpenSSL 3.1.4; [openssl req](https://docs.openssl.org/3.5/man1/openssl-req/) |
| cert-manager | `spec.dnsNames` and `spec.ipAddresses`. Its page says to avoid `commonName` for DNS names | [cert-manager](https://cert-manager.io/docs/usage/certificate/), not run |
| Kubernetes API server with kubeadm | `apiServer.certSANs` in the `ClusterConfiguration` | [kubeadm v1beta4](https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/), not run |
| Check before you install it | Our certificate decoder: paste the certificate, type the name | – |

**Never as a repair:** `curl -k`, `InsecureSkipVerify`, `NODE_TLS_REJECT_UNAUTHORIZED=0` or a Java check that accepts every name. They switch the check off.

---

## 5. Facts for the post "YAML: mapping values are not allowed in this context"

### 5.1 Who prints what

- **Go's YAML packages** (kubectl, Docker Compose) and PyYAML with its C library: `mapping values are not allowed in this context`.
- **PyYAML without it**, the normal `safe_load`: `mapping values are not allowed here`.
- **kubectl adds** `error: error parsing FILE: error converting YAML to JSON: yaml: line 2: …`. If the error is on line 1, it gives **no line number**. In a file with `---` it counts from the start of that document: an error on line 9 was reported as line 5 [M].
- **Our converter** (js-yaml 4.3.2) never uses these words. See the last column below.

The sentence means: the parser found a `:` that would start a new key, in a place where no key can begin.

### 5.2 Cause 1: a colon and a space inside a plain value

"Plain scalars must never contain the “: ” and “ #” character combinations" ([YAML 1.2.2, 7.3.3](https://yaml.org/spec/1.2.2/#733-plain-style)). Repair: put the value in quotes.

| Sample | Line:column | Repaired | Our converter |
|---|---|---|---|
| `name: api⏎description: Deploy: prod` | 2:20 | `name: api⏎description: "Deploy: prod"` | Same cause: `A plain value cannot contain ": "` |
| `steps:⏎  - name: Deploy: prod` | 2:17 | `steps:⏎  - name: "Deploy: prod"` | Same cause: `A plain value cannot contain ": "` |
| `steps:⏎  - run: echo "Status: ok"` | 2:22 | `steps:⏎  - run: \|⏎      echo "Status: ok"` | Same cause: `A plain value cannot contain ": "` |
| `message: Error: file not found` | 1:15 | `message: 'Error: file not found'` | Same cause: `A plain value cannot contain ": "` |
| `title: Note:` | 1:12 | `title: 'Note:'` | Same cause: `A plain value cannot contain ": "` |
| `a: 1 b: 2` | 1:7 | `a: 1⏎b: 2` | Same cause: `A plain value cannot contain ": "` |

### 5.3 Cause 2: a line is indented too far

A plain value may go on in the next line if that line is indented further. The next key then becomes part of the value above it. "All sibling nodes must use the exact same indentation level" ([YAML 1.2.2, 6.1](https://yaml.org/spec/1.2.2/#61-indentation-spaces)). Repair: move the key to the column of its neighbours.

| Sample | Line:column | Repaired | Our converter |
|---|---|---|---|
| `name: api⏎  port: 8080` | 2:7 | `name: api⏎port: 8080` | **Other words:** `Bad indentation of a mapping entry` |
| `metadata:⏎  name: api⏎    labels:⏎      app: api` | 3:11 | `metadata:⏎  name: api⏎  labels:⏎    app: api` | **Other words:** `Bad indentation of a mapping entry` |
| `services:⏎  web:⏎    image: nginx⏎      ports:⏎        - 80:80` | 4:12 | `services:⏎  web:⏎    image: nginx⏎    ports:⏎      - 80:80` | **Other words:** `Bad indentation of a mapping entry` |
| `description: first line⏎  second: line` | 2:9 | `description: >-⏎  first line⏎  second: line` | **Other words:** `Bad indentation of a mapping entry` |

### 5.4 Two further causes, where the line above is the wrong one

Without `: ` a line is plain text, and the next line continues it ([8.2.2, block mappings](https://yaml.org/spec/1.2.2/#822-block-mappings)). **The message names the line below the mistake.**

| Sample | Line:column | Repaired | Our converter |
|---|---|---|---|
| `spec⏎  replicas: 2` | 2:11 | `spec:⏎  replicas: 2` | **Other words:** `End of the stream or a document separator is expected` |
| `name:api⏎port: 8080` | 2:5 | `name: api⏎port: 8080` | **Other words:** `End of the stream or a document separator is expected` |
| `server:⏎  host:localhost⏎  port: 8080` | 3:7 | `server:⏎  host: localhost⏎  port: 8080` | **Other words:** `Bad indentation of a mapping entry` |

Values in all these tables: the line and column are the same for PyYAML, its C library and Docker Compose. kubectl gives the line only. Every repaired sample was read without an error by PyYAML and by our converter [M].

### 5.5 Similar mistakes with another message

| Sample | PyYAML | kubectl | Repaired | Our converter |
|---|---|---|---|---|
| `server:⏎[tab]port: 8080` | `found character '\t' that cannot start any token`, 2:1 | `line 2: found character that cannot start any token` | `server:⏎  port: 8080` | `Tab characters must not be used for indentation. YAML requires spaces`, 2:1 |
| `user: @alice` | `found character '@' that cannot start any token`, 1:7 | `found character that cannot start any token` | `user: '@alice'` | `Bad indentation of a mapping entry`, 1:7 |
| `` cmd: `date` `` | `` found character '`' that cannot start any token ``, 1:6 | `found character that cannot start any token` | `` cmd: '`date`' `` | `Bad indentation of a mapping entry`, 1:6 |
| `image: {{ .Values.image }}` | `found unhashable key`, 1:9 | `invalid map key: map[interface {}]interface {}{".Values.image":interface {}(nil)}` | `image: '{{ .Values.image }}'` | T1 in 1.5, 1:8 |
| `metadata:⏎  labels:⏎    {{- include "app.labels" . \| nindent 4 }}⏎  name: x` | `expected the node content, but found '-'`, 3:7 | `line 2: did not find expected node content`¹ | Render the template first | T2 in 1.5, 3:5 |
| `ports:⏎  - 80⏎  name: x` | `expected <block end>, but found '?'`, 3:3 | `line 2: did not find expected '-' indicator`¹ | `ports:⏎  - 80⏎name: x` | `Bad indentation of a mapping entry`, 3:3 |
| `cmd: "echo" hi` | `expected <block end>, but found '<scalar>'`, 1:13 | `did not find expected key` | `cmd: '"echo" hi'` | `Bad indentation of a mapping entry`, 1:13 |
| `- hosts: all⏎  vars:⏎    dir: {{ base }}/app` | `expected <block end>, but found '<scalar>'`, 3:20 | `line 2: did not find expected key`¹ | `- hosts: all⏎  vars:⏎    dir: "{{ base }}/app"` | T1 in 1.5, 3:10 |
| `- a: 1⏎ b: 2` | `expected <block end>, but found '<block mapping start>'`, 2:2 | `line 1: did not find expected '-' indicator`¹ | `- a: 1⏎  b: 2` | `Bad indentation of a sequence entry`, 2:2 |
| `key: value⏎# note⏎  other: 1` | `expected <block end>, but found '<block mapping start>'`, 3:3 | `line 2: did not find expected key`¹ | `key: value⏎# note⏎other: 1` | `Bad indentation of a mapping entry`, 3:3 |

Rules: tabs in the indentation ([6.1](https://yaml.org/spec/1.2.2/#61-indentation-spaces)), characters that cannot start a value ([5.3](https://yaml.org/spec/1.2.2/#53-indicator-characters)), `{` starts a mapping ([7.4.2](https://yaml.org/spec/1.2.2/#742-flow-mappings)).

**kubectl often names the line before the real one in this group** (marked ¹).

### 5.6 What is fine

`url: http://example.com:8080/x`, `image: nginx:1.27`, `path: C:\data` and `labels: { app: web }` are read without an error [M]. A colon without a space behind it is part of the text. One surprise: PyYAML reads `at: 12:30` as the number 750, kubectl as the text `12:30` [M].

### 5.7 Notes for the writer

- **Our converter names cause 1 exactly** (`A plain value cannot contain ": "`), with line, column and repair.
- **For cause 2 it says** `Bad indentation of a mapping entry`, and for two samples of 5.4 `End of the stream or a document separator is expected`. A reader who searches for the other sentence does not find it in our tool. The post must say so.
- **Proposal, not decided [O, S]:** add to these errors `Other parsers say "mapping values are not allowed in this context".`
- The message for a template in 5.5 is the one **after** repair JY2.

---

## 6. Decisions in this file

| # | Decision | Reason |
|---|---|---|
| 1 | An unquoted operator in a one-line `command:` cuts the command and gives a warning | Compose does the same, and says nothing |
| 2 | A `command:` that Compose refuses is an error, not a guess | There is no right command for it |
| 3 | A misspelt stage name is a warning too | We cannot tell it from an image |
| 4 | Real YAML with a mapping as a key keeps its warning and is not refused | Today's result stays, and the input is valid |
| 5 | Secret values are hidden first | See 2.2 |
| 6 | Every key is shown, even if one is refused | kubectl stops at the first one, and then you repair one at a time |
| 7 | Client messages also appear when only the common name matches | There the clients disagree |
| 8 | The tool shows curl 8.24.0, and names the older behaviour in one line | It is the current version |

**For Daniel Brooks to decide:** the panel in 2.8 and the extra sentence in 5.7.
