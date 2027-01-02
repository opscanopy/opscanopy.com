---
title: "YAML: mapping values are not allowed in this context"
description: "Mapping values are not allowed in this context means YAML met a colon where it expected none. The common causes, how to find the line, and how to fix each one."
pubDate: 2027-01-01
tags: ["yaml", "debugging", "devops"]
relatedTool:
  name: "JSON ↔ YAML Converter"
  href: "/json-yaml-converter"
---

![A short YAML file with the line a: b: c. The second colon is circled, and an arrow points at it](/blog/yaml-mapping-values-are-not-allowed-hero.svg)
<!-- keywords: primary: mapping values are not allowed in this context (10 suggestions) | secondaries: mapping values are not allowed here, found character that cannot start any token, did not find expected key | source: Google autocomplete and Stack Overflow question 56612042 (2027-01-01) -->
<!-- insight: the column points at the colon, not at the mistake: PyYAML, Docker Compose and our converter name the same line and column, kubectl names only the line, leaves it out on line 1 and counts from the start of the document in a file with --- | samples run: 2027-01-02 -->

You add one label to a manifest, run `kubectl apply`, and nothing is applied:

```text
error: error parsing deployment.yaml: error converting YAML to JSON: yaml: line 5: mapping values are not allowed in this context
```

Line 5 says `labels:`. The word is spelled correctly and the colon belongs there. The parser means something else: at that point in the file, no colon was allowed.

> **TL;DR**
>
> - YAML found a colon followed by a space, or by the end of the line, in a place where no new key can start.
> - Three mistakes cause it: a colon inside an unquoted value, a line that is indented too far, and a colon or space missing on the line above.
> - Go to the reported line and column. If that line looks right, read the line **above** it.
> - Quote the value, or line the key up with its neighbours.

## What does "mapping values are not allowed in this context" mean?

A mapping is YAML's word for a list of `key: value` pairs. The value is what follows a colon and a space. So the message reads: "I found `: ` here, but I am not at a place where a key can be."

Most often the parser is still reading the value before it. YAML has a strict rule for values without quotes: they [must never contain a colon followed by a space](https://yaml.org/spec/1.2.2/#733-plain-style). When one does, the parser cannot tell your text from a new key, and it stops.

Different programs print the same fault in different words:

| Program | What it prints |
|---|---|
| kubectl 1.36.1 | `yaml: line 2: mapping values are not allowed in this context` |
| Docker Compose 5.3.1 | `go-yaml load error in scanner at L2.C20: mapping values are not allowed in this context` |
| PyYAML 6.0.3, `yaml.safe_load` | `mapping values are not allowed here` … `line 2, column 20` |
| PyYAML with its C library | `mapping values are not allowed in this context` … `line 2, column 20` |

The sentence comes from the C library [LibYAML](https://github.com/yaml/libyaml/blob/master/src/scanner.c) and its [Go relative](https://github.com/yaml/go-yaml/blob/main/internal/libyaml/scanner.go). PyYAML's own scanner says ["here"](https://github.com/yaml/pyyaml/blob/main/lib/yaml/scanner.py) instead of "in this context". The cause is the same.

## How do you find the line?

The line and column point at the colon that could not be accepted. That is where the parser gave up, which is not always where you made the mistake. Check in this order:

1. **The reported line.** Does its value hold a second `: `? That is cause 1.
2. **Its indentation.** Is it further in than the line above, although that line already has a value? That is cause 2.
3. **The line above.** Is a colon missing there, or the space after it? That is cause 3.

kubectl needs extra care. It gives no column, and it gives no line at all if the fault is on line 1. In a file with several documents, it counts from the start of the document and not from the top of the file. We put the fault on line 6 of a file whose second document starts after line 2, and kubectl said `line 4`.

If your tool only names a line, paste the file into the [JSON ↔ YAML Converter](/json-yaml-converter/). It shows the line and the column, and it runs in your browser, so the file is not uploaded.

## Cause 1: is there a colon inside the value?

This is the one you meet in step names, log messages and shell commands:

```yaml
name: api
description: Deploy: prod   # BAD
```

Everything after `description: ` is one unquoted value, and it holds `: `. The converter reports it like this:

```text
A plain value cannot contain ": " — at line 2, column 20. Wrap the value in quotes, e.g. msg: "hello: world".
```

Under that line it also names the sentence from this page, so you can match the two. Put the value in quotes:

```yaml
name: api
description: "Deploy: prod"   # FIXED
```

A command is harder to see, because it already has quotes. They do not help, because they start in the middle of the value:

```yaml
steps:
  - run: echo "Status: ok"   # BAD
```

Use a block with `|`. Inside it, colons and quotes are plain text:

```yaml
steps:
  - run: |   # FIXED
      echo "Status: ok"
```

A colon at the **end** of a value is the same fault: `title: Note:` fails at column 12. Ansible's documentation lists [`windows_drive: c:`](https://docs.ansible.com/projects/ansible/latest/reference_appendices/YAMLSyntax.html#gotchas) as an example.

A colon *without* a space after it is fine, so you do not have to quote everything. The YAML rules [allow it on purpose](https://yaml.org/spec/1.2.2/#742-flow-mappings), for web addresses and times:

```yaml
url: http://example.com:8080/x
image: nginx:1.27
path: C:\data
```

> **Gotcha:** unquoted times load, but not everywhere as text. PyYAML reads `at: 12:30` as the number 750. Our converter keeps the text `12:30`. Quote times.

## Cause 2: is the line indented too far?

This is the manifest from the start:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
    labels:   # BAD
      app: api
```

`name` already has its value, `api`. A deeper line after it cannot be a child of `name`, so the parser reads it as more text of the same value: `api labels`. Then it meets the colon. Our converter calls this `Bad indentation of a mapping entry — at line 5, column 11.`

Line the key up with its neighbours:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  labels:   # FIXED
    app: api
```

Compose files break in the same way when `ports:` slips in too far:

```yaml
services:
  web:
    image: nginx
      ports:   # BAD
        - "80:80"
```

Move `ports:` and its list two spaces to the left, so that it starts under `image:`.

Long text has the same problem. If a description runs over two lines and the second one holds `: `, use `>-`. It joins the lines into one value:

```yaml
description: >-   # FIXED
  first line
  second: line
```

## Cause 3: is the mistake on the line above?

Here the reported line is correct, which is why this cause takes longest to find.

A missing colon:

```yaml
spec
  replicas: 2   # BAD: reported here, but the colon is missing after spec
```

A missing space after the colon:

```yaml
server:
  host:localhost
  port: 8080   # BAD: reported here, but the space is missing after host:
```

Without the space, `host:localhost` is not a key and a value. It is one piece of text, just as the YAML rules describe [`a:1`](https://yaml.org/spec/1.2.2/#742-flow-mappings). The parser expects that text to go on, and it only notices the problem at the next colon. Repair the line above, and the error goes away:

```yaml
server:
  host: localhost   # FIXED
  port: 8080
```

## What if the message is a little different?

These messages come from similar mistakes:

| Message | Typical line | Fix |
|---|---|---|
| `found character that cannot start any token` | A tab at the start of a line | Use spaces. YAML [forbids tabs in indentation](https://yaml.org/spec/1.2.2/#61-indentation-spaces) |
| The same message | `user: @alice`, or a value that starts with a backtick | Quote it. Both characters are [reserved](https://yaml.org/spec/1.2.2/#53-indicator-characters) |
| `did not find expected key` | `cmd: "echo" hi` | Quote the whole value: `cmd: '"echo" hi'` |
| `invalid map key` (kubectl), `found unhashable key` (PyYAML) | `image: {{ .Values.image }}` | See below |

For some of these, kubectl names the line before the real one. With a key indented like the list items above it, PyYAML pointed at line 3 and kubectl said `line 2`.

## Why does a Helm template fail?

A file from a chart's `templates/` folder is not YAML yet. `{` starts a mapping in YAML, so `{{ .Values.image }}` is read as a mapping inside a mapping. Our converter says so directly:

```text
{{ .Values.image }} is a template placeholder, not YAML — at line 1, column 8. Render the template first (for a Helm chart: helm template), or put the whole value in single quotes to keep the placeholder as text.
```

Run [`helm template`](https://helm.sh/docs/helm/helm_template/) first and check its output, not the template. In Ansible it is different: there you [put quotes around the expression](https://docs.ansible.com/projects/ansible/latest/reference_appendices/YAMLSyntax.html#gotchas), as in `dir: "{{ base }}/app"`.

## How do you check the file before you run it?

| File | Command |
|---|---|
| Kubernetes manifest | `kubectl apply --dry-run=client -f deployment.yaml` |
| Compose file | [`docker compose config --quiet`](https://docs.docker.com/reference/cli/docker/compose/config/) |
| Ansible playbook | [`ansible-playbook --syntax-check site.yml`](https://docs.ansible.com/projects/ansible/latest/cli/ansible-playbook.html) |

With `--dry-run=client`, kubectl [does not send the object](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_apply/). In our test it still wanted to reach a cluster once the YAML was valid. The YAML error came first, without a cluster.

## Why is valid YAML still refused?

Because YAML only checks the form. `replica: 2` instead of `replicas: 2` is perfect YAML and a wrong manifest.

A colon can also slip through without any YAML error. This GitLab job loads:

```yaml
build:
  script:
    - echo "Status: ok"   # BAD: loads, but not as a command
```

A list item may start a new mapping, so YAML reads a key `echo "Status` with the value `ok"`. GitLab tells you to [wrap commands with a colon in single quotes](https://docs.gitlab.com/ci/yaml/script/#use-special-characters-with-script): `- 'echo "Status: ok"'`.

Our converter does not catch these. It checks no schema and renders no template: it only tells you whether the text is YAML, and what it turns into. For pipelines, use a checker that knows the format:

- the [GitHub Actions Validator](/github-actions-validator/) for workflow files
- the [GitLab CI Validator](/gitlab-ci-validator/) for `.gitlab-ci.yml`. The posts on [checking the file before you push](/blog/validate-gitlab-ci-yml/) and on [common GitLab CI mistakes](/blog/common-gitlab-ci-mistakes/) show what it finds.

## Checklist

- No `: ` inside a value without quotes, and no colon at its end.
- Every key starts in the same column as its neighbours.
- Every key has its colon, and a space after it.
- No tabs at the start of a line.
- Templates are rendered before you check them.

Still stuck? Paste the file into the [JSON ↔ YAML Converter](/json-yaml-converter/) and go to the line and column it names. Once it converts, read the JSON: it shows what YAML really understood.

Which of the three causes was yours?
