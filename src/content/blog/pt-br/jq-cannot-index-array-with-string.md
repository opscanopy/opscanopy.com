---
title: "jq: Cannot index array with string e como corrigir"
description: "O jq diz Cannot index array with string quando o filtro trata uma lista como objeto. Como achar a lista, quando usar .[] ou map() e dois erros parecidos."
pubDate: 2026-12-30
tags: ["debugging", "developer-experience"]
lang: pt-br
translationOf: "jq-cannot-index-array-with-string"
relatedTool:
  name: "jq Playground"
  href: "/jq-playground"
---

![Um filtro do jq esbarra numa lista e para num X; abaixo, o mesmo filtro com colchetes na frente se ramifica e chega a cada objeto da lista](/blog/jq-cannot-index-array-with-string-hero.svg)
<!-- keywords: primary: jq cannot index array with string | secondaries: jq cannot iterate over null, jq cannot index string with string, jq error at stdin | source: search suggestions and Stack Overflow views, docs/research/2027-01/keywords.md section A (2027-01-01) -->
<!-- insight: the three errors share one cause, a filter step that meets another type than it expects; the key in brackets names the step that failed, and the list is the value just before it | serp-checked: 2027-01-01 -->

Você quer os nomes que estão num arquivo JSON pequeno. Eles estão bem ali, então você pede `.name`:

```bash
echo '[{"name":"web"},{"name":"db"}]' > in.json
jq '.name' in.json
```

```text
jq: error (at in.json:1): Cannot index array with string ("name")
```

A mensagem significa "não é possível acessar um array com uma string". O seu JSON está certo, e o jq leu tudo. O filtro é que mira um nível acima do que deveria: `.name` pede uma chave a um objeto, e naquele ponto o jq tinha uma lista na mão. Uma lista não tem chaves, só posições.

> **TL;DR**
>
> - `Cannot index array with string ("name")` significa: o valor logo antes de `.name` é uma lista, não um objeto.
> - Coloque `[]` onde está a lista. `.name` vira `.[].name`, e `.items.name` vira `.items[].name`.
> - Use `.[]` para ter um resultado por elemento, `map(...)` para receber uma lista de volta e `.[0]` só para o primeiro elemento.
> - Não sabe onde está a lista? Corte o filtro antes da chave que aparece na mensagem e acrescente `| type`.

## O que significa "Cannot index array with string"?

"Index" é a palavra do jq para procurar algo dentro de um valor. [`.name` procura uma chave num objeto](https://jqlang.org/manual/v1.8/#object-identifier-index), e [`.[0]` procura uma posição num array](https://jqlang.org/manual/v1.8/#array-index). A mensagem diz que os dois foram misturados: o valor é um array, e você procurou nele com uma string.

Dois detalhes da linha ajudam:

- **O nome entre parênteses é a chave que falhou.** Com `("name")`, olhe a parte do seu filtro logo antes de `.name`. É essa parte que devolve a lista.
- **O trecho depois de "at" não é o lugar do erro.** `in.json:1` diz qual entrada o jq estava lendo e quantas linhas dela já tinham sido lidas. Num pipe aparece `<stdin>`, e, sem quebra de linha no fim da entrada, aparece `0`.

Tudo nesta página foi executado com o jq 1.8.2. As versões mais antigas 1.5, 1.6 e 1.7.1 mostram a mesma mensagem sem os parênteses: `Cannot index array with string "name"`.

O erro vai para a saída de erro padrão, a saída padrão fica vazia e o jq termina com o código 5. Ou seja: um script que só olha a saída não vê nada.

> **Dica:** os comandos foram escritos para um shell Unix. No Windows, rode-os no Git Bash. O Windows PowerShell 5.1 remove as aspas duplas internas, então `select(.name == "web")` para com `web/0 is not defined` ("web/0 não está definido"), e o `cmd` não aceita as aspas simples.

## Como corrigir?

Descubra qual dos três formatos você tem. A correção é sempre a mesma: entre na lista com [`.[]`](https://jqlang.org/manual/v1.8/#array-object-value-iterator), que devolve todos os elementos, um depois do outro.

### O documento inteiro é uma lista

É o exemplo do começo. O arquivo começa com `[`.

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

O `docker inspect` é um jeito comum de encontrar esse formato. Ele [devolve um array JSON](https://docs.docker.com/reference/cli/docker/inspect/) mesmo quando você indica um único contêiner, então o filtro começa com `.[0]` ou `.[]`. O [dia 30 do nosso curso de DevOps](/mission-90/day/30/) (em inglês) passa por esse caso.

### A lista está dentro de uma chave

Muitas APIs embrulham a lista num objeto. Uma lista do Kubernetes, por exemplo, [guarda seus objetos em `items`](https://kubernetes.io/docs/reference/using-api/api-concepts/).

```bash
echo '{"items":[{"name":"web"},{"name":"db"}]}' > items.json

# BAD: .items is the list, and .name asks the list
jq '.items.name' items.json

# FIXED
jq -r '.items[].name' items.json
```

O primeiro comando para com a mesma mensagem; o segundo mostra `web` e `db`. Os colchetes vão logo depois da chave que guarda a lista. `.[].name` não ajuda aqui: ele olha dentro do objeto externo, chega de novo à lista e para com o mesmo erro.

### Uma lista dentro de outra lista

A saída de `aws ec2 describe-instances` é um exemplo. [`Reservations` é uma lista, e cada reserva contém uma lista de `Instances`](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-instances.html).

```bash
echo '{"Reservations":[{"Instances":[{"InstanceId":"i-1"}]}]}' > ec2.json

# BAD: only the first list is opened
jq '.Reservations[].Instances.InstanceId' ec2.json

# FIXED: one pair of brackets for each list
jq -r '.Reservations[].Instances[].InstanceId' ec2.json
```

O primeiro comando mostra `Cannot index array with string ("InstanceId")`; o segundo mostra `i-1`. É aqui que o nome entre parênteses compensa. Se ele dissesse `("Instances")`, os colchetes que faltam iriam depois de `Reservations`.

Para testar com os seus próprios dados, cole o JSON e o filtro no [jq Playground](/pt-br/jq-playground/). Ele roda o jq 1.8.2 de verdade no seu navegador e mostra a mensagem a partir de "Cannot", então você pode acrescentar `[]` num ponto de cada vez e ver o resultado.

## Quando usar `.[]`, `map()` ou `.[0]`?

Os três passam pelo erro. A diferença está no que sai.

| Filtro | Resultado para `in.json` | Use quando |
|---|---|---|
| `.[].name` | `"web"` e `"db"`, dois resultados separados | um loop de shell ou o `grep` lê uma linha por vez |
| `map(.name)` | `["web","db"]`, uma lista | o próximo passo precisa de JSON válido |
| `.[0].name` | `"web"` | você quer só o primeiro elemento |

[`map(f)` sempre devolve um array](https://jqlang.org/manual/v1.8/#map-map_values), se nada falhar. Para uma lista dentro de uma chave, escreva `.items | map(.name)`.

> **Atenção:** `.[0]` faz o erro sumir e ignora todos os outros elementos sem dizer nada. Use só se você sabe que existe um único elemento, ou se quer exatamente o primeiro.

A mesma escolha decide como você filtra. O `select` testa o valor que recebe, então ele precisa dos elementos, não da lista:

```bash
# BAD: select gets the whole list and stops with the same error
jq -c 'select(.name == "web")' in.json

# FIXED: prints {"name":"web"}
jq -c '.[] | select(.name == "web")' in.json

# FIXED, and still a list: prints [{"name":"web"}]
jq -c 'map(select(.name == "web"))' in.json
```

## Como ver onde está a lista?

Não adivinhe. Pegue o filtro, corte-o antes da chave que aparece na mensagem e peça o [`type`](https://jqlang.org/manual/v1.8/#type):

```bash
jq '.items | type' items.json
```

```text
"array"
```

`"array"` significa que faltam os colchetes nesse ponto. `"object"` significa que você pode seguir com uma chave. Para ver um nível inteiro de uma vez, peça o tipo de cada valor:

```bash
jq -c 'map_values(type)' items.json
```

```text
{"items":"array"}
```

Para uma resposta grande que você nunca viu, deixe o jq listar o caminho de todos os arrays que existem nela:

```bash
jq -c 'paths(type == "array")' ec2.json
```

```text
["Reservations"]
["Reservations",0,"Instances"]
```

Cada linha é um ponto que precisa de colchetes. O `0` é uma posição na lista externa, então a segunda linha se lê `.Reservations[].Instances[]`.

## Dois erros parecidos

Os dois têm a mesma causa: um passo do filtro encontrou um tipo diferente do que esperava.

| Mensagem | O valor naquele ponto | O que mudar |
|---|---|---|
| `Cannot index array with string ("name")` | uma lista | acrescente `[]` antes da chave |
| `Cannot iterate over null (null)` | null, ou a chave não existe | confira a chave e depois decida o que uma resposta vazia significa |
| `Cannot index string with string ("name")` | texto | use o próprio texto, ou transforme-o em dados com `fromjson` |

### Cannot iterate over null

A mensagem significa "não é possível percorrer null". Aqui os colchetes estão lá, mas não há nada atrás deles. Dois arquivos dão a mesma mensagem:

```bash
echo '{"items":null}' > null.json
echo '{}' > empty.json
jq '.items[]' null.json    # Cannot iterate over null (null)
jq '.items[]' empty.json   # Cannot iterate over null (null)
```

O jq devolve `null` para uma chave que não existe, então um erro de digitação na chave parece idêntico a um campo vazio. Confira primeiro a grafia. Se null é uma resposta normal, diga isso no filtro, com [`//`, que usa o lado direito quando o esquerdo é null ou false](https://jqlang.org/manual/v1.8/#alternative-operator):

```bash
jq -c '[.items // [] | .[]]' null.json   # []
```

`?` também funciona: [`.items[]?` não dá erro se o valor não puder ser aberto](https://jqlang.org/manual/v1.8/#array-object-value-iterator). É mais curto, mas esconde mais.

> **Atenção:** `?` desliga a mensagem, não o erro. `jq '.name?' in.json` não mostra nada e termina com o código 0, embora os nomes estejam no arquivo. Num script, isso parece "nenhum resultado".

### Cannot index string with string

A mensagem significa "não é possível acessar uma string com uma string": o jq tem um texto na mão, e você pediu uma chave a esse texto. Há dois motivos comuns.

O primeiro é um par de colchetes a mais. `.[]` também funciona num objeto, onde [devolve todos os valores](https://jqlang.org/manual/v1.8/#array-object-value-iterator). Num objeto único como este, o primeiro valor é o texto `web`, e um texto não tem `name`:

```bash
echo '{"name":"web","port":80}' > obj.json
jq '.[].name' obj.json    # Cannot index string with string ("name")
jq -r '.name' obj.json    # web
```

O segundo é JSON dentro de uma string. Um documento está guardado como texto num campo de outro. As aspas com barras invertidas entregam o caso:

```bash
echo '{"body":"{\"id\":7}"}' > body.json
jq '.body.id' body.json               # Cannot index string with string ("id")
jq '.body | fromjson | .id' body.json # 7
```

[`fromjson`](https://jqlang.org/manual/v1.8/#convert-to-from-json) transforma o texto em dados. Depois disso, as chaves funcionam normalmente.

## E se for uma lista só às vezes?

[O manual do jq traz um exemplo](https://jqlang.org/manual/v1.8/#destructuring-alternative-operator): uma API que só embrulha os eventos numa lista quando há mais de um. Teste o tipo em vez de esconder o erro:

```bash
jq -r 'if type == "array" then .[] else . end | .name' in.json    # web, db
jq -r 'if type == "array" then .[] else . end | .name' obj.json   # web
```

Outra fonte de surpresa é a opção [`-s`](https://jqlang.org/manual/v1.8/#invoking-jq). Ela junta todas as entradas numa única lista antes de o filtro rodar. Um filtro que funcionava sem `-s` passa a precisar de `.[]` ou `map()` na frente.

## Checklist

1. Leia a chave entre parênteses. A lista é o valor logo antes dessa chave.
2. Corte o filtro ali e acrescente `| type` para confirmar.
3. Coloque `[]` nesse ponto, um par para cada lista no caminho.
4. Escolha o resultado: `.[]` para resultados separados, `map()` para uma lista, `.[0]` só para o primeiro.
5. No caso de null, confira a grafia da chave antes de usar `//` ou `?`.
6. Num script, verifique o código de saída do jq, não só a saída.

Se você vive procurando os mesmos filtros, o [cheat sheet de jq](/cheatsheets/jq/) (em inglês) reúne todos numa página. E, se o JSON vem de um plan do Terraform, [este post sobre substituições forçadas](/pt-br/blog/terraform-forces-replacement/) usa um filtro que abre uma lista e procura dentro de outra.

Para o erro que está na sua frente, cole o seu JSON no [jq Playground](/pt-br/jq-playground/) e acrescente os colchetes ali. Ele roda no seu navegador, e os seus dados não são enviados. Ele não tem como dizer qual campo você queria, então leia o resultado antes de colocar o filtro num script.
