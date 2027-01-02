---
title: "jq: Cannot index array with string, y cómo solucionarlo"
description: "jq dice Cannot index array with string cuando un filtro trata una lista como objeto. Cómo hallar la lista, cuándo usar .[] o map() y dos errores parecidos."
pubDate: 2026-12-30
tags: ["debugging", "developer-experience"]
lang: es
translationOf: "jq-cannot-index-array-with-string"
relatedTool:
  name: "jq Playground"
  href: "/jq-playground"
---

![Un filtro de jq choca con una lista y se detiene en una cruz; debajo, el mismo filtro con corchetes delante se ramifica y llega a cada objeto de la lista](/blog/jq-cannot-index-array-with-string-hero.svg)
<!-- keywords: primary: jq cannot index array with string | secondaries: jq cannot iterate over null, jq cannot index string with string, jq error at stdin | source: search suggestions and Stack Overflow views, docs/research/2027-01/keywords.md section A (2027-01-01) -->
<!-- insight: the three errors share one cause, a filter step that meets another type than it expects; the key in brackets names the step that failed, and the list is the value just before it | serp-checked: 2027-01-01 -->

Quieres sacar los nombres de un pequeño archivo JSON. Los nombres están ahí mismo, así que pides `.name`:

```bash
echo '[{"name":"web"},{"name":"db"}]' > in.json
jq '.name' in.json
```

```text
jq: error (at in.json:1): Cannot index array with string ("name")
```

En español: no se puede buscar en un array con un string. Tu JSON está bien y jq lo ha leído entero. El filtro apunta un nivel demasiado arriba: `.name` le pide una clave a un objeto, y en ese punto jq tenía una lista. Una lista no tiene claves, solo posiciones.

> **TL;DR**
>
> - `Cannot index array with string ("name")` significa: el valor que está justo antes de `.name` es una lista, no un objeto.
> - Pon `[]` donde está la lista. `.name` pasa a ser `.[].name`, y `.items.name` pasa a ser `.items[].name`.
> - Usa `.[]` para obtener un resultado por elemento, `map(...)` para recibir otra vez una lista y `.[0]` solo para el primer elemento.
> - ¿No sabes dónde está la lista? Corta el filtro antes de la clave del mensaje y añade `| type`.

## ¿Qué significa "Cannot index array with string"?

"Index" es la palabra de jq para buscar algo dentro de un valor. [`.name` busca una clave en un objeto](https://jqlang.org/manual/v1.8/#object-identifier-index), y [`.[0]` busca una posición en un array](https://jqlang.org/manual/v1.8/#array-index). El mensaje dice que se han mezclado las dos cosas: el valor es un array y lo has consultado con un string.

Hay dos detalles de la línea que te ayudan:

- **El nombre entre paréntesis es la clave que falló.** Con `("name")`, mira la parte del filtro que está justo antes de `.name`. Esa parte devuelve la lista.
- **Lo que sigue a "at" no es el lugar del fallo.** `in.json:1` dice qué entrada estaba leyendo jq y cuántas líneas de ella había leído. En una tubería dice `<stdin>`, y si la entrada no termina con un salto de línea dice `0`.

Todo lo que hay en esta página se ejecutó con jq 1.8.2. Las versiones anteriores 1.5, 1.6 y 1.7.1 imprimen el mismo mensaje sin los paréntesis: `Cannot index array with string "name"`.

El error va a la salida de error estándar, la salida estándar queda vacía y jq termina con el código 5. Por eso, un script que solo mira la salida no ve nada en absoluto.

> **Consejo:** Los comandos están escritos para una shell de Unix. En Windows, ejecútalos en Git Bash. Windows PowerShell 5.1 quita las comillas dobles interiores, así que `select(.name == "web")` se detiene con `web/0 is not defined`, y `cmd` no acepta las comillas simples.

## ¿Cómo se soluciona?

Averigua cuál de estas tres formas tienes. La solución es siempre la misma: entra en la lista con [`.[]`](https://jqlang.org/manual/v1.8/#array-object-value-iterator), que devuelve todos los elementos, uno tras otro.

### Todo el documento es una lista

Es el ejemplo del principio. El archivo empieza por `[`.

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

`docker inspect` es una forma habitual de toparse con este caso. [Devuelve un array JSON](https://docs.docker.com/reference/cli/docker/inspect/) incluso cuando nombras un solo contenedor, así que el filtro empieza por `.[0]` o `.[]`. El [día 30 de nuestro curso de DevOps](/mission-90/day/30/) recorre ese caso.

### La lista está debajo de una clave

Muchas API envuelven la lista en un objeto. Una lista de Kubernetes, por ejemplo, [guarda sus objetos en `items`](https://kubernetes.io/docs/reference/using-api/api-concepts/).

```bash
echo '{"items":[{"name":"web"},{"name":"db"}]}' > items.json

# BAD: .items is the list, and .name asks the list
jq '.items.name' items.json

# FIXED
jq -r '.items[].name' items.json
```

El primer comando se detiene con el mismo mensaje; el segundo imprime `web` y `db`. Los corchetes van justo después de la clave que contiene la lista. `.[].name` no sirve aquí: mira dentro del objeto exterior, vuelve a llegar a la lista y se detiene con el mismo error.

### Una lista dentro de otra lista

La salida de `aws ec2 describe-instances` es un ejemplo. [`Reservations` es una lista, y cada reserva contiene una lista de `Instances`](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-instances.html).

```bash
echo '{"Reservations":[{"Instances":[{"InstanceId":"i-1"}]}]}' > ec2.json

# BAD: only the first list is opened
jq '.Reservations[].Instances.InstanceId' ec2.json

# FIXED: one pair of brackets for each list
jq -r '.Reservations[].Instances[].InstanceId' ec2.json
```

El primer comando imprime `Cannot index array with string ("InstanceId")`; el segundo, `i-1`. Aquí es donde el nombre entre paréntesis resulta útil. Si hubiera dicho `("Instances")`, los corchetes que faltan irían después de `Reservations`.

Para probarlo con tus propios datos, pega el JSON y el filtro en el [jq playground](/es/jq-playground/). Ejecuta el jq 1.8.2 real en tu navegador y muestra el mensaje a partir de "Cannot", así que puedes añadir `[]` en un sitio tras otro y observar el resultado.

## ¿Cuándo necesitas `.[]`, `map()` o `.[0]`?

Los tres te libran del error. Se diferencian en lo que sale.

| Filtro | Resultado con `in.json` | Úsalo cuando |
|---|---|---|
| `.[].name` | `"web"` y `"db"`, dos resultados separados | un bucle de shell o `grep` lee uno por línea |
| `map(.name)` | `["web","db"]`, una lista | el paso siguiente necesita JSON válido |
| `.[0].name` | `"web"` | solo quieres el primer elemento |

[`map(f)` siempre devuelve un array](https://jqlang.org/manual/v1.8/#map-map_values) si nada falla. Para una lista que está debajo de una clave, escribe `.items | map(.name)`.

> **Cuidado:** `.[0]` hace desaparecer el error e ignora todos los demás elementos sin decir nada. Úsalo solo si sabes que hay un único elemento, o si quieres exactamente el primero.

La misma elección decide cómo filtras. `select` comprueba el valor que recibe, así que necesita los elementos, no la lista:

```bash
# BAD: select gets the whole list and stops with the same error
jq -c 'select(.name == "web")' in.json

# FIXED: prints {"name":"web"}
jq -c '.[] | select(.name == "web")' in.json

# FIXED, and still a list: prints [{"name":"web"}]
jq -c 'map(select(.name == "web"))' in.json
```

## ¿Cómo ves dónde está la lista?

No adivines. Toma el filtro, córtalo antes de la clave del mensaje y pregunta por el [`type`](https://jqlang.org/manual/v1.8/#type):

```bash
jq '.items | type' items.json
```

```text
"array"
```

`"array"` significa que en ese punto faltan los corchetes. `"object"` significa que puedes seguir con una clave. Para ver un nivel de una vez, pide el tipo de todos los valores:

```bash
jq -c 'map_values(type)' items.json
```

```text
{"items":"array"}
```

Con una respuesta grande que nunca has visto, deja que jq enumere la ruta de todos los arrays que contiene:

```bash
jq -c 'paths(type == "array")' ec2.json
```

```text
["Reservations"]
["Reservations",0,"Instances"]
```

Cada línea es un lugar que necesita corchetes. El `0` es una posición en la lista exterior, así que la segunda línea se lee `.Reservations[].Instances[]`.

## Dos errores parecidos

Los dos tienen la misma causa: un paso del filtro encontró un tipo distinto del que esperaba.

| Mensaje | El valor que hay ahí | Qué cambiar |
|---|---|---|
| `Cannot index array with string ("name")` | una lista | añade `[]` antes de la clave |
| `Cannot iterate over null (null)` | null, o la clave no existe | revisa la clave y después decide qué significa una respuesta vacía |
| `Cannot index string with string ("name")` | texto | usa el propio texto, o conviértelo en datos con `fromjson` |

### Cannot iterate over null

El mensaje dice que no se puede recorrer null. Aquí los corchetes están, pero detrás no hay nada. Dos archivos dan el mismo mensaje:

```bash
echo '{"items":null}' > null.json
echo '{}' > empty.json
jq '.items[]' null.json    # Cannot iterate over null (null)
jq '.items[]' empty.json   # Cannot iterate over null (null)
```

jq devuelve `null` para una clave que no existe, así que una errata en la clave tiene exactamente el mismo aspecto que un campo vacío. Revisa primero la ortografía. Si null es una respuesta normal, dilo en el filtro con [`//`, que toma el lado derecho cuando el izquierdo es null o false](https://jqlang.org/manual/v1.8/#alternative-operator):

```bash
jq -c '[.items // [] | .[]]' null.json   # []
```

`?` también funciona: [`.items[]?` no da ningún error si el valor no se puede abrir](https://jqlang.org/manual/v1.8/#array-object-value-iterator). Es más corto, pero oculta más.

> **Cuidado:** `?` apaga el mensaje, no el fallo. `jq '.name?' in.json` no imprime nada y termina con el código 0, aunque los nombres están en el archivo. En un script, eso parece "sin resultados".

### Cannot index string with string

Aquí jq tiene un texto y tú le has pedido una clave a ese texto. Hay dos motivos habituales.

El primero es un par de corchetes de más. `.[]` también funciona con un objeto, y entonces [devuelve todos los valores](https://jqlang.org/manual/v1.8/#array-object-value-iterator). En un objeto suelto como este, el primer valor es el texto `web`, y un texto no tiene `name`:

```bash
echo '{"name":"web","port":80}' > obj.json
jq '.[].name' obj.json    # Cannot index string with string ("name")
jq -r '.name' obj.json    # web
```

El segundo es JSON dentro de un string: un documento guardado como texto en un campo de otro. Las comillas con barras invertidas lo delatan:

```bash
echo '{"body":"{\"id\":7}"}' > body.json
jq '.body.id' body.json               # Cannot index string with string ("id")
jq '.body | fromjson | .id' body.json # 7
```

[`fromjson`](https://jqlang.org/manual/v1.8/#convert-to-from-json) convierte el texto en datos. A partir de ahí, las claves funcionan como siempre.

## ¿Y si solo es una lista a veces?

[El manual de jq tiene un ejemplo](https://jqlang.org/manual/v1.8/#destructuring-alternative-operator): una API que envuelve sus eventos en una lista solo cuando hay varios. Comprueba el tipo en lugar de ocultar el error:

```bash
jq -r 'if type == "array" then .[] else . end | .name' in.json    # web, db
jq -r 'if type == "array" then .[] else . end | .name' obj.json   # web
```

Otra fuente de sorpresas es la opción [`-s`](https://jqlang.org/manual/v1.8/#invoking-jq). Reúne todas las entradas en una sola lista antes de que se ejecute el filtro. Un filtro que funcionaba sin `-s` necesita entonces `.[]` o `map()` delante.

## Lista de comprobación

1. Lee la clave entre paréntesis. La lista es el valor que está justo antes de esa clave.
2. Corta ahí el filtro y añade `| type` para confirmarlo.
3. Añade `[]` en ese punto, un par por cada lista del camino.
4. Elige el resultado: `.[]` para resultados sueltos, `map()` para una lista, `.[0]` solo para el primero.
5. Con null, revisa la ortografía de la clave antes de usar `//` o `?`.
6. En un script, comprueba el código de salida de jq, no solo su salida.

Si siempre acabas buscando los mismos filtros, la [chuleta de jq](/cheatsheets/jq/) (en inglés) los reúne en una página. Y si el JSON viene de un plan de Terraform, [este post sobre los reemplazos forzados](/es/blog/terraform-forces-replacement/) usa un filtro que abre una lista y mira dentro de otra.

Para el error que tienes delante, pega tu JSON en el [jq playground](/es/jq-playground/) y añade ahí los corchetes. Se ejecuta en tu navegador y tus datos no se suben a ningún sitio. No puede decirte qué campo querías, así que lee el resultado antes de llevar el filtro a un script.
