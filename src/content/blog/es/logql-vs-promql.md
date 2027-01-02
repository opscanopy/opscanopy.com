---
title: "LogQL vs PromQL: la misma consulta en ambos lenguajes"
description: "LogQL toma prestada la forma de PromQL, pero parte de líneas de log, no de métricas. Cómo se alinean ambos lenguajes, dónde se traducen bien y dónde no."
pubDate: 2026-06-05
updatedDate: 2027-01-02
tags: ["logql", "promql", "observability"]
lang: es
translationOf: "logql-vs-promql"
---

![LogQL vs PromQL: la misma consulta en ambos lenguajes, lado a lado](/blog/logql-vs-promql-hero.svg)

Si has escrito consultas de Prometheus, LogQL de Grafana Loki te resultará tranquilizadoramente familiar: `rate(...)`, `sum by (...)`, los vectores de rango `[5m]`, los mismos operadores de comparación. Esa familiaridad es deliberada y resulta genuinamente útil: gran parte de la memoria muscular de PromQL se transfiere directamente. Pero los dos lenguajes parten de materia prima diferente, y en el momento en que lo olvidas, tu traducción se rompe de formas difíciles de detectar. PromQL consulta una base de datos de **métricas**. LogQL consulta **líneas de log** y las convierte en métricas sobre la marcha. Todo lo que se corresponde con limpieza, y todo lo que no, se deriva de esa única diferencia.

## Las dos mitades de LogQL

Cada consulta de LogQL comienza con un **selector de logs** y una **pipeline** opcional — la parte que no tiene equivalente en PromQL porque PromQL nunca toca logs en bruto:

```logql
{app="api", env="prod"} |= "panic" | logfmt | level="error"
```

Eso selecciona el stream `api`/`prod`, conserva las líneas que contienen `panic`, las analiza como logfmt y luego filtra a `level=error`. El resultado sigue siendo un conjunto de líneas de log. Para obtener algo que puedas graficar o sobre lo que alertar — un número a lo largo del tiempo — lo envuelves en una **consulta de métrica**:

```logql
sum by (app) (count_over_time({app="api", env="prod"} |= "panic" | logfmt | level="error" [5m]))
```

Solo la mitad externa de esa expresión se parece a PromQL. La parte interna `{...} |= ... | logfmt | ...` es Loki puro, y es donde realmente recae la mayor parte del esfuerzo de traducción.

![La misma consulta escrita en PromQL y LogQL lado a lado, con las partes equivalentes conectadas mediante flechas](/blog/logql-vs-promql-diagram.svg)

## Dónde se alinean LogQL y PromQL

La capa de agregación es donde los lenguajes convergen, y las correspondencias son prácticamente uno a uno.

Una tasa de contador en PromQL:

```promql
sum by (status) (rate(http_requests_total{job="api"}[5m]))
```

La forma de LogQL que responde la misma pregunta a partir de logs:

```logql
sum by (status) (rate({job="api"} | logfmt [5m]))
```

Los operadores de agregación (`sum`, `avg`, `min`, `max`, `count`, `topk`) y las cláusulas de agrupación `by` / `without` se comportan de forma idéntica. (El `quantile` de PromQL no tiene gemelo en LogQL; usa `quantile_over_time` sobre un valor desempaquetado. La documentación de Loki enumera [los operadores que admite](https://grafana.com/docs/loki/latest/query/metric_queries/#built-in-aggregation-operators).) Los operadores de comparación (`>`, `<`, `==`, `!=`) y la aritmética binaria funcionan de la misma manera, por lo que un umbral de alerta se traslada casi al pie de la letra:

```promql
# PromQL: more than 10 errors/sec
sum(rate(http_requests_total{status=~"5.."}[5m])) > 10
```

```logql
# LogQL: more than 10 error lines/sec
sum(rate({job="api"} | logfmt | status=~"5.." [5m])) > 10
```

La familia `_over_time` de Loki también refleja las funciones de rango de Prometheus allí donde el concepto sobrevive: `count_over_time`, `rate`, `bytes_rate`, `avg_over_time`, `max_over_time`, `quantile_over_time`. Si has usado `avg_over_time(metric[5m])` en PromQL, la forma desempaquetada de LogQL se lee igual una vez que has extraído un valor numérico sobre el que operar.

## Dónde divergen — y por qué un traslado literal falla

Las trampas se concentran en torno a la mitad de LogQL que PromQL no tiene.

**`rate` significa dos cosas diferentes.** En PromQL, `rate(counter[5m])` tiene en cuenta los reinicios del contador — está diseñado para series monótonamente crecientes. En LogQL, `rate({...}[5m])` es el **conteo de líneas** por segundo, sin semántica de reinicio, porque las líneas de log no se reinician. La palabra clave coincide; el significado no. Si recurres a `increase()` esperando el comportamiento de contador de PromQL, simplemente no hay nada que incrementar. Si una línea de log lleva el valor de un contador, [`rate_counter`](https://grafana.com/docs/loki/latest/query/metric_queries/#unwrapped-range-aggregations) sobre `| unwrap` es la excepción.

**Debes extraer un valor antes de poder hacer cálculos sobre él.** Las muestras de PromQL ya son números. Las líneas de Loki son texto, así que cualquier agregación sobre un *valor* (latencia, bytes, un campo numérico) necesita un parser más `unwrap`:

```logql
quantile_over_time(0.99, {job="api"} | logfmt | unwrap duration_seconds [5m]) by (route)
```

No hay contraparte en PromQL para `| logfmt`, `| json`, `| pattern` o `| unwrap` — existen precisamente porque la entrada no está estructurada. Traducir *desde* PromQL significa inventar este paso de extracción; traducir *hacia* PromQL significa eliminarlo y asumir que ya existe una métrica.

**La sintaxis de los selectores se solapa, pero no es intercambiable.** Ambos usan `{label="value"}` con `=`, `!=`, `=~`, `!~`. Pero un selector de PromQL nombra una métrica y coincide con etiquetas de series; un selector de stream de Loki nombra streams de logs y *debe* coincidir con al menos una etiqueta de stream indexada. Un filtro de línea como `|= "text"` no tiene ningún análogo en PromQL — lo más cerca que llega PromQL es coincidir con el valor de una etiqueta, nunca con texto libre dentro de una muestra.

**Los campos de alta cardinalidad se comportan de manera diferente.** En PromQL, agrupar por una etiqueta de alta cardinalidad suele ser un indicio de mal diseño de métricas. En LogQL, las etiquetas de pipeline extraídas (de `logfmt`/`json`) se calculan en tiempo de consulta y no están indexadas, así que `by (user_id)` es viable de una forma en que rara vez lo es en Prometheus — con un coste real en el rendimiento de la consulta, pero sin la explosión de almacenamiento. El modelo mental de lo que es "caro" no se transfiere.

## PromQL frente a LogQL: diferencias de sintaxis lado a lado

Las divergencias anteriores son más fáciles de recordar como tabla de consulta. A la izquierda, la construcción de PromQL. A la derecha, la forma de LogQL más cercana, o el motivo por el que no existe.

```text
# PromQL                                  # LogQL
http_requests_total{job="api"}            {job="api"}                       (a stream, not a metric)
(no free-text match)                      {job="api"} |= "timeout"          (also != |~ !~)
(samples are already parsed)              {job="api"} | json                (also logfmt, pattern, regexp)
rate(http_requests_total[5m])             rate({job="api"}[5m])             (lines/sec, no counter resets)
increase(http_requests_total[5m])         count_over_time({job="api"}[5m])  (lines in the window)
avg_over_time(latency_seconds[5m])        avg_over_time({job="api"} | logfmt | unwrap latency_seconds [5m])
(no byte functions)                       bytes_rate({job="api"}[5m])       (log volume)
histogram_quantile(0.99, ...)             quantile_over_time(0.99, ... | unwrap ... [5m])
rate(x[5m] offset 1h)                     rate({job="api"}[5m] offset 1h)
label_replace(...)                        label_replace(...)  or  | label_format
```

Dos reglas de posición causan la mayoría de los errores de sintaxis en el primer intento al convertir LogQL a PromQL o al revés. En LogQL, el rango `[5m]` va después de todo el pipeline, justo antes del paréntesis de cierre de la función de rango, nunca inmediatamente después del selector cuando le sigue un pipeline. Y un `quantile_over_time` sobre valores extraídos con `unwrap` calcula el cuantil a partir de los valores brutos de la ventana, no de buckets preagregados, así que no coincidirá exactamente con un resultado de `histogram_quantile`, aunque ambos describan las mismas peticiones.

## Una lista de verificación práctica para la traducción

Cuando muevas una consulta entre los dos lenguajes, recorre estos pasos en orden:

1. **Identifica la capa de métricas.** Reduce la consulta de PromQL a su agregación (`sum by (...) (rate(...))`); esa parte se traslada casi tal cual.
2. **Reconstruye la entrada.** En LogQL, reemplaza el nombre de la métrica por un selector `{stream}` más los filtros de línea y el parser (`| logfmt`, `| json`) necesarios para llegar a los mismos datos.
3. **Añade `unwrap` para cálculos sobre valores.** Cualquier promedio, cuantil o suma sobre un número — no un conteo de líneas — necesita un campo extraído y desempaquetado.
4. **Revisa de nuevo la semántica de `rate`.** Decide si te refieres al conteo de líneas por segundo (Loki) o a la tasa de contador (Prometheus). No son el mismo número.
5. **Acepta que algunas cosas no se corresponderán.** `histogram_quantile` sobre histogramas nativos de Prometheus, el `resets()` de contadores y las series respaldadas por reglas de grabación no tienen una forma limpia en LogQL — y los filtros de línea de texto libre no tienen forma en PromQL.

Un fallo que ninguna traducción arregla: si el dashboard en el que pegas la consulta viene de una exportación, sus paneles pueden seguir apuntando a un placeholder como `${DS_LOKI}` en lugar de a un datasource real, y entonces todos los paneles muestran [`Datasource ${DS_LOKI} was not found`](/es/blog/grafana-datasource-was-not-found/), diga lo que diga la consulta.

## Tradúcela sin conjeturas

Mantener ambos dialectos en la cabeza a la vez es exactamente el tipo de cambio de contexto que produce errores silenciosos — un `rate` que significa lo que no debe, un `unwrap` que falta, un selector que compila pero no coincide con nada. El **LogQL ↔ PromQL Helper** hace la parte mecánica por ti: pega una consulta en cualquiera de los dos lenguajes y obtén el equivalente más cercano en el otro, además de notas explícitas sobre qué se correspondió con limpieza y qué no se pudo. De LogQL a PromQL, por ejemplo, convierte `count_over_time` en `increase()` y dice por qué: PromQL también tiene un `count_over_time`, pero ese cuenta scrapes, no eventos. Lo que no puede traducir, como una consulta `topk(5, …)` o `rate_counter`, lo rechaza con un error en lugar de adivinar. Se ejecuta enteramente en tu navegador — tus consultas nunca salen del dispositivo — para que puedas verificar la coherencia de una traducción antes de que llegue a un dashboard o a una regla de alerta.

[Abrir el LogQL ↔ PromQL Helper →](/logql-promql-helper/)
