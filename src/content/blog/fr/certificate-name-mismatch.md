---
title: "Certificate name mismatch : une cause, cinq messages"
description: "curl, Go, Node, Java et Chrome le disent autrement, mais la cause est la même : le certificat ne contient pas le nom utilisé. Comment vérifier et corriger."
pubDate: 2026-12-31
tags: ["tls", "debugging"]
lang: fr
translationOf: "certificate-name-mismatch"
relatedTool:
  name: "Certificate Decoder"
  href: "/certificate-decoder"
---

![Une fenêtre de navigateur et un certificat séparés par un signe différent : le nom dans l'adresse ne fait pas partie des noms que contient le certificat](/blog/certificate-name-mismatch-hero.svg)
<!-- keywords: primary: x509 certificate is valid for, not | secondaries: no alternative certificate subject name matches target host name, hostname/ip does not match certificate's altnames, err_cert_common_name_invalid | source: Google suggestions, 10 of 10 for the Go wording (2027-01-01) -->
<!-- insight: only Go and Node.js print the names the certificate does list; Node.js and Java still accept a certificate that has only a common name, which Go, Chrome and curl 8.24.0 refuse | serp-checked: 2027-01-01 -->

Vous mettez un nouveau nom devant un service. Le DNS répond, le port est ouvert, le certificat n'expire que dans plusieurs mois et vient d'une AC à laquelle tout le monde fait confiance. Et voilà que votre client Go affiche :

```text
Get "https://shop.example.com:18441/": tls: failed to verify certificate: x509: certificate is valid for www.example.com, example.com, not shop.example.com
```

Autrement dit : le certificat vaut pour les deux premiers noms, pas pour le dernier, celui que vous avez demandé. Il *est* donc valide, mais pour quelqu'un d'autre. Tout client TLS compare le nom que vous avez demandé avec les noms inscrits dans le certificat, et le vôtre n'en fait pas partie.

> **TL;DR**
> - Le client vérifie le nom **de votre URL**, pas celui que le serveur croit porter.
> - Seule la liste subjectAltName compte. Un nom commun (CN) seul est refusé par Go, Chrome et curl 8.24.0, mais encore accepté par Node.js et Java.
> - `*.example.com` couvre une seule étiquette : `shop.example.com`, pas `a.shop.example.com`. Une adresse IP a besoin de sa propre entrée.
> - Avant d'émettre quoi que ce soit de nouveau, vérifiez que le serveur a bien envoyé le bon certificat.

## Qu'affiche chaque client ?

Nous avons lancé cinq clients contre le même serveur. Son certificat contient `www.example.com` et `example.com`, et l'adresse est `https://shop.example.com:18441/`. L'émetteur est approuvé et les dates sont bonnes : le nom est donc la seule faute.

| Client | Message |
|---|---|
| curl 8.24.0 | `curl: (60) SSL: no alternative certificate subject name matches target hostname 'shop.example.com'` |
| Go 1.26.4 | `tls: failed to verify certificate: x509: certificate is valid for www.example.com, example.com, not shop.example.com` |
| Node.js 24.16.0 | `Hostname/IP does not match certificate's altnames: Host: shop.example.com. is not in the cert's altnames: DNS:www.example.com, DNS:example.com` |
| Java 25.0.5.1 | `javax.net.ssl.SSLHandshakeException: (certificate_unknown) No subject alternative DNS name matching shop.example.com found.` |
| Chrome 159 | `NET::ERR_CERT_COMMON_NAME_INVALID`, sur la page « Your connection is not private » |

Tous disent la même chose : le nom d'hôte ne correspond à aucun nom du certificat. Node.js renvoie le code d'erreur `ERR_TLS_CERT_ALTNAME_INVALID` ; c'est lui qu'il faut tester dans du code. kubectl est écrit en Go et affiche donc le texte de Go après `Unable to connect to the server:`. Python 3.13 dit `Hostname mismatch, certificate is not valid for 'shop.example.com'`, et `openssl s_client` dit `verify error:num=62:hostname mismatch` quand vous lui donnez `-verify_hostname`.

Regardez ce que les messages taisent. Go et Node.js énumèrent les noms du certificat : la faute se voit donc souvent dès la ligne de log. Chrome en cite un sous « Advanced ». **curl et Java n'en citent aucun** : il faut alors regarder le certificat vous-même.

Deux erreurs voisines prêtent à confusion. `certificate signed by unknown authority` concerne [l'autorité qui a signé le certificat](/blog/x509-certificate-signed-by-unknown-authority/), et [`unable to get local issuer certificate`](/fr/blog/unable-to-get-local-issuer-certificate/) est le même problème de confiance, formulé par OpenSSL. Ici, quand le nom ne correspond pas, la chaîne est bonne : ajouter une AC ne change rien.

## Quels noms contient le certificat ?

Interrogez le serveur et n'affichez que la liste des noms :

```bash
openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName
```

```text
X509v3 Subject Alternative Name:
    DNS:www.example.com, DNS:example.com
```

Comparez maintenant cette liste avec la partie hôte de votre URL, lettre par lettre. La plupart des cas s'arrêtent là : il manque `www`, le nom interne n'a jamais été demandé, ou la préproduction a reçu le certificat de production.

Pour les cas moins évidents, copiez le certificat dans le [Certificate Decoder](/fr/certificate-decoder/) et tapez le nom sous « Hostname to check ». L'outil vous dit quelle entrée était proche et pourquoi elle échoue. Pour `a.b.apps.example.com` face à un joker, il répond :

> No SAN matches a.b.apps.example.com. \*.apps.example.com replaces exactly one label, so it covers b.apps.example.com but not a.b.apps.example.com.

En clair : aucun SAN ne correspond, car le joker remplace exactement une étiquette. En dessous, l'outil montre ce que curl, Go, Node.js, Java et Chrome affichent pour ce certificat et ce nom ; vous pouvez ainsi retrouver la ligne de votre log. La vérification a lieu dans votre navigateur. Elle ne se connecte pas à votre serveur : elle juge le certificat que vous avez collé, et non celui que le serveur envoie aujourd'hui.

## Pourquoi un nom qui semble bon échoue-t-il quand même ?

La [RFC 9525](https://www.rfc-editor.org/rfc/rfc9525.html) contient les règles actuelles. Trois d'entre elles surprennent.

**Un joker couvre exactement une étiquette.** La RFC l'écrit ainsi : [« A wildcard in a presented identifier can only match one label »](https://www.rfc-editor.org/rfc/rfc9525.html#section-6.3).

| Nom utilisé | `*.apps.example.com` |
|---|---|
| `shop.apps.example.com` | correspond |
| `a.b.apps.example.com` | échoue, deux étiquettes |
| `apps.example.com` | échoue, aucune étiquette |

**Une adresse IP a besoin de sa propre entrée.** Elle doit [correspondre exactement à une entrée iPAddress](https://www.rfc-editor.org/rfc/rfc9525.html#section-6.2), et aucun nom DNS ni joker ne la remplace. Go a un message à part pour un certificat qui n'en contient aucune : `cannot validate certificate for 10.0.0.5 because it doesn't contain any IP SANs`.

**Le nom commun ne compte pas.** La RFC dit qu'il [« MUST NOT be used to identify a service »](https://www.rfc-editor.org/rfc/rfc9525.html#section-2), donc qu'il ne doit pas servir à identifier un service. `CN=shop.example.com` dans le sujet n'aide donc pas si la liste SAN manque.

## Pourquoi cela marche-t-il dans Node et pas dans Chrome ?

Parce que les clients ont abandonné le nom commun à des moments différents, et que certains ne l'ont pas fait. Nous avons donné aux cinq mêmes clients un certificat avec `CN=shop.example.com` et sans subjectAltName :

| Client | Résultat |
|---|---|
| Chrome 159 | refuse ; il [ignore le nom commun depuis la version 58](https://developer.chrome.com/blog/chrome-58-deprecations) |
| Go 1.26.4 | refuse : `x509: certificate relies on legacy Common Name field, use SANs instead` |
| curl 8.24.0 | refuse, avec le même texte que plus haut |
| Node.js 24.16.0 | **accepte** |
| Java 25.0.5.1 | **accepte** |

Go a [désactivé ce repli dans la version 1.15](https://go.dev/doc/go1.15#commonname) et [supprimé dans la 1.17 l'option qui le rétablissait](https://go.dev/doc/go1.17). curl compilé avec OpenSSL n'a suivi que dans la version [8.24.0, sortie le 9 décembre 2026](https://curl.se/ch/8.24.0.html).

> **Piège :** si un contrôle de santé avec curl se met à échouer après une mise à jour d'image alors que personne n'a touché au certificat, regardez si la liste SAN manque. curl 8.23.0 l'acceptait, 8.24.0 ne l'accepte plus.

La réparation est la même pour tous : émettre à nouveau le certificat, avec le nom dans subjectAltName.

## Le serveur envoie-t-il le mauvais certificat ?

Parfois, le bon certificat existe et c'est un autre qui arrive. Les serveurs qui hébergent plusieurs noms choisissent d'après le SNI, le nom que le client envoie au début de la poignée de main. Sans correspondance, ils n'ont rien pour choisir, et vous recevez un certificat par défaut. nginx le décrit pour sa propre configuration : si un client n'envoie aucun nom, [c'est la configuration TLS du serveur par défaut qui s'applique](https://nginx.org/en/docs/http/configuring_https_servers.html).

**Indice :** lancez la commande deux fois, une fois avec le nom et une fois sans, puis comparez les listes.

```bash
# with the name
openssl s_client -connect shop.example.com:443 -servername shop.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName

# without any name
openssl s_client -connect shop.example.com:443 -noservername </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName
```

Si les deux affichent la même mauvaise liste, le serveur n'a probablement aucune entrée pour votre nom et se rabat sur son certificat par défaut. Si la seconde ne trouve aucun certificat, c'est que le serveur refuse les clients qui n'envoient pas de nom, ce qui est très bien.

**Correctif :** corrigez le routage, pas le certificat. Dans nginx, cherchez un `server_name` qui ne contient pas votre hôte. Dans un [Ingress Kubernetes](https://kubernetes.io/docs/concepts/services-networking/ingress/#tls), vérifiez que l'hôte figure sous `tls.hosts` et que `secretName` désigne le bon secret. TLS, le SNI et la poignée de main sont expliqués dans [Networking for DevOps](/learn/guides/networking-for-devops/) (en anglais).

## Comment ajouter le nom manquant ?

**Un certificat de test avec OpenSSL.** `-addext` écrit la liste :

```bash
openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 30 \
  -subj "/CN=shop.example.com" \
  -addext "subjectAltName=DNS:shop.example.com,DNS:*.apps.example.com,IP:10.0.0.5"
```

Dans Git Bash sous Windows, mettez `MSYS_NO_PATHCONV=1` devant. Sinon, le shell transforme `/CN=…` en chemin de fichier et OpenSSL rejette le sujet. L'[aide-mémoire OpenSSL](/cheatsheets/openssl/) (en anglais) contient d'autres commandes de ce genre.

**cert-manager.** Les noms vont dans `dnsNames` et les adresses dans `ipAddresses`. Sa documentation [déconseille `commonName` pour les noms DNS](https://cert-manager.io/docs/usage/certificate/).

```yaml
spec:
  secretName: shop-tls
  dnsNames:
    - shop.example.com
    - www.example.com
  ipAddresses:
    - 10.0.0.5
```

**Le serveur d'API Kubernetes avec kubeadm.** Ajoutez le nom à [`apiServer.certSANs`](https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/) dans la `ClusterConfiguration`. Il faut ensuite recréer le certificat, et `kubeadm certs renew` ne le fera pas : cette commande [reprend les noms du certificat existant](https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/). Déplacez les anciens `apiserver.crt` et `apiserver.key` hors de `/etc/kubernetes/pki`, lancez [`kubeadm init phase certs apiserver`](https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init-phase/) avec votre fichier de configuration, puis redémarrez le serveur d'API. Nous n'avons pas essayé cette procédure sur un cluster : testez-la d'abord sur un cluster d'essai.

**Vérifiez** le fichier avant de l'installer, sans serveur :

```bash
openssl x509 -in cert.pem -noout -checkhost shop.example.com
```

```text
Hostname shop.example.com does match certificate
```

Après l'installation, relancez la commande `s_client` ci-dessus. Un nouveau fichier sur le disque ne change rien tant que le serveur ne l'a pas chargé.

## Pourquoi désactiver la vérification n'est-il pas un correctif ?

`curl -k`, `InsecureSkipVerify: true` en Go, `NODE_TLS_REJECT_UNAUTHORIZED=0` en Node.js et un `HostnameVerifier` Java qui renvoie toujours `true` font tous disparaître le message. Les trois premiers désactivent bien plus que le nom : le commentaire de Go lui-même dit qu'il accepte alors [« any certificate presented by the server and any host name in that certificate »](https://github.com/golang/go/blob/go1.26.4/src/crypto/tls/common.go#L707-L713), soit n'importe quel certificat et n'importe quel nom d'hôte.

Si vous devez joindre un serveur par une adresse absente du certificat, dites quel nom vous attendez et gardez la vérification active. Avec curl, c'est `--resolve shop.example.com:443:10.0.0.5`, avec kubectl `--tls-server-name`, en Go `tls.Config.ServerName`.

## Que vérifier, et dans quel ordre ?

1. Lisez l'hôte qui figure dans votre URL, pas celui que vous avez en tête.
2. Affichez la liste subjectAltName que le serveur envoie.
3. Bonne liste, nom absent : comptez les étiquettes couvertes par le joker, et cherchez une entrée IP si vous utilisez une adresse.
4. Mauvaise liste : corrigez le SNI, `server_name` ou l'Ingress, et laissez le certificat tranquille.
5. Aucune liste : émettez-le à nouveau avec subjectAltName. Ne comptez pas sur Node.js ou Java, qui l'acceptent.
6. Contrôlez le nouveau fichier avec `-checkhost`, installez-le, rechargez le serveur et répétez l'étape 2.

Si vous avez le certificat mais pas le serveur, collez-le dans le [Certificate Decoder](/fr/certificate-decoder/) et essayez chaque nom que vos clients utilisent, noms internes compris, avant la mise en service.

Quel nom manquait à votre dernier certificat : celui avec `www`, le nom interne, ou l'adresse IP que quelqu'un avait tapée dans un fichier de configuration ?
