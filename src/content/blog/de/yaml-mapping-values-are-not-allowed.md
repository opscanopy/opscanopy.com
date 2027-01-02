---
title: "YAML: mapping values are not allowed in this context"
description: "Mapping values are not allowed in this context heißt: YAML traf auf einen unerwarteten Doppelpunkt. Die Ursachen, die richtige Zeile und die Lösungen."
pubDate: 2027-01-01
tags: ["yaml", "debugging", "devops"]
lang: de
translationOf: "yaml-mapping-values-are-not-allowed"
relatedTool:
  name: "JSON ↔ YAML Converter"
  href: "/json-yaml-converter"
---

![Eine kurze YAML-Datei mit der Zeile a: b: c. Der zweite Doppelpunkt ist eingekreist, und ein Pfeil zeigt darauf](/blog/yaml-mapping-values-are-not-allowed-hero.svg)
<!-- keywords: primary: mapping values are not allowed in this context (10 suggestions) | secondaries: mapping values are not allowed here, found character that cannot start any token, did not find expected key | source: Google autocomplete and Stack Overflow question 56612042 (2027-01-01) -->
<!-- insight: the column points at the colon, not at the mistake: PyYAML, Docker Compose and our converter name the same line and column, kubectl names only the line, leaves it out on line 1 and counts from the start of the document in a file with --- | samples run: 2027-01-02 -->

Du ergänzt ein einziges Label in einem Manifest, führst `kubectl apply` aus, und nichts wird angewendet:

```text
error: error parsing deployment.yaml: error converting YAML to JSON: yaml: line 5: mapping values are not allowed in this context
```

Auf Deutsch etwa: Werte eines Mappings sind an dieser Stelle nicht erlaubt. In Zeile 5 steht `labels:`. Das Wort ist richtig geschrieben, und der Doppelpunkt gehört dorthin. Der Parser meint etwas anderes: An dieser Stelle der Datei war kein Doppelpunkt erlaubt.

> **TL;DR**
>
> - YAML hat einen Doppelpunkt gefunden, auf den ein Leerzeichen oder das Zeilenende folgt, und zwar dort, wo kein neuer Schlüssel beginnen kann.
> - Drei Fehler führen dazu: ein Doppelpunkt in einem Wert ohne Anführungszeichen, eine zu weit eingerückte Zeile und ein fehlender Doppelpunkt oder ein fehlendes Leerzeichen in der Zeile darüber.
> - Geh zur gemeldeten Zeile und Spalte. Sieht diese Zeile richtig aus, lies die Zeile **darüber**.
> - Setze den Wert in Anführungszeichen, oder rücke den Schlüssel auf die Höhe seiner Nachbarn.

## Was bedeutet „mapping values are not allowed in this context“?

Ein Mapping ist in YAML eine Liste von Paaren der Form `key: value`, also Schlüssel und Wert. Der Wert ist das, was auf Doppelpunkt und Leerzeichen folgt. Die Meldung liest sich also so: „Ich habe hier `: ` gefunden, bin aber an keiner Stelle, an der ein Schlüssel stehen kann.“

Meist liest der Parser noch den Wert davor. Für Werte ohne Anführungszeichen hat YAML eine strenge Regel: Sie [dürfen nie einen Doppelpunkt mit folgendem Leerzeichen enthalten](https://yaml.org/spec/1.2.2/#733-plain-style). Kommt das doch vor, kann der Parser deinen Text nicht von einem neuen Schlüssel unterscheiden und bricht ab.

Verschiedene Programme melden denselben Fehler in verschiedenen Worten:

| Programm | Was es ausgibt |
|---|---|
| kubectl 1.36.1 | `yaml: line 2: mapping values are not allowed in this context` |
| Docker Compose 5.3.1 | `go-yaml load error in scanner at L2.C20: mapping values are not allowed in this context` |
| PyYAML 6.0.3, `yaml.safe_load` | `mapping values are not allowed here` … `line 2, column 20` |
| PyYAML mit seiner C-Bibliothek | `mapping values are not allowed in this context` … `line 2, column 20` |

Der Satz stammt aus der C-Bibliothek [LibYAML](https://github.com/yaml/libyaml/blob/master/src/scanner.c) und ihrem [Verwandten in Go](https://github.com/yaml/go-yaml/blob/main/internal/libyaml/scanner.go). Der eigene Scanner von PyYAML schreibt [„here“](https://github.com/yaml/pyyaml/blob/main/lib/yaml/scanner.py) statt „in this context“. Die Ursache ist dieselbe.

## Wie findest du die Zeile?

Zeile und Spalte zeigen auf den Doppelpunkt, den der Parser nicht annehmen konnte. Dort hat er aufgegeben, und das ist nicht immer die Stelle, an der du den Fehler gemacht hast. Prüfe in dieser Reihenfolge:

1. **Die gemeldete Zeile.** Enthält ihr Wert ein zweites `: `? Das ist Ursache 1.
2. **Ihre Einrückung.** Steht sie weiter rechts als die Zeile darüber, obwohl diese schon einen Wert hat? Das ist Ursache 2.
3. **Die Zeile darüber.** Fehlt dort ein Doppelpunkt oder das Leerzeichen danach? Das ist Ursache 3.

Bei kubectl musst du genauer hinsehen. Es nennt keine Spalte, und liegt der Fehler in Zeile 1, nennt es gar keine Zeile. In einer Datei mit mehreren Dokumenten zählt es ab dem Anfang des Dokuments, nicht ab dem Anfang der Datei. Wir haben den Fehler in Zeile 6 einer Datei gesetzt, deren zweites Dokument nach Zeile 2 beginnt, und kubectl meldete `line 4`.

Nennt dein Tool nur eine Zeile, füge die Datei in den [JSON ↔ YAML Converter](/de/json-yaml-converter/) ein. Er zeigt Zeile und Spalte und läuft in deinem Browser, die Datei wird also nicht hochgeladen.

## Ursache 1: Steht ein Doppelpunkt im Wert?

Das begegnet dir in Step-Namen, Logmeldungen und Shell-Befehlen:

```yaml
name: api
description: Deploy: prod   # BAD
```

Alles nach `description: ` ist ein einziger Wert ohne Anführungszeichen, und er enthält `: `. Der Converter meldet das so:

```text
A plain value cannot contain ": " — at line 2, column 20. Wrap the value in quotes, e.g. msg: "hello: world".
```

Das heißt: Ein Wert ohne Anführungszeichen darf kein `: ` enthalten, setze ihn in Anführungszeichen. Unter dieser Zeile nennt der Converter auch den Satz von dieser Seite, damit du beide zuordnen kannst. Setze den Wert in Anführungszeichen:

```yaml
name: api
description: "Deploy: prod"   # FIXED
```

Bei einem Befehl ist es schwerer zu sehen, weil er schon Anführungszeichen hat. Sie helfen nicht, denn sie beginnen erst mitten im Wert:

```yaml
steps:
  - run: echo "Status: ok"   # BAD
```

Nimm einen Block mit `|`. Darin sind Doppelpunkte und Anführungszeichen gewöhnlicher Text:

```yaml
steps:
  - run: |   # FIXED
      echo "Status: ok"
```

Ein Doppelpunkt am **Ende** eines Werts ist derselbe Fehler: `title: Note:` scheitert in Spalte 12. Die Ansible-Dokumentation führt [`windows_drive: c:`](https://docs.ansible.com/projects/ansible/latest/reference_appendices/YAMLSyntax.html#gotchas) als Beispiel auf.

Ein Doppelpunkt *ohne* folgendes Leerzeichen ist in Ordnung, du musst also nicht alles in Anführungszeichen setzen. Die YAML-Regeln [erlauben ihn mit Absicht](https://yaml.org/spec/1.2.2/#742-flow-mappings), für Webadressen und Uhrzeiten:

```yaml
url: http://example.com:8080/x
image: nginx:1.27
path: C:\data
```

> **Fallstrick:** Uhrzeiten ohne Anführungszeichen werden geladen, aber nicht überall als Text. PyYAML liest `at: 12:30` als die Zahl 750. Unser Converter behält den Text `12:30`. Setze Uhrzeiten in Anführungszeichen.

## Ursache 2: Ist die Zeile zu weit eingerückt?

Das ist das Manifest vom Anfang:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
    labels:   # BAD
      app: api
```

`name` hat seinen Wert schon, nämlich `api`. Eine tiefer eingerückte Zeile danach kann kein Kind von `name` sein, also liest der Parser sie als weiteren Text desselben Werts: `api labels`. Dann trifft er auf den Doppelpunkt. Unser Converter nennt das `Bad indentation of a mapping entry — at line 5, column 11.`, also eine falsche Einrückung eines Mapping-Eintrags.

Rücke den Schlüssel auf die Höhe seiner Nachbarn:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  labels:   # FIXED
    app: api
```

Compose-Dateien scheitern genauso, wenn `ports:` zu weit nach rechts rutscht:

```yaml
services:
  web:
    image: nginx
      ports:   # BAD
        - "80:80"
```

Schiebe `ports:` und seine Liste zwei Leerzeichen nach links, sodass es unter `image:` beginnt.

Langer Text hat dasselbe Problem. Läuft eine Beschreibung über zwei Zeilen und enthält die zweite `: `, nimm `>-`. Es fügt die Zeilen zu einem Wert zusammen:

```yaml
description: >-   # FIXED
  first line
  second: line
```

## Ursache 3: Liegt der Fehler in der Zeile darüber?

Hier ist die gemeldete Zeile richtig. Deshalb dauert es bei dieser Ursache am längsten, sie zu finden.

Ein fehlender Doppelpunkt:

```yaml
spec
  replicas: 2   # BAD: reported here, but the colon is missing after spec
```

Ein fehlendes Leerzeichen nach dem Doppelpunkt:

```yaml
server:
  host:localhost
  port: 8080   # BAD: reported here, but the space is missing after host:
```

Ohne das Leerzeichen ist `host:localhost` nicht Schlüssel und Wert, sondern ein einziges Stück Text, genau wie die YAML-Regeln es für [`a:1`](https://yaml.org/spec/1.2.2/#742-flow-mappings) beschreiben. Der Parser erwartet, dass dieser Text weitergeht, und bemerkt das Problem erst beim nächsten Doppelpunkt. Repariere die Zeile darüber, und der Fehler verschwindet:

```yaml
server:
  host: localhost   # FIXED
  port: 8080
```

## Was, wenn die Meldung etwas anders lautet?

Diese Meldungen entstehen durch ähnliche Fehler:

| Meldung | Typische Zeile | Lösung |
|---|---|---|
| `found character that cannot start any token` (ein Zeichen, mit dem nichts beginnen kann) | Ein Tabulator am Zeilenanfang | Nimm Leerzeichen. YAML [verbietet Tabulatoren in der Einrückung](https://yaml.org/spec/1.2.2/#61-indentation-spaces) |
| Dieselbe Meldung | `user: @alice` oder ein Wert, der mit einem Backtick beginnt | Setze ihn in Anführungszeichen. Beide Zeichen sind [reserviert](https://yaml.org/spec/1.2.2/#53-indicator-characters) |
| `did not find expected key` (erwarteter Schlüssel nicht gefunden) | `cmd: "echo" hi` | Setze den ganzen Wert in Anführungszeichen: `cmd: '"echo" hi'` |
| `invalid map key` (kubectl), `found unhashable key` (PyYAML): ungültiger Schlüssel | `image: {{ .Values.image }}` | Siehe unten |

Bei einigen davon nennt kubectl die Zeile vor der eigentlichen. Bei einem Schlüssel, der so eingerückt war wie die Listeneinträge darüber, zeigte PyYAML auf Zeile 3, und kubectl meldete `line 2`.

## Warum scheitert ein Helm-Template?

Eine Datei aus dem Ordner `templates/` eines Charts ist noch kein YAML. `{` beginnt in YAML ein Mapping, `{{ .Values.image }}` wird also als Mapping in einem Mapping gelesen. Unser Converter sagt das direkt:

```text
{{ .Values.image }} is a template placeholder, not YAML — at line 1, column 8. Render the template first (for a Helm chart: helm template), or put the whole value in single quotes to keep the placeholder as text.
```

Auf Deutsch: Das ist ein Platzhalter eines Templates und kein YAML; rendere das Template zuerst, oder setze den ganzen Wert in einfache Anführungszeichen, um den Platzhalter als Text zu behalten. Führe also erst [`helm template`](https://helm.sh/docs/helm/helm_template/) aus und prüfe die Ausgabe, nicht das Template. Bei Ansible ist es anders: Dort [setzt du den Ausdruck in Anführungszeichen](https://docs.ansible.com/projects/ansible/latest/reference_appendices/YAMLSyntax.html#gotchas), wie in `dir: "{{ base }}/app"`.

## Wie prüfst du die Datei, bevor du sie ausführst?

| Datei | Befehl |
|---|---|
| Kubernetes-Manifest | `kubectl apply --dry-run=client -f deployment.yaml` |
| Compose-Datei | [`docker compose config --quiet`](https://docs.docker.com/reference/cli/docker/compose/config/) |
| Ansible-Playbook | [`ansible-playbook --syntax-check site.yml`](https://docs.ansible.com/projects/ansible/latest/cli/ansible-playbook.html) |

Mit `--dry-run=client` [schickt kubectl das Objekt nicht ab](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_apply/). In unserem Test wollte es trotzdem einen Cluster erreichen, sobald das YAML gültig war. Der YAML-Fehler kam vorher, ganz ohne Cluster.

## Warum wird gültiges YAML trotzdem abgelehnt?

Weil YAML nur die Form prüft. `replica: 2` statt `replicas: 2` ist einwandfreies YAML und ein falsches Manifest.

Ein Doppelpunkt kann auch ganz ohne YAML-Fehler durchrutschen. Dieser GitLab-Job wird geladen:

```yaml
build:
  script:
    - echo "Status: ok"   # BAD: loads, but not as a command
```

Ein Listeneintrag darf ein neues Mapping beginnen, also liest YAML einen Schlüssel `echo "Status` mit dem Wert `ok"`. GitLab rät, [Befehle mit einem Doppelpunkt in einfache Anführungszeichen zu setzen](https://docs.gitlab.com/ci/yaml/script/#use-special-characters-with-script): `- 'echo "Status: ok"'`.

Unser Converter findet solche Fehler nicht. Er prüft kein Schema und rendert kein Template: Er sagt dir nur, ob der Text YAML ist und was daraus wird. Für Pipelines nimm ein Prüfwerkzeug, das das Format kennt:

- den [GitHub Actions Validator](/de/github-actions-validator/) für Workflow-Dateien
- den [GitLab CI Validator](/de/gitlab-ci-validator/) für `.gitlab-ci.yml`. Was er findet, zeigen die Beiträge über das [Prüfen der Datei vor dem Push](/de/blog/validate-gitlab-ci-yml/) und über [häufige GitLab-CI-Fehler](/de/blog/common-gitlab-ci-mistakes/).

## Checkliste

- Kein `: ` in einem Wert ohne Anführungszeichen und kein Doppelpunkt an seinem Ende.
- Jeder Schlüssel beginnt in derselben Spalte wie seine Nachbarn.
- Jeder Schlüssel hat seinen Doppelpunkt und danach ein Leerzeichen.
- Keine Tabulatoren am Zeilenanfang.
- Templates sind gerendert, bevor du sie prüfst.

Kommst du nicht weiter? Füge die Datei in den [JSON ↔ YAML Converter](/de/json-yaml-converter/) ein und geh zu der Zeile und Spalte, die er nennt. Sobald die Umwandlung klappt, lies das JSON: Es zeigt, was YAML wirklich verstanden hat.

Welche der drei Ursachen war deine?
