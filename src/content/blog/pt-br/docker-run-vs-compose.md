---
title: "Quando usar Docker Compose em vez de docker run"
description: "Qual escolher e o que muda de verdade quando você migra: a rede padrão, a política de restart, o modo detached e a volta para uma linha run."
pubDate: 2026-06-10
updatedDate: 2027-01-02
tags: ["docker","docker-compose","containers"]
lang: pt-br
translationOf: "docker-run-vs-compose"
relatedTool:
  name: "Docker Run to Compose"
  href: "/docker-run-to-compose"
---

![Diagrama comparando docker run vs Docker Compose: um único comando docker run à esquerda e o serviço docker-compose.yml equivalente à direita, com setas de conversão bidirecionais](/blog/docker-run-vs-compose-hero.svg)

Você subiu um container Postgres três semanas atrás com um `docker run` em uma única linha. Funciona. Aí você reinicia a máquina, ou um colega precisa do mesmo setup, ou você quer o comando no controle de versão — e percebe que a única cópia daquele comando está no histórico do seu shell, em algum lugar entre um `ls` e um `kubectl get pods`. É nesse momento que a questão `docker run` vs `docker compose` deixa de ser teórica. O container está em ordem; a forma como você o iniciou é que não é reprodutível.

Este guia é sobre a escolha, não sobre a mecânica: quando o `docker run` continua sendo a opção certa, quando um `docker-compose.yml` se paga, o que realmente muda no comportamento assim que você migra e como converter um serviço do Compose de volta em uma única linha de run quando você precisar de uma.

**Você queria o mapeamento flag por flag?** [Como Converter um Comando docker run em docker-compose.yml](/pt-br/blog/convert-docker-run-to-compose/) é a referência completa — cada flag do `docker run` e a chave do `docker-compose.yml` em que ela se transforma, com as pegadinhas que aparecem quando você traduz na mão. Este post faz a pergunta que vem antes: vale converter, e o que muda quando você converte?

## O mesmo container, de dois jeitos

Aqui está um container Postgres real expresso como um comando `docker run`:

```bash
docker run -d --name db \
  -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=app \
  -p 5432:5432 \
  -v pgdata:/var/lib/postgresql/data \
  --restart unless-stopped \
  postgres:16
```

E aqui está exatamente o mesmo container como um serviço do Compose:

```yaml
services:
  db:
    image: postgres:16
    container_name: db
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    environment:
      - POSTGRES_PASSWORD=secret
      - POSTGRES_DB=app
    restart: unless-stopped

volumes:
  pgdata:
```

![Um container mostrado em dois formatos — um único comando docker run à esquerda e uma árvore de serviço docker-compose.yml à direita — com setas de conversão bidirecionais](/blog/docker-run-vs-compose-diagram.svg)

Mesma imagem, mesmas portas, mesmo volume nomeado, mesma política de restart. A diferença não é o que roda — é se a definição vive no histórico do seu shell ou em um arquivo que você pode commitar, revisar e rodar de novo com um único comando. Repare nas aspas em torno de `"5432:5432"`: leitores de YAML mais antigos transformam um par de números pequenos como `22:22` num número de base 60, então colocar todas as portas entre aspas é um hábito seguro.

## No que o docker run é bom

O `docker run` ganha em qualquer coisa descartável. Você quer um cliente psql de uma vez só, um `redis-cli` por trinta segundos, uma imagem base para entrar e depurar — você não quer escrever um arquivo YAML para isso.

```bash
# falar com um redis nesta máquina sem instalar o cliente (Docker Desktop)
docker run --rm -it redis:7-alpine redis-cli -h host.docker.internal

# depurar dentro de uma imagem sem deixar nada para trás
docker run --rm -it -v "$PWD":/work -w /work ubuntu:24.04 bash
```

A flag `--rm` importa aqui: o container se apaga ao sair, então você não acumula containers mortos dos seus experimentos. Essa é uma preocupação genuinamente do feitio do `docker run` — e, notavelmente, `--rm` não tem nenhum equivalente no Compose, porque o Compose gerencia o ciclo de vida do container por você. Se você colar um comando com `--rm` em um conversor, a coisa honesta a fazer é descartá-la com um aviso em vez de fingir que ela mapeia para algo. É exatamente isso que o conversor faz.

O mesmo vale para `-d` / `--detach`. O modo detached é uma propriedade de *como você iniciou o processo*, não da definição do serviço, então ele também não pertence ao YAML. Voltaremos a isso na seção de armadilhas, porque ele confunde as pessoas nos dois sentidos.

## O que o Compose te dá: quando usar o Docker Compose

Recorra ao Compose no momento em que qualquer uma destas afirmações for verdadeira — e "quando usar o Docker Compose" geralmente se resume a esta lista:

- Você vai rodar este container mais de uma vez e quer que ele seja reprodutível.
- Você quer a definição no controle de versão e revisada em um PR.
- Você tem mais de um container que precisa subir junto.
- Você está cansado de decorar um comando de 200 caracteres.

Um arquivo Compose transforma uma parede de flags em um documento revisável e um único ciclo de vida:

```bash
docker compose up -d     # sobe tudo, em modo detached
docker compose down      # para e remove containers e redes
docker compose logs -f   # acompanha os logs de cada serviço
```

É no multisserviço que a diferença realmente aparece. Dois comandos `docker run` que precisam conversar entre si te obrigam a gerenciar uma rede na mão, iniciá-los na ordem certa e lembrar das duas linhas. O Compose torna a relação declarativa:

```yaml
services:
  api:
    image: myorg/api:1.4.0
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgres://postgres:change-me@db:5432/app
    depends_on:
      - db
  db:
    image: postgres:16
    environment:
      - POSTGRES_PASSWORD=change-me   # a imagem não inicia sem uma senha
      - POSTGRES_DB=app
```

O serviço `api` alcança o banco de dados no hostname `db` sem nenhum encanamento extra. É a rede padrão implícita fazendo seu trabalho — mais sobre isso abaixo. E porque a coisa toda é um arquivo, você pode validar o CI que faz o build e o deploy dela; se o seu pipeline roda `docker compose up` em um job, o [GitLab CI Validator](/gitlab-ci-validator/) vai pegar um `.gitlab-ci.yml` malformado antes que o runner pegue.

![Ilustração synthwave: um comando docker run de uma linha em um computador retrô migra ao longo de uma seta neon até uma pilha multicontêiner do Docker Compose em outro](/blog/in-content/docker-run-vs-compose.webp)

## Indo no sentido contrário: Compose para docker run

A migração não é uma via de mão única. Você vai esbarrar em casos em que tem um serviço do Compose, mas precisa de uma única linha de `docker run`:

- Um colega em uma máquina sem o seu arquivo Compose, que só precisa do container no ar *agora*.
- Um ticket de suporte ou runbook em que um único comando para copiar e colar é melhor do que "clone o repositório e depois rode o compose".
- Um passo de CI limitado ou um host remoto em que baixar o projeto inteiro é exagero.

Converter um `compose service to docker run` é mecânico, mas chato de fazer na mão. Pegue o serviço Redis com um healthcheck:

```yaml
services:
  cache:
    image: redis:7-alpine
    container_name: cache
    ports:
      - "6379:6379"
    mem_limit: 256m
    labels:
      - app=web
    healthcheck:
      test: ["CMD-SHELL", "redis-cli ping"]
      interval: 10s
      timeout: 3s
      retries: 5
```

O comando equivalente reconstrói cada campo — e, crucialmente, ele é emitido em modo detached por padrão, porque um serviço de longa duração quase nunca é algo que você queira ocupando seu terminal:

```bash
docker run -d --name cache -p 6379:6379 -m 256m \
  -l app=web \
  --health-cmd 'redis-cli ping' \
  --health-interval 10s --health-timeout 3s --health-retries 5 \
  redis:7-alpine
```

O bloco healthcheck se expande de volta nas flags `--health-*` separadas; `mem_limit` vira `-m`; labels viram `-l`. O conversor coloca `docker run -d` na frente para você justamente porque o serviço foi feito para rodar em segundo plano. O único ponto de atenção: chaves exclusivas do Compose, como `depends_on`, `build` e `deploy`, não têm equivalente em comando, então um conversor fiel as reporta como avisos em vez de inventar flags que não existem. Se o seu serviço tem `build:`, você roda `docker build` primeiro e alimenta a tag resultante para o `docker run`.

## Onde está o mapeamento flag por flag

Depois que você decidiu migrar, a tradução em si é mecânica: cada flag do `docker run` ou tem uma chave no `docker-compose.yml` ou não tem nenhuma — e aí é descartada com um aviso. O mapeamento completo — `-p` para `ports`, `-v` para `volumes`, `--network host` para `network_mode`, as flags `--health-*` para um bloco `healthcheck` e o resto — está escrito com um exemplo na prática em **[Como Converter um Comando docker run em docker-compose.yml](/pt-br/blog/convert-docker-run-to-compose/)**. Leia aquele post quando tiver um comando específico em mãos; leia este quando estiver decidindo se vale converter.

Uma coisa que a tabela não consegue mostrar: uma rede ou um volume nomeado também precisa de uma entrada de nível superior, ou o Compose recusa o arquivo. O conversor a adiciona. Se `backend` já existe porque você rodou `docker network create`, mude essa entrada para [`external: true`](https://docs.docker.com/reference/compose-file/networks/#external), ou o Compose vai criar uma segunda rede. O mesmo vale para um volume que já guarda os seus dados: sem [`external: true`](https://docs.docker.com/reference/compose-file/volumes/#external), o Compose coloca o nome do projeto na frente e começa com um volume vazio.

## Armadilhas na hora de migrar

As flags em si mapeiam de forma limpa. É no comportamento ao redor delas que as migrações silenciosamente dão errado.

### A rede padrão implícita

Um `docker run` simples sem `--network` conecta o container à rede `bridge` padrão, onde os containers alcançam uns aos outros apenas por IP. O Compose é diferente: ele cria uma rede *escopada por projeto* e coloca todos os serviços nela, de modo que os serviços se resolvem uns aos outros por nome de serviço (`db`, `api`) de cara. Isso normalmente é o que você quer — mas significa que um `docker run` que conversava com `172.17.0.3` precisa passar a conversar com `db` assim que vira um serviço do Compose. Migrar a flag é fácil; migrar a suposição de que "há uma única bridge plana" é a parte que pega.

### Diferenças na política de restart

`--restart` mapeia diretamente — `no`, `always`, `on-failure` e `unless-stopped` todos passam para `restart:` sem alteração:

```yaml
restart: unless-stopped
```

A sutileza: com `docker run`, a política de restart é a *única* coisa que mantém seu container vivo após um restart do daemon. Com o Compose, o mesmo valor de `restart:` se aplica, mas você também ganha `docker compose up`/`down` como um ciclo de vida explícito. Não suponha que `restart: always` significa "o Compose vai trazer isso de volta depois que eu rodar `down`" — o `down` remove o container de qualquer jeito. A política de restart governa quedas e reboots, não seus próprios comandos de teardown.

### env_file vs -e

Flags inline `-e KEY=value` viram uma lista `environment:`, e `--env-file path` vira `env_file:`. Elas não são intercambiáveis:

```yaml
services:
  api:
    image: myorg/api:1.4.0
    env_file:
      - .env.production
    environment:
      - NODE_ENV=production    # prevalece sobre a mesma chave em env_file
```

Valores inline são visíveis no arquivo e no `docker inspect`; um `env_file` mantém valores com segredos fora do YAML e fora do histórico do seu shell. Quando você migra, este é um bom momento para mover segredos de flags `-e` para um `env_file`. Já que está nisso, garanta que o `.env.example` commitado realmente corresponda às chaves que o seu serviço lê — o [Env Example Checker](/env-example-checker/) compara um `.env` real com o seu exemplo para que uma chave faltante não apareça como uma queda em um checkout novo.

### Modo detached

`-d` / `--detach` não existe em um arquivo Compose, porque o detach é uma escolha do momento de inicialização, não uma propriedade do serviço. Indo de `docker run → compose`, o `-d` é descartado (você roda `docker compose up -d` no lugar). Indo de `compose → docker run`, um conversor fiel *adiciona* o `-d` de volta, porque uma definição de serviço quase sempre descreve um processo de longa duração. Os dois comportamentos estão corretos; eles só parecem assimétricos até você ver o porquê. Se você achar que um `-d` perdido está "faltando" no YAML gerado, é a ferramenta estando certa, não perdendo sua flag.

## Converta nos dois sentidos instantaneamente

Fazer isso na mão é tranquilo para um container. Deixa de ser tranquilo quando você está traduzindo uma parede de flags `-p`, `-v` e `-e` sob pressão de tempo e uma lista mal aninhada ou uma porta sem aspas escapa.

O [conversor Docker Run to Compose](/docker-run-to-compose/) faz a parte mecânica nos dois sentidos: cole um comando `docker run` (sem `sudo` na frente) para obter o serviço `docker-compose.yml` equivalente, ou cole um serviço do Compose para reconstruir a linha de run — incluindo portas, volumes, environment, redes, capabilities, limites de recursos e healthchecks. Ele te avisa sobre as flags e chaves que genuinamente não mapeiam em vez de descartá-las silenciosamente, e roda inteiramente no seu navegador, então comandos que citam registries privados ou carregam variáveis de ambiente com segredos nunca saem da aba.

Migre o comando, leia os avisos, commite o arquivo.
