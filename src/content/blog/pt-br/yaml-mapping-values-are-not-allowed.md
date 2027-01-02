---
title: "YAML: mapping values are not allowed in this context"
description: "Mapping values are not allowed in this context significa que o YAML achou dois-pontos onde não cabiam. As causas, como achar a linha e corrigir cada uma."
pubDate: 2027-01-01
tags: ["yaml", "debugging", "devops"]
lang: pt-br
translationOf: "yaml-mapping-values-are-not-allowed"
relatedTool:
  name: "JSON ↔ YAML Converter"
  href: "/json-yaml-converter"
---

![Um arquivo YAML curto com a linha a: b: c. Os segundos dois-pontos estão circulados, e uma seta aponta para eles](/blog/yaml-mapping-values-are-not-allowed-hero.svg)
<!-- keywords: primary: mapping values are not allowed in this context (10 suggestions) | secondaries: mapping values are not allowed here, found character that cannot start any token, did not find expected key | source: Google autocomplete and Stack Overflow question 56612042 (2027-01-01) -->
<!-- insight: the column points at the colon, not at the mistake: PyYAML, Docker Compose and our converter name the same line and column, kubectl names only the line, leaves it out on line 1 and counts from the start of the document in a file with --- | samples run: 2027-01-02 -->

Você adiciona um label a um manifesto, roda `kubectl apply`, e nada é aplicado:

```text
error: error parsing deployment.yaml: error converting YAML to JSON: yaml: line 5: mapping values are not allowed in this context
```

A mensagem diz que ali não são permitidos valores de um mapping. A linha 5 contém `labels:`. A palavra está escrita corretamente, e os dois-pontos estão no lugar. O parser quer dizer outra coisa: naquele ponto do arquivo, não podia haver dois-pontos.

> **TL;DR**
>
> - O YAML encontrou dois-pontos seguidos de um espaço, ou do fim da linha, num lugar onde nenhuma chave nova pode começar.
> - Três erros causam isso: dois-pontos dentro de um valor sem aspas, uma linha com indentação a mais, e dois-pontos ou um espaço faltando na linha de cima.
> - Vá até a linha e a coluna indicadas. Se aquela linha parece certa, leia a linha **de cima**.
> - Coloque o valor entre aspas ou alinhe a chave com as vizinhas.

## O que significa "mapping values are not allowed in this context"?

Mapping é a palavra do YAML para uma lista de pares `key: value`, ou seja, chave e valor. O valor é o que vem depois dos dois-pontos e de um espaço. Então a mensagem se lê assim: "encontrei `: ` aqui, mas não estou num lugar onde possa haver uma chave".

Na maioria das vezes, o parser ainda está lendo o valor anterior. O YAML tem uma regra rígida para valores sem aspas: eles [nunca podem conter dois-pontos seguidos de um espaço](https://yaml.org/spec/1.2.2/#733-plain-style). Quando isso acontece, o parser não consegue distinguir o seu texto de uma chave nova, e para.

Programas diferentes mostram o mesmo erro com palavras diferentes:

| Programa | O que ele mostra |
|---|---|
| kubectl 1.36.1 | `yaml: line 2: mapping values are not allowed in this context` |
| Docker Compose 5.3.1 | `go-yaml load error in scanner at L2.C20: mapping values are not allowed in this context` |
| PyYAML 6.0.3, `yaml.safe_load` | `mapping values are not allowed here` … `line 2, column 20` |
| PyYAML com a biblioteca em C | `mapping values are not allowed in this context` … `line 2, column 20` |

A frase vem da biblioteca em C [LibYAML](https://github.com/yaml/libyaml/blob/master/src/scanner.c) e da sua [parente em Go](https://github.com/yaml/go-yaml/blob/main/internal/libyaml/scanner.go). O scanner do próprio PyYAML diz ["here"](https://github.com/yaml/pyyaml/blob/main/lib/yaml/scanner.py) (aqui) em vez de "in this context" (neste contexto). A causa é a mesma.

## Como achar a linha?

A linha e a coluna apontam para os dois-pontos que não puderam ser aceitos. É ali que o parser desistiu, e nem sempre é ali que você errou. Verifique nesta ordem:

1. **A linha indicada.** O valor dela contém um segundo `: `? É a causa 1.
2. **A indentação dela.** Ela está mais para dentro do que a linha de cima, embora aquela linha já tenha um valor? É a causa 2.
3. **A linha de cima.** Faltam nela os dois-pontos, ou o espaço depois deles? É a causa 3.

O kubectl pede atenção extra. Ele não informa a coluna, e não informa nem a linha se o erro está na linha 1. Num arquivo com vários documentos, ele conta a partir do início do documento, e não do topo do arquivo. Colocamos o erro na linha 6 de um arquivo cujo segundo documento começa depois da linha 2, e o kubectl disse `line 4`.

Se a sua ferramenta só informa a linha, cole o arquivo no [JSON ↔ YAML Converter](/pt-br/json-yaml-converter/). Ele mostra a linha e a coluna e roda no seu navegador, então o arquivo não é enviado.

## Causa 1: há dois-pontos dentro do valor?

É o caso que você encontra em nomes de steps, mensagens de log e comandos de shell:

```yaml
name: api
description: Deploy: prod   # BAD
```

Tudo depois de `description: ` é um único valor sem aspas, e ele contém `: `. O conversor mostra assim:

```text
A plain value cannot contain ": " — at line 2, column 20. Wrap the value in quotes, e.g. msg: "hello: world".
```

Ou seja: um valor sem aspas não pode conter dois-pontos seguidos de um espaço; coloque-o entre aspas. Abaixo dessa linha ele também cita a frase desta página, para você ligar uma à outra. Coloque o valor entre aspas:

```yaml
name: api
description: "Deploy: prod"   # FIXED
```

Num comando é mais difícil de ver, porque ele já tem aspas. Elas não ajudam, porque começam no meio do valor:

```yaml
steps:
  - run: echo "Status: ok"   # BAD
```

Use um bloco com `|`. Dentro dele, dois-pontos e aspas são texto comum:

```yaml
steps:
  - run: |   # FIXED
      echo "Status: ok"
```

Dois-pontos no **fim** de um valor são o mesmo erro: `title: Note:` falha na coluna 12. A documentação do Ansible traz [`windows_drive: c:`](https://docs.ansible.com/projects/ansible/latest/reference_appendices/YAMLSyntax.html#gotchas) como exemplo.

Dois-pontos *sem* espaço depois não são problema, então você não precisa colocar tudo entre aspas. As regras do YAML [permitem isso de propósito](https://yaml.org/spec/1.2.2/#742-flow-mappings), para endereços web e horários:

```yaml
url: http://example.com:8080/x
image: nginx:1.27
path: C:\data
```

> **Atenção:** horários sem aspas são carregados, mas nem sempre como texto. O PyYAML lê `at: 12:30` como o número 750. O nosso conversor mantém o texto `12:30`. Coloque horários entre aspas.

## Causa 2: a linha está com indentação a mais?

Este é o manifesto do começo:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
    labels:   # BAD
      app: api
```

`name` já tem o seu valor, `api`. Uma linha mais para dentro depois dele não pode ser filha de `name`, então o parser a lê como continuação do mesmo valor: `api labels`. Aí ele encontra os dois-pontos. O nosso conversor chama isso de `Bad indentation of a mapping entry — at line 5, column 11.` (indentação errada de uma entrada do mapping).

Alinhe a chave com as vizinhas:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  labels:   # FIXED
    app: api
```

Arquivos do Compose quebram do mesmo jeito quando `ports:` escorrega para dentro:

```yaml
services:
  web:
    image: nginx
      ports:   # BAD
        - "80:80"
```

Mova `ports:` e a sua lista dois espaços para a esquerda, para que comece embaixo de `image:`.

Textos longos têm o mesmo problema. Se uma descrição ocupa duas linhas e a segunda contém `: `, use `>-`. Ele junta as linhas num único valor:

```yaml
description: >-   # FIXED
  first line
  second: line
```

## Causa 3: o erro está na linha de cima?

Aqui a linha indicada está certa, e por isso esta é a causa que mais demora para ser encontrada.

Faltam os dois-pontos:

```yaml
spec
  replicas: 2   # BAD: reported here, but the colon is missing after spec
```

Falta o espaço depois dos dois-pontos:

```yaml
server:
  host:localhost
  port: 8080   # BAD: reported here, but the space is missing after host:
```

Sem o espaço, `host:localhost` não é uma chave com um valor. É um único texto, exatamente como as regras do YAML descrevem para [`a:1`](https://yaml.org/spec/1.2.2/#742-flow-mappings). O parser espera que esse texto continue e só percebe o problema nos dois-pontos seguintes. Corrija a linha de cima, e o erro desaparece:

```yaml
server:
  host: localhost   # FIXED
  port: 8080
```

## E se a mensagem for um pouco diferente?

Estas mensagens vêm de erros parecidos:

| Mensagem | Linha típica | Correção |
|---|---|---|
| `found character that cannot start any token` | Uma tabulação no início da linha | Use espaços. O YAML [proíbe tabulações na indentação](https://yaml.org/spec/1.2.2/#61-indentation-spaces) |
| A mesma mensagem | `user: @alice`, ou um valor que começa com crase | Coloque entre aspas. Os dois caracteres são [reservados](https://yaml.org/spec/1.2.2/#53-indicator-characters) |
| `did not find expected key` | `cmd: "echo" hi` | Coloque o valor inteiro entre aspas: `cmd: '"echo" hi'` |
| `invalid map key` (kubectl), `found unhashable key` (PyYAML) | `image: {{ .Values.image }}` | Veja abaixo |

Em alguns desses casos, o kubectl indica a linha anterior à verdadeira. Com uma chave indentada como os itens da lista acima dela, o PyYAML apontou para a linha 3 e o kubectl disse `line 2`.

## Por que um template do Helm falha?

Um arquivo da pasta `templates/` de um chart ainda não é YAML. `{` inicia um mapping em YAML, então `{{ .Values.image }}` é lido como um mapping dentro de outro. O nosso conversor diz isso diretamente (é um placeholder de template, não YAML; renderize o template antes):

```text
{{ .Values.image }} is a template placeholder, not YAML — at line 1, column 8. Render the template first (for a Helm chart: helm template), or put the whole value in single quotes to keep the placeholder as text.
```

Rode primeiro [`helm template`](https://helm.sh/docs/helm/helm_template/) e verifique a saída dele, não o template. No Ansible é diferente: lá você [coloca a expressão entre aspas](https://docs.ansible.com/projects/ansible/latest/reference_appendices/YAMLSyntax.html#gotchas), como em `dir: "{{ base }}/app"`.

## Como verificar o arquivo antes de usá-lo?

| Arquivo | Comando |
|---|---|
| Manifesto do Kubernetes | `kubectl apply --dry-run=client -f deployment.yaml` |
| Arquivo do Compose | [`docker compose config --quiet`](https://docs.docker.com/reference/cli/docker/compose/config/) |
| Playbook do Ansible | [`ansible-playbook --syntax-check site.yml`](https://docs.ansible.com/projects/ansible/latest/cli/ansible-playbook.html) |

Com `--dry-run=client`, o kubectl [não envia o objeto](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_apply/). No nosso teste, ele ainda quis acessar um cluster quando o YAML já era válido. O erro de YAML veio antes, sem cluster.

## Por que um YAML válido ainda é recusado?

Porque o YAML só verifica a forma. `replica: 2` em vez de `replicas: 2` é YAML perfeito e um manifesto errado.

Dois-pontos também podem passar sem nenhum erro de YAML. Este job do GitLab é carregado:

```yaml
build:
  script:
    - echo "Status: ok"   # BAD: loads, but not as a command
```

Um item de lista pode iniciar um mapping novo, então o YAML lê uma chave `echo "Status` com o valor `ok"`. O GitLab orienta a [colocar comandos com dois-pontos entre aspas simples](https://docs.gitlab.com/ci/yaml/script/#use-special-characters-with-script): `- 'echo "Status: ok"'`.

O nosso conversor não pega esses casos. Ele não verifica nenhum schema nem renderiza templates: só diz se o texto é YAML e no que ele se transforma. Para pipelines, use um verificador que conhece o formato:

- o [GitHub Actions Validator](/pt-br/github-actions-validator/) para arquivos de workflow
- o [GitLab CI Validator](/pt-br/gitlab-ci-validator/) para `.gitlab-ci.yml`. Os posts sobre [verificar o arquivo antes do push](/pt-br/blog/validate-gitlab-ci-yml/) e sobre [erros comuns no GitLab CI](/pt-br/blog/common-gitlab-ci-mistakes/) mostram o que ele encontra.

## Checklist

- Nenhum `: ` dentro de um valor sem aspas, e nada de dois-pontos no fim dele.
- Toda chave começa na mesma coluna que as vizinhas.
- Toda chave tem os seus dois-pontos e um espaço depois deles.
- Nenhuma tabulação no início de uma linha.
- Os templates são renderizados antes da verificação.

Ainda travado? Cole o arquivo no [JSON ↔ YAML Converter](/pt-br/json-yaml-converter/) e vá até a linha e a coluna que ele indicar. Quando a conversão funcionar, leia o JSON: ele mostra o que o YAML realmente entendeu.

Qual das três causas era a sua?
