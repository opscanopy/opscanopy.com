import type { PagesContent } from './en';

const UPDATED = '2026-08-03';
/** Privacy and security pages, revised separately from the terms. */
const UPDATED_PRIVACY = '2027-01-02';

const es: Partial<PagesContent> = {
  ui: {
    updatedLabel: 'Última actualización',
    consent: {
      label: 'Permitir cookies de analítica',
      on: 'Las cookies de analítica están activadas. Desmarca la casilla para pasar al modo sin cookies.',
      off: 'Actualmente sin cookies: no se establece ninguna cookie de analítica salvo que actives esta opción.',
    },
    purge: {
      heading: 'Borrar lo que recordaron las herramientas',
      description:
        'Elimina de este navegador las entradas recordadas que se listan arriba (oc-last-v1, oc-snap-v1, oc-handoff-v1). Se conservan tu tema, tu idioma, tu decisión sobre la analítica y tu progreso de Mission 90.',
      button: 'Borrar entradas recordadas',
      empty: 'No hay nada guardado: ninguna herramienta ha recordado nada en este navegador.',
      done: 'Borrado. Ahora no hay nada guardado en este navegador.',
    },
  },

  privacy: {
    metaTitle: 'Política de privacidad',
    description:
      'Cómo gestiona OpsCanopy tus datos: cada herramienta se ejecuta por completo en tu navegador. Nada de lo que pegas se sube, se registra ni se comparte.',
    eyebrow: 'Privacidad',
    heading: 'Tus datos nunca salen de tu dispositivo.',
    lead: 'OpsCanopy está diseñado con la privacidad por delante. Cada herramienta se ejecuta por completo en tu navegador: no hay servidor que reciba tu entrada, no hay cuenta que crear y no hay nada que subir. Esta política explica exactamente qué significa eso.',
    updated: UPDATED_PRIVACY,
    sections: [
      {
        heading: 'La versión corta',
        body: [
          'El texto, los archivos y la configuración que pegas en cualquier herramienta de OpsCanopy se procesan localmente, dentro de tu propia pestaña del navegador. Nunca se nos envían a nosotros ni a terceros.',
          'Para que no tengas que volver a escribirla, la mayoría de las herramientas recuerdan tu última entrada en tu propio dispositivo, en el almacenamiento local de tu navegador: se queda en tu máquina y borrar los datos del sitio la elimina. Las herramientas cuya entrada suele ser un secreto no recuerdan nada, y en todas las demás se rechaza cualquier valor que parezca una credencial antes de escribirlo. Más abajo está la lista completa de lo que se almacena.',
          'No gestionamos cuentas de usuario, no exigimos registro y no tenemos ninguna base de datos de tu actividad.',
        ],
      },
      {
        heading: 'Qué procesamos en tu navegador',
        body: [
          'Cada herramienta es un pequeño programa que se ejecuta como JavaScript del lado del cliente (o WebAssembly). Cuando pegas una línea de log, una regla de alerta, una lista CIDR o cualquier otra entrada, el cálculo ocurre en tu máquina. Los resultados que ves se producen localmente y desaparecen de la memoria cuando navegas a otra parte.',
          'Dado que el trabajo es local, las herramientas también siguen funcionando sin conexión una vez que se ha cargado la página.',
        ],
      },
      {
        heading: 'Qué no recopilamos',
        body: [
          'No recopilamos el contenido de tus entradas ni de tus salidas. No usamos cookies publicitarias, rastreadores entre sitios ni fingerprinting. No vendemos, alquilamos ni compartimos datos personales, porque, para empezar, no los recopilamos. Nuestra única medición es la analítica que se describe más abajo: sin cookies por defecto en la UE, el Reino Unido y Suiza, y una única cookie propia en el resto del mundo, salvo que la desactives.',
          'Cualquier preferencia que el sitio recuerde —como tu tema claro/oscuro o tu idioma— se guarda en el almacenamiento local de tu navegador, en tu dispositivo, y nunca se nos transmite.',
        ],
      },
      {
        heading: 'Qué guarda el sitio en tu dispositivo',
        body: [
          'Todo lo que OpsCanopy recuerda se guarda en el almacenamiento local de tu navegador, en tu dispositivo, bajo un puñado de claves con nombre que puedes inspeccionar y eliminar en cualquier momento. Nada de esto se nos transmite. Hoy esas claves son:',
          'theme — tu elección de tema claro u oscuro.',
          'oc-analytics-consent — tu decisión sobre la analítica, establecida con el interruptor de esta página.',
          'oc-m90-v1 — tu progreso de Mission 90 Days DevOps: qué días y misiones has marcado como completados en este navegador.',
          'oc-m90-backup-meta — cuándo hiciste la última copia de seguridad de ese progreso (y si descartaste el recordatorio de copia de seguridad), para que el hub de Mission 90 sepa cuándo vale la pena mostrar un recordatorio.',
          'opscanopy:tools:sort — cómo ordenaste por última vez el catálogo de herramientas.',
          'oc-roadmap-… (una clave por cada hoja de ruta de aprendizaje) — qué temas has marcado en esa hoja de ruta.',
          'oc-guide-…-pos (una clave por cada guía) — tu última posición de lectura en esa guía.',
          'oc-tools-v1 — las herramientas que has fijado y las últimas que has usado, para que los apartados «Continúa donde lo dejaste» y «Tus herramientas» puedan mostrarlas.',
          'oc-cron-tz — la zona horaria que elegiste en el probador de expresiones cron.',
          'oc-tests-v1 — tu progreso en los exámenes de práctica: de cada examen, tu mejor resultado, el número de intentos y la fecha del último.',
          'oc-last-v1 — la última entrada que escribiste en una herramienta, restaurada automáticamente la próxima vez que abras esa misma herramienta. Nunca en las cinco herramientas cuya entrada suele ser un secreto — el Decodificador de JWT, el Generador de Hash, el Codificador/Decodificador Base64, el Verificador de Env Example y el Decodificador de Certificados. En todas las demás, un valor que parezca una credencial — un bloque de clave privada, un token de API, un JWT o una contraseña dentro de una URL — se rechaza antes de escribirlo, así que un secreto pegado donde no esperabas tampoco se guarda. El conversor Docker Run to Compose tampoco guarda nada cuando avisa de que un enlace contendría un secreto, y entonces elimina el comando que había guardado antes.',
          'oc-snap-v1 — instantáneas que decidiste guardar explícitamente con el botón «Guardar instantánea», para volver a esa entrada exacta más tarde. Disponible en todas las herramientas, incluidas las cinco anteriores, ya que guardar una es una acción deliberada tuya. La herramienta Base64 no guarda un Secret completo de Kubernetes, y el conversor Docker Run to Compose no guarda un comando mientras muestra su nota sobre un secreto.',
          'oc-handoff-v1 — un traspaso único cuando sigues un enlace tipo «Decodificar como JWT» entre dos herramientas. Vive solo en esta pestaña (sessionStorage, no localStorage) y se elimina en cuanto la herramienta de destino lo lee — nunca se lleva en la URL de la página, así que nunca queda en tu historial de navegación.',
          'Las páginas y los archivos que abres también se guardan como copias en la caché de tu navegador, para que se abran sin conexión. Cada página se guarda con su dirección simple, sin lo que escribiste ni tus palabras de búsqueda.',
          'Borrar los datos del sitio en tu navegador elimina todo esto. El progreso de Mission 90 puede sobrevivir a un borrado mediante el archivo o código de copia de seguridad del hub de Mission 90.',
        ],
      },
      {
        heading: 'Alojamiento y registros del servidor',
        body: [
          'OpsCanopy se sirve como archivos estáticos desde un proveedor de alojamiento y una red de distribución de contenidos. Como prácticamente todos los proveedores de alojamiento web, estos pueden conservar registros de solicitudes estándar y de corta duración (por ejemplo, una dirección IP y el user-agent del navegador) para entregar las páginas, mitigar el abuso y mantener el servicio seguro. Estos registros son operativos y no se usan para perfilarte.',
        ],
      },
      {
        heading: 'Analítica',
        body: [
          'Usamos Google Analytics 4 para entender qué herramientas y guías resultan realmente útiles: páginas vistas y un puñado de eventos de producto anónimos (por ejemplo, «se copió un resultado en esta página» o «se marcó como completado un día de Mission 90»). Estos eventos solo incluyen la ruta de la página; nunca contienen nada de lo que escribes o pegas en una herramienta. Nuestro proveedor de hosting también inyecta Cloudflare Web Analytics en el edge, que cuenta las mismas páginas vistas sin cookies ni huella del dispositivo.',
          'Las cookies de analítica requieren tu consentimiento previo en el Espacio Económico Europeo, el Reino Unido y Suiza, así que si nos visitas desde allí la analítica funciona por defecto en modo sin cookies («consentimiento denegado»): no se establece ninguna cookie de analítica ni se guarda ningún identificador persistente en tu dispositivo, salvo que actives expresamente el interruptor de abajo. En el resto del mundo se establece por defecto una cookie de analítica propia (_ga) para contar visitas y ver qué herramientas se usan, y el mismo interruptor la desactiva. Tu región se deduce de tu conexión de red y no se almacena. Puedes cambiar tu elección en cualquier momento en esta página, y el sitio funciona exactamente igual en ambos casos.',
        ],
      },
      {
        heading: 'Servicios de terceros',
        body: [
          'Más allá de los dos scripts de analítica descritos arriba, mantenemos las dependencias externas al mínimo: las fuentes se alojan en nuestro propio sitio y las páginas no cargan ningún otro código de terceros. No incorporamos redes publicitarias ni píxeles de rastreo de redes sociales.',
        ],
      },
      {
        heading: 'Cambios en esta política',
        body: [
          'Si esta política cambia, actualizaremos la fecha que se muestra en la parte superior de esta página. El uso continuado de las herramientas después de una actualización significa que aceptas la política revisada.',
        ],
      },
      {
        heading: 'Preguntas',
        body: [
          'Las preguntas sobre privacidad son bienvenidas. Como los issues de GitHub son públicos, escríbenos a hello@opscanopy.com en lugar de abrir un issue. Los reportes de seguridad van a la misma dirección; consulta la página de Seguridad.',
        ],
      },
    ],
  },

  about: {
    metaTitle: 'Acerca de OpsCanopy',
    description:
      'OpsCanopy es un dosel creciente de herramientas gratuitas y privadas en el navegador para ingenieros de plataforma y DevOps: validadores, testers y linters.',
    eyebrow: 'Acerca de',
    heading: 'Quién construye OpsCanopy y por qué todo se ejecuta en local.',
    lead: 'OpsCanopy es un conjunto de herramientas DevOps gratuitas y basadas en el navegador — junto con una ruta de aprendizaje de 90 días y exámenes de práctica para certificaciones — construido por ingenieros que querían un lugar privado para las tareas pequeñas. Cada herramienta resuelve un problema real y se ejecuta 100 % del lado del cliente, así que lo que pegas nunca sale de tu dispositivo.',
    updated: '2026-10-04',
    sections: [
      {
        heading: 'Quién lo construye',
        body: [
          'OpsCanopy está construido y mantenido por Pushkar Kumar y Asif Khan — ingenieros que se cansaron de pegar configuraciones sensibles en herramientas web aleatorias y decidieron construir en su lugar alternativas rápidas, privadas y del lado del cliente.',
          'Pushkar Kumar — desarrollador de software e ingeniero DevOps interesado en DevOps. Se propuso crear un recurso gratuito para nuevos desarrolladores e ingenieros DevOps que aprenden este camino, para que DevOps se pueda guiar y aprender fácilmente — ya que cuando él empezó, no existía un recurso gratuito así.',
          'El desarrollo ocurre de forma abierta en GitHub, así que puedes auditar exactamente cómo se comporta cada herramienta, reportar un error o sugerir la próxima utilidad que añadir.',
        ],
      },
      {
        heading: 'Por qué existe',
        body: [
          'Los ingenieros recurren a herramientas rápidas decenas de veces al día: validar un archivo de workflow, decodificar un token, probar una regex contra líneas de log, calcular una subred, convertir un archivo de supresión. Demasiadas de esas herramientas te piden pegar datos internos sensibles en un sitio web que silenciosamente los sube a un servidor.',
          'OpsCanopy adopta el enfoque opuesto. Las herramientas son rápidas, gratuitas y privadas por diseño: nada de lo que pegas se transmite jamás, porque no hay ningún lugar al que pueda ir.',
          'Eso incluye a los asistentes de IA: una ventana de chat también es un tercero, y cualquier cosa que pegues en ella queda retenida en los servidores de un tercero. Una herramienta que calcula localmente nunca te pone en esa situación.',
        ],
      },
      {
        heading: 'Principios',
        body: [
          'Solo local por diseño. No hay ningún servidor que pueda recibir tu entrada: aquí la privacidad es arquitectura, no la promesa de una política.',
          'Determinista, no plausible. Las herramientas calculan su salida con analizadores reales y aritmética exacta en lugar de predecir texto de aspecto verosímil.',
          'Gratis para siempre, sin cuentas. Sin muro de pago, sin registro, sin captura de correo: abre una herramienta y úsala.',
          'Código abierto, para que puedas auditarlo. El código completo es público en GitHub, y puedes leer exactamente qué calcula cada herramienta.',
        ],
      },
      {
        heading: 'Cómo funciona',
        body: [
          'Todo el sitio es estático. Cada herramienta es un programa autónomo que se ejecuta en tu navegador usando JavaScript y, cuando resulta útil, WebAssembly. No hay backend, no hay API y no hay sistema de cuentas. Una vez que una página se ha cargado, la mayoría de las herramientas siguen funcionando incluso con la red desconectada.',
        ],
      },
      {
        heading: 'Cómo se construye y se prueba',
        body: [
          'Los motores son TypeScript puro. Allí donde la corrección tiene una autoridad a la que responder, las pruebas están ancladas a ella: el comportamiento de las subredes /31 del RFC 3021, los vectores de prueba de hash del NIST y un corpus de conformidad versionado para el probador de expresiones de GitHub Actions.',
          'Los motores reciben texto y devuelven resultados — sin llamadas de red, sin nada oculto —, así que el comportamiento que una herramienta afirma es reproducible en una prueba.',
        ],
      },
      {
        heading: 'Para quién es',
        body: [
          'Está hecho para ingenieros de plataforma, SRE, profesionales de DevOps y cualquiera que viva cerca de la infraestructura, pero las herramientas son útiles para cualquier desarrollador que quiera una respuesta rápida y privada sin instalar nada.',
        ],
      },
    ],
    links: [
      { label: 'OpsCanopy en GitHub', href: 'https://github.com/opscanopy/opscanopy.com', external: true },
      { label: 'Informar de un problema', href: 'https://github.com/opscanopy/opscanopy.com/issues', external: true },
    ],
  },

  security: {
    metaTitle: 'Seguridad',
    description:
      'Cómo OpsCanopy hace que lo que pegas se quede en tu máquina: sin backend, una CSP basada en hashes y una vía publicada para reportar vulnerabilidades.',
    eyebrow: 'Seguridad',
    heading: 'Qué protege lo que pegas.',
    lead: 'Todas las herramientas de aquí se ejecutan en tu propio navegador. Esta página explica qué te aporta eso realmente, qué no, y cómo comprobarlo tú mismo en lugar de creernos.',
    updated: UPDATED_PRIVACY,
    sections: [
      {
        heading: 'La arquitectura ES la garantía',
        body: [
          'OpsCanopy es un sitio estático. No hay servidor que reciba tu entrada, ni base de datos, ni cuenta — así que «no registramos lo que pegas» no es una política que pudiéramos cambiar en silencio, es algo para lo que no tenemos ningún mecanismo.',
          'Eso se aplica a nivel de plataforma, no solo se promete. La Content-Security-Policy fija `connect-src` en este origen más dos destinos de analítica — Google Analytics y Cloudflare Web Analytics — y nada más, así que la página no tiene permiso para enviar datos a ningún sitio que no hayamos listado. `frame-ancestors` es `none`, de modo que ningún otro sitio puede incrustar una herramienta y leerla. Las tipografías están alojadas por nosotros; no hay ningún CDN al que llamar.',
          'Puedes verlo. Abre las herramientas de desarrollo de tu navegador, ve a la pestaña de red, pega algo en cualquier herramienta y pulsa el botón. Las únicas peticiones de terceros son el script de Google Analytics y el beacon de Cloudflare Web Analytics que inyecta nuestro proveedor de hosting — y ambos llevan solo la ruta de la página. Lo comprobamos específicamente: un valor de herramienta escrito en el fragmento de la URL no llega a la analítica, porque los fragmentos nunca se envían en una petición.',
        ],
      },
      {
        heading: 'Aquí no puede ejecutarse script inyectado',
        body: [
          'Cada herramienta construye sus resultados como HTML y los inyecta, que es exactamente la forma que se convierte en cross-site scripting cuando algo sale mal. Detrás hay dos cosas.',
          'Primero, todo valor que llega a la página pasa por una única función de escapado — ninguna herramienta queda fuera. Segundo, el `script-src` de la CSP no contiene `unsafe-inline`: enumera un hash SHA-256 por cada script que produjo la compilación, así que un script que la compilación no produjo simplemente no se ejecuta, aunque alguien lograra escribirlo en la página. `object-src` es `none` y `base-uri` está fijado a este origen, lo que cierra las dos formas habituales de rodear una política de scripts.',
        ],
      },
      {
        heading: 'Qué guardamos en tu dispositivo — y qué nos negamos a guardar',
        body: [
          'Para que no tengas que volver a escribirla, la mayoría de las herramientas recuerdan tu última entrada en el almacenamiento local de tu navegador. Nunca sale de tu máquina, cada clave está documentada por su nombre en la página de privacidad, y allí hay un botón que borra todo.',
          'Las herramientas cuya entrada suele ser un secreto — el decodificador de JWT, el generador de hash, el codificador Base64, el verificador de .env y el decodificador de certificados — no guardan nada en absoluto. En todas las demás, un valor que parezca una credencial (un bloque de clave privada, un token de API, un JWT, una contraseña dentro de una URL) se rechaza antes de poder escribirse, así que un secreto pegado donde no esperabas tampoco se guarda.',
        ],
      },
      {
        heading: 'De qué NO te protege esto',
        body: [
          'Una extensión de navegador con permiso para leer páginas puede leer lo que pegas aquí, igual que en cualquier otro sitio. También puede hacerlo cualquiera con acceso a tu máquina desbloqueada, o el malware que haya en ella. Ejecutarse en tu navegador nos quita a nosotros de la ecuación; no quita todo lo demás que ya está ahí.',
          'Nada de aquí avala las cosas que pegas. Un certificado que esta herramienta considere válido puede seguir siendo un certificado en el que no deberías confiar, y un workflow que esta herramienta reporte como limpio puede seguir estando mal de formas que no comprueba — muchas páginas de herramientas listan lo que deliberadamente no miran.',
          'Y ten más cuidado con el hábito que con el sitio: si pegar secretos en una página web se vuelve rutina, el riesgo está en la siguiente página donde lo hagas.',
        ],
      },
      {
        heading: 'Reportar algo',
        body: [
          'Escribe a hello@opscanopy.com. Incluye la página, la entrada y qué viste. Tendrás respuesta en unos días, y crédito en el changelog cuando salga el arreglo, salvo que prefieras no aparecer.',
          'El reporte más valioso es cualquier cosa que saque de la página la entrada pegada, o que haga que el sitio ejecute script que no distribuyó. La política completa — alcance, plazos, qué queda fuera — está en SECURITY.md en el repositorio, y de forma legible por máquina en /.well-known/security.txt.',
        ],
      },
      {
        heading: 'Compruébalo tú mismo',
        body: [
          'El sitio tiene licencia MIT y todo el repositorio es público, incluidos los motores de las herramientas y sus tests. Si alguna afirmación de esta página te importa, el código que la respalda se puede leer — y las cabeceras de seguridad son un único archivo que puedes inspeccionar en la pestaña de red de tu navegador.',
        ],
      },
    ],
    links: [
      { label: 'Política de privacidad', href: '/es/privacy/' },
      {
        label: 'SECURITY.md en GitHub',
        href: 'https://github.com/opscanopy/opscanopy.com/blob/main/SECURITY.md',
        external: true,
      },
      { label: 'security.txt', href: '/.well-known/security.txt' },
    ],
  },

  terms: {
    metaTitle: 'Términos y condiciones',
    description:
      'Los términos en lenguaje claro para usar OpsCanopy: herramientas DevOps gratuitas en tu navegador, ofrecidas tal cual, sin garantía ni responsabilidad.',
    eyebrow: 'Términos',
    heading: 'Términos y condiciones.',
    lead: 'Estos términos rigen tu uso de OpsCanopy y sus herramientas. Están escritos en lenguaje claro y son intencionadamente breves. Al usar el sitio, los aceptas.',
    updated: UPDATED,
    sections: [
      {
        heading: 'Aceptación de estos términos',
        body: [
          'Al acceder a OpsCanopy o usarlo, aceptas quedar vinculado por estos términos. Si no estás de acuerdo, no uses el sitio.',
        ],
      },
      {
        heading: 'Uso de las herramientas',
        body: [
          'OpsCanopy ofrece utilidades gratuitas para tu propio uso lícito. Puedes usar las herramientas para trabajo personal y comercial. Aceptas no hacer un uso indebido del sitio, por ejemplo intentando interrumpirlo, sobrecargarlo o usarlo para infringir la ley.',
          'Dado que cada herramienta se ejecuta en tu navegador, eres responsable de la entrada que proporcionas y de revisar la salida antes de confiar en ella.',
        ],
      },
      {
        heading: 'Sin garantía',
        body: [
          'Las herramientas se proporcionan «tal cual» y «según disponibilidad», sin garantías de ningún tipo, ya sean expresas o implícitas. No garantizamos que las herramientas vayan a ser precisas, libres de errores, ininterrumpidas o aptas para un propósito particular. Verifica siempre los cambios críticos —incluida la salida de redes, seguridad, programación de tareas y configuración— contra tus propias fuentes autorizadas antes de aplicarlos.',
        ],
      },
      {
        heading: 'Limitación de responsabilidad',
        body: [
          'En la máxima medida permitida por la ley, OpsCanopy y sus colaboradores no se hacen responsables de ningún daño directo, indirecto, incidental o consecuente derivado de tu uso, o de la imposibilidad de uso, del sitio o sus herramientas, incluida cualquier decisión tomada con base en su salida.',
        ],
      },
      {
        heading: 'Marcas comerciales',
        body: [
          'Los nombres de productos y empresas a los que hacen referencia las herramientas —incluidos Grafana, Loki, Prometheus, Kubernetes, GitHub Actions y otros— son marcas comerciales de sus respectivos propietarios. OpsCanopy no está afiliado a ellos ni cuenta con su respaldo. Loki y Grafana son marcas comerciales de Raintank, Inc.',
        ],
      },
      {
        heading: 'Cambios en estos términos',
        body: [
          'Podemos actualizar estos términos de vez en cuando. Cuando lo hagamos, revisaremos la fecha en la parte superior de esta página. El uso continuado del sitio después de un cambio significa que aceptas los términos actualizados.',
        ],
      },
      {
        heading: 'Contacto',
        body: [
          'Si tienes preguntas sobre estos términos, contáctanos a través de los canales indicados en la página de Contacto.',
        ],
      },
    ],
    links: [{ label: 'Contacto', href: '/es/contact/' }],
  },

  contact: {
    metaTitle: 'Contacto',
    description:
      'Ponte en contacto con OpsCanopy. Reporta un error, solicita una herramienta o haz una pregunta a través de nuestra organización pública de GitHub.',
    eyebrow: 'Contacto',
    heading: 'Ponte en contacto.',
    lead: 'OpsCanopy se construye y se mantiene de forma abierta. La forma más rápida de reportar un error, solicitar una función o hacer una pregunta es a través de nuestra organización pública de GitHub.',
    sections: [
      {
        heading: 'Errores y solicitudes de funciones',
        body: [
          '¿Encontraste algo que no funciona o tienes una idea para una herramienta que te gustaría que existiera? Abre un issue en GitHub. Los reportes claros y reproducibles —qué pegaste, qué esperabas y qué ocurrió— nos ayudan a arreglar las cosas rápido.',
        ],
      },
      {
        heading: 'Preguntas generales',
        body: [
          'GitHub es público, así que es el lugar adecuado solo para errores y solicitudes de funciones. Para preguntas sobre privacidad o seguridad, o cualquier asunto personal, escríbenos a hello@opscanopy.com; los reportes de seguridad se explican en la página de Seguridad. Lo leemos todo, aunque la respuesta tarde un poco.',
        ],
      },
    ],
    links: [
      { label: 'Escríbenos a hello@opscanopy.com', href: 'mailto:hello@opscanopy.com' },
      {
        label: 'Informar de un problema',
        href: 'https://github.com/opscanopy/opscanopy.com/issues/new',
        external: true,
      },
      { label: 'OpsCanopy en GitHub', href: 'https://github.com/opscanopy', external: true },
      { label: '@opscanopy en X', href: 'https://twitter.com/opscanopy', external: true },
    ],
  },
};

export default es;
