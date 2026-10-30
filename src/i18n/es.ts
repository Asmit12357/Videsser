import type { Dict } from './en';

/** Spanish, written for readers in Spain and Latin America alike ("video", not "vídeo"). */
export default {
  layout: {
    skip: 'Ir al contenido',
    mainNav: 'Principal',
    footerNav: 'Pie de página',
    howItWorks: 'Cómo funciona',
    privacy: 'Privacidad',
    darkMode: 'Modo oscuro',
    language: 'Idioma',
    footerNote: 'Los videos se comprimen en tu dispositivo y nunca se suben.',
    footerHowItWorks: 'Cómo funciona',
    footerAbout: 'Quiénes somos',
    footerContact: 'Contacto',
    footerPrivacy: 'Política de privacidad (en inglés)',
    footerTerms: 'Términos y condiciones (en inglés)',
    ogImageAlt: 'EZ Video Compressor: un compresor de video online gratis que funciona en tu navegador',
  },

  tool: {
    dropHere: 'Suelta un video aquí',
    chooseVideo: 'Elige un video',
    orChoose: 'o [elige un archivo] de tu dispositivo',
    tapToPick: 'Toca aquí para elegir uno de tus [fotos o archivos]',
    formats: 'Funciona con MP4, MOV, MKV y WebM.',
    paste: 'También puedes pegar un video.',
    changeVideo: 'Cambiar video',
    howShrink: '¿Cómo lo reducimos?',
    pickQuality: 'Elegir calidad',
    hitSize: 'Fijar un tamaño',
    presets: {
      small: { label: 'Archivo mínimo', blurb: 'El mayor ahorro, imagen más suave' },
      balanced: { label: 'Equilibrado', blurb: 'Ideal para compartir y subir' },
      high: { label: 'Máxima calidad', blurb: 'Se ve igual y ocupa menos' },
    },
    whereGoing: '¿A dónde va?',
    limitLine: 'Límite de {limit}, apunta a {aim} MB',
    anotherSize: 'Otro tamaño',
    anotherSizeHint: 'Escribe abajo el tamaño que necesitas',
    aimFor: 'Tamaño aproximado',
    unit: 'Unidad',
    moreOptions: 'Más opciones',
    videoFormat: 'Formato de video',
    h264Note: 'se reproduce en todas partes',
    h265Note: 'archivos más pequeños, pero algunos reproductores no lo abren',
    setQuality: 'Elegir la calidad yo mismo',
    qualityLevel: 'Nivel de calidad',
    frameRate: 'Fotogramas por segundo',
    automatic: 'Automático',
    upTo30: 'Hasta 30 fps',
    upTo24: 'Hasta 24 fps',
    removeSound: 'Quitar el sonido',
    compress: 'Comprimir video',
    progress: 'Progreso de la compresión',
    working: 'Comprimiendo tu video',
    keepOpen: 'Deja esta pestaña abierta. Tu video se queda en tu dispositivo todo el tiempo.',
    cancel: 'Cancelar',
    sizeCompared: 'Comparación del tamaño original y el comprimido',
    original: 'Original',
    compressed: 'Comprimido',
    changeSettings: 'Cambiar ajustes',
    compressAnother: 'Comprimir otro',
    failed: 'No ha funcionado',
    tryAgain: 'Intentar de nuevo',
    chooseAnother: 'Elegir otro video',
  },

  messages: {
    decimal: ',',
    units: 'B KB MB GB TB',
    notAVideo: 'Eso no parece un video. Elige un archivo MP4, MOV, MKV o WebM.',
    largeFile: 'Es un archivo grande, así que puede tardar un rato. Deja esta pestaña abierta hasta que termine.',
    reading: 'Leyendo tu video',
    selected: '{name} seleccionado.',
    unreadable: 'No se pudo leer este archivo. Puede estar dañado o en un formato que aún no admitimos. Prueba con un archivo MP4, MOV, MKV o WebM.',
    noVideoTrack: 'No se encontró ningún video en este archivo.',
    cantDecode: 'Tu navegador no puede abrir el formato de este video ({codec}). Prueba con Chrome o Edge, o conviértelo antes a MP4.',
    cantDecodeUnknown: 'desconocido',
    cantLoad: 'El compresor no pudo cargarse. Revisa tu conexión a internet y vuelve a cargar la página.',
    noSupport: 'Este navegador todavía no puede comprimir video. Prueba con la última versión de Chrome, Edge, Safari o Firefox en una computadora.',
    targetEmpty: 'Escribe un tamaño mayor que cero.',
    targetNotSmaller: 'No es más pequeño que el original ({size}). Elige un tamaño menor.',
    targetTooSmall: 'Demasiado pequeño para un video de {duration}. Prueba con al menos {size}.',
    targetHint: 'De {from} a unos {to}, un {percent} % más pequeño. El resultado puede quedar un poco por debajo.',
    crfHint: 'Los números bajos se ven mejor y dan archivos más grandes.',
    crfHintLevel: 'Nivel de calidad {level}. Los números bajos se ven mejor y dan archivos más grandes.',
    compressing: 'Comprimiendo. Puede tardar unos minutos.',
    stillWorking: 'Tu video todavía se está comprimiendo.',
    cancelled: 'Cancelado.',
    cancelledError: 'Compresión cancelada.',
    etaUnderMinute: 'Falta menos de un minuto',
    etaOneMinute: 'Falta 1 minuto aproximadamente',
    etaMinutes: 'Faltan unos {minutes} minutos',
    etaHours: 'Faltan unas {hours} horas',
    saveType: 'Video MP4',
    somethingWrong: 'Algo salió mal. Inténtalo de nuevo.',
    fileGone: 'Tu computadora dejó de dar acceso a este archivo a mitad de camino. Si está en OneDrive, iCloud o en una unidad de red, cópialo antes a una carpeta local y vuelve a intentarlo.',
    tooBig: 'Este video es demasiado grande para tu navegador. Prueba con Archivo mínimo o con un clip más corto.',
    stopped: 'La compresión se detuvo de forma inesperada. Inténtalo de nuevo o elige Archivo mínimo.',
    cantSave: 'No pudimos guardar en el lugar que elegiste. Inténtalo de nuevo y elige otra carpeta.',
    cantEncode: 'Tu navegador no puede crear video {codec}. Abre «Más opciones» y elige H.264, o prueba con Chrome, Edge o Safari.',
    cantDecodeFormat: 'Tu navegador no puede abrir el formato de este video. Prueba con Chrome o Edge, o conviértelo antes a MP4.',
    empty: 'El archivo comprimido salió vacío.',
    overTarget: 'No logramos dejar este video por debajo de {target}. Quedó en {size}.',
    soundDropped: 'No se pudo conservar el sonido, porque tu navegador no puede procesar este formato de audio.',
    cutShort: 'Solo se pudieron leer los primeros {duration} de este video, así que la copia comprimida es más corta. Puede que el archivo original esté dañado.',
    noSavings: 'Sin ahorro',
    savedLine: 'Tu video pasó de {from} a {to} en {took}.',
    notSmallerLine: 'Este video ya estaba bien comprimido, así que el resultado es un {percent} % más grande. Prueba con Archivo mínimo.',
    oneSecond: '1 segundo',
    seconds: '{count} segundos',
    sizeBarSmaller: 'El video comprimido ocupa el {percent} % del original',
    sizeBarNotSmaller: 'El video comprimido no es más pequeño que el original',
    download: 'Descargar video comprimido',
    downloadAnyway: 'Descargar de todos modos',
    savedTo: 'Guardado en tu computadora como {name}, en el lugar que elegiste.',
    h265Note: 'Los archivos H.265 son más pequeños, pero algunos reproductores y navegadores no los abren. Si la vista previa se queda en blanco, vuelve a comprimir con H.264.',
    done: 'Listo. Ahorraste un {percent} por ciento.',
    doneNotSmaller: 'Listo. El resultado no es más pequeño que el original.',
  },

  home: {
    title: 'Compresor de video gratis online, sin subir archivos ni marca de agua',
    description:
      'Compresor de video online y gratis que funciona en tu navegador. Reduce MP4, MOV, MKV y WebM al tamaño que quieras, como 8 MB para Discord. Sin subir nada, sin registro y sin marca de agua.',
    schemaDescription:
      'Compresor de video online y gratis que funciona en tu navegador. Reduce videos al tamaño que quieras, como 8 MB para Discord. No se sube nada, sin registro ni marca de agua.',
    heroAria: 'Comprimir un video',
    heroLabel: 'Compresor de video online gratis',
    heroTitle: 'Videos grandes, archivos pequeños.',
    heroIntro:
      'Comprime videos directamente en tu navegador, para Discord, el correo o cualquier sitio con límite de tamaño. Nada de lo que subes se guarda, sin registro y sin marca de agua.',
    stepsTitle: 'Tres pasos. Sin cuenta.',
    steps: [
      { title: 'Añade tu video', body: 'Suéltalo, pégalo o elige un archivo. Se abre aquí mismo, en tu navegador.' },
      { title: 'Elige cuánto reducirlo', body: 'Elige una calidad o dinos el tamaño de archivo que necesitas.' },
      { title: 'Descárgalo', body: 'Revisa la vista previa y el nuevo tamaño, y guarda el video más ligero.' },
    ],
    whyTitle: 'Para quien solo quiere un archivo más pequeño.',
    features: [
      {
        title: 'Tu video no sale de tu dispositivo',
        body: 'La compresión ocurre dentro de tu navegador, así que no hay que subir nada. Nada se envía a un servidor, se guarda ni lo ve nadie más.',
      },
      {
        title: 'Sin límite de tamaño por nuestra parte',
        body: 'Muchas herramientas online se detienen en unos cientos de megas si no pagas. Nosotros no ponemos límite: el único es la memoria de tu dispositivo.',
      },
      {
        title: 'Gratis y sin marca de agua',
        body: 'Sin cuenta, sin prueba y sin ningún logo estampado en tu video.',
      },
      {
        title: 'Tú decides el equilibrio',
        body: 'Elige una calidad, apunta a un tamaño de archivo o cambia el formato y los fotogramas por segundo.',
      },
    ],
    guideTitle: 'Un compresor de video gratis que funciona en tu navegador.',
    guide: [
      {
        title: 'Qué hace un compresor de video',
        body: [
          'Un compresor de video reduce el tamaño de un archivo de video para que sea más rápido de enviar, subir y guardar. Las cámaras de los móviles graban con tasas de bits muy altas, así que un clip de un minuto puede superar fácilmente los 100 MB. La mayor parte de esos datos son detalles que nunca notarás en la pantalla de un teléfono o en un chat. La compresión vuelve a codificar el video de forma más eficiente: conserva la imagen que ves y descarta los datos que no ves.',
          'EZ Video Compressor lo hace en tu propio dispositivo. Añade un video, elige cuánto quieres reducirlo y descarga el resultado en MP4. No hay nada que instalar ni ninguna cuenta que crear.',
        ],
      },
      {
        title: 'Un compresor de video online gratis y sin subidas',
        body: [
          'La mayoría de los compresores de video online suben tu archivo a un servidor, lo comprimen allí y te obligan a descargarlo de nuevo. Eso significa esperar a la subida, a veces hacer cola y confiar tus imágenes al servidor de otra persona. Los planes gratuitos suelen añadir un límite de tamaño, un límite diario o una marca de agua para empujarte a pagar.',
          'Este compresor de video gratis funciona de otra manera. La página se carga una vez y después tu navegador hace el trabajo con el codificador de video de tu dispositivo, usando su hardware gráfico cuando puede. Tu video nunca sale de tu computadora o tu teléfono, por eso encaja bien con videos familiares, grabaciones de trabajo y todo lo que prefieras guardar para ti. No hay marca de agua ni registro, y no limitamos el tamaño del archivo. El único límite es la memoria de tu dispositivo.',
          'Además es gratis de verdad, sin plan de pago ni periodo de prueba. Tu propio dispositivo hace la compresión, así que no tenemos un coste de servidor por video que trasladarte.',
        ],
      },
      {
        title: 'Un compresor de video para Discord',
        body: [
          'Discord limita el tamaño de los archivos que puedes enviar sin Nitro. Desde agosto de 2026 el límite gratuito es de 20 MB por archivo. Antes era de 10 MB y durante años fue de 8 MB, por eso tantas guías siguen hablando de comprimir videos a 8 MB. Cuando un clip es demasiado grande, Discord lo rechaza y te sugiere mejorar tu cuenta.',
          'Para usarlo como compresor de video para Discord, elige «Fijar un tamaño» y escribe el tamaño que necesitas. Unos 19 MB te dejan con margen por debajo del límite gratuito actual. Escribe 8 MB si quieres un archivo que también entre en límites antiguos o en las reglas propias de un servidor. El compresor calcula la tasa de bits a partir de la duración de tu video, y el resultado queda en el tamaño que pediste o un poco por debajo.',
          'Lo mismo sirve para cualquier sitio con límite de subida, como adjuntos de correo, formularios, apps de chat y plataformas de cursos.',
          '¿Lo vas a enviar por Discord? Nuestro [compresor de video para Discord](/discord-video-compressor/) (en inglés) tiene tamaños de un clic para cuentas gratuitas y Nitro Basic.',
        ],
      },
      {
        title: 'Cómo conseguir el mejor resultado',
        body: [
          'Empieza con Equilibrado. Es rápido y reduce mucho el tamaño del archivo. Usa Máxima calidad para los videos que quieras conservar y Archivo mínimo cuando el tamaño importe más que el detalle.',
          'Las grabaciones de pantalla y los videos de una persona hablando se reducen bien con menos fotogramas por segundo, y si un clip no necesita sonido, quitarlo ahorra un poco más.',
          'Antes de descargar, revisa la vista previa y el nuevo tamaño. Si no es lo bastante pequeño, vuelve atrás y prueba un ajuste más fuerte. Tu archivo original nunca se modifica.',
        ],
      },
      {
        title: 'Formatos y dispositivos',
        body: [
          'Puedes añadir archivos MP4, MOV, MKV y WebM, lo que cubre los videos de iPhone, móviles Android, grabadores de pantalla, cámaras y la mayoría de las descargas. El archivo comprimido siempre es un MP4 con video H.264, que se reproduce casi en cualquier sitio: Windows, Mac, iPhone, Android, Discord, WhatsApp y redes sociales. Si tu dispositivo puede crear video H.265, también verás esa opción para archivos aún más pequeños, aunque algunos reproductores no abren H.265. Los formatos antiguos como AVI, WMV y FLV todavía no son compatibles.',
          'El compresor usa WebCodecs, una función de los navegadores modernos, y funciona mejor en Chrome y Edge. Si tu navegador no puede comprimir video, la página te lo dice desde el principio en lugar de fallar a mitad de camino.',
        ],
      },
      {
        title: 'Por qué usar EZ Video Compressor',
        body: [
          'Cuando solo necesitas un archivo más pequeño, un compresor de video no debería pedirte una cuenta, una subida ni una suscripción. EZ Video Compressor es un compresor de video online y gratis que mantiene tu video en privado, te deja apuntar a un tamaño exacto y te entrega un MP4 limpio y sin marca de agua. Suelta un video al principio de esta página para probarlo.',
        ],
      },
    ],
    faqTitle: 'Preguntas frecuentes sobre el compresor de video',
    faqs: [
      {
        q: '¿Qué es un compresor de video?',
        a: 'Un compresor de video es una herramienta que reduce el tamaño de los archivos de video. Vuelve a codificar el video de forma más eficiente, así que el archivo ocupa menos espacio y se ve prácticamente igual. EZ Video Compressor es uno gratuito que funciona en tu navegador, sin instalar nada.',
      },
      {
        q: '¿Qué hace un compresor de video?',
        a: 'Reduce la cantidad de datos que se usan por cada segundo de video, y también puede bajar la resolución o los fotogramas por segundo. Así un archivo grande se convierte en uno más pequeño, más rápido de subir, de enviar por correo o chat y de guardar en tu teléfono o computadora.',
      },
      {
        q: '¿Cuál es el mejor compresor de video gratis?',
        a: 'El mejor es el que deja tu archivo lo bastante pequeño sin estropearlo y sin trampas. EZ Video Compressor es gratis, no añade marca de agua, no pide cuenta, no limita el tamaño y nunca sube tu video, porque comprime en tu propio dispositivo. Además puedes apuntar a un tamaño de archivo exacto, algo que la mayoría de las herramientas gratuitas no permite.',
      },
      {
        q: '¿Cómo uso este compresor de video, paso a paso?',
        a: '1. Suelta tu video en el recuadro de arriba, pégalo o haz clic en «elige un archivo». 2. Elige una calidad (Archivo mínimo, Equilibrado o Máxima calidad), o elige «Fijar un tamaño» y escribe el tamaño que necesitas. 3. Haz clic en «Comprimir video» y espera a que se llene la barra de progreso. 4. Revisa la vista previa y el nuevo tamaño, y descarga tu MP4 más ligero.',
      },
      {
        q: '¿Cómo comprimo un video?',
        a: 'Abre un compresor de video como este, añade tu video, elige cuánto quieres reducirlo y guarda el resultado. Aquí puedes elegir un nivel de calidad o escribir un tamaño objetivo en MB. Un clip corto tarda segundos y un video largo en 4K puede tardar unos minutos, según tu dispositivo.',
      },
      {
        q: '¿Este compresor de video es gratis de verdad?',
        a: 'Sí. EZ Video Compressor es totalmente gratis, sin plan de pago, sin periodo de prueba y sin límite de videos. Tu propio dispositivo hace el trabajo, así que no tenemos un coste de servidor por video que trasladarte.',
      },
      {
        q: '¿Hay algún compresor de video gratis sin marca de agua?',
        a: 'Sí, este. EZ Video Compressor nunca añade una marca de agua ni un logo a tu video, y no necesitas registrarte. El archivo que descargas es tu video, solo que más pequeño.',
      },
      {
        q: '¿Puedo usar este compresor de video para Discord?',
        a: 'Sí. Elige «Fijar un tamaño» y escribe un tamaño un poco por debajo de tu límite de subida de Discord, como 19 MB para el límite gratuito de 20 MB, u 8 MB para límites antiguos. El resultado queda en el tamaño que escribiste o un poco por debajo, así que Discord lo aceptará.',
      },
      {
        q: '¿Comprimir un video reduce la calidad?',
        a: 'Un poco, aunque muchas veces no se nota. El ajuste Máxima calidad está pensado para que la mayoría de la gente lo vea igual mientras ahorra espacio. Equilibrado va bien para compartir, y Archivo mínimo es el que más ahorra, con una imagen más suave. Cuanto más reduces un video largo, más detalle pierde, así que bajar la resolución suele verse mejor que meter una imagen grande en un archivo diminuto.',
      },
    ],
  },

  howItWorks: {
    title: 'Cómo funciona | EZ Video Compressor',
    description:
      'Descubre cómo EZ Video Compressor reduce videos dentro de tu navegador, qué hace cada ajuste y cómo conseguir el archivo más pequeño.',
    h1: 'Cómo funciona',
    intro: 'Tu propio dispositivo hace el trabajo. Sin servidores de por medio.',
    sections: [
      {
        title: 'En tu dispositivo',
        blocks: [
          'Los navegadores modernos pueden leer, decodificar y codificar video por sí solos, usando el hardware de video de tu computadora cuando lo tiene. EZ Video Compressor aprovecha esa capacidad integrada. Cuando añades un video, se lee directamente desde tu disco, se vuelve a codificar con el tamaño y la calidad que elegiste y se te devuelve para descargarlo. No hay nada que instalar ni que esperar de un servidor.',
        ],
      },
      {
        title: 'Qué hacen los ajustes',
        blocks: [
          [
            '**Archivo mínimo, Equilibrado, Máxima calidad.** Indican cuánto detalle puede descartar el codificador. Archivo mínimo es el que más espacio ahorra y se ve más suave. Máxima calidad se ve casi idéntico en la mayoría de los videos.',
            '**Fijar un tamaño.** Dinos qué tamaño debe tener el resultado, como 25 MB para un correo. Calculamos la calidad necesaria para acercarnos a esa cifra. Normalmente el resultado queda un poco por debajo.',
            '**Más opciones.** Limita los fotogramas por segundo, quita el sonido o elige tú el nivel de calidad. En los dispositivos que pueden crear video H.265, también puedes elegirlo para obtener archivos más pequeños.',
          ],
        ],
      },
      {
        title: 'Cómo conseguir el archivo más pequeño',
        blocks: [
          [
            'Quita el sonido si no lo necesitas.',
            'Limita los fotogramas a 30 fps si el video se grabó a 60.',
            'Prueba Archivo mínimo y sube solo si la imagen se ve demasiado suave.',
          ],
        ],
      },
      {
        title: 'Límites que conviene conocer',
        blocks: [
          [
            'La compresión usa la memoria y el hardware de video de tu dispositivo. Los videos largos o muy grandes pueden tardar un rato, y en los teléfonos puede que los archivos muy grandes no lleguen a terminar.',
            'Deja la pestaña abierta mientras trabaja. Si la cierras, el proceso se detiene.',
            'El resultado siempre es un MP4, y leemos archivos MP4, MOV, MKV y WebM. Los formatos antiguos como AVI, WMV y FLV todavía no son compatibles.',
            'Si un video ya está muy comprimido, puede que el resultado no sea más pequeño, y te lo diremos.',
          ],
        ],
      },
    ],
    outro: '¿Listo para probarlo? [Comprime un video](/).',
  },

  about: {
    title: 'Quiénes somos | EZ Video Compressor',
    description:
      'Por qué existe EZ Video Compressor: un compresor de video gratis y privado que funciona en tu navegador, sin subidas, sin registro y sin marca de agua.',
    h1: 'Quiénes somos',
    intro: 'EZ Video Compressor hace pequeños los videos grandes, rápido y en privado, directamente en tu navegador.',
    sections: [
      {
        title: 'Por qué lo creamos',
        blocks: [
          'Los videos son cada vez más grandes, y los sitios a los que los enviamos siguen teniendo límites: Discord, el correo, los formularios y las apps de chat. La mayoría de los compresores online lo resuelven subiendo tu video a sus servidores y haciéndote esperar, registrarte o aceptar una marca de agua. Pensamos que un video personal no debería tener que salir de tu dispositivo solo para hacerse más pequeño.',
        ],
      },
      {
        title: 'Qué lo hace diferente',
        blocks: [
          [
            '**Privado.** Tu video se comprime en tu propio dispositivo y nunca se sube.',
            '**Gratis.** Sin registro, sin marca de agua y sin límite de videos.',
            '**Rápido.** Usa el hardware de video de tu propio dispositivo, sin nada que subir ni descargar antes.',
            '**Sencillo.** Elige una calidad o escribe el tamaño de archivo que necesitas, y descarga un MP4 que se reproduce en todas partes.',
          ],
        ],
      },
      {
        title: 'Cómo funciona',
        blocks: [
          'Los navegadores modernos pueden leer y codificar video por sí solos. EZ Video Compressor pone esa capacidad detrás de unas pocas opciones sencillas. Lee [cómo funciona](/how-it-works/) para conocer los detalles, o consulta nuestra [política de privacidad](/privacy/) (en inglés).',
        ],
      },
      {
        title: 'Escríbenos',
        blocks: ['Nos encantaría saber qué funciona y qué no. [Contáctanos](/contact/) con tus preguntas, errores que encuentres o ideas.'],
      },
    ],
    cta: 'Comprimir un video',
  },

  contact: {
    title: 'Contacto | EZ Video Compressor',
    description: 'Escribe a EZ Video Compressor por correo con tus preguntas, errores o ideas sobre el compresor de video online gratis.',
    h1: 'Contacto',
    intro: '¿Encontraste un error, tienes una idea o una pregunta sobre privacidad? Envíanos un correo.',
    emailUs: 'Escríbenos',
    orWrite: 'o escribe a {email}',
    sections: [
      {
        title: 'Cómo informar de un problema',
        blocks: [
          'Estos datos nos ayudan a encontrar la causa rápidamente:',
          [
            'tu dispositivo y navegador, por ejemplo «iPhone 15, Safari» o «portátil con Windows, Chrome»;',
            'el formato, el tamaño y la duración del video, por ejemplo «MOV, 1,2 GB, 8 minutos»;',
            'los ajustes que elegiste y el mensaje que viste, si hubo alguno.',
          ],
          'No hace falta adjuntar el video. Nunca vemos los videos que comprimes y preferimos que siga siendo así.',
        ],
      },
      {
        title: 'Antes de escribir',
        blocks: [
          '[Cómo funciona](/how-it-works/) explica cada ajuste y cómo conseguir el archivo más pequeño, y las preguntas al final de la [página de inicio](/) responden a las más habituales.',
        ],
      },
    ],
  },

  notFound: {
    title: 'Página no encontrada | EZ Video Compressor',
    description: 'Esta página no existe. Comprime un video desde la página de inicio.',
    label: 'Error 404',
    h1: 'Esta página no existe.',
    body: 'Puede que el enlace sea antiguo o tenga un error. El compresor está en la página de inicio.',
    cta: 'Comprimir un video',
  },
} satisfies Dict;
