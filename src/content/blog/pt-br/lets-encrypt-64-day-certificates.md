---
title: "Let's Encrypt e 64 dias: sua renovação ainda funciona?"
description: "A partir de 10 de fevereiro de 2027, certificados Let's Encrypt valem 64 dias, não 90. Como verificar uma linha de cron, um timer ou uma data fixa."
pubDate: 2027-01-02
tags: ["tls", "security"]
lang: pt-br
translationOf: "lets-encrypt-64-day-certificates"
relatedTool:
  name: "Certificate Decoder"
  href: "/certificate-decoder"
---

![Um certificado acima de uma linha do tempo, contínua até o dia 64 e só tracejada dali até o dia 90](/blog/lets-encrypt-64-day-certificates-hero.svg)
<!-- keywords: primary: certbot renew cron (9 suggestions) | secondaries: let's encrypt 64 day certificates | source: docs/growth/opportunities.md, rank 13 (2027-01-01) -->
<!-- insight: nothing breaks on 10 February; the first 64-day certificates end in mid-April. Certbot 4.0.0, the version in Debian 13, still renews at 30 days left although its manual says one third (run in a Debian 13 container, 2027-01-02; fixed in 4.1.0 by certbot PR 10306) -->

Digamos que esta linha em `/etc/cron.d/` renova o seu certificado:

```text
0 3 1,15 */3 * root certbot renew --force-renewal -q
```

Ela roda às 03:00 dos dias 1 e 15 de janeiro, abril, julho e outubro. Com certificados de 90 dias, isso funciona.

Agora faça a conta com os novos. A execução de 15 de abril de 2027 busca um certificado que termina em 18 de junho. A próxima execução é em 1º de julho. Por 13 dias, todo visitante recebe um erro de certificado, e o log do cron não mostra nada de errado.

> **TL;DR**
>
> - A partir de 10 de fevereiro de 2027, todo certificado que o Let's Encrypt emite ou renova vale 64 dias por padrão. O de 90 dias que você tem hoje segue até o fim.
> - Se o `certbot renew` roda uma ou duas vezes por dia sem `--force-renewal`, o agendamento pode ficar.
> - O risco são as datas fixas. Uma renovação forçada a cada dois meses deixa 2 dias no pior caso. "80 dias após a emissão" chega 16 dias tarde demais.
> - Renove quando restar cerca de um terço da validade. Isso também funciona com os 45 dias planejados para 2028.

## O que muda em 10 de fevereiro de 2027?

| Para certificados emitidos a partir de | Validade padrão | Uma verificação de domínio aprovada pode ser reutilizada por |
|---|---|---|
| Hoje | 90 dias | 30 dias |
| 10 de fevereiro de 2027 | 64 dias | 10 dias |
| 16 de fevereiro de 2028 | 45 dias | 7 horas |

As duas primeiras linhas estão no [anúncio de outubro de 2026](https://letsencrypt.org/2026/10/07/64-day-certs). O dia em 2028 vem do [plano de dezembro de 2025](https://letsencrypt.org/2025/12/02/from-90-to-45); o texto mais novo diz apenas "in 2028" (em 2028).

A mudança vale para certificados emitidos ou renovados nesse dia ou depois. Certificados válidos não são revogados, e o Let's Encrypt espera que o último certificado de 90 dias termine em 11 de maio de 2027.

Portanto, nada quebra em 10 de fevereiro. Um certificado emitido nesse dia termina em meados de abril, então é só a partir daí que um agendamento errado pode aparecer.

O Let's Encrypt também não vai avisar você. Ele [parou de enviar e-mails de vencimento](https://letsencrypt.org/2025/01/22/ending-expiration-emails/) em 4 de junho de 2025.

## Você precisa mudar alguma coisa?

Depende do que decide o dia da renovação.

- **O cliente decide e tem suporte a ARI.** Com o ACME Renewal Information, o Let's Encrypt diz ao seu cliente quando renovar. Com renovações automáticas e ARI, você ["should be all set"](https://letsencrypt.org/2026/10/07/64-day-certs), ou seja, não deve precisar fazer nada.
- **O cliente decide pelo tempo restante.** Isso funciona se o job roda todos os dias.
- **Você decidiu, com uma data ou um número de dias.** Verifique. O Let's Encrypt recomenda renovar por volta de dois terços da validade: perto do dia 42 de 64, ou do dia 30 de 45.

Uma das perguntas no [fórum do Let's Encrypt](https://community.letsencrypt.org/t/when-certificates-expire-in-64-days-how-and-when-to-change-the-cron-job/252017) era como mudar um cron job que roda o Certbot duas vezes por dia. A resposta ali: um job que roda pelo menos uma vez por dia pode ficar. Ele só olha; quem decide é o Certbot.

## Como verificar uma linha de cron?

Abra o [Certificate Decoder](/pt-br/certificate-decoder/) e vá até a verificação de renovação, abaixo do decodificador. Informe o dia da emissão, 15 de abril de 2027, e cole a linha de cron inteira. A ferramenta vê o `--force-renewal` e seleciona "Requests a new certificate at every run" (pede um certificado novo a cada execução). A resposta para a linha de cima:

```text
90 days: in time; 64 days: too late; 45 days: too late.
```

Ou seja: a tempo com 90 dias, tarde demais com 64 e com 45. Abaixo ficam as renovações com 64 dias:

| Dia da renovação | O certificado termina em | Dias restantes |
|---|---|---|
| 2027-07-01 | 2027-06-18 | 13 dias tarde demais |
| 2027-07-15 | 2027-09-03 | 50 |
| 2027-10-01 | 2027-09-17 | 14 dias tarde demais |

Ela também avisa: "If one renewal fails, the next try comes after the certificate has ended (at 90, 64 and 45 days)." Isto é, se uma renovação falha, a próxima tentativa só vem depois do fim do certificado. Esse job já não tinha uma segunda chance antes da mudança.

Aqui estão outras regras comuns, com o mesmo dia de emissão. Os números são os dias restantes na hora da renovação:

| Regra (linha de cron ou dias após a emissão) | Certificado de 90 dias | Certificado de 64 dias | Certificado de 45 dias |
|---|---|---|---|
| `0 0,12 * * *`, não forçada | restam 29 a 30 | restam 21 | restam 14 a 15 |
| `0 3 1 * *`, forçada | restam 59 a 74 | restam 33 a 48 | restam 14 a 29 |
| `0 3 1 */2 *`, forçada | restam 28 a 74 | **restam 2 no pior caso** | **17 tarde demais no pior caso** |
| 60 dias após a emissão | restam 30 | **restam 4** | **15 tarde demais** |
| 80 dias após a emissão | restam 10 | **16 tarde demais** | **35 tarde demais** |

Não tem certeza de quais dias uma linha realmente indica? O [Cron Expression Tester](/pt-br/cron-expression-tester/) lista as próximas execuções. Para `0 3 1,15 */3 *` em janeiro de 2027, são 15 de janeiro, 1º de abril, 15 de abril, 1º de julho e 15 de julho. O problema é o intervalo entre abril e julho. O post [Lendo expressões cron](/pt-br/blog/cron-expressions-explained/) cobre a sintaxe.

> **Atenção:** não corrija isso rodando o job forçado todos os dias. O Let's Encrypt permite [5 certificados para o mesmo conjunto de nomes em 7 dias](https://letsencrypt.org/docs/rate-limits/#new-certificates-per-exact-set-of-identifiers). Depois disso, uma renovação de que você realmente precisa também é recusada; só as renovações via ARI são [isentas](https://letsencrypt.org/docs/rate-limits/#ari-renewals).

## E se for um timer do systemd?

Pergunte ao systemd quando o timer roda da próxima vez. No Debian 13 com o pacote `certbot`:

```bash
systemctl list-timers --all certbot.timer
```

```text
NEXT                        LEFT LAST PASSED UNIT          ACTIVATES
Sat 2027-01-02 07:13:32 UTC  11h -         - certbot.timer certbot.service
```

A unit diz `OnCalendar=*-*-* 00,12:00:00`, ou seja, duas vezes por dia, mais um atraso aleatório de até 12 horas. A verificação de renovação só lê linhas de cron, então informe um timer assim como `0 0,12 * * *`. Ela não considera o atraso aleatório. Para outros calendários, veja [Migrando do cron para os timers do systemd](/pt-br/blog/cron-to-systemd-timers/).

> **Atenção:** o mesmo pacote também instala `/etc/cron.d/certbot`. Essa linha não faz nada enquanto o systemd está rodando, então encontrá-la não prova que uma renovação acontece. Olhe o timer.

## Qual versão do cliente você tem?

```bash
certbot --version
```

```text
certbot 4.0.0
```

| Cliente, com o número da versão | Renova por padrão |
|---|---|
| Certbot 4.1 e mais novos | Quando o ARI manda; senão, com [um terço da validade restante](https://eff-certbot.readthedocs.io/en/stable/using.html#renewing-certificates) ([changelog](https://github.com/certbot/certbot/blob/main/certbot/CHANGELOG.md)) |
| Certbot antes do 4.0 | [30 dias antes do fim](https://github.com/certbot/certbot/blob/main/certbot/CHANGELOG.md) |
| acme.sh a partir do 3.1.4 | [Quando o ARI manda](https://github.com/acmesh-official/acme.sh/releases) |
| acme.sh 3.1.3 | [30 dias após a emissão](https://github.com/acmesh-official/acme.sh/blob/3.1.3/acme.sh#L68), menos um dia |
| acme.sh até o 3.1.2 | [60 dias após a emissão](https://github.com/acmesh-official/acme.sh/blob/3.1.2/acme.sh#L68), menos um dia |

A última linha exige ação: com 64 dias, ela deixa 5 dias para novas tentativas, e com 45 dias é tarde demais. Atualize o acme.sh.

Um Certbot antigo não é uma emergência. "30 dias antes do fim" ainda funciona com 64 dias e com 45. Ele só renova com mais frequência do que precisa.

O Certbot 4.0.0, a versão do Debian 13, é um caso especial. O manual dele fala em um terço da validade. No nosso teste, o pacote do Debian deixou em paz um certificado de 64 dias quando restavam 31 e quis renová-lo quando restavam 29. O antigo padrão de 30 dias ainda estava ativo, e [os desenvolvedores do Certbot o removeram](https://github.com/certbot/certbot/pull/10306) para a 4.1.0. Isso não faz mal, porque ele renova cedo, não tarde.

## Onde mais se escondem números fixos?

O Let's Encrypt sugere procurar 83, 80 e 60 em cron jobs, scripts auxiliares e runbooks. Comece pelos jobs, como root:

```bash
grep -rnE 'certbot|acme\.sh' /etc/cron* /var/spool/cron
```

Na nossa máquina de teste, isso encontrou o job forçado ao lado do que vem com o pacote:

```text
/etc/cron.d/renew-certs:1:0 3 1,15 */3 * root certbot renew --force-renewal -q
```

Depois procure nas suas próprias anotações e scripts. Troque `runbooks/` pela sua pasta:

```bash
grep -rnwE '60|80|83' runbooks/
```

```text
runbooks/tls.md:1:Renew the shop certificate 80 days after issue.
```

Um lembrete no calendário não está em nenhum arquivo, então pergunte à pessoa que renova à mão.

## Como corrigir?

Deixe o job olhar com frequência e o cliente decidir:

```text
# BAD: fixed dates, up to 14 days too late at 64 days
0 3 1,15 */3 * root certbot renew --force-renewal -q

# FIXED: looks twice a day, renews only when it is due
0 0,12 * * * root certbot renew -q
```

O manual do Certbot acrescenta [uma pausa aleatória](https://eff-certbot.readthedocs.io/en/stable/using.html#setting-up-automated-renewal) antes do comando, para que nem todos os servidores perguntem no mesmo minuto. Se o seu pacote já tem um timer, apague a linha antiga e não acrescente nada.

Duas coisas ainda podem impedir uma renovação que vem a tempo:

- **O servidor web continua com o certificado antigo.** Um arquivo novo no disco não muda nada até um reload. Use o [`--deploy-hook`](https://eff-certbot.readthedocs.io/en/stable/using.html#renewing-certificates) do Certbot.
- **A verificação do domínio falha.** Com a reutilização reduzida a 10 dias, esperamos que quase toda renovação verifique o domínio de novo. Uma chave de DNS vencida ou uma porta 80 fechada há semanas aparece então na próxima renovação.

Se o certificado novo chega, mas os clientes recusam o nome, o problema é outro: veja [Certificado e nome não correspondem](/pt-br/blog/certificate-name-mismatch/).

## Como perceber uma renovação que falhou?

Verifique o certificado que o seu servidor realmente envia, não o arquivo:

```bash
openssl s_client -connect letsencrypt.org:443 -servername letsencrypt.org </dev/null 2>/dev/null \
  | openssl x509 -noout -dates
```

```text
notBefore=Dec  7 18:53:16 2026 GMT
notAfter=Mar  7 18:53:15 2027 GMT
```

Para um alerta, salve esse certificado como `cert.pem` e pergunte se ele termina dentro de 14 dias (1.209.600 segundos). Nesse caso, o comando sai com 1:

```bash
openssl x509 -in cert.pem -noout -checkend 1209600
```

```text
Certificate will not expire
```

Aqui a resposta é que o certificado não vai vencer nesse prazo. Olhe também o limite que você já usa. Um alerta com 30 dias restantes combina com um certificado de 90 dias. Com 64 dias, um cliente que renova com um terço restante só chega lá aos 21 dias, então o alerta dispara em todo ciclo saudável, até as pessoas o ignorarem. Nós usaríamos 14 dias agora e 10 quando os certificados valerem 45.

## O que verificar hoje?

1. Descubra o que inicia a renovação: um timer, uma linha de cron, um script ou uma pessoa.
2. Procure `--force-renewal` e os números 60, 80 e 83.
3. Rode `certbot --version`, ou o equivalente do seu cliente.
4. Coloque a regra na verificação de renovação e leia as respostas para 64 e 45 dias.
5. Troque datas fixas por uma verificação diária.
6. Garanta que o servidor web recarrega depois de uma renovação.
7. Configure o alerta abaixo de 21 dias.

A verificação de renovação no [Certificate Decoder](/pt-br/certificate-decoder/) roda no seu navegador. Ela testa a regra, não o seu servidor: não consegue ver se o job roda, se o ARI muda a data ou se o servidor web carrega o arquivo novo.

Qual dos seus certificados seria o primeiro a terminar sem ninguém olhando?
