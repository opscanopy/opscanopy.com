---
title: "Certificate name mismatch: one cause, five error messages"
description: "curl, Go, Node, Java and Chrome word it differently, but the cause is the same: the certificate does not list the name you used. How to check it and fix it."
pubDate: 2026-12-31
tags: ["tls", "debugging"]
relatedTool:
  name: "Certificate Decoder"
  href: "/certificate-decoder"
---

![A browser window and a certificate with a not-equal sign between them: the name in the address is not one of the names the certificate lists](/blog/certificate-name-mismatch-hero.svg)
<!-- keywords: primary: x509 certificate is valid for, not | secondaries: no alternative certificate subject name matches target host name, hostname/ip does not match certificate's altnames, err_cert_common_name_invalid | source: Google suggestions, 10 of 10 for the Go wording (2027-01-01) -->
<!-- insight: only Go and Node.js print the names the certificate does list; Node.js and Java still accept a certificate that has only a common name, which Go, Chrome and curl 8.24.0 refuse | serp-checked: 2027-01-01 -->

You put a new name in front of a service. DNS resolves, the port is open, the certificate is months from expiry and comes from a CA everybody trusts. Then your Go client says:

```text
Get "https://shop.example.com:18441/": tls: failed to verify certificate: x509: certificate is valid for www.example.com, example.com, not shop.example.com
```

The certificate *is* valid. It is valid for somebody else. Every TLS client compares the name you asked for with the names written in the certificate, and yours is not among them.

> **TL;DR**
> - The client checks the name **in your URL**, not the name the server thinks it has.
> - Only the subjectAltName list counts. A common name on its own is refused by Go, Chrome and curl 8.24.0, but still accepted by Node.js and Java.
> - `*.example.com` covers one label: `shop.example.com`, not `a.shop.example.com`. An IP address needs its own entry.
> - Before you issue anything new, check whether the server sent the right certificate at all.

## What does each client print?

We ran five clients against the same server. Its certificate lists `www.example.com` and `example.com`, and the address is `https://shop.example.com:18441/`. The issuer is trusted and the dates are fine, so the name is the only fault.

| Client | Message |
|---|---|
| curl 8.24.0 | `curl: (60) SSL: no alternative certificate subject name matches target hostname 'shop.example.com'` |
| Go 1.26.4 | `tls: failed to verify certificate: x509: certificate is valid for www.example.com, example.com, not shop.example.com` |
| Node.js 24.16.0 | `Hostname/IP does not match certificate's altnames: Host: shop.example.com. is not in the cert's altnames: DNS:www.example.com, DNS:example.com` |
| Java 25.0.5.1 | `javax.net.ssl.SSLHandshakeException: (certificate_unknown) No subject alternative DNS name matching shop.example.com found.` |
| Chrome 159 | `NET::ERR_CERT_COMMON_NAME_INVALID`, on the page "Your connection is not private" |

Node.js sets the error code `ERR_TLS_CERT_ALTNAME_INVALID`, which is the part worth matching in code. kubectl is written in Go, so it prints the Go text after `Unable to connect to the server:`. Python 3.13 says `Hostname mismatch, certificate is not valid for 'shop.example.com'`, and `openssl s_client` says `verify error:num=62:hostname mismatch` when you give it `-verify_hostname`.

Look at what the messages leave out. Go and Node.js list the names in the certificate, so you can often see the fault in the log line. Chrome names one of them under "Advanced". **curl and Java name none**, so there you have to look at the certificate yourself.

Two neighbours are easy to confuse with this one. `certificate signed by unknown authority` is about [who signed the certificate](/blog/x509-certificate-signed-by-unknown-authority/), and [`unable to get local issuer certificate`](/blog/unable-to-get-local-issuer-certificate/) is the same trust problem in OpenSSL's words. In a name mismatch the chain is fine, so adding a CA changes nothing.

## Which names does the certificate have?

Ask the server and print only the name list:

```bash
openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName
```

```text
X509v3 Subject Alternative Name:
    DNS:www.example.com, DNS:example.com
```

Now compare it with the host part of your URL, letter by letter. Most mismatches end here: `www` is missing, the internal name was never requested, or staging got the production certificate.

For the less obvious ones, copy the certificate into the [Certificate Decoder](/certificate-decoder/) and type the name under "Hostname to check". It tells you which entry came close and why it fails. For `a.b.apps.example.com` against a wildcard, it answers:

> No SAN matches a.b.apps.example.com. \*.apps.example.com replaces exactly one label, so it covers b.apps.example.com but not a.b.apps.example.com.

Below that it shows what curl, Go, Node.js, Java and Chrome print for this certificate and this name, so you can match the line in your log. The check runs in your browser. It does not connect to your server, so it judges the certificate you pasted, and not the one the server sends today.

## Why does the right-looking name still fail?

[RFC 9525](https://www.rfc-editor.org/rfc/rfc9525.html) holds the current rules. Three of them surprise people.

**A wildcard covers exactly one label.** ["A wildcard in a presented identifier can only match one label"](https://www.rfc-editor.org/rfc/rfc9525.html#section-6.3).

| Name you use | `*.apps.example.com` |
|---|---|
| `shop.apps.example.com` | matches |
| `a.b.apps.example.com` | fails, two labels |
| `apps.example.com` | fails, no label |

**An IP address needs its own entry.** It has to [match an iPAddress entry exactly](https://www.rfc-editor.org/rfc/rfc9525.html#section-6.2), and no DNS name or wildcard stands in for it. Go has a separate message for a certificate without any: `cannot validate certificate for 10.0.0.5 because it doesn't contain any IP SANs`.

**The common name does not count.** The RFC says it ["MUST NOT be used to identify a service"](https://www.rfc-editor.org/rfc/rfc9525.html#section-2). So `CN=shop.example.com` in the subject does not help if the SAN list is missing.

## Why does it work in Node and fail in Chrome?

Because clients dropped the common name at different times, and some have not. We gave the same five clients a certificate with `CN=shop.example.com` and no subjectAltName:

| Client | Result |
|---|---|
| Chrome 159 | refuses; it has [ignored the common name since version 58](https://developer.chrome.com/blog/chrome-58-deprecations) |
| Go 1.26.4 | refuses: `x509: certificate relies on legacy Common Name field, use SANs instead` |
| curl 8.24.0 | refuses, with the same text as above |
| Node.js 24.16.0 | **accepts** |
| Java 25.0.5.1 | **accepts** |

Go [turned the fallback off in 1.15](https://go.dev/doc/go1.15#commonname) and [removed the switch that brought it back in 1.17](https://go.dev/doc/go1.17). curl built with OpenSSL followed only in [8.24.0, released on 9 December 2026](https://curl.se/ch/8.24.0.html).

> **Gotcha:** if a health check with curl starts to fail after an image update and nobody touched the certificate, check it for a missing SAN list. curl 8.23.0 accepted it, and 8.24.0 does not.

The repair is the same for all of them: issue the certificate again, with the name in subjectAltName.

## Is the server sending the wrong certificate?

Sometimes the right certificate exists and another one arrives. Servers that host several names choose by SNI, the name the client sends at the start of the handshake. Without a match there is nothing to choose by, and you get a default. nginx describes this for its own setup: if a client sends no name, [the default server's TLS configuration is used](https://nginx.org/en/docs/http/configuring_https_servers.html).

**Tell:** run the command twice, once with the name and once without, and compare the lists.

```bash
# with the name
openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName

# without any name
openssl s_client -connect shop.example.com:443 -noservername </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName
```

If both print the same wrong list, the server probably has no entry for your name and falls back to its default. If the second finds no certificate, the server refuses clients that send no name, which is fine.

**Fix:** correct the routing, not the certificate. In nginx, look for a `server_name` that does not include your host. In a [Kubernetes Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/#tls), check that the host stands under `tls.hosts` and that `secretName` points to the right secret. TLS, SNI and the handshake are covered in [Networking for DevOps](/learn/guides/networking-for-devops/).

## How do you add the missing name?

**A test certificate with OpenSSL.** `-addext` writes the list:

```bash
openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 30 \
  -subj "/CN=shop.example.com" \
  -addext "subjectAltName=DNS:shop.example.com,DNS:*.apps.example.com,IP:10.0.0.5"
```

In Git Bash on Windows, put `MSYS_NO_PATHCONV=1` in front. Otherwise the shell turns `/CN=…` into a file path and OpenSSL rejects the subject. More commands like this are in the [OpenSSL cheat sheet](/cheatsheets/openssl/).

**cert-manager.** Names go into `dnsNames` and addresses into `ipAddresses`. Its documentation [advises against `commonName` for DNS names](https://cert-manager.io/docs/usage/certificate/).

```yaml
spec:
  secretName: shop-tls
  dnsNames:
    - shop.example.com
    - www.example.com
  ipAddresses:
    - 10.0.0.5
```

**The Kubernetes API server with kubeadm.** Add the name to [`apiServer.certSANs`](https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/) in the `ClusterConfiguration`. Then the certificate has to be made again, and `kubeadm certs renew` will not do it: it [takes the names from the existing certificate](https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/). Move the old `apiserver.crt` and `apiserver.key` out of `/etc/kubernetes/pki`, run [`kubeadm init phase certs apiserver`](https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init-phase/) with your config file, and restart the API server. We have not run this one on a cluster, so try it on a test cluster first.

**Verify** before you install the file, without a server:

```bash
openssl x509 -in cert.pem -noout -checkhost shop.example.com
```

```text
Hostname shop.example.com does match certificate
```

After the install, run the `s_client` command from above again. A new file on disk changes nothing until the server loads it.

## Why is switching the check off not a fix?

`curl -k`, `InsecureSkipVerify: true` in Go, `NODE_TLS_REJECT_UNAUTHORIZED=0` in Node.js and a Java `HostnameVerifier` that always returns `true` all make the message go away. The first three switch off more than the name: Go's own comment says that it then accepts ["any certificate presented by the server and any host name in that certificate"](https://github.com/golang/go/blob/go1.26.4/src/crypto/tls/common.go#L707-L713).

If you must reach a server by an address that the certificate does not list, say which name you expect and keep the check on. In curl that is `--resolve shop.example.com:443:10.0.0.5`, in kubectl `--tls-server-name`, in Go `tls.Config.ServerName`.

## What should you check, in order?

1. Read the host in your URL, not the one in your head.
2. Print the subjectAltName list the server sends.
3. Right list, name missing: count the labels under a wildcard, and look for an IP entry if you use an address.
4. Wrong list: fix SNI, `server_name` or the Ingress, and leave the certificate alone.
5. No list at all: issue it again with subjectAltName. Do not rely on Node.js or Java accepting it.
6. Check the new file with `-checkhost`, install it, reload the server and repeat step 2.

If you have the certificate but not the server, paste it into the [Certificate Decoder](/certificate-decoder/) and try every name your clients use, internal ones included, before it goes live.

Which name did your last certificate miss: the one with `www`, the internal one, or the IP address somebody had typed into a config file?
