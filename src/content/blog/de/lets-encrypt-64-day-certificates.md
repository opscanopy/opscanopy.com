---
title: "Let’s Encrypt: 64 Tage Laufzeit – reicht deine Erneuerung?"
description: "Ab 10. Februar 2027 gelten Let’s-Encrypt-Zertifikate 64 statt 90 Tage. So prüfst du Cron-Zeile, Timer oder festes Datum und was du heute ändern solltest."
pubDate: 2027-01-02
tags: ["tls", "security"]
lang: de
translationOf: "lets-encrypt-64-day-certificates"
relatedTool:
  name: "Certificate Decoder"
  href: "/certificate-decoder"
---

![Ein Zertifikat über einer Zeitleiste, die bis Tag 64 durchgezogen und von dort bis Tag 90 nur noch gestrichelt ist](/blog/lets-encrypt-64-day-certificates-hero.svg)
<!-- keywords: primary: certbot renew cron (9 suggestions) | secondaries: let's encrypt 64 day certificates | source: docs/growth/opportunities.md, rank 13 (2027-01-01) -->
<!-- insight: nothing breaks on 10 February; the first 64-day certificates end in mid-April. Certbot 4.0.0, the version in Debian 13, still renews at 30 days left although its manual says one third (run in a Debian 13 container, 2027-01-02; fixed in 4.1.0 by certbot PR 10306) -->

Angenommen, diese Zeile in `/etc/cron.d/` erneuert dein Zertifikat:

```text
0 3 1,15 */3 * root certbot renew --force-renewal -q
```

Sie läuft um 03:00 Uhr am 1. und 15. Januar, April, Juli und Oktober. Mit 90-Tage-Zertifikaten geht das gut.

Spiel es jetzt mit den neuen durch. Der Lauf am 15. April 2027 holt ein Zertifikat, das am 18. Juni endet. Der nächste Lauf ist am 1. Juli. 13 Tage lang bekommt jeder Besucher einen Zertifikatsfehler, und im Cron-Log sieht alles normal aus.

> **TL;DR**
>
> - Ab dem 10. Februar 2027 gilt jedes Zertifikat, das Let’s Encrypt ausstellt oder erneuert, standardmäßig 64 Tage. Das 90-Tage-Zertifikat, das du heute hast, läuft bis zu seinem Ende.
> - Läuft `certbot renew` ein- oder zweimal am Tag ohne `--force-renewal`, kann der Zeitplan bleiben.
> - Feste Termine sind das Risiko. Eine erzwungene Erneuerung alle zwei Monate lässt im schlechtesten Fall 2 Tage übrig. „80 Tage nach Ausstellung“ kommt 16 Tage zu spät.
> - Erneuere, wenn noch etwa ein Drittel der Laufzeit übrig ist. Das passt auch zu den 45 Tagen, die für 2028 geplant sind.

## Was ändert sich am 10. Februar 2027?

| Für Zertifikate, ausgestellt ab | Standard-Laufzeit | Eine bestandene Domainprüfung gilt weiter für |
|---|---|---|
| Heute | 90 Tage | 30 Tage |
| 10. Februar 2027 | 64 Tage | 10 Tage |
| 16. Februar 2028 | 45 Tage | 7 Stunden |

Die ersten beiden Zeilen stehen in der [Ankündigung vom Oktober 2026](https://letsencrypt.org/2026/10/07/64-day-certs). Der Tag im Jahr 2028 stammt aus dem [Plan vom Dezember 2025](https://letsencrypt.org/2025/12/02/from-90-to-45); der neuere Text sagt nur „in 2028“.

Die Änderung betrifft Zertifikate, die an oder nach diesem Tag ausgestellt oder erneuert werden. Gültige Zertifikate werden nicht widerrufen, und Let’s Encrypt rechnet damit, dass das letzte 90-Tage-Zertifikat am 11. Mai 2027 endet.

Am 10. Februar geht also nichts kaputt. Ein Zertifikat, das an diesem Tag ausgestellt wird, endet Mitte April. Früher kann sich ein falscher Zeitplan nicht zeigen.

Let’s Encrypt warnt dich auch nicht. Die [Ablauf-E-Mails wurden](https://letsencrypt.org/2025/01/22/ending-expiration-emails/) am 4. Juni 2025 eingestellt.

## Musst du etwas ändern?

Das hängt davon ab, was den Tag der Erneuerung bestimmt.

- **Der Client entscheidet, und er unterstützt ARI.** Über ACME Renewal Information teilt Let’s Encrypt deinem Client mit, wann er erneuern soll. Mit automatischer Erneuerung und ARI [sollte alles bereit sein („should be all set“)](https://letsencrypt.org/2026/10/07/64-day-certs).
- **Der Client entscheidet nach der verbleibenden Zeit.** Das ist in Ordnung, wenn der Job jeden Tag läuft.
- **Du hast entschieden, mit einem Datum oder einer Anzahl Tage.** Prüfe das. Let’s Encrypt rät, nach etwa zwei Dritteln der Laufzeit zu erneuern: um Tag 42 von 64 oder Tag 30 von 45.

Eine der Fragen im [Forum von Let’s Encrypt](https://community.letsencrypt.org/t/when-certificates-expire-in-64-days-how-and-when-to-change-the-cron-job/252017) war, wie man einen Cronjob ändert, der Certbot zweimal am Tag startet. Die Antwort dort: Ein Job, der mindestens einmal am Tag läuft, kann bleiben. Er schaut nur nach; Certbot entscheidet.

## Wie prüfst du eine Cron-Zeile?

Öffne den [Certificate Decoder](/de/certificate-decoder/) und geh zur Erneuerungsprüfung unter dem Decoder. Gib den Ausstellungstag ein, den 15. April 2027, und füge die ganze Cron-Zeile ein. Die Prüfung erkennt `--force-renewal` und wählt „Requests a new certificate at every run“ aus (fordert bei jedem Lauf ein neues Zertifikat an). Die Antwort für die Zeile oben:

```text
90 days: in time; 64 days: too late; 45 days: too late.
```

Das heißt: bei 90 Tagen rechtzeitig, bei 64 und bei 45 Tagen zu spät. Darunter stehen die Erneuerungen bei 64 Tagen:

| Tag der Erneuerung | Zertifikat endet am | Verbleibende Tage |
|---|---|---|
| 2027-07-01 | 2027-06-18 | 13 Tage zu spät |
| 2027-07-15 | 2027-09-03 | 50 |
| 2027-10-01 | 2027-09-17 | 14 Tage zu spät |

Außerdem warnt sie: „If one renewal fails, the next try comes after the certificate has ended (at 90, 64 and 45 days).“ Scheitert also eine Erneuerung, kommt der nächste Versuch erst nach dem Ende des Zertifikats, und zwar bei allen drei Laufzeiten. Eine zweite Chance hatte dieser Job schon vor der Änderung nicht.

Hier sind weitere übliche Regeln mit demselben Ausstellungstag. Die Zahlen sind die verbleibenden Tage bei der Erneuerung:

| Regel (Cron-Zeile oder Tage nach Ausstellung) | 90-Tage-Zertifikat | 64-Tage-Zertifikat | 45-Tage-Zertifikat |
|---|---|---|---|
| `0 0,12 * * *`, nicht erzwungen | 29 bis 30 übrig | 21 übrig | 14 bis 15 übrig |
| `0 3 1 * *`, erzwungen | 59 bis 74 übrig | 33 bis 48 übrig | 14 bis 29 übrig |
| `0 3 1 */2 *`, erzwungen | 28 bis 74 übrig | **im schlechtesten Fall 2 übrig** | **im schlechtesten Fall 17 zu spät** |
| 60 Tage nach Ausstellung | 30 übrig | **4 übrig** | **15 zu spät** |
| 80 Tage nach Ausstellung | 10 übrig | **16 zu spät** | **35 zu spät** |

Nicht sicher, welche Tage eine Zeile wirklich meint? Der [Cron Expression Tester](/de/cron-expression-tester/) listet die nächsten Läufe auf. Für `0 3 1,15 */3 *` sind das im Januar 2027 der 15. Januar, 1. April, 15. April, 1. Juli und 15. Juli. Die Lücke von April bis Juli ist das Problem. Die Syntax behandelt [Cron-Ausdrücke erklärt](/de/blog/cron-expressions-explained/).

> **Achtung:** Repariere das nicht, indem du den erzwungenen Job jeden Tag laufen lässt. Let’s Encrypt erlaubt [5 Zertifikate für denselben Satz von Namen in 7 Tagen](https://letsencrypt.org/docs/rate-limits/#new-certificates-per-exact-set-of-identifiers). Danach wird auch eine Erneuerung abgelehnt, die du wirklich brauchst; nur Erneuerungen über ARI sind [ausgenommen](https://letsencrypt.org/docs/rate-limits/#ari-renewals).

## Was, wenn ein systemd-Timer das erledigt?

Frag systemd, wann der Timer als Nächstes läuft. Unter Debian 13 mit dem Paket `certbot`:

```bash
systemctl list-timers --all certbot.timer
```

```text
NEXT                        LEFT LAST PASSED UNIT          ACTIVATES
Sat 2027-01-02 07:13:32 UTC  11h -         - certbot.timer certbot.service
```

In der Unit steht `OnCalendar=*-*-* 00,12:00:00`, also zweimal am Tag, dazu eine zufällige Verzögerung von bis zu 12 Stunden. Die Erneuerungsprüfung liest nur Cron-Zeilen. Gib einen Timer wie diesen deshalb als `0 0,12 * * *` ein. Die zufällige Verzögerung rechnet sie nicht mit. Für andere Kalenderangaben siehe [Von cron zu systemd-Timern migrieren](/de/blog/cron-to-systemd-timers/).

> **Fallstrick:** Dasselbe Paket installiert auch `/etc/cron.d/certbot`. Diese Zeile tut nichts, solange systemd läuft. Dass du sie findest, beweist also nicht, dass erneuert wird. Sieh dir den Timer an.

## Welche Version deines Clients hast du?

```bash
certbot --version
```

```text
certbot 4.0.0
```

| Client mit Versionsnummer | Erneuert standardmäßig |
|---|---|
| Certbot 4.1 und neuer | Wenn ARI es sagt, sonst wenn [ein Drittel der Laufzeit übrig ist](https://eff-certbot.readthedocs.io/en/stable/using.html#renewing-certificates) ([Changelog](https://github.com/certbot/certbot/blob/main/certbot/CHANGELOG.md)) |
| Certbot vor 4.0 | [30 Tage vor dem Ende](https://github.com/certbot/certbot/blob/main/certbot/CHANGELOG.md) |
| acme.sh ab 3.1.4 | [Wenn ARI es sagt](https://github.com/acmesh-official/acme.sh/releases) |
| acme.sh 3.1.3 | [30 Tage nach Ausstellung](https://github.com/acmesh-official/acme.sh/blob/3.1.3/acme.sh#L68), minus einen Tag |
| acme.sh bis 3.1.2 | [60 Tage nach Ausstellung](https://github.com/acmesh-official/acme.sh/blob/3.1.2/acme.sh#L68), minus einen Tag |

Bei der letzten Zeile musst du handeln: Mit 64 Tagen bleiben 5 Tage für neue Versuche, mit 45 Tagen ist es zu spät. Aktualisiere acme.sh.

Ein altes Certbot ist kein Notfall. „30 Tage vor dem Ende“ funktioniert mit 64 Tagen und auch mit 45. Es erneuert nur öfter als nötig.

Certbot 4.0.0, die Version in Debian 13, ist ein Sonderfall. Laut Handbuch gilt ein Drittel der Laufzeit. In unserem Test ließ das Debian-Paket ein 64-Tage-Zertifikat mit 31 verbleibenden Tagen in Ruhe und wollte es mit 29 erneuern. Der alte Standard von 30 Tagen war noch aktiv, und [die Certbot-Entwickler haben ihn](https://github.com/certbot/certbot/pull/10306) für 4.1.0 entfernt. Das schadet nicht, denn so wird früher erneuert, nicht später.

## Wo verstecken sich sonst noch feste Zahlen?

Let’s Encrypt schlägt vor, Cronjobs, Wrapper-Skripte und Runbooks nach 83, 80 und 60 zu durchsuchen. Fang mit den Jobs an, als root:

```bash
grep -rnE 'certbot|acme\.sh' /etc/cron* /var/spool/cron
```

Auf unserem Testrechner fand das neben dem Job aus dem Paket auch den erzwungenen:

```text
/etc/cron.d/renew-certs:1:0 3 1,15 */3 * root certbot renew --force-renewal -q
```

Durchsuche dann deine eigenen Notizen und Skripte. Ersetze `runbooks/` durch deinen Ordner:

```bash
grep -rnwE '60|80|83' runbooks/
```

```text
runbooks/tls.md:1:Renew the shop certificate 80 days after issue.
```

Ein Kalendereintrag steht in keiner Datei. Frag also die Person, die von Hand erneuert.

## Wie behebst du es?

Lass den Job oft nachsehen und den Client entscheiden:

```text
# BAD: fixed dates, up to 14 days too late at 64 days
0 3 1,15 */3 * root certbot renew --force-renewal -q

# FIXED: looks twice a day, renews only when it is due
0 0,12 * * * root certbot renew -q
```

Das Certbot-Handbuch setzt [eine zufällige Pause](https://eff-certbot.readthedocs.io/en/stable/using.html#setting-up-automated-renewal) vor den Befehl, damit nicht jeder Server in derselben Minute anfragt. Hat dein Paket schon einen Timer, lösche die alte Zeile und füge nichts hinzu.

Zwei Dinge können eine rechtzeitige Erneuerung trotzdem zunichtemachen:

- **Der Webserver behält das alte Zertifikat.** Eine neue Datei auf der Platte ändert nichts, bis er neu lädt. Nimm Certbots [`--deploy-hook`](https://eff-certbot.readthedocs.io/en/stable/using.html#renewing-certificates).
- **Die Domainprüfung scheitert.** Weil eine Prüfung nur noch 10 Tage weiter gilt, erwarten wir, dass fast jede Erneuerung die Domain neu prüft. Ein abgelaufener DNS-Schlüssel oder ein vor Wochen geschlossener Port 80 zeigt sich dann bei der nächsten Erneuerung.

Kommt das neue Zertifikat an, aber Clients lehnen den Namen ab, ist das ein anderer Fehler: siehe [Zertifikat passt nicht zum Hostnamen](/de/blog/certificate-name-mismatch/).

## Wie bemerkst du eine gescheiterte Erneuerung?

Prüfe das Zertifikat, das dein Server wirklich schickt, nicht die Datei:

```bash
openssl s_client -connect letsencrypt.org:443 -servername letsencrypt.org </dev/null 2>/dev/null \
  | openssl x509 -noout -dates
```

```text
notBefore=Dec  7 18:53:16 2026 GMT
notAfter=Mar  7 18:53:15 2027 GMT
```

Für einen Alarm speicherst du dieses Zertifikat als `cert.pem` und fragst, ob es innerhalb von 14 Tagen endet (1.209.600 Sekunden). Ist das der Fall, endet der Befehl mit Exit-Code 1:

```bash
openssl x509 -in cert.pem -noout -checkend 1209600
```

```text
Certificate will not expire
```

Hier läuft das Zertifikat in dieser Zeit also nicht ab. Sieh dir auch deinen bestehenden Schwellenwert an. Ein Alarm bei 30 verbleibenden Tagen passt zu einem 90-Tage-Zertifikat. Bei 64 Tagen erneuert ein Client, der auf das letzte Drittel wartet, erst bei 21 Tagen. Der Alarm schlägt dann in jedem gesunden Zyklus an, bis ihn alle ignorieren. Wir würden jetzt 14 Tage nehmen und 10, sobald Zertifikate 45 Tage gelten.

## Was solltest du heute prüfen?

1. Finde heraus, was die Erneuerung startet: ein Timer, eine Cron-Zeile, ein Skript oder eine Person.
2. Suche nach `--force-renewal` und nach 60, 80 und 83.
3. Führe `certbot --version` aus oder das Gegenstück für deinen Client.
4. Gib die Regel in die Erneuerungsprüfung ein und lies die Antworten für 64 und 45 Tage.
5. Ersetze feste Termine durch eine tägliche Prüfung.
6. Stelle sicher, dass der Webserver nach einer Erneuerung neu lädt.
7. Setze den Alarm auf unter 21 Tage.

Die Erneuerungsprüfung im [Certificate Decoder](/de/certificate-decoder/) läuft in deinem Browser. Sie prüft die Regel, nicht deinen Server: Sie sieht nicht, ob der Job läuft, ob ARI den Termin verschiebt oder ob der Webserver die neue Datei lädt.

Welches deiner Zertifikate würde als Erstes ablaufen, ohne dass es jemand merkt?
