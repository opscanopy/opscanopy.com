---
title: "Warum Ihre GitHub-Actions-\"if\"-Bedingung immer läuft"
description: "Ihre GitHub-Actions-if-Bedingung ist immer wahr? Das ist der Literaltext-Fallstrick: Jeder Text außerhalb von ${{ }} wird zu einer truthy Zeichenkette gecastet."
pubDate: 2026-06-14
updatedDate: 2027-01-02
tags: ["github-actions", "ci-cd"]
relatedTool:
  name: "GitHub Actions Ausdrucks- & Trigger-Tester"
  href: "/github-actions-expression-tester"
lang: de
translationOf: "github-actions-if-condition-always-true"
---
![GitHub-Actions-if-Bedingung, die immer true ist, weil Literaltext außerhalb der Ausdrucks-Klammern zu einer truthy Zeichenkette gecastet wird](/blog/github-actions-if-condition-always-true-hero.svg)

Sie haben einem Schritt ein `if:` hinzugefügt, damit er nur auf `main` läuft, oder nur auf einem Tag, oder nur, wenn ein vorheriger Schritt ein Output gesetzt hat. Dann haben Sie gepusht — und der Schritt lief trotzdem. Jedes Mal. Auf jedem Branch. Die Bedingung ist bloß Dekoration.

Wenn Ihre GitHub-Actions-`if`-Bedingung nicht funktioniert — genauer gesagt, wenn sie *immer* zu true ausgewertet wird —, sind Sie mit ziemlicher Sicherheit in den häufigsten Fallstrick des ganzen Produkts getappt: **Literaltext dort zu platzieren, wo GitHub einen Ausdruck erwartet.** Der Runner gibt dabei keinen Fehler aus. Er castet Ihren Text still und leise zu einer nicht-leeren Zeichenkette, entscheidet, dass eine nicht-leere Zeichenkette truthy ist, und führt den Schritt aus. Dieser Beitrag zeigt die genauen fehlerhaften Muster, die Lösungen und die zugrunde liegenden Casting-Regeln, damit Sie aufhören zu raten.

## Der Fallstrick: Literaltext außerhalb von `${{ }}` ist immer truthy

In einem `if:` wertet GitHub den Wert bereits als Ausdruck aus — Sie umschließen das Ganze **nicht** mit `${{ }}`. Doch in dem Moment, in dem irgendein Literaltext außerhalb der Ausdrucks-Klammern austritt, hört der Runner auf, die Zeile als Bedingung zu behandeln, und beginnt, sie als Zeichenkette zu behandeln. Eine nicht-leere Zeichenkette ist truthy. Ihr Schritt läuft immer.

```yaml
# BAD — the ${{ }} is embedded in a larger string, so the whole if: is a string
- name: Deploy
  if: ${{ github.ref == 'refs/heads/main' }} && success()
  run: ./deploy.sh
```

Das sieht vernünftig aus, aber der Runner sieht: werte `${{ ... }}` zu `true` aus, hänge dann ` && success()` als **Literaltext** an. Der endgültige Wert ist die Zeichenkette `"true && success()"` — nicht leer, also truthy. Der Schritt läuft auf jedem Branch.

Die Lösung besteht darin, **einen** Ausdruck ohne Klammern und ohne überflüssigen Text zu schreiben:

```yaml
# FIXED — a single bare expression, no ${{ }}, no trailing literal
- name: Deploy
  if: github.ref == 'refs/heads/main' && success()
  run: ./deploy.sh
```

Anführungszeichen um den *ganzen* Wert schaden nicht. YAML entfernt sie, bevor GitHub die Zeile liest, also ist `if: "${{ steps.check.outputs.changed == 'true' }}"` ein einziger Ausdruck und funktioniert. Die Falle ist Text **zwischen oder nach** den Klammern, nie die Anführungszeichen. Wenn Sie eine solche Zeile in den Tester weiter unten kopieren, lassen Sie die äußeren Anführungszeichen weg: Dort entfernt sie kein YAML-Parser.

Faustregel: **Schreiben Sie in ein `if:` einen einzigen bloßen Ausdruck.** Wenn Sie `${{ }}` verwenden, setzen Sie die gesamte Bedingung in ein einziges Paar. Beginnt die Bedingung mit `!`, [verlangt GitHub die geschweiften Klammern oder stattdessen Anführungszeichen oder runde Klammern](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#jobsjob_idif), weil `!` in YAML ein reserviertes Zeichen ist.

Fügen Sie das erste Beispiel in den [GitHub Actions Ausdrucks- & Trigger-Tester](/github-actions-expression-tester/) ein und sehen Sie zu, wie er den Literaltext markiert, bevor Sie pushen. Das Verhalten ist in [actions/runner#1173](https://github.com/actions/runner/issues/1173) dokumentiert.

![Eine GitHub-Actions-if-Bedingung, die immer true ist, weil sie eine truthy Zeichenkette zurückgibt, neben dem korrigierten booleschen Ausdruck](/blog/github-actions-if-condition-always-true-diagram.svg)

## Das implizite `success()` bleibt, wenn Sie ein `if:` hinzufügen

Hier ist die zweite Überraschung, und sie ist der Grund für „mein Cleanup-Schritt wird übersprungen, wenn der Build fehlschlägt".

Jeder Schritt und jeder Job hat eine **implizite `success()`-Bedingung**. Ganz ohne `if:` läuft ein Schritt nur, wenn alles davor erfolgreich war. Genau deshalb stoppen Pipelines beim ersten Fehler, ohne dass Sie irgendetwas schreiben müssen.

Ein eigenes `if:` hinzuzufügen, entfernt sie **nicht**. [GitHub verlangt weiterhin `success()`](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#status-check-functions), es sei denn, Ihre Bedingung ruft selbst eine Statusfunktion auf: `success()`, `always()`, `failure()` oder `cancelled()`.

```yaml
# Runs on main, and only when everything before it succeeded
- name: Notify on main
  if: github.ref == 'refs/heads/main'
  run: ./notify.sh

# Runs on main even after a failure: always() replaces the default
- name: Upload logs
  if: always() && github.ref == 'refs/heads/main'
  run: ./upload-logs.sh
```

Deshalb wird ein „Cleanup"-Schritt mit einer gewöhnlichen Bedingung nach einem Fehler übersprungen: Der Schutz ist so lange da, bis Sie `always()` schreiben.

![Synthwave-Illustration: ein Retro-CRT-Terminal, dessen if-Bedingung zu einer truthy Zeichenkette gecastet wird, sodass jeder Lauf durch das Gate direkt zu TRUE strömt](/blog/in-content/github-actions-if-condition-always-true.webp)

## `success()` vs. `always()` vs. `failure()` vs. `cancelled()`

Diese vier Statusfunktionen entscheiden, *ob der Schritt vorherige Ergebnisse überhaupt berücksichtigt*. Sie zu verwechseln ist die andere Hälfte von „mein `if` verhält sich nicht so, wie es soll".

- **`success()`** — true nur, wenn alle vorherigen Schritte/Jobs erfolgreich waren. (Das ist der implizite Standard.)
- **`failure()`** — true, wenn irgendein vorheriger Schritt fehlgeschlagen ist. Verwenden Sie es für Fehler-Benachrichtigungen.
- **`always()`** — bedingungslos true; der Schritt läuft selbst dann, wenn ein vorheriger Schritt fehlgeschlagen ist *oder der Workflow abgebrochen wurde*. Verwenden Sie es für Cleanup, das immer stattfinden muss.
- **`cancelled()`** — true nur, wenn der Workflow abgebrochen wurde.

Für eine Warnung nur bei Fehler:

```yaml
# Runs only when something before it failed
- name: Alert
  if: failure()
  run: ./page-oncall.sh
```

## Casting-Überraschungen: `==`, Zeichenketten und Groß-/Kleinschreibung

Selbst bei korrekt geformten Ausdrücken bringen GitHubs Vergleichsregeln Leute aus dem Konzept, weil sie JavaScript-*ähnlich*, aber kein JavaScript sind.

**Der String-`==` ist case-insensitiv.** Das brennt Leuten an, die Branch-Refs oder Eingabewerte vergleichen:

```yaml
# Surprise: both of these are TRUE
${{ 'MAIN' == 'main' }}          # true — case-insensitive
${{ 'Refs/Heads/Main' == github.ref }}  # may be true unexpectedly
```

**Lockeres Casting über Typen hinweg.** Wenn sich die beiden Seiten im Typ unterscheiden, castet GitHub in Richtung einer Zahl: Booleans werden zu `1`/`0`, und Zeichenketten werden als Zahlen geparst (eine leere Zeichenkette und `'0'` sind `0`; nicht-numerische Zeichenketten werden zu `NaN`, und jeder Vergleich mit `NaN` ist false). Also:

```yaml
${{ true == 1 }}        # true
${{ '' == 0 }}          # true  — empty string coerces to 0
${{ '3.0' == 3 }}       # true
${{ 'abc' == 0 }}       # false — 'abc' is NaN, NaN != anything
```

**`&&` und `||` geben Operanden zurück, keine Booleans.** Genau wie in JavaScript gibt `a && b` den Wert `b` zurück, wenn `a` truthy ist, andernfalls `a`. Das ist großartig für Standardwerte (`inputs.name || 'default'`), bedeutet aber, dass `if: inputs.flag && 'yes'` zur Zeichenkette `'yes'` ausgewertet wird — truthy — und nicht zu einem sauberen Boolean.

[Die falsy Werte](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#literals) sind genau: `false`, `0`, `-0`, `''` (leere Zeichenkette) und `null`. Alles andere ist truthy, auch die Zeichenketten `'false'` und `'0'`. Diese eine Tatsache verursacht viele „mein boolescher Input ist immer true"-Bugs, denn [`github.event.inputs` enthält jeden Input als Zeichenkette](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch), während `inputs` einen Boolean als Boolean behält:

```yaml
# GOOD — with `type: boolean`, `inputs.deploy` is a real boolean
on:
  workflow_dispatch:
    inputs:
      deploy: { type: boolean }
jobs:
  go:
    if: inputs.deploy
```

```yaml
# BAD — the same input through `github.event.inputs` is a string
- if: github.event.inputs.deploy   # string 'false' is truthy!
  run: ./deploy.sh
```

```yaml
# FIXED — compare explicitly so the string is interpreted as data
- if: github.event.inputs.deploy == 'true'
  run: ./deploy.sh
```

## `contains` und `startsWith` sind nicht dasselbe wie `==`

Das Filtern nach Ref-Präfix ist eine weitere Stelle, an der die falsche Funktion still und leise zu viel matcht:

```yaml
# BAD — contains matches ANYWHERE, so 'feature/main-fix' passes too
- if: contains(github.ref, 'main')
  run: ./deploy.sh
```

```yaml
# FIXED — anchor to the start, or compare the full ref
- if: startsWith(github.ref, 'refs/heads/release/')
  run: ./deploy.sh
# or, for an exact branch:
- if: github.ref == 'refs/heads/main'
  run: ./deploy.sh
```

Denken Sie daran, dass sowohl `contains` als auch `startsWith` Zeichenketten case-insensitiv vergleichen, genau wie `==`.

## Testen Sie Ihr `if:`, bevor Sie pushen

Der Grund, warum diese Bugs so hartnäckig sind, ist die Feedback-Schleife: Die einzige Möglichkeit, eine Bedingung zu „testen", bestand traditionell darin, zu committen, zu pushen und die Logs zu lesen — dann zu raten, zu bearbeiten und erneut zu pushen. Jeder falsche Versuch ist ein Hin und Her.

Der [GitHub Actions Ausdrucks- & Trigger-Tester](/github-actions-expression-tester/) schließt diese Schleife. Fügen Sie Ihren `if:`-Ausdruck ein, setzen Sie einen Mock-`github`-/`env`-/`steps`-/`needs`-Kontext und sehen Sie das ausgewertete Ergebnis mit GitHubs exakten Operator-, Casting- und Groß-/Kleinschreibungs-Regeln — dazu eine explizite Warnung, wenn Sie Literaltext außerhalb von `${{ }}` stehen gelassen und versehentlich eine immer-truthy Bedingung gebaut haben. Er läuft vollständig in Ihrem Browser; nichts über Ihren Workflow wird hochgeladen.

Wenn Sie jemals ein `if:` ausgeliefert und gehofft haben, dass es überspringt, ist dies die Prüfung, die es Ihnen sagt, bevor der Runner es tut.

[Probieren Sie den GitHub Actions Ausdrucks- & Trigger-Tester aus →](/github-actions-expression-tester/)
