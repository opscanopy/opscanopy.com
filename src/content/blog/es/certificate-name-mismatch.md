---
title: "El nombre del certificado no coincide: cinco mensajes"
description: "curl, Go, Node, Java y Chrome lo dicen de forma distinta, pero la causa es la misma: el certificado no incluye el nombre que usaste. Cómo verlo y arreglarlo."
pubDate: 2026-12-31
tags: ["tls", "debugging"]
lang: es
translationOf: "certificate-name-mismatch"
relatedTool:
  name: "Certificate Decoder"
  href: "/certificate-decoder"
---

![Una ventana de navegador y un certificado con un signo de desigualdad entre ambos: el nombre de la dirección no es ninguno de los nombres que incluye el certificado](/blog/certificate-name-mismatch-hero.svg)
<!-- keywords: primary: x509 certificate is valid for, not | secondaries: no alternative certificate subject name matches target host name, hostname/ip does not match certificate's altnames, err_cert_common_name_invalid | source: Google suggestions, 10 of 10 for the Go wording (2027-01-01) -->
<!-- insight: only Go and Node.js print the names the certificate does list; Node.js and Java still accept a certificate that has only a common name, which Go, Chrome and curl 8.24.0 refuse | serp-checked: 2027-01-01 -->

Pones un nombre nuevo delante de un servicio. El DNS resuelve, el puerto está abierto, al certificado le quedan meses y lo emitió una CA en la que confía todo el mundo. Entonces tu cliente de Go dice:

```text
Get "https://shop.example.com:18441/": tls: failed to verify certificate: x509: certificate is valid for www.example.com, example.com, not shop.example.com
```

En español: el certificado es válido para `www.example.com` y `example.com`, no para `shop.example.com`. El certificado *es* válido, pero para otro. Todo cliente TLS compara el nombre que pediste con los nombres escritos en el certificado, y el tuyo no está entre ellos.

> **TL;DR**
> - El cliente comprueba el nombre **de tu URL**, no el que el servidor cree tener.
> - Solo cuenta la lista subjectAltName. Go, Chrome y curl 8.24.0 rechazan un certificado que solo lleva common name; Node.js y Java todavía lo aceptan.
> - `*.example.com` cubre una sola etiqueta: `shop.example.com`, no `a.shop.example.com`. Una dirección IP necesita su propia entrada.
> - Antes de emitir nada nuevo, comprueba si el servidor envió siquiera el certificado correcto.

## ¿Qué imprime cada cliente?

Ejecutamos cinco clientes contra el mismo servidor. Su certificado incluye `www.example.com` y `example.com`, y la dirección es `https://shop.example.com:18441/`. El emisor es de confianza y las fechas están bien, así que el nombre es el único fallo.

| Cliente | Mensaje |
|---|---|
| curl 8.24.0 | `curl: (60) SSL: no alternative certificate subject name matches target hostname 'shop.example.com'` |
| Go 1.26.4 | `tls: failed to verify certificate: x509: certificate is valid for www.example.com, example.com, not shop.example.com` |
| Node.js 24.16.0 | `Hostname/IP does not match certificate's altnames: Host: shop.example.com. is not in the cert's altnames: DNS:www.example.com, DNS:example.com` |
| Java 25.0.5.1 | `javax.net.ssl.SSLHandshakeException: (certificate_unknown) No subject alternative DNS name matching shop.example.com found.` |
| Chrome 159 | `NET::ERR_CERT_COMMON_NAME_INVALID`, en la página "Your connection is not private" |

Los cinco dicen lo mismo: ningún nombre del certificado coincide con el nombre de host. Node.js usa el código de error `ERR_TLS_CERT_ALTNAME_INVALID`, que es lo que conviene comparar en el código. kubectl está escrito en Go, así que imprime el texto de Go después de `Unable to connect to the server:`. Python 3.13 dice `Hostname mismatch, certificate is not valid for 'shop.example.com'`, y `openssl s_client` dice `verify error:num=62:hostname mismatch` cuando le pasas `-verify_hostname`.

Fíjate en lo que los mensajes omiten. Go y Node.js enumeran los nombres del certificado, así que muchas veces ves el fallo en la propia línea del log. Chrome nombra uno de ellos en "Advanced". **curl y Java no nombran ninguno**, así que ahí tienes que mirar tú el certificado.

Hay dos errores vecinos que es fácil confundir con este. `certificate signed by unknown authority` trata de [quién firmó el certificado](/blog/x509-certificate-signed-by-unknown-authority/), y [`unable to get local issuer certificate`](/es/blog/unable-to-get-local-issuer-certificate/) es el mismo problema de confianza en palabras de OpenSSL. Cuando el nombre no coincide, la cadena está bien, así que añadir una CA no cambia nada.

## ¿Qué nombres tiene el certificado?

Pregúntale al servidor e imprime solo la lista de nombres:

```bash
openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName
```

```text
X509v3 Subject Alternative Name:
    DNS:www.example.com, DNS:example.com
```

Ahora compárala con la parte del host de tu URL, letra por letra. La mayoría de los casos terminan aquí: falta `www`, nadie pidió el nombre interno o staging recibió el certificado de producción.

Para los menos evidentes, copia el certificado en el [Certificate Decoder](/es/certificate-decoder/) y escribe el nombre en "Hostname to check". Te dice qué entrada se acercó y por qué no vale. Para `a.b.apps.example.com` frente a un comodín, responde:

> No SAN matches a.b.apps.example.com. \*.apps.example.com replaces exactly one label, so it covers b.apps.example.com but not a.b.apps.example.com.

Es decir: el comodín sustituye exactamente una etiqueta, así que cubre `b.apps.example.com`, pero no `a.b.apps.example.com`.

Debajo muestra lo que imprimen curl, Go, Node.js, Java y Chrome para este certificado y este nombre, de modo que puedes encontrar la línea de tu log. La comprobación se ejecuta en tu navegador. No se conecta a tu servidor, así que juzga el certificado que pegaste y no el que el servidor envía hoy.

## ¿Por qué falla un nombre que parece correcto?

El [RFC 9525](https://www.rfc-editor.org/rfc/rfc9525.html) contiene las reglas vigentes. Tres de ellas sorprenden a mucha gente.

**Un comodín cubre exactamente una etiqueta.** El RFC lo dice así: ["A wildcard in a presented identifier can only match one label"](https://www.rfc-editor.org/rfc/rfc9525.html#section-6.3).

| Nombre que usas | `*.apps.example.com` |
|---|---|
| `shop.apps.example.com` | coincide |
| `a.b.apps.example.com` | falla, dos etiquetas |
| `apps.example.com` | falla, ninguna etiqueta |

**Una dirección IP necesita su propia entrada.** Tiene que [coincidir exactamente con una entrada iPAddress](https://www.rfc-editor.org/rfc/rfc9525.html#section-6.2), y ningún nombre DNS ni comodín la sustituye. Go tiene un mensaje aparte para un certificado que no incluye ninguna: `cannot validate certificate for 10.0.0.5 because it doesn't contain any IP SANs`.

**El common name no cuenta.** El RFC dice que ["MUST NOT be used to identify a service"](https://www.rfc-editor.org/rfc/rfc9525.html#section-2), es decir, que no debe usarse para identificar un servicio. Así que `CN=shop.example.com` en el sujeto no ayuda si falta la lista SAN.

## ¿Por qué funciona en Node y falla en Chrome?

Porque los clientes abandonaron el common name en momentos distintos, y algunos todavía no lo han hecho. Dimos a los mismos cinco clientes un certificado con `CN=shop.example.com` y sin subjectAltName:

| Cliente | Resultado |
|---|---|
| Chrome 159 | lo rechaza; [ignora el common name desde la versión 58](https://developer.chrome.com/blog/chrome-58-deprecations) |
| Go 1.26.4 | lo rechaza: `x509: certificate relies on legacy Common Name field, use SANs instead` |
| curl 8.24.0 | lo rechaza, con el mismo texto de arriba |
| Node.js 24.16.0 | **lo acepta** |
| Java 25.0.5.1 | **lo acepta** |

Go [desactivó esa alternativa en la 1.15](https://go.dev/doc/go1.15#commonname) y [eliminó en la 1.17 el interruptor que la recuperaba](https://go.dev/doc/go1.17). curl compilado con OpenSSL no los siguió hasta la [8.24.0, publicada el 9 de diciembre de 2026](https://curl.se/ch/8.24.0.html).

> **Cuidado:** si un health check con curl empieza a fallar después de actualizar una imagen y nadie ha tocado el certificado, comprueba si le falta la lista SAN. curl 8.23.0 lo aceptaba; 8.24.0, no.

La solución es la misma para todos: vuelve a emitir el certificado con el nombre en subjectAltName.

## ¿El servidor está enviando el certificado equivocado?

A veces el certificado correcto existe y llega otro. Los servidores que alojan varios nombres eligen por SNI, el nombre que el cliente envía al principio del handshake. Si no hay coincidencia, no hay nada con lo que elegir y recibes uno por defecto. nginx lo describe para su propia configuración: si un cliente no envía ningún nombre, [se usa la configuración TLS del servidor por defecto](https://nginx.org/en/docs/http/configuring_https_servers.html).

**Señal:** ejecuta el comando dos veces, una con el nombre y otra sin él, y compara las listas.

```bash
# with the name
openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName

# without any name
openssl s_client -connect shop.example.com:443 -noservername </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName
```

Si las dos imprimen la misma lista equivocada, lo más probable es que el servidor no tenga ninguna entrada para tu nombre y recurra a la que tiene por defecto. Si la segunda no encuentra ningún certificado, el servidor rechaza a los clientes que no envían un nombre, y eso está bien.

**Solución:** corrige el enrutamiento, no el certificado. En nginx, busca un `server_name` que no incluya tu host. En un [Ingress de Kubernetes](https://kubernetes.io/docs/concepts/services-networking/ingress/#tls), comprueba que el host aparece en `tls.hosts` y que `secretName` apunta al secret correcto. TLS, SNI y el handshake se explican en [Networking for DevOps](/learn/guides/networking-for-devops/) (en inglés).

## ¿Cómo añades el nombre que falta?

**Un certificado de prueba con OpenSSL.** `-addext` escribe la lista:

```bash
openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 30 \
  -subj "/CN=shop.example.com" \
  -addext "subjectAltName=DNS:shop.example.com,DNS:*.apps.example.com,IP:10.0.0.5"
```

En Git Bash sobre Windows, pon `MSYS_NO_PATHCONV=1` delante. Si no, la shell convierte `/CN=…` en una ruta de archivo y OpenSSL rechaza el sujeto. Hay más comandos como este en la [chuleta de OpenSSL](/cheatsheets/openssl/) (en inglés).

**cert-manager.** Los nombres van en `dnsNames` y las direcciones en `ipAddresses`. Su documentación [desaconseja `commonName` para los nombres DNS](https://cert-manager.io/docs/usage/certificate/).

```yaml
spec:
  secretName: shop-tls
  dnsNames:
    - shop.example.com
    - www.example.com
  ipAddresses:
    - 10.0.0.5
```

**El servidor de la API de Kubernetes con kubeadm.** Añade el nombre a [`apiServer.certSANs`](https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/) en la `ClusterConfiguration`. Después hay que volver a crear el certificado, y `kubeadm certs renew` no lo hará: [toma los nombres del certificado existente](https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/). Saca los antiguos `apiserver.crt` y `apiserver.key` de `/etc/kubernetes/pki`, ejecuta [`kubeadm init phase certs apiserver`](https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init-phase/) con tu archivo de configuración y reinicia el servidor de la API. Esto no lo hemos ejecutado en un clúster, así que pruébalo antes en uno de pruebas.

**Comprueba** el archivo antes de instalarlo, sin servidor:

```bash
openssl x509 -in cert.pem -noout -checkhost shop.example.com
```

```text
Hostname shop.example.com does match certificate
```

OpenSSL confirma así que el nombre de host coincide con el certificado. Después de instalarlo, vuelve a ejecutar el comando `s_client` de más arriba. Un archivo nuevo en el disco no cambia nada hasta que el servidor lo carga.

## ¿Por qué desactivar la comprobación no es una solución?

`curl -k`, `InsecureSkipVerify: true` en Go, `NODE_TLS_REJECT_UNAUTHORIZED=0` en Node.js y un `HostnameVerifier` de Java que siempre devuelve `true` hacen desaparecer el mensaje. Los tres primeros desactivan algo más que el nombre: el propio comentario de Go dice que entonces acepta ["any certificate presented by the server and any host name in that certificate"](https://github.com/golang/go/blob/go1.26.4/src/crypto/tls/common.go#L707-L713), es decir, cualquier certificado que presente el servidor y cualquier nombre de host que contenga.

Si tienes que llegar a un servidor por una dirección que el certificado no incluye, di qué nombre esperas y mantén la comprobación activa. En curl es `--resolve shop.example.com:443:10.0.0.5`, en kubectl `--tls-server-name` y en Go `tls.Config.ServerName`.

## ¿Qué deberías comprobar, y en qué orden?

1. Lee el host de tu URL, no el que tienes en la cabeza.
2. Imprime la lista subjectAltName que envía el servidor.
3. Lista correcta, pero falta el nombre: cuenta las etiquetas que cubre el comodín y busca una entrada de IP si usas una dirección.
4. Lista equivocada: corrige SNI, `server_name` o el Ingress, y deja el certificado en paz.
5. No hay lista: vuelve a emitirlo con subjectAltName. No confíes en que Node.js o Java lo acepten.
6. Comprueba el archivo nuevo con `-checkhost`, instálalo, recarga el servidor y repite el paso 2.

Si tienes el certificado pero no el servidor, pégalo en el [Certificate Decoder](/es/certificate-decoder/) y prueba todos los nombres que usan tus clientes, también los internos, antes de que pase a producción.

¿Qué nombre le faltaba a tu último certificado: el que lleva `www`, el interno o la dirección IP que alguien había escrito en un archivo de configuración?
