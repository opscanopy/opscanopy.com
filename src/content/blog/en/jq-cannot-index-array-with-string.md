---
title: "jq: Cannot index array with string, and how to fix it"
description: "jq says Cannot index array with string when a filter treats a list as an object. How to find the list, when to use .[] or map(), and two related errors."
pubDate: 2026-12-30
tags: ["debugging", "developer-experience"]
relatedTool:
  name: "jq Playground"
  href: "/jq-playground"
---

![A jq filter runs into a list and stops at a cross; below it, the same filter with square brackets in front branches out and reaches each object in the list](/blog/jq-cannot-index-array-with-string-hero.svg)
<!-- keywords: primary: jq cannot index array with string | secondaries: jq cannot iterate over null, jq cannot index string with string, jq error at stdin | source: search suggestions and Stack Overflow views, docs/research/2027-01/keywords.md section A (2027-01-01) -->
<!-- insight: the three errors share one cause, a filter step that meets another type than it expects; the key in brackets names the step that failed, and the list is the value just before it | serp-checked: 2027-01-01 -->

You want the names out of a small JSON file. The names are right there, so you ask for `.name`:

```bash
echo '[{"name":"web"},{"name":"db"}]' > in.json
jq '.name' in.json
```

```text
jq: error (at in.json:1): Cannot index array with string ("name")
```

Your JSON is fine, and jq read all of it. The filter is aimed one level too high: `.name` asks an object for a key, and at that point jq was holding a list. A list has no keys, only positions.

> **TL;DR**
>
> - `Cannot index array with string ("name")` means: the value just before `.name` is a list, not an object.
> - Put `[]` where the list is. `.name` becomes `.[].name`, and `.items.name` becomes `.items[].name`.
> - Use `.[]` for one result per element, `map(...)` to get a list back, and `.[0]` for the first element only.
> - Not sure where the list is? Cut the filter off before the key in the message and add `| type`.

## What does "Cannot index array with string" mean?

"Index" is jq's word for looking something up. [`.name` looks up a key in an object](https://jqlang.org/manual/v1.8/#object-identifier-index), and [`.[0]` looks up a position in an array](https://jqlang.org/manual/v1.8/#array-index). The message says that the two were mixed: the value is an array, and you looked it up with a string.

Two details in the line help you:

- **The name in brackets is the key that failed.** With `("name")`, look at the part of your filter just before `.name`. That part returns the list.
- **The part after "at" is not the place of the fault.** `in.json:1` says which input jq was reading and how many lines of it had been read. In a pipe it says `<stdin>`, and without a line break at the end of the input it says `0`.

Everything on this page was run with jq 1.8.2. The older versions 1.5, 1.6 and 1.7.1 print the same message without the brackets: `Cannot index array with string "name"`.

The error goes to standard error, standard output stays empty, and jq exits with code 5. So a script that only looks at the output sees nothing at all.

> **Tip:** The commands are written for a Unix shell. On Windows, run them in Git Bash. Windows PowerShell 5.1 removes the inner double quotes, so `select(.name == "web")` stops with `web/0 is not defined`, and `cmd` does not accept the single quotes.

## How do you fix it?

Find out which of three shapes you have. The repair is the same each time: step into the list with [`.[]`](https://jqlang.org/manual/v1.8/#array-object-value-iterator), which returns every element, one after the other.

### The whole document is a list

This is the example from the start. The file begins with `[`.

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

`docker inspect` is a common way to meet this shape. It [returns a JSON array](https://docs.docker.com/reference/cli/docker/inspect/), also when you name only one container, so the filter starts with `.[0]` or `.[]`. [Day 30 of our DevOps course](/mission-90/day/30/) goes through that case.

### The list sits under a key

Many APIs wrap the list in an object. A Kubernetes list, for example, [keeps its objects under `items`](https://kubernetes.io/docs/reference/using-api/api-concepts/).

```bash
echo '{"items":[{"name":"web"},{"name":"db"}]}' > items.json

# BAD: .items is the list, and .name asks the list
jq '.items.name' items.json

# FIXED
jq -r '.items[].name' items.json
```

The first command stops with the same message, the second prints `web` and `db`. The brackets go directly after the key that holds the list. `.[].name` does not help here: it looks inside the outer object, arrives at the list again and stops with the same error.

### A list inside a list

The output of `aws ec2 describe-instances` is an example. [`Reservations` is a list, and each reservation holds a list of `Instances`](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-instances.html).

```bash
echo '{"Reservations":[{"Instances":[{"InstanceId":"i-1"}]}]}' > ec2.json

# BAD: only the first list is opened
jq '.Reservations[].Instances.InstanceId' ec2.json

# FIXED: one pair of brackets for each list
jq -r '.Reservations[].Instances[].InstanceId' ec2.json
```

The first command prints `Cannot index array with string ("InstanceId")`, the second prints `i-1`. This is where the name in brackets pays off. If it had said `("Instances")`, the missing brackets would belong after `Reservations`.

To try this on your own data, paste the JSON and the filter into the [jq Playground](/jq-playground/). It runs the real jq 1.8.2 in your browser and shows the message from "Cannot" on, so you can add `[]` at one place after the other and watch the result.

## When do you need `.[]`, `map()` or `.[0]`?

All three get you past the error. They differ in what comes out.

| Filter | Result for `in.json` | Use it when |
|---|---|---|
| `.[].name` | `"web"` and `"db"`, two separate results | a shell loop or `grep` reads one line each |
| `map(.name)` | `["web","db"]`, one list | the next step needs valid JSON |
| `.[0].name` | `"web"` | you want only the first element |

[`map(f)` always returns an array](https://jqlang.org/manual/v1.8/#map-map_values) if nothing fails. For a list under a key, write `.items | map(.name)`.

> **Warning:** `.[0]` makes the error go away and ignores every other element without a word. Use it only if you know that there is one element, or want exactly the first.

The same choice decides how you filter. `select` tests the value it is given, so it needs the elements, not the list:

```bash
# BAD: select gets the whole list and stops with the same error
jq -c 'select(.name == "web")' in.json

# FIXED: prints {"name":"web"}
jq -c '.[] | select(.name == "web")' in.json

# FIXED, and still a list: prints [{"name":"web"}]
jq -c 'map(select(.name == "web"))' in.json
```

## How do you see where the list is?

Do not guess. Take the filter, cut it off before the key in the message, and ask for the [`type`](https://jqlang.org/manual/v1.8/#type):

```bash
jq '.items | type' items.json
```

```text
"array"
```

`"array"` means that the brackets are missing at this place. `"object"` means that you can go on with a key. To see one level at once, ask for the type of every value:

```bash
jq -c 'map_values(type)' items.json
```

```text
{"items":"array"}
```

For a large answer that you have never seen before, let jq list the path of every array in it:

```bash
jq -c 'paths(type == "array")' ec2.json
```

```text
["Reservations"]
["Reservations",0,"Instances"]
```

Each line is a place that needs brackets. The `0` is a position in the outer list, so the second line reads `.Reservations[].Instances[]`.

## Two related errors

Both come from the same cause: a step of the filter met another type than it expected.

| Message | The value there is | What to change |
|---|---|---|
| `Cannot index array with string ("name")` | a list | add `[]` before the key |
| `Cannot iterate over null (null)` | null, or the key does not exist | check the key, then decide what an empty answer means |
| `Cannot index string with string ("name")` | text | use the text itself, or turn it into data with `fromjson` |

### Cannot iterate over null

Here the brackets are there, but nothing is behind them. Two files give the same message:

```bash
echo '{"items":null}' > null.json
echo '{}' > empty.json
jq '.items[]' null.json    # Cannot iterate over null (null)
jq '.items[]' empty.json   # Cannot iterate over null (null)
```

jq returns `null` for a key that does not exist, so a typing error in the key looks exactly like an empty field. Check the spelling first. If null is a normal answer, say so in the filter, with [`//`, which takes the right side when the left side is null or false](https://jqlang.org/manual/v1.8/#alternative-operator):

```bash
jq -c '[.items // [] | .[]]' null.json   # []
```

`?` also works: [`.items[]?` gives no error if the value cannot be opened](https://jqlang.org/manual/v1.8/#array-object-value-iterator). It is shorter, but it hides more.

> **Gotcha:** `?` switches the message off, not the fault. `jq '.name?' in.json` prints nothing and exits with code 0, although the names are in the file. In a script that looks like "no results".

### Cannot index string with string

jq is holding text, and you asked the text for a key. There are two usual reasons.

The first is one pair of brackets too many. `.[]` also works on an object, where it [returns all the values](https://jqlang.org/manual/v1.8/#array-object-value-iterator). On a single object like this one, the first value is the text `web`, and text has no `name`:

```bash
echo '{"name":"web","port":80}' > obj.json
jq '.[].name' obj.json    # Cannot index string with string ("name")
jq -r '.name' obj.json    # web
```

The second is JSON inside a string. One document is stored as text in a field of another. The quotes with backslashes give it away:

```bash
echo '{"body":"{\"id\":7}"}' > body.json
jq '.body.id' body.json               # Cannot index string with string ("id")
jq '.body | fromjson | .id' body.json # 7
```

[`fromjson`](https://jqlang.org/manual/v1.8/#convert-to-from-json) turns the text into data. After that, keys work as usual.

## What if it is a list only sometimes?

[The jq manual has an example](https://jqlang.org/manual/v1.8/#destructuring-alternative-operator): an API that wraps its events in a list only if there are several. Test the type instead of hiding the error:

```bash
jq -r 'if type == "array" then .[] else . end | .name' in.json    # web, db
jq -r 'if type == "array" then .[] else . end | .name' obj.json   # web
```

One more source of surprise is the option [`-s`](https://jqlang.org/manual/v1.8/#invoking-jq). It collects all inputs into one list before the filter runs. A filter that worked without `-s` then needs `.[]` or `map()` in front.

## Checklist

1. Read the key in brackets. The list is the value just before that key.
2. Cut the filter off there and add `| type` to confirm it.
3. Add `[]` at that place, one pair for each list on the way.
4. Choose the result: `.[]` for single results, `map()` for a list, `.[0]` for the first only.
5. For null, check the spelling of the key before you use `//` or `?`.
6. In a script, check the exit code of jq, not only its output.

If you keep looking up the same filters, the [jq cheat sheet](/cheatsheets/jq/) has them on one page. And if the JSON comes from a Terraform plan, [this post on forced replacements](/blog/terraform-forces-replacement/) uses a filter that opens one list and looks inside another.

For the error in front of you, paste your JSON into the [jq Playground](/jq-playground/) and add the brackets there. It runs in your browser, and your data is not uploaded. It cannot tell you which field you meant, so read the result before you put the filter into a script.
