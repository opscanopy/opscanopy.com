/** Localized UI dictionary — German (de). */
import type { UiDict } from './en';

const de: Partial<UiDict> = {
  // Accessibility / skip link
  // Trust caption under every tool's lead (ToolHero) — the claim belongs
  // where the decision to paste is actually made, not only on /privacy.
  'tool.trust': 'Läuft in Ihrem Browser — nichts, was Sie einfügen, verlässt diese Seite.',
  'tool.trustLink': 'Wie wir das belegen',
  'a11y.skipToContent': 'Zum Inhalt springen',
  'a11y.homeLabel': '{name}, Startseite',
  'a11y.openMenu': 'Menü öffnen',
  'a11y.closeMenu': 'Menü schließen',
  // Name must contain the visible label ('theme.dark' / 'theme.light' on the
  // mobile toggle) — WCAG 2.5.3 label in name; 'Zum dunklen Design wechseln'
  // did not contain 'Dunkles Design'.
  'a11y.themeToDark': 'Dunkles Design aktivieren',
  'a11y.themeToLight': 'Helles Design aktivieren',
  'a11y.opensNewTab': '(wird in einem neuen Tab geöffnet)',
  // Footer <nav> landmark name (the header's is "Primary").
  'a11y.footerNav': 'Fußzeile',

  // Header
  'nav.browseTools': 'Tools durchsuchen',
  'theme.dark': 'Dunkles Design',
  'theme.light': 'Helles Design',

  // Mega menu
  'megamenu.dialogLabel': 'Alle Tools durchsuchen',
  'megamenu.searchPlaceholder': '{count} Tools durchsuchen…',
  'megamenu.searchLabel': 'Tools durchsuchen',
  'megamenu.clearSearch': 'Suche zurücksetzen',
  'megamenu.emptyPrefix': 'Keine Tools gefunden für',
  'megamenu.emptySuffix': '.',
  'megamenu.browseAll': 'Alle Tools durchsuchen',
  'megamenu.footerCount': '{count} Tools — 100 % browserbasiert, nichts wird hochgeladen',
  'megamenu.viewAll': 'Alle Tools anzeigen',
  'megamenu.explore': 'Entdecken',
  'megamenu.learnStrip': 'Learn — Roadmaps & Guides',
  'megamenu.installApp': 'App installieren',

  // PWA install CTA (revealed by beforeinstallprompt — see Layout.astro)
  'install.appCta': 'OpsCanopy als App installieren',

  // Footer
  'footer.copyright': 'Kostenlos & offen.',
  'footer.openSource': 'Open Source — lesen Sie genau nach, was jedes Tool berechnet.',
  'footer.sitemap': 'Sitemap',
  'footer.follow': 'Folgen',
  // Caption under the English-only Learn column on locale pages.
  'footer.inEnglish': 'Auf Englisch',
  // sr-only prefix before a platform name: "OpsCanopy on" + " " + "GitHub".
  'footer.profileOn': 'OpsCanopy auf',
  'footer.disclaimer.lead': 'Nicht mit Grafana Labs verbunden oder von Grafana Labs unterstützt.',
  'footer.disclaimer.trademark': 'und',
  'footer.disclaimer.tail': 'sind Marken von Raintank, Inc.',

  // FAQ section (shared FaqList component — defaults; explicit props override)
  'faq.eyebrow': 'FAQ',
  'faq.heading': 'Fragen, beantwortet.',
  'faq.tapHint': 'Tippen Sie auf eine Frage, um die Antwort aufzuklappen.',

  // Tool cross-links footer (brand-recall band)
  'crosslinks.hook':
    '{count} kostenlose Tools, jedes einzelne offlinefähig — opscanopy.com funktioniert ohne Registrierung, und nichts wird hochgeladen.',
  'crosslinks.paletteHint': '{count} Tools, ein Shortcut — mit Strg/⌘+K zu jedem springen.',
  'home.blogEyebrow': 'Aus dem Blog',
  'home.blogHeading': 'Notizen aus dem Incident-Alltag.',
  'home.blogLead':
    'Kurze, praxisnahe Beiträge zu genau den Problemen, für die es diese Tools gibt — warum eine Pipeline rot wurde, wo ein Alert verschwand, was eine Query wirklich bedeutet.',
  'home.blogBrowseAll': 'Alle Beiträge ansehen',

  'crosslinks.moreIn': 'Mehr aus {category}',
  'crosslinks.relatedTools': 'Verwandte Tools',
  'crosslinks.postsHeading': 'Mehr dazu lesen',
  'crosslinks.learnNewTo': 'Neu bei {track}?',
  'crosslinks.learnCta': 'Zum {track}-Guide',
  // {github} and {email} are replaced by the two links below.
  'crosslinks.report': 'Falsches Ergebnis? Schreiben Sie uns {github} oder {email}.',
  'crosslinks.reportGithub': 'auf GitHub',
  'crosslinks.reportEmail': 'per E-Mail',

  // Befehlspalette (Strg/⌘+K)
  'palette.dialogLabel': 'Befehlspalette',
  'palette.placeholder': 'Zu einem Tool springen…',
  'palette.searchLabel': 'Tools durchsuchen',
  'palette.empty': 'Keine Tools gefunden.',
  'palette.hintNav': 'Navigieren',
  'palette.hintSelect': 'Auswählen',
  'palette.hintClose': 'Schließen',

  // Tool changelog
  'tools.updatedBadge': 'Aktualisiert am {date}',
  'changelog.metaTitle': 'Changelog',

  // Language switcher
  'lang.switcherLabel': 'Sprache',

  // Blog
  'blog.metaTitle': 'Blog — Notizen zu DevOps, CI/CD und Observability',
  'blog.metaDescription':
    'Praxisnotizen für DevOps-Engineers: GitHub Actions und GitLab CI, Docker Compose, Cron und systemd-Timer, Prometheus-Relabeling und Alertmanager-Routing.',
  'blog.eyebrow': 'Beiträge',
  'blog.indexTitle': 'Praxisnotizen zu DevOps, CI/CD und Observability.',
  'blog.indexLead':
    'Beobachtungen zu DevOps-Tooling, Observability und den kleinen Lücken im Ökosystem, die sich zu schließen lohnen — geschrieben für die Engineers, die auf sie stoßen.',
  'blog.countSuffixSingular': 'Beitrag und es werden mehr.',
  'blog.countSuffixPlural': 'Beiträge und es werden mehr.',
  'blog.emptyEyebrow': 'Notizen',
  'blog.emptyTitle': 'Hier ist derzeit nichts.',
  'blog.emptyBody':
    'Neue Notizen sind unterwegs. Erkunden Sie in der Zwischenzeit die Tools.',
  'blog.emptyCta': 'Tools durchsuchen',
  'blog.readPost': 'Beitrag lesen',
  'blog.allPosts': 'Alle Beiträge',
  'blog.notTranslated':
    'Dieser Beitrag ist noch nicht in Ihrer Sprache verfügbar — er wird auf Englisch angezeigt.',
  'blog.readingTime': '{minutes} Min. Lesezeit',
  'blog.updatedOn': 'Zuletzt aktualisiert: {date}',
  'blog.breadcrumbHome': 'Startseite',
  'blog.breadcrumbBlog': 'Blog',
  'blog.breadcrumbAriaLabel': 'Brotkrümelnavigation',
  'blog.relatedTitle': 'Ähnliche Beiträge',
  'blog.ctaEyebrow': 'Live ausprobieren',
  'blog.ctaLead': 'Zu diesem Beitrag gibt es ein kostenloses, browserbasiertes Tool.',
  'blog.ctaButton': '{name} öffnen',

  // Prev/next pager
  'blog.pagerAriaLabel': 'Beitragsnavigation',
  'blog.prevPost': 'Zurück',
  'blog.nextPost': 'Weiter',

  // Code copy (progressive enhancement)
  'blog.copyCode': 'Kopieren',
  'blog.copiedCode': 'Kopiert',
  'blog.copyCodeAriaLabel': 'Code in die Zwischenablage kopieren',

  // Post detail: table of contents, share, back-to-top
  'blog.tocTitle': 'Auf dieser Seite',
  'blog.shareTitle': 'Teilen',
  'blog.shareX': 'Auf X teilen',
  'blog.shareLinkedIn': 'Auf LinkedIn teilen',
  'blog.copyLink': 'Link kopieren',
  'blog.linkCopied': 'Link kopiert',
  'blog.backToTop': 'Nach oben',
  'blog.headingAnchorLabel': 'Link zu diesem Abschnitt',

  // Tag pages
  'blog.tagEyebrow': 'Schlagwort',
  'blog.tagTitle': 'Beiträge mit dem Schlagwort „{tag}“',
  'blog.tagLead': 'Alle Beiträge unter „{tag}“, neueste zuerst.',
  'blog.tagCountSingular': 'Beitrag.',
  'blog.tagCountPlural': 'Beiträge.',

  // Category filter labels (key = stable English category name)
  'category.Networking': 'Netzwerk',
  'category.Security': 'Sicherheit',
  'category.Encoding': 'Kodierung',
  'category.Kubernetes': 'Kubernetes',
  'category.Observability': 'Observability',
  'category.CI/CD': 'CI/CD',
  'category.Scheduling': 'Zeitplanung',
  'category.Logs': 'Logs',
  'category.Config': 'Config',
  'category.Docker': 'Docker',
  'category.Utilities': 'Werkzeuge',
  // "IaC" (Infrastructure as Code) ist auch im Deutschen der Fachbegriff.
  'category.IaC': 'IaC',
  'category.AI': 'AI',
  'category.all': 'Alle',

  // Tool catalog (/tools)
  'tools.badgeLive': 'Live',
  'tools.tryLabel': 'Testen:',
  'tools.openTool': 'Tool öffnen',
  'tools.availableNow': 'Jetzt verfügbar',
  'tools.pinAdd': 'Dieses Tool anheften',
  'tools.pinRemove': 'Anheftung dieses Tools aufheben',
  'tools.pinLabel': 'Anheften',
  'tools.pinnedLabel': 'Angeheftet',
  'tools.yourTools': 'Ihre Tools',
  'tools.jumpBackIn': 'Schnellzugriff',
  'tools.jumpBackInCaption': 'Angeheftete und zuletzt verwendete Tools — nur in diesem Browser gespeichert.',

  // Tool page breadcrumb trail
  'breadcrumb.home': 'Startseite',
  'breadcrumb.tools': 'Tools',
  'breadcrumb.allTools': 'Alle Tools',
  'tools.liveToolsHeading': 'Live-Tools.',
  'tools.clientSideBadge': '100% clientseitig',
  'tools.browseByCategory': 'Nach Kategorie durchsuchen',
  'tools.searchPlaceholder': 'Tools durchsuchen…',
  'tools.searchLabel': 'Tools durchsuchen',
  'tools.filterLabel': 'Nach Kategorie filtern',
  'tools.sortLabel': 'Sortieren',
  'tools.sortAriaLabel': 'Tools sortieren',
  'tools.sortDefault': 'Standard',
  'tools.sortAZ': 'A–Z',
  'tools.sortNewest': 'Neueste',
  'tools.emptyTitle': 'Keine Tools entsprechen {query}.',
  'tools.emptyQueryFallback': 'Ihrer Suche',
  'tools.emptyHint': 'Probieren Sie eines davon, oder setzen Sie die Filter zurück, um alles zu sehen.',
  'tools.clearFilters': 'Filter zurücksetzen',
  'tools.zeroLiveTitle': 'Noch nichts live.',
  'tools.zeroLiveBody':
    'Das erste Tool wird gerade für den Release poliert – schauen Sie bald wieder vorbei, um zu sehen, was kommt.',

  // Site search (/search)
  'search.title': 'Suche',
  'search.metaDescription': 'Durchsuchen Sie jedes OpsCanopy-Tool, jeden Guide und Blogbeitrag.',
  'search.ariaLabel': 'Website-Suche',
  /** Appended to the header search control's tooltip so the command-palette
   *  shortcut is discoverable — it was previously rendered nowhere in the header. */
  'search.shortcutHint': 'Strg+K oder ⌘K',
  'search.eyebrow': 'Suche',
  'search.heading': 'OpsCanopy durchsuchen',
  'search.lead':
    'Jedes Tool, jeder Guide und jeder Blogbeitrag der Website – durchsucht vollständig in Ihrem Browser. Nichts, was Sie eingeben, verlässt diese Seite.',
  'search.inputLabel': 'Die Website durchsuchen',
  'search.placeholder': 'subnet, cron, docker compose…',
  'search.hint': 'Ergebnisse aktualisieren sich beim Tippen — drücken Sie Enter, um sofort zu suchen.',
  'search.wholeSite': 'Die ganze Website nach „{query}“ durchsuchen',
  'search.initialEmptyPrefix': 'Tippen Sie, um Tools, Guides und Blogbeiträge zu durchsuchen — probieren Sie',
  'search.exampleOr': 'oder',
  'search.noscriptPrefix': 'Die Suche läuft vollständig in Ihrem Browser — aktivieren Sie JavaScript, um sie zu nutzen, oder',
  'search.noscriptLink': 'durchsuchen Sie den gesamten Tool-Katalog',
  'search.unavailablePrefix':
    'Die Suche ist hier nicht verfügbar — der Index wird beim Erstellen der Website generiert und fehlt daher in dieser Vorschau. Durchsuchen Sie stattdessen',
  'search.unavailableToolsLink': 'alle Tools',
  'search.unavailableMiddle': 'oder den',
  'search.unavailableBlogLink': 'Blog',
  'search.unavailableSuffix': '.',
  'search.noResultsPrefix': 'Keine Treffer für „{term}“.',
  'search.noResultsTips':
    'Kürzere, einfachere Begriffe funktionieren am besten — Toolnamen, Protokolle oder die genaue Fehlermeldung.',
  'search.noResultsCoverage': 'Die Suche deckt nur die deutschen Seiten der Website ab.',
  'search.resultsForSingular': '{n} Ergebnis für „{term}“',
  'search.resultsForPlural': '{n} Ergebnisse für „{term}“',
  'search.showMoreResults': 'Weitere Ergebnisse anzeigen',
  'search.showMoreResultsCount': 'Weitere Ergebnisse anzeigen ({n})',
  'search.statusNoResults': 'Keine Ergebnisse.',
  'search.statusResultsSingular': '{n} Ergebnis.',
  'search.statusResultsPlural': '{n} Ergebnisse.',
  'search.statusUnavailable': 'Die Suche ist in dieser Vorschau nicht verfügbar.',
};

export default de;
