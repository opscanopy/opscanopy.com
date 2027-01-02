---
title: "Let's Encrypt à 64 jours : votre renouvellement suit-il ?"
description: "Dès le 10 février 2027, les certificats Let's Encrypt durent 64 jours, et non 90. Comment vérifier une ligne cron, un timer ou une date fixe, et quoi changer."
pubDate: 2027-01-02
tags: ["tls", "security"]
lang: fr
translationOf: "lets-encrypt-64-day-certificates"
relatedTool:
  name: "Certificate Decoder"
  href: "/certificate-decoder"
---

![Un certificat au-dessus d'une ligne de temps, pleine jusqu'au jour 64 et seulement en pointillés de là au jour 90](/blog/lets-encrypt-64-day-certificates-hero.svg)
<!-- keywords: primary: certbot renew cron (9 suggestions) | secondaries: let's encrypt 64 day certificates | source: docs/growth/opportunities.md, rank 13 (2027-01-01) -->
<!-- insight: nothing breaks on 10 February; the first 64-day certificates end in mid-April. Certbot 4.0.0, the version in Debian 13, still renews at 30 days left although its manual says one third (run in a Debian 13 container, 2027-01-02; fixed in 4.1.0 by certbot PR 10306) -->

Imaginons que cette ligne de `/etc/cron.d/` renouvelle votre certificat :

```text
0 3 1,15 */3 * root certbot renew --force-renewal -q
```

Elle s'exécute à 03:00 le 1er et le 15 janvier, avril, juillet et octobre. Avec des certificats de 90 jours, cela fonctionne.

Rejouez maintenant la scène avec les nouveaux. L'exécution du 15 avril 2027 obtient un certificat qui se termine le 18 juin. La suivante a lieu le 1er juillet. Pendant 13 jours, chaque visiteur voit une erreur de certificat, et le log de cron n'indique rien d'anormal.

> **TL;DR**
>
> - À partir du 10 février 2027, tout certificat que Let's Encrypt émet ou renouvelle dure 64 jours par défaut. Celui de 90 jours que vous avez aujourd'hui va jusqu'à son terme.
> - Si `certbot renew` s'exécute une ou deux fois par jour sans `--force-renewal`, la planification peut rester.
> - Le risque, ce sont les dates fixes. Un renouvellement forcé tous les deux mois laisse 2 jours dans le pire des cas. « 80 jours après l'émission » arrive 16 jours trop tard.
> - Renouvelez quand il reste environ un tiers de la durée de vie. Cela vaut aussi pour les 45 jours prévus en 2028.

## Que change le 10 février 2027 ?

| Pour les certificats émis à partir de | Durée de vie par défaut | Une vérification de domaine réussie est réutilisable pendant |
|---|---|---|
| Aujourd'hui | 90 jours | 30 jours |
| 10 février 2027 | 64 jours | 10 jours |
| 16 février 2028 | 45 jours | 7 heures |

Les deux premières lignes figurent dans [l'annonce d'octobre 2026](https://letsencrypt.org/2026/10/07/64-day-certs). Le jour de 2028 vient du [plan de décembre 2025](https://letsencrypt.org/2025/12/02/from-90-to-45) ; le texte plus récent dit seulement « in 2028 ».

Le changement concerne les certificats émis ou renouvelés ce jour-là ou après. Les certificats valides ne sont pas révoqués, et Let's Encrypt prévoit que le dernier certificat de 90 jours se terminera le 11 mai 2027.

Rien ne casse donc le 10 février. Un certificat émis ce jour-là se termine à la mi-avril ; c'est donc au plus tôt à ce moment qu'une mauvaise planification peut se voir.

Let's Encrypt ne vous préviendra pas non plus. Le service a [cessé d'envoyer ses e-mails d'expiration](https://letsencrypt.org/2025/01/22/ending-expiration-emails/) le 4 juin 2025.

## Faut-il changer quelque chose ?

Cela dépend de ce qui décide du jour du renouvellement.

- **Le client décide, et il prend en charge ARI.** ACME Renewal Information permet à Let's Encrypt de dire à votre client quand renouveler. Avec des renouvellements automatiques et ARI, vous [« should be all set »](https://letsencrypt.org/2026/10/07/64-day-certs) : tout devrait être en ordre.
- **Le client décide d'après le temps restant.** C'est bon si la tâche s'exécute tous les jours.
- **Vous avez décidé, avec une date ou un nombre de jours.** Vérifiez. Let's Encrypt conseille de renouveler vers les deux tiers de la durée de vie : vers le jour 42 sur 64, ou le jour 30 sur 45.

Sur le [forum de Let's Encrypt](https://community.letsencrypt.org/t/when-certificates-expire-in-64-days-how-and-when-to-change-the-cron-job/252017), quelqu'un a demandé comment modifier une tâche cron qui lance Certbot deux fois par jour. La réponse : une tâche qui s'exécute au moins une fois par jour peut rester. Elle ne fait que regarder ; c'est Certbot qui décide.

## Comment vérifier une ligne cron ?

Ouvrez le [Certificate Decoder](/fr/certificate-decoder/) et allez à la vérification du renouvellement, sous le décodeur. Entrez le jour d'émission, 15 avril 2027, et collez la ligne cron entière. L'outil voit `--force-renewal` et sélectionne « Requests a new certificate at every run » (demande un nouveau certificat à chaque exécution). Sa réponse pour la ligne ci-dessus :

```text
90 days: in time; 64 days: too late; 45 days: too late.
```

Donc à temps avec 90 jours, trop tard avec 64 et 45. En dessous figurent les renouvellements à 64 jours :

| Jour du renouvellement | Fin du certificat | Jours restants |
|---|---|---|
| 2027-07-01 | 2027-06-18 | 13 jours trop tard |
| 2027-07-15 | 2027-09-03 | 50 |
| 2027-10-01 | 2027-09-17 | 14 jours trop tard |

L'outil avertit aussi : « If one renewal fails, the next try comes after the certificate has ended (at 90, 64 and 45 days). » Si un renouvellement échoue, l'essai suivant vient donc après la fin du certificat. Cette tâche n'avait pas de seconde chance, même avant le changement.

Voici d'autres règles courantes, avec le même jour d'émission. Les nombres sont les jours restants au moment du renouvellement :

| Règle (ligne cron, ou jours après l'émission) | Certificat de 90 jours | Certificat de 64 jours | Certificat de 45 jours |
|---|---|---|---|
| `0 0,12 * * *`, non forcé | 29 à 30 restants | 21 restants | 14 à 15 restants |
| `0 3 1 * *`, forcé | 59 à 74 restants | 33 à 48 restants | 14 à 29 restants |
| `0 3 1 */2 *`, forcé | 28 à 74 restants | **2 restants au pire** | **17 trop tard au pire** |
| 60 jours après l'émission | 30 restants | **4 restants** | **15 trop tard** |
| 80 jours après l'émission | 10 restants | **16 trop tard** | **35 trop tard** |

Vous hésitez sur les jours que désigne vraiment une ligne ? Le [Cron Expression Tester](/fr/cron-expression-tester/) liste ses prochaines exécutions. Pour `0 3 1,15 */3 *` en janvier 2027, ce sont le 15 janvier, le 1er avril, le 15 avril, le 1er juillet et le 15 juillet. Le trou entre avril et juillet est le problème. [Lire les expressions cron](/fr/blog/cron-expressions-explained/) présente la syntaxe.

> **Attention :** ne réparez pas cela en lançant la tâche forcée tous les jours. Let's Encrypt autorise [5 certificats pour le même ensemble de noms en 7 jours](https://letsencrypt.org/docs/rate-limits/#new-certificates-per-exact-set-of-identifiers). Au-delà, un renouvellement dont vous avez vraiment besoin est refusé lui aussi ; seuls les renouvellements par ARI sont [exemptés](https://letsencrypt.org/docs/rate-limits/#ari-renewals).

## Et si c'est un timer systemd qui s'en charge ?

Demandez à systemd quand le timer s'exécutera la prochaine fois. Sur Debian 13 avec le paquet `certbot` :

```bash
systemctl list-timers --all certbot.timer
```

```text
NEXT                        LEFT LAST PASSED UNIT          ACTIVATES
Sat 2027-01-02 07:13:32 UTC  11h -         - certbot.timer certbot.service
```

L'unité contient `OnCalendar=*-*-* 00,12:00:00`, soit deux fois par jour, plus un délai aléatoire de 12 heures au maximum. La vérification du renouvellement ne lit que des lignes cron ; entrez donc un timer de ce genre sous la forme `0 0,12 * * *`. Elle ne compte pas le délai aléatoire. Pour d'autres calendriers, voir [Migrer de cron vers les timers systemd](/fr/blog/cron-to-systemd-timers/).

> **Piège :** le même paquet installe aussi `/etc/cron.d/certbot`. Cette ligne ne fait rien tant que systemd est actif ; la trouver ne prouve donc pas qu'un renouvellement a lieu. Regardez le timer.

## Quelle version du client avez-vous ?

```bash
certbot --version
```

```text
certbot 4.0.0
```

| Client, avec son numéro de version | Renouvelle par défaut |
|---|---|
| Certbot 4.1 et plus récent | Quand ARI le dit, sinon quand il reste [un tiers de la durée de vie](https://eff-certbot.readthedocs.io/en/stable/using.html#renewing-certificates) ([journal des modifications](https://github.com/certbot/certbot/blob/main/certbot/CHANGELOG.md)) |
| Certbot avant 4.0 | [30 jours avant la fin](https://github.com/certbot/certbot/blob/main/certbot/CHANGELOG.md) |
| acme.sh à partir de 3.1.4 | [Quand ARI le dit](https://github.com/acmesh-official/acme.sh/releases) |
| acme.sh 3.1.3 | [30 jours après l'émission](https://github.com/acmesh-official/acme.sh/blob/3.1.3/acme.sh#L68), moins un jour |
| acme.sh jusqu'à 3.1.2 | [60 jours après l'émission](https://github.com/acmesh-official/acme.sh/blob/3.1.2/acme.sh#L68), moins un jour |

La dernière ligne demande une action : à 64 jours, elle laisse 5 jours pour réessayer, et à 45 jours, c'est trop tard. Mettez acme.sh à jour.

Un vieux Certbot n'est pas une urgence. « 30 jours avant la fin » fonctionne encore avec 64 jours et avec 45. Il renouvelle seulement plus souvent que nécessaire.

Certbot 4.0.0, la version de Debian 13, est un cas particulier. Son manuel parle d'un tiers de la durée de vie. Dans notre essai, le paquet de Debian n'a pas touché à un certificat de 64 jours quand il en restait 31, et a voulu le renouveler quand il en restait 29. L'ancienne valeur par défaut de 30 jours était encore active, et [les développeurs de Certbot l'ont supprimée](https://github.com/certbot/certbot/pull/10306) pour la 4.1.0. Cela ne fait aucun dégât : le renouvellement a lieu plus tôt, et non plus tard.

## Où d'autres nombres fixes se cachent-ils ?

Let's Encrypt suggère de chercher 83, 80 et 60 dans les tâches cron, les scripts et les runbooks. Commencez par les tâches, en root :

```bash
grep -rnE 'certbot|acme\.sh' /etc/cron* /var/spool/cron
```

Sur notre machine de test, cette commande a trouvé la tâche forcée à côté de celle du paquet :

```text
/etc/cron.d/renew-certs:1:0 3 1,15 */3 * root certbot renew --force-renewal -q
```

Cherchez ensuite dans vos propres notes et scripts. Remplacez `runbooks/` par votre dossier :

```bash
grep -rnwE '60|80|83' runbooks/
```

```text
runbooks/tls.md:1:Renew the shop certificate 80 days after issue.
```

Un rendez-vous d'agenda ne figure dans aucun fichier : demandez donc à la personne qui renouvelle à la main.

## Comment corriger ?

Laissez la tâche regarder souvent, et laissez le client décider :

```text
# BAD: fixed dates, up to 14 days too late at 64 days
0 3 1,15 */3 * root certbot renew --force-renewal -q

# FIXED: looks twice a day, renews only when it is due
0 0,12 * * * root certbot renew -q
```

Le manuel de Certbot ajoute [une pause aléatoire](https://eff-certbot.readthedocs.io/en/stable/using.html#setting-up-automated-renewal) devant la commande, pour que tous les serveurs n'appellent pas à la même minute. Si votre paquet a déjà un timer, supprimez l'ancienne ligne et n'ajoutez rien.

Deux choses peuvent encore faire échouer un renouvellement qui arrive à temps :

- **Le serveur web garde l'ancien certificat.** Un nouveau fichier sur le disque ne change rien avant un rechargement. Utilisez le [`--deploy-hook`](https://eff-certbot.readthedocs.io/en/stable/using.html#renewing-certificates) de Certbot.
- **La vérification du domaine échoue.** La réutilisation étant réduite à 10 jours, nous nous attendons à ce que presque chaque renouvellement vérifie de nouveau le domaine. Une clé DNS expirée ou un port 80 fermé il y a des semaines se révèle alors au renouvellement suivant.

Si le nouveau certificat arrive mais que les clients refusent le nom, c'est une autre faute : voir [Certificate name mismatch](/fr/blog/certificate-name-mismatch/).

## Comment remarquer un renouvellement qui échoue ?

Vérifiez le certificat que votre serveur envoie réellement, pas le fichier :

```bash
openssl s_client -connect letsencrypt.org:443 -servername letsencrypt.org </dev/null 2>/dev/null \
  | openssl x509 -noout -dates
```

```text
notBefore=Dec  7 18:53:16 2026 GMT
notAfter=Mar  7 18:53:15 2027 GMT
```

Pour une alerte, enregistrez ce certificat sous `cert.pem` et demandez s'il se termine dans les 14 jours (1 209 600 secondes). Si oui, la commande se termine avec le code 1 :

```bash
openssl x509 -in cert.pem -noout -checkend 1209600
```

```text
Certificate will not expire
```

Regardez aussi votre seuil actuel. Une alerte à 30 jours restants convient à un certificat de 90 jours. À 64 jours, un client qui renouvelle au dernier tiers n'y arrive qu'à 21 jours ; l'alerte se déclenche donc à chaque cycle sain, jusqu'à ce que plus personne n'y prête attention. Nous prendrions 14 jours aujourd'hui, et 10 quand les certificats dureront 45 jours.

## Que vérifier aujourd'hui ?

1. Trouvez ce qui déclenche le renouvellement : un timer, une ligne cron, un script ou une personne.
2. Cherchez `--force-renewal`, ainsi que 60, 80 et 83.
3. Lancez `certbot --version`, ou l'équivalent pour votre client.
4. Entrez la règle dans la vérification du renouvellement et lisez les réponses pour 64 et 45 jours.
5. Remplacez les dates fixes par une vérification quotidienne.
6. Assurez-vous que le serveur web recharge sa configuration après un renouvellement.
7. Réglez l'alerte sous 21 jours.

La vérification du renouvellement du [Certificate Decoder](/fr/certificate-decoder/) fonctionne dans votre navigateur. Elle teste la règle, pas votre serveur : elle ne peut pas voir si la tâche s'exécute, si ARI déplace la date, ni si le serveur web charge le nouveau fichier.

Lequel de vos certificats serait le premier à expirer sans que personne ne regarde ?
