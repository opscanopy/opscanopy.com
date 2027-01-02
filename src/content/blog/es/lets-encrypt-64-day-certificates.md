---
title: "Let's Encrypt a 64 días: ¿funciona tu renovación?"
description: "Desde el 10 de febrero de 2027, los certificados de Let's Encrypt duran 64 días, no 90. Cómo revisar una línea de cron, un timer o una fecha fija de renovación."
pubDate: 2027-01-02
tags: ["tls", "security"]
lang: es
translationOf: "lets-encrypt-64-day-certificates"
relatedTool:
  name: "Certificate Decoder"
  href: "/certificate-decoder"
---

![Un certificado sobre una línea de tiempo continua hasta el día 64 y solo discontinua desde ahí hasta el día 90](/blog/lets-encrypt-64-day-certificates-hero.svg)
<!-- keywords: primary: certbot renew cron (9 suggestions) | secondaries: let's encrypt 64 day certificates | source: docs/growth/opportunities.md, rank 13 (2027-01-01) -->
<!-- insight: nothing breaks on 10 February; the first 64-day certificates end in mid-April. Certbot 4.0.0, the version in Debian 13, still renews at 30 days left although its manual says one third (run in a Debian 13 container, 2027-01-02; fixed in 4.1.0 by certbot PR 10306) -->

Supón que esta línea de `/etc/cron.d/` renueva tu certificado:

```text
0 3 1,15 */3 * root certbot renew --force-renewal -q
```

Se ejecuta a las 03:00 los días 1 y 15 de enero, abril, julio y octubre. Con certificados de 90 días, funciona.

Ahora repásala con los nuevos. La ejecución del 15 de abril de 2027 obtiene un certificado que termina el 18 de junio. La siguiente es el 1 de julio. Durante 13 días, todos los visitantes reciben un error de certificado, y el log de cron no muestra nada raro.

> **TL;DR**
>
> - Desde el 10 de febrero de 2027, todo certificado que Let's Encrypt emite o renueva dura 64 días por defecto. El de 90 días que tienes hoy llega hasta su final.
> - Si `certbot renew` se ejecuta una o dos veces al día sin `--force-renewal`, el calendario puede quedarse igual.
> - El riesgo son las fechas fijas. Una renovación forzada cada dos meses deja 2 días en el peor caso. "80 días después de la emisión" llega 16 días tarde.
> - Renueva cuando quede alrededor de un tercio de la duración. Eso también sirve para los 45 días previstos para 2028.

## ¿Qué cambia el 10 de febrero de 2027?

| Para certificados emitidos desde | Duración por defecto | Una comprobación de dominio superada se puede reutilizar durante |
|---|---|---|
| Hoy | 90 días | 30 días |
| 10 de febrero de 2027 | 64 días | 10 días |
| 16 de febrero de 2028 | 45 días | 7 horas |

Las dos primeras filas están en el [anuncio de octubre de 2026](https://letsencrypt.org/2026/10/07/64-day-certs). El día de 2028 viene del [plan de diciembre de 2025](https://letsencrypt.org/2025/12/02/from-90-to-45); el texto más reciente solo dice "in 2028".

El cambio se aplica a los certificados emitidos o renovados ese día o después. Los certificados válidos no se revocan, y Let's Encrypt calcula que el último certificado de 90 días terminará el 11 de mayo de 2027.

Así que el 10 de febrero no se rompe nada. Un certificado emitido ese día termina a mediados de abril, y antes de esa fecha no se puede notar un calendario equivocado.

Let's Encrypt tampoco te avisará. [Dejó de enviar sus correos de vencimiento](https://letsencrypt.org/2025/01/22/ending-expiration-emails/) el 4 de junio de 2025.

## ¿Tienes que cambiar algo?

Depende de qué decide el día de la renovación.

- **Decide el cliente, y admite ARI.** ACME Renewal Information permite que Let's Encrypt le diga a tu cliente cuándo renovar. Con renovaciones automáticas y ARI, ["should be all set"](https://letsencrypt.org/2026/10/07/64-day-certs): según Let's Encrypt, deberías tenerlo todo listo.
- **Decide el cliente, según el tiempo que queda.** Está bien si la tarea se ejecuta todos los días.
- **Lo decidiste tú, con una fecha o un número de días.** Revísalo. Let's Encrypt aconseja renovar cuando han pasado unos dos tercios de la duración: hacia el día 42 de 64, o el día 30 de 45.

Una de las preguntas del [foro de Let's Encrypt](https://community.letsencrypt.org/t/when-certificates-expire-in-64-days-how-and-when-to-change-the-cron-job/252017) era cómo cambiar una tarea de cron que ejecuta Certbot dos veces al día. La respuesta que recibió: una tarea que se ejecuta al menos una vez al día puede quedarse. Solo mira; quien decide es Certbot.

## ¿Cómo compruebas una línea de cron?

Abre el [Certificate Decoder](/es/certificate-decoder/) y ve a la comprobación de renovación, debajo del decodificador. Introduce el día de emisión, el 15 de abril de 2027, y pega la línea de cron entera. Detecta `--force-renewal` y selecciona "Requests a new certificate at every run" (pide un certificado nuevo en cada ejecución). La respuesta para la línea de arriba:

```text
90 days: in time; 64 days: too late; 45 days: too late.
```

Es decir: a tiempo con 90 días, tarde con 64 y con 45. Debajo están las renovaciones con 64 días:

| Día de la renovación | El certificado termina el | Días que quedan |
|---|---|---|
| 2027-07-01 | 2027-06-18 | 13 días tarde |
| 2027-07-15 | 2027-09-03 | 50 |
| 2027-10-01 | 2027-09-17 | 14 días tarde |

También avisa: "If one renewal fails, the next try comes after the certificate has ended (at 90, 64 and 45 days)." Si una renovación falla, el siguiente intento llega cuando el certificado ya ha terminado. Esta tarea no tenía una segunda oportunidad ni siquiera antes del cambio.

Estas son otras reglas habituales, con el mismo día de emisión. Los números son los días que quedan en el momento de la renovación:

| Regla (línea de cron, o días después de la emisión) | Certificado de 90 días | Certificado de 64 días | Certificado de 45 días |
|---|---|---|---|
| `0 0,12 * * *`, sin forzar | quedan de 29 a 30 | quedan 21 | quedan de 14 a 15 |
| `0 3 1 * *`, forzada | quedan de 59 a 74 | quedan de 33 a 48 | quedan de 14 a 29 |
| `0 3 1 */2 *`, forzada | quedan de 28 a 74 | **quedan 2 en el peor caso** | **17 tarde en el peor caso** |
| 60 días después de la emisión | quedan 30 | **quedan 4** | **15 tarde** |
| 80 días después de la emisión | quedan 10 | **16 tarde** | **35 tarde** |

¿No sabes a qué días corresponde realmente una línea? El [Cron Expression Tester](/es/cron-expression-tester/) enumera sus próximas ejecuciones. Para `0 3 1,15 */3 *` en enero de 2027 son el 15 de enero, el 1 de abril, el 15 de abril, el 1 de julio y el 15 de julio. El hueco entre abril y julio es el problema. [Las expresiones cron explicadas](/es/blog/cron-expressions-explained/) cubre la sintaxis.

> **Cuidado:** no lo arregles ejecutando la tarea forzada todos los días. Let's Encrypt permite [5 certificados para el mismo conjunto de nombres en 7 días](https://letsencrypt.org/docs/rate-limits/#new-certificates-per-exact-set-of-identifiers). A partir de ahí, también se rechaza una renovación que de verdad necesitas; solo las renovaciones mediante ARI están [exentas](https://letsencrypt.org/docs/rate-limits/#ari-renewals).

## ¿Y si lo hace un timer de systemd?

Pregunta a systemd cuándo se ejecuta el timer la próxima vez. En Debian 13 con el paquete `certbot`:

```bash
systemctl list-timers --all certbot.timer
```

```text
NEXT                        LEFT LAST PASSED UNIT          ACTIVATES
Sat 2027-01-02 07:13:32 UTC  11h -         - certbot.timer certbot.service
```

La unidad dice `OnCalendar=*-*-* 00,12:00:00`, que es dos veces al día, más un retraso aleatorio de hasta 12 horas. La comprobación de renovación solo lee líneas de cron, así que introduce un timer como este como `0 0,12 * * *`. No tiene en cuenta el retraso aleatorio. Para otros calendarios, consulta [Migrar de cron a timers de systemd](/es/blog/cron-to-systemd-timers/).

> **Cuidado:** el mismo paquete instala también `/etc/cron.d/certbot`. Esa línea no hace nada mientras systemd está en marcha, así que encontrarla no demuestra que haya una renovación. Mira el timer.

## ¿Qué versión del cliente tienes?

```bash
certbot --version
```

```text
certbot 4.0.0
```

| Cliente, con su número de versión | Renueva por defecto |
|---|---|
| Certbot 4.1 y posteriores | Cuando lo dice ARI; si no, cuando queda [un tercio de la duración](https://eff-certbot.readthedocs.io/en/stable/using.html#renewing-certificates) ([registro de cambios](https://github.com/certbot/certbot/blob/main/certbot/CHANGELOG.md)) |
| Certbot anterior a 4.0 | [30 días antes del final](https://github.com/certbot/certbot/blob/main/certbot/CHANGELOG.md) |
| acme.sh desde 3.1.4 | [Cuando lo dice ARI](https://github.com/acmesh-official/acme.sh/releases) |
| acme.sh 3.1.3 | [30 días después de la emisión](https://github.com/acmesh-official/acme.sh/blob/3.1.3/acme.sh#L68), menos un día |
| acme.sh hasta 3.1.2 | [60 días después de la emisión](https://github.com/acmesh-official/acme.sh/blob/3.1.2/acme.sh#L68), menos un día |

La última fila exige que hagas algo: con 64 días deja 5 días para reintentos, y con 45 llega tarde. Actualiza acme.sh.

Un Certbot antiguo no es una emergencia. "30 días antes del final" sigue funcionando con 64 días y con 45. Solo renueva más a menudo de lo necesario.

Certbot 4.0.0, la versión de Debian 13, es un caso especial. Su manual dice un tercio de la duración. En nuestra prueba, el paquete de Debian no tocó un certificado de 64 días al que le quedaban 31 y quiso renovarlo cuando le quedaban 29. El antiguo valor por defecto de 30 días seguía activo, y [los desarrolladores de Certbot lo eliminaron](https://github.com/certbot/certbot/pull/10306) en la 4.1.0. No causa daño, porque renueva pronto, no tarde.

## ¿Dónde más se esconden números fijos?

Let's Encrypt propone buscar 83, 80 y 60 en las tareas de cron, los scripts auxiliares y los runbooks. Empieza por las tareas, como root:

```bash
grep -rnE 'certbot|acme\.sh' /etc/cron* /var/spool/cron
```

En nuestra máquina de pruebas, esto encontró la tarea forzada junto a la del paquete:

```text
/etc/cron.d/renew-certs:1:0 3 1,15 */3 * root certbot renew --force-renewal -q
```

Después busca en tus propias notas y scripts. Sustituye `runbooks/` por tu carpeta:

```bash
grep -rnwE '60|80|83' runbooks/
```

```text
runbooks/tls.md:1:Renew the shop certificate 80 days after issue.
```

Una cita en el calendario no está en ningún archivo, así que pregunta a la persona que renueva a mano.

## ¿Cómo se arregla?

Deja que la tarea mire a menudo y que decida el cliente:

```text
# BAD: fixed dates, up to 14 days too late at 64 days
0 3 1,15 */3 * root certbot renew --force-renewal -q

# FIXED: looks twice a day, renews only when it is due
0 0,12 * * * root certbot renew -q
```

El manual de Certbot añade [una pausa aleatoria](https://eff-certbot.readthedocs.io/en/stable/using.html#setting-up-automated-renewal) antes del comando, para que no todos los servidores pregunten en el mismo minuto. Si tu paquete ya trae un timer, borra la línea antigua y no añadas nada.

Dos cosas pueden frustrar todavía una renovación que llega a tiempo:

- **El servidor web conserva el certificado antiguo.** Un archivo nuevo en el disco no cambia nada hasta que se recarga. Usa el [`--deploy-hook`](https://eff-certbot.readthedocs.io/en/stable/using.html#renewing-certificates) de Certbot.
- **La comprobación de dominio falla.** Con la reutilización reducida a 10 días, esperamos que casi todas las renovaciones vuelvan a comprobar el dominio. Una clave de DNS caducada o un puerto 80 que se cerró hace semanas se nota entonces en la siguiente renovación.

Si llega el certificado nuevo pero los clientes rechazan el nombre, es otro fallo: consulta [El nombre del certificado no coincide](/es/blog/certificate-name-mismatch/).

## ¿Cómo te enteras de una renovación fallida?

Comprueba el certificado que tu servidor envía de verdad, no el archivo:

```bash
openssl s_client -connect letsencrypt.org:443 -servername letsencrypt.org </dev/null 2>/dev/null \
  | openssl x509 -noout -dates
```

```text
notBefore=Dec  7 18:53:16 2026 GMT
notAfter=Mar  7 18:53:15 2027 GMT
```

Para una alerta, guarda ese certificado como `cert.pem` y pregunta si termina en los próximos 14 días (1 209 600 segundos). En ese caso, el comando termina con el código 1:

```bash
openssl x509 -in cert.pem -noout -checkend 1209600
```

```text
Certificate will not expire
```

Este texto significa que el certificado no vence en ese plazo. Revisa también el umbral que ya tienes. Una alerta a los 30 días restantes encaja con un certificado de 90 días. Con 64 días, un cliente que renueva cuando queda un tercio no llega a ese punto hasta los 21 días, así que la alerta salta en cada ciclo sano hasta que la gente la ignora. Nosotros usaríamos 14 días ahora y 10 cuando los certificados duren 45.

## ¿Qué deberías comprobar hoy?

1. Averigua qué inicia la renovación: un timer, una línea de cron, un script o una persona.
2. Busca `--force-renewal` y los números 60, 80 y 83.
3. Ejecuta `certbot --version`, o el equivalente de tu cliente.
4. Introduce la regla en la comprobación de renovación y lee las respuestas para 64 y 45 días.
5. Sustituye las fechas fijas por una comprobación diaria.
6. Asegúrate de que el servidor web se recarga después de una renovación.
7. Pon la alerta por debajo de 21 días.

La comprobación de renovación del [Certificate Decoder](/es/certificate-decoder/) se ejecuta en tu navegador. Comprueba la regla, no tu servidor: no puede ver si la tarea se ejecuta, si ARI mueve la fecha ni si el servidor web carga el archivo nuevo.

¿Cuál de tus certificados sería el primero en terminar sin que nadie lo vigile?
