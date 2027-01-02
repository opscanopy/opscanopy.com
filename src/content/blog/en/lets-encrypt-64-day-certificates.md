---
title: "Let's Encrypt 64-day certificates: does your renewal work?"
description: "From 10 February 2027, Let's Encrypt certificates last 64 days, not 90. How to check a cron line, a timer or a fixed renewal date, and what to change today."
pubDate: 2027-01-02
tags: ["tls", "security"]
relatedTool:
  name: "Certificate Decoder"
  href: "/certificate-decoder"
---

![A certificate above a timeline that is solid up to day 64 and only dashed from there to day 90](/blog/lets-encrypt-64-day-certificates-hero.svg)
<!-- keywords: primary: certbot renew cron (9 suggestions) | secondaries: let's encrypt 64 day certificates | source: docs/growth/opportunities.md, rank 13 (2027-01-01) -->
<!-- insight: nothing breaks on 10 February; the first 64-day certificates end in mid-April. Certbot 4.0.0, the version in Debian 13, still renews at 30 days left although its manual says one third (run in a Debian 13 container, 2027-01-02; fixed in 4.1.0 by certbot PR 10306) -->

Say this line in `/etc/cron.d/` renews your certificate:

```text
0 3 1,15 */3 * root certbot renew --force-renewal -q
```

It runs at 03:00 on the 1st and the 15th of January, April, July and October. With 90-day certificates, that works.

Now play it through with the new ones. The run on 15 April 2027 fetches a certificate that ends on 18 June. The next run is on 1 July. For 13 days, every visitor gets a certificate error, and the cron log shows nothing wrong.

> **TL;DR**
>
> - From 10 February 2027, every certificate Let's Encrypt issues or renews lasts 64 days by default. The 90-day one you have today runs to its end.
> - If `certbot renew` runs once or twice a day without `--force-renewal`, the schedule can stay.
> - Fixed dates are the risk. A forced renewal every two months leaves 2 days at worst. "80 days after issue" comes 16 days too late.
> - Renew when about a third of the lifetime is left. That also works for the 45 days planned for 2028.

## What changes on 10 February 2027?

| For certificates issued from | Default lifetime | A passed domain check can be reused for |
|---|---|---|
| Today | 90 days | 30 days |
| 10 February 2027 | 64 days | 10 days |
| 16 February 2028 | 45 days | 7 hours |

The first two rows are in the [announcement of October 2026](https://letsencrypt.org/2026/10/07/64-day-certs). The day in 2028 comes from the [plan of December 2025](https://letsencrypt.org/2025/12/02/from-90-to-45); the newer text says only "in 2028".

The change applies to certificates issued or renewed on or after that day. Valid certificates are not revoked, and Let's Encrypt expects the last 90-day certificate to end on 11 May 2027.

So nothing breaks on 10 February. A certificate issued that day ends in the middle of April, so that is the earliest a wrong schedule can show.

Let's Encrypt will not warn you, either. It [stopped its expiry e-mails](https://letsencrypt.org/2025/01/22/ending-expiration-emails/) on 4 June 2025.

## Do you have to change anything?

That depends on what decides the day of the renewal.

- **The client decides, and it supports ARI.** ACME Renewal Information lets Let's Encrypt tell your client when to renew. With automatic renewals and ARI you ["should be all set"](https://letsencrypt.org/2026/10/07/64-day-certs).
- **The client decides by the time left.** This is fine if the job runs every day.
- **You decided, with a date or a number of days.** Check it. Let's Encrypt advises renewing at about two thirds of the lifetime: around day 42 of 64, or day 30 of 45.

One of the questions in the [Let's Encrypt forum](https://community.letsencrypt.org/t/when-certificates-expire-in-64-days-how-and-when-to-change-the-cron-job/252017) was how to change a cron job that runs Certbot twice a day. The answer there: a job that runs at least once a day can stay. It only looks; Certbot decides.

## How do you check a cron line?

Open the [Certificate Decoder](/certificate-decoder/) and go to the renewal check below the decoder. Enter the day of issue, 15 April 2027, and paste the whole cron line. It sees `--force-renewal` and selects "Requests a new certificate at every run". The answer for the line above:

```text
90 days: in time; 64 days: too late; 45 days: too late.
```

Below it are the renewals at 64 days:

| Day of the renewal | Certificate ends on | Days left |
|---|---|---|
| 2027-07-01 | 2027-06-18 | 13 days too late |
| 2027-07-15 | 2027-09-03 | 50 |
| 2027-10-01 | 2027-09-17 | 14 days too late |

It also warns: "If one renewal fails, the next try comes after the certificate has ended (at 90, 64 and 45 days)." This job had no second chance even before the change.

Here are other common rules, with the same day of issue. The numbers are the days left at the renewal:

| Rule (cron line, or days after issue) | 90-day certificate | 64-day certificate | 45-day certificate |
|---|---|---|---|
| `0 0,12 * * *`, not forced | 29 to 30 left | 21 left | 14 to 15 left |
| `0 3 1 * *`, forced | 59 to 74 left | 33 to 48 left | 14 to 29 left |
| `0 3 1 */2 *`, forced | 28 to 74 left | **2 left at worst** | **17 too late at worst** |
| 60 days after issue | 30 left | **4 left** | **15 too late** |
| 80 days after issue | 10 left | **16 too late** | **35 too late** |

Not sure which days a line really means? The [Cron Expression Tester](/cron-expression-tester/) lists its next runs. For `0 3 1,15 */3 *` in January 2027 those are 15 January, 1 April, 15 April, 1 July and 15 July. The gap from April to July is the problem. [Cron expressions explained](/blog/cron-expressions-explained/) covers the syntax.

> **Warning:** do not repair this by running the forced job every day. Let's Encrypt allows [5 certificates for the same set of names in 7 days](https://letsencrypt.org/docs/rate-limits/#new-certificates-per-exact-set-of-identifiers). After that, a renewal you really need is refused too; only renewals through ARI are [exempt](https://letsencrypt.org/docs/rate-limits/#ari-renewals).

## What if a systemd timer does it?

Ask systemd when the timer runs next. On Debian 13 with the `certbot` package:

```bash
systemctl list-timers --all certbot.timer
```

```text
NEXT                        LEFT LAST PASSED UNIT          ACTIVATES
Sat 2027-01-02 07:13:32 UTC  11h -         - certbot.timer certbot.service
```

The unit says `OnCalendar=*-*-* 00,12:00:00`, which is twice a day, plus a random delay of up to 12 hours. The renewal check reads cron lines only, so enter a timer like this as `0 0,12 * * *`. It does not count the random delay. For other calendars, see [Migrating from cron to systemd timers](/blog/cron-to-systemd-timers/).

> **Gotcha:** the same package also installs `/etc/cron.d/certbot`. That line does nothing while systemd is running, so finding it does not prove that a renewal happens. Look at the timer.

## Which client version do you have?

```bash
certbot --version
```

```text
certbot 4.0.0
```

| Client, with its version number | Renews by default |
|---|---|
| Certbot 4.1 and newer | When ARI says so, otherwise with [a third of the lifetime left](https://eff-certbot.readthedocs.io/en/stable/using.html#renewing-certificates) ([changelog](https://github.com/certbot/certbot/blob/main/certbot/CHANGELOG.md)) |
| Certbot before 4.0 | [30 days before the end](https://github.com/certbot/certbot/blob/main/certbot/CHANGELOG.md) |
| acme.sh from 3.1.4 | [When ARI says so](https://github.com/acmesh-official/acme.sh/releases) |
| acme.sh 3.1.3 | [30 days after issue](https://github.com/acmesh-official/acme.sh/blob/3.1.3/acme.sh#L68), minus one day |
| acme.sh up to 3.1.2 | [60 days after issue](https://github.com/acmesh-official/acme.sh/blob/3.1.2/acme.sh#L68), minus one day |

The last row needs action: at 64 days it leaves 5 days for retries, and at 45 days it is too late. Update acme.sh.

An old Certbot is not an emergency. "30 days before the end" still works with 64 days and with 45. It just renews more often than it needs to.

Certbot 4.0.0, the version in Debian 13, is a special case. Its manual says a third of the lifetime. In our test, Debian's package left a 64-day certificate alone with 31 days left and wanted to renew it with 29. The old 30-day default was still active, and [Certbot's developers removed it](https://github.com/certbot/certbot/pull/10306) for 4.1.0. That does no harm, because it renews early, not late.

## Where else do fixed numbers hide?

Let's Encrypt suggests searching cron jobs, wrapper scripts and runbooks for 83, 80 and 60. Start with the jobs, as root:

```bash
grep -rnE 'certbot|acme\.sh' /etc/cron* /var/spool/cron
```

On our test machine, this found the forced job beside the one from the package:

```text
/etc/cron.d/renew-certs:1:0 3 1,15 */3 * root certbot renew --force-renewal -q
```

Then search your own notes and scripts. Replace `runbooks/` with your folder:

```bash
grep -rnwE '60|80|83' runbooks/
```

```text
runbooks/tls.md:1:Renew the shop certificate 80 days after issue.
```

A calendar entry is not in any file, so ask the person who renews by hand.

## How do you fix it?

Let the job look often, and let the client decide:

```text
# BAD: fixed dates, up to 14 days too late at 64 days
0 3 1,15 */3 * root certbot renew --force-renewal -q

# FIXED: looks twice a day, renews only when it is due
0 0,12 * * * root certbot renew -q
```

Certbot's manual adds [a random pause](https://eff-certbot.readthedocs.io/en/stable/using.html#setting-up-automated-renewal) before the command, so that not every server asks at the same minute. If your package already has a timer, delete the old line and add nothing.

Two things can still stop a renewal that comes in time:

- **The web server keeps the old certificate.** A new file on disk changes nothing until a reload. Use Certbot's [`--deploy-hook`](https://eff-certbot.readthedocs.io/en/stable/using.html#renewing-certificates).
- **The domain check fails.** With reuse cut to 10 days, we expect nearly every renewal to check the domain again. A DNS key that expired or a port 80 that was closed weeks ago then shows at the next renewal.

If the new certificate arrives but clients refuse the name, that is another fault: see [Certificate name mismatch](/blog/certificate-name-mismatch/).

## How do you notice a failed renewal?

Check the certificate your server really sends, not the file:

```bash
openssl s_client -connect letsencrypt.org:443 -servername letsencrypt.org </dev/null 2>/dev/null \
  | openssl x509 -noout -dates
```

```text
notBefore=Dec  7 18:53:16 2026 GMT
notAfter=Mar  7 18:53:15 2027 GMT
```

For an alert, save that certificate as `cert.pem` and ask whether it ends within 14 days (1,209,600 seconds). The command exits with 1 if it does:

```bash
openssl x509 -in cert.pem -noout -checkend 1209600
```

```text
Certificate will not expire
```

Look at your existing threshold too. An alert at 30 days left fits a 90-day certificate. At 64 days, a client that renews with a third left gets there only at 21 days, so the alert fires in every healthy cycle until people ignore it. We would use 14 days now and 10 once certificates last 45.

## What should you check today?

1. Find what starts the renewal: a timer, a cron line, a script or a person.
2. Look for `--force-renewal` and for 60, 80 and 83.
3. Run `certbot --version`, or the same for your client.
4. Put the rule into the renewal check and read the 64-day and 45-day answers.
5. Replace fixed dates with a daily check.
6. Make sure the web server reloads after a renewal.
7. Set the alert below 21 days.

The renewal check in the [Certificate Decoder](/certificate-decoder/) runs in your browser. It tests the rule, not your server: it cannot see whether the job runs, whether ARI moves the date, or whether the web server loads the new file.

Which of your certificates would be the first to end with nobody watching?
