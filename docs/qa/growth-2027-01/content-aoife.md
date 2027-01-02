# Content round 1: Aoife Brennan

Branch `growth/2027-01`, nothing committed. All sources were opened and all commands run on **2027-01-02**, unless a line says otherwise.
Programs: Docker 29.6.2, Compose 5.3.1, OpenSSL 3.1.4, Go 1.26.4, Node.js 24.16.0, Python 3.13.13, Chrome 159.0.8154.113; in containers curl 8.24.0 (OpenSSL 3.5.10) and Java 25.0.5.1.

## 1. New: `certificate-name-mismatch`

**Question:** The certificate is valid. Why does my client refuse the name? 1,673 words, no FAQ, two links to the decoder.

### Clients, run against a local server with a test authority

Port 18541 in this run; the post shows 18441 from the run of 2027-01-01 in `spec-containers-names.md`, section 3.

| Client | SAN `www.example.com, example.com`, host `shop.example.com` | `*.apps.example.com`, host `a.b.apps.example.com` | Only `CN=shop.example.com` |
|---|---|---|---|
| curl 8.24.0 | `curl: (60) SSL: no alternative certificate subject name matches target hostname 'shop.example.com'` | the same with the other name | refuses, same text |
| Go 1.26.4 | `tls: failed to verify certificate: x509: certificate is valid for www.example.com, example.com, not shop.example.com` | `… valid for *.apps.example.com, not a.b.apps.example.com` | `x509: certificate relies on legacy Common Name field, use SANs instead` |
| Node.js 24.16.0 | `ERR_TLS_CERT_ALTNAME_INVALID Hostname/IP does not match certificate's altnames: Host: shop.example.com. is not in the cert's altnames: DNS:www.example.com, DNS:example.com` | the same form | accepts (200) |
| Java 25.0.5.1 | `javax.net.ssl.SSLHandshakeException: (certificate_unknown) No subject alternative DNS name matching shop.example.com found.` | the same form | accepts (200) |
| Python 3.13.13 | `[SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: Hostname mismatch, certificate is not valid for 'shop.example.com'. (_ssl.c:1032)` | not run | accepts |
| openssl s_client, `-verify_hostname` | `verify error:num=62:hostname mismatch` | not run | not run |
| Chrome 159 | `net::ERR_CERT_COMMON_NAME_INVALID`, "Your connection is not private", seen on `https://wrong.host.badssl.com/` | not run | not run by me |

**Taken from the spec, not run again:** Chrome with these certificates, kubectl 1.36.1, curl 8.23.0.

### Commands

| Command | Output |
|---|---|
| `openssl req -x509 … -addext "subjectAltName=…"` | `DNS:shop.example.com, DNS:*.apps.example.com, IP Address:10.0.0.5` |
| The same in Git Bash without `MSYS_NO_PATHCONV=1` | `subject name is expected to be in the format /type0=value0/… 'C:/Program Files/Git/CN=shop.example.com'` |
| `openssl x509 -in cert.pem -noout -checkhost shop.example.com` | `Hostname shop.example.com does match certificate` |
| `s_client … -servername opscanopy.com … -ext subjectAltName` | `DNS:opscanopy.com, DNS:www.opscanopy.com, DNS:*.www.opscanopy.com` |
| `s_client … -noservername` on the same host | `no peer certificate available` |

### The decoder (dev server, port 4321, fresh profile, analytics blocked)

Four certificates, one of them checked with an IP address, gave the texts above (without the words that Java and Go's HTTP client put in front), and "No SAN matches a.b.apps.example.com. \*.apps.example.com replaces exactly one label, so it covers b.apps.example.com but not a.b.apps.example.com." The address bar did not change, and the page sent no request to another host.

### Facts

| Fact | Source |
|---|---|
| Common name must not be used; wildcard one label; IP exact | [RFC 9525](https://www.rfc-editor.org/rfc/rfc9525.html), sections 2, 6.3, 6.2 |
| Chrome 58 | [Chrome](https://developer.chrome.com/blog/chrome-58-deprecations) |
| Go 1.15, 1.17; text for an IP; comment on `InsecureSkipVerify`; `ServerName` | [1.15](https://go.dev/doc/go1.15#commonname), [1.17](https://go.dev/doc/go1.17), [verify.go](https://github.com/golang/go/blob/go1.26.4/src/crypto/x509/verify.go), [common.go](https://github.com/golang/go/blob/go1.26.4/src/crypto/tls/common.go) |
| curl 8.24.0, 9 December 2026, OpenSSL | [changes](https://curl.se/ch/8.24.0.html), [commit](https://github.com/curl/curl/commit/575afad2976e7ac7dc9bcee6a23d763477e92486) |
| nginx default server | [nginx](https://nginx.org/en/docs/http/configuring_https_servers.html) |
| Ingress `tls.hosts`, `secretName` | [Kubernetes](https://kubernetes.io/docs/concepts/services-networking/ingress/#tls) |
| cert-manager `dnsNames`, `ipAddresses`, advice on `commonName` | [cert-manager](https://cert-manager.io/docs/usage/certificate/) |
| `certSANs`; `certs renew` takes the names from the old certificate; `init phase certs apiserver` | [v1beta4](https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/), [kubeadm certs](https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/), [init phase](https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init-phase/) |

**Not run:** cert-manager, kubeadm (the post says so), nginx, an Ingress.

## 2. Corrected posts

Titles unchanged. Only the OOMKilled description changed, word for word as in the brief, section 7. All have `updatedDate: 2027-01-02`.

### `unifying-cve-ignore-files`: how do I write one decision for four scanners?

- Samples in our converter: Trivy is read with `expires 2026-09-01`, Grype with its `reason`, osv with its date. Trivy to Grype warns "Grype cannot represent the expiry on CVE-2023-45853 — dropped."
- The `.snyk` sample holds a placeholder on purpose. The converter skips it: "not a recognized vulnerability ID".
- **Beyond the ready text:** osv-scanner prefers `effectiveUntil` since 2.8.0 and warns on `ignoreUntil` ([documentation](https://google.github.io/osv-scanner/configuration/), `internal/config/config.go` at v2.7.0 and v2.8.0). Trivy has `paths` and Grype `package.location`, so "none of them model path" was too strong.
- Sources: [Trivy](https://github.com/aquasecurity/trivy/blob/v0.77.0/docs/guide/configuration/filtering.md), [Grype](https://github.com/anchore/grype/blob/v0.124.0/grype/match/ignore.go), [Snyk](https://docs.snyk.io/developer-tools/snyk-cli/commands/ignore).
- Not run: the four scanners.

### `kubernetes-oomkilled-exit-code-137`: why was my pod killed?

- Sources: [QoS](https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/), [eviction](https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/), [node-problem-detector](https://github.com/kubernetes/node-problem-detector/blob/master/config/kernel-monitor.json), [kubelet](https://github.com/kubernetes/kubernetes/blob/v1.38.0/pkg/kubelet/oom/oom_watcher_linux.go), [Go](https://go.dev/doc/gc-guide) ("leave an additional 5-10% of headroom").
- Not run: anything on a cluster.

### `unit-testing-loki-alert-rules`: how do I test a Loki alert?

- The sample, taken from the post, in our tester: 1 passed, "Fired 1 alert(s) with the expected labels and annotations."
- One panic line removed: fails, "Expected 1 alert(s), but 0 fired." With `exp_alerts: []`: passes.
- `| logfmt`: "Unsupported log pipeline fragment".
- [7655](https://github.com/grafana/loki/issues/7655) shows "Open". For [16659](https://github.com/grafana/loki/issues/16659) the copy I read did not show the state.

### `x509-certificate-signed-by-unknown-authority`: why is the authority unknown?

- `debian:stable-slim` and `ubuntu:24.04`: no `/etc/ssl/certs`. `alpine:3` (3.25.1): `ca-certificates-bundle-20261020-r0`, an HTTPS request works, `update-ca-certificates` is missing until `ca-certificates` is installed.
- Sources: [Docker](https://docs.docker.com/engine/security/certificates/), [moby](https://github.com/moby/moby/blob/master/daemon/pkg/registry/registry.go), [distribution](https://distribution.github.io/distribution/about/insecure/), [containerd](https://github.com/containerd/containerd/blob/main/docs/hosts.md), [Alpine](https://github.com/docker-library/repo-info/blob/master/repos/alpine/local/latest.md), [distroless](https://github.com/GoogleContainerTools/distroless/blob/main/base/README.md).
- Not run: a private registry, containerd.

### `docker-build-failed-to-solve-exit-code-1`: which command failed, and why?

- A build with a failing `npm run build` in line 12 gives `[4/8] RUN npm run build` and `ERROR: failed to build: failed to solve: … exit code: 1`. The post now mentions the extra words.
- Debian: unknown package 100, CRLF script `not found` and 127, missing execute bit 126, directory 126. Alpine: CRLF 127.
- The debug steps work: the shell starts in `/app` and the command fails by hand in the same way.
- **Different from the ready text:** `<( )` works in BusyBox 1.38.0. Arrays and `${x^^}` end with 2, `declare` with 127, so the post names those.
- Sources: [apt-get](https://manpages.debian.org/testing/apt/apt-get.8.en.html), [execve](https://man7.org/linux/man-pages/man2/execve.2.html), [dash](https://sources.debian.org/src/dash/0.5.12-12/src/exec.c/).

### `ipv6-subnet-calculator-ipcalc-sipcalc`: which tool splits an IPv6 network?

- sipcalc 1.1.6: `sipcalc -S 64 2001:db8::/48` prints 65,536 networks; the start is in the post. The old command `-v6 -s 64` printed the version.
- **Beyond the ready text:** classic `ipcalc` is not silent on IPv6. 0.42 (Debian 12) and 0.51 (Debian 13) print address, netmask and prefix; 0.51 ignores `-s 64`. Fedora 45 has ipcalc 1.2.1 from gitlab.com/ipcalc, which prints the last address and 2^80.
- Our subnet calculator still writes `#ip=2001%3Adb8%3A%3A%2F48` while typing, so the sentence on the address is true and stays.
- Sources: [sipcalc](https://manpages.debian.org/testing/sipcalc/sipcalc.1.en.html), [changelog](https://github.com/kjokjo/ipcalc/blob/master/changelog), [ipcalc](https://gitlab.com/ipcalc/ipcalc), RFC [4291](https://www.rfc-editor.org/rfc/rfc4291.html), [4862](https://www.rfc-editor.org/rfc/rfc4862.html), [7217](https://www.rfc-editor.org/rfc/rfc7217.html), [8064](https://www.rfc-editor.org/rfc/rfc8064.html).

### `docker-run-vs-compose` and `convert-docker-run-to-compose`: should I convert, and how?

- All 8 complete Compose samples pass `docker compose config`. Every run and Compose pair gives the same result in our converter, both ways.
- Undeclared network: `service "a" refers to undefined network backend: invalid compose project`.
- `test: "CMD-SHELL redis-cli ping"`: unhealthy, `/bin/sh: CMD-SHELL: not found`. The list form: healthy.
- `redis-cli` alone: `Could not connect to Redis at 127.0.0.1:6379: Connection refused`. With `-h host.docker.internal`: `PONG`.
- postgres without a password: `Error: Database is uninitialized and superuser password is not specified.`
- PyYAML 6.0.3: `22:22` becomes 1342, `5432:5432` stays text.
- `KEY` and `${KEY}` take the shell value, an inline value wins.
- **Beyond the ready text:** the `pgdata` of Compose is `<project>_pgdata`, so old data needs `external: true`; `docker compose down` removes containers and networks, not "everything"; the `DATABASE_URL` got user and password.
- Sources: [networks](https://docs.docker.com/reference/compose-file/networks/#external), [volumes](https://docs.docker.com/reference/compose-file/volumes/#external), [precedence](https://docs.docker.com/compose/how-tos/environment-variables/envvars-precedence/), [docker run](https://docs.docker.com/reference/cli/docker/container/run/#publish), [postgres](https://hub.docker.com/_/postgres).

## 3. Links to the new post

| From | State |
|---|---|
| `x509-certificate-signed-by-unknown-authority`, last paragraph | In |
| `unable-to-get-local-issuer-certificate`, error 62 | In, with `updatedDate: 2027-01-02` |
| `src/content/guides/networking/networking-for-devops.md`, SAN line | In. The guide keeps its date: it only got a link |
| `src/pages/certificate-decoder.astro` | Hannah Weiss: "Right chain, wrong name? See [certificate name mismatch](/blog/certificate-name-mismatch/)." |

## 4. Checks

- All 45 outside links in the nine posts answer with 200, and every anchor exists except line anchors on GitHub, which were not checked.
- The new post has no sideways scroll at 390 and 1200 pixels.
- Blog tests, 2027-01-01 19:38 UTC: 102 pass, 3 fail, none of them because of these posts. `blog-kind` and `rehype-blog-thumb` miss the cover of `jq-cannot-index-array-with-string`; `rehype-blog-thumb` stops at the first fault, so posts after "jq" in the alphabet are only checked once that cover exists. `blog-dates` refuses `lets-encrypt-64-day-certificates`: its `pubDate` 2027-01-02 is still in the future in UTC. That one turns green at 00:00 UTC.
- `blog-dates` compares only `pubDate` with the translations. No test reports a translation without the new `updatedDate`.

## 5. Open

1. The description of the IPv6 post says "why classic ipcalc is IPv4-only". That is no longer exact. Descriptions stay by rule, so Daniel Brooks decides.
2. Our converter turns `sudo docker run nginx` and `podman run nginx` into an image called `sudo` or `podman`, without a warning. Both posts tell the reader to start with `docker run`.
3. The converter writes `ignoreUntil`, which osv-scanner 2.8.0 and later accept with a warning.
4. Translations of these posts need the same changes in round 2.
