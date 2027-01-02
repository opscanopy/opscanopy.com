---
title: "jq : corriger l'erreur Cannot index array with string"
description: "jq affiche Cannot index array with string quand un filtre prend un tableau pour un objet. Trouver le tableau, choisir .[] ou map(), et deux erreurs voisines."
pubDate: 2026-12-30
tags: ["debugging", "developer-experience"]
lang: fr
translationOf: "jq-cannot-index-array-with-string"
relatedTool:
  name: "jq Playground"
  href: "/jq-playground"
---

![Un filtre jq bute sur un tableau et s'arrête devant une croix ; en dessous, le même filtre précédé de crochets se ramifie et atteint chaque objet du tableau](/blog/jq-cannot-index-array-with-string-hero.svg)
<!-- keywords: primary: jq cannot index array with string | secondaries: jq cannot iterate over null, jq cannot index string with string, jq error at stdin | source: search suggestions and Stack Overflow views, docs/research/2027-01/keywords.md section A (2027-01-01) -->
<!-- insight: the three errors share one cause, a filter step that meets another type than it expects; the key in brackets names the step that failed, and the list is the value just before it | serp-checked: 2027-01-01 -->

Vous voulez extraire les noms d'un petit fichier JSON. Ils sont là, sous vos yeux, alors vous demandez `.name` :

```bash
echo '[{"name":"web"},{"name":"db"}]' > in.json
jq '.name' in.json
```

```text
jq: error (at in.json:1): Cannot index array with string ("name")
```

En français : impossible de chercher dans un tableau avec une chaîne. Votre JSON est correct, et jq l'a lu en entier. C'est le filtre qui vise un niveau trop haut : `.name` demande une clé à un objet, or à cet endroit jq tenait un tableau. Un tableau n'a pas de clés, seulement des positions.

> **TL;DR**
>
> - `Cannot index array with string ("name")` signifie : la valeur juste avant `.name` est un tableau, pas un objet.
> - Mettez `[]` là où se trouve le tableau. `.name` devient `.[].name`, et `.items.name` devient `.items[].name`.
> - Utilisez `.[]` pour obtenir un résultat par élément, `map(...)` pour récupérer un tableau, et `.[0]` pour le premier élément seulement.
> - Vous ne savez pas où est le tableau ? Coupez le filtre avant la clé citée dans le message et ajoutez `| type`.

## Que signifie « Cannot index array with string » ?

« Index » est le mot de jq pour dire qu'il va chercher quelque chose dans une valeur. [`.name` cherche une clé dans un objet](https://jqlang.org/manual/v1.8/#object-identifier-index), et [`.[0]` cherche une position dans un tableau](https://jqlang.org/manual/v1.8/#array-index). Le message dit que les deux ont été mélangés : la valeur est un tableau (array), et vous y avez cherché avec une chaîne (string).

Deux détails de cette ligne vous aident :

- **Le nom entre parenthèses est la clé qui a échoué.** Avec `("name")`, regardez la partie de votre filtre placée juste avant `.name`. C'est elle qui renvoie le tableau.
- **Ce qui suit « at » n'est pas l'endroit de la faute.** `in.json:1` indique quelle entrée jq lisait et combien de lignes il en avait lues. Dans un pipe, vous lirez `<stdin>`, et sans saut de ligne à la fin de l'entrée, le nombre est `0`.

Tout ce qui figure sur cette page a été exécuté avec jq 1.8.2. Les versions plus anciennes 1.5, 1.6 et 1.7.1 affichent le même message sans les parenthèses : `Cannot index array with string "name"`.

L'erreur part sur la sortie d'erreur, la sortie standard reste vide, et jq se termine avec le code 5. Un script qui ne regarde que la sortie ne voit donc rien du tout.

> **Astuce :** les commandes sont écrites pour un shell Unix. Sous Windows, lancez-les dans Git Bash. Windows PowerShell 5.1 supprime les guillemets doubles intérieurs, si bien que `select(.name == "web")` s'arrête avec `web/0 is not defined`, et `cmd` n'accepte pas les guillemets simples.

## Comment la corriger ?

Déterminez laquelle des trois formes vous avez. La réparation est la même à chaque fois : entrer dans le tableau avec [`.[]`](https://jqlang.org/manual/v1.8/#array-object-value-iterator), qui renvoie tous les éléments, l'un après l'autre.

### Le document entier est un tableau

C'est l'exemple du début. Le fichier commence par `[`.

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

`docker inspect` est une façon courante de rencontrer cette forme. La commande [renvoie un tableau JSON](https://docs.docker.com/reference/cli/docker/inspect/), même quand vous ne nommez qu'un seul conteneur ; le filtre commence donc par `.[0]` ou `.[]`. [Le jour 30 de notre cours DevOps](/mission-90/day/30/) (en anglais) traite ce cas.

### Le tableau se trouve sous une clé

Beaucoup d'API emballent le tableau dans un objet. Une liste Kubernetes, par exemple, [range ses objets sous `items`](https://kubernetes.io/docs/reference/using-api/api-concepts/).

```bash
echo '{"items":[{"name":"web"},{"name":"db"}]}' > items.json

# BAD: .items is the list, and .name asks the list
jq '.items.name' items.json

# FIXED
jq -r '.items[].name' items.json
```

La première commande s'arrête avec le même message, la seconde affiche `web` et `db`. Les crochets se placent juste après la clé qui contient le tableau. `.[].name` n'aide pas ici : ce filtre entre dans l'objet extérieur, retombe sur le tableau et s'arrête avec la même erreur.

### Un tableau dans un tableau

La sortie de `aws ec2 describe-instances` en est un exemple. [`Reservations` est un tableau, et chaque réservation contient un tableau `Instances`](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-instances.html).

```bash
echo '{"Reservations":[{"Instances":[{"InstanceId":"i-1"}]}]}' > ec2.json

# BAD: only the first list is opened
jq '.Reservations[].Instances.InstanceId' ec2.json

# FIXED: one pair of brackets for each list
jq -r '.Reservations[].Instances[].InstanceId' ec2.json
```

La première commande affiche `Cannot index array with string ("InstanceId")`, la seconde `i-1`. C'est ici que le nom entre parenthèses devient précieux. S'il avait indiqué `("Instances")`, les crochets manquants iraient après `Reservations`.

Pour essayer sur vos propres données, collez le JSON et le filtre dans le [jq Playground](/fr/jq-playground/). Il exécute le vrai jq 1.8.2 dans votre navigateur et affiche le message à partir de « Cannot » ; vous pouvez ainsi ajouter `[]` à un endroit après l'autre et observer le résultat.

## Quand faut-il `.[]`, `map()` ou `.[0]` ?

Les trois vous débarrassent de l'erreur. Ce qui change, c'est ce qui en sort.

| Filtre | Résultat pour `in.json` | À utiliser quand |
|---|---|---|
| `.[].name` | `"web"` et `"db"`, deux résultats séparés | une boucle shell ou `grep` lit une ligne à la fois |
| `map(.name)` | `["web","db"]`, un seul tableau | l'étape suivante a besoin d'un JSON valide |
| `.[0].name` | `"web"` | vous ne voulez que le premier élément |

[`map(f)` renvoie toujours un tableau](https://jqlang.org/manual/v1.8/#map-map_values) si rien n'échoue. Pour un tableau placé sous une clé, écrivez `.items | map(.name)`.

> **Attention :** `.[0]` fait disparaître l'erreur et ignore tous les autres éléments sans un mot. Ne l'utilisez que si vous savez qu'il n'y a qu'un élément, ou si vous voulez précisément le premier.

Le même choix détermine votre façon de filtrer. `select` teste la valeur qu'on lui donne ; il lui faut donc les éléments, pas le tableau :

```bash
# BAD: select gets the whole list and stops with the same error
jq -c 'select(.name == "web")' in.json

# FIXED: prints {"name":"web"}
jq -c '.[] | select(.name == "web")' in.json

# FIXED, and still a list: prints [{"name":"web"}]
jq -c 'map(select(.name == "web"))' in.json
```

## Comment voir où se trouve le tableau ?

Ne devinez pas. Prenez le filtre, coupez-le avant la clé citée dans le message et demandez le [`type`](https://jqlang.org/manual/v1.8/#type) :

```bash
jq '.items | type' items.json
```

```text
"array"
```

`"array"` signifie que les crochets manquent à cet endroit. `"object"` signifie que vous pouvez continuer avec une clé. Pour voir tout un niveau d'un coup, demandez le type de chaque valeur :

```bash
jq -c 'map_values(type)' items.json
```

```text
{"items":"array"}
```

Face à une grosse réponse que vous n'avez jamais vue, laissez jq lister le chemin de chaque tableau qu'elle contient :

```bash
jq -c 'paths(type == "array")' ec2.json
```

```text
["Reservations"]
["Reservations",0,"Instances"]
```

Chaque ligne est un endroit qui a besoin de crochets. Le `0` est une position dans le tableau extérieur ; la deuxième ligne se lit donc `.Reservations[].Instances[]`.

## Deux erreurs voisines

Elles ont la même cause : une étape du filtre a rencontré un autre type que celui qu'elle attendait.

| Message | La valeur à cet endroit | Ce qu'il faut changer |
|---|---|---|
| `Cannot index array with string ("name")` | un tableau | ajouter `[]` avant la clé |
| `Cannot iterate over null (null)` | null, ou la clé n'existe pas | vérifier la clé, puis décider ce que signifie une réponse vide |
| `Cannot index string with string ("name")` | du texte | utiliser le texte lui-même, ou le transformer en données avec `fromjson` |

### Cannot iterate over null

« Impossible de parcourir null » : ici, les crochets sont bien là, mais il n'y a rien derrière. Deux fichiers donnent le même message :

```bash
echo '{"items":null}' > null.json
echo '{}' > empty.json
jq '.items[]' null.json    # Cannot iterate over null (null)
jq '.items[]' empty.json   # Cannot iterate over null (null)
```

jq renvoie `null` pour une clé qui n'existe pas ; une faute de frappe dans la clé ressemble donc exactement à un champ vide. Vérifiez d'abord l'orthographe. Si null est une réponse normale, dites-le dans le filtre, avec [`//`, qui prend la partie droite quand la partie gauche vaut null ou false](https://jqlang.org/manual/v1.8/#alternative-operator) :

```bash
jq -c '[.items // [] | .[]]' null.json   # []
```

`?` fonctionne aussi : [`.items[]?` ne signale aucune erreur si la valeur ne peut pas être ouverte](https://jqlang.org/manual/v1.8/#array-object-value-iterator). C'est plus court, mais cela cache davantage.

> **Piège :** `?` coupe le message, pas la faute. `jq '.name?' in.json` n'affiche rien et se termine avec le code 0, alors que les noms sont bien dans le fichier. Dans un script, cela ressemble à « aucun résultat ».

### Cannot index string with string

« Impossible de chercher dans une chaîne avec une chaîne » : jq tient du texte, et vous avez demandé une clé à ce texte. Il y a deux raisons habituelles.

La première est une paire de crochets en trop. `.[]` fonctionne aussi sur un objet, dont il [renvoie toutes les valeurs](https://jqlang.org/manual/v1.8/#array-object-value-iterator). Sur un objet seul comme celui-ci, la première valeur est le texte `web`, et un texte n'a pas de `name` :

```bash
echo '{"name":"web","port":80}' > obj.json
jq '.[].name' obj.json    # Cannot index string with string ("name")
jq -r '.name' obj.json    # web
```

La seconde est du JSON à l'intérieur d'une chaîne. Un document est stocké comme texte dans un champ d'un autre. Les guillemets précédés de barres obliques inverses le trahissent :

```bash
echo '{"body":"{\"id\":7}"}' > body.json
jq '.body.id' body.json               # Cannot index string with string ("id")
jq '.body | fromjson | .id' body.json # 7
```

[`fromjson`](https://jqlang.org/manual/v1.8/#convert-to-from-json) transforme le texte en données. Ensuite, les clés fonctionnent comme d'habitude.

## Et si ce n'est un tableau que de temps en temps ?

[Le manuel de jq donne un exemple](https://jqlang.org/manual/v1.8/#destructuring-alternative-operator) : une API qui ne met ses événements dans un tableau que s'il y en a plusieurs. Testez le type au lieu de cacher l'erreur :

```bash
jq -r 'if type == "array" then .[] else . end | .name' in.json    # web, db
jq -r 'if type == "array" then .[] else . end | .name' obj.json   # web
```

Une autre source de surprise est l'option [`-s`](https://jqlang.org/manual/v1.8/#invoking-jq). Elle rassemble toutes les entrées dans un seul tableau avant d'exécuter le filtre. Un filtre qui fonctionnait sans `-s` a alors besoin de `.[]` ou de `map()` en tête.

## Liste de contrôle

1. Lisez la clé entre parenthèses. Le tableau est la valeur juste avant cette clé.
2. Coupez le filtre à cet endroit et ajoutez `| type` pour le confirmer.
3. Ajoutez `[]` à cet endroit, une paire pour chaque tableau traversé.
4. Choisissez le résultat : `.[]` pour des résultats séparés, `map()` pour un tableau, `.[0]` pour le premier seulement.
5. Pour null, vérifiez l'orthographe de la clé avant d'utiliser `//` ou `?`.
6. Dans un script, vérifiez le code de sortie de jq, pas seulement sa sortie.

Si vous cherchez toujours les mêmes filtres, l'[aide-mémoire jq](/cheatsheets/jq/) (en anglais) les réunit sur une page. Et si le JSON vient d'un plan Terraform, [cet article sur les remplacements forcés](/fr/blog/terraform-forces-replacement/) utilise un filtre qui ouvre un tableau et regarde dans un autre.

Pour l'erreur que vous avez devant vous, collez votre JSON dans le [jq Playground](/fr/jq-playground/) et ajoutez-y les crochets. Il fonctionne dans votre navigateur, et vos données ne sont pas envoyées. Il ne peut pas deviner quel champ vous vouliez : lisez donc le résultat avant de mettre le filtre dans un script.
