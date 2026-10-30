import type { Dict } from './en';

/** German, addressing the reader as "du", as most tools of this kind do. */
export default {
  layout: {
    skip: 'Zum Inhalt springen',
    mainNav: 'Hauptmenü',
    footerNav: 'Fußzeile',
    howItWorks: 'So geht’s',
    privacy: 'Datenschutz',
    darkMode: 'Dunkler Modus',
    language: 'Sprache',
    footerNote: 'Videos werden auf deinem Gerät komprimiert und nie hochgeladen.',
    footerHowItWorks: 'So funktioniert’s',
    footerAbout: 'Über uns',
    footerContact: 'Kontakt',
    footerPrivacy: 'Datenschutzerklärung (Englisch)',
    footerTerms: 'Nutzungsbedingungen (Englisch)',
    ogImageAlt: 'EZ Video Compressor: ein kostenloser Online-Videokompressor, der in deinem Browser läuft',
  },

  tool: {
    dropHere: 'Video hier ablegen',
    chooseVideo: 'Video auswählen',
    orChoose: 'oder [eine Datei auswählen] von deinem Gerät',
    tapToPick: 'Hier tippen, um eines aus deinen [Fotos oder Dateien] zu wählen',
    formats: 'Funktioniert mit MP4, MOV, MKV und WebM.',
    paste: 'Du kannst ein Video auch einfügen.',
    changeVideo: 'Anderes Video',
    howShrink: 'Wie sollen wir es verkleinern?',
    pickQuality: 'Qualität wählen',
    hitSize: 'Dateigröße vorgeben',
    presets: {
      small: { label: 'Kleinste Datei', blurb: 'Größte Ersparnis, weicheres Bild' },
      balanced: { label: 'Ausgewogen', blurb: 'Ideal zum Teilen und Hochladen' },
      high: { label: 'Beste Qualität', blurb: 'Sieht gleich aus, trotzdem kleiner' },
    },
    whereGoing: 'Wohin soll es gehen?',
    limitLine: 'Limit {limit}, Ziel {aim} MB',
    anotherSize: 'Andere Größe',
    anotherSizeHint: 'Gib unten die gewünschte Größe ein',
    aimFor: 'Zielgröße etwa',
    unit: 'Einheit',
    moreOptions: 'Weitere Optionen',
    videoFormat: 'Videoformat',
    h264Note: 'läuft überall',
    h265Note: 'kleinere Dateien, aber manche Player können es nicht öffnen',
    setQuality: 'Qualität selbst einstellen',
    qualityLevel: 'Qualitätsstufe',
    frameRate: 'Bildrate',
    automatic: 'Automatisch',
    upTo30: 'Bis 30 fps',
    upTo24: 'Bis 24 fps',
    removeSound: 'Ton entfernen',
    compress: 'Video komprimieren',
    progress: 'Fortschritt der Komprimierung',
    working: 'Dein Video wird komprimiert',
    keepOpen: 'Lass diesen Tab offen. Dein Video bleibt die ganze Zeit auf deinem Gerät.',
    cancel: 'Abbrechen',
    sizeCompared: 'Originalgröße und komprimierte Größe im Vergleich',
    original: 'Original',
    compressed: 'Komprimiert',
    changeSettings: 'Einstellungen ändern',
    compressAnother: 'Weiteres Video',
    failed: 'Das hat nicht geklappt',
    tryAgain: 'Noch mal versuchen',
    chooseAnother: 'Anderes Video wählen',
  },

  messages: {
    decimal: ',',
    units: 'B KB MB GB TB',
    notAVideo: 'Das sieht nicht nach einem Video aus. Wähle eine MP4-, MOV-, MKV- oder WebM-Datei.',
    largeFile: 'Das ist eine große Datei, es kann also eine Weile dauern. Lass diesen Tab offen, bis es fertig ist.',
    reading: 'Dein Video wird gelesen',
    selected: '{name} ausgewählt.',
    unreadable: 'Diese Datei konnte nicht gelesen werden. Vielleicht ist sie beschädigt oder in einem Format, das wir noch nicht unterstützen. Versuch es mit einer MP4-, MOV-, MKV- oder WebM-Datei.',
    noVideoTrack: 'In dieser Datei wurde kein Video gefunden.',
    cantDecode: 'Dein Browser kann das Format dieses Videos ({codec}) nicht öffnen. Versuch es mit Chrome oder Edge, oder wandle es vorher in MP4 um.',
    cantDecodeUnknown: 'unbekannt',
    cantLoad: 'Der Kompressor konnte nicht geladen werden. Prüfe deine Internetverbindung und lade die Seite neu.',
    noSupport: 'Dieser Browser kann noch keine Videos komprimieren. Versuch es mit der neuesten Version von Chrome, Edge, Safari oder Firefox auf einem Computer.',
    targetEmpty: 'Gib eine Größe über null ein.',
    targetNotSmaller: 'Das ist nicht kleiner als das Original ({size}). Wähle eine kleinere Größe.',
    targetTooSmall: 'Zu klein für ein Video von {duration}. Versuch es mit mindestens {size}.',
    targetHint: 'Von {from} auf etwa {to}, also {percent} % kleiner. Das Ergebnis kann etwas darunter liegen.',
    crfHint: 'Niedrigere Zahlen sehen besser aus und ergeben größere Dateien.',
    crfHintLevel: 'Qualitätsstufe {level}. Niedrigere Zahlen sehen besser aus und ergeben größere Dateien.',
    compressing: 'Wird komprimiert. Das kann ein paar Minuten dauern.',
    stillWorking: 'Dein Video wird noch komprimiert.',
    cancelled: 'Abgebrochen.',
    cancelledError: 'Komprimierung abgebrochen.',
    etaUnderMinute: 'Weniger als eine Minute übrig',
    etaOneMinute: 'Noch etwa 1 Minute',
    etaMinutes: 'Noch etwa {minutes} Minuten',
    etaHours: 'Noch etwa {hours} Stunden',
    saveType: 'MP4-Video',
    somethingWrong: 'Etwas ist schiefgelaufen. Versuch es noch einmal.',
    fileGone: 'Dein Computer hat den Zugriff auf diese Datei mittendrin beendet. Liegt sie in OneDrive, iCloud oder auf einem Netzlaufwerk, kopiere sie zuerst in einen lokalen Ordner und versuch es noch einmal.',
    tooBig: 'Dieses Video ist zu groß für deinen Browser. Versuch es mit Kleinste Datei oder einem kürzeren Clip.',
    stopped: 'Die Komprimierung wurde unerwartet abgebrochen. Versuch es noch einmal oder wähle Kleinste Datei.',
    cantSave: 'Wir konnten nicht am gewählten Ort speichern. Versuch es noch einmal und wähle einen anderen Ordner.',
    cantEncode: 'Dein Browser kann kein {codec}-Video erstellen. Öffne „Weitere Optionen“ und wähle H.264, oder versuch es mit Chrome, Edge oder Safari.',
    cantDecodeFormat: 'Dein Browser kann das Format dieses Videos nicht öffnen. Versuch es mit Chrome oder Edge, oder wandle es vorher in MP4 um.',
    empty: 'Die komprimierte Datei ist leer.',
    overTarget: 'Wir konnten dieses Video nicht unter {target} bringen. Es ist {size} groß geworden.',
    soundDropped: 'Der Ton konnte nicht behalten werden, weil dein Browser dieses Audioformat nicht verarbeiten kann.',
    cutShort: 'Nur die ersten {duration} dieses Videos konnten gelesen werden, deshalb ist die komprimierte Kopie kürzer. Die Originaldatei ist vielleicht beschädigt.',
    noSavings: 'Keine Ersparnis',
    savedLine: 'Dein Video ist in {took} von {from} auf {to} geschrumpft.',
    notSmallerLine: 'Dieses Video war schon gut komprimiert, deshalb ist das Ergebnis {percent} % größer. Versuch es mit der Einstellung Kleinste Datei.',
    oneSecond: '1 Sekunde',
    seconds: '{count} Sekunden',
    sizeBarSmaller: 'Das komprimierte Video hat {percent} % der Originalgröße',
    sizeBarNotSmaller: 'Das komprimierte Video ist nicht kleiner als das Original',
    download: 'Komprimiertes Video herunterladen',
    downloadAnyway: 'Trotzdem herunterladen',
    savedTo: 'Als {name} am gewählten Ort auf deinem Computer gespeichert.',
    h265Note: 'H.265-Dateien sind kleiner, aber manche Player und Browser können sie nicht öffnen. Bleibt die Vorschau leer, komprimiere noch einmal mit H.264.',
    done: 'Fertig. {percent} Prozent gespart.',
    doneNotSmaller: 'Fertig. Das Ergebnis ist nicht kleiner als das Original.',
  },

  home: {
    title: 'Video komprimieren: kostenlos online, ohne Anmeldung und Wasserzeichen',
    description:
      'Kostenloser Online-Videokompressor, der in deinem Browser läuft. Verkleinere MP4, MOV, MKV und WebM auf jede Größe, etwa 8 MB für Discord. Kein Upload, keine Anmeldung, kein Wasserzeichen.',
    schemaDescription:
      'Kostenloser Online-Videokompressor, der in deinem Browser läuft. Verkleinere Videos auf jede Größe, etwa 8 MB für Discord. Nichts wird hochgeladen, ohne Anmeldung und ohne Wasserzeichen.',
    heroAria: 'Video komprimieren',
    heroLabel: 'Kostenloser Online-Videokompressor',
    heroTitle: 'Große Videos, klein gemacht.',
    heroIntro:
      'Komprimiere Videos direkt im Browser, für Discord, E-Mail oder überall, wo die Dateigröße begrenzt ist. Nichts, was du hochlädst, wird gespeichert. Keine Anmeldung, keine Wasserzeichen.',
    stepsTitle: 'Drei Schritte. Kein Konto.',
    steps: [
      { title: 'Video hinzufügen', body: 'Zieh es hinein, füge es ein oder wähle eine Datei. Es öffnet sich direkt hier im Browser.' },
      { title: 'Größe wählen', body: 'Wähle eine Qualität oder sag uns, wie groß die Datei sein soll.' },
      { title: 'Herunterladen', body: 'Prüfe die Vorschau und die neue Größe und speichere dann das kleinere Video.' },
    ],
    whyTitle: 'Für alle, die einfach eine kleinere Datei wollen.',
    features: [
      {
        title: 'Dein Video bleibt auf deinem Gerät',
        body: 'Die Komprimierung läuft in deinem Browser, es gibt also keinen Upload. Nichts wird an einen Server geschickt, gespeichert oder von anderen gesehen.',
      },
      {
        title: 'Keine Größenbegrenzung von uns',
        body: 'Viele Online-Tools hören bei ein paar hundert Megabyte auf, wenn du nicht zahlst. Wir setzen kein Limit. Die einzige Grenze ist der Speicher deines Geräts.',
      },
      {
        title: 'Kostenlos, ohne Wasserzeichen',
        body: 'Kein Konto, keine Testphase, kein Logo auf deinem Video.',
      },
      {
        title: 'Du bestimmst den Kompromiss',
        body: 'Wähle eine Qualität, gib eine Dateigröße vor oder ändere Format und Bildrate.',
      },
    ],
    guideTitle: 'Ein kostenloser Videokompressor, der im Browser läuft.',
    guide: [
      {
        title: 'Was ein Videokompressor macht',
        body: [
          'Ein Videokompressor macht eine Videodatei kleiner, damit sie sich schneller verschicken, hochladen und speichern lässt. Handykameras filmen mit sehr hohen Bitraten, sodass ein einminütiger Clip leicht über 100 MB groß wird. Der Großteil dieser Daten sind Details, die dir auf einem Handybildschirm oder im Chat nie auffallen. Beim Komprimieren wird das Video effizienter neu kodiert: Das Bild, das du siehst, bleibt, die Daten, die du nicht siehst, fallen weg.',
          'EZ Video Compressor erledigt das auf deinem eigenen Gerät. Füge ein Video hinzu, wähle, wie klein es werden soll, und lade das Ergebnis als MP4 herunter. Nichts zu installieren, kein Konto nötig.',
        ],
      },
      {
        title: 'Video online komprimieren, kostenlos und ohne Upload',
        body: [
          'Die meisten Online-Videokompressoren laden deine Datei auf einen Server hoch, komprimieren sie dort und lassen sie dich wieder herunterladen. Das heißt: auf den Upload warten, manchmal in einer Warteschlange stehen und deine Aufnahmen dem Server eines Fremden anvertrauen. Kostenlose Tarife haben oft ein Größenlimit, ein Tageslimit oder ein Wasserzeichen, damit du zahlst.',
          'Dieser kostenlose Videokompressor funktioniert anders. Die Seite lädt einmal, danach erledigt dein Browser die Arbeit mit dem Video-Encoder deines Geräts und nutzt, wo möglich, dessen Grafikhardware. Dein Video verlässt nie deinen Computer oder dein Handy. Das passt gut zu Familienvideos, Aufnahmen von der Arbeit und allem, was du lieber für dich behältst. Kein Wasserzeichen, keine Anmeldung, und wir begrenzen die Dateigröße nicht. Die einzige Grenze ist der Speicher deines Geräts.',
          'Und es ist wirklich kostenlos, ohne Bezahltarif und ohne Testphase. Dein eigenes Gerät komprimiert, also haben wir keine Serverkosten pro Video, die wir an dich weitergeben müssten.',
        ],
      },
      {
        title: 'Video für Discord komprimieren',
        body: [
          'Discord begrenzt, wie groß eine Datei ohne Nitro sein darf. Seit August 2026 liegt das kostenlose Limit bei 20 MB pro Datei. Davor waren es 10 MB und jahrelang 8 MB, deshalb erklären so viele Anleitungen noch, wie man ein Video auf 8 MB komprimiert. Ist ein Clip zu groß, lehnt Discord ihn ab und schlägt ein Upgrade vor.',
          'Um Videos für Discord zu komprimieren, wähle „Dateigröße vorgeben“ und gib die gewünschte Größe ein. Mit etwa 19 MB bleibst du sicher unter dem aktuellen kostenlosen Limit. Gib 8 MB ein, wenn die Datei auch ältere Limits oder die eigenen Regeln eines Servers einhalten soll. Der Kompressor berechnet die Bitrate aus der Länge deines Videos, und das Ergebnis landet bei der gewünschten Größe oder knapp darunter.',
          'Das klappt genauso für jede Seite mit Upload-Limit, etwa E-Mail-Anhänge, Formulare, Chat-Apps und Kursplattformen.',
          'Du schickst es über Discord? Unser [Videokompressor für Discord](/discord-video-compressor/) (auf Englisch) bietet Größen mit einem Klick für kostenlose Konten und Nitro Basic.',
        ],
      },
      {
        title: 'So bekommst du das beste Ergebnis',
        body: [
          'Fang mit Ausgewogen an. Das geht schnell und macht die Datei deutlich kleiner. Nimm Beste Qualität für Videos, die du behalten willst, und Kleinste Datei, wenn die Größe wichtiger ist als Details.',
          'Bildschirmaufnahmen und Videos, in denen jemand spricht, werden mit niedrigerer Bildrate gut kleiner. Und wenn ein Clip keinen Ton braucht, spart das Entfernen noch etwas mehr.',
          'Prüfe vor dem Herunterladen die Vorschau und die neue Größe. Ist sie noch nicht klein genug, geh zurück und probier eine stärkere Einstellung. Deine Originaldatei wird nie verändert.',
        ],
      },
      {
        title: 'Formate und Geräte',
        body: [
          'Du kannst MP4-, MOV-, MKV- und WebM-Dateien hinzufügen. Damit sind Videos von iPhones, Android-Handys, Bildschirmrekordern, Kameras und die meisten Downloads abgedeckt. Die komprimierte Datei ist immer ein MP4 mit H.264-Video, das fast überall läuft: Windows, Mac, iPhone, Android, Discord, WhatsApp und soziale Netzwerke. Kann dein Gerät H.265-Video erstellen, siehst du auch diese Option für noch kleinere Dateien, allerdings können manche Player H.265 nicht öffnen. Ältere Formate wie AVI, WMV und FLV werden noch nicht unterstützt.',
          'Der Kompressor nutzt WebCodecs, eine Funktion moderner Browser, und läuft am besten in Chrome und Edge. Kann dein Browser keine Videos komprimieren, sagt dir die Seite das gleich zu Beginn, statt mittendrin zu scheitern.',
        ],
      },
      {
        title: 'Warum EZ Video Compressor',
        body: [
          'Wenn du nur eine kleinere Datei brauchst, sollte ein Videokompressor kein Konto, keinen Upload und kein Abo verlangen. EZ Video Compressor ist ein kostenloser Online-Videokompressor, der dein Video privat hält, dich eine genaue Größe vorgeben lässt und dir ein sauberes MP4 ohne Wasserzeichen liefert. Zieh oben auf dieser Seite ein Video hinein, um es auszuprobieren.',
        ],
      },
    ],
    faqTitle: 'Häufige Fragen zum Komprimieren von Videos',
    faqs: [
      {
        q: 'Was ist ein Videokompressor?',
        a: 'Ein Videokompressor ist ein Tool, das Videodateien kleiner macht. Es kodiert das Video effizienter neu, sodass die Datei weniger Platz braucht und fast genauso aussieht. EZ Video Compressor ist ein kostenloser Videokompressor, der in deinem Browser läuft, ganz ohne Installation.',
      },
      {
        q: 'Was macht ein Videokompressor?',
        a: 'Er verringert die Datenmenge pro Sekunde Video und kann auch die Auflösung oder Bildrate senken. So wird aus einer großen Datei eine kleinere, die sich schneller hochladen, per E-Mail oder Chat verschicken und auf Handy oder Computer speichern lässt.',
      },
      {
        q: 'Was ist der beste kostenlose Videokompressor?',
        a: 'Der beste ist der, der deine Datei klein genug bekommt, ohne sie zu ruinieren, und ohne Haken. EZ Video Compressor ist kostenlos, setzt kein Wasserzeichen, braucht kein Konto, hat kein Größenlimit und lädt dein Video nie hoch, weil es auf deinem eigenen Gerät komprimiert. Du kannst sogar eine genaue Dateigröße vorgeben, was die meisten kostenlosen Tools nicht können.',
      },
      {
        q: 'Wie benutze ich diesen Videokompressor, Schritt für Schritt?',
        a: '1. Zieh dein Video in das Feld oben auf dieser Seite, füge es ein oder klick auf „eine Datei auswählen“. 2. Wähle eine Qualität (Kleinste Datei, Ausgewogen oder Beste Qualität) oder wähle „Dateigröße vorgeben“ und gib die gewünschte Größe ein. 3. Klick auf „Video komprimieren“ und warte, bis der Fortschrittsbalken voll ist. 4. Prüfe die Vorschau und die neue Größe und lade dann dein kleineres MP4 herunter.',
      },
      {
        q: 'Wie kann ich ein Video verkleinern?',
        a: 'Öffne einen Videokompressor wie diesen, füge dein Video hinzu, wähle, wie klein es werden soll, und speichere das Ergebnis. Hier kannst du eine Qualitätsstufe wählen oder eine Zielgröße in MB eingeben. Ein kurzer Clip dauert Sekunden, ein langes 4K-Video je nach Gerät ein paar Minuten.',
      },
      {
        q: 'Ist dieser Videokompressor wirklich kostenlos?',
        a: 'Ja. EZ Video Compressor ist komplett kostenlos, ohne Bezahltarif, ohne Testphase und ohne Begrenzung, wie viele Videos du komprimierst. Dein eigenes Gerät erledigt die Arbeit, also haben wir keine Serverkosten pro Video, die wir an dich weitergeben müssten.',
      },
      {
        q: 'Gibt es einen kostenlosen Videokompressor ohne Wasserzeichen?',
        a: 'Ja, diesen hier. EZ Video Compressor setzt nie ein Wasserzeichen oder Logo auf dein Video, und du musst dich nicht anmelden. Die heruntergeladene Datei ist einfach dein Video, nur kleiner.',
      },
      {
        q: 'Kann ich diesen Videokompressor für Discord nutzen?',
        a: 'Ja. Wähle „Dateigröße vorgeben“ und gib eine Größe knapp unter deinem Discord-Upload-Limit ein, etwa 19 MB für das kostenlose Limit von 20 MB oder 8 MB für ältere Limits. Das Ergebnis landet bei der eingegebenen Größe oder knapp darunter, also nimmt Discord es an.',
      },
      {
        q: 'Verschlechtert das Komprimieren die Qualität?',
        a: 'Ein wenig, aber oft so, dass man es nicht merkt. Die Einstellung Beste Qualität soll für die meisten Menschen gleich aussehen und trotzdem Platz sparen. Ausgewogen passt zum Teilen, und Kleinste Datei spart am meisten, sieht aber weicher aus. Je kleiner du ein langes Video machst, desto mehr Details gehen verloren. Eine niedrigere Auflösung sieht deshalb oft besser aus, als ein großes Bild in eine winzige Datei zu pressen.',
      },
    ],
  },

  howItWorks: {
    title: 'So funktioniert’s | EZ Video Compressor',
    description:
      'Erfahre, wie EZ Video Compressor Videos in deinem Browser verkleinert, was jede Einstellung bewirkt und wie du die kleinste Datei bekommst.',
    h1: 'So funktioniert’s',
    intro: 'Dein eigenes Gerät erledigt die Arbeit. Kein Server beteiligt.',
    sections: [
      {
        title: 'Auf deinem Gerät',
        blocks: [
          'Moderne Browser können Videos selbst lesen, dekodieren und kodieren und nutzen dafür die Videohardware deines Computers, wenn er welche hat. EZ Video Compressor verwendet diese eingebaute Fähigkeit. Wenn du ein Video hinzufügst, wird es direkt von deiner Festplatte gelesen, in der gewählten Größe und Qualität neu kodiert und dir zum Herunterladen zurückgegeben. Nichts zu installieren und kein Warten auf einen Server.',
        ],
      },
      {
        title: 'Was die Einstellungen bewirken',
        blocks: [
          [
            '**Kleinste Datei, Ausgewogen, Beste Qualität.** Sie legen fest, wie viele Details der Encoder weglassen darf. Kleinste Datei spart am meisten Platz und sieht weicher aus. Beste Qualität sieht bei den meisten Videos nahezu gleich aus.',
            '**Dateigröße vorgeben.** Sag uns, wie groß das Ergebnis sein soll, etwa 25 MB für eine E-Mail. Wir berechnen die nötige Qualität, um nah an diese Größe zu kommen. Meist landet das Ergebnis etwas darunter.',
            '**Weitere Optionen.** Begrenze die Bildrate, entferne den Ton oder stell die Qualitätsstufe selbst ein. Auf Geräten, die H.265-Video erstellen können, kannst du es für kleinere Dateien auch auswählen.',
          ],
        ],
      },
      {
        title: 'So wird die Datei am kleinsten',
        blocks: [
          [
            'Entferne den Ton, wenn du ihn nicht brauchst.',
            'Begrenze die Bildrate auf 30 fps, wenn mit 60 gefilmt wurde.',
            'Probier Kleinste Datei und geh nur höher, wenn das Bild zu weich aussieht.',
          ],
        ],
      },
      {
        title: 'Grenzen, die du kennen solltest',
        blocks: [
          [
            'Das Komprimieren nutzt den Arbeitsspeicher und die Videohardware deines Geräts. Lange oder sehr große Videos können eine Weile dauern, und auf Handys werden sehr große Dateien eventuell nicht fertig.',
            'Lass den Tab offen, solange es läuft. Wenn du ihn schließt, stoppt der Vorgang.',
            'Das Ergebnis ist immer ein MP4, und wir lesen MP4-, MOV-, MKV- und WebM-Dateien. Ältere Formate wie AVI, WMV und FLV werden noch nicht unterstützt.',
            'Ist ein Video schon stark komprimiert, wird das Ergebnis eventuell nicht kleiner, und wir sagen es dir.',
          ],
        ],
      },
    ],
    outro: 'Bereit zum Ausprobieren? [Video komprimieren](/).',
  },

  about: {
    title: 'Über uns | EZ Video Compressor',
    description:
      'Warum es EZ Video Compressor gibt: ein kostenloser, privater Videokompressor, der in deinem Browser läuft, ohne Upload, ohne Anmeldung und ohne Wasserzeichen.',
    h1: 'Über uns',
    intro: 'EZ Video Compressor macht große Videos klein, schnell und privat, direkt in deinem Browser.',
    sections: [
      {
        title: 'Warum wir es gebaut haben',
        blocks: [
          'Videos werden immer größer, und die Orte, an die wir sie schicken, haben immer noch Grenzen: Discord, E-Mail, Formulare und Chat-Apps. Die meisten Online-Kompressoren lösen das, indem sie dein Video auf ihre Server hochladen und dich dann warten, dich anmelden oder ein Wasserzeichen hinnehmen lassen. Wir finden, ein persönliches Video sollte dein Gerät nicht verlassen müssen, nur um kleiner zu werden.',
        ],
      },
      {
        title: 'Was es anders macht',
        blocks: [
          [
            '**Privat.** Dein Video wird auf deinem eigenen Gerät komprimiert und nie hochgeladen.',
            '**Kostenlos.** Keine Anmeldung, kein Wasserzeichen und keine Begrenzung, wie viele Videos du komprimierst.',
            '**Schnell.** Es nutzt die Videohardware deines eigenen Geräts, ohne vorher etwas hoch- oder herunterzuladen.',
            '**Einfach.** Wähle eine Qualität oder gib die gewünschte Dateigröße ein und lade ein MP4 herunter, das überall läuft.',
          ],
        ],
      },
      {
        title: 'So funktioniert’s',
        blocks: [
          'Moderne Browser können Videos selbst lesen und kodieren. EZ Video Compressor macht diese Fähigkeit mit ein paar einfachen Entscheidungen nutzbar. Die Details stehen unter [So funktioniert’s](/how-it-works/), außerdem gibt es unsere [Datenschutzerklärung](/privacy/) (auf Englisch).',
        ],
      },
      {
        title: 'Schreib uns',
        blocks: ['Wir würden gern hören, was gut funktioniert und was nicht. [Kontaktiere uns](/contact/) mit Fragen, Fehlerberichten oder Ideen.'],
      },
    ],
    cta: 'Video komprimieren',
  },

  contact: {
    title: 'Kontakt | EZ Video Compressor',
    description: 'Kontaktiere EZ Video Compressor per E-Mail mit Fragen, Fehlerberichten oder Ideen zum kostenlosen Online-Videokompressor.',
    h1: 'Kontakt',
    intro: 'Einen Fehler gefunden, eine Idee oder eine Frage zum Datenschutz? Schreib uns eine E-Mail.',
    emailUs: 'E-Mail schreiben',
    orWrite: 'oder schreib an {email}',
    sections: [
      {
        title: 'Ein Problem melden',
        blocks: [
          'Diese Angaben helfen uns, die Ursache schnell zu finden:',
          [
            'dein Gerät und Browser, zum Beispiel „iPhone 15, Safari“ oder „Windows-Laptop, Chrome“;',
            'Format, Größe und Länge des Videos, zum Beispiel „MOV, 1,2 GB, 8 Minuten“;',
            'die gewählten Einstellungen und die angezeigte Meldung, falls es eine gab.',
          ],
          'Du musst das Video selbst nicht anhängen. Wir sehen die Videos, die du komprimierst, nie, und das soll auch so bleiben.',
        ],
      },
      {
        title: 'Bevor du schreibst',
        blocks: [
          '[So funktioniert’s](/how-it-works/) erklärt jede Einstellung und wie du die kleinste Datei bekommst, und die Fragen unten auf der [Startseite](/) beantworten die häufigsten.',
        ],
      },
    ],
  },

  notFound: {
    title: 'Seite nicht gefunden | EZ Video Compressor',
    description: 'Diese Seite gibt es nicht. Komprimiere stattdessen ein Video auf der Startseite.',
    label: 'Fehler 404',
    h1: 'Diese Seite gibt es nicht.',
    body: 'Der Link ist vielleicht veraltet oder falsch geschrieben. Der Kompressor ist auf der Startseite.',
    cta: 'Video komprimieren',
  },
} satisfies Dict;
