---
title: "Por qué tu condición if de GitHub Actions siempre se ejecuta"
description: "¿Tu condición if de GitHub Actions siempre se evalúa como verdadera? Es la trampa del texto literal: todo lo que queda fuera de ${{ }} es una cadena truthy."
pubDate: 2026-06-14
updatedDate: 2027-01-02
tags: ["github-actions", "ci-cd"]
relatedTool:
  name: "Probador de Expresiones y Disparadores de GitHub Actions"
  href: "/github-actions-expression-tester"
lang: es
translationOf: "github-actions-if-condition-always-true"
---
![Condición if de GitHub Actions que siempre se ejecuta como verdadera porque el texto literal fuera de las llaves de la expresión se convierte en una cadena truthy](/blog/github-actions-if-condition-always-true-hero.svg)

Añadiste un `if:` a un paso para que solo se ejecutara en `main`, o solo en un tag, o solo cuando un paso anterior estableciera una salida. Luego hiciste push — y el paso se ejecutó de todos modos. Cada vez. En cada rama. La condición es pura decoración.

Si tu condición `if` de GitHub Actions no funciona — concretamente, si *siempre* se evalúa como verdadera — es casi seguro que has caído en la trampa más común de todo el producto: **poner texto literal donde GitHub espera una expresión.** El runner no lanza ningún error por ello. Convierte silenciosamente tu texto en una cadena no vacía, decide que una cadena no vacía es truthy y ejecuta el paso. Este artículo muestra los patrones incorrectos exactos, las correcciones y las reglas de conversión que hay debajo, para que dejes de adivinar.

## La trampa: el texto literal fuera de `${{ }}` siempre es truthy

En un `if:`, GitHub ya evalúa el valor como una expresión — **no** envuelves todo en `${{ }}`. Pero en el momento en que cualquier texto literal se cuela fuera de las llaves de la expresión, el runner deja de tratar la línea como una condición y empieza a tratarla como una cadena. Una cadena no vacía es truthy. Tu paso siempre se ejecuta.

```yaml
# BAD — the ${{ }} is embedded in a larger string, so the whole if: is a string
- name: Deploy
  if: ${{ github.ref == 'refs/heads/main' }} && success()
  run: ./deploy.sh
```

Eso parece razonable, pero el runner ve: evaluar `${{ ... }}` como `true`, y luego concatenar ` && success()` como **texto literal**. El valor final es la cadena `"true && success()"` — no vacía, por lo tanto truthy. El paso se ejecuta en cada rama.

La solución es escribir **una sola** expresión sin llaves y sin texto suelto:

```yaml
# FIXED — a single bare expression, no ${{ }}, no trailing literal
- name: Deploy
  if: github.ref == 'refs/heads/main' && success()
  run: ./deploy.sh
```

Las comillas alrededor del valor *entero* son inofensivas. YAML las quita antes de que GitHub lea la línea, así que `if: "${{ steps.check.outputs.changed == 'true' }}"` es una sola expresión y funciona. La trampa es el texto **entre las llaves o después de ellas**, nunca las comillas. Cuando copies una línea así en el probador de más abajo, deja fuera las comillas exteriores: ahí no hay ningún parser de YAML que las quite.

Regla práctica: **en un `if:`, escribe una sola expresión sin adornos.** Si usas `${{ }}`, pon la condición entera dentro de un único par. Cuando la condición empieza por `!`, [GitHub pide las llaves, o bien comillas o paréntesis](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#jobsjob_idif), porque `!` es un carácter reservado en YAML.

Pega el primer ejemplo en el [Probador de Expresiones y Disparadores de GitHub Actions](/github-actions-expression-tester/) y mira cómo marca el texto literal antes de que hagas push. El comportamiento está documentado en [actions/runner#1173](https://github.com/actions/runner/issues/1173).

![Una condición if de GitHub Actions que siempre es verdadera porque devuelve una cadena truthy, junto a la expresión booleana corregida](/blog/github-actions-if-condition-always-true-diagram.svg)

## El `success()` implícito se queda cuando añades un `if:`

Aquí va la segunda sorpresa, y es la razón de «mi paso de limpieza se salta cuando falla la compilación».

Cada paso y cada job tiene una **condición `success()` implícita**. Sin ningún `if:`, un paso solo se ejecuta si todo lo anterior tuvo éxito. Por eso los pipelines se detienen en el primer fallo sin que escribas nada.

Añadir un `if:` personalizado **no** lo elimina. [GitHub sigue exigiendo `success()`](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#status-check-functions) a menos que tu condición llame ella misma a una función de estado: `success()`, `always()`, `failure()` o `cancelled()`.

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

Por eso un paso de «limpieza» con una condición normal se salta después de un fallo: la protección sigue ahí hasta que escribes `always()`.

![Ilustración synthwave: un terminal CRT retro cuya condición if se convierte en una cadena truthy, de modo que cada ejecución atraviesa la puerta directa hacia TRUE](/blog/in-content/github-actions-if-condition-always-true.webp)

## `success()` frente a `always()` frente a `failure()` frente a `cancelled()`

Estas cuatro funciones de estado deciden *si el paso tiene en cuenta los resultados anteriores en absoluto*. Confundirlas es la otra mitad de «mi `if` no se comporta».

- **`success()`** — verdadero solo si todos los pasos/jobs anteriores tuvieron éxito. (Este es el valor por defecto implícito.)
- **`failure()`** — verdadero si algún paso anterior falló. Úsalo para notificaciones de fallo.
- **`always()`** — verdadero incondicionalmente; el paso se ejecuta aunque un paso anterior haya fallado *o el workflow se haya cancelado*. Úsalo para la limpieza que siempre debe ocurrir.
- **`cancelled()`** — verdadero solo cuando el workflow fue cancelado.

Para una alerta solo en caso de fallo:

```yaml
# Runs only when something before it failed
- name: Alert
  if: failure()
  run: ./page-oncall.sh
```

## Sorpresas de conversión: `==`, cadenas e insensibilidad a mayúsculas

Incluso con expresiones bien formadas, las reglas de comparación de GitHub hacen tropezar a la gente porque son *parecidas* a JavaScript pero no son JavaScript.

**El `==` de cadenas es insensible a mayúsculas y minúsculas.** Esto pilla a quienes comparan refs de ramas o valores de entrada:

```yaml
# Surprise: both of these are TRUE
${{ 'MAIN' == 'main' }}          # true — case-insensitive
${{ 'Refs/Heads/Main' == github.ref }}  # may be true unexpectedly
```

**Conversión laxa entre tipos.** Cuando los dos lados difieren en tipo, GitHub los convierte hacia un número: los booleanos se convierten en `1`/`0`, y las cadenas se parsean como números (una cadena vacía y `'0'` son `0`; las cadenas no numéricas se convierten en `NaN`, y cualquier comparación con `NaN` es falsa). Así que:

```yaml
${{ true == 1 }}        # true
${{ '' == 0 }}          # true  — empty string coerces to 0
${{ '3.0' == 3 }}       # true
${{ 'abc' == 0 }}       # false — 'abc' is NaN, NaN != anything
```

**`&&` y `||` devuelven operandos, no booleanos.** Igual que en JavaScript, `a && b` devuelve `b` si `a` es truthy, y en caso contrario `a`. Esto es estupendo para valores por defecto (`inputs.name || 'default'`), pero significa que `if: inputs.flag && 'yes'` se evalúa como la cadena `'yes'` — truthy — y no como un booleano limpio.

[Los valores falsy](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#literals) son exactamente estos: `false`, `0`, `-0`, `''` (cadena vacía) y `null`. Todo lo demás es truthy, incluidas las cadenas `'false'` y `'0'`. Ese único hecho causa muchos bugs de «mi entrada booleana siempre es verdadera», porque [`github.event.inputs` guarda todas las entradas como cadenas](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch), mientras que `inputs` conserva un booleano como booleano:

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

## `contains` y `startsWith` no son lo mismo que `==`

Filtrar por prefijo de ref es otro punto donde la función equivocada coincide de más sin avisar:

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

Recuerda que tanto `contains` como `startsWith` hacen comparación de cadenas de forma insensible a mayúsculas, igual que `==`.

## Prueba tu `if:` antes de hacer push

La razón de que estos bugs sean tan persistentes es el ciclo de retroalimentación: tradicionalmente, la única forma de «probar» una condición ha sido hacer commit, push y leer los logs — y luego adivinar, editar y volver a hacer push. Cada conjetura equivocada es una ida y vuelta.

El [Probador de Expresiones y Disparadores de GitHub Actions](/github-actions-expression-tester/) cierra ese ciclo. Pega tu expresión `if:`, define un contexto simulado de `github` / `env` / `steps` / `needs`, y observa el resultado evaluado con las reglas exactas de operadores, conversión e insensibilidad a mayúsculas de GitHub — además de un aviso explícito cuando has dejado texto literal fuera de `${{ }}` y has construido sin querer una condición siempre truthy. Funciona enteramente en tu navegador; nada de tu workflow se sube.

Si alguna vez has publicado un `if:` y has esperado que omitiera el paso, esta es la comprobación que te lo dice antes de que lo haga el runner.

[Prueba el Probador de Expresiones y Disparadores de GitHub Actions →](/github-actions-expression-tester/)
