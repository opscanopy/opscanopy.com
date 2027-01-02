---
title: "jq: Cannot index array with string – Ursache und Lösung"
description: "jq meldet Cannot index array with string, wenn ein Filter eine Liste wie ein Objekt behandelt. So findest du die Liste und nutzt .[] oder map() richtig."
pubDate: 2026-12-30
tags: ["debugging", "developer-experience"]
lang: de
translationOf: "jq-cannot-index-array-with-string"
relatedTool:
  name: "jq Playground"
  href: "/jq-playground"
---

![Ein jq-Filter trifft auf eine Liste und endet an einem Kreuz; darunter verzweigt sich derselbe Filter mit eckigen Klammern davor und erreicht jedes Objekt in der Liste](/blog/jq-cannot-index-array-with-string-hero.svg)
<!-- keywords: primary: jq cannot index array with string | secondaries: jq cannot iterate over null, jq cannot index string with string, jq error at stdin | source: search suggestions and Stack Overflow views, docs/research/2027-01/keywords.md section A (2027-01-01) -->
<!-- insight: the three errors share one cause, a filter step that meets another type than it expects; the key in brackets names the step that failed, and the list is the value just before it | serp-checked: 2027-01-01 -->

Du willst die Namen aus einer kleinen JSON-Datei holen. Sie stehen direkt vor dir, also fragst du nach `.name`:

```bash
echo '[{"name":"web"},{"name":"db"}]' > in.json
jq '.name' in.json
```

```text
jq: error (at in.json:1): Cannot index array with string ("name")
```

Auf Deutsch: In einem Array lässt sich nicht mit einem String nachschlagen. Dein JSON ist in Ordnung, und jq hat es vollständig gelesen. Der Filter setzt nur eine Ebene zu hoch an: `.name` fragt ein Objekt nach einem Schlüssel, und an dieser Stelle hatte jq eine Liste in der Hand. Eine Liste hat keine Schlüssel, nur Positionen.

> **TL;DR**
>
> - `Cannot index array with string ("name")` bedeutet: Der Wert direkt vor `.name` ist eine Liste, kein Objekt.
> - Setze `[]` dorthin, wo die Liste ist. Aus `.name` wird `.[].name`, aus `.items.name` wird `.items[].name`.
> - Nimm `.[]` für ein Ergebnis pro Element, `map(...)` für eine Liste als Ergebnis und `.[0]` nur für das erste Element.
> - Du weißt nicht, wo die Liste ist? Schneide den Filter vor dem Schlüssel aus der Meldung ab und hänge `| type` an.

## Was bedeutet „Cannot index array with string“?

„Index“ ist in jq das Wort für Nachschlagen. [`.name` schlägt einen Schlüssel in einem Objekt nach](https://jqlang.org/manual/v1.8/#object-identifier-index), [`.[0]` eine Position in einem Array](https://jqlang.org/manual/v1.8/#array-index). Die Meldung sagt, dass beides vermischt wurde: Der Wert ist ein Array, und du hast mit einem String darin nachgeschlagen.

Zwei Einzelheiten in der Zeile helfen dir weiter:

- **Der Name in Klammern ist der Schlüssel, an dem es scheiterte.** Steht dort `("name")`, sieh dir den Teil deines Filters direkt vor `.name` an. Dieser Teil liefert die Liste.
- **Die Angabe nach „at“ ist nicht die Stelle des Fehlers.** `in.json:1` sagt, welche Eingabe jq gerade las und wie viele Zeilen davon schon gelesen waren. In einer Pipe steht dort `<stdin>`, und ohne Zeilenumbruch am Ende der Eingabe steht dort `0`.

Alles auf dieser Seite lief mit jq 1.8.2. Die älteren Versionen 1.5, 1.6 und 1.7.1 geben dieselbe Meldung ohne Klammern aus: `Cannot index array with string "name"`.

Der Fehler geht auf die Standardfehlerausgabe, die Standardausgabe bleibt leer, und jq endet mit Exit-Code 5. Ein Skript, das nur auf die Ausgabe schaut, sieht also gar nichts.

> **Tipp:** Die Befehle sind für eine Unix-Shell geschrieben. Unter Windows führst du sie in Git Bash aus. Windows PowerShell 5.1 entfernt die inneren doppelten Anführungszeichen, sodass `select(.name == "web")` mit `web/0 is not defined` abbricht („web/0 ist nicht definiert“), und `cmd` akzeptiert die einfachen Anführungszeichen nicht.

## Wie behebst du den Fehler?

Finde heraus, welche von drei Formen du vor dir hast. Die Reparatur ist jedes Mal dieselbe: Geh mit [`.[]`](https://jqlang.org/manual/v1.8/#array-object-value-iterator) in die Liste hinein. Es liefert jedes Element, eines nach dem anderen.

### Das ganze Dokument ist eine Liste

Das ist das Beispiel vom Anfang. Die Datei beginnt mit `[`.

```bash
# BAD: asks the list for a key
jq '.name' in.json

# FIXED: asks each element for the key
jq -r '.[].name' in.json
```

```text
web
db
```

Häufig begegnet dir diese Form bei `docker inspect`. Der Befehl [gibt ein JSON-Array zurück](https://docs.docker.com/reference/cli/docker/inspect/), auch wenn du nur einen Container nennst. Der Filter beginnt deshalb mit `.[0]` oder `.[]`. [Tag 30 unseres DevOps-Kurses](/mission-90/day/30/) (auf Englisch) geht diesen Fall durch.

### Die Liste liegt unter einem Schlüssel

Viele APIs verpacken die Liste in einem Objekt. Eine Kubernetes-Liste zum Beispiel [hält ihre Objekte unter `items`](https://kubernetes.io/docs/reference/using-api/api-concepts/).

```bash
echo '{"items":[{"name":"web"},{"name":"db"}]}' > items.json

# BAD: .items is the list, and .name asks the list
jq '.items.name' items.json

# FIXED
jq -r '.items[].name' items.json
```

Der erste Befehl bricht mit derselben Meldung ab, der zweite gibt `web` und `db` aus. Die Klammern gehören direkt hinter den Schlüssel, der die Liste enthält. `.[].name` hilft hier nicht: Es schaut in das äußere Objekt, landet wieder bei der Liste und bricht mit demselben Fehler ab.

### Eine Liste in einer Liste

Ein Beispiel dafür ist die Ausgabe von `aws ec2 describe-instances`. [`Reservations` ist eine Liste, und jede Reservation enthält eine Liste von `Instances`](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-instances.html).

```bash
echo '{"Reservations":[{"Instances":[{"InstanceId":"i-1"}]}]}' > ec2.json

# BAD: only the first list is opened
jq '.Reservations[].Instances.InstanceId' ec2.json

# FIXED: one pair of brackets for each list
jq -r '.Reservations[].Instances[].InstanceId' ec2.json
```

Der erste Befehl gibt `Cannot index array with string ("InstanceId")` aus, der zweite `i-1`. Hier zahlt sich der Name in Klammern aus. Stünde dort `("Instances")`, gehörten die fehlenden Klammern hinter `Reservations`.

Um das mit deinen eigenen Daten zu probieren, füge JSON und Filter in den [jq Playground](/de/jq-playground/) ein. Er führt das echte jq 1.8.2 in deinem Browser aus und zeigt die Meldung ab „Cannot“. So kannst du `[]` an einer Stelle nach der anderen ergänzen und das Ergebnis beobachten.

## Wann brauchst du `.[]`, `map()` oder `.[0]`?

Mit allen dreien verschwindet der Fehler. Sie unterscheiden sich in dem, was herauskommt.

| Filter | Ergebnis für `in.json` | Nimm ihn, wenn |
|---|---|---|
| `.[].name` | `"web"` und `"db"`, zwei einzelne Ergebnisse | eine Shell-Schleife oder `grep` je eine Zeile liest |
| `map(.name)` | `["web","db"]`, eine Liste | der nächste Schritt gültiges JSON braucht |
| `.[0].name` | `"web"` | du nur das erste Element willst |

[`map(f)` liefert immer ein Array](https://jqlang.org/manual/v1.8/#map-map_values), sofern nichts fehlschlägt. Für eine Liste unter einem Schlüssel schreibst du `.items | map(.name)`.

> **Achtung:** `.[0]` lässt den Fehler verschwinden und ignoriert jedes weitere Element ohne ein Wort. Nimm es nur, wenn du weißt, dass es genau ein Element gibt, oder wenn du genau das erste willst.

Dieselbe Wahl entscheidet, wie du filterst. `select` prüft den Wert, den es bekommt. Es braucht also die Elemente, nicht die Liste:

```bash
# BAD: select gets the whole list and stops with the same error
jq -c 'select(.name == "web")' in.json

# FIXED: prints {"name":"web"}
jq -c '.[] | select(.name == "web")' in.json

# FIXED, and still a list: prints [{"name":"web"}]
jq -c 'map(select(.name == "web"))' in.json
```

## Wie siehst du, wo die Liste ist?

Rate nicht. Nimm den Filter, schneide ihn vor dem Schlüssel aus der Meldung ab und frage nach dem [`type`](https://jqlang.org/manual/v1.8/#type):

```bash
jq '.items | type' items.json
```

```text
"array"
```

`"array"` heißt, dass an dieser Stelle die Klammern fehlen. `"object"` heißt, dass du mit einem Schlüssel weitergehen kannst. Um eine ganze Ebene auf einmal zu sehen, frage nach dem Typ jedes Werts:

```bash
jq -c 'map_values(type)' items.json
```

```text
{"items":"array"}
```

Bei einer großen Antwort, die du noch nie gesehen hast, lässt du jq den Pfad jedes Arrays darin auflisten:

```bash
jq -c 'paths(type == "array")' ec2.json
```

```text
["Reservations"]
["Reservations",0,"Instances"]
```

Jede Zeile ist eine Stelle, die Klammern braucht. Die `0` ist eine Position in der äußeren Liste, die zweite Zeile liest sich also als `.Reservations[].Instances[]`.

## Zwei verwandte Fehler

Beide haben dieselbe Ursache: Ein Schritt des Filters traf auf einen anderen Typ, als er erwartet hat.

| Meldung | Der Wert dort ist | Was du änderst |
|---|---|---|
| `Cannot index array with string ("name")` | eine Liste | `[]` vor dem Schlüssel ergänzen |
| `Cannot iterate over null (null)` | null, oder den Schlüssel gibt es nicht | den Schlüssel prüfen, dann entscheiden, was eine leere Antwort bedeutet |
| `Cannot index string with string ("name")` | Text | den Text selbst verwenden oder mit `fromjson` in Daten umwandeln |

### Cannot iterate over null

Die Meldung heißt: null lässt sich nicht Element für Element durchgehen. Die Klammern sind da, aber dahinter ist nichts. Zwei Dateien führen zur selben Meldung:

```bash
echo '{"items":null}' > null.json
echo '{}' > empty.json
jq '.items[]' null.json    # Cannot iterate over null (null)
jq '.items[]' empty.json   # Cannot iterate over null (null)
```

Für einen Schlüssel, den es nicht gibt, liefert jq `null`. Ein Tippfehler im Schlüssel sieht deshalb genauso aus wie ein leeres Feld. Prüfe zuerst die Schreibweise. Ist null eine normale Antwort, sag das im Filter, und zwar mit [`//`, das die rechte Seite nimmt, wenn die linke null oder false ist](https://jqlang.org/manual/v1.8/#alternative-operator):

```bash
jq -c '[.items // [] | .[]]' null.json   # []
```

`?` funktioniert auch: [`.items[]?` gibt keinen Fehler aus, wenn sich der Wert nicht öffnen lässt](https://jqlang.org/manual/v1.8/#array-object-value-iterator). Das ist kürzer, verdeckt aber mehr.

> **Fallstrick:** `?` schaltet die Meldung ab, nicht den Fehler. `jq '.name?' in.json` gibt nichts aus und endet mit Exit-Code 0, obwohl die Namen in der Datei stehen. In einem Skript sieht das aus wie „keine Ergebnisse“.

### Cannot index string with string

Hier hat jq einen Text in der Hand, und du hast den Text nach einem Schlüssel gefragt. Dafür gibt es zwei übliche Gründe.

Der erste ist ein Klammerpaar zu viel. `.[]` funktioniert auch bei einem Objekt und [liefert dort alle Werte](https://jqlang.org/manual/v1.8/#array-object-value-iterator). Bei einem einzelnen Objekt wie diesem ist der erste Wert der Text `web`, und ein Text hat keinen `name`:

```bash
echo '{"name":"web","port":80}' > obj.json
jq '.[].name' obj.json    # Cannot index string with string ("name")
jq -r '.name' obj.json    # web
```

Der zweite ist JSON in einem String. Ein Dokument ist als Text in einem Feld eines anderen gespeichert. Du erkennst es an den Anführungszeichen mit Backslash:

```bash
echo '{"body":"{\"id\":7}"}' > body.json
jq '.body.id' body.json               # Cannot index string with string ("id")
jq '.body | fromjson | .id' body.json # 7
```

[`fromjson`](https://jqlang.org/manual/v1.8/#convert-to-from-json) macht aus dem Text Daten. Danach funktionieren Schlüssel wie gewohnt.

## Was, wenn es nur manchmal eine Liste ist?

[Im jq-Handbuch steht ein Beispiel](https://jqlang.org/manual/v1.8/#destructuring-alternative-operator): eine API, die ihre Ereignisse nur dann in eine Liste packt, wenn es mehrere sind. Prüfe den Typ, statt den Fehler zu verstecken:

```bash
jq -r 'if type == "array" then .[] else . end | .name' in.json    # web, db
jq -r 'if type == "array" then .[] else . end | .name' obj.json   # web
```

Eine weitere Quelle für Überraschungen ist die Option [`-s`](https://jqlang.org/manual/v1.8/#invoking-jq). Sie sammelt alle Eingaben in einer Liste, bevor der Filter läuft. Ein Filter, der ohne `-s` funktioniert hat, braucht dann `.[]` oder `map()` davor.

## Checkliste

1. Lies den Schlüssel in Klammern. Die Liste ist der Wert direkt vor diesem Schlüssel.
2. Schneide den Filter dort ab und hänge `| type` an, um es zu bestätigen.
3. Ergänze an dieser Stelle `[]`, ein Paar für jede Liste auf dem Weg.
4. Wähle das Ergebnis: `.[]` für einzelne Ergebnisse, `map()` für eine Liste, `.[0]` nur für das erste.
5. Prüfe bei null die Schreibweise des Schlüssels, bevor du `//` oder `?` verwendest.
6. Prüfe in einem Skript den Exit-Code von jq, nicht nur die Ausgabe.

Wenn du immer wieder dieselben Filter nachschlägst: Das [jq-Cheatsheet](/cheatsheets/jq/) (auf Englisch) hat sie auf einer Seite. Und falls das JSON aus einem Terraform-Plan stammt, verwendet [dieser Beitrag über erzwungene Replacements](/de/blog/terraform-forces-replacement/) einen Filter, der eine Liste öffnet und in eine andere hineinschaut.

Für den Fehler, den du gerade vor dir hast, füge dein JSON in den [jq Playground](/de/jq-playground/) ein und ergänze dort die Klammern. Er läuft in deinem Browser, und deine Daten werden nicht hochgeladen. Welches Feld du gemeint hast, kann er dir nicht sagen. Lies also das Ergebnis, bevor du den Filter in ein Skript übernimmst.
