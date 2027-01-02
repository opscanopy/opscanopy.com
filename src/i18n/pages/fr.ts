/**
 * Localized copy for the standalone info / legal pages — Privacy, About, Terms,
 * Contact. English is the source of truth; other locales provide a Partial of
 * this shape and fall back to English field-by-field (see ../pages.ts).
 *
 * Translate ONLY human-facing prose. Keep object keys, `href` values, the
 * `updated` ISO date, and the brand name `OpsCanopy` byte-for-byte identical
 * (see src/i18n/GLOSSARY.md).
 */

import type { PagesContent } from './en';

const UPDATED = '2026-08-03';
/** Privacy and security pages, revised separately from the terms. */
const UPDATED_PRIVACY = '2027-01-02';

const fr: Partial<PagesContent> = {
  ui: {
    updatedLabel: 'Dernière mise à jour',
    consent: {
      label: 'Autoriser les cookies d’analyse',
      on: 'Les cookies d’analyse sont activés. Décochez la case pour passer en mode sans cookies.',
      off: 'Actuellement sans cookies — aucun cookie d’analyse n’est déposé sans votre accord.',
    },
    purge: {
      heading: 'Effacer ce que les outils ont mémorisé',
      description:
        'Supprime de ce navigateur les saisies mémorisées listées ci-dessus (oc-last-v1, oc-snap-v1, oc-handoff-v1). Votre thème, votre langue, votre choix concernant la mesure d’audience et votre progression Mission 90 sont conservés.',
      button: 'Supprimer les saisies mémorisées',
      empty: 'Rien n’est stocké — aucun outil n’a mémorisé quoi que ce soit dans ce navigateur.',
      done: 'Supprimé. Plus rien n’est stocké dans ce navigateur.',
    },
  },

  privacy: {
    metaTitle: 'Politique de confidentialité',
    description:
      'Comment OpsCanopy traite vos données : chaque outil s’exécute dans votre navigateur. Rien de ce que vous collez n’est téléversé, journalisé ou partagé.',
    eyebrow: 'Confidentialité',
    heading: 'Vos données ne quittent jamais votre appareil.',
    lead: 'OpsCanopy est conçu pour la confidentialité avant tout. Chaque outil s’exécute entièrement dans votre navigateur — il n’y a aucun serveur pour recevoir vos données, aucun compte à créer et rien à téléverser. Cette politique explique précisément ce que cela signifie.',
    updated: UPDATED_PRIVACY,
    sections: [
      {
        heading: 'En résumé',
        body: [
          'Le texte, les fichiers et la configuration que vous collez dans n’importe quel outil OpsCanopy sont traités localement, à l’intérieur de votre propre onglet de navigateur. Ils ne nous sont jamais envoyés ni transmis à un tiers.',
          'Pour vous éviter de la ressaisir, la plupart des outils mémorisent votre dernière saisie sur votre propre appareil, dans le stockage local de votre navigateur : elle reste sur votre machine, et effacer les données du site la supprime. Les outils dont la saisie est habituellement un secret ne mémorisent rien, et sur tous les autres, une valeur qui ressemble à un identifiant est refusée avant d’être écrite. La liste complète de ce qui est stocké figure ci-dessous.',
          'Nous ne gérons pas de comptes utilisateurs, nous n’exigeons aucune inscription et nous ne disposons d’aucune base de données de votre activité.',
        ],
      },
      {
        heading: 'Ce que nous traitons dans votre navigateur',
        body: [
          'Chaque outil est un petit programme qui s’exécute sous forme de JavaScript côté client (ou de WebAssembly). Lorsque vous collez une ligne de log, une règle d’alerte, une liste CIDR ou toute autre donnée, le calcul a lieu sur votre machine. Les résultats que vous voyez sont produits localement et disparaissent de la mémoire dès que vous quittez la page.',
          'Comme le travail est local, les outils continuent également de fonctionner hors ligne une fois la page chargée.',
        ],
      },
      {
        heading: 'Ce que nous ne collectons pas',
        body: [
          'Nous ne collectons pas le contenu de vos entrées ou de vos sorties. Nous n’utilisons pas de cookies publicitaires, de traceurs intersites ni d’empreinte numérique. Nous ne vendons, ne louons ni ne partageons aucune donnée personnelle, car nous ne la recueillons pas en premier lieu. Notre seule mesure d’audience est l’outil d’analyse décrit ci-dessous : sans cookies par défaut dans l’UE, au Royaume-Uni et en Suisse, et un unique cookie interne ailleurs, sauf si vous le désactivez.',
          'Toute préférence que le site mémorise — comme votre thème clair/sombre ou votre langue — est stockée dans le stockage local de votre navigateur, sur votre appareil, et ne nous est jamais transmise.',
        ],
      },
      {
        heading: 'Ce que le site stocke sur votre appareil',
        body: [
          'Tout ce qu’OpsCanopy mémorise est conservé dans le stockage local de votre navigateur, sur votre appareil, sous une poignée de clés nommées que vous pouvez consulter et supprimer à tout moment. Rien de tout cela ne nous est jamais transmis. Aujourd’hui, ces clés sont :',
          'theme — votre choix de thème clair ou sombre.',
          'oc-analytics-consent — votre choix de consentement à la mesure d’audience via l’interrupteur de cette page.',
          'oc-m90-v1 — votre progression Mission 90 Days DevOps : les jours et missions que vous avez marqués comme terminés dans ce navigateur.',
          'oc-m90-backup-meta — la date de votre dernière sauvegarde de cette progression (et si vous avez ignoré le rappel de sauvegarde), afin que le hub Mission 90 sache quand un rappel est pertinent.',
          'opscanopy:tools:sort — votre dernier ordre de tri du catalogue d’outils.',
          'oc-roadmap-… (une clé par roadmap d’apprentissage) — les sujets que vous avez cochés sur cette roadmap.',
          'oc-guide-…-pos (une clé par guide) — votre dernière position de lecture dans ce guide.',
          'oc-tools-v1 — les outils que vous avez épinglés et les derniers que vous avez utilisés, afin que les sections « Reprenez où vous en étiez » et « Vos outils » puissent les afficher.',
          'oc-cron-tz — le fuseau horaire que vous avez choisi dans le testeur d’expressions cron.',
          'oc-tests-v1 — votre progression dans les tests d’entraînement : pour chaque test, votre meilleur score, le nombre de tentatives et la date de la dernière.',
          'oc-last-v1 — la dernière saisie effectuée dans un outil, restaurée automatiquement la prochaine fois que vous ouvrez ce même outil. Jamais utilisé pour les cinq outils dont la saisie est habituellement un secret — Décodeur JWT, Générateur de hash, Encodeur/décodeur Base64, le Vérificateur Env Example et le Décodeur de certificats. Sur tous les autres outils, une valeur qui ressemble à un identifiant — un bloc de clé privée, un jeton d’API, un JWT ou un mot de passe dans une URL — est refusée avant d’être écrite : un secret collé à un endroit inattendu n’est donc pas conservé non plus. Le convertisseur Docker Run to Compose n’enregistre rien non plus lorsqu’il avertit qu’un lien contiendrait un secret, et il supprime alors la commande qu’il avait gardée auparavant.',
          'oc-snap-v1 — les instantanés que vous avez explicitement choisi de conserver via le bouton « Enregistrer un instantané », pour retrouver cette saisie exacte plus tard. Disponible sur chaque outil, y compris les cinq ci-dessus, puisqu\'en enregistrer un est votre propre action délibérée. L’outil Base64 n’enregistre pas un Secret Kubernetes entier, et le convertisseur Docker Run to Compose n’enregistre pas une commande tant qu’il affiche sa note sur un secret.',
          'oc-handoff-v1 — un transfert unique lorsque vous suivez un lien comme « Décoder en tant que JWT » entre deux outils. Il ne vit que dans cet onglet (sessionStorage, pas localStorage) et est supprimé dès que l\'outil de destination le lit — jamais transporté dans l\'URL de la page, donc jamais présent dans votre historique de navigation.',
          'Les pages et les fichiers que vous ouvrez sont aussi gardés en copie dans le cache de votre navigateur, pour s’ouvrir sans connexion. Une page est enregistrée sous sa simple adresse, sans votre saisie ni vos mots de recherche.',
          'Effacer les données de sites de votre navigateur supprime tout cela. La progression Mission 90 peut survivre à un effacement grâce au fichier ou au code de sauvegarde du hub Mission 90.',
        ],
      },
      {
        heading: 'Hébergement et journaux serveur',
        body: [
          'OpsCanopy est servi sous forme de fichiers statiques par un hébergeur et un réseau de diffusion de contenu. Comme la quasi-totalité des hébergeurs web, ces fournisseurs peuvent conserver de courts journaux de requêtes standard (par exemple une adresse IP et l’user-agent du navigateur) afin de diffuser les pages, de limiter les abus et de maintenir la sécurité du service. Ces journaux sont opérationnels et ne servent pas à vous profiler.',
        ],
      },
      {
        heading: 'Mesure d’audience',
        body: [
          'Nous utilisons Google Analytics 4 pour comprendre quels outils et guides sont réellement utiles : pages vues et une poignée d’événements produit anonymes (par exemple « un résultat a été copié sur cette page » ou « un jour de Mission 90 a été marqué comme terminé »). Ces événements ne contiennent que le chemin de la page — jamais ce que vous saisissez ou collez dans un outil. Notre hébergeur injecte également Cloudflare Web Analytics en périphérie ; il compte les mêmes pages vues sans cookie ni empreinte d’appareil.',
          'Les cookies d’analyse nécessitent votre consentement préalable dans l’Espace économique européen, au Royaume-Uni et en Suisse : si vous nous visitez depuis ces régions, la mesure d’audience fonctionne par défaut en mode sans cookies (« consentement refusé ») — aucun cookie d’analyse n’est déposé et aucun identifiant persistant n’est stocké sur votre appareil, sauf si vous l’acceptez explicitement via l’interrupteur ci-dessous. Partout ailleurs, un cookie d’analyse interne (_ga) est déposé par défaut afin de compter les visites et de voir quels outils sont utilisés ; le même interrupteur le désactive. Votre région est déduite de votre connexion réseau et n’est pas conservée. Vous pouvez changer d’avis à tout moment sur cette page, et le site fonctionne exactement de la même façon dans les deux cas.',
        ],
      },
      {
        heading: 'Services tiers',
        body: [
          'En dehors des deux scripts de mesure d’audience décrits ci-dessus, nous limitons les dépendances externes au strict minimum — les polices sont auto-hébergées et les pages ne chargent aucun autre code tiers. Nous n’intégrons aucun réseau publicitaire ni pixel de suivi des réseaux sociaux.',
        ],
      },
      {
        heading: 'Modifications de cette politique',
        body: [
          'Si cette politique change, nous mettrons à jour la date affichée en haut de cette page. La poursuite de l’utilisation des outils après une mise à jour signifie que vous acceptez la politique révisée.',
        ],
      },
      {
        heading: 'Questions',
        body: [
          'Les questions relatives à la confidentialité sont les bienvenues. Les issues GitHub étant publiques, écrivez-nous à hello@opscanopy.com au lieu d’ouvrir une issue. Les signalements de sécurité vont à la même adresse — voir la page Sécurité.',
        ],
      },
    ],
  },

  about: {
    metaTitle: 'À propos d’OpsCanopy',
    description:
      'OpsCanopy est une canopée grandissante d’outils gratuits, privés et basés sur le navigateur pour les ingénieurs plateforme et DevOps, sans aucun serveur.',
    eyebrow: 'À propos',
    heading: 'Qui construit OpsCanopy, et pourquoi tout s’exécute en local.',
    lead: 'OpsCanopy est un ensemble d’outils DevOps gratuits et basés sur le navigateur — avec un parcours d’apprentissage de 90 jours et des examens blancs de certification — construit par des ingénieurs qui voulaient un endroit privé pour les petites tâches. Chaque outil résout un problème concret et s’exécute à 100 % côté client, de sorte que ce que vous collez ne quitte jamais votre appareil.',
    updated: '2026-10-04',
    sections: [
      {
        heading: 'Qui le construit',
        body: [
          'OpsCanopy est construit et maintenu par Pushkar Kumar et Asif Khan — des ingénieurs lassés de coller des configurations sensibles dans des outils web quelconques, qui ont décidé de construire à la place des alternatives rapides, privées et côté client.',
          "Pushkar Kumar — développeur logiciel et ingénieur DevOps passionné par le DevOps. Il a voulu créer une ressource gratuite pour les nouveaux développeurs et ingénieurs DevOps qui apprennent ce métier, afin que le DevOps puisse être facilement guidé et appris — car à ses débuts, une telle ressource gratuite n'existait pas.",
          'Le développement se fait de manière ouverte sur GitHub : vous pouvez ainsi auditer exactement le comportement de chaque outil, signaler un bug ou suggérer le prochain utilitaire à ajouter.',
        ],
      },
      {
        heading: 'Pourquoi il existe',
        body: [
          'Les ingénieurs recourent à des outils rapides des dizaines de fois par jour : valider un fichier de workflow, décoder un token, tester une regex sur des lignes de log, calculer un sous-réseau, convertir un fichier de suppression. Trop de ces outils vous demandent de coller des données internes sensibles dans un site web qui les téléverse discrètement vers un serveur.',
          'OpsCanopy adopte l’approche inverse. Les outils sont rapides, gratuits et privés par construction — rien de ce que vous collez n’est jamais transmis, car il n’y a nulle part où cela puisse aller.',
          'Cela inclut les assistants IA : une fenêtre de chat est aussi un tiers, et tout ce que vous y collez est conservé sur les serveurs d’un tiers. Un outil qui calcule localement ne vous met jamais dans cette situation.',
        ],
      },
      {
        heading: 'Principes',
        body: [
          'Exclusivement local, par construction. Aucun serveur ne peut recevoir vos données — ici, la confidentialité est une question d’architecture, pas une promesse dans une politique.',
          'Déterministe, pas plausible. Les outils calculent leurs résultats avec de vrais parseurs et une arithmétique exacte au lieu de prédire du texte à l’air vraisemblable.',
          'Gratuit pour toujours, sans compte. Ni paywall, ni inscription, ni collecte d’e-mails — ouvrez un outil et utilisez-le.',
          'Open source, pour que vous puissiez l’auditer. Le code complet est public sur GitHub, et vous pouvez lire exactement ce que chaque outil calcule.',
        ],
      },
      {
        heading: 'Comment ça fonctionne',
        body: [
          'L’ensemble du site est statique. Chaque outil est un programme autonome qui s’exécute dans votre navigateur à l’aide de JavaScript et, lorsque c’est utile, de WebAssembly. Il n’y a aucun backend, aucune API et aucun système de compte. Une fois une page chargée, la plupart des outils continuent de fonctionner même sans connexion réseau.',
        ],
      },
      {
        heading: 'Comment c’est conçu et testé',
        body: [
          'Les moteurs sont du TypeScript pur. Partout où la justesse a une autorité de référence, les tests y sont arrimés — comportement des sous-réseaux /31 selon la RFC 3021, vecteurs de test de hachage du NIST et corpus de conformité versionné pour le testeur d’expressions GitHub Actions.',
          'Les moteurs reçoivent du texte et renvoient des résultats — aucun appel réseau, rien de caché —, de sorte que chaque comportement revendiqué par un outil est reproductible dans un test.',
        ],
      },
      {
        heading: 'À qui il s’adresse',
        body: [
          'Il est conçu pour les ingénieurs plateforme, les SRE, les praticiens DevOps et toute personne qui vit au plus près de l’infrastructure — mais les outils sont utiles à tout développeur qui veut une réponse rapide et privée sans rien installer.',
        ],
      },
    ],
    links: [
      { label: 'OpsCanopy sur GitHub', href: 'https://github.com/opscanopy/opscanopy.com', external: true },
      { label: 'Signaler un problème', href: 'https://github.com/opscanopy/opscanopy.com/issues', external: true },
    ],
  },

  security: {
    metaTitle: 'Sécurité',
    description:
      'OpsCanopy garde sur votre machine ce que vous collez : aucun backend, une CSP fondée sur des hachages et une voie publiée pour signaler une vulnérabilité.',
    eyebrow: 'Sécurité',
    heading: 'Ce qui protège ce que vous collez.',
    lead: 'Chaque outil ici s’exécute dans votre propre navigateur. Cette page explique ce que cela vous apporte réellement, ce que cela n’apporte pas, et comment le vérifier vous-même plutôt que de nous croire.',
    updated: UPDATED_PRIVACY,
    sections: [
      {
        heading: 'L’architecture EST la garantie',
        body: [
          'OpsCanopy est un site statique. Aucun serveur ne reçoit vos données, il n’y a ni base de données ni compte — « nous ne journalisons pas ce que vous collez » n’est donc pas une politique que nous pourrions changer discrètement, c’est une chose que nous n’avons aucun moyen de faire.',
          'C’est imposé au niveau de la plateforme, pas seulement promis. La Content-Security-Policy fixe `connect-src` à cette origine plus deux destinations de mesure d’audience — Google Analytics et Cloudflare Web Analytics — et rien d’autre : la page n’a donc pas le droit d’envoyer de données ailleurs que là où nous l’avons listé. `frame-ancestors` vaut `none`, si bien qu’aucun autre site ne peut intégrer un outil et le lire. Les polices sont hébergées par nous ; il n’y a aucun CDN à appeler.',
          'Vous pouvez l’observer. Ouvrez les outils de développement de votre navigateur, allez dans l’onglet réseau, collez quelque chose dans un outil et appuyez sur le bouton. Les seules requêtes tierces sont le script Google Analytics et la balise Cloudflare Web Analytics injectée par notre hébergeur — et toutes deux ne transportent que le chemin de la page. Nous l’avons vérifié spécifiquement : une valeur d’outil écrite dans le fragment d’URL n’atteint pas la mesure d’audience, car les fragments ne sont jamais envoyés dans une requête.',
        ],
      },
      {
        heading: 'Un script injecté ne peut pas s’exécuter ici',
        body: [
          'Chaque outil construit ses résultats en HTML puis les injecte — exactement la forme qui devient une faille de cross-site scripting quand elle tourne mal. Deux choses tiennent derrière.',
          'D’abord, toute valeur qui atteint la page passe par une seule fonction d’échappement — aucun outil n’en est dispensé. Ensuite, le `script-src` de la CSP ne contient pas `unsafe-inline` : il énumère une empreinte SHA-256 pour chaque script produit par la compilation, de sorte qu’un script que la compilation n’a pas produit ne s’exécute tout simplement pas, même si quelqu’un parvenait à l’écrire dans la page. `object-src` vaut `none` et `base-uri` est verrouillé sur cette origine, ce qui ferme les deux contournements habituels d’une politique de scripts.',
        ],
      },
      {
        heading: 'Ce que nous stockons sur votre appareil — et ce que nous refusons',
        body: [
          'Pour vous éviter de la ressaisir, la plupart des outils mémorisent votre dernière saisie dans le stockage local de votre navigateur. Elle ne quitte jamais votre machine, chaque clé est documentée nommément sur la page de confidentialité, et un bouton y efface l’ensemble.',
          'Les outils dont la saisie est habituellement un secret — décodeur JWT, générateur de hash, encodeur Base64, vérificateur .env et décodeur de certificats — ne stockent absolument rien. Sur tous les autres, une valeur qui ressemble à un identifiant (un bloc de clé privée, un jeton d’API, un JWT, un mot de passe dans une URL) est refusée avant d’être écrite : un secret collé à un endroit inattendu n’est donc pas conservé non plus.',
        ],
      },
      {
        heading: 'Ce contre quoi cela ne vous protège PAS',
        body: [
          'Une extension de navigateur autorisée à lire les pages peut lire ce que vous collez ici, exactement comme sur n’importe quel site. De même pour quiconque a accès à votre machine déverrouillée, ou pour un logiciel malveillant installé dessus. S’exécuter dans votre navigateur nous retire du tableau ; cela ne retire pas tout le reste qui s’y trouve déjà.',
          'Rien ici ne se porte garant de ce que vous collez. Un certificat que cet outil déclare valide peut rester un certificat auquel vous ne devriez pas faire confiance, et un workflow que cet outil signale comme propre peut rester faux d’une manière qu’il ne vérifie pas — de nombreuses pages d’outils listent ce qu’elles ne regardent délibérément pas.',
          'Et méfiez-vous de l’habitude plus que du site : si coller des secrets dans une page web devient une routine, le risque se trouve dans la page suivante où vous le ferez.',
        ],
      },
      {
        heading: 'Signaler quelque chose',
        body: [
          'Écrivez à hello@opscanopy.com. Indiquez la page, la saisie et ce que vous avez constaté. Vous aurez une réponse en quelques jours, et une mention dans le changelog lorsqu’un correctif est livré, sauf si vous préférez ne pas être nommé.',
          'Le signalement le plus précieux est tout ce qui fait sortir de la page une donnée collée, ou qui fait exécuter au site un script qu’il n’a pas livré. La politique complète — périmètre, délais, ce qui est hors périmètre — figure dans SECURITY.md dans le dépôt, et de façon lisible par une machine sur /.well-known/security.txt.',
        ],
      },
      {
        heading: 'Vérifiez par vous-même',
        body: [
          'Le site est sous licence MIT et l’intégralité du dépôt est publique, y compris les moteurs des outils et leurs tests. Si une affirmation de cette page compte pour vous, le code qui la sous-tend est lisible — et les en-têtes de sécurité tiennent dans un seul fichier que vous pouvez inspecter dans l’onglet réseau de votre navigateur.',
        ],
      },
    ],
    links: [
      { label: 'Politique de confidentialité', href: '/fr/privacy/' },
      {
        label: 'SECURITY.md sur GitHub',
        href: 'https://github.com/opscanopy/opscanopy.com/blob/main/SECURITY.md',
        external: true,
      },
      { label: 'security.txt', href: '/.well-known/security.txt' },
    ],
  },

  terms: {
    metaTitle: 'Conditions générales',
    description:
      'Les conditions en langage clair pour utiliser OpsCanopy — outils DevOps gratuits, basés sur le navigateur, fournis en l’état, sans garantie ni responsabilité.',
    eyebrow: 'Conditions',
    heading: 'Conditions générales.',
    lead: 'Ces conditions régissent votre utilisation d’OpsCanopy et de ses outils. Elles sont rédigées en langage clair et sont volontairement courtes. En utilisant le site, vous les acceptez.',
    updated: UPDATED,
    sections: [
      {
        heading: 'Acceptation de ces conditions',
        body: [
          'En accédant à OpsCanopy ou en l’utilisant, vous acceptez d’être lié par ces conditions. Si vous n’êtes pas d’accord, veuillez ne pas utiliser le site.',
        ],
      },
      {
        heading: 'Utilisation des outils',
        body: [
          'OpsCanopy fournit des utilitaires gratuits pour votre propre usage licite. Vous pouvez utiliser les outils à des fins personnelles et commerciales. Vous vous engagez à ne pas faire un usage abusif du site — par exemple en tentant de le perturber, de le surcharger ou de l’utiliser pour enfreindre la loi.',
          'Comme chaque outil s’exécute dans votre navigateur, vous êtes responsable des données que vous fournissez et de la vérification des résultats avant de vous y fier.',
        ],
      },
      {
        heading: 'Absence de garantie',
        body: [
          'Les outils sont fournis « en l’état » et « selon disponibilité », sans garantie d’aucune sorte, expresse ou implicite. Nous ne garantissons pas que les outils seront exacts, exempts d’erreurs, ininterrompus ou adaptés à un usage particulier. Vérifiez toujours les modifications critiques — y compris les résultats relatifs au réseau, à la sécurité, à la planification et à la configuration — par rapport à vos propres sources de référence avant de les appliquer.',
        ],
      },
      {
        heading: 'Limitation de responsabilité',
        body: [
          'Dans toute la mesure permise par la loi, OpsCanopy et ses contributeurs ne sauraient être tenus responsables de tout dommage direct, indirect, accessoire ou consécutif résultant de votre utilisation, ou de votre incapacité à utiliser, le site ou ses outils — y compris toute décision prise sur la base de leurs résultats.',
        ],
      },
      {
        heading: 'Marques déposées',
        body: [
          'Les noms de produits et de sociétés référencés par les outils — notamment Grafana, Loki, Prometheus, Kubernetes, GitHub Actions et d’autres — sont les marques déposées de leurs propriétaires respectifs. OpsCanopy n’est ni affilié à eux ni approuvé par eux. Loki et Grafana sont des marques déposées de Raintank, Inc.',
        ],
      },
      {
        heading: 'Modifications de ces conditions',
        body: [
          'Nous pouvons mettre à jour ces conditions de temps à autre. Lorsque nous le faisons, nous révisons la date en haut de cette page. La poursuite de votre utilisation du site après une modification signifie que vous acceptez les conditions mises à jour.',
        ],
      },
      {
        heading: 'Contact',
        body: [
          'Si vous avez des questions sur ces conditions, joignez-nous via les canaux indiqués sur la page Contact.',
        ],
      },
    ],
    links: [{ label: 'Contact', href: '/fr/contact/' }],
  },

  contact: {
    metaTitle: 'Contact',
    description:
      'Contactez OpsCanopy. Signalez un bug, demandez un outil ou posez une question via notre organisation GitHub publique.',
    eyebrow: 'Contact',
    heading: 'Contactez-nous.',
    lead: 'OpsCanopy est construit et maintenu de manière ouverte. Le moyen le plus rapide de signaler un bug, de demander une fonctionnalité ou de poser une question est notre organisation GitHub publique.',
    sections: [
      {
        heading: 'Bugs et demandes de fonctionnalités',
        body: [
          'Vous avez trouvé un dysfonctionnement, ou vous avez une idée d’outil que vous aimeriez voir exister ? Ouvrez une issue sur GitHub. Des rapports clairs et reproductibles — ce que vous avez collé, ce que vous attendiez et ce qui s’est passé — nous aident à corriger les choses rapidement.',
        ],
      },
      {
        heading: 'Questions générales',
        body: [
          'GitHub est public : c’est donc le bon endroit uniquement pour les bugs et les demandes de fonctionnalités. Pour les questions de confidentialité ou de sécurité, ou pour tout sujet personnel, écrivez plutôt à hello@opscanopy.com — les signalements de sécurité sont décrits sur la page Sécurité. Nous lisons tout, même si une réponse prend parfois un peu de temps.',
        ],
      },
    ],
    links: [
      { label: 'Écrire à hello@opscanopy.com', href: 'mailto:hello@opscanopy.com' },
      {
        label: 'Signaler un problème',
        href: 'https://github.com/opscanopy/opscanopy.com/issues/new',
        external: true,
      },
      { label: 'OpsCanopy sur GitHub', href: 'https://github.com/opscanopy', external: true },
      { label: '@opscanopy sur X', href: 'https://twitter.com/opscanopy', external: true },
    ],
  },
};

export default fr;
