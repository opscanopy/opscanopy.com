---
title: "Por que a sua condição \"if\" do GitHub Actions sempre roda"
description: "Sua condição if do GitHub Actions sempre roda como verdadeira? É a armadilha do texto literal: qualquer texto fora de ${{ }} vira uma string truthy."
pubDate: 2026-06-14
updatedDate: 2027-01-02
tags: ["github-actions", "ci-cd"]
relatedTool:
  name: "Testador de Expressões e Gatilhos do GitHub Actions"
  href: "/github-actions-expression-tester"
lang: pt-br
translationOf: "github-actions-if-condition-always-true"
---
![Condição if do GitHub Actions que sempre roda como verdadeira porque o texto literal fora das chaves da expressão é convertido em uma string truthy](/blog/github-actions-if-condition-always-true-hero.svg)

Você adicionou um `if:` a um passo para que ele rodasse apenas na `main`, ou apenas em uma tag, ou apenas quando um passo anterior definisse uma saída. Então você fez o push — e o passo rodou mesmo assim. Toda vez. Em toda branch. A condição é apenas decoração.

Se a sua condição `if` do GitHub Actions não está funcionando — especificamente, se ela *sempre* é avaliada como verdadeira — você quase certamente caiu na armadilha mais comum de todo o produto: **colocar texto literal onde o GitHub espera uma expressão.** O runner não gera erro por isso. Ele silenciosamente converte o seu texto em uma string não vazia, decide que uma string não vazia é truthy e roda o passo. Este post mostra os padrões ruins exatos, as correções e as regras de conversão por trás de tudo isso, para que você pare de adivinhar.

## A armadilha: texto literal fora de `${{ }}` é sempre truthy

Em um `if:`, o GitHub já avalia o valor como uma expressão — você **não** envolve a coisa toda em `${{ }}`. Mas no momento em que qualquer texto literal escapa para fora das chaves da expressão, o runner para de tratar a linha como uma condição e passa a tratá-la como uma string. Uma string não vazia é truthy. O seu passo sempre roda.

```yaml
# BAD — the ${{ }} is embedded in a larger string, so the whole if: is a string
- name: Deploy
  if: ${{ github.ref == 'refs/heads/main' }} && success()
  run: ./deploy.sh
```

Isso parece razoável, mas o runner vê: avalie `${{ ... }}` como `true`, depois concatene ` && success()` como **texto literal**. O valor final é a string `"true && success()"` — não vazia, portanto truthy. O passo roda em toda branch.

A correção é escrever **uma** expressão sem chaves e sem texto perdido:

```yaml
# FIXED — a single bare expression, no ${{ }}, no trailing literal
- name: Deploy
  if: github.ref == 'refs/heads/main' && success()
  run: ./deploy.sh
```

Aspas em volta do valor *inteiro* são inofensivas. O YAML as remove antes de o GitHub ler a linha, então `if: "${{ steps.check.outputs.changed == 'true' }}"` é uma única expressão e funciona. A armadilha é texto **entre ou depois** das chaves, nunca as aspas. Quando copiar uma linha dessas para o testador abaixo, deixe de fora as aspas externas: ali nenhum parser de YAML as remove.

Regra prática: **em um `if:`, escreva uma única expressão, sem chaves.** Se você usar `${{ }}`, coloque a condição inteira dentro de um só par. Quando a condição começa com `!`, [o GitHub pede as chaves, ou então aspas ou parênteses](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#jobsjob_idif), porque `!` é um caractere reservado em YAML.

Cole o primeiro exemplo no [Testador de Expressões e Gatilhos do GitHub Actions](/github-actions-expression-tester/) e veja-o sinalizar o texto literal antes do push. O comportamento está documentado em [actions/runner#1173](https://github.com/actions/runner/issues/1173).

![Uma condição if do GitHub Actions que é sempre verdadeira porque retorna uma string truthy, ao lado da expressão booleana corrigida](/blog/github-actions-if-condition-always-true-diagram.svg)

## O `success()` implícito continua valendo quando você adiciona um `if:`

Aqui está a segunda surpresa, e é a razão de "meu passo de limpeza é pulado quando o build falha".

Todo passo e job tem uma **condição `success()` implícita**. Sem nenhum `if:`, um passo só roda se tudo antes dele tiver sido bem-sucedido. É por isso que os pipelines param na primeira falha sem você escrever nada.

Adicionar um `if:` personalizado **não** o remove. [O GitHub continua exigindo `success()`](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#status-check-functions), a menos que a sua condição chame ela mesma uma função de status: `success()`, `always()`, `failure()` ou `cancelled()`.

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

É por isso que um passo de "limpeza" com uma condição comum é pulado depois de uma falha: a proteção continua lá até você escrever `always()`.

![Ilustração synthwave: um terminal CRT retrô cuja condição if é convertida em uma string truthy, fazendo cada execução atravessar o portão direto para TRUE](/blog/in-content/github-actions-if-condition-always-true.webp)

## `success()` vs `always()` vs `failure()` vs `cancelled()`

Essas quatro funções de status decidem *se o passo leva em conta os resultados anteriores ou não*. Confundi-las é a outra metade de "meu `if` não se comporta".

- **`success()`** — verdadeiro apenas se todos os passos/jobs anteriores tiverem sido bem-sucedidos. (Este é o padrão implícito.)
- **`failure()`** — verdadeiro se algum passo anterior falhou. Use para notificações de falha.
- **`always()`** — verdadeiro incondicionalmente; o passo roda mesmo que um passo anterior tenha falhado *ou que o workflow tenha sido cancelado*. Use para limpezas que precisam sempre acontecer.
- **`cancelled()`** — verdadeiro apenas quando o workflow foi cancelado.

Para um alerta apenas em caso de falha:

```yaml
# Runs only when something before it failed
- name: Alert
  if: failure()
  run: ./page-oncall.sh
```

## Surpresas de conversão: `==`, strings e a insensibilidade a maiúsculas/minúsculas

Mesmo com expressões corretamente formadas, as regras de comparação do GitHub confundem as pessoas porque são *parecidas* com JavaScript, mas não são JavaScript.

**O `==` de strings é insensível a maiúsculas/minúsculas.** Isso pega as pessoas que comparam refs de branch ou valores de entrada:

```yaml
# Surprise: both of these are TRUE
${{ 'MAIN' == 'main' }}          # true — case-insensitive
${{ 'Refs/Heads/Main' == github.ref }}  # may be true unexpectedly
```

**Conversão flexível entre tipos.** Quando os dois lados diferem em tipo, o GitHub converte em direção a um número: booleanos viram `1`/`0`, e strings são interpretadas como números (uma string vazia e `'0'` são `0`; strings não numéricas viram `NaN`, e qualquer comparação com `NaN` é falsa). Então:

```yaml
${{ true == 1 }}        # true
${{ '' == 0 }}          # true  — empty string coerces to 0
${{ '3.0' == 3 }}       # true
${{ 'abc' == 0 }}       # false — 'abc' is NaN, NaN != anything
```

**`&&` e `||` retornam operandos, não booleanos.** Assim como no JavaScript, `a && b` retorna `b` se `a` for truthy, caso contrário retorna `a`. Isso é ótimo para valores padrão (`inputs.name || 'default'`), mas significa que `if: inputs.flag && 'yes'` é avaliado como a string `'yes'` — truthy — e não como um booleano limpo.

[Os valores falsy](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#literals) são exatamente: `false`, `0`, `-0`, `''` (string vazia) e `null`. Todo o resto é truthy, incluindo as strings `'false'` e `'0'`. Esse único fato causa muitos bugs do tipo "minha entrada booleana é sempre verdadeira", porque [`github.event.inputs` guarda toda entrada como string](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch), enquanto `inputs` mantém um booleano como booleano:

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

## `contains` e `startsWith` não são o mesmo que `==`

Filtrar por prefixo de ref é outro ponto em que a função errada silenciosamente faz correspondências em excesso:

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

Lembre-se de que tanto `contains` quanto `startsWith` fazem a comparação de strings de forma insensível a maiúsculas/minúsculas, assim como `==`.

## Teste o seu `if:` antes de fazer o push

A razão pela qual esses bugs são tão persistentes é o ciclo de feedback: a única maneira de "testar" uma condição tradicionalmente foi fazer commit, push e ler os logs — depois adivinhar, editar e fazer push de novo. Cada suposição errada é uma ida e volta.

O [Testador de Expressões e Gatilhos do GitHub Actions](/github-actions-expression-tester/) fecha esse ciclo. Cole a sua expressão `if:`, defina um contexto fictício de `github` / `env` / `steps` / `needs` e veja o resultado avaliado com as regras exatas de operador, conversão e insensibilidade a maiúsculas/minúsculas do GitHub — além de um aviso explícito quando você deixou texto literal fora de `${{ }}` e acidentalmente construiu uma condição sempre truthy. Ele roda inteiramente no seu navegador; nada do seu workflow é enviado.

Se você já lançou um `if:` e torceu para que ele pulasse o passo, esta é a verificação que te avisa antes do runner.

[Experimente o Testador de Expressões e Gatilhos do GitHub Actions →](/github-actions-expression-tester/)