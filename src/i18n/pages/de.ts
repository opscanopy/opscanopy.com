import type { PagesContent } from './en';

const UPDATED = '2026-08-03';
/** Privacy and security pages, revised separately from the terms. */
const UPDATED_PRIVACY = '2027-01-02';

const de: Partial<PagesContent> = {
  ui: {
    updatedLabel: 'Zuletzt aktualisiert',
    consent: {
      label: 'Analyse-Cookies erlauben',
      on: 'Analyse-Cookies sind aktiv. Deaktivieren Sie das Kästchen, um in den cookielosen Modus zu wechseln.',
      off: 'Derzeit cookielos — ohne Ihre Zustimmung wird kein Analyse-Cookie gesetzt.',
    },
    purge: {
      heading: 'Gespeicherte Eingaben löschen',
      description:
        'Löscht die oben aufgeführten gemerkten Eingaben (oc-last-v1, oc-snap-v1, oc-handoff-v1) aus diesem Browser. Ihr Theme, Ihre Sprache, Ihre Analyse-Entscheidung und Ihr Mission-90-Fortschritt bleiben erhalten.',
      button: 'Gemerkte Eingaben löschen',
      empty: 'Nichts gespeichert — kein Tool hat sich in diesem Browser etwas gemerkt.',
      done: 'Gelöscht. In diesem Browser ist jetzt nichts mehr gespeichert.',
    },
  },

  privacy: {
    metaTitle: 'Datenschutzerklärung',
    description:
      'Wie OpsCanopy mit Ihren Daten umgeht: Jedes Tool läuft in Ihrem Browser. Nichts, was Sie einfügen, wird hochgeladen, protokolliert oder weitergegeben.',
    eyebrow: 'Datenschutz',
    heading: 'Ihre Daten verlassen niemals Ihr Gerät.',
    lead: 'OpsCanopy ist nach dem Prinzip „Privacy First“ aufgebaut. Jedes Tool läuft vollständig in Ihrem Browser — es gibt keinen Server, der Ihre Eingaben empfängt, kein Konto, das Sie erstellen müssen, und nichts, was hochgeladen wird. Diese Erklärung erläutert genau, was das bedeutet.',
    updated: UPDATED_PRIVACY,
    sections: [
      {
        heading: 'Die Kurzfassung',
        body: [
          'Der Text, die Dateien und die Konfiguration, die Sie in ein OpsCanopy-Tool einfügen, werden lokal in Ihrem eigenen Browser-Tab verarbeitet. Sie werden niemals an uns oder an Dritte gesendet.',
          'Damit Sie nichts erneut eintippen müssen, merken sich die meisten Tools Ihre letzte Eingabe auf Ihrem eigenen Gerät, im lokalen Speicher Ihres Browsers — sie bleibt auf Ihrem Rechner, und das Löschen Ihrer Websitedaten entfernt sie. Tools, deren Eingabe üblicherweise ein Geheimnis ist, merken sich grundsätzlich nichts, und bei allen anderen Tools wird ein Wert, der wie ein Zugangsdatum aussieht, abgelehnt, bevor er geschrieben wird. Die vollständige Liste des Gespeicherten finden Sie weiter unten.',
          'Wir betreiben keine Benutzerkonten, wir verlangen keine Registrierung, und wir führen keine Datenbank über Ihre Aktivitäten.',
        ],
      },
      {
        heading: 'Was wir in Ihrem Browser verarbeiten',
        body: [
          'Jedes Tool ist ein kleines Programm, das als clientseitiges JavaScript (oder WebAssembly) ausgeführt wird. Wenn Sie eine Logzeile, eine Alert-Regel, eine CIDR-Liste oder eine andere Eingabe einfügen, findet die Berechnung auf Ihrem Rechner statt. Die Ergebnisse, die Sie sehen, werden lokal erzeugt und verschwinden aus dem Speicher, sobald Sie die Seite verlassen.',
          'Da die Verarbeitung lokal erfolgt, funktionieren die Tools auch offline weiter, sobald die Seite geladen wurde.',
        ],
      },
      {
        heading: 'Was wir nicht erfassen',
        body: [
          'Wir erfassen nicht den Inhalt Ihrer Eingaben oder Ausgaben. Wir verwenden keine Werbe-Cookies, keine seitenübergreifenden Tracker und kein Fingerprinting. Wir verkaufen, vermieten oder teilen keine personenbezogenen Daten, weil wir sie gar nicht erst erheben. Unsere einzige Messung ist die unten beschriebene Web-Analyse: in der EU, im Vereinigten Königreich und in der Schweiz standardmäßig cookielos, andernorts ein einzelnes Erstanbieter-Cookie, sofern Sie es nicht abschalten.',
          'Jede Einstellung, die sich die Website merkt — etwa Ihr helles/dunkles Theme oder Ihre Sprache —, wird im lokalen Speicher Ihres Browsers auf Ihrem Gerät abgelegt und niemals an uns übertragen.',
        ],
      },
      {
        heading: 'Was die Website auf Ihrem Gerät speichert',
        body: [
          'Alles, was sich OpsCanopy merkt, wird im lokalen Speicher Ihres Browsers auf Ihrem Gerät abgelegt, unter einer Handvoll benannter Schlüssel, die Sie jederzeit einsehen und löschen können. Nichts davon wird an uns übertragen. Aktuell sind das folgende Schlüssel:',
          'theme — Ihre Wahl des hellen oder dunklen Themes.',
          'oc-analytics-consent — Ihre Entscheidung zur Web-Analyse, festgelegt über den Schalter auf dieser Seite.',
          'oc-m90-v1 — Ihr Fortschritt bei Mission 90 Days DevOps: welche Tage und Missionen Sie in diesem Browser als erledigt markiert haben.',
          'oc-m90-backup-meta — wann Sie diesen Fortschritt zuletzt gesichert haben (und ob Sie die Backup-Erinnerung ausgeblendet haben), damit der Mission-90-Hub weiß, wann sich eine Erinnerung lohnt.',
          'opscanopy:tools:sort — wie Sie den Tool-Katalog zuletzt sortiert haben.',
          'oc-roadmap-… (ein Schlüssel pro Lern-Roadmap) — welche Themen Sie auf dieser Roadmap abgehakt haben.',
          'oc-guide-…-pos (ein Schlüssel pro Guide) — Ihre letzte Leseposition in diesem Guide.',
          'oc-tools-v1 — Tools, die Sie angeheftet haben, sowie die zuletzt verwendeten — damit die Bereiche „Schnellzugriff" und „Ihre Tools" sie anzeigen können.',
          'oc-cron-tz — die Zeitzone, die Sie im Cron-Tester gewählt haben.',
          'oc-tests-v1 — Ihr Fortschritt in den Übungstests: für jeden Test Ihr bestes Ergebnis, die Zahl der Versuche und das Datum des letzten.',
          'oc-last-v1 — Ihre letzte Eingabe in einem Tool, die beim nächsten Öffnen desselben Tools automatisch wiederhergestellt wird. Nie bei den fünf Tools, deren Eingabe üblicherweise ein Geheimnis ist — JWT-Decoder, Hash-Generator, Base64-Encoder/Decoder, der Env-Beispiel-Checker und der Zertifikats-Decoder. Bei allen anderen Tools wird ein Wert, der wie ein Zugangsdatum aussieht — ein privater Schlüsselblock, ein API-Token, ein JWT oder ein Passwort in einer URL — abgelehnt, bevor er geschrieben wird. Ein Geheimnis, das an unerwarteter Stelle eingefügt wird, bleibt also trotzdem ungespeichert. Auch der Konverter Docker Run to Compose speichert nichts, wenn er warnt, dass ein Link ein Geheimnis enthalten würde, und entfernt dann den Befehl, den er zuvor gemerkt hatte.',
          'oc-snap-v1 — Snapshots, die Sie über die Schaltfläche „Snapshot speichern" bewusst aufbewahrt haben, um später zu genau dieser Eingabe zurückzukehren. Verfügbar bei jedem Tool, auch den fünf oben genannten, da das Speichern eine bewusste eigene Handlung ist. Das Base64-Tool speichert kein vollständiges Kubernetes-Secret, und der Konverter Docker Run to Compose speichert keinen Befehl, solange er seinen Hinweis auf ein Geheimnis zeigt.',
          'oc-handoff-v1 — eine einmalige Übergabe, wenn Sie einem Link wie „Als JWT decodieren" zwischen zwei Tools folgen. Sie existiert nur in diesem Tab (sessionStorage, nicht localStorage) und wird gelöscht, sobald das Ziel-Tool sie liest — nie in der Seiten-URL, damit sie nie in Ihrem Browserverlauf landet.',
          'Seiten und Dateien, die Sie öffnen, liegen außerdem als Kopie im Cache Ihres Browsers, damit sie sich auch ohne Verbindung öffnen lassen. Eine Seite wird unter ihrer reinen Adresse gespeichert, ohne Ihre Eingabe und ohne Ihre Suchwörter.',
          'Das Löschen der Websitedaten in Ihrem Browser entfernt all diese Einträge. Der Mission-90-Fortschritt kann ein Löschen mithilfe der Backup-Datei oder des Backup-Codes aus dem Mission-90-Hub überstehen.',
        ],
      },
      {
        heading: 'Hosting und Server-Logs',
        body: [
          'OpsCanopy wird als statische Dateien über einen Hosting-Anbieter und ein Content Delivery Network ausgeliefert. Wie praktisch alle Webhoster können diese Anbieter kurzlebige, standardmäßige Request-Logs führen (zum Beispiel eine IP-Adresse und den Browser-User-Agent), um Seiten auszuliefern, Missbrauch einzudämmen und den Dienst sicher zu halten. Diese Logs sind betrieblicher Natur und werden nicht zur Profilbildung über Sie verwendet.',
        ],
      },
      {
        heading: 'Web-Analyse',
        body: [
          'Wir verwenden Google Analytics 4, um zu verstehen, welche Tools und Guides tatsächlich nützlich sind: Seitenaufrufe sowie eine Handvoll anonymer Produkt-Ereignisse (zum Beispiel „auf dieser Seite wurde ein Ergebnis kopiert“ oder „ein Mission-90-Tag wurde als abgeschlossen markiert“). Diese Ereignisse enthalten nur den Seitenpfad — niemals etwas, das Sie in ein Tool eingeben oder einfügen. Unser Hoster bindet zusätzlich Cloudflare Web Analytics an der Edge ein; es zählt dieselben Seitenaufrufe ohne Cookies und ohne Geräte-Fingerprint.',
          'Analyse-Cookies erfordern im Europäischen Wirtschaftsraum, im Vereinigten Königreich und in der Schweiz Ihre vorherige Einwilligung. Besuchen Sie uns von dort, läuft die Analyse standardmäßig im cookielosen Modus („Einwilligung verweigert“): Es wird kein Analyse-Cookie gesetzt und keine dauerhafte Kennung auf Ihrem Gerät gespeichert, es sei denn, Sie stimmen über den Schalter unten ausdrücklich zu. Überall sonst wird standardmäßig ein Erstanbieter-Analyse-Cookie (_ga) gesetzt, damit wir Besuche zählen und sehen können, welche Tools genutzt werden — derselbe Schalter schaltet es ab. Ihre Region wird aus Ihrer Netzwerkverbindung abgeleitet und nicht gespeichert. Sie können Ihre Wahl jederzeit auf dieser Seite ändern — die Website funktioniert in beiden Fällen identisch.',
        ],
      },
      {
        heading: 'Dienste von Drittanbietern',
        body: [
          'Abgesehen von den beiden oben beschriebenen Analyse-Skripten halten wir externe Abhängigkeiten auf ein Minimum — Schriftarten werden selbst gehostet, und die Seiten laden keinen weiteren Drittanbieter-Code. Wir binden keine Werbenetzwerke oder Social-Tracking-Pixel ein.',
        ],
      },
      {
        heading: 'Änderungen dieser Erklärung',
        body: [
          'Wenn sich diese Erklärung ändert, aktualisieren wir das oben auf dieser Seite angezeigte Datum. Die weitere Nutzung der Tools nach einer Aktualisierung bedeutet, dass Sie die überarbeitete Erklärung akzeptieren.',
        ],
      },
      {
        heading: 'Fragen',
        body: [
          'Fragen zum Datenschutz sind willkommen. Da GitHub-Issues öffentlich sind, schreiben Sie uns bitte an hello@opscanopy.com, statt ein Issue zu eröffnen. Sicherheitsmeldungen gehen an dieselbe Adresse — siehe die Sicherheitsseite.',
        ],
      },
    ],
  },

  about: {
    metaTitle: 'Über OpsCanopy',
    description:
      'OpsCanopy ist ein wachsendes Dach kostenloser, privater, browserbasierter Tools für Plattform- und DevOps-Engineers — Validatoren, Konverter, Tester, Linter.',
    eyebrow: 'Über uns',
    heading: 'Wer OpsCanopy baut – und warum alles lokal läuft.',
    lead: 'OpsCanopy ist eine Sammlung kostenloser, browserbasierter DevOps-Tools — dazu ein 90-Tage-Lernpfad und Übungsprüfungen für Zertifizierungen — gebaut von Engineers, die einen privaten Ort für die kleinen Aufgaben wollten. Jedes Tool löst ein reales Problem und läuft zu 100 % clientseitig, sodass das, was Sie einfügen, niemals Ihr Gerät verlässt.',
    updated: '2026-10-04',
    sections: [
      {
        heading: 'Wer es baut',
        body: [
          'OpsCanopy wird von Pushkar Kumar und Asif Khan entwickelt und gepflegt — Engineers, die es leid waren, sensible Konfigurationen in beliebige Web-Tools einzufügen, und sich stattdessen entschieden, schnelle, private, clientseitige Alternativen zu bauen.',
          'Pushkar Kumar — Softwareentwickler und DevOps-Engineer mit Interesse an DevOps. Er wollte eine kostenlose Ressource für neue Entwickler und DevOps-Engineers schaffen, die diesen Weg lernen, damit DevOps leicht vermittelt und gelernt werden kann — denn als er selbst anfing, gab es keine solche kostenlose Ressource.',
          'Die Entwicklung findet offen auf GitHub statt: Dort können Sie genau prüfen, wie sich jedes Tool verhält, einen Fehler melden oder das nächste Werkzeug vorschlagen.',
        ],
      },
      {
        heading: 'Warum es existiert',
        body: [
          'Engineers greifen Dutzende Male am Tag zu schnellen Tools: eine Workflow-Datei validieren, ein Token decodieren, eine Regex gegen Logzeilen testen, ein Subnetz berechnen, eine Suppression-Datei konvertieren. Zu viele dieser Tools verlangen, dass Sie sensible interne Daten in eine Website einfügen, die sie heimlich auf einen Server hochlädt.',
          'OpsCanopy verfolgt den umgekehrten Ansatz. Die Tools sind schnell, kostenlos und durch ihre Bauweise privat — nichts, was Sie einfügen, wird jemals übertragen, weil es nirgendwo hingehen kann.',
          'Das schließt KI-Assistenten ein: Auch ein Chat-Fenster ist ein Dritter, und alles, was Sie dort einfügen, landet auf den Servern eines Dritten. Ein Tool, das lokal rechnet, bringt Sie gar nicht erst in diese Lage.',
        ],
      },
      {
        heading: 'Prinzipien',
        body: [
          'Ausschließlich lokal — durch die Bauweise. Es gibt keinen Server, der Ihre Eingaben empfangen könnte — Datenschutz ist hier Architektur, kein Versprechen in einer Richtlinie.',
          'Deterministisch statt plausibel. Die Tools berechnen ihre Ausgaben mit echten Parsern und exakter Arithmetik, statt plausibel aussehenden Text vorherzusagen.',
          'Für immer kostenlos, ohne Konten. Keine Bezahlschranke, keine Registrierung, keine E-Mail-Erfassung — öffnen Sie ein Tool und nutzen Sie es.',
          'Open Source, damit Sie es prüfen können. Der vollständige Code ist öffentlich auf GitHub, und Sie können genau nachlesen, was jedes Tool berechnet.',
        ],
      },
      {
        heading: 'Wie es funktioniert',
        body: [
          'Die gesamte Website ist statisch. Jedes Tool ist ein eigenständiges Programm, das in Ihrem Browser mit JavaScript und, wo es hilft, WebAssembly läuft. Es gibt kein Backend, keine API und kein Kontosystem. Sobald eine Seite geladen ist, funktionieren die meisten Tools auch ohne Netzwerkverbindung weiter.',
        ],
      },
      {
        heading: 'Wie es gebaut und getestet wird',
        body: [
          'Die Engines sind reines TypeScript. Wo es für Korrektheit eine maßgebliche Instanz gibt, sind die Tests daran gebunden — das /31-Subnetzverhalten nach RFC 3021, NIST-Hash-Testvektoren und ein versioniertes Konformitätskorpus für den GitHub-Actions-Expression-Tester.',
          'Die Engines nehmen Text entgegen und liefern Ergebnisse zurück — keine Netzwerkaufrufe, nichts Verstecktes —, sodass sich jedes Verhalten, das ein Tool für sich beansprucht, in einem Test reproduzieren lässt.',
        ],
      },
      {
        heading: 'Für wen es gedacht ist',
        body: [
          'Es ist für Plattform-Engineers, SREs, DevOps-Praktiker und alle gebaut, die nah an der Infrastruktur arbeiten — aber die Tools sind für jede Entwicklerin und jeden Entwickler nützlich, die schnell eine private Antwort möchten, ohne etwas installieren zu müssen.',
        ],
      },
    ],
    links: [
      { label: 'OpsCanopy auf GitHub', href: 'https://github.com/opscanopy/opscanopy.com', external: true },
      { label: 'Ein Problem melden', href: 'https://github.com/opscanopy/opscanopy.com/issues', external: true },
    ],
  },

  security: {
    metaTitle: 'Sicherheit',
    description:
      'Wie OpsCanopy dafür sorgt, dass Eingefügtes auf Ihrem Rechner bleibt: kein Backend, eine hash-basierte CSP und ein veröffentlichter Meldeweg für Schwachstellen.',
    eyebrow: 'Sicherheit',
    heading: 'Was das schützt, was Sie einfügen.',
    lead: 'Jedes Tool hier läuft in Ihrem eigenen Browser. Diese Seite erklärt, was Ihnen das tatsächlich bringt, was nicht, und wie Sie all das selbst überprüfen können, statt uns zu glauben.',
    updated: UPDATED_PRIVACY,
    sections: [
      {
        heading: 'Die Architektur IST die Garantie',
        body: [
          'OpsCanopy ist eine statische Website. Es gibt keinen Server, der Ihre Eingaben empfängt, keine Datenbank und kein Konto — „wir protokollieren nicht, was Sie einfügen“ ist also keine Richtlinie, die wir stillschweigend ändern könnten, sondern etwas, wofür wir keinen Mechanismus haben.',
          'Das wird auf Plattformebene erzwungen, nicht nur versprochen. Die Content-Security-Policy setzt `connect-src` auf diesen Ursprung plus zwei Analyse-Endpunkte — Google Analytics und Cloudflare Web Analytics — und nichts anderes — die Seite darf also keine Daten irgendwohin senden, was wir nicht aufgeführt haben. `frame-ancestors` steht auf `none`, sodass keine andere Website ein Tool einbetten und mitlesen kann. Schriftarten hosten wir selbst; es gibt kein CDN, das kontaktiert wird.',
          'Sie können das beobachten. Öffnen Sie die Entwicklertools Ihres Browsers, wechseln Sie auf den Netzwerk-Tab, fügen Sie etwas in ein Tool ein und drücken Sie die Schaltfläche. Die einzigen Drittanbieter-Anfragen sind das Google-Analytics-Skript und der von unserem Hoster eingebundene Cloudflare-Web-Analytics-Beacon — beide übertragen nur den Seitenpfad. Wir haben das eigens geprüft: ein Tool-Wert, der ins URL-Fragment geschrieben wird, erreicht Analytics nicht, denn Fragmente werden in einer Anfrage niemals mitgesendet.',
        ],
      },
      {
        heading: 'Eingeschleustes Skript kann hier nicht laufen',
        body: [
          'Jedes Tool baut seine Ergebnisse als HTML und fügt sie ein — genau die Form, die zu Cross-Site-Scripting wird, wenn etwas schiefgeht. Zwei Dinge stehen dahinter.',
          'Erstens läuft jeder Wert, der die Seite erreicht, durch eine einzige Escaping-Funktion — kein Tool ist davon ausgenommen. Zweitens enthält `script-src` in der CSP kein `unsafe-inline`: dort steht ein SHA-256-Hash für jedes Skript, das der Build erzeugt hat. Ein Skript, das der Build nicht erzeugt hat, wird also gar nicht ausgeführt, selbst wenn es jemand in die Seite schreiben könnte. `object-src` ist `none` und `base-uri` auf diesen Ursprung festgelegt, was die zwei üblichen Wege um eine Skript-Richtlinie herum schließt.',
        ],
      },
      {
        heading: 'Was wir auf Ihrem Gerät speichern — und was wir verweigern',
        body: [
          'Damit Sie nichts erneut eintippen müssen, merken sich die meisten Tools Ihre letzte Eingabe im lokalen Speicher Ihres Browsers. Sie verlässt Ihren Rechner nie, jeder Schlüssel ist auf der Datenschutzseite namentlich dokumentiert, und dort gibt es eine Schaltfläche, die alles davon löscht.',
          'Tools, deren Eingabe üblicherweise ein Geheimnis ist — JWT-Decoder, Hash-Generator, Base64-Encoder, Env-Beispiel-Checker und Zertifikats-Decoder — speichern grundsätzlich nichts. Bei allen anderen Tools wird ein Wert, der wie ein Zugangsdatum aussieht (ein privater Schlüsselblock, ein API-Token, ein JWT, ein Passwort in einer URL), abgelehnt, bevor er geschrieben werden kann. Ein Geheimnis, das an unerwarteter Stelle eingefügt wird, bleibt also trotzdem ungespeichert.',
        ],
      },
      {
        heading: 'Wovor das NICHT schützt',
        body: [
          'Eine Browser-Erweiterung mit Leseberechtigung für Seiten kann mitlesen, was Sie hier einfügen — genau wie auf jeder anderen Website. Ebenso jeder mit Zugriff auf Ihren entsperrten Rechner oder Schadsoftware darauf. Dass alles in Ihrem Browser läuft, nimmt uns aus dem Bild; es entfernt nicht alles andere, was ohnehin schon da ist.',
          'Nichts hier bürgt für die Dinge, die Sie einfügen. Ein Zertifikat, das dieses Tool für gültig erklärt, kann immer noch ein Zertifikat sein, dem Sie nicht vertrauen sollten, und ein Workflow, den dieses Tool als sauber meldet, kann trotzdem auf Weisen falsch sein, die es nicht prüft — viele Tool-Seiten listen auf, was sie bewusst nicht ansehen.',
          'Und achten Sie eher auf die Gewohnheit als auf die Website: wenn das Einfügen von Geheimnissen in eine Webseite zur Routine wird, liegt das Risiko in der nächsten Seite, auf der Sie es tun.',
        ],
      },
      {
        heading: 'Etwas melden',
        body: [
          'Schreiben Sie an hello@opscanopy.com. Nennen Sie die Seite, die Eingabe und was Sie gesehen haben. Sie erhalten innerhalb weniger Tage eine Antwort und eine Nennung im Changelog, sobald ein Fix ausgeliefert wird — es sei denn, Sie möchten nicht genannt werden.',
          'Die wertvollste Meldung ist alles, was eingefügte Eingaben von der Seite herausbekommt oder die Website Skript ausführen lässt, das sie nicht ausgeliefert hat. Die vollständige Richtlinie — Geltungsbereich, Fristen, was nicht dazugehört — steht in SECURITY.md im Repository und maschinenlesbar unter /.well-known/security.txt.',
        ],
      },
      {
        heading: 'Prüfen Sie es selbst',
        body: [
          'Die Website steht unter MIT-Lizenz und das gesamte Repository ist öffentlich, einschließlich der Tool-Engines und ihrer Tests. Wenn eine Aussage auf dieser Seite für Sie wichtig ist, ist der Code dahinter lesbar — und die Security-Header sind eine einzige Datei, die Sie im Netzwerk-Tab Ihres Browsers einsehen können.',
        ],
      },
    ],
    links: [
      { label: 'Datenschutzerklärung', href: '/de/privacy/' },
      {
        label: 'SECURITY.md auf GitHub',
        href: 'https://github.com/opscanopy/opscanopy.com/blob/main/SECURITY.md',
        external: true,
      },
      { label: 'security.txt', href: '/.well-known/security.txt' },
    ],
  },

  terms: {
    metaTitle: 'Allgemeine Geschäftsbedingungen',
    description:
      'Verständliche Nutzungsbedingungen für OpsCanopy — kostenlose, browserbasierte DevOps-Tools, bereitgestellt „wie besehen“, ohne Gewährleistung und Haftung.',
    eyebrow: 'Bedingungen',
    heading: 'Allgemeine Geschäftsbedingungen.',
    lead: 'Diese Bedingungen regeln Ihre Nutzung von OpsCanopy und seinen Tools. Sie sind in verständlicher Sprache verfasst und bewusst kurz gehalten. Durch die Nutzung der Website stimmen Sie ihnen zu.',
    updated: UPDATED,
    sections: [
      {
        heading: 'Annahme dieser Bedingungen',
        body: [
          'Durch den Zugriff auf OpsCanopy oder dessen Nutzung erklären Sie sich mit diesen Bedingungen einverstanden. Wenn Sie nicht einverstanden sind, nutzen Sie die Website bitte nicht.',
        ],
      },
      {
        heading: 'Nutzung der Tools',
        body: [
          'OpsCanopy stellt kostenlose Werkzeuge für Ihre eigene rechtmäßige Nutzung bereit. Sie dürfen die Tools für private und kommerzielle Arbeit verwenden. Sie verpflichten sich, die Website nicht zu missbrauchen — etwa durch den Versuch, sie zu stören, zu überlasten oder damit gegen das Gesetz zu verstoßen.',
          'Da jedes Tool in Ihrem Browser läuft, sind Sie für die von Ihnen bereitgestellten Eingaben verantwortlich sowie dafür, die Ausgaben zu prüfen, bevor Sie sich darauf verlassen.',
        ],
      },
      {
        heading: 'Keine Gewährleistung',
        body: [
          'Die Tools werden „wie besehen“ und „wie verfügbar“ bereitgestellt, ohne jegliche Gewährleistung, weder ausdrücklich noch stillschweigend. Wir gewährleisten nicht, dass die Tools korrekt, fehlerfrei, unterbrechungsfrei oder für einen bestimmten Zweck geeignet sind. Überprüfen Sie kritische Änderungen — einschließlich Netzwerk-, Sicherheits-, Scheduling- und Konfigurationsausgaben — stets anhand Ihrer eigenen maßgeblichen Quellen, bevor Sie sie anwenden.',
        ],
      },
      {
        heading: 'Haftungsbeschränkung',
        body: [
          'Soweit gesetzlich zulässig, haften OpsCanopy und seine Mitwirkenden nicht für direkte, indirekte, beiläufige oder Folgeschäden, die aus Ihrer Nutzung oder der Unmöglichkeit der Nutzung der Website oder ihrer Tools entstehen — einschließlich aller Entscheidungen, die auf Grundlage ihrer Ausgaben getroffen werden.',
        ],
      },
      {
        heading: 'Marken',
        body: [
          'Produkt- und Firmennamen, auf die die Tools verweisen — einschließlich Grafana, Loki, Prometheus, Kubernetes, GitHub Actions und anderer —, sind die Marken ihrer jeweiligen Inhaber. OpsCanopy ist nicht mit ihnen verbunden und wird von ihnen nicht unterstützt. Loki und Grafana sind Marken von Raintank, Inc.',
        ],
      },
      {
        heading: 'Änderungen dieser Bedingungen',
        body: [
          'Wir können diese Bedingungen von Zeit zu Zeit aktualisieren. In diesem Fall überarbeiten wir das Datum oben auf dieser Seite. Ihre weitere Nutzung der Website nach einer Änderung bedeutet, dass Sie die aktualisierten Bedingungen akzeptieren.',
        ],
      },
      {
        heading: 'Kontakt',
        body: [
          'Wenn Sie Fragen zu diesen Bedingungen haben, erreichen Sie uns über die auf der Kontaktseite aufgeführten Kanäle.',
        ],
      },
    ],
    links: [{ label: 'Kontakt', href: '/de/contact/' }],
  },

  contact: {
    metaTitle: 'Kontakt',
    description:
      'Nehmen Sie Kontakt mit OpsCanopy auf. Melden Sie einen Fehler, schlagen Sie ein Tool vor oder stellen Sie eine Frage über unsere GitHub-Organisation.',
    eyebrow: 'Kontakt',
    heading: 'Kontakt aufnehmen.',
    lead: 'OpsCanopy wird offen entwickelt und gepflegt. Der schnellste Weg, einen Fehler zu melden, eine Funktion vorzuschlagen oder eine Frage zu stellen, führt über unsere öffentliche GitHub-Organisation.',
    sections: [
      {
        heading: 'Fehler & Funktionswünsche',
        body: [
          'Etwas funktioniert nicht oder Sie haben eine Idee für ein Tool, das Sie sich wünschen? Erstellen Sie ein Issue auf GitHub. Klare, reproduzierbare Berichte — was Sie eingefügt haben, was Sie erwartet haben und was passiert ist — helfen uns, Probleme schnell zu beheben.',
        ],
      },
      {
        heading: 'Allgemeine Fragen',
        body: [
          'GitHub ist öffentlich und daher nur für Fehlerberichte und Funktionswünsche der richtige Ort. Für Fragen zu Datenschutz oder Sicherheit oder für alles Persönliche schreiben Sie bitte an hello@opscanopy.com — Sicherheitsmeldungen behandelt die Sicherheitsseite. Wir lesen alles, auch wenn eine Antwort etwas dauern kann.',
        ],
      },
    ],
    links: [
      { label: 'E-Mail an hello@opscanopy.com', href: 'mailto:hello@opscanopy.com' },
      {
        label: 'Ein Problem melden',
        href: 'https://github.com/opscanopy/opscanopy.com/issues/new',
        external: true,
      },
      { label: 'OpsCanopy auf GitHub', href: 'https://github.com/opscanopy', external: true },
      { label: '@opscanopy auf X', href: 'https://twitter.com/opscanopy', external: true },
    ],
  },
};

export default de;
