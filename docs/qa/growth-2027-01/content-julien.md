# Content, round 1: Julien Moreau

2 January 2027, branch `growth/2027-01`, nothing committed.

**In short**

- F1 to F21 and the two privacy sentences are in, in all five languages: 15 answers changed, 6 questions added. No old question changed.
- I tried every sentence in the tool first. **Eight answers in `texts.md` did not match the tool or the facts, so I corrected them** (next section): F1, F3, F4, F6, F10, F15, F16 and F18.
- No other FAQ answer says that the page address holds the input (F2 was the only one among the twelve tools), so `texts.md` needs no new row.
- `tool-faqs.test.ts` and `tool-faqs.frozen.test.ts`: 240 of 240 pass. Ten of them are new.
- 85 pages (16 tools and the privacy page, five languages) opened at 360 px: every new text is there, nothing runs over. Analytics blocked.

## Where the text differs from `texts.md`

| # | The list said | What the tool or the source shows | Now |
|---|---|---|---|
| F1 | A context that is not allowed in its place "is not reported". Unknown names are part of "Unrecognized named-value" | `if: ${{ secrets.A != '' }}` **is** reported as an error. An unknown step or matrix name is not that GitHub message, only an unknown context is | "reported only when an if: reads secrets"; the GitHub message stands for the unknown context only |
| F3 | Both clock rules are "the rule of cronie" | Only the autumn rule is. The cronie manual, cron(8): jobs in a skipped hour "will be run immediately". Our tool leaves them out: `30 2 13-16 3 *` in New York shows no run on 14 March 2027 | Names the difference |
| F4 | Vendor extensions and `MAILTO` "surface as migration notes" | `0 3 L * *`, `15W`, `5L`, `1#2` and a line `MAILTO=…` give "Could not convert" | Says that they are refused; names a real note instead (day of the month with a weekday) |
| F6 | `increase` is in the list of functions that both languages share | LogQL to PromQL refuses `increase`. PromQL to LogQL turns it into `count_over_time`. `sum_over_time` and `avg_over_time` come out without `unwrap`, which LogQL needs | `increase` only in the sentence on the changed name; one sentence on `unwrap` |
| F10 | Marks the token as expired "from that second on" | A token that is already on the page stays "Valid" when its second passes; only a new input is judged again | "if that second has been reached" |
| F15 | "current browsers, Go and curl" | The decoder itself says: "curl before 8.24.0 accepts this certificate too" | "curl (since 8.24.0)" |
| F16 | "Wrong indentation in the line above gives the same message" | PyYAML: `a: 1` followed by `  b: 2` gives the message on line 2, the line that is indented too far | "A line that is indented too far gives the same message" |
| F18 | Compares "your code or an env file"; "does not read the Compose file itself" | The checker finds `${TAG}` and `${TAG:-1.27}` in a pasted Compose file. It does not find `${tag}`. An env file in the code field gives a wrong result: every name counts as unused | "paste the Compose file in place of your code"; capital letters only |

## What I tried

The shared dev server on port 4321 answered 504 "Outdated Optimize Dep" for the CodeMirror packages, so no editor tool started there. I left it running. Tools with an editor were tried on `dist/` (built 2 January, 00:14, after the last change to these tools) with a small server of my own, which is stopped. The FAQ pages were opened on port 4321.

| # | Input | Answer of the tool |
|---|---|---|
| F1 | A workflow with `background`, `wait` and `parallel`; with `nme:`; with `secret.A` | No error for the new keys; "a key GitHub does not accept"; "is not a name GitHub knows" |
| F2 | Run, then "Copy link" | The address stays without `#`. The copied link holds the workflow (`#gha=…`) |
| F3 | New York: `30 1 7 11 *`, `0 1 7 11 *` · `0 * 7 11 *`, `*/30 1 7 11 *` · `30 2 13-16 3 *` | Once · in both hours (EDT and EST) · 13, 15, 16 March, and the note on the clock change |
| F4 | `FOO=bar /x.sh` · `FOO="a b" /x.sh` · `FOO=bar cd /opt && ./x.sh` · `0 3 1 * 1` | `Environment=FOO=bar` · note "Wrap it" · note on shell syntax · note "cron OR, systemd BOTH" |
| F5, F6 | All functions of the sentence, five aggregations with `by` and `> 10`, `without`, in both directions | All converted, except as in the table above. `topk` from LogQL is refused |
| F7 | `255.255.255.0` · address with mask · `255.0.255.0` · `0.0.0.255` | `/24` · `/24` · refused with the reason · "looks like a wildcard mask", with prefix and netmask |
| F8 | `10.0.5.0/24 # branch` · `10.1.0.0/16#x` | Read · refused, so the space is needed |
| F9, F10 | `exp` one second ago · in the future | Expired · Valid |
| F11 | `2024-01-15T09:30:00Z` · `15 January 2024` · `Jan 15` · `tomorrow` | Read · read · "That date has no year" · refused |
| F12, F13 | `always-deploy` · `env.DEPLOY == 'true'` with `jobStatus` success and failure · `failure()`, `always()` | "GitHub refuses this workflow" · runs, then skipped with the reason · run after a failure |
| F14 | A route that names a missing receiver and a missing time interval | "undefined receiver", "undefined time interval" |
| F16 | `msg: error: disk full` · the same in quotes · a tab | Line 1, column 11 · converted · line 2, column 1 |
| F17 | `600`, `400`, `700` | `rw-------`, `r--------`, `rwx------` |
| F18 | See above | See above |
| F19 | Llama 3.1 8B, Q4_K_M, 8k | 7.05 GiB, "fits an 8 GiB card" |
| F20 | Start 2027-01-01, `0 3 1,15 1,4,7,10 *` | **90 days: in time. 64 days: too late**, "ends 12 days before the renewal on 2027-04-01". 45 days: too late |
| F20 | The link of this check | `#renew=1&d=2027-01-01&l=64&r=cron&c=…&z=UTC&j=always`: start day, lifetime, rule (with its time zone and kind of job). Nothing from a certificate |
| F20 | "Days before the end", 30 | In time for all three lifetimes |
| F21 | A Secret as YAML with a broken value, and as JSON | Values hidden, "Show"; "illegal base64 data at input byte 4"; both formats read |
| Privacy | Base64 with a whole Secret | "Save snapshot" is off, "A Secret is not saved." Nothing in the browser's storage, nothing in the address |
| Privacy | Docker: a harmless command, then one with `POSTGRES_PASSWORD` | The first is remembered. With the second the note appears, **the first is removed**, nothing is stored, "Save snapshot" is off |

The date 10 February 2027 stands in Let's Encrypt's post of 2 December 2025 (letsencrypt.org/2025/12/02/from-90-to-45). Not tried by me: the words of ssh, Docker Compose, Node.js, Java and Chrome (they come from `spec.md` and the collected client messages).

## New guards

`src/data/tool-faqs.frozen.test.ts`, five languages each: the VRAM example must match the calculator (7.1 and 1.5 GiB), and the curl version in the certificate answer must be the one the decoder names.

## Every changed text

Only the changed part of an answer stands here. The line is the one in the file today.

### F1, github-actions-validator

| Language, line | New part |
|---|---|
| en, 39 | YAML and structure, names, and security. It finds the usual causes of GitHub’s message “Invalid workflow file”: syntax errors and wrong workflow, job and step keys. The newer step keys such as parallel, background and wait are known. It also reports misspelled or retired GitHub runner names in runs-on, actions without a version, unknown schedule time zones, and unknown context, step and matrix names in expressions. An unknown context is what GitHub calls “Unrecognized named-value”; a context that exists but is not allowed in its place is reported only when an if: reads secrets. |
| de, 33 | YAML und Struktur, Namen und Sicherheit. Er findet die üblichen Ursachen der GitHub-Meldung „Invalid workflow file“: Syntaxfehler und falsche Schlüssel in Workflow, Jobs und Schritten. Die neueren Schritt-Schlüssel wie parallel, background und wait sind bekannt. Außerdem meldet er falsch geschriebene oder abgekündigte Namen von GitHub-Runnern in runs-on, Actions ohne Version, unbekannte Zeitzonen in Zeitplänen sowie unbekannte Namen von Kontexten, Schritten und Matrix-Variablen in Ausdrücken. Einen unbekannten Kontext nennt GitHub „Unrecognized named-value“; einen Kontext, den es gibt, der an seiner Stelle aber nicht erlaubt ist, meldet der Validator nur, wenn ein if: secrets liest. |
| es, 33 | YAML y estructura, nombres y seguridad. Encuentra las causas habituales del mensaje de GitHub «Invalid workflow file»: errores de sintaxis y claves incorrectas en el workflow, los jobs y los pasos. Conoce las claves de paso más nuevas, como parallel, background y wait. También reporta nombres de runners de GitHub mal escritos o descontinuados en runs-on, acciones sin versión, zonas horarias desconocidas en las programaciones, y nombres desconocidos de contextos, pasos y variables de matriz en las expresiones. A un contexto desconocido GitHub lo llama «Unrecognized named-value»; un contexto que existe pero no está permitido en ese lugar solo se reporta cuando un if: lee secrets. |
| fr, 33 | Le YAML et la structure, les noms et la sécurité. Il trouve les causes habituelles du message de GitHub « Invalid workflow file » : les erreurs de syntaxe et les clés incorrectes du workflow, des jobs et des étapes. Les clés d’étape plus récentes, comme parallel, background et wait, sont connues. Il signale aussi les noms de runners GitHub mal écrits ou en fin de vie dans runs-on, les actions sans version, les fuseaux horaires de planification inconnus, et les noms inconnus de contextes, d’étapes et de variables de matrice dans les expressions. Un contexte inconnu est ce que GitHub appelle « Unrecognized named-value » ; un contexte qui existe mais n’est pas autorisé à cet endroit n’est signalé que lorsqu’un if: lit secrets. |
| pt-br, 33 | YAML e estrutura, nomes e segurança. Ele encontra as causas mais comuns da mensagem do GitHub "Invalid workflow file": erros de sintaxe e chaves erradas no workflow, nos jobs e nos passos. As chaves de passo mais novas, como parallel, background e wait, são conhecidas. Ele também reporta nomes de runners do GitHub escritos errado ou descontinuados em runs-on, ações sem versão, fusos horários desconhecidos nos agendamentos, e nomes desconhecidos de contextos, passos e variáveis de matriz nas expressões. Um contexto desconhecido é o que o GitHub chama de "Unrecognized named-value"; um contexto que existe mas não é permitido naquele lugar só é reportado quando um if: lê secrets. |

### F2, github-actions-validator

| Language, line | New part |
|---|---|
| en, 40 | But “Copy link” puts the whole workflow into the link: anyone with that link can read it. |
| de, 34 | Aber „Copy link“ schreibt den gesamten Workflow in den Link: Jeder, der diesen Link hat, kann ihn lesen. |
| es, 34 | Pero «Copy link» pone el workflow completo en el enlace: cualquiera que tenga ese enlace puede leerlo. |
| fr, 34 | Mais « Copy link » place le workflow entier dans le lien : toute personne qui a ce lien peut le lire. |
| pt-br, 34 | Mas o "Copy link" coloca o workflow inteiro no link: qualquer pessoa com esse link pode lê-lo. |

### F3, cron-expression-tester

| Language, line | New part |
|---|---|
| en, 53 | When the clocks go forward, the tool skips a time that does not exist; cronie, a common Linux cron, runs a job with a fixed time right after the change instead. When they go back, one hour happens twice: as in cronie, a job whose minute or hour field starts with \*, such as 0 \* \* \* \*, runs in both hours, and a job with a fixed time, such as 30 1 \* \* \*, runs once. Other cron programs can differ, so the tool warns you when a change is close. |
| de, 47 | Wird die Uhr vorgestellt, überspringt das Tool eine Uhrzeit, die es nicht gibt; cronie, ein verbreiteter Cron unter Linux, führt einen Job mit fester Uhrzeit stattdessen direkt nach der Umstellung aus. Wird sie zurückgestellt, kommt eine Stunde doppelt vor: Wie bei cronie läuft ein Job, dessen Minuten- oder Stundenfeld mit \* beginnt, etwa 0 \* \* \* \*, in beiden Stunden und ein Job mit fester Uhrzeit, etwa 30 1 \* \* \*, nur einmal. Andere Cron-Programme können sich anders verhalten, deshalb weist das Tool Sie darauf hin, wenn eine Umstellung nah ist. |
| es, 47 | Cuando el reloj se adelanta, la herramienta omite una hora que no existe; cronie, un cron habitual en Linux, ejecuta en cambio un job de hora fija justo después del cambio. Cuando el reloj se atrasa, una hora ocurre dos veces: igual que en cronie, un job cuyo campo de minuto o de hora empieza por \*, como 0 \* \* \* \*, se ejecuta en las dos, y un job de hora fija, como 30 1 \* \* \*, una sola vez. Otros programas de cron pueden comportarse de otra forma, así que la herramienta te avisa cuando hay un cambio cerca. |
| fr, 47 | Quand l'heure avance, l'outil saute une heure qui n'existe pas ; cronie, un cron courant sous Linux, exécute au contraire une tâche à heure fixe juste après le changement. Quand l'heure recule, une heure se produit deux fois : comme avec cronie, une tâche dont le champ des minutes ou des heures commence par \*, comme 0 \* \* \* \*, s'exécute dans les deux, et une tâche à heure fixe, comme 30 1 \* \* \*, une seule fois. D'autres programmes cron peuvent se comporter autrement, et l'outil vous prévient donc quand un changement est proche. |
| pt-br, 47 | Quando o relógio é adiantado, a ferramenta pula um horário que não existe; já o cronie, um cron comum no Linux, roda um job de horário fixo logo depois da mudança. Quando o relógio é atrasado, uma hora acontece duas vezes: como no cronie, um job cujo campo de minuto ou de hora começa com \*, como 0 \* \* \* \*, roda nas duas, e um job de horário fixo, como 30 1 \* \* \*, roda uma vez só. Outros programas de cron podem se comportar de outro jeito, por isso a ferramenta avisa quando uma mudança está próxima. |

### F4, cron-to-systemd

| Language, line | New part |
|---|---|
| en, 69 | A few cron behaviours have no direct OnCalendar= analogue and surface as migration notes instead — a day of the month combined with a weekday (cron runs when either matches, systemd only when both do), and assignments with quotes or in a line that needs a shell. The converter flags these so nothing silently changes meaning. Extensions such as L, W or # and a MAILTO line are refused with an error, not converted; for the output of a job use journald, and for mail after a failure an OnFailure= handler. Simple assignments in front of the command, such as FOO=bar, are moved to Environment= for you. |
| de, 63 | Einige cron-Verhaltensweisen haben kein direktes OnCalendar=-Äquivalent und erscheinen stattdessen als Migrationshinweise — ein Monatstag zusammen mit einem Wochentag (cron läuft, wenn einer von beiden passt, systemd nur, wenn beide passen) und Zuweisungen mit Anführungszeichen oder in einer Zeile, die eine Shell braucht. Der Converter kennzeichnet diese, damit sich nichts stillschweigend in seiner Bedeutung ändert. Erweiterungen wie L, W oder # und eine MAILTO-Zeile werden mit einem Fehler abgelehnt und nicht umgewandelt; für die Ausgabe eines Jobs verwenden Sie journald, für eine E-Mail nach einem Fehler einen OnFailure=-Handler. Einfache Zuweisungen vor dem Befehl, etwa FOO=bar, werden für Sie nach Environment= verschoben. |
| es, 63 | Unos pocos comportamientos de cron no tienen un análogo directo en OnCalendar= y en su lugar aparecen como notas de migración: un día del mes combinado con un día de la semana (cron se ejecuta si coincide uno de los dos, systemd solo si coinciden ambos) y las asignaciones con comillas o en una línea que necesita un shell. El conversor las señala para que nada cambie de significado en silencio. Las extensiones como L, W o # y una línea MAILTO se rechazan con un error, no se convierten; para la salida de un job usa journald, y para un correo tras un fallo, un manejador OnFailure=. Las asignaciones simples delante del comando, como FOO=bar, se mueven por ti a Environment=. |
| fr, 63 | Quelques comportements de cron n’ont pas d’équivalent direct en OnCalendar= et apparaissent plutôt sous forme de notes de migration — un jour du mois combiné à un jour de la semaine (cron s’exécute si l’un des deux correspond, systemd seulement si les deux correspondent), et les affectations avec des guillemets ou dans une ligne qui a besoin d’un shell. Le convertisseur les signale afin que rien ne change de sens en silence. Les extensions comme L, W ou # et une ligne MAILTO sont refusées avec une erreur, et non converties ; pour la sortie d’une tâche, utilisez journald, et pour un e-mail après un échec, un gestionnaire OnFailure=. Les affectations simples devant la commande, comme FOO=bar, sont déplacées pour vous vers Environment=. |
| pt-br, 63 | Alguns comportamentos do cron não têm um equivalente direto em OnCalendar= e, em vez disso, aparecem como notas de migração — um dia do mês combinado com um dia da semana (o cron roda quando um dos dois corresponde, o systemd só quando ambos correspondem) e as atribuições com aspas ou em uma linha que precisa de um shell. O conversor sinaliza esses casos para que nada mude de significado silenciosamente. Extensões como L, W ou # e uma linha MAILTO são recusadas com um erro, não convertidas; para a saída de um job use o journald, e para um e-mail depois de uma falha, um manipulador OnFailure=. Atribuições simples antes do comando, como FOO=bar, são movidas para Environment= para você. |

### F5, logql-promql-helper

| Language, line | New part |
|---|---|
| en, 104 | so shapes like rate(), sum by (…) and threshold comparisons translate well. count_over_time() translates too, but under another name: increase(). |
| de, 98 | sodass sich Formen wie rate(), sum by (…) und Schwellenwertvergleiche gut übersetzen lassen. Auch count_over_time() wird übersetzt, heißt dann aber anders: increase(). |
| es, 98 | de modo que formas como rate(), sum by (…) y las comparaciones de umbral se traducen bien. count_over_time() también se traduce, pero con otro nombre: increase(). |
| fr, 98 | si bien que des formes comme rate(), sum by (…) et les comparaisons de seuil se traduisent bien. count_over_time() se traduit aussi, mais sous un autre nom : increase(). |
| pt-br, 98 | então formatos como rate(), sum by (…) e comparações de limite são traduzidos bem. count_over_time() também é traduzida, mas com outro nome: increase(). |

### F6, logql-promql-helper

| Language, line | New part |
|---|---|
| en, 105 | Label matchers ({app="checkout", env=~"prod\|stage"}), the range functions rate, sum_over_time and avg_over_time, the aggregations sum, avg, max, min and count with by/without grouping, and threshold comparisons all share near-identical syntax. The helper maps these directly and leaves your label names and durations untouched. One function changes its name: count_over_time in LogQL counts log lines, so in PromQL it becomes increase(), and increase() becomes count_over_time() on the way back. In LogQL, sum_over_time and avg_over_time also need an unwrap stage, which the helper does not add. |
| de, 99 | Label-Matcher ({app="checkout", env=~"prod\|stage"}), die Range-Funktionen rate, sum_over_time und avg_over_time, die Aggregationen sum, avg, max, min und count mit by/without-Gruppierung sowie Schwellenwertvergleiche verwenden eine nahezu identische Syntax. Der Helper bildet diese direkt ab und lässt Ihre Label-Namen und Zeitdauern unverändert. Eine Funktion ändert ihren Namen: count_over_time zählt in LogQL Log-Zeilen, deshalb wird daraus in PromQL increase(), und aus increase() wird auf dem Rückweg count_over_time(). In LogQL brauchen sum_over_time und avg_over_time außerdem eine unwrap-Stufe, die der Helper nicht ergänzt. |
| es, 99 | Los selectores de etiquetas ({app="checkout", env=~"prod\|stage"}), las funciones de rango rate, sum_over_time y avg_over_time, las agregaciones sum, avg, max, min y count con agrupación by/without y las comparaciones de umbral comparten una sintaxis casi idéntica. El ayudante los convierte directamente y deja intactos tus nombres de etiquetas y tus duraciones. Una función cambia de nombre: en LogQL, count_over_time cuenta líneas de log, así que en PromQL pasa a ser increase(), y a la inversa increase() pasa a ser count_over_time(). En LogQL, sum_over_time y avg_over_time necesitan además una etapa unwrap, que el ayudante no añade. |
| fr, 99 | Les matchers de labels ({app="checkout", env=~"prod\|stage"}), les fonctions de plage rate, sum_over_time et avg_over_time, les agrégations sum, avg, max, min et count avec regroupement by/without, et les comparaisons de seuil partagent tous une syntaxe quasi identique. L’assistant les traduit directement et laisse vos noms de labels et vos durées intacts. Une fonction change de nom : dans LogQL, count_over_time compte des lignes de log, elle devient donc increase() en PromQL, et increase() devient count_over_time() dans l’autre sens. Dans LogQL, sum_over_time et avg_over_time exigent en plus une étape unwrap, que l’assistant n’ajoute pas. |
| pt-br, 99 | Os seletores de labels ({app="checkout", env=~"prod\|stage"}), as funções de intervalo rate, sum_over_time e avg_over_time, as agregações sum, avg, max, min e count com agrupamento by/without e as comparações de limite compartilham uma sintaxe quase idêntica. O ajudante converte tudo isso diretamente e mantém intactos os nomes dos seus labels e suas durações. Uma função muda de nome: no LogQL, count_over_time conta linhas de log, então no PromQL ela vira increase(), e na volta increase() vira count_over_time(). No LogQL, sum_over_time e avg_over_time também precisam de uma etapa unwrap, que o ajudante não acrescenta. |

### F7, subnet-calculator

| Language, line | New part |
|---|---|
| en, 127 | A mask on its own works too: 255.255.255.0 gives /24, so the calculator also answers “subnet mask to CIDR”. |
| de, 121 | Auch eine Maske allein funktioniert: 255.255.255.0 ergibt /24, der Rechner beantwortet also auch „Subnetzmaske in CIDR umrechnen“. |
| es, 121 | También funciona una máscara sola: 255.255.255.0 da /24, así que la calculadora también responde a «máscara de subred a CIDR». |
| fr, 121 | Un masque seul fonctionne aussi : 255.255.255.0 donne /24, la calculatrice répond donc aussi à « masque de sous-réseau en CIDR ». |
| pt-br, 121 | Uma máscara sozinha também funciona: 255.255.255.0 dá /24, então a calculadora também responde a “máscara de sub-rede para CIDR”. |

### F8, cidr-checker

| Language, line | New part |
|---|---|
| en, 157 | Blank lines, lines starting with # and a comment after an entry (a space, then #) are ignored, so you can paste a commented config block directly. |
| de, 151 | Leere Zeilen, Zeilen, die mit # beginnen, und ein Kommentar hinter einem Eintrag (ein Leerzeichen, dann #) werden ignoriert, sodass Sie einen kommentierten Konfigurationsblock direkt einfügen können. |
| es, 151 | Las líneas en blanco, las que empiezan con # y un comentario detrás de una entrada (un espacio y luego #) se ignoran, así que puedes pegar directamente un bloque de configuración con comentarios. |
| fr, 151 | Les lignes vides, les lignes commençant par # et un commentaire après une entrée (une espace, puis #) sont ignorés, ce qui vous permet de coller directement un bloc de configuration commenté. |
| pt-br, 151 | Linhas em branco, linhas que começam com # e um comentário depois de uma entrada (um espaço e depois #) são ignorados, então você pode colar diretamente um bloco de configuração comentado. |

### F9, jwt-decoder

| Language, line | New part |
|---|---|
| en, 204 | is the instant from which on the token |
| de, 198 | ist der Zeitpunkt, ab dem der Token |
| es, 198 | es el instante a partir del cual el token |
| fr, 198 | est l’instant à partir duquel le jeton |
| pt-br, 198 | é o instante a partir do qual o token |

### F10, jwt-decoder

| Language, line | New part |
|---|---|
| en, 208 | Paste the token into the JWT Decoder and look at the exp row. The tool turns the Unix time into a readable UTC date and marks the token as expired if that second has been reached. That is the usual reason for the error “jwt expired”: get a new token, or check the clock of the server if the date looks right. The iat (issued at) and nbf (not before) claims are shown as dates as well. |
| de, 202 | Fügen Sie den Token in den JWT Decoder ein und sehen Sie sich die Zeile exp an. Das Tool wandelt die Unix-Zeit in ein lesbares UTC-Datum um und kennzeichnet den Token als abgelaufen, wenn diese Sekunde erreicht ist. Das ist der übliche Grund für den Fehler „jwt expired“: Holen Sie sich einen neuen Token, oder prüfen Sie die Uhr des Servers, wenn das Datum richtig aussieht. Die Claims iat (issued at) und nbf (not before) werden ebenfalls als Datum angezeigt. |
| es, 202 | Pega el token en el JWT Decoder y observa la fila exp. La herramienta convierte el tiempo Unix en una fecha UTC legible y marca el token como expirado si ya se ha llegado a ese segundo. Ese es el motivo habitual del error «jwt expired»: consigue un token nuevo o, si la fecha parece correcta, revisa el reloj del servidor. Los claims iat (issued at) y nbf (not before) también se muestran como fechas. |
| fr, 202 | Collez le jeton dans le JWT Decoder et regardez la ligne exp. L’outil convertit l’heure Unix en une date UTC lisible et signale le jeton comme expiré si cette seconde est atteinte. C’est la raison habituelle de l’erreur « jwt expired » : demandez un nouveau jeton ou, si la date semble correcte, vérifiez l’horloge du serveur. Les revendications iat (issued at) et nbf (not before) sont elles aussi affichées sous forme de dates. |
| pt-br, 202 | Cole o token no JWT Decoder e observe a linha exp. A ferramenta converte o tempo Unix em uma data UTC legível e marca o token como expirado se esse segundo já chegou. Esse é o motivo mais comum do erro “jwt expired”: obtenha um novo token ou, se a data parecer certa, confira o relógio do servidor. Os claims iat (issued at) e nbf (not before) também são exibidos como datas. |

### F11, timestamp-converter

| Language, line | New part |
|---|---|
| en, 222 | Enter an ISO 8601 date or another date with a year |
| de, 216 | Geben Sie ein Datum nach ISO 8601 oder ein anderes Datum mit Jahr ein |
| es, 216 | Introduce una fecha en ISO 8601 u otra fecha que incluya el año |
| fr, 216 | Saisissez une date au format ISO 8601 ou une autre date avec l’année |
| pt-br, 216 | Digite uma data em ISO 8601 ou outra data com o ano |

### F12, github-actions-expression-tester

| Language, line | Removed |
|---|---|
| en, 264 | or if: always-deploy |
| de, 258 | oder if: always-deploy |
| es, 258 | o if: always-deploy |
| fr, 258 | ou if: always-deploy |
| pt-br, 258 | ou if: always-deploy |

### F13, github-actions-expression-tester

| Language, line | New part |
|---|---|
| en, 266 | A custom if: keeps the implicit success() guard, so if: env.DEPLOY == 'true' is still skipped after a failed step. Only a status function in the condition, such as always() or failure(), replaces it. |
| de, 260 | Ein eigenes if: behält den impliziten success()-Schutz, sodass if: env.DEPLOY == 'true' nach einem fehlgeschlagenen Schritt trotzdem übersprungen wird. Nur eine Statusfunktion in der Bedingung, etwa always() oder failure(), ersetzt ihn. |
| es, 260 | Un if: personalizado conserva la protección implícita de success(), así que if: env.DEPLOY == 'true' se sigue omitiendo después de un paso fallido. Solo la sustituye una función de estado en la condición, como always() o failure(). |
| fr, 260 | Un if: personnalisé conserve la garde implicite success(), donc if: env.DEPLOY == 'true' reste ignoré après l’échec d’une étape. Seule une fonction de statut dans la condition, comme always() ou failure(), la remplace. |
| pt-br, 260 | Um if: personalizado mantém a proteção implícita de success(), então if: env.DEPLOY == 'true' continua sendo ignorado depois de um passo que falhou. Só uma função de status na condição, como always() ou failure(), a substitui. |

### F14, alertmanager-route-tester

| Language, line | New part |
|---|---|
| en, 309 | (or a full alertmanager.yml: the tester walks its route block and checks that the receivers and time intervals it names exist) |
| de, 303 | (oder eine vollständige alertmanager.yml: der Tester durchläuft deren route-Block und prüft, ob die dort genannten Receiver und Zeitintervalle existieren) |
| es, 303 | (o un alertmanager.yml completo: el probador recorre su bloque route y comprueba que existan los receivers y los intervalos de tiempo que nombra) |
| fr, 303 | (ou un alertmanager.yml complet : le testeur parcourt son bloc route et vérifie que les récepteurs et les intervalles de temps qu’il nomme existent) |
| pt-br, 303 | (ou um alertmanager.yml completo: o testador percorre o bloco route dele e confere se os receivers e os intervalos de tempo citados existem) |

### F15, certificate-decoder

| Language, line | New part |
|---|---|
| en, 435 | and current browsers, Go and curl (since 8.24.0) require the hostname to appear in the subjectAltName extension instead. For them a certificate with a perfect CN and no SAN matches nothing at all, and Chrome shows NET::ERR_CERT_COMMON_NAME_INVALID. Node.js and Java still fall back to the CN, so the same certificate can work in one program and fail in another. |
| de, 429 | und aktuelle Browser, Go und curl (seit 8.24.0) verlangen, dass der Hostname stattdessen in der Erweiterung subjectAltName steht. Für sie passt ein Zertifikat mit perfektem CN und ohne SAN auf überhaupt nichts, und Chrome zeigt NET::ERR_CERT_COMMON_NAME_INVALID. Node.js und Java greifen weiterhin auf den CN zurück, deshalb kann dasselbe Zertifikat in einem Programm funktionieren und in einem anderen scheitern. |
| es, 429 | y los navegadores actuales, Go y curl (desde la 8.24.0) exigen que el nombre de host aparezca en la extensión subjectAltName. Para ellos, un certificado con un CN perfecto y sin SAN no encaja con nada, y Chrome muestra NET::ERR_CERT_COMMON_NAME_INVALID. Node.js y Java siguen recurriendo al CN, así que el mismo certificado puede funcionar en un programa y fallar en otro. |
| fr, 429 | et les navigateurs actuels, Go et curl (depuis la 8.24.0) exigent que le nom d’hôte figure dans l’extension subjectAltName. Pour eux, un certificat avec un CN parfait et sans SAN ne correspond à rien du tout, et Chrome affiche NET::ERR_CERT_COMMON_NAME_INVALID. Node.js et Java se rabattent encore sur le CN, si bien que le même certificat peut fonctionner dans un programme et échouer dans un autre. |
| pt-br, 429 | e os navegadores atuais, o Go e o curl (a partir da 8.24.0) exigem que o nome de host apareça na extensão subjectAltName. Para eles, um certificado com um CN perfeito e sem SAN não casa com nada, e o Chrome mostra NET::ERR_CERT_COMMON_NAME_INVALID. Node.js e Java ainda recorrem ao CN, então o mesmo certificado pode funcionar em um programa e falhar em outro. |

### F15, last sentence but one

| Language, line | New part |
|---|---|
| en, 435 | but for browsers it is decoration |
| de, 429 | aber für Browser ist es Dekoration |
| es, 429 | pero para los navegadores es decoración |
| fr, 429 | mais pour les navigateurs c’est décoratif |
| pt-br, 429 | mas para os navegadores é decoração |

### F16, json-yaml-converter (new question, last in its list)

| Language, line | Question and answer |
|---|---|
| en, 378 | **What do “mapping values are not allowed” and “found character that cannot start any token” mean?** Both are messages from YAML readers such as PyYAML. “Mapping values are not allowed” means that a line has a second “: ” where only plain text may stand, as in msg: error: disk full. Put the value in quotes: msg: "error: disk full". A line that is indented too far gives the same message. “Found character that cannot start any token” usually means a tab at the start of a line; YAML allows only spaces there. Paste the file and the converter names the line and column of either fault in its own words. |
| de, 372 | **Was bedeuten „mapping values are not allowed“ und „found character that cannot start any token“?** Beides sind Meldungen von YAML-Parsern wie PyYAML. „Mapping values are not allowed“ bedeutet, dass in einer Zeile ein zweites „: “ steht, wo nur einfacher Text stehen darf, wie in msg: error: disk full. Setzen Sie den Wert in Anführungszeichen: msg: "error: disk full". Eine zu weit eingerückte Zeile führt zur selben Meldung. „Found character that cannot start any token“ bedeutet meist, dass am Zeilenanfang ein Tabulator steht; YAML erlaubt dort nur Leerzeichen. Fügen Sie die Datei ein, und der Konverter nennt Zeile und Spalte beider Fehler in eigenen Worten. |
| es, 372 | **¿Qué significan «mapping values are not allowed» y «found character that cannot start any token»?** Ambos son mensajes de lectores de YAML como PyYAML. «Mapping values are not allowed» significa que una línea tiene un segundo «: » donde solo puede haber texto simple, como en msg: error: disk full. Pon el valor entre comillas: msg: "error: disk full". Una línea con demasiada sangría da el mismo mensaje. «Found character that cannot start any token» suele significar que hay un tabulador al principio de una línea; YAML solo permite espacios ahí. Pega el archivo y el conversor te indica, con sus propias palabras, la línea y la columna de cualquiera de los dos fallos. |
| fr, 372 | **Que signifient « mapping values are not allowed » et « found character that cannot start any token » ?** Ce sont deux messages de lecteurs YAML tels que PyYAML. « Mapping values are not allowed » signifie qu’une ligne contient un second « : » là où seul du texte simple est permis, comme dans msg: error: disk full. Mettez la valeur entre guillemets : msg: "error: disk full". Une ligne trop indentée donne le même message. « Found character that cannot start any token » signifie le plus souvent qu’une ligne commence par une tabulation ; YAML n’y autorise que des espaces. Collez le fichier et le convertisseur indique, avec ses propres mots, la ligne et la colonne de l’une ou l’autre erreur. |
| pt-br, 372 | **O que significam “mapping values are not allowed” e “found character that cannot start any token”?** As duas são mensagens de leitores de YAML como o PyYAML. “Mapping values are not allowed” significa que uma linha tem um segundo “: ” onde só pode haver texto simples, como em msg: error: disk full. Coloque o valor entre aspas: msg: "error: disk full". Uma linha com indentação a mais dá a mesma mensagem. “Found character that cannot start any token” geralmente significa uma tabulação no começo de uma linha; o YAML só permite espaços ali. Cole o arquivo e o conversor informa, com as próprias palavras, a linha e a coluna de qualquer um dos dois erros. |

### F17, chmod-calculator (new question, last in its list)

| Language, line | Question and answer |
|---|---|
| en, 362 | **Which permissions does a private key need?** 600: you can read and write it, and nobody else can do anything. 400 works too and also protects it from being overwritten by accident. ssh ignores a private key that others can read and says “Permissions 0644 for … are too open”. Set it with chmod 600 and the path of the key, for example chmod 600 ~/.ssh/id_ed25519. The folder ~/.ssh itself should be 700. |
| de, 356 | **Welche Rechte braucht ein privater Schlüssel?** 600: Sie können ihn lesen und schreiben, und niemand sonst kann irgendetwas damit tun. 400 geht auch und schützt ihn zusätzlich davor, versehentlich überschrieben zu werden. ssh ignoriert einen privaten Schlüssel, den andere lesen können, und meldet „Permissions 0644 for … are too open“. Setzen Sie die Rechte mit chmod 600 und dem Pfad des Schlüssels, zum Beispiel chmod 600 ~/.ssh/id_ed25519. Das Verzeichnis ~/.ssh selbst sollte 700 haben. |
| es, 356 | **¿Qué permisos necesita una clave privada?** 600: tú puedes leerla y escribirla, y nadie más puede hacer nada con ella. 400 también sirve y además evita que se sobrescriba por accidente. ssh ignora una clave privada que otros pueden leer y dice «Permissions 0644 for … are too open». Ajústalo con chmod 600 y la ruta de la clave, por ejemplo chmod 600 ~/.ssh/id_ed25519. La propia carpeta ~/.ssh debería tener 700. |
| fr, 356 | **Quels droits faut-il pour une clé privée ?** 600 : vous pouvez la lire et l’écrire, et personne d’autre ne peut rien en faire. 400 convient aussi et évite en plus qu’elle soit écrasée par accident. ssh ignore une clé privée que d’autres peuvent lire et affiche « Permissions 0644 for … are too open ». Réglez-les avec chmod 600 et le chemin de la clé, par exemple chmod 600 ~/.ssh/id_ed25519. Le dossier ~/.ssh lui-même devrait être en 700. |
| pt-br, 356 | **De quais permissões uma chave privada precisa?** 600: você pode ler e escrever, e ninguém mais pode fazer nada com ela. 400 também funciona e ainda evita que ela seja sobrescrita por acidente. O ssh ignora uma chave privada que outros podem ler e diz “Permissions 0644 for … are too open”. Ajuste com chmod 600 e o caminho da chave, por exemplo chmod 600 ~/.ssh/id_ed25519. A própria pasta ~/.ssh deve ter 700. |

### F18, env-example-checker (new question, last in its list)

| Language, line | Question and answer |
|---|---|
| en, 99 | **What does “variable is not set” mean in Docker Compose?** Docker Compose found a name such as ${TAG} in the Compose file but no value for it, neither in your shell nor in the .env file. It warns and uses an empty text. This checker solves a part of that: paste the Compose file in place of your code, and it lists the names that your .env.example does not declare. There it recognises names in capital letters only, and it cannot see which values your shell has set. |
| de, 93 | **Was bedeutet „variable is not set“ in Docker Compose?** Docker Compose hat in der Compose-Datei einen Namen wie ${TAG} gefunden, aber keinen Wert dafür, weder in Ihrer Shell noch in der .env-Datei. Es gibt eine Warnung aus und setzt einen leeren Text ein. Dieser Checker löst einen Teil davon: Fügen Sie die Compose-Datei anstelle Ihres Codes ein, und er listet die Namen auf, die Ihre .env.example nicht deklariert. Er erkennt dort nur Namen in Großbuchstaben, und er kann nicht sehen, welche Werte in Ihrer Shell gesetzt sind. |
| es, 93 | **¿Qué significa «variable is not set» en Docker Compose?** Docker Compose encontró un nombre como ${TAG} en el archivo Compose, pero ningún valor para él, ni en tu shell ni en el archivo .env. Muestra un aviso y usa un texto vacío. Este verificador resuelve una parte: pega el archivo Compose en lugar de tu código y te lista los nombres que tu .env.example no declara. Ahí solo reconoce nombres en mayúsculas, y no puede ver qué valores tiene definidos tu shell. |
| fr, 93 | **Que signifie « variable is not set » dans Docker Compose ?** Docker Compose a trouvé un nom comme ${TAG} dans le fichier Compose, mais aucune valeur pour lui, ni dans votre shell ni dans le fichier .env. Il affiche un avertissement et utilise un texte vide. Ce vérificateur résout une partie du problème : collez le fichier Compose à la place de votre code, et il liste les noms que votre .env.example ne déclare pas. Il n’y reconnaît que les noms en majuscules, et il ne peut pas voir quelles valeurs votre shell a définies. |
| pt-br, 93 | **O que significa “variable is not set” no Docker Compose?** O Docker Compose encontrou um nome como ${TAG} no arquivo Compose, mas nenhum valor para ele, nem no seu shell nem no arquivo .env. Ele mostra um aviso e usa um texto vazio. Este verificador resolve uma parte disso: cole o arquivo Compose no lugar do seu código, e ele lista os nomes que o seu .env.example não declara. Ali ele só reconhece nomes em letras maiúsculas, e não consegue ver quais valores o seu shell definiu. |

### F19, llm-vram-calculator (new question, last in its list)

| Language, line | Question and answer |
|---|---|
| en, 493 | **Can I run this LLM on my GPU?** Choose the model, the quantization, the context length and your GPU, and the calculator says whether they fit. It adds the weights, the KV cache and 1.5 GiB for the runtime. For example, Llama 3.1 8B in Q4_K_M with 8,192 tokens of context needs about 7.1 GiB, so it fits a card with 8 GiB, with little to spare. The result is an estimate from the published model sizes; it does not test your computer. |
| de, 487 | **Kann ich dieses LLM auf meiner GPU ausführen?** Wählen Sie das Modell, die Quantisierung, die Kontextlänge und Ihre GPU, und der Rechner sagt, ob alles passt. Er addiert die Gewichte, den KV-Cache und 1,5 GiB für die Laufzeit. Llama 3.1 8B in Q4_K_M mit 8.192 Tokens Kontext braucht zum Beispiel etwa 7,1 GiB und passt damit knapp auf eine Karte mit 8 GiB. Das Ergebnis ist eine Schätzung aus den veröffentlichten Modellgrößen; Ihr Computer wird nicht getestet. |
| es, 487 | **¿Puedo ejecutar este LLM en mi GPU?** Elija el modelo, la cuantización, la longitud del contexto y su GPU, y la calculadora le dice si caben. Suma los pesos, la caché KV y 1,5 GiB para el runtime. Por ejemplo, Llama 3.1 8B en Q4_K_M con 8.192 tokens de contexto necesita unos 7,1 GiB, así que cabe en una tarjeta de 8 GiB, aunque por poco. El resultado es una estimación a partir de los tamaños publicados de los modelos; no prueba su equipo. |
| fr, 487 | **Puis-je faire tourner ce LLM sur mon GPU ?** Choisissez le modèle, la quantification, la longueur du contexte et votre GPU, et le calculateur dit si le tout tient. Il additionne les poids, le cache KV et 1,5 GiB pour le runtime. Par exemple, Llama 3.1 8B en Q4_K_M avec 8 192 tokens de contexte demande environ 7,1 GiB : il tient donc sur une carte de 8 GiB, mais de peu. Le résultat est une estimation à partir des tailles de modèles publiées ; il ne teste pas votre ordinateur. |
| pt-br, 487 | **Consigo rodar este LLM na minha GPU?** Escolha o modelo, a quantização, o tamanho do contexto e a sua GPU, e a calculadora diz se cabe. Ela soma os pesos, o cache KV e 1,5 GiB para o runtime. Por exemplo, o Llama 3.1 8B em Q4_K_M com 8.192 tokens de contexto precisa de cerca de 7,1 GiB, então cabe em uma placa de 8 GiB, com pouca folga. O resultado é uma estimativa a partir dos tamanhos publicados dos modelos; ela não testa o seu computador. |

### F20, certificate-decoder (new question, last in its list)

| Language, line | Question and answer |
|---|---|
| en, 436 | **Will my renewal job still be in time with 64-day certificates?** Open the renewal check below the decoder and enter your cron line, or the number of days before the end at which your client renews. It shows for lifetimes of 90, 64 and 45 days whether each renewal comes in time, and the first date that is too late. Let’s Encrypt moves its default certificates to 64 days on 10 February 2027. The check runs in your browser, and its link holds only the start day, the lifetime and the rule, never the certificate. |
| de, 430 | **Kommt mein Erneuerungs-Job bei Zertifikaten mit 64 Tagen Laufzeit noch rechtzeitig?** Öffnen Sie die Erneuerungsprüfung unter dem Decoder und geben Sie Ihre Cron-Zeile ein oder die Zahl der Tage vor dem Ablauf, zu der Ihr Client erneuert. Sie zeigt für Laufzeiten von 90, 64 und 45 Tagen, ob jede Erneuerung rechtzeitig kommt, und das erste Datum, das zu spät ist. Let’s Encrypt stellt seine Standardzertifikate am 10. Februar 2027 auf 64 Tage um. Die Prüfung läuft in Ihrem Browser, und ihr Link enthält nur den Starttag, die Laufzeit und die Regel, niemals das Zertifikat. |
| es, 430 | **¿Llegará a tiempo mi tarea de renovación con certificados de 64 días?** Abre la comprobación de renovación debajo del decodificador e introduce tu línea de cron, o el número de días antes del vencimiento en que renueva tu cliente. Muestra, para duraciones de 90, 64 y 45 días, si cada renovación llega a tiempo, y la primera fecha que llega tarde. Let’s Encrypt pasa sus certificados predeterminados a 64 días el 10 de febrero de 2027. La comprobación se ejecuta en tu navegador, y su enlace solo contiene el día de inicio, la duración y la regla, nunca el certificado. |
| fr, 430 | **Ma tâche de renouvellement arrivera-t-elle encore à temps avec des certificats de 64 jours ?** Ouvrez la vérification du renouvellement sous le décodeur et saisissez votre ligne cron, ou le nombre de jours avant l’expiration auquel votre client renouvelle. Elle montre, pour des durées de vie de 90, 64 et 45 jours, si chaque renouvellement arrive à temps, et la première date trop tardive. Let’s Encrypt fait passer ses certificats par défaut à 64 jours le 10 février 2027. La vérification s’exécute dans votre navigateur, et son lien ne contient que le jour de départ, la durée de vie et la règle, jamais le certificat. |
| pt-br, 430 | **Meu job de renovação ainda vai chegar a tempo com certificados de 64 dias?** Abra a verificação de renovação abaixo do decodificador e informe a sua linha de cron, ou o número de dias antes do vencimento em que o seu cliente renova. Ela mostra, para validades de 90, 64 e 45 dias, se cada renovação chega a tempo e qual é a primeira data tarde demais. A Let’s Encrypt passa seus certificados padrão para 64 dias em 10 de fevereiro de 2027. A verificação roda no seu navegador, e o link dela contém só o dia de início, a validade e a regra, nunca o certificado. |

### F21, base64-encoder-decoder (new question, last in its list)

| Language, line | Question and answer |
|---|---|
| en, 238 | **Can I decode a whole Kubernetes Secret?** Yes. Switch to Decode and paste the manifest, as YAML or JSON. Every key is decoded, values stay hidden until you press Show, and a value that Kubernetes would refuse is named with the byte where the error is. A Secret is never saved and never put into a link. |
| de, 232 | **Kann ich ein ganzes Kubernetes-Secret dekodieren?** Ja. Wechseln Sie zu „Decode“ und fügen Sie das Manifest als YAML oder JSON ein. Jeder Schlüssel wird dekodiert, die Werte bleiben verborgen, bis Sie auf „Show“ klicken, und zu einem Wert, den Kubernetes ablehnen würde, wird das Byte genannt, an dem der Fehler steht. Ein Secret wird nie gespeichert und nie in einen Link geschrieben. |
| es, 232 | **¿Puedo decodificar un Secret completo de Kubernetes?** Sí. Cambia a «Decode» y pega el manifiesto, en YAML o JSON. Se decodifican todas las claves, los valores quedan ocultos hasta que pulsas «Show», y si Kubernetes rechazaría un valor, se indica el byte donde está el error. Un Secret nunca se guarda ni se pone en un enlace. |
| fr, 232 | **Puis-je décoder un Secret Kubernetes entier ?** Oui. Passez sur « Decode » et collez le manifeste, en YAML ou en JSON. Chaque clé est décodée, les valeurs restent masquées jusqu’à ce que vous cliquiez sur « Show », et pour une valeur que Kubernetes refuserait, l’octet où se trouve l’erreur est indiqué. Un Secret n’est jamais enregistré ni placé dans un lien. |
| pt-br, 232 | **Posso decodificar um Secret inteiro do Kubernetes?** Sim. Mude para “Decode” e cole o manifesto, em YAML ou JSON. Todas as chaves são decodificadas, os valores ficam ocultos até você clicar em “Show”, e, para um valor que o Kubernetes recusaria, é informado o byte onde está o erro. Um Secret nunca é salvo nem colocado em um link. |

### Privacy page, `oc-last-v1`

| Language, line | New part |
|---|---|
| en, 135 | The Docker Run to Compose converter also stores nothing when it warns that a link would contain a secret, and then removes the command it kept before. |
| de, 66 | Auch der Konverter Docker Run to Compose speichert nichts, wenn er warnt, dass ein Link ein Geheimnis enthalten würde, und entfernt dann den Befehl, den er zuvor gemerkt hatte. |
| es, 66 | El conversor Docker Run to Compose tampoco guarda nada cuando avisa de que un enlace contendría un secreto, y entonces elimina el comando que había guardado antes. |
| fr, 76 | Le convertisseur Docker Run to Compose n’enregistre rien non plus lorsqu’il avertit qu’un lien contiendrait un secret, et il supprime alors la commande qu’il avait gardée auparavant. |
| pt-br, 66 | O conversor Docker Run to Compose também não guarda nada quando avisa que um link conteria um segredo e, nesse caso, remove o comando que tinha guardado antes. |

### Privacy page, `oc-snap-v1`

| Language, line | New part |
|---|---|
| en, 136 | The Base64 tool does not save a whole Kubernetes Secret, and the Docker Run to Compose converter does not save a command while it shows its note about a secret. |
| de, 67 | Das Base64-Tool speichert kein vollständiges Kubernetes-Secret, und der Konverter Docker Run to Compose speichert keinen Befehl, solange er seinen Hinweis auf ein Geheimnis zeigt. |
| es, 67 | La herramienta Base64 no guarda un Secret completo de Kubernetes, y el conversor Docker Run to Compose no guarda un comando mientras muestra su nota sobre un secreto. |
| fr, 77 | L’outil Base64 n’enregistre pas un Secret Kubernetes entier, et le convertisseur Docker Run to Compose n’enregistre pas une commande tant qu’il affiche sa note sur un secret. |
| pt-br, 67 | A ferramenta Base64 não salva um Secret inteiro do Kubernetes, e o conversor Docker Run to Compose não salva um comando enquanto mostra a nota sobre um segredo. |

## Fixed terms for the next round

| English | de | es | fr | pt-br |
|---|---|---|---|---|
| certificate name (name in the certificate) | Name im Zertifikat | nombre del certificado | nom dans le certificat | nome no certificado |
| name mismatch | Name stimmt nicht überein | el nombre no coincide | le nom ne correspond pas | o nome não corresponde |
| host name | Hostname | nombre de host | nom d’hôte | nome de host |
| Subject Alternative Name (SAN) | stays English | stays English | stays English | stays English |
| intermediate certificate | Zwischenzertifikat | certificado intermedio | certificat intermédiaire | certificado intermediário |
| renewal, to renew | Erneuerung, erneuern | renovación, renovar | renouvellement, renouveler | renovação, renovar |
| renewal check (our tool) | Erneuerungsprüfung | comprobación de renovación | vérification du renouvellement | verificação de renovação |
| lifetime (of a certificate) | Laufzeit | duración | durée de vie | validade |
| in time / too late | rechtzeitig / zu spät | a tiempo / tarde | à temps / trop tard | a tempo / tarde demais |
| mapping (YAML) | Mapping | mapping | mapping | mapping |
| key, value | Schlüssel, Wert | clave, valor | clé, valeur | chave, valor |
| indentation, indented too far | Einrückung, zu weit eingerückt | sangría, con demasiada sangría | indentation, trop indenté | indentação, com indentação a mais |
| tab, space | Tabulator, Leerzeichen | tabulador, espacio | tabulation, espace | tabulação, espaço |
| quotes | Anführungszeichen | comillas | guillemets | aspas |
| array (jq, JSON) | Array | array | tableau | array |
| object, string | Objekt, String | objeto, string | objet, chaîne | objeto, string |
| filter (jq) | Filter | filtro | filtre | filtro |

Error messages, commands, key names and the words in the result panels stay English. An English message gets its meaning in the language when it appears first. "Array" and "tableau" were already the usual words on our pages; "sangría" is the word of the Spanish converter page.

## Where I am not sure

1. **F1, the last sentence of the answer** had to stay: it says that the tool does not check "whether a key or context is allowed in its place". With `secrets` in an `if:` it does. The new sentence names the exception, the old one does not.
2. **"its link holds only the start day, the lifetime and the rule" (F20):** the time zone and the kind of job are in the link as well. I count them as part of the rule.
3. **German "Erneuerungs-Job"** and "Secret" in the neuter are the usual words among German users, not dictionary words.
4. **Spanish VRAM answer:** it says "usted", as that tool's other answers do. Everywhere else the file says "tú".
5. **French spaces:** my new texts have no-break spaces inside « » and before `: ; ?`. Older answers in the file use plain ones. I left those.

## Open

- **Hannah Weiss, `src/pages/cron-to-systemd.astro:68`, `:176` and `:307`:** the page says that `MAILTO` comes out as a note. The tool refuses such a line (F4). P14 and P15 of `texts.md` keep that claim, so they need the same correction.
- **LogQL helper:** PromQL `sum_over_time(m[5m])` becomes LogQL without `unwrap` and without a note. Loki's documentation asks for an unwrapped range there (grafana.com/docs/loki/latest/query/metric_queries). A tool fault, not only a text.
- **JWT decoder:** the example secret `your-256-bit-secret` stays in the key field when a visitor pastes their own token. They then read "Signature invalid", although they gave no key. The FAQ says that an empty key only decodes.
- **Dev server on port 4321:** needs a restart by its owner before anybody tests an editor tool there.
