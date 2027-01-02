---
title: "Certificado e nome não correspondem: cinco mensagens de erro"
description: "curl, Go, Node, Java e Chrome dizem de formas diferentes, mas a causa é a mesma: o certificado não lista o nome que você usou. Como verificar e corrigir."
pubDate: 2026-12-31
tags: ["tls", "debugging"]
lang: pt-br
translationOf: "certificate-name-mismatch"
relatedTool:
  name: "Certificate Decoder"
  href: "/certificate-decoder"
---

![Uma janela de navegador e um certificado com um sinal de diferente entre eles: o nome no endereço não é um dos nomes que o certificado lista](/blog/certificate-name-mismatch-hero.svg)
<!-- keywords: primary: x509 certificate is valid for, not | secondaries: no alternative certificate subject name matches target host name, hostname/ip does not match certificate's altnames, err_cert_common_name_invalid | source: Google suggestions, 10 of 10 for the Go wording (2027-01-01) -->
<!-- insight: only Go and Node.js print the names the certificate does list; Node.js and Java still accept a certificate that has only a common name, which Go, Chrome and curl 8.24.0 refuse | serp-checked: 2027-01-01 -->

Você coloca um nome novo na frente de um serviço. O DNS resolve, a porta está aberta, faltam meses para o certificado vencer e ele vem de uma CA em que todo mundo confia. Aí o seu cliente em Go diz:

```text
Get "https://shop.example.com:18441/": tls: failed to verify certificate: x509: certificate is valid for www.example.com, example.com, not shop.example.com
```

Em português: o certificado vale para os dois primeiros nomes, não para o último. Ele *é* válido, só que para outro. Todo cliente TLS compara o nome que você pediu com os nomes escritos no certificado, e o seu não está entre eles.

> **TL;DR**
> - O cliente verifica o nome **na sua URL**, não o nome que o servidor acha que tem.
> - Só a lista subjectAltName conta. Um common name sozinho é recusado pelo Go, pelo Chrome e pelo curl 8.24.0, mas ainda é aceito pelo Node.js e pelo Java.
> - `*.example.com` cobre um único rótulo: `shop.example.com`, mas não `a.shop.example.com`. Um endereço IP precisa da própria entrada.
> - Antes de emitir qualquer coisa nova, verifique se o servidor enviou mesmo o certificado certo.

## O que cada cliente mostra?

Rodamos cinco clientes contra o mesmo servidor. O certificado dele lista `www.example.com` e `example.com`, e o endereço é `https://shop.example.com:18441/`. O emissor é confiável e as datas estão certas, então o nome é o único problema. Todas as mensagens dizem a mesma coisa: esse nome não está no certificado.

| Cliente | Mensagem |
|---|---|
| curl 8.24.0 | `curl: (60) SSL: no alternative certificate subject name matches target hostname 'shop.example.com'` |
| Go 1.26.4 | `tls: failed to verify certificate: x509: certificate is valid for www.example.com, example.com, not shop.example.com` |
| Node.js 24.16.0 | `Hostname/IP does not match certificate's altnames: Host: shop.example.com. is not in the cert's altnames: DNS:www.example.com, DNS:example.com` |
| Java 25.0.5.1 | `javax.net.ssl.SSLHandshakeException: (certificate_unknown) No subject alternative DNS name matching shop.example.com found.` |
| Chrome 159 | `NET::ERR_CERT_COMMON_NAME_INVALID`, na página de aviso de que a conexão não é particular ("Your connection is not private") |

O Node.js define o código de erro `ERR_TLS_CERT_ALTNAME_INVALID`, que é a parte que vale a pena testar no código. O kubectl é escrito em Go, então mostra o texto do Go depois de `Unable to connect to the server:`. O Python 3.13 diz `Hostname mismatch, certificate is not valid for 'shop.example.com'`, e o `openssl s_client` diz `verify error:num=62:hostname mismatch` quando você passa `-verify_hostname`.

Repare no que as mensagens deixam de fora. Go e Node.js listam os nomes do certificado, então muitas vezes dá para ver o problema na própria linha do log. O Chrome cita um deles em "Advanced" (Avançado). **curl e Java não citam nenhum**, então com eles você precisa olhar o certificado.

Dois erros vizinhos são fáceis de confundir com este. `certificate signed by unknown authority` trata de [quem assinou o certificado](/blog/x509-certificate-signed-by-unknown-authority/), e [`unable to get local issuer certificate`](/pt-br/blog/unable-to-get-local-issuer-certificate/) é o mesmo problema de confiança nas palavras do OpenSSL. Quando o nome não corresponde, a cadeia está certa, então adicionar uma CA não muda nada.

## Quais nomes estão no certificado?

Pergunte ao servidor e mostre só a lista de nomes:

```bash
openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName
```

```text
X509v3 Subject Alternative Name:
    DNS:www.example.com, DNS:example.com
```

Agora compare com a parte do host na sua URL, letra por letra. A maioria dos casos termina aqui: falta o `www`, o nome interno nunca foi pedido, ou o staging recebeu o certificado de produção.

Para os menos óbvios, copie o certificado para o [Certificate Decoder](/pt-br/certificate-decoder/) e digite o nome em "Hostname to check" (nome de host a verificar). Ele diz qual entrada chegou perto e por que ela falha. Para `a.b.apps.example.com` contra um wildcard, a resposta é:

> No SAN matches a.b.apps.example.com. \*.apps.example.com replaces exactly one label, so it covers b.apps.example.com but not a.b.apps.example.com.

Ou seja: o wildcard substitui exatamente um rótulo, e aqui são dois. Abaixo disso, a ferramenta mostra o que curl, Go, Node.js, Java e Chrome dizem para esse certificado e esse nome, então você pode comparar com a linha do seu log. A verificação roda no seu navegador. Ela não se conecta ao seu servidor, então avalia o certificado que você colou, e não o que o servidor envia hoje.

## Por que um nome que parece certo ainda falha?

A [RFC 9525](https://www.rfc-editor.org/rfc/rfc9525.html) contém as regras atuais. Três delas surpreendem muita gente.

**Um wildcard cobre exatamente um rótulo.** Nas palavras da RFC: ["A wildcard in a presented identifier can only match one label"](https://www.rfc-editor.org/rfc/rfc9525.html#section-6.3).

| Nome que você usa | `*.apps.example.com` |
|---|---|
| `shop.apps.example.com` | corresponde |
| `a.b.apps.example.com` | falha, dois rótulos |
| `apps.example.com` | falha, nenhum rótulo |

**Um endereço IP precisa da própria entrada.** Ele tem que [corresponder exatamente a uma entrada iPAddress](https://www.rfc-editor.org/rfc/rfc9525.html#section-6.2), e nenhum nome DNS ou wildcard a substitui. O Go tem uma mensagem separada para um certificado sem nenhuma entrada de IP: `cannot validate certificate for 10.0.0.5 because it doesn't contain any IP SANs`.

**O common name não conta.** A RFC diz que ele ["MUST NOT be used to identify a service"](https://www.rfc-editor.org/rfc/rfc9525.html#section-2), ou seja, não pode ser usado para identificar um serviço. Portanto, `CN=shop.example.com` no subject não ajuda se a lista SAN não existe.

## Por que funciona no Node e falha no Chrome?

Porque os clientes abandonaram o common name em momentos diferentes, e alguns ainda não o fizeram. Demos aos mesmos cinco clientes um certificado com `CN=shop.example.com` e sem subjectAltName:

| Cliente | Resultado |
|---|---|
| Chrome 159 | recusa; [ignora o common name desde a versão 58](https://developer.chrome.com/blog/chrome-58-deprecations) |
| Go 1.26.4 | recusa: `x509: certificate relies on legacy Common Name field, use SANs instead` |
| curl 8.24.0 | recusa, com o mesmo texto de cima |
| Node.js 24.16.0 | **aceita** |
| Java 25.0.5.1 | **aceita** |

O Go [desligou esse recurso na versão 1.15](https://go.dev/doc/go1.15#commonname) e [removeu na 1.17 a opção que o trazia de volta](https://go.dev/doc/go1.17). O curl compilado com OpenSSL só fez o mesmo na [8.24.0, lançada em 9 de dezembro de 2026](https://curl.se/ch/8.24.0.html).

> **Atenção:** se um health check com curl começa a falhar depois da atualização de uma imagem e ninguém mexeu no certificado, veja se falta a lista SAN. O curl 8.23.0 aceitava esse certificado, o 8.24.0 não aceita.

A correção é a mesma para todos: emita o certificado de novo, com o nome em subjectAltName.

## O servidor está enviando o certificado errado?

Às vezes o certificado certo existe, mas chega outro. Servidores que hospedam vários nomes escolhem pelo SNI, o nome que o cliente envia no início do handshake. Sem correspondência não há critério de escolha, e você recebe um padrão. O nginx descreve isso para a própria configuração: se o cliente não envia nome, [vale a configuração TLS do servidor padrão](https://nginx.org/en/docs/http/configuring_https_servers.html).

**Sinal:** rode o comando duas vezes, uma com o nome e outra sem, e compare as listas.

```bash
# with the name
openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName

# without any name
openssl s_client -connect shop.example.com:443 -noservername </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName
```

Se os dois mostram a mesma lista errada, o servidor provavelmente não tem entrada para o seu nome e cai no padrão. Se o segundo não encontra certificado, o servidor recusa clientes que não enviam nome, e isso não é problema.

**Correção:** acerte o roteamento, não o certificado. No nginx, procure um `server_name` que não inclui o seu host. Num [Ingress do Kubernetes](https://kubernetes.io/docs/concepts/services-networking/ingress/#tls), confira se o host está em `tls.hosts` e se `secretName` aponta para o secret certo. TLS, SNI e o handshake são explicados em [Networking for DevOps](/learn/guides/networking-for-devops/) (em inglês).

## Como adicionar o nome que falta?

**Um certificado de teste com OpenSSL.** `-addext` grava a lista:

```bash
openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 30 \
  -subj "/CN=shop.example.com" \
  -addext "subjectAltName=DNS:shop.example.com,DNS:*.apps.example.com,IP:10.0.0.5"
```

No Git Bash do Windows, coloque `MSYS_NO_PATHCONV=1` na frente. Sem isso, o shell transforma `/CN=…` num caminho de arquivo e o OpenSSL rejeita o subject. Há mais comandos desse tipo no [cheat sheet de OpenSSL](/cheatsheets/openssl/) (em inglês).

**cert-manager.** Os nomes vão em `dnsNames` e os endereços em `ipAddresses`. A documentação [desaconselha `commonName` para nomes DNS](https://cert-manager.io/docs/usage/certificate/).

```yaml
spec:
  secretName: shop-tls
  dnsNames:
    - shop.example.com
    - www.example.com
  ipAddresses:
    - 10.0.0.5
```

**O servidor de API do Kubernetes com kubeadm.** Adicione o nome a [`apiServer.certSANs`](https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/) em `ClusterConfiguration`. Depois o certificado precisa ser gerado de novo, e `kubeadm certs renew` não faz isso: ele [pega os nomes do certificado existente](https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/). Tire os arquivos antigos `apiserver.crt` e `apiserver.key` de `/etc/kubernetes/pki`, rode [`kubeadm init phase certs apiserver`](https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init-phase/) com o seu arquivo de configuração e reinicie o servidor de API. Não executamos este caso num cluster, então teste antes num cluster de testes.

**Verifique** antes de instalar o arquivo, sem servidor:

```bash
openssl x509 -in cert.pem -noout -checkhost shop.example.com
```

```text
Hostname shop.example.com does match certificate
```

A resposta diz que o nome corresponde ao certificado. Depois da instalação, rode de novo o comando `s_client` de cima. Um arquivo novo no disco não muda nada até o servidor carregá-lo.

## Por que desligar a verificação não é uma correção?

`curl -k`, `InsecureSkipVerify: true` no Go, `NODE_TLS_REJECT_UNAUTHORIZED=0` no Node.js e um `HostnameVerifier` em Java que sempre devolve `true` fazem a mensagem sumir. Os três primeiros desligam mais do que o nome: o comentário no próprio código do Go diz que ele passa a aceitar ["any certificate presented by the server and any host name in that certificate"](https://github.com/golang/go/blob/go1.26.4/src/crypto/tls/common.go#L707-L713), isto é, qualquer certificado e qualquer nome de host nele.

Se você precisa acessar um servidor por um endereço que o certificado não lista, diga qual nome espera e mantenha a verificação ligada. No curl isso é `--resolve shop.example.com:443:10.0.0.5`, no kubectl `--tls-server-name`, no Go `tls.Config.ServerName`.

## O que verificar, em ordem?

1. Leia o host que está na sua URL, não o que está na sua cabeça.
2. Mostre a lista subjectAltName que o servidor envia.
3. Lista certa, nome ausente: conte os rótulos sob o wildcard e, se você usa um endereço, procure uma entrada de IP.
4. Lista errada: corrija o SNI, o `server_name` ou o Ingress e deixe o certificado em paz.
5. Nenhuma lista: emita de novo com subjectAltName. Não conte com o fato de Node.js ou Java aceitarem.
6. Verifique o arquivo novo com `-checkhost`, instale-o, recarregue o servidor e repita o passo 2.

Se você tem o certificado, mas não o servidor, cole-o no [Certificate Decoder](/pt-br/certificate-decoder/) e teste todos os nomes que os seus clientes usam, inclusive os internos, antes de ele ir para produção.

Qual nome faltou no seu último certificado: o com `www`, o interno ou o endereço IP que alguém digitou num arquivo de configuração?
