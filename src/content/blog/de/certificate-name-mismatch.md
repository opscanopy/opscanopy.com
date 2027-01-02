---
title: "Zertifikat passt nicht zum Hostnamen: fünf Fehlermeldungen"
description: "curl, Go, Node, Java und Chrome sagen es verschieden, die Ursache ist gleich: Dein Name steht nicht im Zertifikat. So prüfst und behebst du das."
pubDate: 2026-12-31
tags: ["tls", "debugging"]
lang: de
translationOf: "certificate-name-mismatch"
relatedTool:
  name: "Certificate Decoder"
  href: "/certificate-decoder"
---

![Ein Browserfenster und ein Zertifikat, dazwischen ein Ungleichheitszeichen: Der Name in der Adresse gehört nicht zu den Namen, die das Zertifikat aufführt](/blog/certificate-name-mismatch-hero.svg)
<!-- keywords: primary: x509 certificate is valid for, not | secondaries: no alternative certificate subject name matches target host name, hostname/ip does not match certificate's altnames, err_cert_common_name_invalid | source: Google suggestions, 10 of 10 for the Go wording (2027-01-01) -->
<!-- insight: only Go and Node.js print the names the certificate does list; Node.js and Java still accept a certificate that has only a common name, which Go, Chrome and curl 8.24.0 refuse | serp-checked: 2027-01-01 -->

Du setzt einen neuen Namen vor einen Dienst. DNS löst auf, der Port ist offen, das Zertifikat läuft erst in Monaten ab und stammt von einer CA, der alle vertrauen. Dann meldet dein Go-Client:

```text
Get "https://shop.example.com:18441/": tls: failed to verify certificate: x509: certificate is valid for www.example.com, example.com, not shop.example.com
```

Auf Deutsch: Das Zertifikat gilt für `www.example.com` und `example.com`, nicht für `shop.example.com`. Es *ist* also gültig, nur eben für jemand anderen. Jeder TLS-Client vergleicht den Namen, den du aufgerufen hast, mit den Namen im Zertifikat, und deiner ist nicht dabei.

> **TL;DR**
> - Der Client prüft den Namen **in deiner URL**, nicht den Namen, den der Server zu haben glaubt.
> - Es zählt nur die subjectAltName-Liste. Einen Common Name allein lehnen Go, Chrome und curl 8.24.0 ab, Node.js und Java akzeptieren ihn noch.
> - `*.example.com` deckt genau ein Label ab: `shop.example.com`, aber nicht `a.shop.example.com`. Eine IP-Adresse braucht einen eigenen Eintrag.
> - Bevor du etwas Neues ausstellst: Prüfe, ob der Server überhaupt das richtige Zertifikat geschickt hat.

## Was gibt welcher Client aus?

Wir haben fünf Clients gegen denselben Server laufen lassen. Sein Zertifikat führt `www.example.com` und `example.com` auf, die Adresse lautet `https://shop.example.com:18441/`. Der Aussteller ist vertrauenswürdig, die Daten stimmen, der Name ist also der einzige Fehler.

| Client | Meldung |
|---|---|
| curl 8.24.0 | `curl: (60) SSL: no alternative certificate subject name matches target hostname 'shop.example.com'` |
| Go 1.26.4 | `tls: failed to verify certificate: x509: certificate is valid for www.example.com, example.com, not shop.example.com` |
| Node.js 24.16.0 | `Hostname/IP does not match certificate's altnames: Host: shop.example.com. is not in the cert's altnames: DNS:www.example.com, DNS:example.com` |
| Java 25.0.5.1 | `javax.net.ssl.SSLHandshakeException: (certificate_unknown) No subject alternative DNS name matching shop.example.com found.` |
| Chrome 159 | `NET::ERR_CERT_COMMON_NAME_INVALID`, auf der Seite „Your connection is not private“ |

Alle fünf sagen dasselbe: Der Name stimmt nicht überein. Node.js setzt den Fehlercode `ERR_TLS_CERT_ALTNAME_INVALID`; wenn du den Fehler im Code abfängst, prüfe auf diesen. kubectl ist in Go geschrieben und gibt deshalb den Go-Text nach `Unable to connect to the server:` aus. Python 3.13 sagt `Hostname mismatch, certificate is not valid for 'shop.example.com'`, und `openssl s_client` sagt `verify error:num=62:hostname mismatch`, wenn du `-verify_hostname` angibst.

Achte darauf, was die Meldungen weglassen. Go und Node.js zählen die Namen im Zertifikat auf, du siehst den Fehler also oft schon in der Logzeile. Chrome nennt einen davon unter „Advanced“. **curl und Java nennen keinen**, dort musst du dir das Zertifikat selbst ansehen.

Zwei Nachbarn werden leicht damit verwechselt. Bei `certificate signed by unknown authority` geht es darum, [wer das Zertifikat signiert hat](/blog/x509-certificate-signed-by-unknown-authority/), und [`unable to get local issuer certificate`](/de/blog/unable-to-get-local-issuer-certificate/) ist dasselbe Vertrauensproblem in den Worten von OpenSSL. Stimmt nur der Name nicht überein, ist die Kette in Ordnung. Eine CA hinzuzufügen, ändert daran nichts.

## Welche Namen stehen im Zertifikat?

Frag den Server und gib nur die Namensliste aus:

```bash
openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName
```

```text
X509v3 Subject Alternative Name:
    DNS:www.example.com, DNS:example.com
```

Vergleiche sie nun mit dem Host-Teil deiner URL, Buchstabe für Buchstabe. Die meisten Fälle sind hier schon geklärt: `www` fehlt, der interne Name wurde nie beantragt, oder Staging hat das Produktionszertifikat bekommen.

Für die weniger offensichtlichen Fälle kopierst du das Zertifikat in den [Certificate Decoder](/de/certificate-decoder/) und gibst den Namen unter „Hostname to check“ (zu prüfender Hostname) ein. Er sagt dir, welcher Eintrag am nächsten dran war und warum er nicht passt. Für `a.b.apps.example.com` gegen eine Wildcard antwortet er:

> No SAN matches a.b.apps.example.com. \*.apps.example.com replaces exactly one label, so it covers b.apps.example.com but not a.b.apps.example.com.

Das heißt: Kein Eintrag passt, denn `*.apps.example.com` ersetzt genau ein Label. Darunter zeigt er, was curl, Go, Node.js, Java und Chrome für dieses Zertifikat und diesen Namen ausgeben, damit du die Zeile aus deinem Log wiederfindest. Die Prüfung läuft in deinem Browser. Sie verbindet sich nicht mit deinem Server, beurteilt also das eingefügte Zertifikat und nicht das, was der Server heute schickt.

## Warum scheitert ein Name, der richtig aussieht?

Die geltenden Regeln stehen in [RFC 9525](https://www.rfc-editor.org/rfc/rfc9525.html). Drei davon überraschen viele.

**Eine Wildcard deckt genau ein Label ab.** Im RFC heißt es: [„A wildcard in a presented identifier can only match one label“](https://www.rfc-editor.org/rfc/rfc9525.html#section-6.3).

| Name, den du verwendest | `*.apps.example.com` |
|---|---|
| `shop.apps.example.com` | passt |
| `a.b.apps.example.com` | scheitert, zwei Labels |
| `apps.example.com` | scheitert, kein Label |

**Eine IP-Adresse braucht einen eigenen Eintrag.** Sie muss [exakt mit einem iPAddress-Eintrag übereinstimmen](https://www.rfc-editor.org/rfc/rfc9525.html#section-6.2); kein DNS-Name und keine Wildcard ersetzt ihn. Für ein Zertifikat ganz ohne solche Einträge hat Go eine eigene Meldung: `cannot validate certificate for 10.0.0.5 because it doesn't contain any IP SANs`.

**Der Common Name zählt nicht.** Laut RFC darf er [nicht verwendet werden, um einen Dienst zu identifizieren („MUST NOT be used to identify a service“)](https://www.rfc-editor.org/rfc/rfc9525.html#section-2). `CN=shop.example.com` im Subject hilft also nicht, wenn die SAN-Liste fehlt.

## Warum klappt es in Node und scheitert in Chrome?

Weil die Clients den Common Name zu unterschiedlichen Zeiten aufgegeben haben, und manche noch gar nicht. Wir haben denselben fünf Clients ein Zertifikat mit `CN=shop.example.com` und ohne subjectAltName vorgelegt:

| Client | Ergebnis |
|---|---|
| Chrome 159 | lehnt ab; Chrome [ignoriert den Common Name seit Version 58](https://developer.chrome.com/blog/chrome-58-deprecations) |
| Go 1.26.4 | lehnt ab: `x509: certificate relies on legacy Common Name field, use SANs instead` |
| curl 8.24.0 | lehnt ab, mit demselben Text wie oben |
| Node.js 24.16.0 | **akzeptiert** |
| Java 25.0.5.1 | **akzeptiert** |

Go hat den Rückgriff auf den Common Name [in 1.15 abgeschaltet](https://go.dev/doc/go1.15#commonname) und [den Schalter, der ihn zurückholte, in 1.17 entfernt](https://go.dev/doc/go1.17). Mit OpenSSL gebautes curl zog erst mit [8.24.0 nach, veröffentlicht am 9. Dezember 2026](https://curl.se/ch/8.24.0.html).

> **Fallstrick:** Scheitert ein Health Check mit curl nach einem Image-Update, obwohl niemand das Zertifikat angefasst hat, prüfe, ob ihm die SAN-Liste fehlt. curl 8.23.0 hat so ein Zertifikat akzeptiert, 8.24.0 tut es nicht.

Die Reparatur ist für alle dieselbe: Stelle das Zertifikat neu aus, mit dem Namen in subjectAltName.

## Schickt der Server das falsche Zertifikat?

Manchmal gibt es das richtige Zertifikat, und trotzdem kommt ein anderes an. Server mit mehreren Namen wählen anhand von SNI aus, also anhand des Namens, den der Client zu Beginn des Handshakes schickt. Ohne Treffer gibt es nichts, wonach sie wählen könnten, und du bekommst einen Standard. nginx beschreibt das für sich selbst so: Schickt ein Client keinen Namen, [gilt die TLS-Konfiguration des Default-Servers](https://nginx.org/en/docs/http/configuring_https_servers.html).

**Erkennungszeichen:** Führe den Befehl zweimal aus, einmal mit und einmal ohne Namen, und vergleiche die Listen.

```bash
# with the name
openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName

# without any name
openssl s_client -connect shop.example.com:443 -noservername </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName
```

Geben beide dieselbe falsche Liste aus, hat der Server wahrscheinlich keinen Eintrag für deinen Namen und fällt auf seinen Standard zurück. Findet der zweite Befehl kein Zertifikat, lehnt der Server Clients ohne Namen ab, und das ist in Ordnung.

**Fix:** Korrigiere das Routing, nicht das Zertifikat. In nginx suchst du nach einem `server_name`, in dem dein Host fehlt. Bei einem [Kubernetes-Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/#tls) prüfst du, ob der Host unter `tls.hosts` steht und ob `secretName` auf das richtige Secret zeigt. TLS, SNI und den Handshake behandelt [Networking for DevOps](/learn/guides/networking-for-devops/) (auf Englisch).

## Wie ergänzt du den fehlenden Namen?

**Ein Testzertifikat mit OpenSSL.** `-addext` schreibt die Liste:

```bash
openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 30 \
  -subj "/CN=shop.example.com" \
  -addext "subjectAltName=DNS:shop.example.com,DNS:*.apps.example.com,IP:10.0.0.5"
```

In Git Bash unter Windows setzt du `MSYS_NO_PATHCONV=1` davor. Sonst macht die Shell aus `/CN=…` einen Dateipfad, und OpenSSL lehnt das Subject ab. Mehr Befehle dieser Art stehen im [OpenSSL-Cheatsheet](/cheatsheets/openssl/) (auf Englisch).

**cert-manager.** Namen gehören in `dnsNames`, Adressen in `ipAddresses`. Die Dokumentation [rät bei DNS-Namen von `commonName` ab](https://cert-manager.io/docs/usage/certificate/).

```yaml
spec:
  secretName: shop-tls
  dnsNames:
    - shop.example.com
    - www.example.com
  ipAddresses:
    - 10.0.0.5
```

**Der Kubernetes-API-Server mit kubeadm.** Trage den Namen unter [`apiServer.certSANs`](https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/) in der `ClusterConfiguration` ein. Danach muss das Zertifikat neu erstellt werden, und `kubeadm certs renew` leistet das nicht: Der Befehl [übernimmt die Namen aus dem vorhandenen Zertifikat](https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/). Verschiebe die alten Dateien `apiserver.crt` und `apiserver.key` aus `/etc/kubernetes/pki`, führe [`kubeadm init phase certs apiserver`](https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init-phase/) mit deiner Konfigurationsdatei aus und starte den API-Server neu. Das haben wir nicht auf einem Cluster ausgeführt. Probiere es also zuerst auf einem Testcluster.

**Prüfe** die Datei, bevor du sie installierst. Dafür brauchst du keinen Server:

```bash
openssl x509 -in cert.pem -noout -checkhost shop.example.com
```

```text
Hostname shop.example.com does match certificate
```

Die Ausgabe bestätigt, dass der Hostname zum Zertifikat passt. Führe nach der Installation den `s_client`-Befehl von oben noch einmal aus. Eine neue Datei auf der Platte ändert nichts, solange der Server sie nicht lädt.

## Warum ist es kein Fix, die Prüfung abzuschalten?

`curl -k`, `InsecureSkipVerify: true` in Go, `NODE_TLS_REJECT_UNAUTHORIZED=0` in Node.js und ein Java-`HostnameVerifier`, der immer `true` zurückgibt, lassen die Meldung alle verschwinden. Die ersten drei schalten mehr ab als den Namen: Laut Gos eigenem Kommentar akzeptiert Go dann jedes Zertifikat des Servers und jeden Hostnamen darin ([„any certificate presented by the server and any host name in that certificate“](https://github.com/golang/go/blob/go1.26.4/src/crypto/tls/common.go#L707-L713)).

Musst du einen Server über eine Adresse erreichen, die nicht im Zertifikat steht, dann sag, welchen Namen du erwartest, und lass die Prüfung an. In curl geht das mit `--resolve shop.example.com:443:10.0.0.5`, in kubectl mit `--tls-server-name`, in Go mit `tls.Config.ServerName`.

## Was solltest du prüfen, und in welcher Reihenfolge?

1. Lies den Host in deiner URL, nicht den in deinem Kopf.
2. Gib die subjectAltName-Liste aus, die der Server schickt.
3. Richtige Liste, Name fehlt: Zähle die Labels unter einer Wildcard, und suche nach einem IP-Eintrag, wenn du eine Adresse verwendest.
4. Falsche Liste: Korrigiere SNI, `server_name` oder den Ingress, und lass das Zertifikat in Ruhe.
5. Gar keine Liste: Stelle es mit subjectAltName neu aus. Verlass dich nicht darauf, dass Node.js oder Java es akzeptieren.
6. Prüfe die neue Datei mit `-checkhost`, installiere sie, lade den Server neu und wiederhole Schritt 2.

Hast du das Zertifikat, aber noch nicht den Server, füge es in den [Certificate Decoder](/de/certificate-decoder/) ein und probiere jeden Namen durch, den deine Clients verwenden, auch die internen, bevor es live geht.

Welcher Name fehlte in deinem letzten Zertifikat: der mit `www`, der interne oder die IP-Adresse, die jemand in eine Konfigurationsdatei getippt hatte?
